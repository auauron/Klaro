'use client'

import { useEffect, useMemo, useState } from 'react'
import Link from 'next/link'
import { ArrowLeft, Building2, Info, Landmark } from 'lucide-react'
import type { Service } from '@/lib/service-schema'
import { localize } from '@/lib/localize'
import { copy } from './klaro-copy'
import { useKlaroSpeech } from './speech-provider'
import { ReadAloud } from './read-aloud'
import { useKlaroSettings } from './settings-provider'
import { useChecklist } from './hooks'
import { ServiceAction } from './service-action'
import { ShowMessage } from './show-message'
import { toneFor } from './service-icons'
import { ServiceArt } from './service-art'
import { ChannelTags } from './channel-tags'
import { VerificationSummary } from './verification'
import { SaveService } from './save-service'
import { StaffNotes } from './staff-notes'
import { useMyKlaro } from './my-klaro-store'
import {
  countReady, ExpressCard, FeesCard, guideReadText, ImportantInfo, OptionPicker, RequirementsCard,
  resolveGuide, StepsCard, StickyChecklist,
} from './guide-sections'

/**
 * One service guide, kept short: overview, which application, requirements
 * (a checklist), steps, fees, phrases for the counter, then the detailed
 * rules and official sources folded away at the end.
 */
export function ServicePage({ service }: { service: Service }) {
  const { language } = useKlaroSettings()
  const t = copy[language]
  const localized = useMemo(() => localize(service, language), [service, language])
  const guide = useMemo(() => resolveGuide(service, localized, language), [service, localized, language])
  const speech = useKlaroSpeech()
  const national = service.level === 'National'

  // Remember this guide for "Continue where you left off" (on this device only).
  const { markViewed } = useMyKlaro()
  useEffect(() => { markViewed(service.slug) }, [service.slug, markViewed])

  // Which application, remembered on this device.
  const optionKey = `klaro-option-${service.slug}`
  const [optionId, setOptionId] = useState<string | undefined>(guide.options?.[0]?.id)
  useEffect(() => {
    try {
      const saved = localStorage.getItem(optionKey)
      if (saved && guide.options?.some(option => option.id === saved)) setOptionId(saved)
      else setOptionId(guide.options?.[0]?.id)
    } catch {}
  }, [optionKey, guide.options])
  const chooseOption = (id: string) => { setOptionId(id); try { localStorage.setItem(optionKey, id) } catch {} }
  const option = guide.options?.find(item => item.id === optionId)

  const requirements = option?.requirements ?? guide.requirements
  const steps = option?.steps ?? guide.steps
  // An option shows its own fee; without options, every listed fee is shown.
  const englishLabel = (amount: string) => service.prices?.find(price => price.amount === amount)?.label
  const prices = (localized.prices ?? []).filter(price => !option?.price || englishLabel(price.amount)?.startsWith(option.price))
  const { ticked, toggle } = useChecklist(option ? `${service.slug}--${option.id}` : service.slug)
  const { done, total } = countReady(requirements, ticked)

  // The sources link near the top opens the folded section at the end.
  const [infoOpen, setInfoOpen] = useState(false)
  useEffect(() => {
    const onClick = (event: MouseEvent) => {
      const link = (event.target as HTMLElement).closest('a[href="#guide-sources"]')
      if (!link) return
      event.preventDefault()
      setInfoOpen(true)
      requestAnimationFrame(() => document.getElementById('guide-info')?.scrollIntoView({ behavior: 'smooth', block: 'start' }))
    }
    document.addEventListener('click', onClick)
    return () => document.removeEventListener('click', onClick)
  }, [])

  const [shown, setShown] = useState<{ message: string; translation?: string } | null>(null)
  const askFromGuide = (phrase: string, index: number) => {
    const otherText = language === 'en' ? service.filipino?.phrases?.[index] : service.phrases?.[index]
    setShown({ message: phrase, translation: otherText })
  }

  const readText = guideReadText(localized, language, option, requirements, steps, prices.map(price => `${price.label} ${price.amount}`).join(', ') || undefined)

  return (
    <article className="mx-auto flex max-w-4xl flex-col gap-5">
      <Link href="/services" className="hidden min-h-12 w-fit max-w-full items-center gap-2 rounded-xl border-2 border-primary bg-card px-4 py-2 font-extrabold text-primary shadow-sm hover:bg-muted lg:inline-flex">
        <ArrowLeft size={20} aria-hidden="true" className="shrink-0" /> {t.backToServices}
      </Link>

      {/* 1. Overview */}
      <header className={`${toneFor(service.slug)} rounded-3xl border border-border bg-card shadow-sm`}>
        <div className="flex items-center gap-4 rounded-t-3xl bg-tone-soft p-4 @2xl:p-6">
          <span className="flex h-20 w-20 shrink-0 items-center justify-center rounded-2xl bg-white p-1.5 shadow-sm @2xl:h-24 @2xl:w-28">
            <ServiceArt slug={service.slug} sizes="112px" priority className="h-full w-full" />
          </span>
          <div className="min-w-0 flex-1">
            <span className="flex flex-wrap items-center gap-1.5">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-card px-2.5 py-0.5 text-xs font-extrabold text-tone">
                {national ? <Landmark size={12} aria-hidden="true" /> : <Building2 size={12} aria-hidden="true" />}
                {national ? t.national : t.local}
              </span>
              <ChannelTags service={service} language={language} />
            </span>
            <h1 className="mt-1 text-2xl font-black leading-tight @2xl:text-3xl">{localized.title}</h1>
            <p className="font-bold text-muted-foreground">{localized.office}</p>
          </div>
        </div>
        <div className="flex flex-col gap-3 p-4 @2xl:p-6">
          <VerificationSummary service={localized} language={language} />
          <p className="text-lg leading-relaxed">{localized.description}</p>
          {language === 'fil' && !service.filipino && <p className="text-sm font-bold">{t.fallback}</p>}
          <div className="flex flex-wrap gap-2">
            <ServiceAction service={localized} language={language} />
            <ReadAloud text={readText} label={t.readGuide} />
            <SaveService slug={service.slug} />
          </div>
          {speech.supported && !speech.hasVoiceFor('fil') && language === 'fil' && <p className="text-sm text-muted-foreground">{t.noVoice}</p>}
        </div>
      </header>

      {localized.notice && (
        <p role="note" className="flex gap-3 rounded-2xl border-2 border-accent bg-accent/20 p-4 font-bold leading-relaxed">
          <Info size={22} aria-hidden="true" className="mt-0.5 shrink-0" /> {localized.notice}
        </p>
      )}

      {/* 2. Choose your application */}
      {guide.options && optionId && <OptionPicker options={guide.options} selected={optionId} onSelect={chooseOption} language={language} />}

      {/* 3. Requirements */}
      {requirements.length > 0
        ? <RequirementsCard service={localized} items={requirements} ticked={ticked} onToggle={toggle} language={language} />
        : !localized.notice && <p className="rounded-2xl border-2 border-dashed border-border p-4 font-bold">{t.noRequirementsYet}</p>}

      {/* 4. Steps */}
      {steps.length > 0 && <StepsCard service={localized} steps={steps} language={language} />}

      {/* 5. Fees */}
      {(prices.length > 0 || localized.fees) && <FeesCard service={localized} prices={prices} language={language} />}

      {/* 6. Express your need, and notes from the counter */}
      <ExpressCard phrases={localized.phrases ?? []} onAsk={askFromGuide} onAskTyped={text => setShown({ message: text })} language={language} />
      <StaffNotes service={{ slug: service.slug, title: localized.title }} />

      {/* 7. Important information and official sources */}
      <ImportantInfo service={localized} language={language} open={infoOpen} onToggle={setInfoOpen} />

      <StickyChecklist done={done} total={total} language={language} />
      {shown && <ShowMessage message={shown.message} translation={shown.translation} language={language} onClose={() => setShown(null)} />}
    </article>
  )
}
