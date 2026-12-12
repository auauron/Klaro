'use client'

import { useMemo } from 'react'
import Link from 'next/link'
import { ArrowRight, Building2, Landmark, MessageCircle, NotebookPen, Search, type LucideIcon } from 'lucide-react'
import type { Service } from '@/lib/service-schema'
import { localize } from '@/lib/localize'
import { copy } from './klaro-copy'
import { ServiceCard } from './service-card'
import { FeatureCard } from './feature-card'
import { ContinueCard } from './continue-card'
import { toneFor } from './service-icons'
import { ServiceArt } from './service-art'
import { useKlaroSettings } from './settings-provider'

// The four services KlaroPH focuses on, shown first on the home page.
const FEATURED_SLUGS = ['birth-certificate', 'philhealth', 'drivers-license', 'barangay-clearance']

/** A large, colorful link to all services in one level. */
function LevelTile({ href, icon: Icon, tone, title, text, services }: {
  href: string
  icon: LucideIcon
  tone: string
  title: string
  text: string
  services: Service[]
}) {
  return (
    <Link href={href} className={`${tone} group flex flex-col items-start gap-3 rounded-3xl border border-border bg-card p-4 transition @xs:flex-row @xs:gap-4 @2xl:items-center @2xl:p-5 hover:-translate-y-0.5 hover:border-tone hover:shadow-md`}>
      <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-tone text-tone-on @2xl:h-16 @2xl:w-16">
        <Icon size={32} aria-hidden="true" />
      </span>
      <span className="min-w-0 flex-1">
        <span className="block text-xl font-black">{title}</span>
        <span className="block text-muted-foreground">{text}</span>
        <span aria-hidden="true" className="mt-2 flex gap-1.5">
          {services.map(service => (
            <span key={service.slug} className={`${toneFor(service.slug)} flex h-12 w-14 items-center justify-center rounded-lg bg-white p-1 ring-2 ring-[var(--tone-soft)]`}>
              <ServiceArt slug={service.slug} sizes="56px" className="h-full w-full" />
            </span>
          ))}
        </span>
      </span>
      <ArrowRight size={24} aria-hidden="true" className="hidden shrink-0 text-tone transition group-hover:translate-x-1 @2xl:block" />
    </Link>
  )
}

/** Home: search first, then the services as big cards, then help at the counter. */
export function HomeDashboard({ services }: { services: Service[] }) {
  const { language } = useKlaroSettings()
  const t = copy[language]
  const localized = useMemo(() => services.map(service => localize(service, language)), [services, language])
  const featured = FEATURED_SLUGS
    .map(slug => localized.find(service => service.slug === slug))
    .filter((service): service is Service => Boolean(service))

  return (
    <div className="flex flex-col gap-10">
      <section className="relative overflow-hidden rounded-[2rem] px-5 py-8 text-white [background:var(--hero)] @2xl:px-10 @2xl:py-12">
        <div className="relative z-10 max-w-xl">
          <p className="mb-4 inline-flex max-w-full rounded-full bg-white/15 px-3 py-1 text-left text-sm font-extrabold leading-snug tracking-wide [overflow-wrap:normal] [hyphens:none]">{t.heroLabel}</p>
          <h1 className="text-balance text-2xl font-black leading-tight @2xl:text-4xl @4xl:text-5xl">{t.hero}</h1>
          <p className="mt-3 text-xl font-bold text-white/95">{t.heroText}</p>
          <form action="/services" method="get" className="mt-7 flex flex-wrap gap-2 rounded-2xl bg-card p-2 shadow-xl">
            <div className="relative min-w-0 flex-1 basis-56">
              <Search size={22} aria-hidden="true" className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
              <label htmlFor="home-search" className="sr-only">{t.search}</label>
              <input id="home-search" name="q" type="search" placeholder={t.searchPlaceholder} className="w-full rounded-xl bg-card py-3 pl-11 pr-3 text-lg font-bold text-foreground placeholder:text-muted-foreground" />
            </div>
            <button type="submit" className="min-h-12 w-full shrink-0 rounded-xl bg-accent px-6 font-black text-accent-foreground @2xl:w-auto">{t.search}</button>
          </form>
        </div>

        {/* Decoration: pictures of the four documents, scattered like cards on a table. */}
        <div aria-hidden="true" className="absolute inset-y-0 right-0 hidden w-[42%] @3xl:block">
          <div className="absolute -right-16 -top-16 h-64 w-64 rounded-full border-[36px] border-white/10" />
          <div className="absolute -bottom-12 right-24 h-40 w-40 rounded-full bg-accent/90" />
          <div className="absolute -bottom-16 -right-8 h-44 w-44 rounded-full bg-destructive/80" />
          {featured.map((service, index) => {
            const spots = ['left-[4%] top-[12%] -rotate-6', 'left-[50%] top-[6%] rotate-6', 'left-[14%] top-[54%] rotate-3', 'left-[56%] top-[48%] -rotate-3']
            return (
              <span key={service.slug} className={`absolute ${spots[index]} flex h-28 w-36 items-center justify-center rounded-2xl bg-white p-2 shadow-xl @4xl:h-32 @4xl:w-40`}>
                <ServiceArt slug={service.slug} sizes="160px" priority className="h-full w-full" />
              </span>
            )
          })}
        </div>
      </section>

      <ContinueCard services={services} language={language} />

      <section aria-labelledby="popular-title">
        <div className="flex flex-wrap items-end justify-between gap-2">
          <div>
            <h2 id="popular-title" className="text-2xl font-black @2xl:text-3xl">{t.popular}</h2>
            <p className="text-muted-foreground">{t.popularText}</p>
          </div>
          <Link href="/services" className="inline-flex min-h-11 items-center gap-1 font-extrabold text-primary">
            {t.explore} <ArrowRight size={18} aria-hidden="true" />
          </Link>
        </div>
        <ul className="mt-4 grid grid-cols-[repeat(auto-fill,minmax(min(100%,15rem),1fr))] gap-3 @xl:gap-4 @4xl:grid-cols-4">
          {featured.map(service => (
            <li key={service.slug}><ServiceCard service={service} language={language} /></li>
          ))}
        </ul>
      </section>

      <section aria-labelledby="browse-title">
        <h2 id="browse-title" className="text-2xl font-black @2xl:text-3xl">{t.browse}</h2>
        <div className="mt-4 grid grid-cols-1 gap-4 @3xl:grid-cols-2">
          <LevelTile href="/services/national" icon={Landmark} tone="tone-purple" title={t.nationalServices} text={t.nationalText} services={localized.filter(service => service.level === 'National')} />
          <LevelTile href="/services/local" icon={Building2} tone="tone-orange" title={t.localServices} text={t.localText} services={localized.filter(service => service.level === 'Local')} />
        </div>
      </section>

      <section aria-label={t.express} className="grid grid-cols-1 gap-4 @3xl:grid-cols-2">
        <FeatureCard href="/express" icon={MessageCircle} tone="tone-pink" title={t.express} text={t.expressPageIntro} action={t.openExpress} />
        <FeatureCard href="/notes" icon={NotebookPen} tone="tone-green" title={t.importantNotes} text={t.notesPageIntro} action={t.openNotes} />
      </section>
    </div>
  )
}
