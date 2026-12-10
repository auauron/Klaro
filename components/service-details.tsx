'use client'

import { ArrowRight, Check, MessageCircle } from 'lucide-react'
import type { Service } from '@/lib/service-schema'
import { copy, type Language } from './klaro-copy'
import { useChecklist } from './hooks'

export function formatDate(value: string, language: Language) {
  return new Intl.DateTimeFormat(language === 'fil' ? 'fil-PH' : 'en-PH', { dateStyle: 'long', timeZone: 'UTC' }).format(new Date(`${value}T00:00:00Z`))
}

function DetailList({ title, items, ordered = false }: { title: string; items?: string[]; ordered?: boolean }) {
  if (!items?.length) return null
  const List = ordered ? 'ol' : 'ul'
  return (
    <section className="mt-5">
      <h3 className="font-extrabold">{title}</h3>
      <List className={`mt-2 flex flex-col gap-2 pl-5 leading-relaxed text-foreground ${ordered ? 'list-decimal' : 'list-disc'}`}>
        {items.map(item => <li key={item}>{item}</li>)}
      </List>
    </section>
  )
}

function Checklist({ slug, title, hint, items }: { slug: string; title: string; hint: string; items?: string[] }) {
  const { ticked, toggle } = useChecklist(slug)
  if (!items?.length) return null
  return (
    <fieldset className="mt-5">
      <legend className="font-extrabold">{title}</legend>
      <p className="mt-1 text-muted-foreground">{hint}</p>
      <ul className="mt-3 flex flex-col gap-2">
        {items.map((item, index) => (
          <li key={item}>
            <label className="flex min-h-12 cursor-pointer items-start gap-3 rounded-xl border border-border p-3 leading-relaxed has-[:checked]:border-primary has-[:checked]:bg-muted">
              <input type="checkbox" checked={ticked.includes(index)} onChange={() => toggle(index)} className="mt-1 h-5 w-5 shrink-0 accent-[var(--ui-primary)]" />
              <span>{item}</span>
            </label>
          </li>
        ))}
      </ul>
    </fieldset>
  )
}

/** The plain-language summary, the official details and the "ask the staff" questions of one guide. */
export function ServiceGuideDetails({ service, language, onAsk }: {
  service: Service
  language: Language
  onAsk: (phrase: string, index: number) => void
}) {
  const t = copy[language]
  return (
    <>
      {service.notice && (
        <p role="note" className="mt-5 rounded-2xl border-2 border-accent bg-accent/20 p-4 font-bold leading-relaxed">{service.notice}</p>
      )}

      {service.simple?.length ? (
        <section className="mt-5 rounded-2xl bg-muted p-4">
          <h2 className="text-lg font-black">{t.simple}</h2>
          <ol className="mt-3 flex flex-col gap-3">
            {service.simple.map((line, index) => (
              <li key={line} className="flex gap-3 leading-relaxed">
                <span aria-hidden="true" className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-primary text-sm font-black text-primary-foreground">{index + 1}</span>
                <span>{line}</span>
              </li>
            ))}
          </ol>
          <p className="mt-3 text-sm text-muted-foreground">{t.simpleNote}</p>
        </section>
      ) : null}

      {service.phrases?.length ? (
        <section className="mt-5">
          <h2 className="text-lg font-black">{t.askStaff}</h2>
          <p className="mt-1 text-muted-foreground">{t.askStaffHint}</p>
          <div className="mt-3 flex flex-col gap-2">
            {service.phrases.map((phrase, index) => (
              <button
                key={phrase}
                type="button"
                onClick={() => onAsk(phrase, index)}
                className="flex min-h-12 items-center gap-3 rounded-xl border border-border bg-background px-4 py-2 text-left font-bold hover:border-primary hover:bg-muted"
              >
                <MessageCircle size={20} aria-hidden="true" className="shrink-0 text-primary" />
                {phrase}
              </button>
            ))}
          </div>
        </section>
      ) : null}

      {service.sources?.length ? (
        <div className="mt-6 border-t border-border pt-5">
          <h2 className="text-lg font-black">{t.details}</h2>
          {service.scope && <p className="mt-2 font-extrabold text-primary">{t.scope}: {service.scope}</p>}
          {service.location && <p className="mt-1 font-bold">{t.location}: {service.location}</p>}
          {service.checked && <p className="mt-1 text-muted-foreground">{t.checked}: {formatDate(service.checked, language)}</p>}
          <DetailList title={t.applies} items={service.eligibility} />
          <Checklist slug={service.slug} title={t.prepare} hint={t.prepareHint} items={service.requirements} />
          <DetailList title={t.steps} items={service.steps} ordered />
          {service.fees && (
            <section className="mt-5">
              <h3 className="font-extrabold">{t.fees}</h3>
              <p className="mt-2 leading-relaxed">{service.fees}</p>
            </section>
          )}
          {service.original && (
            <section className="mt-5 rounded-2xl bg-muted p-4">
              <h3 className="font-extrabold">{t.sourceText}</h3>
              <blockquote lang="en" className="mt-2 leading-relaxed">“{service.original}”</blockquote>
              <p className="mt-2 text-muted-foreground">{t.excerpt} <span lang="en">{service.sources[0].label}</span>.</p>
            </section>
          )}
          <section className="mt-5">
            <h3 className="font-extrabold">{t.sources}</h3>
            <ul className="mt-2 flex flex-col gap-1">
              {service.sources.map(source => (
                <li key={source.url}>
                  <a href={source.url} target="_blank" rel="noopener noreferrer" className="inline-flex min-h-11 items-center gap-1 font-bold text-primary underline underline-offset-2">
                    <span lang="en">{source.label}</span>
                    <ArrowRight size={16} aria-hidden="true" />
                    <span className="sr-only"> ({t.newTab})</span>
                  </a>
                </li>
              ))}
            </ul>
          </section>
        </div>
      ) : null}

      <div className="mt-5 rounded-2xl bg-background p-4">
        <p className="flex items-center gap-2 font-extrabold"><Check size={18} aria-hidden="true" className="text-primary" /> {t.before}</p>
        <p className="mt-2 leading-relaxed text-muted-foreground">{service.level === 'Local' ? t.beforeLocal : t.beforeText}</p>
      </div>
    </>
  )
}

/** Plain text of a guide, for reading aloud. */
export function guideText(service: Service, language: Language) {
  const t = copy[language]
  const parts = [service.title, service.description, ...(service.notice ? [service.notice] : [])]
  if (service.simple?.length) parts.push(t.simple, ...service.simple)
  if (service.requirements?.length) parts.push(t.prepare, ...service.requirements)
  if (service.steps?.length) parts.push(t.steps, ...service.steps)
  if (service.fees) parts.push(t.fees, service.fees)
  return parts.join('. ').replace(/\.\./g, '.')
}
