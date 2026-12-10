import Link from 'next/link'
import { Building2, ChevronRight, Landmark } from 'lucide-react'
import type { Service } from '@/lib/service-schema'
import { copy, type Language } from './klaro-copy'
import { iconFor } from './service-icons'

/**
 * Large visual card for one service. The level is shown with an icon and a
 * written label as well as a color, so color is never the only clue.
 */
export function ServiceCard({ service, language }: { service: Service; language: Language }) {
  const t = copy[language]
  const Icon = iconFor(service.slug)
  const national = service.level === 'National'
  return (
    <Link
      href={`/services/${service.slug}`}
      className="group flex h-full min-h-44 flex-col items-start rounded-2xl border border-border bg-card p-5 transition hover:border-primary hover:shadow-sm"
    >
      <span className="flex w-full items-start justify-between gap-2">
        <span className={`flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl ${national ? 'bg-muted text-primary' : 'bg-accent/40 text-foreground'}`}>
          <Icon size={28} aria-hidden="true" />
        </span>
        <span className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-sm font-extrabold ${national ? 'bg-primary text-primary-foreground' : 'bg-accent text-accent-foreground'}`}>
          {national ? <Landmark size={14} aria-hidden="true" /> : <Building2 size={14} aria-hidden="true" />}
          {national ? t.national : t.local}
        </span>
      </span>
      <span className="mt-4 text-lg font-black leading-snug">{service.title}</span>
      <span className="mt-1 leading-relaxed text-muted-foreground">{service.office}</span>
      <span className="mt-1 text-sm font-bold text-muted-foreground">{t.categories[service.category]}{service.location ? ` · ${service.location}` : ''}</span>
      <span className="mt-auto inline-flex items-center gap-1 pt-3 font-extrabold text-primary group-hover:underline">
        {t.view} <ChevronRight size={16} aria-hidden="true" />
      </span>
    </Link>
  )
}
