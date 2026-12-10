'use client'

import { AudioLines, Check, Contrast, Languages, Pause, Play, RotateCcw, Square, SunMoon, Type, Volume2, X, ZoomIn } from 'lucide-react'
import { copy } from './klaro-copy'
import { speechRateRange, textSizes, voiceGenders } from './hooks'
import { useKlaroSettings } from './settings-provider'
import { useKlaroSpeech } from './speech-provider'
import { ContrastSelect } from './contrast-select'
import { LanguageToggle } from './language-toggle'
import { ThemeToggle } from './theme-toggle'

const labelClass = 'flex min-w-0 flex-col items-start gap-2 text-lg font-extrabold @2xs:flex-row @2xs:items-center @2xs:gap-3'
const selectClass = 'mt-2 min-h-12 w-full rounded-xl border border-border bg-card px-3 text-base font-bold text-foreground'
const groupClass = 'text-sm font-black uppercase tracking-[.14em] text-muted-foreground'
const cardClass ='rounded-2xl border border-border bg-card p-4 shadow-sm'
const buttonClass = 'inline-flex min-h-12 items-center justify-center gap-2 rounded-xl border-2 border-primary px-4 font-extrabold text-primary'

/**
 * A labelled slider for the reading voice. The current value is shown as
 * text (for example 1.2×), with the meaning of each end written underneath.
 * Arrow keys move it one step at a time.
 */
function VoiceSlider({ id, label, range, value, ends, onChange }: {
  id: string
  label: string
  range: { min: number; max: number; step: number }
  value: number
  ends: [string, string]
  onChange: (value: number) => void
}) {
  const shown = `${value.toFixed(1)}×`
  return (
    <div className="mt-4">
      <div className="flex items-center justify-between gap-2">
        <label htmlFor={id} className="font-extrabold">{label}</label>
        <span aria-hidden="true" className="rounded-lg bg-tone-soft px-2 py-0.5 font-black text-tone">{shown}</span>
      </div>
      <input
        id={id}
        type="range"
        min={range.min}
        max={range.max}
        step={range.step}
        value={value}
        aria-valuetext={shown}
        onChange={event => onChange(Number(event.target.value))}
        className="mt-1 h-10 w-full cursor-pointer accent-[var(--tone)]"
      />
      <div aria-hidden="true" className="flex justify-between text-sm font-bold text-muted-foreground">
        <span>{ends[0]}</span>
        <span>{ends[1]}</span>
      </div>
    </div>
  )
}

/**
 * Every accessibility control, shown on the Accessibility page in two groups:
 * how the page looks, and how it is read aloud.
 */
export function SettingsControls({ idPrefix = 'settings', layout = 'page' }: { idPrefix?: string; layout?: 'page' | 'panel' }) {
  const wide = layout === 'page'
  const { language, contrast, textSize, selectToSpeech, speechRate, voiceGender, update, reset, magnifier, setMagnifier } = useKlaroSettings()
  const speech = useKlaroSpeech()
  const t = copy[language]
  const id = (name: string) => `${idPrefix}-${name}`

  const readPage = () => {
    const main = document.getElementById('main-content')
    speech.play(main?.innerText ?? '')
  }

  return (
    <div className={`grid grid-cols-1 items-start gap-6 ${wide ? '@4xl:grid-cols-2' : ''}`}>
      <div className="flex flex-col gap-4">
      <h2 className={groupClass}>{t.display}</h2>
      <section className={`${cardClass} tone-blue`}>
        <p id={id('language')} className={labelClass}>
          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-tone-soft text-tone"><Languages size={20} aria-hidden="true" /></span> {t.language}
        </p>
        <div className="mt-2"><LanguageToggle size="large" labelledBy={id('language')} /></div>
      </section>

      <section className={`${cardClass} tone-teal`}>
        <p id={id('appearance')} className={labelClass}>
          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-tone-soft text-tone"><SunMoon size={20} aria-hidden="true" /></span> {t.appearance}
        </p>
        <div className="mt-2"><ThemeToggle labelledBy={id('appearance')} /></div>
      </section>

      <section className={`${cardClass} tone-purple`}>
        <label htmlFor={id('contrast')} className={labelClass}>
          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-tone-soft text-tone"><Contrast size={20} aria-hidden="true" /></span> {t.contrast}
        </label>
        <ContrastSelect id={id('contrast')} value={contrast} onChange={value => update({ contrast: value })} className={selectClass} />
        <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{t.colorNote}</p>
      </section>

      <section className={`${cardClass} tone-orange`}>
        <label htmlFor={id('text-size')} className={labelClass}>
          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-tone-soft text-tone"><Type size={20} aria-hidden="true" /></span> {t.textSize}
        </label>
        <select id={id('text-size')} className={selectClass} value={textSize} onChange={event => update({ textSize: Number(event.target.value) })}>
          {textSizes.map(value => <option value={value} key={value}>{value}%</option>)}
        </select>
      </section>

      <section className={`${cardClass} tone-pink`}>
        <p id={id('magnifier-title')} className={labelClass}>
          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-tone-soft text-tone"><ZoomIn size={20} aria-hidden="true" /></span> {t.magnifier}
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
      </div>

      <div className="flex flex-col gap-4">
      <h2 className={groupClass}>{t.readingAloud}</h2>
      <section className={`${cardClass} tone-green`}>
        <label htmlFor={id('select-speech')} className="flex min-h-12 cursor-pointer items-center justify-between gap-3">
          <span className={labelClass}>
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-tone-soft text-tone"><Volume2 size={20} aria-hidden="true" /></span> {t.selectToSpeech}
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
        <section className={`${cardClass} tone-teal`}>
          <h3 className={labelClass}>
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-tone-soft text-tone"><AudioLines size={20} aria-hidden="true" /></span> {t.voice}
          </h3>
          <div className="mt-4">
            <p id={id('voice-type')} className="font-extrabold">{t.voiceType}</p>
            <div role="group" aria-labelledby={id('voice-type')} className="mt-2 grid grid-cols-2 gap-2">
              {voiceGenders.map(kind => (
                <button
                  key={kind}
                  type="button"
                  aria-pressed={voiceGender === kind}
                  onClick={() => update({ voiceGender: kind })}
                  className={`inline-flex min-h-12 items-center justify-center gap-2 rounded-xl border-2 px-3 font-extrabold ${voiceGender === kind ? 'border-tone bg-tone text-tone-on' : 'border-border bg-card text-foreground hover:border-tone'}`}
                >
                  {voiceGender === kind && <Check size={18} aria-hidden="true" />}
                  {kind === 'female' ? t.female : t.male}
                </button>
              ))}
            </div>
            {!speech.hasGenderVoice && <p role="status" className="mt-2 text-sm font-bold text-muted-foreground">{voiceGender === 'male' ? t.noMaleVoice : t.noGenderVoice(t.female)}</p>}
          </div>
          <VoiceSlider
            id={id('speech-rate')}
            label={t.speed}
            range={speechRateRange}
            value={speechRate}
            ends={[t.slower, t.faster]}
            onChange={value => update({ speechRate: value })}
          />
          <div className="mt-4 grid grid-cols-1 gap-2 @2xl:grid-cols-2">
            <button type="button" onClick={() => speech.play(copy.en.voiceSample, 'en')} className={`${buttonClass} w-full`}>
              <Play size={18} aria-hidden="true" /> {t.tryEnglish}
            </button>
            <button type="button" onClick={() => speech.play(copy.fil.voiceSample, 'fil')} className={`${buttonClass} w-full`}>
              <Play size={18} aria-hidden="true" /> {t.tryFilipino}
            </button>
          </div>
          <div className="mt-4 flex flex-wrap items-center justify-between gap-2 rounded-xl bg-muted p-3">
            <span className="font-extrabold">{t.filipinoVoice}</span>
            {speech.hasVoiceFor('fil') ? (
              <span className="tone-green inline-flex items-center gap-1 rounded-full bg-tone px-3 py-1 text-sm font-black text-tone-on"><Check size={14} aria-hidden="true" /> {t.available}</span>
            ) : (
              <span className="tone-orange inline-flex items-center gap-1 rounded-full bg-tone px-3 py-1 text-sm font-black text-tone-on"><X size={14} aria-hidden="true" /> {t.notAvailable}</span>
            )}
          </div>
          {!speech.hasVoiceFor('fil') && <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{t.noVoice}</p>}
        </section>
      )}

      {speech.supported && (
        <section className={`${cardClass} tone-teal`} aria-live="polite">
          <p className={labelClass}>
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-tone-soft text-tone"><Volume2 size={20} aria-hidden="true" /></span> {t.readPage}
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
        </section>
      )}
      </div>

      <button type="button" onClick={reset} className={`${buttonClass} ${wide ? '@4xl:col-span-2 @4xl:justify-self-start' : ''}`}>
        <RotateCcw size={18} aria-hidden="true" /> {t.reset}
      </button>
    </div>
  )
}
