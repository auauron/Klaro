'use client'

import { useRef } from 'react'
import { ArrowRight, Phone, Square, Volume2, X } from 'lucide-react'
import type { Service } from '@/lib/service-schema'
import { copy, type Language } from './klaro-copy'
import { useDialog, useSpeech } from './hooks'
import { ChannelBadges } from './channel-badges'
import { guideText, ServiceGuideDetails } from './service-details'

export function ServiceDialog({ service, language, hasTranslation, onClose, onAsk }: {
  service: Service
  language: Language
  hasTranslation: boolean
  onClose: () => void
  onAsk: (phrase: string, index: number) => void
}) {
  const t = copy[language]
  const closeRef = useRef<HTMLButtonElement>(null)
  const onKeyDown = useDialog(onClose, closeRef)
  const speech = useSpeech(language)
  const level = service.level === 'National' ? t.national : t.local

  return (
    <div className="fixed inset-0 z-20 flex items-center justify-center bg-foreground/50 p-3 sm:p-4" onClick={onClose}>
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="service-title"
        onKeyDown={onKeyDown}
        onClick={e => e.stopPropagation()}
        className="max-h-[92vh] w-full max-w-2xl overflow-y-auto rounded-3xl bg-card p-5 shadow-xl sm:p-7"
      >
        <div className="flex items-start justify-between gap-4">
          <span className="rounded-full bg-muted px-3 py-1 text-sm font-extrabold text-primary">{level} {t.service}</span>
          <button ref={closeRef} type="button" aria-label={t.close} onClick={onClose} className="inline-flex min-h-12 min-w-12 items-center justify-center rounded-lg hover:bg-muted">
            <X size={24} aria-hidden="true" />
          </button>
        </div>
        <h2 id="service-title" className="mt-3 text-2xl font-black sm:text-3xl">{service.title}</h2>
        <p className="mt-1 font-bold text-muted-foreground">{service.office}</p>
        {language === 'fil' && !hasTranslation && <p className="mt-3 font-bold">{t.fallback}</p>}
        <ChannelBadges channels={service.channels} language={language} className="mt-4" />
        <p className="mt-4 text-lg leading-relaxed">{service.description}</p>

        {speech.supported && (
          <button
            type="button"
            onClick={() => speech.speaking ? speech.stop() : speech.speak(guideText(service, language))}
            className="mt-4 inline-flex min-h-12 items-center gap-2 rounded-xl border border-primary px-4 font-extrabold text-primary"
          >
            {speech.speaking ? <Square size={18} aria-hidden="true" /> : <Volume2 size={18} aria-hidden="true" />}
            {speech.speaking ? t.stop : t.readGuide}
          </button>
        )}
        {speech.supported && !speech.hasVoice && language === 'fil' && <p className="mt-2 text-sm text-muted-foreground">{t.noVoice}</p>}

        <ServiceGuideDetails service={service} language={language} onAsk={onAsk} />

        {service.source ? (
          <a href={service.source} target="_blank" rel="noopener noreferrer" className="mt-5 inline-flex min-h-12 items-center gap-2 rounded-xl bg-primary px-5 py-3 font-extrabold text-primary-foreground">
            {service.action} <ArrowRight size={18} aria-hidden="true" />
            <span className="sr-only"> ({t.newTab})</span>
          </a>
        ) : service.phone ? (
          <a href={`tel:${service.phone}`} className="mt-5 inline-flex min-h-12 items-center gap-2 rounded-xl bg-primary px-5 py-3 font-extrabold text-primary-foreground">
            <Phone size={18} aria-hidden="true" /> {service.action}
          </a>
        ) : (
          <p className="mt-5 font-extrabold text-primary">{service.action}</p>
        )}
        {!service.sources?.length && <p className="mt-4 text-sm leading-relaxed text-muted-foreground">{t.unverified}</p>}
      </div>
    </div>
  )
}
