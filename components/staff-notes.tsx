'use client'

import { useState } from 'react'
import Link from 'next/link'
import { ArrowRight, Check, Maximize2, NotebookPen, Save, Trash2 } from 'lucide-react'
import { copy } from './klaro-copy'
import { useKlaroSettings } from './settings-provider'
import { MAX_NOTES, useMyKlaro } from './my-klaro-store'
import { ReadAloud } from './read-aloud'
import { ShowMessage } from './show-message'

/**
 * Notes from the counter: the person writes down what the staff says, or hands
 * the phone over so the staff can type for someone who is deaf or hard of
 * hearing. The box is a draft; Save to My KlaroPH keeps it there with a title
 * and the date (up to MAX_NOTES notes), on this device only.
 */
export function StaffNotes({ service }: { service?: { slug: string; title: string } }) {
  const { language } = useKlaroSettings()
  const t = copy[language]
  const { notes, addNote } = useMyKlaro()
  const [title, setTitle] = useState('')
  const [text, setText] = useState('')
  const [status, setStatus] = useState<'idle' | 'saved' | 'full'>('idle')
  const [showing, setShowing] = useState(false)
  const full = notes.length >= MAX_NOTES

  const save = () => {
    const ok = addNote({ title: title.trim() || service?.title || t.untitledNote, text, service: service?.slug })
    setStatus(ok ? 'saved' : 'full')
    if (ok) { setTitle(''); setText('') }
  }
  const edit = (change: () => void) => { change(); setStatus('idle') }

  const id = `notes-${service?.slug ?? 'general'}`
  return (
    <section aria-labelledby={`${id}-title`} className="tone-teal rounded-3xl border border-border bg-card p-4 shadow-sm @2xl:p-6">
      <h2 id={`${id}-title`} className="flex flex-col items-start gap-2 text-xl font-black @2xl:flex-row @2xl:items-center @2xl:gap-3">
        <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-tone text-tone-on"><NotebookPen size={22} aria-hidden="true" /></span>
        {t.notesTitle}
      </h2>
      <p id={`${id}-help`} className="mt-2 text-muted-foreground">{t.notesIntro}</p>

      <label htmlFor={`${id}-name`} className="mt-4 block font-extrabold">{t.noteTitleLabel}</label>
      <input
        id={`${id}-name`}
        value={title}
        onChange={event => edit(() => setTitle(event.target.value))}
        maxLength={80}
        placeholder={service?.title ?? t.noteTitlePlaceholder}
        className="mt-1 min-h-12 w-full rounded-xl border-2 border-border bg-card px-3 text-lg font-bold text-foreground placeholder:font-normal placeholder:text-muted-foreground focus:border-tone"
      />

      <label htmlFor={id} className="mt-3 block font-extrabold">{t.notesTitle}</label>
      <textarea
        id={id}
        value={text}
        onChange={event => edit(() => setText(event.target.value))}
        aria-describedby={`${id}-help ${id}-status`}
        placeholder={t.notesPlaceholder}
        maxLength={4000}
        className="mt-1 min-h-40 w-full resize-y rounded-2xl border-2 border-border bg-card p-4 text-xl leading-relaxed text-foreground [field-sizing:content] placeholder:text-muted-foreground focus:border-tone"
      />

      <div className="mt-3 flex flex-wrap gap-2">
        <button type="button" onClick={save} disabled={!text.trim()} className="tone-green inline-flex min-h-12 items-center gap-2 rounded-xl bg-tone px-4 font-extrabold text-tone-on disabled:bg-muted disabled:text-muted-foreground">
          <Save size={18} aria-hidden="true" /> {t.saveToMyKlaro}
        </button>
        <button type="button" onClick={() => setShowing(true)} disabled={!text.trim()} className="tone-blue inline-flex min-h-12 items-center gap-2 rounded-xl bg-tone px-4 font-extrabold text-tone-on disabled:bg-muted disabled:text-muted-foreground">
          <Maximize2 size={18} aria-hidden="true" /> {t.showLarge}
        </button>
        <ReadAloud text={text} />
        <button type="button" onClick={() => edit(() => { setTitle(''); setText('') })} disabled={!text && !title} className="inline-flex min-h-12 items-center gap-2 rounded-xl border-2 border-border px-4 font-extrabold disabled:text-muted-foreground">
          <Trash2 size={18} aria-hidden="true" /> {t.clearDraft}
        </button>
      </div>

      <div id={`${id}-status`} aria-live="polite" className="mt-3 empty:hidden">
        {status === 'saved' && (
          <p className="flex flex-wrap items-center gap-x-3 gap-y-1 font-bold text-tone">
            <span className="inline-flex items-center gap-1.5"><Check size={18} aria-hidden="true" /> {t.noteSavedTo}</span>
            <Link href="/my-klaro" className="inline-flex min-h-11 items-center gap-1 text-primary underline underline-offset-4">{t.openMyKlaro} <ArrowRight size={16} aria-hidden="true" /></Link>
          </p>
        )}
        {(status === 'full' || (full && status !== 'saved')) && (
          <p className="flex flex-wrap items-center gap-x-3 gap-y-1 font-bold">
            <span>{t.notesFull(MAX_NOTES)}</span>
            <Link href="/my-klaro" className="inline-flex min-h-11 items-center gap-1 text-primary underline underline-offset-4">{t.openMyKlaro} <ArrowRight size={16} aria-hidden="true" /></Link>
          </p>
        )}
      </div>
      {showing && <ShowMessage message={text.trim()} language={language} onClose={() => setShowing(false)} />}
    </section>
  )
}
