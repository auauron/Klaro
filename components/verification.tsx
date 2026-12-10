import { AlertTriangle, BadgeCheck, CircleHelp, ExternalLink, Newspaper, type LucideIcon } from 'lucide-react'
import type { Service } from '@/lib/service-schema'
import { copy, type Language } from './klaro-copy'
import { formatDate } from './format-date'

export type VerificationStatus = 'verified' | 'needs-confirmation' | 'not-verified'

/**
 * How far a guide can be trusted. A guide only counts as verified when it says
 * so and also has a checked date and official sources to show for it.
 */
export function statusOf(service: Service): VerificationStatus {
  if (service.verification === 'needs-confirmation') return 'needs-confirmation'
  if (service.verification === 'verified' && service.checked && service.sources?.length) return 'verified'
  return 'not-verified'
}

const looks: Record<VerificationStatus, { tone: string; icon: LucideIcon }> = {
  verified: { tone: 'tone-green', icon: BadgeCheck },
  'needs-confirmation': { tone: 'tone-orange', icon: AlertTriangle },
  'not-verified': { tone: 'tone-pink', icon: CircleHelp },
}

export function statusLabel(status: VerificationStatus, language: Language) {
  const t = copy[language]
  return status === 'verified' ? t.verifiedStatus : status === 'needs-confirmation' ? t.needsConfirmation : t.notVerified
}

/** The status as a label with its own icon and words, so it never relies on color. */
export function StatusTag({ status, language, size = 'normal' }: { status: VerificationStatus; language: Language; size?: 'small' | 'normal' }) {
  const { tone, icon: Icon } = looks[status]
  return (
    <span className={`${tone} inline-flex max-w-full w-fit items-start gap-1.5 rounded-2xl bg-tone text-left font-black text-tone-on ${size === 'small' ? 'px-2.5 py-0.5 text-sm' : 'px-3 py-1 text-sm @2xl:text-base'}`}>
      <Icon size={size === 'small' ? 14 : 18} aria-hidden="true" className="mt-0.5 shrink-0" />
      <span className="min-w-0">{statusLabel(status, language)}</span>
    </span>
  )
}

/** One line near the top of a guide: status and date, with a link down to the sources. */
export function VerificationSummary({ service, language }: { service: Service; language: Language }) {
  const t = copy[language]
  const status = statusOf(service)
  return (
    <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
      <StatusTag status={status} language={language} />
      <span className="font-bold text-muted-foreground">
        {t.lastChecked}: {service.checked ? formatDate(service.checked, language) : t.notVerified}
      </span>
      <a href="#guide-sources" className="inline-flex min-h-11 items-center font-extrabold text-primary underline underline-offset-4">{t.sources}</a>
    </div>
  )
}

/**
 * Everything someone needs to judge the guide: status, responsible office,
 * date checked, official sources, and any news reports kept clearly apart.
 */
export function VerificationPanel({ service, language }: { service: Service; language: Language }) {
  const t = copy[language]
  const status = statusOf(service)
  const explanation = status === 'verified' ? t.verifiedText : status === 'needs-confirmation' ? t.needsConfirmationText : t.notVerifiedText
  return (
    <section id="guide-sources" aria-labelledby="guide-sources-title" className="scroll-mt-24 rounded-3xl border border-border bg-card p-5 shadow-sm @2xl:p-6">
      <h2 id="guide-sources-title" className="text-xl font-black">{t.verificationTitle}</h2>
      <div className="mt-3"><StatusTag status={status} language={language} /></div>
      <p className="mt-2 text-lg leading-relaxed">{explanation}</p>

      <dl className="mt-4 grid grid-cols-1 gap-3 @2xl:grid-cols-2">
        <div className="rounded-2xl bg-muted p-4">
          <dt className="text-sm font-black uppercase tracking-wide text-muted-foreground">{t.responsibleOffice}</dt>
          <dd className="mt-1 text-lg font-bold">{service.office}</dd>
        </div>
        <div className="rounded-2xl bg-muted p-4">
          <dt className="text-sm font-black uppercase tracking-wide text-muted-foreground">{t.lastChecked}</dt>
          <dd className="mt-1 text-lg font-bold">{service.checked ? formatDate(service.checked, language) : t.notVerified}</dd>
        </div>
        {service.scope && (
          <div className="rounded-2xl bg-muted p-4 @2xl:col-span-2">
            <dt className="text-sm font-black uppercase tracking-wide text-muted-foreground">{t.scope}</dt>
            <dd className="mt-1 font-bold">{service.scope}{service.location && !service.scope.includes(service.location) ? ` (${service.location})` : ''}</dd>
          </div>
        )}
      </dl>

      {service.original && service.sources?.length ? (
        <figure className="mt-4 rounded-2xl border-l-4 border-primary bg-muted p-4">
          <blockquote lang="en" className="leading-relaxed">“{service.original}”</blockquote>
          <figcaption className="mt-2 text-sm text-muted-foreground">{t.excerpt} <span lang="en">{service.sources[0].label}</span>.</figcaption>
        </figure>
      ) : null}

      {service.sources?.length ? (
        <>
          <h3 className="mt-5 font-black">{t.sources}</h3>
          <ul className="mt-2 flex flex-col gap-1">
            {service.sources.map(source => (
              <li key={source.url}>
                <a href={source.url} target="_blank" rel="noopener noreferrer" className="inline-flex min-h-11 items-center gap-2 font-bold text-primary underline underline-offset-2">
                  <span lang="en">{source.label}</span>
                  <ExternalLink size={16} aria-hidden="true" className="shrink-0" />
                  <span className="sr-only"> ({t.newTab})</span>
                </a>
              </li>
            ))}
          </ul>
        </>
      ) : null}

      {service.news?.length ? (
        <div className="mt-5 rounded-2xl border-2 border-dashed border-border p-4">
          <h3 className="flex items-center gap-2 font-black"><Newspaper size={18} aria-hidden="true" /> {t.newsReference}</h3>
          <p className="mt-1 text-sm font-bold text-muted-foreground">{t.newsNote}</p>
          <ul className="mt-2 flex flex-col gap-1">
            {service.news.map(item => (
              <li key={item.url}>
                <a href={item.url} target="_blank" rel="noopener noreferrer" className="inline-flex min-h-11 items-center gap-2 font-bold text-primary underline underline-offset-2">
                  <span lang="en">{item.label}</span>
                  <ExternalLink size={16} aria-hidden="true" className="shrink-0" />
                  <span className="sr-only"> ({t.newTab})</span>
                </a>
              </li>
            ))}
          </ul>
        </div>
      ) : null}
    </section>
  )
}
