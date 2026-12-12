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
      <div className="tone-green flex flex-col items-start gap-3 @xs:flex-row @xs:gap-4 @2xl:items-center">
        <span className="flex h-12 w-12 shrink-0 items-center justify-center k-line rounded-2xl bg-tone text-tone-on @2xl:h-16 @2xl:w-16"><NotebookPen size={26} aria-hidden="true" /></span>
        <div className="min-w-0">
          <h1 className="text-2xl font-black @2xl:text-3xl @3xl:text-4xl">{t.importantNotes}</h1>
          <p className="mt-1 text-muted-foreground @2xl:text-lg">{t.notesPageIntro}</p>
        </div>
      </div>
      <StaffNotes />
      <SavedNotes services={services} />
    </div>
  )
}
