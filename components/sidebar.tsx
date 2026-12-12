'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { BookmarkCheck, Building2, MessageCircle, NotebookPen, Home, Landmark, LayoutGrid } from 'lucide-react'
import { copy } from './klaro-copy'
import { useKlaroSettings } from './settings-provider'

/**
 * The KlaroPH wordmark, linking home. The sidebar shows the version with the
 * tagline; the slim phone bar and menu use the plain wordmark.
 */
export function Brand({ onNavigate, tagline = false }: { onNavigate?: () => void; tagline?: boolean }) {
  const { language } = useKlaroSettings()
  const t = copy[language]
  const alt = tagline ? `KlaroPH — ${t.brand} ${t.home}` : `KlaroPH — ${t.home}`
  const size = tagline ? 'w-[220px]' : 'w-[112px] sm:w-[160px]'
  return (
    <Link href="/" onClick={onNavigate} className="inline-flex rounded-xl">
      {/* Transparent logo: the light-mode copy has a black tagline, the dark-mode
          copy a white one. Only one shows at a time. */}
      <img src="/klaro-logo-light.webp" alt={alt} width={1204} height={454} className={`h-auto max-w-full dark:hidden ${size}`} />
      <img src="/klaro-logo-dark.webp" alt={alt} width={1204} height={454} className={`hidden h-auto max-w-full dark:block ${size}`} />
    </Link>
  )
}

export function useNavLinks() {
  const { language } = useKlaroSettings()
  const t = copy[language]
  const pathname = usePathname()
  const isGuide = pathname.startsWith('/services/') && !pathname.startsWith('/services/national') && !pathname.startsWith('/services/local')
  // sub: shown nested under Services in the sidebar; left out of the phone bar,
  // where Services stays highlighted for them instead (inServices).
  return [
    { href: '/', icon: Home, label: t.home, short: t.home, tone: 'tone-blue', active: pathname === '/', sub: false, inServices: false },
    { href: '/services', icon: LayoutGrid, label: t.services, short: t.services, tone: 'tone-teal', active: pathname === '/services' || isGuide, sub: false, inServices: pathname.startsWith('/services') },
    { href: '/services/national', icon: Landmark, label: t.national, short: t.national, tone: 'tone-purple', active: pathname.startsWith('/services/national'), sub: true, inServices: false },
    { href: '/services/local', icon: Building2, label: t.local, short: t.local, tone: 'tone-orange', active: pathname.startsWith('/services/local'), sub: true, inServices: false },
    { href: '/express', icon: MessageCircle, label: t.express, short: t.expressShort, tone: 'tone-pink', active: pathname === '/express', sub: false, inServices: false },
    { href: '/notes', icon: NotebookPen, label: t.importantNotes, short: t.notesTitle, tone: 'tone-green', active: pathname === '/notes', sub: false, inServices: false },
    { href: '/my-klaro', icon: BookmarkCheck, label: t.myKlaro, short: t.myKlaro, tone: 'tone-purple', active: pathname === '/my-klaro', sub: false, inServices: false },
  ]
}

/**
 * The navigation, shown as a fixed column on wide screens. Accessibility
 * settings are not here: they open from the yellow button in the top bar,
 * which is on every page and every screen size. Active pages are marked with
 * a dark fill, weight and aria-current, not only color.
 */
export function SidebarContent({ idPrefix, onNavigate }: { idPrefix: string; onNavigate?: () => void }) {
  const { language } = useKlaroSettings()
  const t = copy[language]
  const links = useNavLinks()

  return (
    <nav aria-label={t.mainNav} id={`${idPrefix}-nav`}>
      <ul className="flex flex-col gap-1">
        {links.map(({ href, icon: Icon, label, tone, active, sub }) => (
          <li key={href} className={tone}>
            <Link
              href={href}
              onClick={onNavigate}
              aria-current={active ? 'page' : undefined}
              className={`flex items-center gap-3 rounded-xl py-2 pr-3 transition ${sub ? 'ml-6 min-h-11 border-l-2 border-border pl-4' : 'min-h-12 pl-2'} ${active ? (sub ? 'bg-tone-soft font-black text-tone' : 'k-btn bg-[var(--ink-strong)] font-black text-[var(--ink-strong-fg)]') : 'font-bold text-foreground hover:bg-muted'}`}
            >
              <span className={`flex shrink-0 items-center justify-center rounded-lg ${sub ? 'h-8 w-8' : 'h-9 w-9'} ${active ? (sub ? 'bg-tone text-tone-on' : 'bg-accent text-accent-foreground') : 'bg-tone-soft text-tone'}`}>
                <Icon size={sub ? 18 : 20} aria-hidden="true" />
              </span>
              <span className="min-w-0 [overflow-wrap:normal]">{label}</span>
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  )
}
