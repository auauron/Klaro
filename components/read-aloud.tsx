'use client'

import { useEffect, useRef, useState } from 'react'
import { Pause, Play, Square, Volume2 } from 'lucide-react'
import { copy, type Language } from './klaro-copy'
import { useKlaroSettings } from './settings-provider'
import { useKlaroSpeech } from './speech-provider'

// Each control has its own color as well as its own icon and words:
// green to start, orange to pause, red to stop.
const base = 'inline-flex min-h-12 items-center justify-center gap-2 rounded-xl bg-tone px-5 font-extrabold text-tone-on shadow-sm transition hover:brightness-110 disabled:bg-muted disabled:text-muted-foreground disabled:shadow-none'

/**
 * Play, pause, resume and stop controls for a piece of text. Used by guides,
 * the phrase board and the full-screen message, so reading works the same way
 * everywhere. Pass `lang` to read text in a language other than the app's,
 * such as the Filipino translation of a phrase. When a page has more than one
 * of these, only the one that started the reading shows Pause and Stop.
 */
export function ReadAloud({ text, label, lang, className = '' }: { text: string; label?: string; lang?: Language; className?: string }) {
  const { language } = useKlaroSettings()
  const speech = useKlaroSpeech()
  const t = copy[language]
  const [mine, setMine] = useState(false)
  useEffect(() => { if (!speech.speaking) setMine(false) }, [speech.speaking])

  // The buttons swap (Read aloud <-> Pause and Stop). When the focused one
  // disappears, keep keyboard focus here on the new first button, so focus is
  // never lost (and Escape and Tab keep working inside dialogs).
  const focusedInside = useRef(false)
  const first = useRef<HTMLButtonElement>(null)
  const focusProps = { onFocus: () => { focusedInside.current = true }, onBlur: () => { focusedInside.current = false } }
  useEffect(() => {
    if (focusedInside.current && first.current && document.activeElement !== first.current && (document.activeElement === document.body || !document.activeElement)) first.current.focus()
  }, [speech.speaking, mine])

  if (!speech.supported) return null

  if (!speech.speaking || !mine) {
    return (
      <button
        ref={first}
        {...focusProps}
        type="button"
        onClick={() => { speech.play(text, lang); setMine(true) }}
        disabled={!text.trim()}
        className={`tone-green ${base} ${className}`}
      >
        <Volume2 size={20} aria-hidden="true" /> {label ?? t.speak}
      </button>
    )
  }

  return (
    <div {...focusProps} className={`flex flex-wrap items-center gap-2 ${className}`}>
      <button ref={first} type="button" onClick={speech.paused ? speech.resume : speech.pause} className={`${speech.paused ? 'tone-green' : 'tone-orange'} ${base}`}>
        {speech.paused ? <Play size={20} aria-hidden="true" /> : <Pause size={20} aria-hidden="true" />}
        {speech.paused ? t.resume : t.pause}
      </button>
      <button type="button" onClick={speech.stop} className={`tone-pink ${base}`}>
        <Square size={18} aria-hidden="true" /> {t.stop}
      </button>
    </div>
  )
}
