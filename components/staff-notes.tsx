'use client'

import { useEffect, useState } from 'react'
import { Maximize2, NotebookPen, Trash2 } from 'lucide-react'
import { copy } from './klaro-copy'
import { useKlaroSettings } from './settings-provider'
import { ReadAloud } from './read-aloud'
import { ShowMessage } from './show-message'

/**
 * Notes from the counter: the person writes down what the staff says, or hands
 * the phone over so the staff can type for someone who is deaf or hard of
 * hearing. Saved as you type, on this device only (one note per guide, plus a
 * general one on the home page). Can be shown in large text or read aloud.
 */
export function StaffNotes({ id = 'general' }: { id?: string }) {
  const { language } = useKlaroSettings()
  const t = copy[language]
  const key = `klaro-notes-${id}`
  const [text, setText] = useState('')
  const [loaded, setLoaded] = useState(false)
  const [showing, setShowing] = useState(false)

  useEffect(() => {
    try { setText(localStorage.getItem(key) ?? '') } catch {}
    setLoaded(true)
  }, [key])

  useEffect(() => {
    if (!loaded) return
    try {
      if (text) localStorage.setItem(key, text)
      else localStorage.removeItem(key)
    } catch {}
  }, [text, key, loaded])

  const fieldId = `notes-${id}`
  return (
    <section aria-labelledby={`${fieldId}-title`} className="tone-teal rounded-3xl border border-border bg-card p-4 shadow-sm @2xl:p-6">
      <h2 id={`${fieldId}-title`} className="flex flex-col items-start gap-2 text-xl font-black @2xl:flex-row @2xl:items-center @2xl:gap-3">
        <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-tone text-tone-on"><NotebookPen size={22} aria-hidden="true" /></span>
        {t.notesTitle}
      </h2>
      <p id={`${fieldId}-help`} className="mt-2 text-muted-foreground">{t.notesIntro}</p>
      <label htmlFor={fieldId} className="sr-only">{t.notesTitle}</label>
      <textarea
        id={fieldId}
        value={text}
        onChange={event => setText(event.target.value)}
        aria-describedby={`${fieldId}-help ${fieldId}-saved`}
        placeholder={t.notesPlaceholder}
        maxLength={4000}
        className="mt-3 min-h-40 w-full resize-y rounded-2xl border-2 border-border bg-card p-4 text-xl leading-relaxed text-foreground [field-sizing:content] placeholder:text-muted-foreground focus:border-tone"
      />
      <p id={`${fieldId}-saved`} className="mt-1 text-sm font-bold text-muted-foreground">{t.notesSaved}</p>
      <div className="mt-3 flex flex-wrap gap-2">
        <button type="button" onClick={() => setShowing(true)} disabled={!text.trim()} className="tone-blue inline-flex min-h-12 items-center gap-2 rounded-xl bg-tone px-4 font-extrabold text-tone-on disabled:bg-muted disabled:text-muted-foreground">
          <Maximize2 size={18} aria-hidden="true" /> {t.showLarge}
        </button>
        <ReadAloud text={text} />
        <button type="button" onClick={() => setText('')} disabled={!text} className="inline-flex min-h-12 items-center gap-2 rounded-xl border-2 border-border px-4 font-extrabold disabled:text-muted-foreground">
          <Trash2 size={18} aria-hidden="true" /> {t.clearNotes}
        </button>
      </div>
      {showing && <ShowMessage message={text.trim()} language={language} onClose={() => setShowing(false)} />}
    </section>
  )
}
