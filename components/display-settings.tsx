'use client'

import { Contrast, Languages, RotateCcw, Type, ZoomIn } from 'lucide-react'
import { copy, type Language } from './klaro-copy'
import { textSizes, type ContrastMode } from './hooks'
import { useKlaroSettings } from './settings-provider'

const labelClass = 'flex items-center gap-2 text-lg font-extrabold'
const selectClass = 'mt-3 min-h-12 w-full rounded-xl border border-border bg-background px-3 text-base font-bold text-foreground'
const cardClass = 'rounded-3xl border border-border bg-card p-5'

/**
 * The full display settings, grouped and labeled. Used on the Accessibility
 * page; every control changes the whole app through the shared settings.
 */
export function DisplaySettings() {
  const { language, contrast, textSize, update, reset, magnifier, setMagnifier } = useKlaroSettings()
  const t = copy[language]

  return (
    <div className="mx-auto max-w-2xl">
      <h1 className="text-3xl font-black">{t.accessibilityTitle}</h1>
      <p className="mt-2 leading-relaxed text-muted-foreground">{t.settingsIntro}</p>

      <div className="mt-6 flex flex-col gap-4">
        <section className={cardClass}>
          <label htmlFor="settings-language" className={labelClass}>
            <Languages size={20} aria-hidden="true" className="text-primary" /> {t.language}
          </label>
          <select id="settings-language" className={selectClass} value={language} onChange={e => update({ language: e.target.value as Language })}>
            <option value="en">English</option>
            <option value="fil">Filipino</option>
          </select>
        </section>

        <section className={cardClass}>
          <label htmlFor="settings-contrast" className={labelClass}>
            <Contrast size={20} aria-hidden="true" className="text-primary" /> {t.contrast}
          </label>
          <select id="settings-contrast" className={selectClass} value={contrast} onChange={e => update({ contrast: e.target.value as ContrastMode })}>
            <option value="standard">{t.standard}</option>
            <option value="soft">{t.soft}</option>
            <option value="high">{t.high}</option>
          </select>
        </section>

        <section className={cardClass}>
          <label htmlFor="settings-text-size" className={labelClass}>
            <Type size={20} aria-hidden="true" className="text-primary" /> {t.textSize}
          </label>
          <select id="settings-text-size" className={selectClass} value={textSize} onChange={e => update({ textSize: Number(e.target.value) })}>
            {textSizes.map(value => <option value={value} key={value}>{value}%</option>)}
          </select>
        </section>

        <section className={cardClass} aria-labelledby="settings-magnifier">
          <h2 id="settings-magnifier" className={labelClass}>
            <ZoomIn size={20} aria-hidden="true" className="text-primary" /> {t.magnifier}
          </h2>
          <button
            type="button"
            data-magnifier-control
            aria-pressed={magnifier}
            aria-describedby={magnifier ? 'settings-magnifier-help' : undefined}
            onClick={() => setMagnifier(!magnifier)}
            className={`mt-3 inline-flex min-h-12 items-center gap-2 rounded-xl border-2 border-primary px-5 font-extrabold ${magnifier ? 'bg-primary text-primary-foreground' : 'bg-card text-primary'}`}
          >
            <ZoomIn size={18} aria-hidden="true" /> {t.magnifier}
          </button>
          {magnifier && <p id="settings-magnifier-help" role="status" className="mt-3 font-bold leading-relaxed text-muted-foreground">{t.magnifierHelp}</p>}
        </section>

        <button
          type="button"
          onClick={reset}
          className="inline-flex min-h-12 items-center justify-center gap-2 rounded-xl border-2 border-primary px-5 font-extrabold text-primary"
        >
          <RotateCcw size={18} aria-hidden="true" /> {t.reset}
        </button>
      </div>
    </div>
  )
}
