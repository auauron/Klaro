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
 * The frame around every page. Every screen gets a slim top bar with Back on
 * the left and the yellow Accessibility button on the right. Wide screens
 * also get a sidebar with the navigation; phones and tablets get a bottom
 * navigation bar with written labels instead. The magnifier can enlarge
 * everything here, sidebar included.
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
          <aside className="sticky top-0 hidden h-screen w-[var(--sidebar-w)] shrink-0 flex-col gap-6 overflow-y-auto border-r-2 border-[var(--ink-line)] bg-card p-4 lg:flex">
            <div className="px-2 pt-2"><Brand tagline /></div>
            <SidebarContent idPrefix="side" />
          </aside>

          {/* Bottom padding on phones keeps the last content clear of the bottom navigation. */}
          <div className="flex min-h-screen min-w-0 flex-1 flex-col pb-24 lg:pb-0">
            {/* The top bar is on every page and every screen size, so the
                Accessibility button is always in the same place. */}
            <header className="sticky top-0 z-30 border-b-2 border-[var(--ink-line)] bg-card/95 backdrop-blur lg:bg-background/95">
              <div className="mx-auto flex w-full max-w-6xl items-center gap-2 px-3 py-1.5 sm:gap-3 sm:px-6 sm:py-2 lg:px-10">
                <HeaderBack />
                <div className="min-w-0 flex-1"><span className="lg:hidden"><Brand /></span></div>
                <button
                  type="button"
                  onClick={openSettings}
                  aria-haspopup="dialog"
                  aria-expanded={settingsOpen}
                  title={t.openMenu}
                  className="k-btn inline-flex min-h-11 min-w-11 shrink-0 items-center justify-center gap-2 rounded-xl bg-accent px-2.5 font-black text-accent-foreground sm:min-h-12 sm:min-w-12 sm:px-3"
                >
                  <Accessibility size={24} aria-hidden="true" />
                  {/* Phones show the icon only, so the top bar stays slim; the word is
                      still there for screen readers. Wider screens show the word too. */}
                  <span className="max-sm:sr-only">{t.accessibility}</span>
                </button>
              </div>
            </header>

            <main id="main-content" tabIndex={-1} className="@container mx-auto w-full max-w-6xl flex-1 px-4 py-4 outline-none sm:px-6 sm:py-6 lg:px-10 lg:py-10">
              {children}
            </main>

            <footer className="border-t-2 border-[var(--ink-line)] px-4 py-6 sm:px-6 lg:px-10">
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
