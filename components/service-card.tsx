import Link from 'next/link'
import { ArrowRight, Building2, Landmark } from 'lucide-react'
import type { Service } from '@/lib/service-schema'
import { copy, type Language } from './klaro-copy'
import { toneFor } from './service-icons'
import { ServiceArt } from './service-art'
import { ChannelTags } from './channel-tags'

/**
 * Visual card for one service. Each service has its own color, always paired
 * with its picture and name. The level is written out, not only colored.
 * On phones it is a compact row with the picture beside the text, so all four
 * services fit on about one screen; with large text, or on wider screens, the
 * picture goes on top again.
 */
export function ServiceCard({ service, language }: { service: Service; language: Language }) {
  const t = copy[language]
  const national = service.level === 'National'
  return (
    <Link
      href={`/services/${service.slug}`}
      className={`${toneFor(service.slug)} group flex h-full min-h-52 flex-col items-start overflow-hidden rounded-3xl @2xs:min-h-0 @2xs:flex-row @2xs:items-stretch @xl:min-h-52 @xl:flex-col @xl:items-start border border-border bg-card transition hover:-translate-y-1 hover:border-tone hover:shadow-lg`}
    >
      <span className="block w-full bg-tone-soft p-4 @2xs:flex @2xs:w-28 @2xs:shrink-0 @2xs:items-center @2xs:p-2.5 @xl:block @xl:w-full @xl:p-4">
        <span className="flex h-36 w-full items-center justify-center overflow-hidden rounded-2xl bg-white p-3 shadow-sm @2xs:h-20 @2xs:rounded-xl @2xs:p-1.5 @xl:h-36 @xl:rounded-2xl @xl:p-3">
          <ServiceArt slug={service.slug} sizes="(min-width: 640px) 240px, 80vw" className="h-full w-full transition group-hover:scale-105" />
        </span>
      </span>
      <span className="flex w-full min-w-0 flex-1 flex-col p-5 pt-4 @2xs:px-4 @2xs:py-3 @xl:p-5 @xl:pt-4">
        <span className="flex flex-wrap items-center gap-1.5">
          <span className="inline-flex w-fit items-center gap-1.5 rounded-full bg-tone-soft px-3 py-1 text-sm font-extrabold text-tone">
            {national ? <Landmark size={14} aria-hidden="true" /> : <Building2 size={14} aria-hidden="true" />}
            {national ? t.national : t.local}
          </span>
          <ChannelTags service={service} language={language} className="py-1 text-sm" />
        </span>
        <span className="mt-2 text-lg font-black leading-snug @2xs:mt-1.5 @xl:mt-2">{service.title}</span>
        <span className="mt-1 text-muted-foreground">{service.office}</span>
        <span className="mt-auto block pt-4 font-extrabold text-tone @2xs:pt-2 @xl:pt-4">
          {/* The arrow sits inline, so it stays with the last word when the label wraps. */}
          {t.view} <ArrowRight size={18} aria-hidden="true" className="inline align-[-3px] transition group-hover:translate-x-1" />
        </span>
      </span>
    </Link>
  )
}
