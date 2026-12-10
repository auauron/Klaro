'use client'

import Link from 'next/link'
import { ArrowRight, BookmarkCheck, Home, LayoutGrid, SearchX } from 'lucide-react'
import { copy } from './klaro-copy'
import { useKlaroSettings } from './settings-provider'

/** A friendly "page not found" with clear ways back, in the chosen language. */
export function NotFoundMessage() {
  const { language } = useKlaroSettings()
  const t = copy[language]
  const links = [
    { href: '/', label: t.home, icon: Home, tone: 'tone-blue' },
    { href: '/services', label: t.services, icon: LayoutGrid, tone: 'tone-teal' },
    { href: '/my-klaro', label: t.myKlaro, icon: BookmarkCheck, tone: 'tone-pink' },
  ]
  return (
    <div className="mx-auto max-w-2xl">
      <div className="tone-orange flex flex-col items-start gap-4 @xs:flex-row @xs:items-center">
        <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-tone text-tone-on shadow-md @2xl:h-16 @2xl:w-16"><SearchX size={32} aria-hidden="true" /></span>
        <h1 className="text-2xl font-black @2xl:text-3xl @3xl:text-4xl">{t.notFoundTitle}</h1>
      </div>
      <p className="mt-4 text-lg leading-relaxed">{t.notFoundText}</p>
      <ul className="mt-6 grid grid-cols-[repeat(auto-fill,minmax(min(100%,14rem),1fr))] gap-3">
        {links.map(({ href, label, icon: Icon, tone }) => (
          <li key={href} className={tone}>
            <Link href={href} className="flex min-h-16 items-center gap-3 rounded-2xl border-2 border-transparent bg-tone-soft p-4 font-extrabold transition hover:border-tone">
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-tone text-tone-on"><Icon size={20} aria-hidden="true" /></span>
              <span className="flex-1">{label}</span>
              <ArrowRight size={18} aria-hidden="true" className="shrink-0 text-tone" />
            </Link>
          </li>
        ))}
      </ul>
    </div>
  )
}
