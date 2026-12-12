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
import { iconFor, toneFor } from './service-icons'
import { QuickSettings } from './quick-settings'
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
    <Link href={href} className={`${tone} k-card k-lift group flex flex-col items-start gap-3 rounded-3xl bg-card p-4 @xs:flex-row @xs:gap-4 @2xl:items-center @2xl:p-5`}>
      <span className="k-line flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-tone text-tone-on @2xl:h-16 @2xl:w-16">
        <Icon size={32} aria-hidden="true" />
      </span>
      <span className="min-w-0 flex-1">
        <span className="block text-xl font-black">{title}</span>
        <span className="block text-muted-foreground">{text}</span>
        <span aria-hidden="true" className="mt-2 flex gap-1.5">
          {services.map(service => (
            <span key={service.slug} className={`${toneFor(service.slug)} k-line flex h-12 w-14 items-center justify-center rounded-lg bg-white p-1`}>
              <ServiceArt slug={service.slug} sizes="56px" className="h-full w-full" />
            </span>
          ))}
        </span>
      </span>
      <ArrowRight size={24} aria-hidden="true" className="hidden shrink-0 text-tone transition group-hover:translate-x-1 @2xl:block" />
    </Link>
  )
}

/** The hero heading, with its last two words under a yellow highlighter. */
function HeroTitle({ text }: { text: string }) {
  const words = text.split(' ')
  if (words.length < 3) return <>{text}</>
  return <>{words.slice(0, -2).join(' ')} <mark className="k-mark">{words.slice(-2).join(' ')}</mark></>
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
      <div className="grid grid-cols-1 items-stretch gap-6 @4xl:grid-cols-[minmax(0,1fr)_20rem]">
        <section aria-labelledby="hero-title" className="k-card-lg @container relative flex flex-col overflow-hidden rounded-[2rem] text-white [background:var(--hero)]">
          <div aria-hidden="true" className="k-stripe" />
          <div className="grid flex-1 grid-cols-1 gap-6 px-5 py-7 @2xl:grid-cols-[minmax(0,1fr)_13rem] @2xl:px-8 @2xl:py-9">
            <div className="min-w-0">
              <p className="k-kicker k-line inline-flex max-w-full rounded-md bg-accent px-2.5 py-1 text-xs leading-snug text-accent-foreground [overflow-wrap:normal] [hyphens:none]">{t.heroLabel}</p>
              <h1 id="hero-title" className="mt-4 text-balance text-3xl font-black leading-[1.08] tracking-tight @lg:text-4xl @2xl:text-5xl">
                <HeroTitle text={t.hero} />
              </h1>
              <p className="mt-3 text-xl font-bold text-white/95">{t.heroText}</p>
              <form action="/services" method="get" className="k-card mt-6 flex flex-wrap gap-2 rounded-2xl bg-card p-2">
                <div className="relative min-w-0 flex-1 basis-60">
                  <Search size={22} aria-hidden="true" className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
                  <label htmlFor="home-search" className="sr-only">{t.search}</label>
                  <input id="home-search" name="q" type="search" placeholder={t.searchPlaceholder} className="w-full rounded-xl bg-card py-3 pl-14 pr-3 text-lg font-bold text-foreground placeholder:text-muted-foreground" />
                </div>
                <button type="submit" className="k-btn inline-flex min-h-12 w-full shrink-0 items-center justify-center gap-2 rounded-xl bg-accent px-5 font-black text-accent-foreground @lg:w-auto">
                  {t.search} <ArrowRight size={18} aria-hidden="true" />
                </button>
              </form>
              {/* One tap to each of the four guides. */}
              <ul aria-label={t.popular} className="mt-4 hidden flex-wrap gap-2 @md:flex">
                {featured.map(service => {
                  const Icon = iconFor(service.slug)
                  return (
                    <li key={service.slug}>
                      <Link href={`/services/${service.slug}`} className="inline-flex min-h-11 items-center gap-2 rounded-xl border-2 border-white/70 bg-white/10 px-3 py-1.5 font-extrabold text-white transition hover:bg-white hover:text-[var(--ui-primary)]">
                        <Icon size={18} aria-hidden="true" className="shrink-0" /> {service.title}
                      </Link>
                    </li>
                  )
                })}
              </ul>
            </div>

            {/* Decoration: pictures of the documents, scattered like cards on a counter. */}
            <div aria-hidden="true" className="relative hidden min-h-72 @2xl:block">
              {featured.map((service, index) => {
                const spots = ['left-0 top-0 -rotate-6', 'right-0 top-[20%] rotate-6', 'left-[2%] top-[46%] rotate-3', 'right-[2%] bottom-[2%] -rotate-3']
                return (
                  <span key={service.slug} className={`k-card absolute ${spots[index]} flex h-[5.5rem] w-[7.5rem] items-center justify-center rounded-xl bg-white p-1.5`}>
                    <ServiceArt slug={service.slug} sizes="128px" priority className="h-full w-full" />
                  </span>
                )
              })}
            </div>
          </div>
        </section>

        {/* Accessibility on the home page too, on computers. Whether it shows
            depends on the screen width only, never on the text size, so it
            never disappears while someone is changing the text size. With room
            it sits beside the hero, otherwise below it. Phones use the yellow
            Accessibility button in the top bar, which is on every page. */}
        <section aria-labelledby="home-make-title" className="k-card-lg @container hidden rounded-[2rem] bg-[var(--ink-panel)] p-5 text-[var(--ink-panel-fg)] lg:block">
          <h2 id="home-make-title" className="text-2xl font-black">{t.makeItYours}</h2>
          <p className="mt-1 font-semibold text-[var(--ink-panel-muted)]">{t.makeItYoursText}</p>
          <div className="mt-4"><QuickSettings variant="tile" idPrefix="home" /></div>
        </section>
      </div>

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
        <ul className="mt-2 grid grid-cols-[repeat(auto-fill,minmax(min(100%,15rem),1fr))] gap-x-4 gap-y-2 @xl:gap-x-5 @4xl:grid-cols-4">
          {featured.map(service => (
            <li key={service.slug} className="pt-8"><ServiceCard service={service} language={language} /></li>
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
