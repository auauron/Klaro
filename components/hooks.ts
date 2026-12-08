'use client'

import { useCallback, useEffect, useState, type KeyboardEvent, type RefObject } from 'react'
import type { Language } from './klaro-copy'

export type ContrastMode = 'standard' | 'soft' | 'high'
export const textSizes = [100, 125, 150, 175, 200] as const
export type Settings = { language: Language; contrast: ContrastMode; textSize: number }

const defaults: Settings = { language: 'en', contrast: 'standard', textSize: 100 }
const SETTINGS_KEY = 'klaro-settings'

/** Display settings that are remembered on this device between visits. */
export function useSettings() {
  const [settings, setSettings] = useState<Settings>(defaults)
  const [loaded, setLoaded] = useState(false)

  // Load once in the browser. The server always renders the defaults.
  useEffect(() => {
    let saved: Partial<Settings> = {}
    try { saved = JSON.parse(localStorage.getItem(SETTINGS_KEY) ?? '{}') } catch {}
    const prefersHigh = window.matchMedia?.('(prefers-contrast: more)').matches
    const prefersFil = navigator.language?.toLowerCase().startsWith('fil') || navigator.language?.toLowerCase().startsWith('tl')
    setSettings({
      language: saved.language === 'fil' || saved.language === 'en' ? saved.language : prefersFil ? 'fil' : 'en',
      contrast: saved.contrast === 'soft' || saved.contrast === 'high' || saved.contrast === 'standard' ? saved.contrast : prefersHigh ? 'high' : 'standard',
      textSize: textSizes.includes(saved.textSize as (typeof textSizes)[number]) ? saved.textSize! : 100,
    })
    setLoaded(true)
  }, [])

  useEffect(() => {
    if (!loaded) return
    try { localStorage.setItem(SETTINGS_KEY, JSON.stringify(settings)) } catch {}
  }, [settings, loaded])

  // Text size scales the root font size, so the whole layout grows and still fits the screen.
  useEffect(() => {
    document.documentElement.style.fontSize = settings.textSize === 100 ? '' : `${settings.textSize}%`
    // Icons have fixed pixel sizes, so they are scaled along with the text (see globals.css).
    document.documentElement.style.setProperty('--text-scale', String(settings.textSize / 100))
    document.documentElement.lang = settings.language
  }, [settings.textSize, settings.language])

  const update = useCallback((change: Partial<Settings>) => setSettings(current => ({ ...current, ...change })), [])
  return { ...settings, update }
}

/** Read text aloud with the browser's built-in voices, where available. */
export function useSpeech(language: Language) {
  const [supported, setSupported] = useState(true)
  const [speaking, setSpeaking] = useState(false)
  const [hasVoice, setHasVoice] = useState(true)

  useEffect(() => {
    if (!('speechSynthesis' in window)) { setSupported(false); return }
    const check = () => {
      const voices = window.speechSynthesis.getVoices()
      if (!voices.length) return
      const prefixes = language === 'fil' ? ['fil', 'tl'] : ['en']
      setHasVoice(voices.some(voice => prefixes.some(prefix => voice.lang.toLowerCase().startsWith(prefix))))
    }
    check()
    window.speechSynthesis.addEventListener('voiceschanged', check)
    return () => window.speechSynthesis.removeEventListener('voiceschanged', check)
  }, [language])

  useEffect(() => () => { if ('speechSynthesis' in window) window.speechSynthesis.cancel() }, [])

  const speak = useCallback((text: string) => {
    if (!('speechSynthesis' in window) || !text.trim()) return
    window.speechSynthesis.cancel()
    const utterance = new SpeechSynthesisUtterance(text)
    utterance.lang = language === 'fil' ? 'fil-PH' : 'en-PH'
    utterance.rate = 0.9
    utterance.onend = () => setSpeaking(false)
    utterance.onerror = () => setSpeaking(false)
    setSpeaking(true)
    window.speechSynthesis.speak(utterance)
  }, [language])

  const stop = useCallback(() => {
    if ('speechSynthesis' in window) window.speechSynthesis.cancel()
    setSpeaking(false)
  }, [])

  return { supported, speaking, hasVoice, speak, stop }
}

/**
 * Shared behaviour for pop-up dialogs: keeps keyboard focus inside, closes on Escape,
 * stops the page behind from scrolling, and returns focus to where it was on close.
 */
export function useDialog(onClose: () => void, initialFocus: RefObject<HTMLElement | null>) {
  useEffect(() => {
    const opener = document.activeElement as HTMLElement | null
    const overflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    initialFocus.current?.focus()
    return () => {
      document.body.style.overflow = overflow
      // Put focus back where it was, so keyboard and screen reader users don't lose their place.
      if (opener?.isConnected) opener.focus()
    }
  }, [initialFocus])

  return useCallback((event: KeyboardEvent<HTMLElement>) => {
    if (event.key === 'Escape') { event.stopPropagation(); onClose(); return }
    if (event.key !== 'Tab') return
    const items = Array.from(event.currentTarget.querySelectorAll<HTMLElement>('button:not([disabled]), a[href], input, select, textarea, [tabindex="0"]'))
    const first = items[0]
    const last = items[items.length - 1]
    if (event.shiftKey && document.activeElement === first) { event.preventDefault(); last?.focus() }
    else if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first?.focus() }
  }, [onClose])
}

/** A list of ticked checklist items for one service, kept on this device. */
export function useChecklist(slug: string) {
  const key = `klaro-checklist-${slug}`
  const [ticked, setTicked] = useState<number[]>([])
  useEffect(() => {
    try { setTicked(JSON.parse(localStorage.getItem(key) ?? '[]')) } catch { setTicked([]) }
  }, [key])

  const toggle = useCallback((index: number) => {
    setTicked(current => {
      const next = current.includes(index) ? current.filter(item => item !== index) : [...current, index]
      try { localStorage.setItem(key, JSON.stringify(next)) } catch {}
      return next
    })
  }, [key])

  return { ticked, toggle }
}
