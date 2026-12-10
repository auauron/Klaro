'use client'

import { useMemo, useState } from 'react'
import Link from 'next/link'
import { ArrowRight, BookmarkCheck, Check, CircleAlert, FileCheck2, History, Minus, NotebookPen, Trash2, X, type LucideIcon } from 'lucide-react'
import type { Service } from '@/lib/service-schema'
import { localize } from '@/lib/localize'
import { copy } from './klaro-copy'
import { useKlaroSettings } from './settings-provider'
import { MAX_NOTES, PROGRESS_STEPS, useMyKlaro, type DocumentStatus } from './my-klaro-store'
import { toneFor } from './service-icons'
import { ServiceArt } from './service-art'
import { FeatureCard } from './feature-card'

// Common documents people are asked for. Only names: no numbers, photos or uploads.
const documentIds = ['national-id', 'birth-certificate', 'philhealth-id', 'drivers-license', 'barangay-clearance', 'other-id']

const statusLook: Record<DocumentStatus, { tone: string; icon: LucideIcon }> = {
  have: { tone: 'tone-green', icon: Check },
  need: { tone: 'tone-orange', icon: CircleAlert },
  na: { tone: 'tone-teal', icon: Minus },
}

const heading = 'flex flex-col items-start gap-2 text-xl font-black @2xs:flex-row @2xs:items-center @2xs:gap-3 @2xl:text-2xl'
const headingIcon = 'flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-tone text-tone-on'

/** My KlaroPH: saved guides and a personal document checklist, kept on this device only. */
export function MyKlaro({ services }: { services: Service[] }) {
  const { language } = useKlaroSettings()
  const t = copy[language]
  const { documents, saved, recent, progress, notes, setDocument, toggleSaved, clearAll } = useMyKlaro()
  const [confirming, setConfirming] = useState(false)
  const [message, setMessage] = useState('')

  const savedServices = useMemo(
    () => saved.map(slug => services.find(service => service.slug === slug)).filter((service): service is Service => Boolean(service)).map(service => localize(service, language)),
    [saved, services, language],
  )
  const recentServices = useMemo(
    () => recent.map(slug => services.find(service => service.slug === slug)).filter((service): service is Service => Boolean(service)).map(service => localize(service, language)),
    [recent, services, language],
  )
  const progressText = (slug: string) => t.progressCount(progress[slug]?.length ?? 0, PROGRESS_STEPS)
  const statusNames: Record<DocumentStatus, string> = { have: t.haveIt, need: t.needIt, na: t.notApplicable }
  const have = documentIds.filter(id => documents[id] === 'have').length
  const need = documentIds.filter(id => documents[id] === 'need').length

  return (
    <div className="flex flex-col gap-8">
      <div className="tone-pink flex flex-col items-start gap-3 @xs:flex-row @xs:gap-4 @2xl:items-center">
        <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-tone text-tone-on shadow-md @2xl:h-16 @2xl:w-16"><BookmarkCheck size={32} aria-hidden="true" /></span>
        <div className="min-w-0">
          <h1 className="text-2xl font-black @2xl:text-3xl @3xl:text-4xl">{t.myKlaro}</h1>
          <p className="mt-1 text-lg text-muted-foreground">{t.myKlaroIntro}</p>
        </div>
      </div>

      <section aria-labelledby="saved-title" className="tone-blue rounded-3xl border border-border bg-card p-4 shadow-sm @2xl:p-6">
        <h2 id="saved-title" className={heading}><span className={headingIcon}><BookmarkCheck size={22} aria-hidden="true" /></span> {t.savedServices}</h2>
        {savedServices.length ? (
          <ul className="mt-4 grid grid-cols-1 gap-3 @3xl:grid-cols-2">
            {savedServices.map(service => (
              <li key={service.slug} className={`${toneFor(service.slug)} flex flex-wrap items-center gap-4 rounded-2xl bg-tone-soft p-4`}>
                <span className="hidden h-16 w-20 shrink-0 items-center justify-center rounded-xl bg-white p-1.5 @2xl:flex"><ServiceArt slug={service.slug} sizes="80px" className="h-full w-full" /></span>
                <span className="min-w-0 flex-1">
                  <span className="block text-lg font-black leading-snug">{service.title}</span>
                  <span className="block text-muted-foreground">{service.office}</span>
                  <span className="block text-sm font-black text-tone">{progressText(service.slug)}</span>
                </span>
                <span className="flex w-full flex-wrap gap-2">
                  <Link href={`/services/${service.slug}`} className="inline-flex min-h-12 flex-1 items-center justify-center gap-2 rounded-xl bg-tone px-4 font-extrabold text-tone-on">
                    {t.openGuide} <ArrowRight size={18} aria-hidden="true" />
                  </Link>
                  <button type="button" onClick={() => toggleSaved(service.slug)} aria-label={t.removeNamed(service.title)} className="inline-flex min-h-12 items-center justify-center gap-2 rounded-xl border-2 border-border bg-card px-4 font-extrabold hover:border-tone">
                    <X size={18} aria-hidden="true" /> {t.remove}
                  </button>
                </span>
              </li>
            ))}
          </ul>
        ) : (
          <div className="mt-4 rounded-2xl border-2 border-dashed border-border p-5">
            <p className="text-lg">{t.savedEmpty}</p>
            <Link href="/services" className="mt-3 inline-flex min-h-12 items-center gap-2 rounded-xl bg-primary px-5 font-extrabold text-primary-foreground">
              {t.explore} <ArrowRight size={18} aria-hidden="true" />
            </Link>
          </div>
        )}
      </section>

      {recentServices.length > 0 && (
        <section aria-labelledby="recent-title" className="tone-purple rounded-3xl border border-border bg-card p-4 shadow-sm @2xl:p-6">
          <h2 id="recent-title" className={heading}><span className={headingIcon}><History size={22} aria-hidden="true" /></span> {t.recentlyViewed}</h2>
          <ul className="mt-4 grid grid-cols-1 gap-2 @2xl:grid-cols-2">
            {recentServices.map(service => (
              <li key={service.slug} className={toneFor(service.slug)}>
                <Link href={`/services/${service.slug}`} className="flex min-h-16 items-center gap-3 rounded-2xl border-2 border-transparent bg-tone-soft p-3 transition hover:border-tone">
                  <span className="hidden h-12 w-14 shrink-0 items-center justify-center rounded-lg bg-white p-1 @2xl:flex"><ServiceArt slug={service.slug} sizes="56px" className="h-full w-full" /></span>
                  <span className="min-w-0 flex-1">
                    <span className="block font-black leading-snug">{service.title}</span>
                    <span className="block text-sm font-bold text-tone">{progressText(service.slug)}</span>
                  </span>
                  <ArrowRight size={20} aria-hidden="true" className="shrink-0 text-tone" />
                </Link>
              </li>
            ))}
          </ul>
        </section>
      )}

      <FeatureCard href="/notes" icon={NotebookPen} tone="tone-green" title={t.importantNotes} extra={t.notesCount(notes.length, MAX_NOTES)} text={t.notesPageIntro} action={t.openNotes} />

      <section aria-labelledby="documents-title" className="tone-green rounded-3xl border border-border bg-card p-4 shadow-sm @2xl:p-6">
        <h2 id="documents-title" className={heading}><span className={headingIcon}><FileCheck2 size={22} aria-hidden="true" /></span> {t.myDocuments}</h2>
        <p className="mt-2 text-muted-foreground">{t.myDocumentsNote}</p>
        <p aria-live="polite" className="mt-3 text-lg font-black text-tone">{t.documentCounts(have, need)}</p>
        <ul className="mt-4 flex flex-col gap-3">
          {documentIds.map(id => {
            const current = documents[id]
            return (
              <li key={id} className="flex flex-col gap-3 rounded-2xl border-2 border-border p-4 @4xl:flex-row @4xl:items-center">
                <span id={`doc-${id}`} className="flex-1 text-lg font-extrabold">{t.documentNames[id]}</span>
                <div role="group" aria-labelledby={`doc-${id}`} className="grid grid-cols-1 gap-2 @2xl:grid-cols-3 @4xl:w-[26rem]">
                  {(['have', 'need', 'na'] as DocumentStatus[]).map(status => {
                    const { tone, icon: Icon } = statusLook[status]
                    const selected = current === status
                    return (
                      <button
                        key={status}
                        type="button"
                        aria-pressed={selected}
                        onClick={() => setDocument(id, selected ? null : status)}
                        className={`${tone} flex min-h-12 min-w-0 items-center justify-center gap-1.5 rounded-xl border-2 px-2 py-1 text-center font-extrabold leading-tight transition ${selected ? 'border-tone bg-tone text-tone-on' : 'border-border bg-card text-foreground hover:border-tone'}`}
                      >
                        <Icon size={18} aria-hidden="true" className="shrink-0" />
                        <span className="[hyphens:none] [overflow-wrap:normal]">{statusNames[status]}</span>
                      </button>
                    )
                  })}
                </div>
              </li>
            )
          })}
        </ul>
      </section>

      <section aria-labelledby="clear-title" className="rounded-3xl border border-border bg-card p-5 @2xl:p-6">
        <h2 id="clear-title" className="sr-only">{t.clearData}</h2>
        {!confirming ? (
          <button type="button" onClick={() => { setConfirming(true); setMessage('') }} className="tone-pink inline-flex min-h-12 items-center gap-2 rounded-xl border-2 border-tone px-5 font-extrabold text-tone">
            <Trash2 size={18} aria-hidden="true" /> {t.clearData}
          </button>
        ) : (
          <div role="alertdialog" aria-labelledby="clear-question" className="flex flex-col gap-3">
            <p id="clear-question" className="text-lg font-bold">{t.clearConfirm}</p>
            <div className="flex flex-wrap gap-2">
              <button type="button" autoFocus onClick={() => { clearAll(); setConfirming(false); setMessage(t.cleared) }} className="tone-pink inline-flex min-h-12 items-center gap-2 rounded-xl bg-tone px-5 font-extrabold text-tone-on">
                <Trash2 size={18} aria-hidden="true" /> {t.clearYes}
              </button>
              <button type="button" onClick={() => setConfirming(false)} className="inline-flex min-h-12 items-center rounded-xl border-2 border-border px-5 font-extrabold">{t.cancel}</button>
            </div>
          </div>
        )}
        <p role="status" className="mt-3 font-bold empty:hidden">{message}</p>
      </section>
    </div>
  )
}
