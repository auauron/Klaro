'use client'

import { copy } from './klaro-copy'
import { contrastModes, type ContrastMode } from './hooks'
import { useKlaroSettings } from './settings-provider'

const labels = (language: 'en' | 'fil'): Record<ContrastMode, string> => {
  const t = copy[language]
  return {
    standard: t.standard,
    high: t.high,
    low: t.low,
    protanopia: t.protanopia,
    deuteranopia: t.deuteranopia,
    tritanopia: t.tritanopia,
    grayscale: t.grayscale,
  }
}

/** One contrast chooser, including the color-blind and grayscale filters. */
export function ContrastSelect({ id, value, onChange, className }: {
  id?: string
  value: ContrastMode
  onChange: (value: ContrastMode) => void
  className?: string
}) {
  const { language } = useKlaroSettings()
  const names = labels(language)
  return (
    <select id={id} className={className} value={value} onChange={event => onChange(event.target.value as ContrastMode)}>
      {contrastModes.map(mode => <option key={mode} value={mode}>{names[mode]}</option>)}
    </select>
  )
}
