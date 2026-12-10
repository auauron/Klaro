'use client'

import { copy } from './klaro-copy'
import { useKlaroSettings } from './settings-provider'
import { SettingsControls } from './settings-controls'

/** The Accessibility page: the same controls as the floating menu, with space to breathe. */
export function DisplaySettings() {
  const { language } = useKlaroSettings()
  const t = copy[language]

  return (
    <div className="mx-auto max-w-2xl">
      <h1 className="text-3xl font-black">{t.accessibilityTitle}</h1>
      <p className="mt-2 leading-relaxed text-muted-foreground">{t.settingsIntro}</p>
      <div className="mt-6">
        <SettingsControls />
      </div>
    </div>
  )
}
