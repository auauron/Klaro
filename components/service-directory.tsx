'use client'

import { useEffect, useMemo, useState } from 'react'
import { Building2, Landmark, LayoutGrid, Search } from 'lucide-react'
import type { Service } from '@/lib/service-schema'
import { localize } from '@/lib/localize'
import { copy } from './klaro-copy'
import { ServiceCard } from './service-card'
import { useKlaroSettings } from './settings-provider'

/**
 * The service directory: search plus large visual cards. Used for all services
 * and, with a fixed level, for the National and Local pages.
 */
export function ServiceDirectory({ services, level }: { services: Service[]; level?: 'National' | 'Local' }) {
  const { language } = useKlaroSettings()
  const t = copy[language]
  const [query, setQuery] = useState('')
  const [filter, setFilter] = useState<'All' | 'National' | 'Local'>(level ?? 'All')

  // A search typed on the home page arrives here as /services?q=...
  useEffect(() => {
    const q = new URLSearchParams(window.location.search).get('q')
    if (q) setQuery(q)
  }, [])

  const localized = useMemo(() => services.map(service => localize(service, language)), [services, language])
  const effectiveFilter = level ?? filter
  const filtered = useMemo(() => {
    const words = query.toLowerCase().trim().split(/\s+/).filter(Boolean)
    return localized.filter((service, index) => {
      if (effectiveFilter !== 'All' && service.level !== effectiveFilter) return false
      const raw = services[index]
      const haystack = [
        raw.title, raw.office, raw.description, raw.category, raw.filipino?.title, raw.filipino?.office, raw.filipino?.description,
        copy.fil.categories[raw.category], ...(raw.keywords ?? []),
      ].join(' ').toLowerCase()
      return words.every(word => haystack.includes(word))
    })
  }, [localized, services, query, effectiveFilter])

  const heading = level === 'National' ? t.nationalServices : level === 'Local' ? t.localServices : t.servicesTitle
  const intro = level === 'National' ? t.nationalText : level === 'Local' ? t.localText : t.serviceText
  const HeadingIcon = level === 'Local' ? Building2 : level === 'National' ? Landmark : LayoutGrid
  const headingTone = level === 'Local' ? 'tone-orange' : level === 'National' ? 'tone-purple' : 'tone-teal'

  return (
    <div className="flex flex-col gap-8">
      <section aria-labelledby="services-title">
        <div className={`${headingTone} flex flex-col items-start gap-3 @xs:flex-row @xs:gap-4 @2xl:items-center`}>
          <span className="flex h-12 w-12 shrink-0 items-center justify-center k-line rounded-2xl bg-tone text-tone-on @2xl:h-16 @2xl:w-16">
            <HeadingIcon size={32} aria-hidden="true" />
          </span>
          <div className="min-w-0">
            <h1 id="services-title" className="text-2xl font-black @2xl:text-3xl @3xl:text-4xl">{heading}</h1>
            <p className="mt-1 text-lg text-muted-foreground">{intro}</p>
          </div>
        </div>

        {!level && (
          <div role="group" aria-label={t.filter} className="mt-4 flex w-fit flex-wrap k-line rounded-xl bg-card p-1">
            {(['All', 'National', 'Local'] as const).map(item => (
              <button
                key={item}
                type="button"
                aria-pressed={filter === item}
                onClick={() => setFilter(item)}
                className={`min-h-11 rounded-lg px-4 font-extrabold transition ${filter === item ? 'bg-primary text-primary-foreground' : 'text-muted-foreground hover:bg-muted hover:text-foreground'}`}
              >
                {item === 'All' ? t.all : item === 'National' ? t.national : t.local}
              </button>
            ))}
          </div>
        )}

        <div className="relative mt-5">
          <Search size={20} aria-hidden="true" className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-muted-foreground" />
          <label htmlFor="search" className="sr-only">{t.search}</label>
          <input id="search" type="search" value={query} onChange={e => setQuery(e.target.value)} placeholder={t.searchPlaceholder} className="k-card w-full rounded-2xl bg-card py-4 pl-12 pr-4 text-lg font-bold text-foreground placeholder:text-muted-foreground" />
        </div>
        <p aria-live="polite" className="mt-3 text-sm font-bold text-muted-foreground">{t.results(filtered.length)}</p>
        <ul className="mt-1 grid grid-cols-[repeat(auto-fill,minmax(min(100%,15rem),1fr))] gap-x-4 gap-y-2 @xl:gap-x-5 @4xl:grid-cols-4">
          {filtered.map(service => (
            <li key={service.slug} className="pt-8"><ServiceCard service={service} language={language} /></li>
          ))}
        </ul>
        {filtered.length === 0 && <p className="mt-4 rounded-2xl bg-card p-6 text-center text-muted-foreground">{t.noResults}</p>}
      </section>
    </div>
  )
}
