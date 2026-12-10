'use client'

import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react'
import { defaults, useSettings, type Settings } from './hooks'

type SettingsContextValue = Settings & {
  update: (change: Partial<Settings>) => void
  reset: () => void
  magnifier: boolean
  setMagnifier: (active: boolean) => void
}

const SettingsContext = createContext<SettingsContextValue | null>(null)

/**
 * One set of display preferences for the whole app. Lives in the root layout,
 * so settings stay the same while moving between pages, and are remembered
 * on this device (see useSettings).
 */
export function SettingsProvider({ children }: { children: ReactNode }) {
  const { language, contrast, textSize, selectToSpeech, speechRate, voiceGender, update } = useSettings()
  const [magnifier, setMagnifier] = useState(false)

  // The contrast theme is applied to the whole document, on every page.
  useEffect(() => {
    document.documentElement.dataset.contrast = contrast
  }, [contrast])

  const reset = useCallback(() => {
    update(defaults)
    setMagnifier(false)
  }, [update])

  const value = useMemo(
    () => ({ language, contrast, textSize, selectToSpeech, speechRate, voiceGender, update, reset, magnifier, setMagnifier }),
    [language, contrast, textSize, selectToSpeech, speechRate, voiceGender, update, reset, magnifier],
  )

  return <SettingsContext.Provider value={value}>{children}</SettingsContext.Provider>
}

export function useKlaroSettings() {
  const value = useContext(SettingsContext)
  if (!value) throw new Error('useKlaroSettings must be used inside SettingsProvider')
  return value
}
