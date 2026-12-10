'use client'

import { useEffect, useMemo, useState } from 'react'
import { Building2, Landmark, LayoutGrid, Search } from 'lucide-react'
import type { Service } from '@/lib/service-schema'
import { localize } from '@/lib/localize'
import { copy } from './klaro-copy'
import { ServiceRow } from './service-card'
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

  // Phones and tablets: the top bar already names the page, so the search comes
  // first, then one metadata line, the filter, and compact rows. Wide screens
  // keep the full heading.
  return (
    <div className="flex flex-col gap-8">
      <section aria-labelledby="services-title">
        <div className={`${headingTone} flex flex-col items-start lg:mb-5 lg:flex-row lg:items-center lg:gap-4`}>
          <span className="hidden h-16 w-16 shrink-0 items-center justify-center rounded-2xl bg-tone text-tone-on shadow-md lg:flex">
            <HeadingIcon size={32} aria-hidden="true" />
          </span>
          <div className="min-w-0">
            <h1 id="services-title" className="sr-only lg:not-sr-only lg:text-4xl lg:font-black">{heading}</h1>
            <p className="mt-1 hidden text-lg text-muted-foreground lg:block">{intro}</p>
          </div>
        </div>

        <div className="relative">
          <Search size={20} aria-hidden="true" className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-muted-foreground" />
          <label htmlFor="search" className="sr-only">{t.search}</label>
          <input id="search" type="search" value={query} onChange={e => setQuery(e.target.value)} placeholder={t.searchPlaceholder} className="w-full rounded-2xl border border-border bg-card py-3 pl-12 pr-4 text-base font-bold text-foreground placeholder:text-muted-foreground lg:py-4 lg:text-lg" />
        </div>
        <p className="mt-2 text-sm font-bold text-muted-foreground">
          <span className="lg:hidden">{intro} • </span>
          <span aria-live="polite">{t.results(filtered.length)}</span>
        </p>

        {!level && (
          <div role="group" aria-label={t.filter} className="mt-3 flex w-fit flex-wrap rounded-xl border border-border bg-card p-1">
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

        <ul className="mt-4 grid grid-cols-1 gap-3 @3xl:grid-cols-2">
          {filtered.map(service => (
            <li key={service.slug}><ServiceRow service={service} language={language} /></li>
          ))}
        </ul>
        {filtered.length === 0 && <p className="mt-4 rounded-2xl bg-card p-6 text-center text-muted-foreground">{t.noResults}</p>}
      </section>
    </div>
  )
}
