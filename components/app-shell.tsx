'use client'

import { useRef, type ReactNode } from 'react'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { Accessibility, ArrowUp, Building2, Home, Landmark } from 'lucide-react'
import { copy } from './klaro-copy'
import { useKlaroSettings } from './settings-provider'
import { AccessibilityToolbar } from './accessibility-toolbar'
import { AccessibilityMenu } from './accessibility-menu'
import { SelectToSpeech } from './select-to-speech'
import { ContrastFilters } from './contrast-filters'
import { ScreenMagnifier } from './screen-magnifier'

/**
 * The frame around every page: header with the main navigation, quick display
 * options, the page itself, and the footer. The magnifier can enlarge any page
 * because the content wrapper lives here.
 */
export function AppShell({ children }: { children: ReactNode }) {
  const settings = useKlaroSettings()
  const { language, magnifier, setMagnifier } = settings
  const t = copy[language]
  const pathname = usePathname()
  const magnifierSource = useRef<HTMLDivElement>(null)

  const isServicePage = pathname.startsWith('/services/') && !pathname.startsWith('/services/national') && !pathname.startsWith('/services/local')
  const links = [
    { href: '/', icon: Home, label: t.home, active: pathname === '/' },
    { href: '/services', icon: Landmark, label: t.services, active: pathname === '/services' || isServicePage },
    { href: '/services/national', icon: Landmark, label: t.national, active: pathname.startsWith('/services/national') },
    { href: '/services/local', icon: Building2, label: t.local, active: pathname.startsWith('/services/local') },
    { href: '/accessibility', icon: Accessibility, label: t.accessibility, active: pathname === '/accessibility' },
  ]

  return (
    <div className="min-h-screen bg-background text-foreground">
      <ContrastFilters />
      <a href="#main-content" className="sr-only z-50 rounded-xl bg-accent px-5 py-3 font-extrabold text-accent-foreground focus:not-sr-only focus:fixed focus:left-4 focus:top-4">{t.skip}</a>

      <div data-page-content>
        <header className="border-b border-border bg-card">
          <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-x-6 gap-y-2 px-4 py-3 sm:px-6">
            <Link href="/" className="flex items-center gap-2">
              <img src="/klaro-logo-96.webp" alt="" width={48} height={48} className="h-12 w-12 rounded-full" />
              <span>
                <span className="block text-2xl font-black tracking-tight text-primary">klaro<span className="text-destructive">.</span></span>
                <span className="block text-[.65rem] font-extrabold uppercase tracking-[.1em] text-muted-foreground">{t.brand}</span>
              </span>
            </Link>
            <nav aria-label={t.mainNav} className="w-full lg:w-auto">
              <ul className="flex flex-wrap gap-1 lg:gap-2">
                {links.map(({ href, icon: Icon, label, active }) => (
                  <li key={href}>
                    <Link
                      href={href}
                      aria-current={active ? 'page' : undefined}
                      className={`flex min-h-12 shrink-0 items-center gap-2 rounded-xl px-3 py-2 font-bold lg:px-4 ${active ? 'bg-primary text-primary-foreground' : 'text-muted-foreground hover:bg-muted hover:text-primary'}`}
                    >
                      <Icon size={18} aria-hidden="true" className="shrink-0" /> <span className="[overflow-wrap:anywhere]">{label}</span>
                    </Link>
                  </li>
                ))}
              </ul>
            </nav>
          </div>
        </header>

        <AccessibilityToolbar />

        <div ref={magnifierSource} data-magnifier-source>
          <main id="main-content" tabIndex={-1} className="mx-auto max-w-7xl px-4 py-6 outline-none sm:px-6 lg:px-8 lg:py-8">
            {children}
          </main>

          <footer className="border-t border-border px-4 pb-24 pt-6 sm:px-6">
            <div className="mx-auto flex max-w-7xl flex-wrap items-start justify-between gap-4 leading-relaxed text-muted-foreground">
              <p className="max-w-2xl"><strong className="text-foreground">{t.footerLead}</strong> {t.footer}</p>
              <a href="#main-content" className="inline-flex min-h-11 items-center gap-1 font-extrabold text-primary">{t.top} <ArrowUp size={16} aria-hidden="true" /></a>
            </div>
          </footer>
        </div>
      </div>

      {pathname !== '/accessibility' && <AccessibilityMenu />}
      <SelectToSpeech />      <ScreenMagnifier active={magnifier} setActive={setMagnifier} sourceRef={magnifierSource} />
    </div>
  )
}
