'use client'

import { usePathname, useRouter } from 'next/navigation'
import { Accessibility, ArrowLeft } from 'lucide-react'
import { copy } from './klaro-copy'
import { useKlaroSettings } from './settings-provider'
import { Brand } from './sidebar'

/** The page name shown in the compact phone top bar. */
function usePageTitle() {
  const { language } = useKlaroSettings()
  const t = copy[language]
  const pathname = usePathname()
  if (pathname === '/services') return t.services
  if (pathname.startsWith('/services/national')) return t.nationalServices
  if (pathname.startsWith('/services/local')) return t.localServices
  if (pathname.startsWith('/services/')) return t.serviceGuide
  const titles: Record<string, string> = {
    '/express': t.express,
    '/notes': t.importantNotes,
    '/my-klaro': t.myKlaro,
    '/accessibility': t.accessibility,
  }
  return titles[pathname] ?? ''
}

/**
 * Top bar for phones and tablets. Home shows the KlaroPH logo; every other page
 * gets a compact 56px bar: icon-only Back on the left, the page name in the
 * middle, and the accessibility button on the right.
 */
export function MobileTopBar({ onOpenSettings, settingsOpen }: { onOpenSettings: () => void; settingsOpen: boolean }) {
  const { language } = useKlaroSettings()
  const t = copy[language]
  const router = useRouter()
  const pathname = usePathname()
  const title = usePageTitle()
  const home = pathname === '/'

  const goBack = () => {
    let cameFromKlaro = false
    try { cameFromKlaro = Boolean(document.referrer) && new URL(document.referrer).origin === window.location.origin } catch {}
    if (cameFromKlaro && window.history.length > 1) router.back()
    else router.push('/services')
  }

  const accessibility = (
    <button type="button" onClick={onOpenSettings} aria-haspopup="dialog" aria-expanded={settingsOpen} aria-label={t.openMenu} className="tone-pink inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-tone-soft text-tone">
      <Accessibility size={22} aria-hidden="true" />
    </button>
  )

  if (home) {
    return (
      <header className="sticky top-0 z-30 flex items-center gap-2 border-b border-border bg-card/95 px-3 py-2 backdrop-blur lg:hidden">
        <div className="min-w-0 flex-1"><Brand /></div>
        {accessibility}
      </header>
    )
  }

  return (
    <header className="sticky top-0 z-30 grid min-h-14 grid-cols-[2.5rem_1fr_2.5rem] items-center gap-2 border-b border-border bg-card/95 px-3 backdrop-blur lg:hidden">
      <button type="button" onClick={goBack} aria-label={t.goBack} className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-muted text-foreground">
        <ArrowLeft size={22} aria-hidden="true" />
      </button>
      <p className="text-center text-lg font-bold leading-tight [overflow-wrap:normal]" aria-hidden="true">{title}</p>
      {accessibility}
    </header>
  )
}
