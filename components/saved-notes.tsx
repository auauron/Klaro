'use client'

import { useMemo, useState } from 'react'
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

/**
 * The notes the person chose to keep (up to MAX_NOTES), with title, date and
 * guide. They can be narrowed to one guide and put newest or oldest first.
 */
export function SavedNotes({ services }: { services: Service[] }) {
  const { language } = useKlaroSettings()
  const t = copy[language]
  const { notes, deleteNote } = useMyKlaro()
  const [filter, setFilter] = useState('all')
  const [order, setOrder] = useState<'newest' | 'oldest'>('newest')
  const [showing, setShowing] = useState<SavedNote | null>(null)

  const titleOf = (slug: string) => {
    const service = services.find(item => item.slug === slug)
    return service ? (language === 'fil' && service.filipino?.title) || service.title : slug
  }
  // Filter choices: only the guides that have notes, plus General for notes not tied to a guide.
  const groups = useMemo(() => {
    const slugs = [...new Set(notes.map(note => note.service ?? 'general'))]
    return slugs.map(slug => ({ slug, label: slug === 'general' ? t.generalNotes : titleOf(slug) }))
  }, [notes, language]) // eslint-disable-line react-hooks/exhaustive-deps
  const shown = notes
    .filter(note => filter === 'all' || (note.service ?? 'general') === filter)
    .sort((a, b) => (order === 'newest' ? -1 : 1) * (Date.parse(a.created) - Date.parse(b.created)))
  const chip = (selected: boolean) => `inline-flex min-h-11 items-center rounded-full border-2 px-4 font-extrabold ${selected ? 'border-tone bg-tone text-tone-on' : 'border-border bg-card hover:border-tone'}`

  return (
    <section aria-labelledby="notes-saved-title" className="tone-green rounded-3xl border border-border bg-card p-4 shadow-sm @2xl:p-6">
      <h2 id="notes-saved-title" className="flex flex-col items-start gap-2 text-xl font-black @2xl:flex-row @2xl:items-center @2xl:gap-3 @2xl:text-2xl">
        <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-tone text-tone-on"><NotebookPen size={22} aria-hidden="true" /></span>
        {t.savedNotes}
      </h2>
      <p className="mt-2 font-black text-tone">{t.notesCount(notes.length, MAX_NOTES)}</p>

      {notes.length > 0 && (
        <div className="mt-4 flex flex-col gap-3 @2xl:flex-row @2xl:flex-wrap @2xl:items-end @2xl:justify-between">
          <div>
            <p id="notes-filter" className="text-sm font-black uppercase tracking-[.12em] text-muted-foreground">{t.showNotesFor}</p>
            <div role="group" aria-labelledby="notes-filter" className="mt-2 flex flex-wrap gap-2">
              <button type="button" aria-pressed={filter === 'all'} onClick={() => setFilter('all')} className={chip(filter === 'all')}>{t.allNotes}</button>
              {groups.map(group => (
                <button key={group.slug} type="button" aria-pressed={filter === group.slug} onClick={() => setFilter(group.slug)} className={`${group.slug === 'general' ? '' : toneFor(group.slug)} ${chip(filter === group.slug)}`}>
                  {group.label}
                </button>
              ))}
            </div>
          </div>
          <label className="flex flex-col gap-1 font-extrabold">
            <span className="text-sm font-black uppercase tracking-[.12em] text-muted-foreground">{t.sortNotes}</span>
            <select value={order} onChange={event => setOrder(event.target.value as 'newest' | 'oldest')} className="min-h-11 rounded-xl border-2 border-border bg-card px-3 font-bold text-foreground">
              <option value="newest">{t.newestFirst}</option>
              <option value="oldest">{t.oldestFirst}</option>
            </select>
          </label>
        </div>
      )}

      {notes.length === 0 ? (
        <p className="mt-4 rounded-2xl border-2 border-dashed border-border p-5 text-lg">{t.notesEmpty}</p>
      ) : shown.length === 0 ? (
        <p className="mt-4 rounded-2xl border-2 border-dashed border-border p-5 text-lg">{t.noNotesHere}</p>
      ) : (
        <ul className="mt-4 grid grid-cols-1 gap-3 @3xl:grid-cols-2">
          {shown.map(note => (
            <li key={note.id}>
              <article aria-labelledby={`note-${note.id}`} className="flex h-full flex-col rounded-2xl border-2 border-border p-4">
                <h3 id={`note-${note.id}`} className="text-lg font-black">{note.title}</h3>
                <p className="mt-1 text-sm font-bold text-muted-foreground">
                  <time dateTime={note.created}>{t.createdOn(formatCreated(note.created, language))}</time>
                </p>
                {note.service && (
                  <Link href={`/services/${note.service}`} className={`${toneFor(note.service)} mt-2 inline-flex min-h-9 w-fit items-center rounded-full bg-tone-soft px-3 text-sm font-extrabold text-tone`}>
                    {titleOf(note.service)}
                  </Link>
                )}
                <p className="mt-3 flex-1 whitespace-pre-wrap text-lg leading-relaxed">{note.text}</p>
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
          ))}
        </ul>
      )}
      {showing && <ShowMessage message={showing.text} language={language} onClose={() => setShowing(null)} />}
    </section>
  )
}
