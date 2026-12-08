'use client'

import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import {
  Accessibility, ArrowRight, ArrowUp, BookOpen, Building2, ChevronRight, CircleHelp, ClipboardList, Coins,
  Ear, FileText, HeartHandshake, Home, Landmark, MapPin, MessageCircle, MessageSquareText, Search, ShieldCheck,
  Square, Volume2, Maximize2,
} from 'lucide-react'
import type { Service } from '@/lib/service-schema'
import { channels } from '@/lib/service-schema'
import { AccessibilityToolbar } from './accessibility-toolbar'
import { ScreenMagnifier } from './screen-magnifier'
import { ShowMessage } from './show-message'
import { ServiceDialog } from './service-dialog'
import { channelIcons } from './channel-badges'
import { copy, type Language } from './klaro-copy'
import { useSettings, useSpeech } from './hooks'

const phraseIcons = [FileText, CircleHelp, ClipboardList, HeartHandshake, MessageCircle, Accessibility, Ear, MessageSquareText, Coins, MapPin]
const GUIDE_HASH = '#guide/'

/** Show the Filipino text of a guide where it exists; anything missing stays in English. */
function localize(service: Service, language: Language): Service {
  if (language !== 'fil' || !service.filipino) return service
  const fil = Object.fromEntries(Object.entries(service.filipino).filter(([, value]) => value !== undefined))
  return { ...service, ...fil }
}

export function KlaroDashboard({ services }: { services: Service[] }) {
  const settings = useSettings()
  const { language, contrast } = settings
  const t = copy[language]
  const [magnifier, setMagnifier] = useState(false)
  const magnifierSource = useRef<HTMLDivElement>(null)
  const [message, setMessage] = useState('')
  const [shown, setShown] = useState<{ message: string; translation?: string } | null>(null)
  const [query, setQuery] = useState('')
  const [filter, setFilter] = useState<'All' | 'National' | 'Local'>('All')
  const speech = useSpeech(language)

  // The open guide lives in the address (#guide/psa-birth-certificate), so it can be shared
  // and the phone's Back button closes it.
  const [selectedSlug, setSelectedSlug] = useState<string | null>(null)
  const openedHere = useRef(false)
  useEffect(() => {
    const read = () => {
      const slug = location.hash.startsWith(GUIDE_HASH) ? decodeURIComponent(location.hash.slice(GUIDE_HASH.length)) : null
      // A guide closed with the Back button no longer has a history entry of ours to go back over.
      if (!slug) openedHere.current = false
      setSelectedSlug(slug)
    }
    read()
    window.addEventListener('hashchange', read)
    return () => window.removeEventListener('hashchange', read)
  }, [])
  const openGuide = (slug: string) => { openedHere.current = true; location.hash = `${GUIDE_HASH.slice(1)}${slug}` }
  const closeGuide = useCallback(() => {
    if (openedHere.current) { openedHere.current = false; history.back() }
    else { history.replaceState(null, '', location.pathname + location.search); setSelectedSlug(null) }
  }, [])

  const localized = useMemo(() => services.map(service => localize(service, language)), [services, language])
  const filtered = useMemo(() => {
    const words = query.toLowerCase().trim().split(/\s+/).filter(Boolean)
    return localized.filter((service, index) => {
      if (filter !== 'All' && service.level !== filter) return false
      const raw = services[index]
      const haystack = [
        raw.title, raw.office, raw.description, raw.category, raw.filipino?.title, raw.filipino?.office, raw.filipino?.description,
        copy.fil.categories[raw.category], ...(raw.keywords ?? []),
      ].join(' ').toLowerCase()
      return words.every(word => haystack.includes(word))
    })
  }, [localized, services, query, filter])

  const selectedIndex = services.findIndex(service => service.slug === selectedSlug)
  const selected = selectedIndex >= 0 ? localized[selectedIndex] : undefined
  const level = (value: 'National' | 'Local') => value === 'National' ? t.national : t.local

  // Show the open guide's name in the browser tab, so a shared or bookmarked link is easy to recognise.
  useEffect(() => {
    const base = 'Klaro | Your e-Gov, made clear'
    document.title = selected ? `${selected.title} | Klaro` : base
  }, [selected])

  // A phrase from Klaro's own list can be shown in both languages.
  const other: Language = language === 'en' ? 'fil' : 'en'
  const phraseIndex = t.phrases.indexOf(message.trim())
  const translation = phraseIndex >= 0 ? copy[other].phrases[phraseIndex] : undefined
  const askFromGuide = (phrase: string, index: number) => {
    const raw = services[selectedIndex]
    const otherText = language === 'en' ? raw.filipino?.phrases?.[index] : raw.phrases?.[index]
    setShown({ message: phrase, translation: otherText })
  }

  return (
    <div data-contrast={contrast} className="min-h-screen bg-background text-foreground">
      <a href="#home" className="sr-only z-50 rounded-xl bg-accent px-5 py-3 font-extrabold text-accent-foreground focus:not-sr-only focus:fixed focus:left-4 focus:top-4">{t.skip}</a>
      <AccessibilityToolbar {...settings} magnifier={magnifier} setMagnifier={setMagnifier} />
      <ScreenMagnifier active={magnifier} setActive={setMagnifier} sourceRef={magnifierSource} />

      <div ref={magnifierSource} className="min-h-screen lg:flex">
        <aside className="border-b border-border bg-card lg:sticky lg:top-0 lg:flex lg:h-screen lg:w-60 lg:overflow-y-auto lg:shrink-0 lg:flex-col lg:border-b-0 lg:border-r">
          <div className="mx-auto max-w-7xl px-4 py-3 sm:px-6 lg:px-7 lg:py-8">
            <a href="#home" className="flex items-center gap-2">
              <img src="/klaro-logo-96.webp" alt="" width={48} height={48} className="h-12 w-12 rounded-full" />
              <span>
                <span className="block text-3xl font-black tracking-tight text-primary">klaro<span className="text-destructive">.</span></span>
                <span className="block text-xs font-extrabold uppercase tracking-[.1em] text-muted-foreground">{t.brand}</span>
              </span>
            </a>
          </div>
          <nav aria-label={t.mainNav} className="mx-auto flex max-w-7xl flex-wrap gap-1 px-3 pb-2 sm:px-5 lg:flex-col lg:gap-2 lg:px-4 lg:pb-0">
            {[
              { href: '#home', icon: Home, label: t.home, desktopOnly: true },
              { href: '#services', icon: Landmark, label: t.find },
              { href: '#communicate', icon: MessageCircle, label: t.communication },
              { href: '#about', icon: CircleHelp, label: t.about },
            ].map(({ href, icon: Icon, label, desktopOnly }) => (
              <a key={href} href={href} className={`${desktopOnly ? 'hidden lg:flex' : 'flex'} min-h-12 shrink-0 items-center gap-2 whitespace-nowrap rounded-xl px-3 font-bold text-muted-foreground hover:bg-muted hover:text-primary lg:gap-3 lg:px-4`}>
                <Icon size={20} aria-hidden="true" /> {label}
              </a>
            ))}
          </nav>
          <div className="mx-5 mb-6 mt-auto hidden rounded-2xl bg-muted p-4 lg:block">
            <div className="flex items-center gap-2 font-extrabold text-primary"><HeartHandshake size={19} aria-hidden="true" /> {t.everyone}</div>
            <p className="mt-2 leading-relaxed text-muted-foreground">{t.publicInfo}</p>
          </div>
        </aside>

        <main id="home" tabIndex={-1} className="min-w-0 flex-1 px-4 pb-12 pt-6 outline-none sm:px-8 lg:px-10">
          <div className="mx-auto max-w-6xl">
            <p className="mb-6 font-bold text-muted-foreground">{t.tagline}</p>

            <section className="relative overflow-hidden rounded-3xl bg-primary px-6 py-8 text-primary-foreground sm:px-9 sm:py-10">
              <div className="relative z-10 max-w-2xl">
                <p className="mb-3 inline-flex items-center gap-2 rounded-full bg-card/15 px-3 py-1 text-sm font-extrabold tracking-wide">{t.heroLabel}</p>
                <h1 className="text-balance text-3xl font-black leading-tight sm:text-4xl">{t.hero}</h1>
                <p className="mt-3 max-w-lg text-lg leading-relaxed text-primary-foreground/95">{t.heroText}</p>
                <a href="#services" className="mt-6 inline-flex min-h-12 items-center gap-2 rounded-xl bg-accent px-5 py-3 font-extrabold text-accent-foreground">
                  {t.explore} <ArrowRight size={18} aria-hidden="true" />
                </a>
              </div>
              <div aria-hidden="true" className="absolute -right-10 -top-10 hidden h-64 w-64 rounded-full border-[35px] border-card/10 sm:block" />
              <div aria-hidden="true" className="absolute bottom-0 right-20 hidden h-28 w-28 rounded-t-full bg-accent/90 sm:block" />
              <div aria-hidden="true" className="absolute -bottom-10 right-0 hidden h-40 w-40 rounded-full bg-destructive/90 sm:block" />
            </section>

            <div className="mt-8 flex flex-wrap gap-6">
              {/* Phrase board and message */}
              <section id="communicate" aria-labelledby="communicate-title" className="min-w-0 flex-[2_1_26rem] scroll-mt-6 rounded-3xl border border-border bg-card p-5 shadow-sm sm:p-6">
                <div className="flex items-start gap-3">
                  <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-muted text-primary"><MessageCircle size={22} aria-hidden="true" /></span>
                  <div className="min-w-0">
                    <h2 id="communicate-title" className="break-words text-xl font-black">{t.express}</h2>
                    <p className="mt-1 leading-relaxed text-muted-foreground">{t.expressText}</p>
                  </div>
                </div>
                <div className="mt-5 grid grid-cols-[repeat(auto-fill,minmax(min(100%,10rem),1fr))] gap-2">
                  {t.phrases.map((text, index) => {
                    const Icon = phraseIcons[index] ?? MessageCircle
                    return (
                      <button key={text} type="button" aria-pressed={message.trim() === text} onClick={() => setMessage(text)} className="flex min-h-24 flex-col items-center justify-center gap-2 rounded-2xl border border-border bg-background px-3 py-3 text-center font-extrabold leading-snug transition hover:border-primary hover:bg-muted aria-pressed:border-2 aria-pressed:border-primary aria-pressed:bg-muted">
                        <Icon size={24} className="text-primary" aria-hidden="true" />
                        {text}
                      </button>
                    )
                  })}
                </div>
                <label htmlFor="message" className="mt-5 block font-extrabold">{t.message}</label>
                <textarea id="message" value={message} onChange={e => setMessage(e.target.value)} maxLength={500} rows={3} placeholder={t.placeholder} className="mt-2 w-full resize-y rounded-xl border border-border bg-card p-3 text-lg leading-relaxed text-foreground placeholder:text-muted-foreground" />
                <div className="mt-3 flex flex-wrap items-center gap-2">
                  <button type="button" onClick={() => setShown({ message: message.trim(), translation })} disabled={!message.trim()} className="inline-flex min-h-12 items-center gap-2 rounded-xl bg-primary px-5 font-extrabold text-primary-foreground disabled:bg-muted disabled:text-muted-foreground">
                    <Maximize2 size={18} aria-hidden="true" /> {t.show}
                  </button>
                  {speech.supported && (
                    <button type="button" onClick={() => speech.speaking ? speech.stop() : speech.speak(message)} disabled={!message.trim() && !speech.speaking} className="inline-flex min-h-12 items-center gap-2 rounded-xl border border-primary px-4 font-extrabold text-primary disabled:border-border disabled:text-muted-foreground">
                      {speech.speaking ? <Square size={18} aria-hidden="true" /> : <Volume2 size={18} aria-hidden="true" />}
                      {speech.speaking ? t.stop : t.speak}
                    </button>
                  )}
                  <button type="button" onClick={() => setMessage('')} disabled={!message} className="min-h-12 rounded-xl border border-border px-4 font-extrabold disabled:text-muted-foreground">{t.clear}</button>
                </div>
                <p className="mt-2 text-muted-foreground">{t.showHint}</p>
                {!speech.supported && <p className="mt-1 text-muted-foreground">{t.noSpeech}</p>}
                {speech.supported && !speech.hasVoice && language === 'fil' && <p className="mt-1 text-muted-foreground">{t.noVoice}</p>}
              </section>

              {/* What Klaro's guides contain */}
              <section aria-labelledby="understand-title" className="flex min-w-0 flex-[1_1_18rem] flex-col rounded-3xl border border-border bg-card p-5 shadow-sm sm:p-6">
                <div className="flex items-start gap-3">
                  <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-muted text-primary"><BookOpen size={22} aria-hidden="true" /></span>
                  <div className="min-w-0">
                    <h2 id="understand-title" className="break-words text-xl font-black">{t.understand}</h2>
                    <p className="mt-1 leading-relaxed text-muted-foreground">{t.trusted}</p>
                  </div>
                </div>
                <div className="mt-5 rounded-2xl bg-background p-4">
                  <p className="flex items-center gap-2 font-extrabold"><ShieldCheck size={20} aria-hidden="true" className="text-primary" /> {t.original}</p>
                  <p className="mt-2 leading-relaxed text-muted-foreground">{t.originalText}</p>
                </div>
                <div className="mt-4 rounded-2xl border border-border p-4">
                  <p className="font-extrabold">{t.howTo}</p>
                  <ul className="mt-2 flex flex-col gap-2">
                    {channels.map(channel => {
                      const Icon = channelIcons[channel]
                      return <li key={channel} className="flex items-center gap-2"><Icon size={18} aria-hidden="true" className="shrink-0 text-primary" /> {t.channelLabels[channel]}</li>
                    })}
                  </ul>
                </div>
                <a href="#services" className="mt-auto inline-flex min-h-12 items-center gap-2 pt-4 font-extrabold text-primary">{t.browse} <ArrowRight size={17} aria-hidden="true" /></a>
              </section>
            </div>

            {/* Service directory */}
            <section id="services" aria-labelledby="services-title" className="mt-10 scroll-mt-6">
              <div className="flex flex-wrap items-end justify-between gap-4">
                <div>
                  <p className="text-sm font-black uppercase tracking-[.14em] text-primary">{t.start}</p>
                  <h2 id="services-title" className="mt-2 text-2xl font-black sm:text-3xl">{t.findService}</h2>
                  <p className="mt-1 leading-relaxed text-muted-foreground">{t.serviceText}</p>
                </div>
                <div role="group" aria-label={t.filter} className="flex flex-wrap rounded-xl border border-border bg-card p-1">
                  {(['All', 'National', 'Local'] as const).map(item => (
                    <button key={item} type="button" aria-pressed={filter === item} onClick={() => setFilter(item)} className={`min-h-11 rounded-lg px-4 font-extrabold ${filter === item ? 'bg-primary text-primary-foreground' : 'text-muted-foreground'}`}>
                      {item === 'All' ? t.all : level(item)}
                    </button>
                  ))}
                </div>
              </div>
              <div className="relative mt-5">
                <Search size={20} aria-hidden="true" className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-muted-foreground" />
                <label htmlFor="search" className="sr-only">{t.search}</label>
                <input id="search" type="search" value={query} onChange={e => setQuery(e.target.value)} placeholder={t.searchPlaceholder} className="w-full rounded-2xl border border-border bg-card py-4 pl-12 pr-4 text-lg font-bold" />
              </div>
              <p aria-live="polite" className="sr-only">{query || filter !== 'All' ? t.results(filtered.length) : ''}</p>
              <ul className="mt-4 grid grid-cols-[repeat(auto-fill,minmax(min(100%,18rem),1fr))] gap-3">
                {filtered.map(service => (
                  <li key={service.slug}>
                    <button type="button" onClick={() => openGuide(service.slug)} className="group flex h-full min-h-40 w-full flex-col items-start rounded-2xl border border-border bg-card p-5 text-left transition hover:border-primary hover:shadow-sm">
                      <span className="flex w-full items-center justify-between gap-2">
                        <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-muted text-primary">{service.level === 'National' ? <Landmark size={20} aria-hidden="true" /> : <Building2 size={20} aria-hidden="true" />}</span>
                        <span className="rounded-full bg-background px-3 py-1 text-sm font-extrabold text-muted-foreground">{level(service.level)}</span>
                      </span>
                      <span className="mt-4 text-lg font-black">{service.title}</span>
                      <span className="mt-1 text-muted-foreground">{service.office}</span>
                      <span className="mt-1 text-sm font-bold text-muted-foreground">{t.categories[service.category]}{service.location ? ` · ${service.location}` : ''}</span>
                      <span className="mt-auto inline-flex items-center gap-1 pt-3 font-extrabold text-primary">{t.view} <ChevronRight size={16} aria-hidden="true" /></span>
                    </button>
                  </li>
                ))}
              </ul>
              {filtered.length === 0 && <p className="rounded-2xl bg-card p-6 text-center text-muted-foreground">{t.noResults}</p>}
            </section>

            <footer id="about" className="mt-10 flex flex-wrap items-start justify-between gap-4 border-t border-border pt-6 leading-relaxed text-muted-foreground">
              <p className="max-w-2xl"><strong className="text-foreground">{t.footerLead}</strong> {t.footer}</p>
              <a href="#home" className="inline-flex min-h-11 items-center gap-1 font-extrabold text-primary">{t.top} <ArrowUp size={16} aria-hidden="true" /></a>
            </footer>
          </div>
        </main>

        {selected && (
          <ServiceDialog
            service={selected}
            language={language}
            hasTranslation={Boolean(services[selectedIndex].filipino)}
            onClose={closeGuide}
            onAsk={askFromGuide}
          />
        )}
      </div>

      {shown && <ShowMessage message={shown.message} translation={shown.translation} language={language} onClose={() => setShown(null)} />}
    </div>
  )
}
