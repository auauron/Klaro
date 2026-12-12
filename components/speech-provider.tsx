'use client'

import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from 'react'
import { usePathname } from 'next/navigation'
import { useKlaroSettings } from './settings-provider'
import type { VoiceGender } from './hooks'
import type { Language } from './klaro-copy'

type SpeechValue = {
  supported: boolean
  speaking: boolean
  paused: boolean
  hasVoice: boolean
  /** Whether this device can read the given language in its own voice. */
  hasVoiceFor: (language: Language) => boolean
  /** False when the device has no voice of the chosen kind for this language. */
  hasGenderVoice: boolean
  /** Read text aloud. Pass a language to read text that is not in the app language. */
  play: (text: string, language?: Language) => void
  pause: () => void
  resume: () => void
  stop: () => void
  toggle: (text: string) => void
}

// Browsers do not say whether a voice is male or female, so voices are matched
// by name: the word "male" or "female" (Google), a known first name (Windows,
// Edge, iPhone, Mac), or an Android voice code. Female is checked first, since
// "female" contains "male".
const femaleNames = /female|google us english|woman|zira|aria|jenny|michelle|ana\b|emma|libby|sonia|rosa|blessica|natasha|hazel|susan|catherine|heera|neerja|clara|samantha|karen|moira|tessa|fiona|victoria|allison|ava|serena|kate|joanna|salli|kimberly|ivy|kendra|nicole|amy|olivia|kathy|nicky|sandy|shelley|grandma|flo\b|martha|veena|lekha|kanya|tara|damayanti|gadis|amira|yasmin|monica|mónica|paulina|helena|laura|sabina|elvira|dalia/i
const maleNames = /\bmale|\bman\b|david|mark|guy|davis|tony|jason|ryan|thomas|william|james|angelo|george|richard|ravi|prabhat|liam|christopher|eric|roger|steffan|alex|daniel|fred|oliver|tom|aaron|arthur|gordon|rishi|matthew|joey|justin|brian|russell|kevin|eddy|reed|rocko|grandpa|ralph|albert|junior|lee\b|andika|ardi\b|osman|jorge|diego|pablo|alvaro|álvaro|raul|raúl/i
// Android (Google text-to-speech) names voices with codes such as
// "en-us-x-iom-local". These codes are known male and female English voices.
const androidMale = /-x-(iol|iom|tpd|gbb|gbd|rjs|aub|aud)\b/i
const androidFemale = /-x-(iob|iog|sfg|tpc|tpf|gba|gbc|gbg|aua|auc)\b/i

export function genderOf(voice: SpeechSynthesisVoice): VoiceGender | undefined {
  const id = `${voice.name} ${voice.voiceURI}`
  if (androidFemale.test(id)) return 'female'
  if (androidMale.test(id)) return 'male'
  // Only the voice's own name, not the language part after " - " or "(",
  // so "English (United States of America)" cannot match a name like "Eric".
  const name = voice.name.split(/ - |\(/)[0]
  if (femaleNames.test(name)) return 'female'
  if (maleNames.test(name)) return 'male'
  return undefined
}

// Novelty and old robotic voices that Macs and iPhones list alongside the real
// ones. They are never chosen, so reading aloud never sounds like a robot.
const roboticVoices = /^(albert|bad news|bahh|bells|boing|bubbles|cellos|good news|jester|organ|superstar|trinoids|whisper|wobble|zarvox|fred|junior|ralph|kathy|grandma|grandpa|rocko|shelley|sandy|flo|eddy|reed)\b/i
// Higher-quality voices: Edge's online "Natural" voices, Google's voices, and
// Apple's Enhanced and Premium voices.
const naturalVoices = /natural|online|neural|premium|enhanced|siri|google/i

function quality(voice: SpeechSynthesisVoice) {
  let score = 0
  if (naturalVoices.test(voice.name)) score += 4
  const lang = voice.lang.replace('_', '-').toLowerCase()
  if (lang.endsWith('-ph')) score += 2
  if (/^en-(us|gb)/.test(lang)) score += 1
  return score
}

/**
 * When the device has no voice of the chosen kind, a male reading uses the
 * default voice at a lower pitch, so it still sounds different. (Phones
 * often have only one voice per language.)
 */
const LOWER_PITCH = 0.7

/**
 * Most phones and computers have no Filipino voice (iPhone, Mac, and Chrome
 * on Windows have none). An English voice says Filipino words badly, so
 * Filipino is read with the closest voice the device has instead: Indonesian
 * and Malay spell sounds much like Filipino, and Spanish says its vowels the
 * same way. English is the last resort.
 */
const FILIPINO_STAND_INS = ['id', 'ms', 'es']

/** A voice's language, written the same way on every browser (Android uses "id_ID"). */
const langOf = (voice: SpeechSynthesisVoice) => voice.lang.replace('_', '-').toLowerCase()

/**
 * Web addresses, numbers, prices, dates, phone numbers, names such as
 * PhilHealth, and short forms such as PSA or ID. Filipinos say these in
 * English, and a stand-in voice would say them in its own language (an
 * Indonesian voice says 155 as "seratus lima puluh lima"), so they are read
 * with the English voice.
 */
const ENGLISH_PART = /\b(?:[A-Za-z0-9-]+\.)+(?:ph|com|org|net)\b|(?:₱\s?)?\d[\d,.:/\-–x×]*\d%?|(?:₱\s?)?\d%?|\b[A-Z][a-z]+[A-Z][A-Za-z]*\b|\b[A-Z][A-Z0-9]*[A-Z0-9]s?\b/g

/** Spell two common words the way they are said, so a stand-in voice gets them right. */
function sayLikeFilipino(text: string) {
  return text
    .replace(/\bmga\b/gi, word => (word[0] === 'M' ? 'Manga' : 'manga'))
    .replace(/\bng\b/gi, word => (word[0] === 'N' ? 'Nang' : 'nang'))
}

type Part = { text: string; lang: Language }

/** Split Filipino text into the parts a stand-in voice reads and the parts read in English. */
function splitForStandIn(text: string): Part[] {
  const parts: Part[] = []
  const add = (piece: string, lang: Language) => {
    const last = parts[parts.length - 1]
    // Punctuation right after a number or short form stays with it ("1." then "Mag-book").
    const lead = last && lang === 'fil' ? piece.match(/^[^\p{L}\p{N}]+/u)?.[0] : undefined
    if (last && lead) { last.text += lead; piece = piece.slice(lead.length) }
    if (!piece) return
    // Spaces and punctuation alone stay with the part before them.
    if (!/[\p{L}\p{N}]/u.test(piece)) { if (last) last.text += piece; return }
    if (last && last.lang === lang) last.text += piece
    else parts.push({ text: piece, lang })
  }
  let at = 0
  for (const match of text.matchAll(ENGLISH_PART)) {
    add(text.slice(at, match.index), 'fil')
    add(match[0], 'en')
    at = (match.index ?? 0) + match[0].length
  }
  add(text.slice(at), 'fil')
  return parts
    .map(part => ({ ...part, text: (part.lang === 'fil' ? sayLikeFilipino(part.text) : part.text).trim() }))
    .filter(part => part.text)
}

const SpeechContext = createContext<SpeechValue | null>(null)
const MAX_CHUNK = 180
// Natural voices sound better with longer pieces, since they phrase whole
// sentences together. The first piece is short, so reading starts quickly.
const CLOUD_CHUNK = 450
const FIRST_CHUNK = 120

// A tiny silent sound. Playing it straight away, while the tap is still being
// handled, lets iPhones play the natural voice when it arrives a moment later.
const SILENCE = 'data:audio/wav;base64,UklGRiQAAABXQVZFZm10IBAAAAABAAEAQB8AAIA+AAACABAAZGF0YQAAAAA='

/**
 * Split long text into sentence-sized pieces. Some browsers cut off very long
 * utterances, so reading piece by piece also makes pause and resume reliable.
 */
function splitText(text: string, size = MAX_CHUNK) {
  // A full stop only ends a sentence before a space, so web addresses (psa.gov.ph) and prices (155.00) stay whole.
  const sentences = text.replace(/\s+/g, ' ').trim().match(/(?:[^.!?]|[.!?](?!\s|$))+[.!?]*/g) ?? []
  const chunks: string[] = []
  let current = ''
  for (const sentence of sentences) {
    const piece = sentence.trim()
    if (!piece) continue
    if (current && (current + ' ' + piece).length > size) {
      chunks.push(current)
      current = piece
    } else {
      current = current ? `${current} ${piece}` : piece
    }
    // A single very long sentence still has to be broken into readable pieces.
    while (current.length > size * 2) {
      const cut = current.lastIndexOf(' ', size)
      const at = cut > 0 ? cut : size
      chunks.push(current.slice(0, at).trim())
      current = current.slice(at).trim()
    }
  }
  if (current) chunks.push(current)
  return chunks
}

/**
 * Reading aloud for the whole app, with Play, Pause, Resume and Stop.
 * Lives in the root layout so a reading can continue while the user opens the
 * accessibility menu, and stops when they move to another page.
 */
export function SpeechProvider({ children }: { children: ReactNode }) {
  const { language, speechRate, voiceGender } = useKlaroSettings()
  const pathname = usePathname()
  const [supported, setSupported] = useState(true)
  const [speaking, setSpeaking] = useState(false)
  const [paused, setPaused] = useState(false)
  const [voices, setVoices] = useState<SpeechSynthesisVoice[]>([])
  // Whether the natural (Azure) voices are set up on the server.
  const [cloud, setCloud] = useState(false)
  const token = useRef(0)
  const audio = useRef<HTMLAudioElement | null>(null)
  const mode = useRef<'cloud' | 'browser'>('browser')
  const finishPiece = useRef<(() => void) | null>(null)
  const clips = useRef(new Map<string, Promise<string>>())

  useEffect(() => {
    let active = true
    fetch('/api/tts')
      .then(response => (response.ok ? response.json() : null))
      .then(data => { if (active && data?.available) setCloud(true) })
      .catch(() => {})
    return () => { active = false }
  }, [])

  useEffect(() => {
    if (!('speechSynthesis' in window)) { setSupported(false); return }
    const load = () => setVoices(window.speechSynthesis.getVoices())
    load()
    window.speechSynthesis.addEventListener('voiceschanged', load)
    // Phone browsers often list their voices late and do not always announce it, so check again for a few seconds.
    let tries = 0
    const timer = window.setInterval(() => {
      tries += 1
      if (window.speechSynthesis.getVoices().length) load()
      if (tries >= 10) window.clearInterval(timer)
    }, 400)
    return () => { window.speechSynthesis.removeEventListener('voiceschanged', load); window.clearInterval(timer) }
  }, [])

  // Used when the natural voices cannot be reached: the best device voice for a
  // language, of the chosen kind when the device has one. Filipino uses fil or
  // tl voices (Edge has Angelo and Blessica; Android has one). Without one,
  // Filipino uses a stand-in voice (see FILIPINO_STAND_INS).
  const pickVoice = useCallback((lang: Language) => {
    const inLanguage = (prefixes: string[]) => voices
      .filter(item => prefixes.some(prefix => langOf(item).startsWith(prefix)))
      .filter(item => !roboticVoices.test(item.name))
      // Natural-sounding and Philippine voices first.
      .sort((a, b) => quality(b) - quality(a))
    let forLanguage = inLanguage(lang === 'fil' ? ['fil', 'tl'] : ['en'])
    const native = forLanguage.length > 0
    if (!native && lang === 'fil') {
      for (const prefix of FILIPINO_STAND_INS) {
        forLanguage = inLanguage([prefix])
        if (forLanguage.length) break
      }
    }
    const matching = forLanguage.find(item => genderOf(item) === voiceGender)
    return { voice: matching ?? forLanguage[0], matched: Boolean(matching), native }
  }, [voices, voiceGender])
  const voiceChoice = useMemo(() => pickVoice(language), [pickVoice, language])

  // Before the browser has listed its voices, do not warn the user.
  // With natural voices set up, every language and voice type is available.
  const hasVoiceFor = useCallback((lang: Language) => cloud || !voices.length || pickVoice(lang).native, [cloud, voices.length, pickVoice])
  const hasVoice = hasVoiceFor(language)

  const stop = useCallback(() => {
    token.current += 1
    setSpeaking(false)
    setPaused(false)
    if ('speechSynthesis' in window) window.speechSynthesis.cancel()
    if (audio.current) audio.current.pause()
    finishPiece.current?.()
    finishPiece.current = null
  }, [])

  const finished = useCallback((current: number) => {
    if (current !== token.current) return
    setSpeaking(false)
    setPaused(false)
  }, [])

  /** Read with the device's own voices. */
  const playBrowser = useCallback((chunks: string[], readIn: Language, current: number) => {
    const synth = window.speechSynthesis
    const choice = pickVoice(readIn)
    const english = pickVoice('en')
    mode.current = 'browser'
    // Without a Filipino voice, Filipino words go to the stand-in voice and
    // numbers and short forms to the English voice.
    const standIn = readIn === 'fil' && !choice.native
    const parts: Part[] = standIn && choice.voice
      ? chunks.flatMap(splitForStandIn)
      : chunks.map(chunk => ({ text: standIn ? sayLikeFilipino(chunk) : chunk, lang: readIn }))
    if (!parts.length) { finished(current); return }

    // Chrome sometimes drops speech queued in the same tick as cancel().
    window.setTimeout(() => {
      if (current !== token.current) return
      parts.forEach((part, index) => {
        const { voice, matched } = part.lang === readIn ? choice : english
        const utterance = new SpeechSynthesisUtterance(part.text)
        utterance.lang = standIn && part.lang === 'fil' && voice ? voice.lang.replace('_', '-') : part.lang === 'fil' ? 'fil-PH' : 'en-PH'
        utterance.rate = speechRate
        utterance.pitch = voiceGender === 'male' && !matched ? LOWER_PITCH : 1
        if (voice) utterance.voice = voice
        if (index === parts.length - 1) {
          utterance.onend = () => finished(current)
          utterance.onerror = () => finished(current)
        }
        synth.speak(utterance)
      })
    }, 0)
  }, [pickVoice, speechRate, voiceGender, finished])

  /** Fetch one piece of natural speech. Pieces are kept, so replaying is instant. */
  const fetchClip = useCallback((text: string, readIn: Language) => {
    const key = `${readIn}|${voiceGender}|${speechRate}|${text}`
    let clip = clips.current.get(key)
    if (!clip) {
      clip = fetch('/api/tts', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ text, language: readIn, gender: voiceGender, rate: speechRate }),
      }).then(async response => {
        if (!response.ok) throw new Error(`Voice service ${response.status}`)
        return URL.createObjectURL(await response.blob())
      })
      clip.catch(() => clips.current.delete(key))
      clips.current.set(key, clip)
      // Keep the most recent pieces only.
      if (clips.current.size > 60) {
        const oldest = clips.current.keys().next().value as string
        clips.current.get(oldest)?.then(url => URL.revokeObjectURL(url)).catch(() => {})
        clips.current.delete(oldest)
      }
    }
    return clip
  }, [voiceGender, speechRate])

  /** Read with the natural voices, piece by piece, fetching the next piece while one plays. */
  const playCloud = useCallback((text: string, readIn: Language, current: number) => {
    const player = audio.current ?? (audio.current = new Audio())
    mode.current = 'cloud'
    // Start playing straight away, inside the tap, so phones allow the sound.
    player.src = SILENCE
    player.play().catch(() => {})

    // A short first piece starts the reading quickly; the longer pieces after it
    // are fetched while it plays.
    const [first, ...rest] = splitText(text, FIRST_CHUNK)
    const chunks = [first, ...splitText(rest.join(' '), CLOUD_CHUNK)]
    void (async () => {
      let next = fetchClip(chunks[0], readIn)
      for (let index = 0; index < chunks.length; index += 1) {
        let url: string
        try {
          url = await next
        } catch {
          // The voice service is unreachable: read the rest with the device's voices.
          if (current !== token.current) return
          if ('speechSynthesis' in window) playBrowser(splitText(chunks.slice(index).join(' ')), readIn, current)
          else finished(current)
          return
        }
        if (current !== token.current) return
        if (index + 1 < chunks.length) next = fetchClip(chunks[index + 1], readIn)
        const ended = new Promise<void>(resolve => {
          finishPiece.current = resolve
          player.onended = () => resolve()
          player.onerror = () => resolve()
        })
        player.src = url
        player.play().catch(() => finishPiece.current?.())
        await ended
        if (current !== token.current) return
      }
      finished(current)
    })()
  }, [fetchClip, playBrowser, finished])

  const play = useCallback((text: string, readIn: Language = language) => {
    if (!('speechSynthesis' in window) && !cloud) return
    const chunks = splitText(text)
    if (!chunks.length) return
    // Any older reading is discarded, and its callbacks are ignored.
    stop()
    const current = token.current
    setSpeaking(true)
    setPaused(false)
    if (cloud) playCloud(text, readIn, current)
    else playBrowser(chunks, readIn, current)
  }, [language, cloud, stop, playCloud, playBrowser])

  const pause = useCallback(() => {
    if (mode.current === 'cloud') {
      if (audio.current && !audio.current.paused) { audio.current.pause(); setPaused(true) }
      return
    }
    if (!('speechSynthesis' in window)) return
    if (window.speechSynthesis.speaking && !window.speechSynthesis.paused) {
      window.speechSynthesis.pause()
      setPaused(true)
    }
  }, [])

  const resume = useCallback(() => {
    if (mode.current === 'cloud') {
      if (audio.current?.paused) { audio.current.play().catch(() => {}); setPaused(false) }
      return
    }
    if (!('speechSynthesis' in window)) return
    if (window.speechSynthesis.paused) {
      window.speechSynthesis.resume()
      setPaused(false)
    }
  }, [])

  const toggle = useCallback((text: string) => {
    if (speaking && !paused) pause()
    else if (paused) resume()
    else play(text)
  }, [speaking, paused, pause, resume, play])

  // Reading stops when the language changes or the user opens another page,
  // so the voice never continues with text that is no longer on screen.
  useEffect(() => { stop() }, [language, stop])
  useEffect(() => { stop() }, [pathname, stop])
  useEffect(() => () => {
    if ('speechSynthesis' in window) window.speechSynthesis.cancel()
    audio.current?.pause()
  }, [])

  const value = useMemo(
    () => ({ supported: supported || cloud, speaking, paused, hasVoice, hasVoiceFor, hasGenderVoice: cloud || !voices.length || voiceChoice.matched, play, pause, resume, stop, toggle }),
    [supported, cloud, speaking, paused, hasVoice, hasVoiceFor, voices.length, voiceChoice.matched, play, pause, resume, stop, toggle],
  )

  return <SpeechContext.Provider value={value}>{children}</SpeechContext.Provider>
}

export function useKlaroSpeech() {
  const value = useContext(SpeechContext)
  if (!value) throw new Error('useKlaroSpeech must be used inside SpeechProvider')
  return value
}
