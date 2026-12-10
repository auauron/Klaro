'use client'

import { useEffect, useMemo, useState } from 'react'
import Link from 'next/link'
import { ArrowLeft, Building2, Landmark } from 'lucide-react'
import type { Service } from '@/lib/service-schema'
import { localize } from '@/lib/localize'
import { copy } from './klaro-copy'
import { useKlaroSpeech } from './speech-provider'
import { ReadAloud } from './read-aloud'
import { useKlaroSettings } from './settings-provider'
import { guideSections, guideText, sectionsFor, ServiceGuideDetails, type GuideSection } from './service-details'
import { ServiceAction } from './service-action'
import { ShowMessage } from './show-message'
import { toneFor } from './service-icons'
import { ServiceArt } from './service-art'
import { VerificationSummary } from './verification'
import { SaveService } from './save-service'
import { ProgressTracker } from './progress-tracker'
import { StaffNotes } from './staff-notes'
import { useMyKlaro } from './my-klaro-store'

/**
 * One service guide as a full page, with the same structure for every
 * service: what it is and the main buttons, shortcuts to each part, then one
 * colored card per part.
 */
export function ServicePage({ service }: { service: Service }) {
  const { language } = useKlaroSettings()
  const t = copy[language]
  const localized = useMemo(() => localize(service, language), [service, language])
  // The same guide in the other language, so it can also be read aloud in that language.
  const other = language === 'en' ? 'fil' : 'en'
  const otherText = useMemo(() => service.filipino ? guideText(localize(service, other), other) : '', [service, other])
  const speech = useKlaroSpeech()
  // Remember this guide for "Continue where you left off" (on this device only).
  const { markViewed } = useMyKlaro()
  useEffect(() => { markViewed(service.slug) }, [service.slug, markViewed])
  const [shown, setShown] = useState<{ message: string; translation?: string } | null>(null)
  const hasTranslation = Boolean(service.filipino)
  const national = service.level === 'National'
  const sections = sectionsFor(localized)
  const sectionTitle: Record<GuideSection, string> = {
    simple: t.simple, prepare: t.prepare, steps: t.steps, applies: t.applies, fees: t.fees, ask: t.askStaff,
  }
  // The key number for each part, shown big on its shortcut tile.
  const amounts = localized.prices?.map(price => price.amount) ?? []
  const pesos = (amount: string) => Number(amount.replace(/\D/g, ''))
  const lowest = amounts.slice().sort((a, b) => pesos(a) - pesos(b))[0]
  const sectionFact: Partial<Record<GuideSection, string>> = {
    prepare: localized.requirements?.length ? t.itemsCount(localized.requirements.length) : undefined,
    steps: localized.steps?.length ? t.stepsCount(localized.steps.length) : undefined,
    fees: !lowest ? t.priceVaries : amounts.length > 1 ? t.priceFrom(lowest) : lowest,
    ask: localized.phrases?.length ? t.questionsCount(localized.phrases.length) : undefined,
  }

  // A question from this guide can be shown to staff in both languages.
  const askFromGuide = (phrase: string, index: number) => {
    const otherText = language === 'en' ? service.filipino?.phrases?.[index] : service.phrases?.[index]
    setShown({ message: phrase, translation: otherText })
  }

  return (
    <article className="mx-auto flex max-w-4xl flex-col gap-5">
      <Link href="/services" className="hidden min-h-12 w-fit max-w-full items-center gap-2 rounded-xl border-2 border-primary lg:inline-flex bg-card px-4 py-2 font-extrabold text-primary shadow-sm hover:bg-muted">
        <ArrowLeft size={20} aria-hidden="true" className="shrink-0" /> {t.backToServices}
      </Link>

      <header className={`${toneFor(service.slug)} rounded-3xl border border-border bg-card shadow-sm`}>
        <div className="flex flex-col gap-5 rounded-t-3xl bg-tone-soft p-4 @2xl:flex-row @2xl:flex-wrap @2xl:items-center @2xl:p-7">
          <span className="flex h-32 w-full max-w-xs items-center justify-center self-center rounded-2xl bg-white p-2 shadow-md @2xl:h-32 @2xl:w-44 @2xl:shrink-0 @2xl:self-auto">
            <ServiceArt slug={service.slug} sizes="180px" priority className="h-full w-full" />
          </span>
          <div className="min-w-0 @2xl:flex-1">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-card px-3 py-1 text-sm font-extrabold text-tone">
              {national ? <Landmark size={14} aria-hidden="true" /> : <Building2 size={14} aria-hidden="true" />}
              {national ? t.national : t.local} {t.service}
            </span>
            <h1 className="mt-2 text-2xl font-black @2xl:text-3xl @3xl:text-4xl">{localized.title}</h1>
            <p className="mt-1 text-lg font-bold text-muted-foreground">{localized.office}</p>
          </div>
          <div className="w-full @2xl:w-auto [&>button]:w-full @2xl:[&>button]:w-auto"><SaveService slug={service.slug} /></div>
        </div>

        <div className="flex flex-col gap-4 p-4 @2xl:p-7">
          {language === 'fil' && !hasTranslation && <p className="font-bold">{t.fallback}</p>}
          <VerificationSummary service={localized} language={language} />
          <p className="text-xl leading-relaxed">{localized.description}</p>
          <div className="flex flex-wrap gap-3">
            <ServiceAction service={localized} language={language} />
            <ReadAloud text={guideText(localized, language)} label={t.readGuide} />
            {otherText && <ReadAloud text={otherText} lang={other} label={other === 'fil' ? t.readFilipino : t.readEnglish} className="tone-teal" />}
          </div>
          {speech.supported && !speech.hasVoiceFor('fil') && (language === 'fil' || otherText) && <p className="text-sm text-muted-foreground">{t.noVoice}</p>}
        </div>
      </header>

      {sections.length > 1 && (
        <nav aria-label={t.onThisPage}>
          <h2 className="mb-2 text-sm font-black uppercase tracking-[.14em] text-muted-foreground">{t.onThisPage}</h2>
          <ul className="grid grid-cols-[repeat(auto-fill,minmax(min(100%,12rem),1fr))] gap-3">
            {sections.map(section => {
              const { tone, icon: Icon } = guideSections[section]
              return (
                <li key={section} className={tone}>
                  <a href={`#guide-${section}`} className="flex h-full min-h-16 items-center gap-3 rounded-2xl border-2 border-transparent bg-tone-soft p-3 transition hover:border-tone">
                    <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-tone text-tone-on"><Icon size={22} aria-hidden="true" /></span>
                    <span className="min-w-0">
                      <span className="block font-extrabold leading-snug">{sectionTitle[section]}</span>
                      {sectionFact[section] && <span className="block text-xl font-black leading-tight text-tone">{sectionFact[section]}</span>}
                    </span>
                  </a>
                </li>
              )
            })}
          </ul>
        </nav>
      )}

      <ProgressTracker slug={service.slug} sections={sections} language={language} />

      <StaffNotes service={{ slug: service.slug, title: localized.title }} />

      <ServiceGuideDetails service={localized} language={language} onAsk={askFromGuide} />
      {!service.sources?.length && <p className="text-sm leading-relaxed text-muted-foreground">{t.unverified}</p>}

      <div className={`${toneFor(service.slug)} flex flex-wrap items-center justify-between gap-4 rounded-3xl bg-tone-soft p-5 @2xl:p-6`}>
        <p className="text-lg font-black">{localized.title}</p>
        <ServiceAction service={localized} language={language} />
      </div>

      {shown && <ShowMessage message={shown.message} translation={shown.translation} language={language} onClose={() => setShown(null)} />}
    </article>
  )
}
