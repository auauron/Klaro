'use client'

import { useRef } from 'react'
import { Square, Volume2, X } from 'lucide-react'
import { copy, type Language } from './klaro-copy'
import { useDialog, useSpeech } from './hooks'

/**
 * Full-screen, very large message for showing to staff at a counter.
 * When the message is one of Klaro's phrases, the other language is shown too.
 */
export function ShowMessage({ message, translation, language, onClose }: {
  message: string
  translation?: string
  language: Language
  onClose: () => void
}) {
  const t = copy[language]
  const other: Language = language === 'en' ? 'fil' : 'en'
  const closeRef = useRef<HTMLButtonElement>(null)
  const onKeyDown = useDialog(onClose, closeRef)
  const speech = useSpeech(language)

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={t.show}
      onKeyDown={onKeyDown}
      className="fixed inset-0 z-40 flex flex-col bg-card p-4 text-card-foreground sm:p-8"
    >
      <div className="flex justify-end gap-3">
        {speech.supported && (
          <button
            type="button"
            onClick={() => speech.speaking ? speech.stop() : speech.speak(message)}
            className="inline-flex min-h-12 items-center gap-2 rounded-xl border-2 border-primary px-4 font-extrabold text-primary"
          >
            {speech.speaking ? <Square size={20} aria-hidden="true" /> : <Volume2 size={20} aria-hidden="true" />}
            {speech.speaking ? t.stop : t.speak}
          </button>
        )}
        <button
          ref={closeRef}
          type="button"
          onClick={onClose}
          aria-label={t.closeShow}
          className="inline-flex min-h-12 min-w-12 items-center justify-center rounded-xl bg-primary text-primary-foreground"
        >
          <X size={28} aria-hidden="true" />
        </button>
      </div>
      <div className="flex flex-1 flex-col justify-center overflow-y-auto py-6">
        <p className="break-words text-[clamp(2.25rem,9vw,6rem)] font-black leading-tight">{message}</p>
        {translation && (
          <p lang={other} className="mt-8 border-t-2 border-border pt-6 text-[clamp(1.5rem,5vw,3rem)] font-bold leading-snug text-muted-foreground">
            <span className="block text-base font-extrabold uppercase tracking-wide">{copy[other].inOther}</span>
            {translation}
          </p>
        )}
      </div>
    </div>
  )
}
