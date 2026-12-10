'use client'

import { useState } from 'react'
import { Accessibility, ChevronDown, Contrast, Languages, Type, ZoomIn } from 'lucide-react'
import { copy, type Language } from './klaro-copy'
import { textSizes } from './hooks'
import { useKlaroSettings } from './settings-provider'
import { ContrastSelect } from './contrast-select'

const labelClass = 'flex items-center gap-1 text-sm font-extrabold text-muted-foreground'
const selectClass = 'min-h-12 rounded-lg border border-border bg-card px-3 text-base font-bold text-foreground'

/** Quick display controls under the header. The full set is in the accessibility menu. */
export function AccessibilityToolbar() {
  const { language, contrast, textSize, update, reset, magnifier, setMagnifier } = useKlaroSettings()
  const t = copy[language]
  // On small screens the options fold away behind one button, so the page content comes first.
  const [open, setOpen] = useState(false)

  return (
    <section aria-label={t.display} className="relative z-10 border-b border-border bg-card px-4 py-3 text-foreground shadow-sm sm:px-6">
      <div className="mx-auto flex max-w-7xl flex-wrap items-end gap-x-6 gap-y-3">
        <div className="flex w-full flex-wrap items-center justify-between gap-3 sm:w-auto sm:self-center">
          <div className="hidden items-center gap-2 font-black text-primary sm:flex">
            <Accessibility size={20} aria-hidden="true" />
            <span>{t.display}</span>
          </div>
          <button
            type="button"
            aria-expanded={open}
            aria-controls="display-options"
            onClick={() => setOpen(!open)}
            className="inline-flex min-h-12 items-center gap-2 rounded-lg border border-primary px-3 font-extrabold text-primary sm:hidden"
          >
            <Accessibility size={20} aria-hidden="true" />
            {t.display}
            <ChevronDown size={18} aria-hidden="true" className={open ? 'rotate-180' : ''} />
          </button>
          {/* Language stays visible on phones because many people need it first. */}
          <label className="sm:hidden">
            <span className="sr-only">{t.language}</span>
            <select className={selectClass} value={language} onChange={event => update({ language: event.target.value as Language })}>
              <option value="en">English</option>
              <option value="fil">Filipino</option>
            </select>
          </label>
        </div>

        <div id="display-options" className={`${open ? 'flex' : 'hidden'} w-full flex-wrap items-end gap-3 sm:flex sm:w-auto sm:gap-4`}>
          <label className="hidden flex-col gap-1 sm:flex">
            <span className={labelClass}><Languages size={16} aria-hidden="true" />{t.language}</span>
            <select className={selectClass} value={language} onChange={event => update({ language: event.target.value as Language })}>
              <option value="en">English</option>
              <option value="fil">Filipino</option>
            </select>
          </label>
          <label className="flex flex-col gap-1">
            <span className={labelClass}><Contrast size={16} aria-hidden="true" />{t.contrast}</span>
            <ContrastSelect value={contrast} onChange={value => update({ contrast: value })} className={selectClass} />
          </label>
          <label className="flex flex-col gap-1">
            <span className={labelClass}><Type size={16} aria-hidden="true" />{t.textSize}</span>
            <select className={selectClass} value={textSize} onChange={event => update({ textSize: Number(event.target.value) })}>
              {textSizes.map(value => <option value={value} key={value}>{value}%</option>)}
            </select>
          </label>
          <button
            type="button"
            data-magnifier-control
            aria-pressed={magnifier}
            aria-describedby={magnifier ? 'magnifier-help' : undefined}
            onClick={() => setMagnifier(!magnifier)}
            className={`inline-flex min-h-12 items-center gap-2 rounded-lg border border-primary px-3 font-extrabold ${magnifier ? 'bg-primary text-primary-foreground' : 'bg-card text-primary'}`}
          >
            <ZoomIn size={18} aria-hidden="true" />
            {t.magnifier}
          </button>
          <button
            type="button"
            onClick={reset}
            className="min-h-12 rounded-lg px-3 font-extrabold text-primary underline underline-offset-4"
          >
            {t.reset}
          </button>
        </div>
        {magnifier && <p id="magnifier-help" role="status" className="basis-full font-bold text-muted-foreground">{t.magnifierHelp}</p>}
      </div>
    </section>
  )
}
