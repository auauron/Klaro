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
const femaleNames = /female|google us english|woman|zira|aria|jenny|michelle|ana\b|emma|libby|sonia|rosa|blessica|natasha|hazel|susan|catherine|heera|neerja|clara|samantha|karen|moira|tessa|fiona|victoria|allison|ava|serena|kate|joanna|salli|kimberly|ivy|kendra|nicole|amy|olivia|kathy|nicky|sandy|shelley|grandma|flo\b|martha|veena|lekha|kanya|tara/i
const maleNames = /\bmale|\bman\b|david|mark|guy|davis|tony|jason|ryan|thomas|william|james|angelo|george|richard|ravi|prabhat|liam|christopher|eric|roger|steffan|alex|daniel|fred|oliver|tom|aaron|arthur|gordon|rishi|matthew|joey|justin|brian|russell|kevin|eddy|reed|rocko|grandpa|ralph|albert|junior|lee\b/i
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

/**
 * When the device has no voice of the chosen kind, a male reading uses the
 * default voice at a lower pitch, so it still sounds different. (Phones
 * often have only one voice per language.)
 */
const LOWER_PITCH = 0.7

const SpeechContext = createContext<SpeechValue | null>(null)
const MAX_CHUNK = 180

/**
 * Split long text into sentence-sized pieces. Some browsers cut off very long
 * utterances, so reading piece by piece also makes pause and resume reliable.
 */
function splitText(text: string) {
  const sentences = text.replace(/\s+/g, ' ').trim().match(/[^.!?]+[.!?]*/g) ?? []
  const chunks: string[] = []
  let current = ''
  for (const sentence of sentences) {
    const piece = sentence.trim()
    if (!piece) continue
    if (current && (current + ' ' + piece).length > MAX_CHUNK) {
      chunks.push(current)
      current = piece
    } else {
      current = current ? `${current} ${piece}` : piece
    }
    // A single very long sentence still has to be broken into readable pieces.
    while (current.length > MAX_CHUNK * 2) {
      const cut = current.lastIndexOf(' ', MAX_CHUNK)
      const at = cut > 0 ? cut : MAX_CHUNK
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
  const token = useRef(0)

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

  // The best voice for a language, of the chosen kind when the device has one.
  // Filipino uses fil or tl voices (Edge has Angelo and Blessica; Android has one).
  const pickVoice = useCallback((lang: Language) => {
    const prefixes = lang === 'fil' ? ['fil', 'tl'] : ['en']
    const forLanguage = voices.filter(item => prefixes.some(prefix => item.lang.toLowerCase().startsWith(prefix)))
    // Prefer Philippine voices, then the rest.
    forLanguage.sort((a, b) => Number(b.lang.toUpperCase().endsWith('PH')) - Number(a.lang.toUpperCase().endsWith('PH')))
    const matching = forLanguage.find(item => genderOf(item) === voiceGender)
    return { voice: matching ?? forLanguage[0], matched: Boolean(matching) }
  }, [voices, voiceGender])
  const voiceChoice = useMemo(() => pickVoice(language), [pickVoice, language])

  // Before the browser has listed its voices, do not warn the user.
  const hasVoiceFor = useCallback((lang: Language) => !voices.length || Boolean(pickVoice(lang).voice), [voices.length, pickVoice])
  const hasVoice = hasVoiceFor(language)

  const stop = useCallback(() => {
    token.current += 1
    setSpeaking(false)
    setPaused(false)
    if ('speechSynthesis' in window) window.speechSynthesis.cancel()
  }, [])

  const play = useCallback((text: string, readIn: Language = language) => {
    if (!('speechSynthesis' in window)) return
    const chunks = splitText(text)
    if (!chunks.length) return
    const synth = window.speechSynthesis
    // Any older reading is discarded, and its callbacks are ignored.
    token.current += 1
    const current = token.current
    synth.cancel()

    const choice = pickVoice(readIn)
    const voice = choice.voice
    const pitch = voiceGender === 'male' && !choice.matched ? LOWER_PITCH : 1

    setSpeaking(true)
    setPaused(false)

    // Chrome sometimes drops speech queued in the same tick as cancel().
    window.setTimeout(() => {
      if (current !== token.current) return
      chunks.forEach((chunk, index) => {
        const utterance = new SpeechSynthesisUtterance(chunk)
        utterance.lang = readIn === 'fil' ? 'fil-PH' : 'en-PH'
        utterance.rate = speechRate
        utterance.pitch = pitch
        if (voice) utterance.voice = voice
        if (index === chunks.length - 1) {
          utterance.onend = () => {
            if (current !== token.current) return
            setSpeaking(false)
            setPaused(false)
          }
          utterance.onerror = () => {
            if (current !== token.current) return
            setSpeaking(false)
            setPaused(false)
          }
        }
        synth.speak(utterance)
      })
    }, 0)
  }, [language, pickVoice, speechRate, voiceGender])

  const pause = useCallback(() => {
    if (!('speechSynthesis' in window)) return
    if (window.speechSynthesis.speaking && !window.speechSynthesis.paused) {
      window.speechSynthesis.pause()
      setPaused(true)
    }
  }, [])

  const resume = useCallback(() => {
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
  useEffect(() => () => { if ('speechSynthesis' in window) window.speechSynthesis.cancel() }, [])

  const value = useMemo(
    () => ({ supported, speaking, paused, hasVoice, hasVoiceFor, hasGenderVoice: !voices.length || voiceChoice.matched, play, pause, resume, stop, toggle }),
    [supported, speaking, paused, hasVoice, hasVoiceFor, voices.length, voiceChoice.matched, play, pause, resume, stop, toggle],
  )

  return <SpeechContext.Provider value={value}>{children}</SpeechContext.Provider>
}

export function useKlaroSpeech() {
  const value = useContext(SpeechContext)
  if (!value) throw new Error('useKlaroSpeech must be used inside SpeechProvider')
  return value
}
