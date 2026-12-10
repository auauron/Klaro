'use client'

import { useEffect, useRef } from 'react'
import { X } from 'lucide-react'
import { copy, type Language } from './klaro-copy'
import { useDialog } from './hooks'
import { useKlaroSpeech } from './speech-provider'
import { ReadAloud } from './read-aloud'
import { Portal } from './portal'

/**
 * Full-screen, very large message for showing to staff at a counter.
 * When the message is one of KlaroPH's phrases, the other language is shown too.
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
  const speech = useKlaroSpeech()
  useEffect(() => () => speech.stop(), [speech.stop])

  return (
    <Portal>
      <div
        role="dialog"
        aria-modal="true"
        aria-label={t.show}
        onKeyDown={onKeyDown}
        className="fixed inset-0 z-40 flex flex-col bg-card p-4 text-card-foreground sm:p-8"
      >
        <div className="flex flex-wrap justify-end gap-3">
          <ReadAloud text={message} />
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
            <div className="mt-8 border-t-2 border-border pt-6">
              <p lang={other} className="text-[clamp(1.5rem,5vw,3rem)] font-bold leading-snug text-muted-foreground">
                <span className="block text-base font-extrabold uppercase tracking-wide">{copy[other].inOther}</span>
                {translation}
              </p>
              <ReadAloud text={translation} lang={other} label={other === 'fil' ? t.readFilipino : t.readEnglish} className="mt-4" />
            </div>
          )}
        </div>
      </div>
    </Portal>
  )
}
