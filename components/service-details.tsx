'use client'

import type { ReactNode } from 'react'
import {
  BadgeCheck, Check, ClipboardCheck, Coins, Footprints, Info, ListChecks, Maximize2,
  MessageCircle, Users, type LucideIcon,
} from 'lucide-react'
import type { Service } from '@/lib/service-schema'
import { copy, type Language } from './klaro-copy'
import { useChecklist } from './hooks'
import { StatusTag, statusLabel, statusOf, VerificationPanel, type VerificationStatus } from './verification'

export { formatDate } from './format-date'

/** The sections a guide can have, each with its own color and icon. */
export const guideSections = {
  simple: { tone: 'tone-blue', icon: ListChecks },
  prepare: { tone: 'tone-orange', icon: ClipboardCheck },
  steps: { tone: 'tone-purple', icon: Footprints },
  applies: { tone: 'tone-teal', icon: Users },
  fees: { tone: 'tone-green', icon: Coins },
  ask: { tone: 'tone-pink', icon: MessageCircle },
} satisfies Record<string, { tone: string; icon: LucideIcon }>
export type GuideSection = keyof typeof guideSections

/**
 * Which sections this guide has, in page order. Also used for the "On this
 * page" shortcuts. "Ask the staff" comes before the official steps because some
 * guides tell people to use "the questions above".
 */
export function sectionsFor(service: Service): GuideSection[] {
  const present: [GuideSection, boolean][] = [
    ['simple', Boolean(service.simple?.length)],
    ['ask', Boolean(service.phrases?.length)],
    ['prepare', Boolean(service.sources?.length && service.requirements?.length)],
    ['steps', Boolean(service.sources?.length && service.steps?.length)],
    ['fees', Boolean(service.sources?.length && service.fees)],
    ['applies', Boolean(service.sources?.length && service.eligibility?.length)],
  ]
  return present.filter(([, shown]) => shown).map(([name]) => name)
}

/** One colored card with an icon heading. */
function Card({ section, title, children, note, source }: { section: GuideSection; title: string; children: ReactNode; note?: string; source?: ReactNode }) {
  const { tone, icon: Icon } = guideSections[section]
  return (
    <section id={`guide-${section}`} aria-labelledby={`guide-${section}-title`} className={`${tone} scroll-mt-24 rounded-3xl border border-border bg-card p-4 shadow-sm @2xl:p-6`}>
      <h2 id={`guide-${section}-title`} className="flex flex-col items-start gap-2 text-lg font-black @2xs:flex-row @2xs:items-center @2xs:gap-3 @2xl:text-xl">
        <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-tone text-tone-on"><Icon size={22} aria-hidden="true" /></span>
        {title}
      </h2>
      {source && <div className="mt-2">{source}</div>}
      {note && <p className="mt-2 text-sm font-bold text-muted-foreground">{note}</p>}
      <div className="mt-4">{children}</div>
    </section>
  )
}

/** Numbered items with big colored numbers, joined by a line like a path. */
function NumberedList({ items }: { items: string[] }) {
  return (
    <ol className="flex flex-col">
      {items.map((item, index) => (
        <li key={item} className="relative flex gap-4 pb-5 last:pb-0">
          {index < items.length - 1 && <span aria-hidden="true" className="absolute bottom-0 left-[1.1rem] top-10 w-0.5 bg-tone-soft" />}
          <span aria-hidden="true" className="relative flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-tone text-lg font-black text-tone-on">{index + 1}</span>
          <span className="min-w-0 pt-1 text-lg leading-relaxed">{item}</span>
        </li>
      ))}
    </ol>
  )
}

function Checklist({ slug, hint, items, language }: { slug: string; hint: string; items: string[]; language: Language }) {
  const t = copy[language]
  const { ticked, toggle } = useChecklist(slug)
  const done = items.filter((_, index) => ticked.includes(index)).length
  return (
    <fieldset className="min-w-0">
      <legend className="sr-only">{t.prepare}</legend>
      <p className="text-muted-foreground">{hint}</p>
      <div className="mt-3 flex flex-wrap items-center gap-3">
        <div aria-hidden="true" className="h-3 flex-1 overflow-hidden rounded-full bg-tone-soft">
          <div className="h-full rounded-full bg-tone transition-all" style={{ width: `${(done / items.length) * 100}%` }} />
        </div>
        <p aria-live="polite" className="font-black text-tone">{t.readyCount(done, items.length)}</p>
      </div>
      <ul className="mt-4 flex flex-col gap-2">
        {items.map((item, index) => {
          const checked = ticked.includes(index)
          return (
            <li key={item}>
              <label className={`flex min-h-14 cursor-pointer flex-wrap items-start gap-3 rounded-2xl border-2 p-3 text-lg leading-relaxed @2xl:p-4 transition ${checked ? 'border-tone bg-tone-soft' : 'border-border hover:border-tone'}`}>
                <input type="checkbox" checked={checked} onChange={() => toggle(index)} className="mt-1 h-6 w-6 shrink-0 accent-[var(--tone)]" />
                <span className="min-w-0 flex-1 basis-40">{item}</span>
                {checked && (
                  <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-tone px-2.5 py-0.5 text-sm font-black text-tone-on">
                    <Check size={14} aria-hidden="true" /> {t.ready}
                  </span>
                )}
              </label>
            </li>
          )
        })}
      </ul>
    </fieldset>
  )
}

/**
 * Where a section's facts come from. Verified guides say "From the official
 * source"; anything else shows its status (Needs confirmation / Not yet
 * verified), so unconfirmed details are never presented as official.
 */
function SourceLabel({ status, language }: { status: VerificationStatus; language: Language }) {
  if (status !== 'verified') return <StatusTag status={status} language={language} size="small" />
  return (
    <span className="tone-green inline-flex items-center gap-1.5 text-sm font-black text-tone">
      <BadgeCheck size={16} aria-hidden="true" /> {copy[language].officialNote}
    </span>
  )
}

/** A soft yellow box for things people must keep in mind. */
function Callout({ children, role }: { children: ReactNode; role?: string }) {
  return (
    <div role={role} className="flex gap-3 rounded-3xl border-2 border-accent bg-accent/20 p-5">
      <Info size={24} aria-hidden="true" className="mt-0.5 shrink-0" />
      <div className="leading-relaxed">{children}</div>
    </div>
  )
}

/** The plain-language summary, the official details and the "ask the staff" questions of one guide. */
export function ServiceGuideDetails({ service, language, onAsk }: {
  service: Service
  language: Language
  onAsk: (phrase: string, index: number) => void
}) {
  const t = copy[language]
  const sections = sectionsFor(service)
  const has = (section: GuideSection) => sections.includes(section)
  const source = <SourceLabel status={statusOf(service)} language={language} />

  return (
    <div className="flex flex-col gap-5">
      {service.notice && <Callout role="note"><p className="font-bold">{service.notice}</p></Callout>}

      {has('simple') && (
        <Card section="simple" title={t.simple} note={t.simpleNote}>
          <NumberedList items={service.simple!} />
        </Card>
      )}

      {has('ask') && (
        <Card section="ask" title={t.askStaff} note={t.askStaffHint}>
          <div className="grid grid-cols-1 gap-2 @2xl:grid-cols-2">
            {service.phrases!.map((phrase, index) => (
              <button
                key={phrase}
                type="button"
                onClick={() => onAsk(phrase, index)}
                className="flex min-h-14 flex-wrap items-center gap-3 rounded-2xl border-2 border-transparent bg-tone-soft px-4 py-3 text-left text-lg font-bold transition hover:border-tone"
              >
                <MessageCircle size={22} aria-hidden="true" className="shrink-0 text-tone" />
                <span className="min-w-0 flex-1 basis-40">{phrase}</span>
                <span className="inline-flex shrink-0 items-center gap-1 rounded-lg bg-tone px-2 py-1 text-sm font-black text-tone-on">
                  <Maximize2 size={14} aria-hidden="true" /> {t.showIt}
                </span>
              </button>
            ))}
          </div>
        </Card>
      )}

      {has('prepare') && (
        <Card section="prepare" title={t.prepare} source={source}>
          <Checklist slug={service.slug} hint={t.prepareHint} items={service.requirements!} language={language} />
        </Card>
      )}

      {has('steps') && (
        <Card section="steps" title={t.steps} source={source}>
          <NumberedList items={service.steps!} />
        </Card>
      )}

      {has('fees') && (
        <Card section="fees" title={t.fees} source={source}>
          {service.prices?.length ? (
            <ul className="mb-4 grid grid-cols-[repeat(auto-fill,minmax(min(100%,12rem),1fr))] gap-3">
              {service.prices.map(price => (
                <li key={price.label} className="flex flex-col rounded-2xl border-2 border-tone bg-tone-soft p-4">
                  <span className="text-4xl font-black tracking-tight text-tone">{price.amount}</span>
                  <span className="mt-1 font-extrabold leading-snug">{price.label}</span>
                </li>
              ))}
            </ul>
          ) : null}
          <p className={service.prices?.length ? 'leading-relaxed text-muted-foreground' : 'text-lg leading-relaxed'}>{service.fees}</p>
        </Card>
      )}

      {has('applies') && (
        <Card section="applies" title={t.applies} source={source}>
          <ul className="flex flex-col gap-2">
            {service.eligibility!.map(item => (
              <li key={item} className="flex gap-2 text-lg leading-relaxed"><Check size={20} aria-hidden="true" className="mt-0.5 shrink-0 text-tone" /> {item}</li>
            ))}
          </ul>
        </Card>
      )}

      <Callout>
        <p className="font-black">{t.before}</p>
        <p className="mt-1">{service.level === 'Local' ? t.beforeLocal : t.beforeText}</p>
      </Callout>

      <VerificationPanel service={service} language={language} />
    </div>
  )
}

/** Plain text of a guide, for reading aloud. */
export function guideText(service: Service, language: Language) {
  const t = copy[language]
  const parts = [service.title, statusLabel(statusOf(service), language), service.description, ...(service.notice ? [service.notice] : [])]
  if (service.simple?.length) parts.push(t.simple, ...service.simple)
  if (service.requirements?.length) parts.push(t.prepare, ...service.requirements)
  if (service.steps?.length) parts.push(t.steps, ...service.steps)
  if (service.fees) parts.push(t.fees, service.fees)
  return parts.join('. ').replace(/\.\./g, '.')
}
