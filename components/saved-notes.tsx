'use client'

import { useState } from 'react'
import Link from 'next/link'
import { Maximize2, NotebookPen, Trash2 } from 'lucide-react'
import type { Service } from '@/lib/service-schema'
import { copy, type Language } from './klaro-copy'
import { useKlaroSettings } from './settings-provider'
import { MAX_NOTES, useMyKlaro, type SavedNote } from './my-klaro-store'
import { toneFor } from './service-icons'
import { ReadAloud } from './read-aloud'
import { ShowMessage } from './show-message'

function formatCreated(iso: string, language: Language) {
  return new Intl.DateTimeFormat(language === 'fil' ? 'fil-PH' : 'en-PH', { dateStyle: 'long', timeStyle: 'short' }).format(new Date(iso))
}

/** My KlaroPH: the notes the person chose to keep, newest first, with title, date and guide. */
export function SavedNotes({ services }: { services: Service[] }) {
  const { language } = useKlaroSettings()
  const t = copy[language]
  const { notes, deleteNote } = useMyKlaro()
  const [showing, setShowing] = useState<SavedNote | null>(null)

  return (
    <section aria-labelledby="notes-saved-title" className="tone-teal rounded-3xl border border-border bg-card p-4 shadow-sm @2xl:p-6">
      <h2 id="notes-saved-title" className="flex flex-col items-start gap-2 text-xl font-black @2xl:flex-row @2xl:items-center @2xl:gap-3 @2xl:text-2xl">
        <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-tone text-tone-on"><NotebookPen size={22} aria-hidden="true" /></span>
        {t.savedNotes}
      </h2>
      <p className="mt-2 font-black text-tone">{t.notesCount(notes.length, MAX_NOTES)}</p>

      {notes.length === 0 ? (
        <p className="mt-4 rounded-2xl border-2 border-dashed border-border p-5 text-lg">{t.notesEmpty}</p>
      ) : (
        <ul className="mt-4 flex flex-col gap-3">
          {notes.map(note => {
            const service = services.find(item => item.slug === note.service)
            const serviceTitle = service ? (language === 'fil' && service.filipino?.title) || service.title : undefined
            return (
              <li key={note.id}>
                <article aria-labelledby={`note-${note.id}`} className="rounded-2xl border-2 border-border p-4">
                  <h3 id={`note-${note.id}`} className="text-lg font-black">{note.title}</h3>
                  <p className="mt-1 text-sm font-bold text-muted-foreground">
                    <time dateTime={note.created}>{t.createdOn(formatCreated(note.created, language))}</time>
                  </p>
                  {service && (
                    <Link href={`/services/${service.slug}`} className={`${toneFor(service.slug)} mt-2 inline-flex min-h-9 items-center rounded-full bg-tone-soft px-3 text-sm font-extrabold text-tone`}>
                      {serviceTitle}
                    </Link>
                  )}
                  <p className="mt-3 whitespace-pre-wrap text-lg leading-relaxed">{note.text}</p>
                  <div className="mt-3 flex flex-wrap gap-2">
                    <button type="button" onClick={() => setShowing(note)} className="tone-blue inline-flex min-h-12 items-center gap-2 rounded-xl bg-tone px-4 font-extrabold text-tone-on">
                      <Maximize2 size={18} aria-hidden="true" /> {t.showLarge}
                    </button>
                    <ReadAloud text={`${note.title}. ${note.text}`} />
                    <button type="button" onClick={() => deleteNote(note.id)} aria-label={t.deleteNamed(note.title)} className="inline-flex min-h-12 items-center gap-2 rounded-xl border-2 border-border px-4 font-extrabold hover:border-tone">
                      <Trash2 size={18} aria-hidden="true" /> {t.deleteNote}
                    </button>
                  </div>
                </article>
              </li>
            )
          })}
        </ul>
      )}
      {showing && <ShowMessage message={showing.text} language={language} onClose={() => setShowing(null)} />}
    </section>
  )
}
