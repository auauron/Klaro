'use client'

import { useMemo, useState } from 'react'
import Link from 'next/link'
import { ArrowLeft, Square, Volume2 } from 'lucide-react'
import type { Service } from '@/lib/service-schema'
import { localize } from '@/lib/localize'
import { copy } from './klaro-copy'
import { useSpeech } from './hooks'
import { useKlaroSettings } from './settings-provider'
import { ChannelBadges } from './channel-badges'
import { guideText, ServiceGuideDetails } from './service-details'
import { ServiceAction } from './service-action'
import { ShowMessage } from './show-message'

/** One service guide as a full page, with the same structure for every service. */
export function ServicePage({ service }: { service: Service }) {
  const { language } = useKlaroSettings()
  const t = copy[language]
  const localized = useMemo(() => localize(service, language), [service, language])
  const speech = useSpeech(language)
  const [shown, setShown] = useState<{ message: string; translation?: string } | null>(null)
  const hasTranslation = Boolean(service.filipino)
  const level = service.level === 'National' ? t.national : t.local

  // A question from this guide can be shown to staff in both languages.
  const askFromGuide = (phrase: string, index: number) => {
    const otherText = language === 'en' ? service.filipino?.phrases?.[index] : service.phrases?.[index]
    setShown({ message: phrase, translation: otherText })
  }

  return (
    <article className="mx-auto max-w-3xl">
      <Link href="/services" className="inline-flex min-h-11 items-center gap-2 font-extrabold text-primary">
        <ArrowLeft size={18} aria-hidden="true" /> {t.backToServices}
      </Link>

      <header className="mt-3 rounded-3xl border border-border bg-card p-5 sm:p-7">
        <span className="rounded-full bg-muted px-3 py-1 text-sm font-extrabold text-primary">{level} {t.service}</span>
        <h1 className="mt-3 text-2xl font-black sm:text-3xl">{localized.title}</h1>
        <p className="mt-1 font-bold text-muted-foreground">{localized.office}</p>
        {language === 'fil' && !hasTranslation && <p className="mt-3 font-bold">{t.fallback}</p>}
        <ChannelBadges channels={service.channels} language={language} className="mt-4" />
        <p className="mt-4 text-lg leading-relaxed">{localized.description}</p>

        {speech.supported && (
          <button
            type="button"
            onClick={() => speech.speaking ? speech.stop() : speech.speak(guideText(localized, language))}
            className="mt-4 inline-flex min-h-12 items-center gap-2 rounded-xl border border-primary px-4 font-extrabold text-primary"
          >
            {speech.speaking ? <Square size={18} aria-hidden="true" /> : <Volume2 size={18} aria-hidden="true" />}
            {speech.speaking ? t.stop : t.readGuide}
          </button>
        )}
        {speech.supported && !speech.hasVoice && language === 'fil' && <p className="mt-2 text-sm text-muted-foreground">{t.noVoice}</p>}

        <ServiceAction service={localized} language={language} className="mt-5" />
      </header>

      <div className="mt-5 rounded-3xl border border-border bg-card p-5 sm:p-7">
        <ServiceGuideDetails service={localized} language={language} onAsk={askFromGuide} />
        {!service.sources?.length && <p className="mt-4 text-sm leading-relaxed text-muted-foreground">{t.unverified}</p>}
        <ServiceAction service={localized} language={language} className="mt-5" />
      </div>

      {shown && <ShowMessage message={shown.message} translation={shown.translation} language={language} onClose={() => setShown(null)} />}
    </article>
  )
}
