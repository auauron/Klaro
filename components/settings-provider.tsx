'use client'

import { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from 'react'
import { useSettings, type Settings } from './hooks'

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
  const { language, contrast, textSize, update } = useSettings()
  const [magnifier, setMagnifier] = useState(false)

  // The contrast theme is applied to the whole document, on every page.
  useEffect(() => {
    document.documentElement.dataset.contrast = contrast
  }, [contrast])

  const reset = useCallback(() => {
    update({ language: 'en', contrast: 'standard', textSize: 100 })
    setMagnifier(false)
  }, [update])

  return (
    <SettingsContext.Provider value={{ language, contrast, textSize, update, reset, magnifier, setMagnifier }}>
      {children}
    </SettingsContext.Provider>
  )
}

export function useKlaroSettings() {
  const value = useContext(SettingsContext)
  if (!value) throw new Error('useKlaroSettings must be used inside SettingsProvider')
  return value
}
