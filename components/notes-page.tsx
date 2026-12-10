'use client'

import { NotebookPen } from 'lucide-react'
import type { Service } from '@/lib/service-schema'
import { copy } from './klaro-copy'
import { useKlaroSettings } from './settings-provider'
import { StaffNotes } from './staff-notes'
import { SavedNotes } from './saved-notes'

/** Important notes: write a new note, and see and organize the saved ones. */
export function NotesPage({ services }: { services: Service[] }) {
  const { language } = useKlaroSettings()
  const t = copy[language]
  return (
    <div className="flex flex-col gap-6">
      <div className="tone-green flex flex-col items-start gap-3 @2xl:flex-row @2xl:items-center @2xl:gap-4">
        <span className="flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl bg-tone text-tone-on shadow-md"><NotebookPen size={32} aria-hidden="true" /></span>
        <div className="min-w-0">
          <h1 className="text-2xl font-black @2xl:text-3xl @3xl:text-4xl">{t.importantNotes}</h1>
          <p className="mt-1 text-lg text-muted-foreground">{t.notesPageIntro}</p>
        </div>
      </div>
      <StaffNotes />
      <SavedNotes services={services} />
    </div>
  )
}
