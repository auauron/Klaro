'use client'

import { useMemo } from 'react'
import Link from 'next/link'
import { ArrowRight, Building2, ChevronRight, Landmark, Search, type LucideIcon } from 'lucide-react'
import type { Service } from '@/lib/service-schema'
import { localize } from '@/lib/localize'
import { copy } from './klaro-copy'
import { ServiceCard } from './service-card'
import { CommunicationBoard } from './communication-board'
import { iconFor } from './service-icons'
import { useKlaroSettings } from './settings-provider'

// The four services Klaro focuses on, shown first on the home page.
const FEATURED_SLUGS = ['birth-certificate', 'philhealth', 'drivers-license', 'barangay-clearance']

/** Compact list of services in one level, with a link to the full category page. */
function ServiceGroup({ id, icon: Icon, title, text, services, href, linkLabel }: {
  id: string
  icon: LucideIcon
  title: string
  text: string
  services: Service[]
  href: string
  linkLabel: string
}) {
  return (
    <section aria-labelledby={id} className="flex flex-col rounded-3xl border border-border bg-card p-5 sm:p-6">
      <h2 id={id} className="flex items-start gap-2 text-2xl font-black">
        <Icon size={24} aria-hidden="true" className="mt-1 shrink-0 text-primary" /> <span className="[overflow-wrap:anywhere]">{title}</span>
      </h2>
      <p className="mt-1 leading-relaxed text-muted-foreground">{text}</p>
      <ul className="mt-4 flex flex-col gap-2">
        {services.map(service => {
          const ServiceIcon = iconFor(service.slug)
          return (
            <li key={service.slug}>
              <Link
                href={`/services/${service.slug}`}
                className="group flex min-h-12 items-center gap-3 rounded-xl border border-border bg-background px-3 py-2 transition hover:border-primary hover:bg-muted"
              >
                <ServiceIcon size={20} aria-hidden="true" className="shrink-0 text-primary" />
                <span className="min-w-0 flex-1">
                  <span className="block font-extrabold leading-snug [overflow-wrap:anywhere]">{service.title}</span>
                  <span className="block text-sm leading-snug text-muted-foreground [overflow-wrap:anywhere]">{service.office}</span>
                </span>
                <ChevronRight size={18} aria-hidden="true" className="shrink-0 text-primary transition group-hover:translate-x-0.5" />
              </Link>
            </li>
          )
        })}
      </ul>
      <Link href={href} className="mt-4 inline-flex min-h-11 items-center gap-1 font-extrabold text-primary underline underline-offset-4">
        {linkLabel} <ArrowRight size={16} aria-hidden="true" />
      </Link>
    </section>
  )
}

/** Home dashboard: search first, then popular services and the two categories. */
export function HomeDashboard({ services }: { services: Service[] }) {
  const { language } = useKlaroSettings()
  const t = copy[language]
  const localized = useMemo(() => services.map(service => localize(service, language)), [services, language])
  const featured = FEATURED_SLUGS
    .map(slug => localized.find(service => service.slug === slug))
    .filter((service): service is Service => Boolean(service))
  const national = localized.filter(service => service.level === 'National')
  const local = localized.filter(service => service.level === 'Local')

  return (
    <div className="flex flex-col gap-10">
      <section className="relative overflow-hidden rounded-3xl bg-primary px-6 py-8 text-primary-foreground sm:px-9 sm:py-10">
        <div className="relative z-10 max-w-2xl">
          <p className="mb-3 inline-flex items-center gap-2 rounded-full bg-card/15 px-3 py-1 text-sm font-extrabold tracking-wide">{t.heroLabel}</p>
          <h1 className="text-balance text-3xl font-black leading-tight sm:text-4xl">{t.hero}</h1>
          <p className="mt-3 max-w-lg text-lg leading-relaxed text-primary-foreground/95">{t.heroText}</p>
          <form action="/services" method="get" className="mt-6 flex flex-wrap gap-2">
            <div className="relative min-w-0 flex-1 basis-64">
              <Search size={20} aria-hidden="true" className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-muted-foreground" />
              <label htmlFor="home-search" className="sr-only">{t.search}</label>
              <input id="home-search" name="q" type="search" placeholder={t.searchPlaceholder} className="w-full rounded-xl border border-border bg-card py-4 pl-12 pr-4 text-lg font-bold text-foreground placeholder:text-muted-foreground" />
            </div>
            <button type="submit" className="min-h-12 w-full shrink-0 rounded-xl bg-accent px-6 font-extrabold text-accent-foreground sm:w-auto">{t.search}</button>
          </form>
          <Link href="/services" className="mt-5 inline-flex min-h-12 items-center gap-2 font-extrabold text-primary-foreground underline underline-offset-4">
            {t.explore} <ArrowRight size={18} aria-hidden="true" />
          </Link>
        </div>
        <div aria-hidden="true" className="absolute -right-10 -top-10 hidden h-64 w-64 rounded-full border-[35px] border-card/10 sm:block" />
        <div aria-hidden="true" className="absolute bottom-0 right-20 hidden h-28 w-28 rounded-t-full bg-accent/90 sm:block" />
        <div aria-hidden="true" className="absolute -bottom-10 right-0 hidden h-40 w-40 rounded-full bg-destructive/90 sm:block" />
      </section>

      <section aria-labelledby="popular-title">
        <h2 id="popular-title" className="text-2xl font-black sm:text-3xl">{t.popular}</h2>
        <p className="mt-1 leading-relaxed text-muted-foreground">{t.popularText}</p>
        <ul className="mt-4 grid grid-cols-[repeat(auto-fill,minmax(min(100%,17rem),1fr))] gap-4">
          {featured.map(service => (
            <li key={service.slug}><ServiceCard service={service} language={language} /></li>
          ))}
        </ul>
      </section>

      <div className="grid gap-4 md:grid-cols-2 md:items-start">
        <ServiceGroup
          id="national-title"
          icon={Landmark}
          title={t.nationalServices}
          text={t.nationalText}
          services={national}
          href="/services/national"
          linkLabel={t.viewAllNational}
        />
        <ServiceGroup
          id="local-title"
          icon={Building2}
          title={t.localServices}
          text={t.localText}
          services={local}
          href="/services/local"
          linkLabel={t.viewAllLocal}
        />
      </div>

      <CommunicationBoard />
    </div>
  )
}
