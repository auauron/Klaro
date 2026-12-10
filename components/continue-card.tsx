'use client'

import Link from 'next/link'
import { ArrowRight, History } from 'lucide-react'
import type { Service } from '@/lib/service-schema'
import { localize } from '@/lib/localize'
import { copy, type Language } from './klaro-copy'
import { PROGRESS_STEPS, useMyKlaro } from './my-klaro-store'
import { toneFor } from './service-icons'
import { ServiceArt } from './service-art'

/**
 * "Continue where you left off": the last guide opened on this device, with
 * the person's own progress. Shows nothing for first-time visitors.
 */
export function ContinueCard({ services, language }: { services: Service[]; language: Language }) {
  const t = copy[language]
  const { recent, progress } = useMyKlaro()
  const last = services.find(service => service.slug === recent[0])
  if (!last) return null
  const service = localize(last, language)
  const done = progress[service.slug]?.length ?? 0

  return (
    <section aria-labelledby="continue-title" className={`${toneFor(service.slug)} flex flex-wrap items-center gap-4 rounded-3xl border-2 border-tone bg-tone-soft p-4 @2xl:p-5`}>
      <span className="flex h-20 w-24 shrink-0 items-center justify-center rounded-2xl bg-white p-2 shadow-sm">
        <ServiceArt slug={service.slug} sizes="96px" className="h-full w-full" />
      </span>
      <div className="min-w-0 flex-1">
        <h2 id="continue-title" className="flex items-center gap-2 text-sm font-black uppercase tracking-[.12em] text-tone">
          <History size={16} aria-hidden="true" /> {t.continueTitle}
        </h2>
        <p className="mt-1 text-xl font-black leading-snug">{service.title}</p>
        <p className="font-bold text-muted-foreground">{t.progressCount(done, PROGRESS_STEPS)}</p>
      </div>
      <Link href={`/services/${service.slug}`} className="inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-xl bg-tone px-6 font-extrabold text-tone-on @2xl:w-auto">
        {t.continueButton} <span className="sr-only">: {service.title}</span> <ArrowRight size={18} aria-hidden="true" />
      </Link>
    </section>
  )
}
