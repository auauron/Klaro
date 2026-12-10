'use client'

import { Monitor, Moon, Sun, type LucideIcon } from 'lucide-react'
import { copy } from './klaro-copy'
import { themeChoices, type ThemeChoice } from './hooks'
import { useKlaroSettings } from './settings-provider'

const icons: Record<ThemeChoice, LucideIcon> = { system: Monitor, light: Sun, dark: Moon }

/**
 * Light, Dark or System default, as three large buttons with an icon and a
 * word each. Changes apply at once. With System default, the line underneath
 * says which appearance the device is using right now.
 */
export function ThemeToggle({ labelledBy }: { labelledBy: string }) {
  const { language, theme, resolvedTheme, update } = useKlaroSettings()
  const t = copy[language]
  const names: Record<ThemeChoice, string> = { system: t.themeSystem, light: t.themeLight, dark: t.themeDark }

  return (
    <>
      <div role="group" aria-labelledby={labelledBy} className="grid grid-cols-3 gap-1 rounded-xl border border-border bg-card p-1">
        {themeChoices.map(choice => {
          const Icon = icons[choice]
          const selected = theme === choice
          return (
            <button
              key={choice}
              type="button"
              aria-pressed={selected}
              onClick={() => update({ theme: choice })}
              className={`flex min-h-16 min-w-0 flex-col items-center justify-center gap-1 rounded-lg px-1 py-2 text-center font-extrabold leading-tight transition ${selected ? 'bg-primary text-primary-foreground' : 'text-muted-foreground hover:bg-muted hover:text-foreground'}`}
            >
              <Icon size={22} aria-hidden="true" />
              <span className="[hyphens:none] [overflow-wrap:normal]">{names[choice]}</span>
            </button>
          )
        })}
      </div>
      {theme === 'system' && (
        <p className="mt-2 text-sm text-muted-foreground">{t.themeNow(resolvedTheme === 'dark' ? t.themeDark : t.themeLight)}</p>
      )}
    </>
  )
}
