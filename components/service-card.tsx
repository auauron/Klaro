import Link from 'next/link'
import { ArrowRight, Building2, Landmark } from 'lucide-react'
import type { Service } from '@/lib/service-schema'
import { copy, type Language } from './klaro-copy'
import { iconFor, toneFor } from './service-icons'

/**
 * Large visual card for one service. Each service has its own color, always
 * paired with its icon and name. The level is written out, not only colored.
 */
export function ServiceCard({ service, language }: { service: Service; language: Language }) {
  const t = copy[language]
  const Icon = iconFor(service.slug)
  const national = service.level === 'National'
  return (
    <Link
      href={`/services/${service.slug}`}
      className={`${toneFor(service.slug)} group flex h-full min-h-52 flex-col items-start overflow-hidden rounded-3xl border border-border bg-card transition hover:-translate-y-1 hover:border-tone hover:shadow-lg`}
    >
      <span className="flex w-full items-start justify-between gap-2 bg-tone-soft p-5">
        <span className="flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl bg-tone text-white shadow-md">
          <Icon size={32} aria-hidden="true" />
        </span>
        <span className="inline-flex items-center gap-1.5 rounded-full bg-card px-3 py-1 text-sm font-extrabold text-tone">
          {national ? <Landmark size={14} aria-hidden="true" /> : <Building2 size={14} aria-hidden="true" />}
          {national ? t.national : t.local}
        </span>
      </span>
      <span className="flex w-full flex-1 flex-col p-5 pt-4">
        <span className="text-lg font-black leading-snug">{service.title}</span>
        <span className="mt-1 text-muted-foreground">{service.office}</span>
        <span className="mt-auto inline-flex items-center gap-1 pt-4 font-extrabold text-tone">
          {t.view} <ArrowRight size={18} aria-hidden="true" className="transition group-hover:translate-x-1" />
        </span>
      </span>
    </Link>
  )
}
