'use client'

import { copy, type Language } from './klaro-copy'
import { useKlaroSettings } from './settings-provider'
import { PhilippineFlag, UsFlag } from './flags'

const options: { value: Language; name: string; Flag: typeof UsFlag }[] = [
  { value: 'en', name: 'English', Flag: UsFlag },
  { value: 'fil', name: 'Filipino', Flag: PhilippineFlag },
]

/**
 * English / Filipino choice as two large buttons, each with its flag and its
 * name written in that language, so people can find their language even when
 * the page is in the other one. Used in the sidebar (flag above the name, to
 * fit the narrow column) and in the settings (flag beside the name).
 */
export function LanguageToggle({ size = 'normal', labelledBy }: { size?: 'normal' | 'large'; labelledBy?: string }) {
  const { language, update } = useKlaroSettings()
  const large = size === 'large'
  return (
    <div
      role="group"
      aria-label={labelledBy ? undefined : copy[language].language}
      aria-labelledby={labelledBy}
      className={`grid grid-cols-2 gap-1 rounded-xl bg-card p-1 ${large ? 'border border-border' : ''}`}
    >
      {options.map(({ value, name, Flag }) => {
        const selected = language === value
        return (
          <button
            key={value}
            type="button"
            lang={value}
            aria-pressed={selected}
            onClick={() => update({ language: value })}
            className={`flex min-w-0 items-center justify-center rounded-lg font-extrabold transition ${large ? 'min-h-14 gap-2 px-2 text-lg' : 'min-h-14 flex-col gap-1 px-1 py-2'} ${selected ? 'bg-primary text-primary-foreground' : 'text-muted-foreground hover:bg-muted hover:text-foreground'}`}
          >
            <Flag className={large ? 'h-5 w-10' : 'h-4 w-8'} />
            {/* Names never break mid-word ("Englis-h"); the narrow sidebar stacks the flag on top instead. */}
            <span className="[overflow-wrap:normal] [hyphens:none]">{name}</span>
          </button>
        )
      })}
    </div>
  )
}
