'use client'

import { Pause, Play, Square, Volume2 } from 'lucide-react'
import { copy } from './klaro-copy'
import { useKlaroSettings } from './settings-provider'
import { useKlaroSpeech } from './speech-provider'

/**
 * Play, pause, resume and stop controls for a piece of text. Used by guides,
 * the phrase board and the full-screen message, so reading works the same way
 * everywhere.
 */
export function ReadAloud({ text, label, className = '' }: { text: string; label?: string; className?: string }) {
  const { language } = useKlaroSettings()
  const speech = useKlaroSpeech()
  const t = copy[language]
  if (!speech.supported) return null

  const base = 'inline-flex min-h-12 items-center gap-2 rounded-xl border border-primary px-4 font-extrabold text-primary disabled:border-border disabled:text-muted-foreground'

  if (!speech.speaking) {
    return (
      <button type="button" onClick={() => speech.play(text)} disabled={!text.trim()} className={`${base} ${className}`}>
        <Volume2 size={18} aria-hidden="true" /> {label ?? t.speak}
      </button>
    )
  }

  return (
    <div className={`flex flex-wrap items-center gap-2 ${className}`}>
      <button type="button" onClick={speech.paused ? speech.resume : speech.pause} className={base}>
        {speech.paused ? <Play size={18} aria-hidden="true" /> : <Pause size={18} aria-hidden="true" />}
        {speech.paused ? t.resume : t.pause}
      </button>
      <button type="button" onClick={speech.stop} className={base}>
        <Square size={18} aria-hidden="true" /> {t.stop}
      </button>
    </div>
  )
}
