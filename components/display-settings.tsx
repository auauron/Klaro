'use client'

import { Accessibility } from 'lucide-react'
import { copy } from './klaro-copy'
import { useKlaroSettings } from './settings-provider'
import { SettingsControls } from './settings-controls'

/** The Accessibility page: every setting, laid out wide in two groups. */
export function DisplaySettings() {
  const { language } = useKlaroSettings()
  const t = copy[language]

  return (
    <div>
      <div className="tone-pink flex items-center gap-4">
        <span className="flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl bg-tone text-tone-on shadow-md">
          <Accessibility size={32} aria-hidden="true" />
        </span>
        <div className="min-w-0">
          <h1 className="text-3xl font-black sm:text-4xl">{t.accessibilityTitle}</h1>
          <p className="mt-1 text-lg text-muted-foreground">{t.settingsIntro}</p>
        </div>
      </div>
      <div className="mt-8">
        <SettingsControls />
      </div>
    </div>
  )
}
