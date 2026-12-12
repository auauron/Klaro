import Link from 'next/link'
import { ArrowRight, Building2, Landmark } from 'lucide-react'
import type { Service } from '@/lib/service-schema'
import { copy, type Language } from './klaro-copy'
import { toneFor } from './service-icons'
import { ServiceArt } from './service-art'
import { ChannelTags } from './channel-tags'

/**
 * Visual card for one service, drawn like a folder: a tab on top says National
 * or Local, in words. Each service has its own color, always paired with its
 * picture and name. The picture is always on top, so the text gets the full
 * width; a wide card (a phone's full width) gets a shorter picture band. The
 * card measures its own width in rem, so this follows the text size too.
 * Leave room above it (about 2rem) for the tab.
 */
export function ServiceCard({ service, language }: { service: Service; language: Language }) {
  const t = copy[language]
  const national = service.level === 'National'
  return (
    <Link
      href={`/services/${service.slug}`}
      className={`${toneFor(service.slug)} k-card k-lift group @container relative flex h-full rounded-2xl rounded-tl-none bg-card`}
    >
      <span className="k-tab k-kicker inline-flex max-w-[calc(100%-2rem)] items-center gap-1.5 px-2.5 py-1 text-xs text-tone">
        {national ? <Landmark size={14} aria-hidden="true" className="shrink-0" /> : <Building2 size={14} aria-hidden="true" className="shrink-0" />}
        {national ? t.national : t.local}
      </span>
      <span className="flex w-full min-w-0 flex-col overflow-hidden rounded-[14px] rounded-tl-none">
        <span className="flex h-36 shrink-0 items-center justify-center border-b-2 border-[var(--ink-line)] bg-tone-soft p-4 @min-[18rem]:h-28 @min-[18rem]:p-3">
          <ServiceArt slug={service.slug} sizes="(min-width: 640px) 240px, 80vw" className="h-full max-h-28 w-full -rotate-3 transition group-hover:rotate-0 group-hover:scale-105" />
        </span>
        <span className="flex min-w-0 flex-1 flex-col p-4 @min-[18rem]:pb-3 @min-[18rem]:pt-3">
          <span className="text-lg font-black leading-snug">{service.title}</span>
          <span className="mt-0.5 font-semibold text-muted-foreground">{service.office}</span>
          <span className="mt-2 flex flex-wrap gap-1.5"><ChannelTags service={service} language={language} /></span>
          <span className="mt-auto flex items-center justify-between gap-2 pt-3 font-black">
            {t.view} <ArrowRight size={20} aria-hidden="true" className="shrink-0 transition group-hover:translate-x-1" />
          </span>
        </span>
      </span>
    </Link>
  )
}
