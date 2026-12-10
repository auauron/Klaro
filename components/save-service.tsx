'use client'

import { Bookmark, BookmarkCheck } from 'lucide-react'
import { copy } from './klaro-copy'
import { useKlaroSettings } from './settings-provider'
import { useMyKlaro } from './my-klaro-store'

/** Saves a guide to My KlaroPH (on this device), or removes it. */
export function SaveService({ slug }: { slug: string }) {
  const { language } = useKlaroSettings()
  const t = copy[language]
  const { saved, toggleSaved } = useMyKlaro()
  const isSaved = saved.includes(slug)
  return (
    <button
      type="button"
      aria-pressed={isSaved}
      onClick={() => toggleSaved(slug)}
      className={`inline-flex min-h-12 shrink-0 items-center gap-2 rounded-xl border-2 px-4 font-extrabold transition ${isSaved ? 'border-tone bg-tone text-tone-on' : 'border-tone bg-card text-tone hover:bg-tone-soft'}`}
    >
      {isSaved ? <BookmarkCheck size={20} aria-hidden="true" /> : <Bookmark size={20} aria-hidden="true" />}
      {isSaved ? t.saved : t.save}
    </button>
  )
}
