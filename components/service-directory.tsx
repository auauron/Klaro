'use client'

import { useEffect, useMemo, useState } from 'react'
import { Building2, Landmark, Search, ShieldCheck } from 'lucide-react'
import type { Service } from '@/lib/service-schema'
import { channels } from '@/lib/service-schema'
import { localize } from '@/lib/localize'
import { copy } from './klaro-copy'
import { channelIcons } from './channel-badges'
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
  const HeadingIcon = level === 'Local' ? Building2 : Landmark

  return (
    <div className="flex flex-col gap-8">
      <section aria-labelledby="services-title">
        <p className="flex items-center gap-2 text-sm font-black uppercase tracking-[.14em] text-primary">
          <HeadingIcon size={18} aria-hidden="true" /> {level ? (level === 'National' ? t.national : t.local) : t.services}
        </p>
        <h1 id="services-title" className="mt-2 text-3xl font-black">{heading}</h1>
        <p className="mt-1 leading-relaxed text-muted-foreground">{intro}</p>

        {!level && (
          <div role="group" aria-label={t.filter} className="mt-4 flex w-fit flex-wrap rounded-xl border border-border bg-card p-1">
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
          <input id="search" type="search" value={query} onChange={e => setQuery(e.target.value)} placeholder={t.searchPlaceholder} className="w-full rounded-2xl border border-border bg-card py-4 pl-12 pr-4 text-lg font-bold text-foreground placeholder:text-muted-foreground" />
        </div>
        <p aria-live="polite" className="mt-3 text-sm font-bold text-muted-foreground">{t.results(filtered.length)}</p>
        <ul className="mt-4 grid grid-cols-[repeat(auto-fill,minmax(min(100%,18rem),1fr))] gap-4">
          {filtered.map(service => (
            <li key={service.slug}><ServiceCard service={service} language={language} /></li>
          ))}
        </ul>
        {filtered.length === 0 && <p className="mt-4 rounded-2xl bg-card p-6 text-center text-muted-foreground">{t.noResults}</p>}
      </section>

      <section aria-label={t.howTo} className="grid gap-4 sm:grid-cols-2">
        <div className="rounded-3xl border border-border bg-card p-5">
          <h2 className="text-lg font-black">{t.howTo}</h2>
          <ul className="mt-3 flex flex-col gap-2">
            {channels.map(channel => {
              const Icon = channelIcons[channel]
              return <li key={channel} className="flex items-center gap-2"><Icon size={18} aria-hidden="true" className="shrink-0 text-primary" /> {t.channelLabels[channel]}</li>
            })}
          </ul>
        </div>
        <div className="rounded-3xl border border-border bg-card p-5">
          <h2 className="flex items-center gap-2 text-lg font-black"><ShieldCheck size={20} aria-hidden="true" className="shrink-0 text-primary" /> {t.original}</h2>
          <p className="mt-2 leading-relaxed text-muted-foreground">{t.originalText}</p>
        </div>
      </section>
    </div>
  )
}
