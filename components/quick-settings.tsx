'use client'

import Link from 'next/link'
import { Contrast, Languages, Moon, MousePointerClick, Pause, Play, RotateCcw, Settings2, Square, Type, Volume2, ZoomIn, type LucideIcon } from 'lucide-react'
import { copy, type Language } from './klaro-copy'
import { textSizes } from './hooks'
import { useKlaroSettings } from './settings-provider'
import { useKlaroSpeech } from './speech-provider'
import { ContrastSelect } from './contrast-select'
import { PhilippineFlag, UsFlag } from './flags'

const groupLabel = 'flex items-center gap-2 text-sm font-black uppercase tracking-[.08em] text-[var(--ink-panel-muted)]'
const choice = 'inline-flex min-h-12 min-w-0 items-center justify-center gap-2 rounded-lg border-2 px-2 font-black [overflow-wrap:normal] [hyphens:none] transition'
const chosen = 'border-accent bg-accent text-accent-foreground'
const notChosen = 'border-current/40 hover:bg-white/10'

/** An on/off row with a switch that shows its state by position and fill, not color alone. */
function Switch({ icon: Icon, label, checked, onChange, magnifier = false, describedBy }: {
  icon: LucideIcon
  label: string
  checked: boolean
  onChange: (checked: boolean) => void
  magnifier?: boolean
  describedBy?: string
}) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-describedby={describedBy}
      data-magnifier-control={magnifier ? '' : undefined}
      onClick={() => onChange(!checked)}
      className="flex min-h-14 w-full items-center justify-between gap-3 rounded-xl border-2 border-current/30 bg-white/5 px-3 py-2 text-left font-extrabold hover:bg-white/10"
    >
      <span className="flex min-w-0 items-center gap-2"><Icon size={20} aria-hidden="true" className="shrink-0" /> {label}</span>
      <span aria-hidden="true" className={`relative h-7 w-12 shrink-0 rounded-full border-2 border-current ${checked ? 'bg-[#24935a]' : ''}`}>
        <span className={`absolute top-[2px] h-[1.25rem] w-[1.25rem] rounded-full bg-current transition-all ${checked ? 'left-[calc(100%-1.25rem-2px)]' : 'left-[2px]'}`} />
      </span>
    </button>
  )
}

/**
 * "Make it yours": the accessibility settings people change most, on a dark
 * ink panel. Every change applies at once, so the page behind changes as they
 * tap. `tile` is the short version on the home page; `panel` is the one that
 * opens from the yellow Accessibility button on every page, with a few more
 * choices. Voice and speed are on the full Accessibility page.
 */
export function QuickSettings({ variant, idPrefix, onNavigate }: { variant: 'tile' | 'panel'; idPrefix: string; onNavigate?: () => void }) {
  const { language, contrast, textSize, resolvedTheme, selectToSpeech, magnifier, update, reset, setMagnifier } = useKlaroSettings()
  const speech = useKlaroSpeech()
  const t = copy[language]
  const id = (name: string) => `${idPrefix}-${name}`
  const tile = variant === 'tile'
  const other: Language = language === 'en' ? 'fil' : 'en'

  const readPage = () => {
    const main = document.getElementById('main-content')
    speech.play(main?.innerText ?? '')
  }

  return (
    // One column in narrow places (the panel, beside the hero); two columns
    // when there is room (below the hero with large text).
    <div className="grid grid-cols-1 items-start gap-4 @xl:grid-cols-2 @xl:gap-x-6">
      <div>
        <p id={id('size')} className={groupLabel}><Type size={16} aria-hidden="true" /> {t.textSize} (%)</p>
        <div role="group" aria-labelledby={id('size')} className="mt-2 grid grid-cols-[repeat(auto-fit,minmax(2.75rem,1fr))] gap-1.5">
          {textSizes.map(size => (
            <button key={size} type="button" aria-pressed={textSize === size} aria-label={`${size}%`} onClick={() => update({ textSize: size })} className={`${choice} px-1 ${textSize === size ? chosen : notChosen}`}>
              {size}
            </button>
          ))}
        </div>
      </div>

      {!tile && (
        <div>
          <p id={id('language')} className={groupLabel}><Languages size={16} aria-hidden="true" /> {t.language}</p>
          <div role="group" aria-labelledby={id('language')} className="mt-2 grid grid-cols-2 gap-1.5">
            {([['en', 'English', UsFlag], ['fil', 'Filipino', PhilippineFlag]] as const).map(([value, name, Flag]) => (
              <button key={value} type="button" lang={value} aria-pressed={language === value} onClick={() => update({ language: value })} className={`${choice} ${language === value ? chosen : notChosen}`}>
                <Flag className="h-4 w-7 shrink-0" /> {name}
              </button>
            ))}
          </div>
        </div>
      )}

      <div>
        <label htmlFor={id('contrast')} className={groupLabel}><Contrast size={16} aria-hidden="true" /> {t.contrastColor}</label>
        <ContrastSelect id={id('contrast')} value={contrast} onChange={value => update({ contrast: value })} className="mt-2 min-h-12 w-full rounded-xl border-2 border-current/40 bg-[var(--ink-panel)] px-3 font-bold text-[var(--ink-panel-fg)]" />
      </div>

      <div className="flex flex-col gap-2">
        <Switch icon={Moon} label={t.darkMode} checked={resolvedTheme === 'dark'} onChange={on => update({ theme: on ? 'dark' : 'light' })} />
        <Switch icon={ZoomIn} label={t.magnifier} checked={magnifier} onChange={setMagnifier} magnifier describedBy={magnifier ? id('magnifier-help') : undefined} />
        {magnifier && <p id={id('magnifier-help')} role="status" className="px-1 text-sm font-bold text-[var(--ink-panel-muted)]">{t.magnifierHelp}</p>}
        {!tile && <Switch icon={MousePointerClick} label={t.selectToSpeech} checked={selectToSpeech} onChange={on => update({ selectToSpeech: on })} />}
      </div>

      <div className="flex flex-wrap gap-2">
        {speech.supported && (!speech.speaking ? (
          <button type="button" onClick={readPage} className="inline-flex min-h-12 flex-[2_1_10rem] items-center justify-center gap-2 rounded-xl bg-[var(--ink-panel-fg)] px-4 font-black text-[var(--ink-panel)]">
            <Volume2 size={20} aria-hidden="true" /> {t.readPage}
          </button>
        ) : (
          <>
            <button type="button" onClick={speech.paused ? speech.resume : speech.pause} className="inline-flex min-h-12 flex-[2_1_8rem] items-center justify-center gap-2 rounded-xl bg-[var(--ink-panel-fg)] px-4 font-black text-[var(--ink-panel)]">
              {speech.paused ? <Play size={20} aria-hidden="true" /> : <Pause size={20} aria-hidden="true" />} {speech.paused ? t.resume : t.pause}
            </button>
            <button type="button" onClick={speech.stop} className={`${choice} flex-[1_1_6rem] ${notChosen}`}>
              <Square size={18} aria-hidden="true" /> {t.stop}
            </button>
          </>
        ))}
        {tile && (
          <button type="button" lang={other} onClick={() => update({ language: other })} className={`${choice} flex-[1_1_7rem] ${notChosen}`}>
            <Languages size={20} aria-hidden="true" /> {other === 'fil' ? 'Filipino' : 'English'}
          </button>
        )}
      </div>

      <div className="flex flex-wrap items-center gap-2 border-t-2 border-current/20 pt-3 @xl:col-span-2">
        <Link href="/accessibility" onClick={onNavigate} className="inline-flex min-h-11 flex-1 items-center gap-2 font-extrabold underline underline-offset-4">
          <Settings2 size={18} aria-hidden="true" /> {t.moreSettings}
        </Link>
        <button type="button" onClick={reset} className="inline-flex min-h-11 items-center gap-2 rounded-xl px-2 font-extrabold hover:bg-white/10">
          <RotateCcw size={18} aria-hidden="true" /> {t.reset}
        </button>
      </div>
    </div>
  )
}
