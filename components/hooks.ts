'use client'

import { useCallback, useEffect, useRef, useState, type KeyboardEvent, type RefObject } from 'react'
import type { Language } from './klaro-copy'

export const contrastModes = ['standard', 'high', 'low', 'protanopia', 'deuteranopia', 'tritanopia', 'grayscale'] as const
export type ContrastMode = (typeof contrastModes)[number]
export const textSizes = [100, 125, 150, 170, 200] as const
export type Settings = { language: Language; contrast: ContrastMode; textSize: number; selectToSpeech: boolean; speechRate: number; voiceGender: VoiceGender; theme: ThemeChoice }

// Reading speed, as the browser's speech engine understands them.
// Light, dark, or follow the device. New visitors follow the device.
export const themeChoices = ['system', 'light', 'dark'] as const
export type ThemeChoice = (typeof themeChoices)[number]
export const voiceGenders = ['female', 'male'] as const
export type VoiceGender = (typeof voiceGenders)[number]
export const speechRateRange = { min: 0.5, max: 2, step: 0.1, default: 0.9 }
const clampTo = (range: { min: number; max: number; default: number }, value: unknown) =>
  typeof value === 'number' && Number.isFinite(value) ? Math.min(range.max, Math.max(range.min, value)) : range.default

export const defaults: Settings = { language: 'en', contrast: 'standard', textSize: 100, selectToSpeech: false, speechRate: speechRateRange.default, voiceGender: 'female', theme: 'system' }
const SETTINGS_KEY = 'klaro-settings'

/** Display settings that are remembered on this device between visits. */
export function useSettings() {
  const [settings, setSettings] = useState<Settings>(defaults)
  const [loaded, setLoaded] = useState(false)

  // Load once in the browser. The server always renders the defaults.
  useEffect(() => {
    let saved: { language?: string; contrast?: string; textSize?: number; selectToSpeech?: boolean; speechRate?: number; voiceGender?: string; theme?: string } = {}
    try { saved = JSON.parse(localStorage.getItem(SETTINGS_KEY) ?? '{}') } catch {}
    const prefersHigh = window.matchMedia?.('(prefers-contrast: more)').matches
    const prefersFil = navigator.language?.toLowerCase().startsWith('fil') || navigator.language?.toLowerCase().startsWith('tl')
    // Migrate older saved settings: 'soft' became 'low', and 175% became 170%.
    const contrast = saved.contrast === 'soft' ? 'low' : saved.contrast
    const textSize = saved.textSize === 175 ? 170 : saved.textSize
    setSettings({
      language: saved.language === 'fil' || saved.language === 'en' ? saved.language : prefersFil ? 'fil' : 'en',
      contrast: contrastModes.includes(contrast as ContrastMode) ? contrast as ContrastMode : prefersHigh ? 'high' : 'standard',
      textSize: textSizes.includes(textSize as (typeof textSizes)[number]) ? textSize! : 100,
      selectToSpeech: saved.selectToSpeech === true,
      speechRate: clampTo(speechRateRange, saved.speechRate),
      voiceGender: saved.voiceGender === 'male' ? 'male' : 'female',
      theme: themeChoices.includes(saved.theme as ThemeChoice) ? saved.theme as ThemeChoice : 'system',
    })
    setLoaded(true)
  }, [])

  useEffect(() => {
    if (!loaded) return
    try { localStorage.setItem(SETTINGS_KEY, JSON.stringify(settings)) } catch {}
  }, [settings, loaded])

  // Text size scales the root font size, so the whole layout grows and still fits the screen.
  // Waits for the saved settings, so the size set by the start-up script is not reset to 100% first.
  useEffect(() => {
    if (!loaded) return
    document.documentElement.style.fontSize = settings.textSize === 100 ? '' : `${settings.textSize}%`
    // Icons have fixed pixel sizes, so they are scaled along with the text (see globals.css).
    document.documentElement.style.setProperty('--text-scale', String(settings.textSize / 100))
    document.documentElement.lang = settings.language
  }, [settings.textSize, settings.language, loaded])

  const update = useCallback((change: Partial<Settings>) => setSettings(current => ({ ...current, ...change })), [])
  // loaded: false until the saved settings are read, so nothing overwrites what
  // the start-up script in the layout already applied (no flash of the wrong theme).
  return { ...settings, loaded, update }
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

  // Escape still closes the dialog if focus has ended up outside it (for
  // example on the page body after a button inside it disappeared).
  const closeRef = useRef(onClose)
  closeRef.current = onClose
  useEffect(() => {
    const onKey = (event: globalThis.KeyboardEvent) => {
      if (event.key !== 'Escape') return
      const active = document.activeElement
      if (active && active !== document.body && active.closest('[role="dialog"]')) return
      closeRef.current()
    }
    document.addEventListener('keydown', onKey)
    return () => document.removeEventListener('keydown', onKey)
  }, [])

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
