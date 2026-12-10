'use client'

import { useState } from 'react'
import {
  Accessibility, CircleHelp, ClipboardList, Coins, Ear, FileText, HeartHandshake, MapPin,
  Maximize2, MessageCircle, MessageSquareText, Square, Volume2,
} from 'lucide-react'
import { copy, type Language } from './klaro-copy'
import { useSpeech } from './hooks'
import { useKlaroSettings } from './settings-provider'
import { ShowMessage } from './show-message'

const phraseIcons = [FileText, CircleHelp, ClipboardList, HeartHandshake, MessageCircle, Accessibility, Ear, MessageSquareText, Coins, MapPin]

/**
 * Alternative communication help: choose a phrase or type a message, then show
 * it full screen to staff at a counter. Kept from the original Klaro.
 */
export function CommunicationBoard() {
  const { language } = useKlaroSettings()
  const t = copy[language]
  const speech = useSpeech(language)
  const [message, setMessage] = useState('')
  const [shown, setShown] = useState<{ message: string; translation?: string } | null>(null)

  // A phrase from Klaro's own list can be shown in both languages.
  const other: Language = language === 'en' ? 'fil' : 'en'
  const phraseIndex = t.phrases.indexOf(message.trim())
  const translation = phraseIndex >= 0 ? copy[other].phrases[phraseIndex] : undefined

  return (
    <section id="communicate" aria-labelledby="communicate-title" className="scroll-mt-6 rounded-3xl border border-border bg-card p-5 shadow-sm sm:p-6">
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

      {shown && <ShowMessage message={shown.message} translation={shown.translation} language={language} onClose={() => setShown(null)} />}
    </section>
  )
}
