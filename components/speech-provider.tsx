'use client'

import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from 'react'
import { usePathname } from 'next/navigation'
import { useKlaroSettings } from './settings-provider'

type SpeechValue = {
  supported: boolean
  speaking: boolean
  paused: boolean
  hasVoice: boolean
  play: (text: string) => void
  pause: () => void
  resume: () => void
  stop: () => void
  toggle: (text: string) => void
}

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
  const { language, speechRate } = useKlaroSettings()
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
    return () => window.speechSynthesis.removeEventListener('voiceschanged', load)
  }, [])

  const hasVoice = useMemo(() => {
    // Before the browser has listed its voices, do not warn the user.
    if (!voices.length) return true
    const prefixes = language === 'fil' ? ['fil', 'tl'] : ['en']
    return voices.some(voice => prefixes.some(prefix => voice.lang.toLowerCase().startsWith(prefix)))
  }, [voices, language])

  const stop = useCallback(() => {
    token.current += 1
    setSpeaking(false)
    setPaused(false)
    if ('speechSynthesis' in window) window.speechSynthesis.cancel()
  }, [])

  const play = useCallback((text: string) => {
    if (!('speechSynthesis' in window)) return
    const chunks = splitText(text)
    if (!chunks.length) return
    const synth = window.speechSynthesis
    // Any older reading is discarded, and its callbacks are ignored.
    token.current += 1
    const current = token.current
    synth.cancel()

    const prefixes = language === 'fil' ? ['fil', 'tl'] : ['en']
    const voice = voices.find(item => prefixes.some(prefix => item.lang.toLowerCase().startsWith(prefix)))

    setSpeaking(true)
    setPaused(false)

    // Chrome sometimes drops speech queued in the same tick as cancel().
    window.setTimeout(() => {
      if (current !== token.current) return
      chunks.forEach((chunk, index) => {
        const utterance = new SpeechSynthesisUtterance(chunk)
        utterance.lang = language === 'fil' ? 'fil-PH' : 'en-PH'
        utterance.rate = speechRate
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
  }, [language, voices, speechRate])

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
    () => ({ supported, speaking, paused, hasVoice, play, pause, resume, stop, toggle }),
    [supported, speaking, paused, hasVoice, play, pause, resume, stop, toggle],
  )

  return <SpeechContext.Provider value={value}>{children}</SpeechContext.Provider>
}

export function useKlaroSpeech() {
  const value = useContext(SpeechContext)
  if (!value) throw new Error('useKlaroSpeech must be used inside SpeechProvider')
  return value
}
