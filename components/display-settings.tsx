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
      <div className="tone-pink flex flex-col items-start gap-3 @xs:flex-row @xs:gap-4 @2xl:items-center">
        <span className="flex h-12 w-12 shrink-0 items-center justify-center k-line rounded-2xl bg-tone text-tone-on @2xl:h-16 @2xl:w-16">
          <Accessibility size={32} aria-hidden="true" />
        </span>
        <div className="min-w-0">
          <h1 className="text-2xl font-black @2xl:text-3xl @3xl:text-4xl">{t.accessibilityTitle}</h1>
          <p className="mt-1 text-muted-foreground @2xl:text-lg">{t.settingsIntro}</p>
        </div>
      </div>
      <div className="mt-8">
        <SettingsControls />
      </div>
    </div>
  )
}
