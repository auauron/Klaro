'use client'

import { useCallback, useSyncExternalStore } from 'react'

/**
 * My KlaroPH data, kept only in this browser (localStorage). Nothing here is
 * sent anywhere, and it never holds ID numbers, photos or other identity
 * details: only which documents someone says they have, which guides they
 * saved or opened, and which of their own preparation steps they ticked.
 */
export const documentStatuses = ['have', 'need', 'na'] as const
export type DocumentStatus = (typeof documentStatuses)[number]
export type MyKlaroData = {
  documents: Record<string, DocumentStatus>
  saved: string[]
  /** Guides opened, most recent first. */
  recent: string[]
  /** Per guide, the preparation steps ticked (by number). */
  progress: Record<string, number[]>
  /** Notes the person chose to keep, newest first (at most MAX_NOTES). */
  notes: SavedNote[]
}

export type SavedNote = {
  id: string
  title: string
  text: string
  /** The guide the note was written on, if any. */
  service?: string
  /** When it was saved (ISO date and time). */
  created: string
}

/** How many notes My KlaroPH keeps. */
export const MAX_NOTES = 5

/** How many preparation steps each guide's progress tracker has. */
export const PROGRESS_STEPS = 4
const MAX_RECENT = 4

const KEY = 'klaro-my'
const empty: MyKlaroData = { documents: {}, saved: [], recent: [], progress: {}, notes: [] }
const listeners = new Set<() => void>()
let cache: MyKlaroData | null = null

/** Reads and checks the stored data; anything damaged or unexpected is ignored. */
function read(): MyKlaroData {
  if (cache) return cache
  let raw: unknown = null
  try { raw = JSON.parse(localStorage.getItem(KEY) ?? 'null') } catch {}
  const value = (raw && typeof raw === 'object' ? raw : {}) as Partial<MyKlaroData>
  const documents: Record<string, DocumentStatus> = {}
  if (value.documents && typeof value.documents === 'object') {
    for (const [id, status] of Object.entries(value.documents)) {
      if (documentStatuses.includes(status as DocumentStatus)) documents[id] = status as DocumentStatus
    }
  }
  const slugs = (list: unknown) => Array.isArray(list) ? list.filter((slug): slug is string => typeof slug === 'string') : []
  const saved = slugs(value.saved)
  const recent = slugs(value.recent).slice(0, MAX_RECENT)
  const progress: Record<string, number[]> = {}
  if (value.progress && typeof value.progress === 'object') {
    for (const [slug, steps] of Object.entries(value.progress)) {
      if (Array.isArray(steps)) progress[slug] = steps.filter(step => Number.isInteger(step) && step >= 0 && step < PROGRESS_STEPS)
    }
  }
  const notes: SavedNote[] = Array.isArray(value.notes)
    ? value.notes.filter((note): note is SavedNote => Boolean(note) && typeof note.id === 'string' && typeof note.title === 'string' && typeof note.text === 'string' && typeof note.created === 'string' && !Number.isNaN(Date.parse(note.created))).slice(0, MAX_NOTES)
    : []
  cache = { documents, saved, recent, progress, notes }
  return cache
}

function write(next: MyKlaroData) {
  cache = next
  try { localStorage.setItem(KEY, JSON.stringify(next)) } catch {}
  listeners.forEach(listener => listener())
}

function subscribe(listener: () => void) {
  listeners.add(listener)
  // Another tab changed the data.
  const onStorage = (event: StorageEvent) => { if (event.key === KEY || event.key === null) { cache = null; listener() } }
  window.addEventListener('storage', onStorage)
  return () => { listeners.delete(listener); window.removeEventListener('storage', onStorage) }
}

/** My KlaroPH data plus the actions that change it. The server always sees empty data. */
export function useMyKlaro() {
  const data = useSyncExternalStore(subscribe, read, () => empty)

  const setDocument = useCallback((id: string, status: DocumentStatus | null) => {
    const current = read()
    const documents = { ...current.documents }
    if (status) documents[id] = status
    else delete documents[id]
    write({ ...current, documents })
  }, [])

  const toggleSaved = useCallback((slug: string) => {
    const current = read()
    const saved = current.saved.includes(slug) ? current.saved.filter(item => item !== slug) : [...current.saved, slug]
    write({ ...current, saved })
  }, [])

  /** Remembers that a guide was opened, for "Continue where you left off". */
  const markViewed = useCallback((slug: string) => {
    const current = read()
    if (current.recent[0] === slug) return
    write({ ...current, recent: [slug, ...current.recent.filter(item => item !== slug)].slice(0, MAX_RECENT) })
  }, [])

  const toggleStep = useCallback((slug: string, step: number) => {
    const current = read()
    const done = current.progress[slug] ?? []
    const next = done.includes(step) ? done.filter(item => item !== step) : [...done, step].sort((a, b) => a - b)
    write({ ...current, progress: { ...current.progress, [slug]: next } })
  }, [])

  /** Keeps a note. Returns false when MAX_NOTES are already saved. */
  const addNote = useCallback((note: { title: string; text: string; service?: string }) => {
    const current = read()
    if (current.notes.length >= MAX_NOTES) return false
    const saved: SavedNote = { id: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`, title: note.title.trim(), text: note.text.trim(), service: note.service, created: new Date().toISOString() }
    write({ ...current, notes: [saved, ...current.notes] })
    return true
  }, [])

  const deleteNote = useCallback((id: string) => {
    const current = read()
    write({ ...current, notes: current.notes.filter(note => note.id !== id) })
  }, [])

  /** Clears My KlaroPH and the ticks on every guide's "What to prepare" list. */
  const clearAll = useCallback(() => {
    try {
      Object.keys(localStorage).filter(key => key.startsWith('klaro-checklist-') || key.startsWith('klaro-notes-')).forEach(key => localStorage.removeItem(key))
      localStorage.removeItem(KEY)
    } catch {}
    write({ documents: {}, saved: [], recent: [], progress: {}, notes: [] })
  }, [])

  return { ...data, setDocument, toggleSaved, markViewed, toggleStep, addNote, deleteNote, clearAll }
}
