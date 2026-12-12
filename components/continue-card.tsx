'use client'

import Link from 'next/link'
import { ArrowRight, History } from 'lucide-react'
import type { Service } from '@/lib/service-schema'
import { localize } from '@/lib/localize'
import { copy, type Language } from './klaro-copy'
import { useMyKlaro } from './my-klaro-store'
import { toneFor } from './service-icons'
import { ServiceArt } from './service-art'

/**
 * "Continue where you left off": the last guide opened on this device, with
 * the person's own progress. Shows nothing for first-time visitors.
 */
export function ContinueCard({ services, language }: { services: Service[]; language: Language }) {
  const t = copy[language]
  const { recent } = useMyKlaro()
  const last = services.find(service => service.slug === recent[0])
  if (!last) return null
  const service = localize(last, language)

  return (
    // Drawn like a queue ticket: notches on both sides and a dashed tear line.
    <section aria-labelledby="continue-title" className={`${toneFor(service.slug)} k-card k-ticket flex flex-wrap items-center gap-4 rounded-2xl bg-card p-4 pl-6 @2xl:p-5 @2xl:pl-7`}>
      <span className="k-line flex h-20 w-24 shrink-0 -rotate-3 items-center justify-center rounded-xl bg-white p-2">
        <ServiceArt slug={service.slug} sizes="96px" className="h-full w-full" />
      </span>
      <div className="min-w-0 flex-1 basis-48">
        <h2 id="continue-title" className="k-kicker flex items-center gap-2 text-xs text-muted-foreground">
          <History size={16} aria-hidden="true" className="shrink-0" /> {t.continueTitle}
        </h2>
        <p className="mt-1 text-xl font-black leading-snug">{service.title}</p>
      </div>
      <div className="flex w-full items-center border-t-2 border-dashed border-border pt-3 @2xl:w-auto @2xl:border-l-2 @2xl:border-t-0 @2xl:pl-5 @2xl:pt-0">
        <Link href={`/services/${service.slug}`} className="k-btn inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-xl bg-tone px-6 font-extrabold text-tone-on @2xl:w-auto">
          {t.continueButton} <span className="sr-only">: {service.title}</span> <ArrowRight size={18} aria-hidden="true" />
        </Link>
      </div>
    </section>
  )
}
