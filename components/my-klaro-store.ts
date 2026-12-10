'use client'

import { useCallback, useSyncExternalStore } from 'react'

/**
 * My Klaro data, kept only in this browser (localStorage). Nothing here is
 * sent anywhere, and it never holds ID numbers, photos or other identity
 * details: only which documents someone says they have, and which guides
 * they saved.
 */
export const documentStatuses = ['have', 'need', 'na'] as const
export type DocumentStatus = (typeof documentStatuses)[number]
export type MyKlaroData = {
  documents: Record<string, DocumentStatus>
  saved: string[]
}

const KEY = 'klaro-my'
const empty: MyKlaroData = { documents: {}, saved: [] }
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
  const saved = Array.isArray(value.saved) ? value.saved.filter((slug): slug is string => typeof slug === 'string') : []
  cache = { documents, saved }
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

/** My Klaro data plus the actions that change it. The server always sees empty data. */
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

  /** Clears My Klaro and the ticks on every guide's "What to prepare" list. */
  const clearAll = useCallback(() => {
    try {
      Object.keys(localStorage).filter(key => key.startsWith('klaro-checklist-')).forEach(key => localStorage.removeItem(key))
      localStorage.removeItem(KEY)
    } catch {}
    write({ documents: {}, saved: [] })
  }, [])

  return { ...data, setDocument, toggleSaved, clearAll }
}
