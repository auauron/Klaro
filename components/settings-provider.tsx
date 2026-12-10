'use client'

import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react'
import { defaults, useSettings, type Settings } from './hooks'

type SettingsContextValue = Settings & {
  update: (change: Partial<Settings>) => void
  reset: () => void
  magnifier: boolean
  setMagnifier: (active: boolean) => void
  /** The theme actually shown: the device's when the choice is System. */
  resolvedTheme: 'light' | 'dark'
}

const SettingsContext = createContext<SettingsContextValue | null>(null)
const DARK_QUERY = '(prefers-color-scheme: dark)'

/** Follows the device's light or dark appearance, and updates when it changes. */
function useDevicePrefersDark() {
  const [dark, setDark] = useState(false)
  useEffect(() => {
    const query = window.matchMedia?.(DARK_QUERY)
    if (!query) return
    setDark(query.matches)
    const onChange = (event: MediaQueryListEvent) => setDark(event.matches)
    query.addEventListener('change', onChange)
    return () => query.removeEventListener('change', onChange)
  }, [])
  return dark
}

/**
 * One set of display preferences for the whole app. Lives in the root layout,
 * so settings stay the same while moving between pages, and are remembered
 * on this device (see useSettings).
 */
export function SettingsProvider({ children }: { children: ReactNode }) {
  const { language, contrast, textSize, selectToSpeech, speechRate, voiceGender, theme, loaded, update } = useSettings()
  const [magnifier, setMagnifier] = useState(false)
  const deviceDark = useDevicePrefersDark()
  const resolvedTheme = theme === 'system' ? (deviceDark ? 'dark' : 'light') : theme

  // Contrast and theme are applied to the whole document, on every page, as
  // soon as they change. Until the saved settings are read, the start-up
  // script in the layout has already applied them, so nothing is overwritten.
  useEffect(() => {
    if (!loaded) return
    document.documentElement.dataset.contrast = contrast
  }, [contrast, loaded])

  useEffect(() => {
    if (!loaded) return
    const root = document.documentElement
    root.dataset.theme = resolvedTheme
    root.style.colorScheme = resolvedTheme
  }, [resolvedTheme, loaded])

  const reset = useCallback(() => {
    update(defaults)
    setMagnifier(false)
  }, [update])

  const value = useMemo(
    () => ({ language, contrast, textSize, selectToSpeech, speechRate, voiceGender, theme, resolvedTheme, update, reset, magnifier, setMagnifier }),
    [language, contrast, textSize, selectToSpeech, speechRate, voiceGender, theme, resolvedTheme, update, reset, magnifier],
  )

  return <SettingsContext.Provider value={value}>{children}</SettingsContext.Provider>
}

export function useKlaroSettings() {
  const value = useContext(SettingsContext)
  if (!value) throw new Error('useKlaroSettings must be used inside SettingsProvider')
  return value
}
