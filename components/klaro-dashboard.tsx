'use client'

import { useEffect, useMemo, useRef, useState } from 'react'
import { AccessibilityToolbar, type ContrastMode, type Language } from './accessibility-toolbar'
import { ScreenMagnifier } from './screen-magnifier'
import { copy } from './klaro-copy'
import { ServiceGuideDetails, type ServiceDetails } from './service-details'
import { Accessibility, ArrowDown, ArrowRight, BookOpen, Building2, Check, ChevronRight, CircleHelp, ClipboardList, FileText, HeartHandshake, Home, Landmark, MessageCircle, Search, ShieldCheck, Sparkles, Volume2, X } from 'lucide-react'

type Translation = { title: string; office: string; description: string; action: string; scope?: string; eligibility?: string[]; requirements?: string[]; steps?: string[]; fees?: string }
type Service = ServiceDetails & { slug: string; title: string; office: string; level: 'National' | 'Local'; description: string; action: string; source?: string; filipino?: Translation }
const phraseIcons = [FileText, CircleHelp, ClipboardList, HeartHandshake, MessageCircle, Accessibility]

export function KlaroDashboard({ services }: { services: Service[] }) {
  const [language, setLanguage] = useState<Language>('en')
  const [contrast, setContrast] = useState<ContrastMode>('standard')
  const [zoom, setZoom] = useState(100)
  const [magnifier, setMagnifier] = useState(false)
  const magnifierSource = useRef<HTMLDivElement>(null)
  const [message, setMessage] = useState('')
  const [query, setQuery] = useState('')
  const [filter, setFilter] = useState<'All' | 'National' | 'Local'>('All')
  const [selectedSlug, setSelectedSlug] = useState<string | null>(null)
  const t = copy[language]
  useEffect(() => { document.documentElement.lang = language }, [language])
  const localized = useMemo(() => services.map(service => language === 'fil' && service.filipino ? { ...service, ...service.filipino } : service), [services, language])
  const filtered = useMemo(() => localized.filter(service => (filter === 'All' || service.level === filter) && `${service.title} ${service.office} ${service.description}`.toLowerCase().includes(query.toLowerCase())), [localized, query, filter])
  const selected = localized.find(service => service.slug === selectedSlug)
  const speak = () => { if ('speechSynthesis' in window && message.trim()) { window.speechSynthesis.cancel(); const utterance = new SpeechSynthesisUtterance(message); utterance.lang = language === 'fil' ? 'fil-PH' : 'en-PH'; window.speechSynthesis.speak(utterance) } }
  const level = (value: 'National' | 'Local') => value === 'National' ? t.national : t.local

  return <div data-contrast={contrast} className="min-h-screen bg-background text-foreground">
    <AccessibilityToolbar language={language} setLanguage={setLanguage} contrast={contrast} setContrast={setContrast} zoom={zoom} setZoom={setZoom} magnifier={magnifier} setMagnifier={setMagnifier} />
    <ScreenMagnifier active={magnifier} setActive={setMagnifier} sourceRef={magnifierSource} />
    <div ref={magnifierSource} className={`min-h-screen lg:flex ${zoom >= 250 ? 'high-zoom' : ''}`} style={{ zoom: `${zoom}%` }}>
      <aside className="border-border bg-card lg:sticky lg:top-0 lg:flex lg:h-screen lg:w-60 lg:shrink-0 lg:flex-col lg:border-r">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-5 py-4 lg:block lg:px-7 lg:py-8">
          <a href="#home" className="flex items-center gap-2" aria-label="Klaro home"><img src="/klaro-logo.jpg" alt="" className="h-12 w-12 rounded-full object-cover" /><span><span className="block text-3xl font-black tracking-tight text-primary">klaro<span className="text-destructive">.</span></span><span className="block text-[10px] font-extrabold uppercase tracking-[.13em] text-muted-foreground">Your e-Gov, made clear</span></span></a>
          <a href="#services" className="rounded-full bg-muted px-4 py-2 text-sm font-extrabold text-primary lg:hidden">{t.find}</a>
        </div>
        <nav aria-label={language === 'fil' ? 'Pangunahing nabigasyon' : 'Main navigation'} className="hidden flex-col gap-2 px-4 lg:flex">
          <a href="#home" className="flex items-center gap-3 rounded-xl bg-muted px-4 py-3 font-extrabold text-primary"><Home size={20} /> {t.home}</a>
          <a href="#services" className="flex items-center gap-3 rounded-xl px-4 py-3 font-bold text-muted-foreground hover:bg-muted"><Landmark size={20} /> {t.find}</a>
          <a href="#communicate" className="flex items-center gap-3 rounded-xl px-4 py-3 font-bold text-muted-foreground hover:bg-muted"><MessageCircle size={20} /> {t.communication}</a>
          <a href="#about" className="flex items-center gap-3 rounded-xl px-4 py-3 font-bold text-muted-foreground hover:bg-muted"><CircleHelp size={20} /> {t.about}</a>
        </nav>
        <div className="mx-5 mb-6 mt-auto hidden rounded-2xl bg-muted p-4 lg:block"><div className="flex items-center gap-2 font-extrabold text-primary"><HeartHandshake size={19} /> {t.everyone}</div><p className="mt-2 text-sm leading-relaxed text-muted-foreground">{t.publicInfo}</p></div>
      </aside>
      <main id="home" className="min-w-0 flex-1 px-4 pb-12 pt-6 sm:px-8 lg:px-10">
        <div className="mx-auto max-w-6xl">
          <div className="mb-6 text-sm font-bold text-muted-foreground">{t.tagline}</div>
          <section className="relative overflow-hidden rounded-3xl bg-primary px-6 py-8 text-primary-foreground sm:px-9 sm:py-10">
            <div className="relative z-10 max-w-2xl"><div className="mb-3 inline-flex items-center gap-2 rounded-full bg-card/15 px-3 py-1 text-xs font-extrabold tracking-wide"><Sparkles size={14} /> {t.heroLabel}</div><h1 className="text-balance text-3xl font-black leading-tight sm:text-4xl">{t.hero}</h1><p className="mt-3 max-w-lg text-base leading-relaxed text-primary-foreground/90 sm:text-lg">{t.heroText}</p><a href="#services" className="mt-6 inline-flex items-center gap-2 rounded-xl bg-accent px-5 py-3 font-extrabold text-accent-foreground">{t.explore} <ArrowRight size={18} /></a></div>
            <div aria-hidden="true" className="absolute -right-10 -top-10 hidden h-64 w-64 rounded-full border-[35px] border-card/10 sm:block" /><div aria-hidden="true" className="absolute bottom-0 right-20 hidden h-28 w-28 rounded-t-full bg-accent/90 sm:block" /><div aria-hidden="true" className="absolute -bottom-10 right-0 hidden h-40 w-40 rounded-full bg-destructive/90 sm:block" />
          </section>
          <div className="mt-8 flex flex-col gap-6 xl:flex-row">
            <section id="communicate" className="min-w-0 flex-1 rounded-3xl border border-border bg-card p-5 shadow-sm sm:p-6">
              <div className="flex items-start gap-3"><span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-muted text-primary"><MessageCircle size={22} /></span><div><h2 className="text-xl font-black">{t.express}</h2><p className="mt-1 text-sm leading-relaxed text-muted-foreground">{t.expressText}</p></div></div>
              <div className="mt-5 grid grid-cols-2 gap-2 sm:grid-cols-3">{t.phrases.map((text, index) => { const Icon = phraseIcons[index]; return <button key={index} type="button" onClick={() => setMessage(text)} className="flex min-h-24 flex-col items-center justify-center gap-2 rounded-2xl border border-border bg-background px-3 py-3 text-center text-sm font-extrabold leading-snug transition hover:border-primary hover:bg-muted"><Icon size={23} className="text-primary" aria-hidden="true" />{text}</button> })}</div>
              <label htmlFor="message" className="mt-5 block text-sm font-extrabold">{t.message}</label><textarea id="message" value={message} onChange={e => setMessage(e.target.value)} maxLength={500} rows={2} placeholder={t.placeholder} className="mt-2 w-full resize-y rounded-xl border border-border bg-card p-3 text-base leading-relaxed text-foreground placeholder:text-muted-foreground" />
              <div className="mt-3 flex flex-wrap items-center justify-between gap-3"><p className="text-xs font-bold text-muted-foreground">{t.show}</p><div className="flex gap-2"><button type="button" onClick={() => setMessage('')} disabled={!message} className="rounded-xl border border-border px-4 py-2 text-sm font-extrabold disabled:opacity-40">{t.clear}</button><button type="button" onClick={speak} disabled={!message.trim()} className="inline-flex items-center gap-2 rounded-xl bg-primary px-4 py-2 text-sm font-extrabold text-primary-foreground disabled:opacity-40"><Volume2 size={17} /> {t.speak}</button></div></div>
            </section>
            <section className="flex flex-col rounded-3xl border border-border bg-card p-5 shadow-sm sm:p-6 xl:w-[36%]"><div className="flex items-start gap-3"><span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-muted text-primary"><BookOpen size={22} /></span><div><h2 className="text-xl font-black">{t.understand}</h2><p className="mt-1 text-sm leading-relaxed text-muted-foreground">{t.trusted}</p></div></div><div className="mt-6 rounded-2xl bg-background p-5"><div className="flex items-center gap-2 font-extrabold"><ShieldCheck size={20} className="text-primary" /> {t.original}</div><p className="mt-3 text-sm leading-relaxed text-muted-foreground">{t.originalText}</p></div><div className="mt-4 rounded-2xl border border-border p-4"><p className="text-sm font-extrabold">{t.staff}</p><p className="mt-1 text-sm leading-relaxed text-muted-foreground">{t.staffText}</p></div><a href="#services" className="mt-auto inline-flex items-center gap-2 pt-5 text-sm font-extrabold text-primary">{t.browse} <ArrowRight size={17} /></a></section>
          </div>
          <section id="services" className="mt-10 scroll-mt-6"><div className="flex flex-wrap items-end justify-between gap-4"><div><p className="text-xs font-black uppercase tracking-[.16em] text-primary">{t.start}</p><h2 className="mt-2 text-2xl font-black sm:text-3xl">{t.findService}</h2><p className="mt-1 text-sm leading-relaxed text-muted-foreground">{t.serviceText}</p></div><div className="flex rounded-xl border border-border bg-card p-1" aria-label={t.filter}>{(['All', 'National', 'Local'] as const).map(item => <button key={item} type="button" aria-pressed={filter === item} onClick={() => setFilter(item)} className={`rounded-lg px-3 py-2 text-sm font-extrabold ${filter === item ? 'bg-primary text-primary-foreground' : 'text-muted-foreground'}`}>{item === 'All' ? t.all : level(item)}</button>)}</div></div>
            <div className="relative mt-5"><Search size={19} className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-muted-foreground" /><label htmlFor="search" className="sr-only">{t.search}</label><input id="search" value={query} onChange={e => setQuery(e.target.value)} placeholder={t.searchPlaceholder} className="w-full rounded-2xl border border-border bg-card py-4 pl-12 pr-4 text-sm font-bold" /></div>
            <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">{filtered.map(service => <button key={service.slug} type="button" onClick={() => setSelectedSlug(service.slug)} className="group flex min-h-40 flex-col items-start rounded-2xl border border-border bg-card p-5 text-left transition hover:border-primary hover:shadow-sm"><div className="flex w-full items-center justify-between"><span className="flex h-10 w-10 items-center justify-center rounded-xl bg-muted text-primary">{service.level === 'National' ? <Landmark size={20} /> : <Building2 size={20} />}</span><span className="rounded-full bg-background px-3 py-1 text-xs font-extrabold text-muted-foreground">{level(service.level)}</span></div><span className="mt-4 font-black">{service.title}</span><span className="mt-1 text-sm text-muted-foreground">{service.office}</span><span className="mt-3 inline-flex items-center gap-1 text-sm font-extrabold text-primary">{t.view} <ChevronRight size={16} /></span></button>)}</div>{filtered.length === 0 && <p className="rounded-2xl bg-card p-6 text-center text-muted-foreground">{t.noResults}</p>}
          </section>
          <footer id="about" className="mt-10 flex flex-wrap items-start justify-between gap-4 border-t border-border pt-6 text-sm leading-relaxed text-muted-foreground"><p className="max-w-2xl"><strong className="text-foreground">{t.footerLead}</strong> {t.footer}</p><a href="#home" className="inline-flex items-center gap-1 font-extrabold text-primary">{t.top} <ArrowDown size={16} className="rotate-180" /></a></footer>
        </div>
      </main>
      {selected && <div className="fixed inset-0 z-20 flex items-center justify-center bg-foreground/50 p-4" onClick={() => setSelectedSlug(null)}><div role="dialog" aria-modal="true" aria-labelledby="service-title" className="max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-3xl bg-card p-6 shadow-xl" onClick={e => e.stopPropagation()} onKeyDown={e => { if (e.key === 'Escape') setSelectedSlug(null); if (e.key === 'Tab') { const items = Array.from(e.currentTarget.querySelectorAll<HTMLElement>('button, a[href]')); const first = items[0]; const last = items[items.length - 1]; if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last?.focus() } else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first?.focus() } } }}><div className="flex items-start justify-between gap-4"><span className="rounded-full bg-muted px-3 py-1 text-xs font-extrabold text-primary">{level(selected.level)} {t.service}</span><button type="button" autoFocus aria-label={t.close} onClick={() => setSelectedSlug(null)} className="rounded-lg p-2 hover:bg-muted"><X size={20} /></button></div><h2 id="service-title" className="mt-4 text-2xl font-black">{selected.title}</h2><p className="mt-1 font-bold text-muted-foreground">{selected.office}</p>{language === 'fil' && !selected.filipino && <p className="mt-3 text-sm font-bold">{t.fallback}</p>}<p className="mt-5 leading-relaxed">{selected.description}</p><ServiceGuideDetails service={selected} language={language} /><div className="mt-5 rounded-2xl bg-background p-4"><p className="flex items-center gap-2 font-extrabold"><Check size={18} className="text-primary" /> {t.before}</p><p className="mt-2 text-sm leading-relaxed text-muted-foreground">{selected.level === 'Local' ? t.beforeLocal : t.beforeText}</p></div>{selected.source ? <a href={selected.source} target="_blank" rel="noopener noreferrer" className="mt-5 inline-flex items-center gap-2 rounded-xl bg-primary px-5 py-3 font-extrabold text-primary-foreground">{selected.action} <ArrowRight size={17} /></a> : <p className="mt-5 font-extrabold text-primary">{selected.action}</p>}{!selected.sources?.length && <p className="mt-4 text-xs leading-relaxed text-muted-foreground">{t.unverified}</p>}</div></div>}
    </div>
  </div>
}
