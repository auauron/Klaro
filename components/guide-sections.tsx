'use client'

import { useEffect, useState, type ReactNode } from 'react'
import {
  Check, ChevronDown, ChevronRight, CircleCheck, Coins, FileText, Footprints, GraduationCap, IdCard, Info,
  ListChecks, Maximize2, MessageCircle, Route, ScrollText, Stethoscope, UserRound, type LucideIcon,
} from 'lucide-react'
import type { GuideData, GuideRequirement, GuideStep, Service } from '@/lib/service-schema'
import { copy, type Language } from './klaro-copy'
import { Portal } from './portal'
import { StatusTag, statusLabel, statusOf, VerificationPanel } from './verification'

/* ---------- Which guide to show ---------- */

export type ActiveGuide = { options?: NonNullable<GuideData['options']>; requirements: GuideRequirement[]; steps: GuideStep[] }

/**
 * The structured guide for the current language. The short structured guide
 * is written in English; in Filipino the page uses the existing translated
 * requirement and step lists instead, so nothing is machine-translated.
 */
export function resolveGuide(service: Service, localized: Service, language: Language): ActiveGuide {
  const useStructured = service.guide && (language === 'en' || service.filipino?.guide || !(service.filipino?.requirements || service.filipino?.steps))
  if (useStructured && localized.guide) {
    return { options: localized.guide.options, requirements: localized.guide.requirements ?? [], steps: localized.guide.steps ?? [] }
  }
  return {
    requirements: (localized.requirements ?? []).map(text => ({ title: text })),
    steps: (localized.steps ?? []).map(text => ({ title: text })),
  }
}

/** Plain text of the simplified guide, for reading aloud. */
export function guideReadText(service: Service, language: Language, option: { title: string } | undefined, requirements: GuideRequirement[], steps: GuideStep[], price?: string) {
  const t = copy[language]
  const parts = [service.title, statusLabel(statusOf(service), language), service.description]
  if (service.notice) parts.push(service.notice)
  if (option) parts.push(option.title)
  if (requirements.length) parts.push(t.requirementsTitle, ...requirements.map(item => [item.title, item.detail].filter(Boolean).join(': ')))
  if (steps.length) parts.push(t.stepsTitle, ...steps.map((step, index) => `${index + 1}. ${[step.title, step.detail].filter(Boolean).join(': ')}`))
  if (price) parts.push(`${t.feesShort}: ${price}`)
  return parts.join('. ').replace(/\.\./g, '.')
}

/* ---------- Building blocks ---------- */

const icons: Record<NonNullable<GuideRequirement['icon']>, LucideIcon> = {
  id: IdCard, medical: Stethoscope, form: FileText, course: GraduationCap, document: ScrollText, person: UserRound, info: Info,
}

/** A section card with an icon heading. */
export function GuideCard({ id, tone, icon: Icon, title, children, aside }: { id: string; tone: string; icon: LucideIcon; title: string; children: ReactNode; aside?: ReactNode }) {
  return (
    <section id={id} aria-labelledby={`${id}-title`} className={`${tone} scroll-mt-28 k-card rounded-3xl bg-card p-4 @2xl:p-6`}>
      <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-2">
        <h2 id={`${id}-title`} tabIndex={-1} className="flex items-center gap-3 text-xl font-black outline-none">
          <span className="k-line flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-tone text-tone-on"><Icon size={20} aria-hidden="true" /></span>
          {title}
        </h2>
        {aside}
      </div>
      <div className="mt-4">{children}</div>
    </section>
  )
}

/** "More details" that stays closed until asked for. */
function More({ text, language }: { text: string; language: Language }) {
  return (
    <details className="group mt-1">
      <summary className="inline-flex min-h-10 cursor-pointer list-none items-center gap-1 text-sm font-extrabold text-primary [&::-webkit-details-marker]:hidden">
        {copy[language].moreDetails} <ChevronDown size={16} aria-hidden="true" className="transition group-open:rotate-180" />
      </summary>
      <p className="mt-1 text-sm leading-relaxed text-muted-foreground">{text}</p>
    </details>
  )
}

/** Where the section's facts come from: the guide's status, never "official" for KlaroPH's own wording. */
export function SourceNote({ service, language }: { service: Service; language: Language }) {
  const status = statusOf(service)
  if (status !== 'verified') return <StatusTag status={status} language={language} size="small" />
  return <span className="text-sm font-bold text-muted-foreground">{copy[language].basedOnOfficial}</span>
}

/* ---------- Sections ---------- */

export function OptionPicker({ options, selected, onSelect, language }: {
  options: NonNullable<GuideData['options']>
  selected: string
  onSelect: (id: string) => void
  language: Language
}) {
  return (
    <section aria-labelledby="guide-options-title" className="flex flex-col gap-3">
      <h2 id="guide-options-title" className="text-sm font-black uppercase tracking-[.12em] text-muted-foreground">{copy[language].chooseApplication}</h2>
      <div role="radiogroup" aria-labelledby="guide-options-title" className="grid grid-cols-1 gap-3 @2xl:grid-cols-2">
        {options.map(option => {
          const active = option.id === selected
          return (
            <button
              key={option.id}
              type="button"
              role="radio"
              aria-checked={active}
              onClick={() => onSelect(option.id)}
              className={`flex items-start gap-3 rounded-2xl p-4 text-left transition ${active ? 'k-card bg-muted' : 'border-2 border-border bg-card hover:border-[var(--ink-line)]'}`}
            >
              <span aria-hidden="true" className={`mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full border-2 ${active ? 'border-primary bg-primary text-primary-foreground' : 'border-border'}`}>
                {active && <Check size={14} />}
              </span>
              <span className="min-w-0">
                <span className="block text-lg font-black leading-snug">{option.title}</span>
                <span className="mt-1 block text-muted-foreground">{option.summary}</span>
              </span>
            </button>
          )
        })}
      </div>
    </section>
  )
}

export function RequirementsCard({ service, items, ticked, onToggle, language }: {
  service: Service
  items: GuideRequirement[]
  ticked: number[]
  onToggle: (index: number) => void
  language: Language
}) {
  const t = copy[language]
  const required = items.map((item, index) => ({ item, index })).filter(({ item }) => !item.conditional)
  const conditional = items.map((item, index) => ({ item, index })).filter(({ item }) => item.conditional)
  const { done, total } = countReady(items, ticked)

  const row = ({ item, index }: { item: GuideRequirement; index: number }) => {
    const checked = ticked.includes(index)
    const Icon = item.icon ? icons[item.icon] : ListChecks
    return (
      <li key={`${index}-${item.title}`}>
        <div className={`flex items-start gap-3 rounded-2xl border-2 p-3 transition ${checked ? 'border-[var(--ink-line)] bg-tone-soft' : 'border-border bg-card'}`}>
          <input
            id={`req-${index}`}
            type="checkbox"
            checked={checked}
            onChange={() => onToggle(index)}
            className="mt-1 h-7 w-7 shrink-0 cursor-pointer accent-[var(--tone)]"
          />
          <span aria-hidden="true" className="mt-0.5 hidden h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-tone-soft text-tone @md:flex"><Icon size={18} /></span>
          <div className="min-w-0 flex-1">
            <label htmlFor={`req-${index}`} className="block cursor-pointer text-lg font-extrabold leading-snug">{item.title}</label>
            {item.detail && <p className="text-muted-foreground">{item.detail}</p>}
            {item.more && <More text={item.more} language={language} />}
          </div>
          {checked && <span className="sr-only">{t.ready}</span>}
        </div>
      </li>
    )
  }

  return (
    <GuideCard id="guide-requirements" tone="tone-orange" icon={ListChecks} title={t.requirementsTitle} aside={<SourceNote service={service} language={language} />}>
      {/* A rubber stamp once every required item is ticked. The progress line
          below already says it in words, so the stamp is decoration only. */}
      {done === total && total > 0 && (
        <div aria-hidden="true" className="pointer-events-none mb-3 flex justify-end">
          <span className="k-stamp mr-2 px-3 py-1 text-xl">{t.stampReady}<small className="block text-[0.6em] tracking-[.14em]">{t.stampVisit}</small></span>
        </div>
      )}
      <div className="flex items-center gap-3">
        <div aria-hidden="true" className="h-2.5 flex-1 overflow-hidden rounded-full bg-tone-soft">
          <div className="h-full rounded-full bg-tone transition-all" style={{ width: `${total ? (done / total) * 100 : 0}%` }} />
        </div>
        <p aria-live="polite" className="shrink-0 text-sm font-black text-tone">{done === total && total > 0 ? t.allReady : t.readyCount(done, total)}</p>
      </div>
      <ul className="mt-3 flex flex-col gap-2">{required.map(row)}</ul>
      {conditional.length > 0 && (
        <>
          <h3 className="mt-5 text-sm font-black uppercase tracking-[.12em] text-muted-foreground">{t.ifApplies}</h3>
          <ul className="mt-2 flex flex-col gap-2">{conditional.map(row)}</ul>
        </>
      )}
    </GuideCard>
  )
}

/** Progress counts the required items; "if it applies" items can be ticked but never hold you back. */
export function countReady(items: GuideRequirement[], ticked: number[]) {
  const required = items.map((item, index) => ({ item, index })).filter(({ item }) => !item.conditional)
  const counted = required.length ? required : items.map((item, index) => ({ item, index }))
  return { done: counted.filter(({ index }) => ticked.includes(index)).length, total: counted.length }
}

export function StepsCard({ service, steps, language }: { service: Service; steps: GuideStep[]; language: Language }) {
  return (
    <GuideCard id="guide-steps" tone="tone-purple" icon={Footprints} title={copy[language].stepsTitle} aside={<SourceNote service={service} language={language} />}>
      <ol className="flex flex-col">
        {steps.map((step, index) => (
          <li key={`${index}-${step.title}`} className="relative flex gap-3 pb-5 last:pb-0">
            {index < steps.length - 1 && <span aria-hidden="true" className="absolute bottom-0 left-[1.05rem] top-10 w-0.5 bg-tone-soft" />}
            <span aria-hidden="true" className="k-line relative flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-tone text-lg font-black text-tone-on">{index + 1}</span>
            <div className="min-w-0 flex-1 pt-1">
              <p className="text-lg font-extrabold leading-snug">{step.title}</p>
              {step.detail && <p className="text-muted-foreground">{step.detail}</p>}
              {step.more && <More text={step.more} language={language} />}
            </div>
          </li>
        ))}
      </ol>
    </GuideCard>
  )
}

export function FeesCard({ service, prices, language }: { service: Service; prices: NonNullable<Service['prices']>; language: Language }) {
  const t = copy[language]
  return (
    <GuideCard id="guide-fees" tone="tone-green" icon={Coins} title={t.feesShort} aside={<SourceNote service={service} language={language} />}>
      {prices.length ? (
        <ul className="grid grid-cols-[repeat(auto-fill,minmax(min(100%,11rem),1fr))] gap-3">
          {prices.map(price => (
            <li key={price.label} className="rounded-2xl border-2 border-tone bg-tone-soft p-4">
              <span className="block text-3xl font-black tracking-tight text-tone">{price.amount}</span>
              <span className="mt-1 block font-extrabold leading-snug">{price.label}</span>
            </li>
          ))}
        </ul>
      ) : (
        <p className="text-2xl font-black text-tone">{t.priceVaries}</p>
      )}
      <p className="mt-3 text-sm font-bold text-muted-foreground">{service.level === 'Local' ? t.beforeLocal : t.beforeText}</p>
      {service.fees && <More text={service.fees} language={language} />}
    </GuideCard>
  )
}

export function ExpressCard({ phrases, onAsk, onAskTyped, language }: { phrases: string[]; onAsk: (phrase: string, index: number) => void; onAskTyped: (text: string) => void; language: Language }) {
  const t = copy[language]
  const [typed, setTyped] = useState('')
  return (
    <GuideCard id="guide-express" tone="tone-pink" icon={MessageCircle} title={t.express}>
      <p className="-mt-2 mb-3 text-muted-foreground">{t.askStaffHint}</p>
      {phrases.length > 0 && (
        <div className="grid grid-cols-1 gap-2 @2xl:grid-cols-2">
          {phrases.map((phrase, index) => (
            <button key={phrase} type="button" onClick={() => onAsk(phrase, index)} className="k-btn flex min-h-14 items-center gap-3 rounded-2xl rounded-bl-md bg-tone-soft px-4 py-3 text-left text-lg font-bold">
              <span className="min-w-0 flex-1">{phrase}</span>
              <Maximize2 size={20} aria-hidden="true" className="shrink-0 text-tone" />
            </button>
          ))}
        </div>
      )}
      <form
        className="mt-3 flex flex-col gap-2 @md:flex-row"
        onSubmit={event => { event.preventDefault(); if (typed.trim()) onAskTyped(typed.trim()) }}
      >
        <label htmlFor="guide-typed" className="sr-only">{t.orTypeOwn}</label>
        <input
          id="guide-typed"
          value={typed}
          onChange={event => setTyped(event.target.value)}
          maxLength={300}
          placeholder={t.orTypeOwn}
          className="k-line min-h-12 min-w-0 flex-1 rounded-xl bg-background px-3 text-lg placeholder:text-muted-foreground"
        />
        <button type="submit" disabled={!typed.trim()} className="inline-flex min-h-12 items-center justify-center gap-2 rounded-xl bg-tone px-5 font-extrabold text-tone-on disabled:bg-muted disabled:text-muted-foreground">
          <Maximize2 size={18} aria-hidden="true" /> {t.show}
        </button>
      </form>
    </GuideCard>
  )
}

/** Eligibility, exceptions, verification and sources, kept closed so the page stays short. */
export function ImportantInfo({ service, language, open, onToggle }: { service: Service; language: Language; open: boolean; onToggle: (open: boolean) => void }) {
  const t = copy[language]
  return (
    <details id="guide-info" open={open} onToggle={event => onToggle((event.currentTarget as HTMLDetailsElement).open)} className="group scroll-mt-28 k-card rounded-3xl bg-card">
      <summary className="flex min-h-16 cursor-pointer list-none items-center gap-3 rounded-3xl p-4 text-lg font-black @2xl:p-6 [&::-webkit-details-marker]:hidden">
        <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-muted text-primary"><Info size={20} aria-hidden="true" /></span>
        <span className="flex-1">{t.importantInfo}</span>
        <ChevronDown size={22} aria-hidden="true" className="shrink-0 text-primary transition group-open:rotate-180" />
      </summary>
      <div className="flex flex-col gap-4 px-4 pb-4 @2xl:px-6 @2xl:pb-6">
        <p className="rounded-2xl bg-muted p-3 text-sm font-bold">{t.klaroSimplified}</p>
        {service.eligibility?.length ? (
          <div>
            <h3 className="font-black">{t.applies}</h3>
            <ul className="mt-2 flex flex-col gap-2">
              {service.eligibility.map(item => (
                <li key={item} className="flex gap-2 leading-relaxed"><Check size={18} aria-hidden="true" className="mt-1 shrink-0 text-primary" /> {item}</li>
              ))}
            </ul>
          </div>
        ) : null}
        {service.requirements?.length ? (
          <div>
            <h3 className="font-black">{t.prepare}</h3>
            <ul className="mt-2 flex list-disc flex-col gap-1 pl-5 leading-relaxed">{service.requirements.map(item => <li key={item}>{item}</li>)}</ul>
          </div>
        ) : null}
        <VerificationPanel service={service} language={language} />
      </div>
    </details>
  )
}

/**
 * Compact checklist progress that stays at the top while reading the rest of
 * the guide. It appears once the requirements are scrolled past, and takes
 * you back to them.
 */
export function StickyChecklist({ done, total, language }: { done: number; total: number; language: Language }) {
  const t = copy[language]
  const [show, setShow] = useState(false)
  const [top, setTop] = useState(0)

  useEffect(() => {
    const update = () => {
      const list = document.getElementById('guide-requirements')
      if (!list) return setShow(false)
      // The phone top bar, when it is on screen.
      const bar = [...document.querySelectorAll('header')].find(el => getComputedStyle(el).position === 'sticky' && el.getBoundingClientRect().height > 0)
      const offset = bar ? Math.max(0, bar.getBoundingClientRect().bottom) : 0
      setTop(offset)
      setShow(list.getBoundingClientRect().bottom < offset + 8)
    }
    update()
    window.addEventListener('scroll', update, { passive: true })
    window.addEventListener('resize', update)
    return () => { window.removeEventListener('scroll', update); window.removeEventListener('resize', update) }
  }, [])

  if (!show || !total) return null
  const complete = done === total
  const goTo = () => {
    const target = document.getElementById('guide-requirements')
    target?.scrollIntoView({ behavior: 'smooth', block: 'start' })
    document.getElementById('guide-requirements-title')?.focus({ preventScroll: true })
  }
  return (
    <Portal>
      <div style={{ top }} className="fixed inset-x-0 z-20 px-3 pt-2 lg:left-[var(--sidebar-w)] lg:px-10">
        <button
          type="button"
          onClick={goTo}
          className="tone-orange mx-auto flex w-full max-w-4xl items-center gap-3 k-card rounded-2xl bg-card/95 px-3 py-2 text-left backdrop-blur"
        >
          {complete ? <CircleCheck size={20} aria-hidden="true" className="shrink-0 text-tone" /> : <Route size={20} aria-hidden="true" className="shrink-0 text-tone" />}
          <span className="min-w-0 flex-1">
            <span className="block text-sm font-black">{complete ? t.allReady : `${t.requirementsTitle}: ${t.readyCount(done, total)}`}</span>
            <span aria-hidden="true" className="mt-1 block h-1.5 overflow-hidden rounded-full bg-tone-soft">
              <span className="block h-full rounded-full bg-tone" style={{ width: `${(done / total) * 100}%` }} />
            </span>
          </span>
          <span className="sr-only">{t.toRequirements}</span>
          <ChevronRight size={18} aria-hidden="true" className="shrink-0 text-tone" />
        </button>
      </div>
    </Portal>
  )
}
