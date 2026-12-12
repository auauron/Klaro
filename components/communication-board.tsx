'use client'

import { useMemo, useState } from 'react'
import {
  Accessibility, CircleHelp, ClipboardList, Coins, Ear, FileText, HeartHandshake, MapPin,
  Maximize2, MessageCircle, MessageCircleQuestion, MessageSquareText, Repeat, Sparkles,
} from 'lucide-react'
import type { Service } from '@/lib/service-schema'
import { localize } from '@/lib/localize'
import { copy, type Language } from './klaro-copy'
import { useKlaroSpeech } from './speech-provider'
import { ReadAloud } from './read-aloud'
import { useKlaroSettings } from './settings-provider'
import { ShowMessage } from './show-message'
import { iconFor, toneFor } from './service-icons'

const phraseTones = ['tone-blue', 'tone-green', 'tone-orange', 'tone-purple', 'tone-pink', 'tone-teal']
const generalIcons = [FileText, CircleHelp, ClipboardList, HeartHandshake, MessageCircle, Accessibility, Ear, MessageSquareText, Coins, MapPin, MessageCircleQuestion, Repeat]

/**
 * Express your need: pick a topic (general, or one of the four services),
 * tap a phrase or type one, then show it full screen to staff or have it
 * read aloud. Service phrases come from each guide, in both languages, so the
 * other language can be shown underneath for the staff.
 */
export function CommunicationBoard({ services = [], asPage = false }: { services?: Service[]; asPage?: boolean }) {
  const Heading = asPage ? 'h1' : 'h2'
  const { language } = useKlaroSettings()
  const t = copy[language]
  const speech = useKlaroSpeech()
  const [topic, setTopic] = useState('general')
  const [message, setMessage] = useState('')
  const [shown, setShown] = useState<{ message: string; translation?: string } | null>(null)
  const other: Language = language === 'en' ? 'fil' : 'en'

  const withPhrases = useMemo(() => services.filter(service => service.phrases?.length), [services])
  // The phrases for the chosen topic, in the current language and the other one.
  const phraseSet = useMemo(() => {
    const service = withPhrases.find(item => item.slug === topic)
    if (!service) return { current: t.phrases, other: copy[other].phrases }
    return { current: localize(service, language).phrases ?? [], other: localize(service, other).phrases ?? [] }
  }, [withPhrases, topic, language, other, t.phrases])

  // A phrase from the lists can be shown in both languages; typed text is shown as typed.
  const phraseIndex = phraseSet.current.indexOf(message.trim())
  const otherText = phraseIndex >= 0 ? phraseSet.other[phraseIndex] : undefined
  const translation = otherText && otherText !== message.trim() ? otherText : undefined

  return (
    <section id="communicate" aria-labelledby="communicate-title" className="scroll-mt-6 k-card rounded-3xl bg-card p-4 @2xl:p-6">
      <div className="flex flex-col items-start gap-3 @2xs:flex-row">
        <span className="tone-pink k-line flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-tone text-tone-on @2xl:h-12 @2xl:w-12"><MessageCircle size={22} aria-hidden="true" /></span>
        <div className="min-w-0">
          <Heading id="communicate-title" className="break-words text-xl font-black @md:text-2xl @2xl:text-3xl">{t.express}</Heading>
          <p className="text-muted-foreground">{asPage ? t.expressPageIntro : t.expressText}</p>
        </div>
      </div>

      {withPhrases.length > 0 && (
        <div className="mt-4 @2xl:mt-5">
          <div className="flex flex-wrap items-baseline justify-between gap-x-3">
            <p id="phrase-topic" className="text-sm font-black uppercase tracking-[.14em] text-muted-foreground">{t.topic}</p>
            <p aria-hidden="true" className="text-sm font-bold text-muted-foreground @lg:hidden">{t.swipeTopics} →</p>
          </div>
          {/* One row you can swipe sideways on phones, so the five topics take one line, not five. The right edge fades to show there is more. */}
          <div role="group" aria-labelledby="phrase-topic" className="-mx-4 mt-0.5 flex snap-x scroll-px-4 gap-2 overflow-x-auto py-1.5 pl-4 pr-10 [mask-image:linear-gradient(to_right,#000_calc(100%-2.5rem),transparent)] [scrollbar-width:none] @lg:mx-0 @lg:mt-2 @lg:flex-wrap @lg:overflow-visible @lg:p-0 @lg:[mask-image:none] [&::-webkit-scrollbar]:hidden">
            {[{ slug: 'general', title: t.general }, ...withPhrases.map(service => ({ slug: service.slug, title: localize(service, language).title }))].map(item => {
              const selected = topic === item.slug
              const Icon = item.slug === 'general' ? Sparkles : iconFor(item.slug)
              const tone = item.slug === 'general' ? 'tone-pink' : toneFor(item.slug)
              return (
                <button
                  key={item.slug}
                  type="button"
                  aria-pressed={selected}
                  onClick={() => setTopic(item.slug)}
                  className={`${tone} inline-flex min-h-12 shrink-0 snap-start items-center gap-2 whitespace-nowrap rounded-full border-2 px-4 font-extrabold transition ${selected ? 'border-tone bg-tone text-tone-on' : 'border-border bg-card hover:border-tone'}`}
                >
                  <Icon size={18} aria-hidden="true" /> {item.title}
                </button>
              )
            })}
          </div>
        </div>
      )}

      {/* Phones: one list of rows (icon beside the words). Wider: a grid of tiles. */}
      <div className="mt-4 grid grid-cols-1 gap-2 @md:grid-cols-2 @lg:grid-cols-[repeat(auto-fill,minmax(10.5rem,1fr))]">
        {phraseSet.current.map((text, index) => {
          const Icon = topic === 'general' ? generalIcons[index] ?? MessageCircle : MessageCircle
          const tone = topic === 'general' ? phraseTones[index % phraseTones.length] : toneFor(topic)
          return (
            <button key={text} type="button" aria-pressed={message.trim() === text} onClick={() => setMessage(text)} className={`${tone} flex min-h-14 items-center gap-3 rounded-2xl border-2 border-border bg-background px-3 py-2 text-left font-extrabold leading-snug @lg:min-h-28 @lg:flex-col @lg:justify-center @lg:gap-2 @lg:px-3 @lg:py-3 @lg:text-center @lg:text-lg transition hover:border-[var(--ink-line)] aria-pressed:border-[var(--ink-line)] aria-pressed:bg-tone-soft aria-pressed:shadow-[3px_3px_0_var(--ink-shadow)]`}>
              <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-tone-soft text-tone @lg:h-11 @lg:w-11"><Icon size={20} aria-hidden="true" /></span>
              {text}
            </button>
          )
        })}
      </div>

      <label htmlFor="message" className="mt-5 block font-extrabold">{t.message}</label>
      <textarea id="message" value={message} onChange={e => setMessage(e.target.value)} maxLength={500} rows={3} placeholder={t.placeholder} className="mt-2 w-full resize-y field-sizing-content k-line min-h-28 rounded-xl bg-card p-3 text-lg leading-relaxed text-foreground placeholder:text-muted-foreground" />
      <div className="mt-3 flex flex-wrap items-center gap-2">
        <button type="button" onClick={() => setShown({ message: message.trim(), translation })} disabled={!message.trim()} className="tone-blue k-btn inline-flex min-h-12 items-center gap-2 rounded-xl bg-tone px-5 font-extrabold text-tone-on disabled:bg-muted disabled:text-muted-foreground disabled:shadow-none">
          <Maximize2 size={18} aria-hidden="true" /> {t.show}
        </button>
        {speech.supported && <ReadAloud text={message} />}
        {speech.supported && translation && <ReadAloud text={translation} lang={other} label={other === 'fil' ? t.readFilipino : t.readEnglish} className="tone-teal" />}
        <button type="button" onClick={() => setMessage('')} disabled={!message} className="min-h-12 rounded-xl border-2 border-border px-4 font-extrabold disabled:text-muted-foreground">{t.clear}</button>
      </div>
      {!speech.supported && <p className="mt-2 text-muted-foreground">{t.noSpeech}</p>}
      {speech.supported && !speech.hasVoiceFor('fil') && (language === 'fil' || translation) && <p className="mt-2 text-muted-foreground">{t.noVoice}</p>}

      {shown && <ShowMessage message={shown.message} translation={shown.translation} language={language} onClose={() => setShown(null)} />}
    </section>
  )
}
