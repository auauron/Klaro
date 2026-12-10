'use client'

import { useRef, useState, type ReactNode } from 'react'
import { Accessibility, ArrowUp } from 'lucide-react'
import { copy } from './klaro-copy'
import { useKlaroSettings } from './settings-provider'
import { Brand, SidebarContent } from './sidebar'
import { AccessibilityPanel } from './accessibility-panel'
import { HeaderBack } from './header-back'
import { MobileNav } from './mobile-nav'
import { SelectToSpeech } from './select-to-speech'
import { ContrastFilters } from './contrast-filters'
import { ScreenMagnifier } from './screen-magnifier'

/**
 * The frame around every page. Wide screens get a sidebar with the navigation
 * and quick display settings. Phones and tablets get a slim top bar (Back on
 * the left, accessibility on the right) and a bottom navigation bar with
 * written labels. The magnifier can enlarge everything here, sidebar included.
 */
export function AppShell({ children }: { children: ReactNode }) {
  const { language, magnifier, setMagnifier } = useKlaroSettings()
  const t = copy[language]
  const magnifierSource = useRef<HTMLDivElement>(null)
  const [settingsOpen, setSettingsOpen] = useState(false)
  const openSettings = () => setSettingsOpen(true)

  return (
    <div className="min-h-screen bg-background text-foreground">
      <ContrastFilters />
      <a href="#main-content" className="sr-only z-50 rounded-xl bg-accent px-5 py-3 font-extrabold text-accent-foreground focus:not-sr-only focus:fixed focus:left-4 focus:top-4">{t.skip}</a>

      <div data-page-content>
        <div ref={magnifierSource} data-magnifier-source className="lg:flex">
          {/* Sticky rather than fixed, so it keeps working inside the color filter wrapper. */}
          <aside className="sticky top-0 hidden h-screen w-[300px] shrink-0 flex-col gap-6 overflow-y-auto border-r border-border bg-card p-4 lg:flex">
            <div className="px-2 pt-2"><Brand tagline /></div>
            <SidebarContent idPrefix="side" onOpenSettings={openSettings} />
          </aside>

          <header className="sticky top-0 z-30 flex items-center gap-2 border-b border-border bg-card/95 px-3 py-2 backdrop-blur lg:hidden">
            <HeaderBack />
            <div className="min-w-0 flex-1"><Brand /></div>
            <button type="button" onClick={openSettings} aria-haspopup="dialog" aria-expanded={settingsOpen} aria-label={t.openMenu} className="tone-pink inline-flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-tone-soft text-tone">
              <Accessibility size={24} aria-hidden="true" />
            </button>
          </header>

          {/* Bottom padding on phones keeps the last content clear of the bottom navigation. */}
          <div className="flex min-h-screen min-w-0 flex-1 flex-col pb-24 lg:pb-0">
            <main id="main-content" tabIndex={-1} className="@container mx-auto w-full max-w-6xl flex-1 px-4 py-6 outline-none sm:px-6 lg:px-10 lg:py-10">
              {children}
            </main>

            <footer className="border-t border-border px-4 py-6 sm:px-6 lg:px-10">
              <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-4 text-muted-foreground">
                <p><strong className="text-foreground">{t.footerLead}</strong> {t.footer}</p>
                <a href="#main-content" className="inline-flex min-h-11 items-center gap-1 font-extrabold text-primary">{t.top} <ArrowUp size={16} aria-hidden="true" /></a>
              </div>
            </footer>
          </div>
        </div>
      </div>

      <MobileNav />
      {settingsOpen && <AccessibilityPanel onClose={() => setSettingsOpen(false)} />}
      <SelectToSpeech />
      <ScreenMagnifier active={magnifier} setActive={setMagnifier} sourceRef={magnifierSource} />
    </div>
  )
}
