'use client'

import { Contrast, Languages, Pause, Play, RotateCcw, Square, Type, Volume2, ZoomIn } from 'lucide-react'
import { copy, type Language } from './klaro-copy'
import { textSizes } from './hooks'
import { useKlaroSettings } from './settings-provider'
import { useKlaroSpeech } from './speech-provider'
import { ContrastSelect } from './contrast-select'

const labelClass = 'flex items-center gap-3 text-lg font-extrabold [&>svg]:box-content [&>svg]:shrink-0 [&>svg]:rounded-lg [&>svg]:bg-tone-soft [&>svg]:p-2 [&>svg]:text-tone'
const selectClass = 'mt-2 min-h-12 w-full rounded-xl border border-border bg-card px-3 text-base font-bold text-foreground'
const cardClass = 'rounded-2xl border border-border bg-card p-4 shadow-sm'
const buttonClass = 'inline-flex min-h-12 items-center justify-center gap-2 rounded-xl border-2 border-primary px-4 font-extrabold text-primary'

/**
 * Every accessibility control in one place. Used both on the Accessibility
 * page and in the floating accessibility menu, so the two can never drift apart.
 */
export function SettingsControls({ idPrefix = 'settings' }: { idPrefix?: string }) {
  const { language, contrast, textSize, selectToSpeech, update, reset, magnifier, setMagnifier } = useKlaroSettings()
  const speech = useKlaroSpeech()
  const t = copy[language]
  const id = (name: string) => `${idPrefix}-${name}`

  const readPage = () => {
    const main = document.getElementById('main-content')
    speech.play(main?.innerText ?? '')
  }

  return (
    <div className="flex flex-col gap-3">
      <section className={`${cardClass} tone-blue`}>
        <label htmlFor={id('language')} className={labelClass}>
          <Languages size={20} aria-hidden="true" /> {t.language}
        </label>
        <select id={id('language')} className={selectClass} value={language} onChange={event => update({ language: event.target.value as Language })}>
          <option value="en">English</option>
          <option value="fil">Filipino</option>
        </select>
      </section>

      <section className={`${cardClass} tone-purple`}>
        <label htmlFor={id('contrast')} className={labelClass}>
          <Contrast size={20} aria-hidden="true" /> {t.contrast}
        </label>
        <ContrastSelect id={id('contrast')} value={contrast} onChange={value => update({ contrast: value })} className={selectClass} />
        <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{t.colorNote}</p>
      </section>

      <section className={`${cardClass} tone-orange`}>
        <label htmlFor={id('text-size')} className={labelClass}>
          <Type size={20} aria-hidden="true" /> {t.textSize}
        </label>
        <select id={id('text-size')} className={selectClass} value={textSize} onChange={event => update({ textSize: Number(event.target.value) })}>
          {textSizes.map(value => <option value={value} key={value}>{value}%</option>)}
        </select>
      </section>

      <section className={`${cardClass} tone-green`}>
        <label htmlFor={id('select-speech')} className="flex min-h-12 cursor-pointer items-center justify-between gap-3">
          <span className={labelClass}>
            <Volume2 size={20} aria-hidden="true" /> {t.selectToSpeech}
          </span>
          <input
            id={id('select-speech')}
            type="checkbox"
            checked={selectToSpeech}
            onChange={event => update({ selectToSpeech: event.target.checked })}
            className="h-6 w-6 shrink-0 accent-[var(--ui-primary)]"
          />
        </label>
        <p className="mt-1 text-sm leading-relaxed text-muted-foreground">{t.selectToSpeechHelp}</p>
      </section>

      {speech.supported && (
        <section className={`${cardClass} tone-teal`} aria-live="polite">
          <p className={labelClass}>
            <Volume2 size={20} aria-hidden="true" /> {t.readPage}
          </p>
          {!speech.speaking ? (
            <button type="button" onClick={readPage} className={`${buttonClass} mt-2 w-full`}>
              <Play size={18} aria-hidden="true" /> {t.readPage}
            </button>
          ) : (
            <div className="mt-2 flex flex-wrap gap-2">
              <button type="button" onClick={speech.paused ? speech.resume : speech.pause} className={`${buttonClass} flex-1`}>
                {speech.paused ? <Play size={18} aria-hidden="true" /> : <Pause size={18} aria-hidden="true" />}
                {speech.paused ? t.resume : t.pause}
              </button>
              <button type="button" onClick={speech.stop} className={buttonClass}>
                <Square size={18} aria-hidden="true" /> {t.stop}
              </button>
            </div>
          )}
          {!speech.hasVoice && language === 'fil' && <p className="mt-2 text-sm text-muted-foreground">{t.noVoice}</p>}
        </section>
      )}

      <section className={`${cardClass} tone-pink`}>
        <p id={id('magnifier-title')} className={labelClass}>
          <ZoomIn size={20} aria-hidden="true" /> {t.magnifier}
        </p>
        <button
          type="button"
          data-magnifier-control
          aria-pressed={magnifier}
          aria-describedby={magnifier ? id('magnifier-help') : undefined}
          onClick={() => setMagnifier(!magnifier)}
          className={`mt-2 inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-xl border-2 border-primary px-4 font-extrabold ${magnifier ? 'bg-primary text-primary-foreground' : 'bg-card text-primary'}`}
        >
          <ZoomIn size={18} aria-hidden="true" /> {t.magnifier}
        </button>
        {magnifier && <p id={id('magnifier-help')} role="status" className="mt-2 text-sm font-bold leading-relaxed text-muted-foreground">{t.magnifierHelp}</p>}
      </section>

      <button type="button" onClick={reset} className={buttonClass}>
        <RotateCcw size={18} aria-hidden="true" /> {t.reset}
      </button>
    </div>
  )
}
