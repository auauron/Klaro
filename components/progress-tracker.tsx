'use client'

import { ArrowDown, Check, Route } from 'lucide-react'
import { copy, type Language } from './klaro-copy'
import { PROGRESS_STEPS, useMyKlaro } from './my-klaro-store'
import type { GuideSection } from './service-details'

/**
 * The person's own preparation steps for one service, ticked by hand and kept
 * on this device. Each step links to the part of the guide that helps with it.
 * It never suggests that an application was submitted or approved.
 */
export function ProgressTracker({ slug, sections, language }: { slug: string; sections: GuideSection[]; language: Language }) {
  const t = copy[language]
  const { progress, toggleStep } = useMyKlaro()
  const done = progress[slug] ?? []
  // Where each step is explained on this guide, when that part exists.
  const targets: (string | undefined)[] = [
    sections.includes('simple') ? '#guide-simple' : undefined,
    sections.includes('prepare') ? '#guide-prepare' : undefined,
    sections.includes('steps') ? '#guide-steps' : undefined,
    '#guide-sources',
  ]

  return (
    <section aria-labelledby="progress-title" className="tone-blue rounded-3xl border border-border bg-card p-4 shadow-sm @2xl:p-6">
      <h2 id="progress-title" className="flex flex-col items-start gap-2 text-xl font-black @2xl:flex-row @2xl:items-center @2xl:gap-3">
        <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-tone text-tone-on"><Route size={22} aria-hidden="true" /></span>
        {t.yourProgress}
      </h2>
      <p className="mt-2 text-sm font-bold text-muted-foreground">{t.progressNote}</p>
      <div className="mt-3 flex flex-wrap items-center gap-3">
        <div aria-hidden="true" className="h-3 flex-1 overflow-hidden rounded-full bg-tone-soft">
          <div className="h-full rounded-full bg-tone transition-all" style={{ width: `${(done.length / PROGRESS_STEPS) * 100}%` }} />
        </div>
        <p aria-live="polite" className="font-black text-tone">{t.progressCount(done.length, PROGRESS_STEPS)}</p>
      </div>
      <ol className="mt-4 grid grid-cols-1 gap-2 @2xl:grid-cols-2">
        {t.progressSteps.map((label, index) => {
          const checked = done.includes(index)
          return (
            <li key={label} className={`flex flex-col gap-1 rounded-2xl border-2 p-3 transition ${checked ? 'border-tone bg-tone-soft' : 'border-border'}`}>
              <label className="flex min-h-12 cursor-pointer items-center gap-3 text-lg font-bold leading-snug">
                <input type="checkbox" checked={checked} onChange={() => toggleStep(slug, index)} className="h-6 w-6 shrink-0 accent-[var(--tone)]" />
                <span aria-hidden="true" className={`hidden h-8 w-8 shrink-0 items-center justify-center rounded-full text-sm font-black @2xl:flex ${checked ? 'bg-tone text-tone-on' : 'bg-tone-soft text-tone'}`}>
                  {checked ? <Check size={16} /> : index + 1}
                </span>
                <span className="min-w-0 flex-1">{label}</span>
              </label>
              {targets[index] && (
                <a href={targets[index]} className="inline-flex min-h-11 w-fit items-center gap-1 text-sm font-extrabold text-primary underline underline-offset-4">
                  {t.goToSection} <ArrowDown size={14} aria-hidden="true" />
                </a>
              )}
            </li>
          )
        })}
      </ol>
    </section>
  )
}
