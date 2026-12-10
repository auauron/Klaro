import Link from 'next/link'
import { ArrowRight, Building2, ChevronRight, Landmark } from 'lucide-react'
import type { Service } from '@/lib/service-schema'
import { copy, type Language } from './klaro-copy'
import { toneFor } from './service-icons'
import { ServiceArt } from './service-art'

/**
 * Large visual card for one service. Each service has its own color, always
 * paired with its picture and name. The level is written out, not only colored.
 */
export function ServiceCard({ service, language }: { service: Service; language: Language }) {
  const t = copy[language]
  const national = service.level === 'National'
  return (
    <Link
      href={`/services/${service.slug}`}
      className={`${toneFor(service.slug)} group flex h-full min-h-52 flex-col items-start overflow-hidden rounded-3xl border border-border bg-card transition hover:-translate-y-1 hover:border-tone hover:shadow-lg`}
    >
      <span className="block w-full bg-tone-soft p-4">
        <span className="flex h-36 items-center justify-center overflow-hidden rounded-2xl bg-white p-3 shadow-sm">
          <ServiceArt slug={service.slug} sizes="(min-width: 640px) 240px, 80vw" className="h-full w-full transition group-hover:scale-105" />
        </span>
      </span>
      <span className="flex w-full flex-1 flex-col p-5 pt-4">
        <span className="inline-flex w-fit items-center gap-1.5 rounded-full bg-tone-soft px-3 py-1 text-sm font-extrabold text-tone">
          {national ? <Landmark size={14} aria-hidden="true" /> : <Building2 size={14} aria-hidden="true" />}
          {national ? t.national : t.local}
        </span>
        <span className="mt-2 text-lg font-black leading-snug">{service.title}</span>
        <span className="mt-1 text-muted-foreground">{service.office}</span>
        <span className="mt-auto inline-flex items-center gap-1 pt-4 font-extrabold text-tone">
          {t.view} <ArrowRight size={18} aria-hidden="true" className="transition group-hover:translate-x-1" />
        </span>
      </span>
    </Link>
  )
}

/**
 * Compact row for one service, used in the service lists: picture on the left,
 * name, office and level in the middle, and a chevron on the right. The whole
 * row is the link.
 */
export function ServiceRow({ service, language }: { service: Service; language: Language }) {
  const t = copy[language]
  const national = service.level === 'National'
  return (
    <Link
      href={`/services/${service.slug}`}
      className={`${toneFor(service.slug)} group flex h-full flex-row items-center gap-4 rounded-2xl border border-border bg-card p-4 transition hover:border-tone hover:shadow-md`}
    >
      <span className="flex h-16 w-16 shrink-0 items-center justify-center rounded-xl bg-white p-1.5 shadow-sm ring-1 ring-border">
        <ServiceArt slug={service.slug} sizes="64px" className="h-full w-full" />
      </span>
      <span className="flex min-w-0 flex-1 flex-col items-start gap-1">
        <span className="text-base font-bold leading-snug">{service.title}</span>
        <span className="text-sm leading-snug text-muted-foreground">{service.office}</span>
        <span className="inline-flex items-center gap-1 rounded-full bg-tone-soft px-2 py-0.5 text-xs font-extrabold text-tone">
          {national ? <Landmark size={12} aria-hidden="true" /> : <Building2 size={12} aria-hidden="true" />}
          {national ? t.national : t.local}
        </span>
      </span>
      <ChevronRight size={22} aria-hidden="true" className="shrink-0 text-tone transition group-hover:translate-x-0.5" />
    </Link>
  )
}
