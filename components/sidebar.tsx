'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { BookmarkCheck, Building2, MessageCircle, NotebookPen, Contrast, Home, Landmark, LayoutGrid, Minus, Moon, Plus, RotateCcw, Settings2, Sun, SunMoon, Type, ZoomIn } from 'lucide-react'
import { copy } from './klaro-copy'
import { textSizes } from './hooks'
import { useKlaroSettings } from './settings-provider'
import { ContrastSelect } from './contrast-select'
import { LanguageToggle } from './language-toggle'

/**
 * The KlaroPH wordmark, linking home. The sidebar shows the version with the
 * tagline; the slim phone bar and menu use the plain wordmark.
 */
export function Brand({ onNavigate, tagline = false }: { onNavigate?: () => void; tagline?: boolean }) {
  const { language } = useKlaroSettings()
  const t = copy[language]
  const alt = tagline ? `KlaroPH — ${t.brand} ${t.home}` : `KlaroPH — ${t.home}`
  const size = tagline ? 'w-[220px]' : 'w-[128px] sm:w-[160px]'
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

const sectionLabel = 'px-3 text-xs font-black uppercase tracking-[.14em] text-muted-foreground'

/**
 * Navigation plus the most-used display settings. Shown as a fixed column on
 * wide screens and inside the menu drawer on phones. Active pages are marked
 * with weight, a side bar and aria-current, not only color.
 */
export function SidebarContent({ idPrefix, onNavigate, onOpenSettings }: {
  idPrefix: string
  onNavigate?: () => void
  onOpenSettings: () => void
}) {
  const { language, contrast, textSize, resolvedTheme, update, reset, magnifier, setMagnifier } = useKlaroSettings()
  const t = copy[language]
  const links = useNavLinks()
  const sizeIndex = textSizes.indexOf(textSize as (typeof textSizes)[number])
  const setSize = (step: number) => {
    const next = textSizes[Math.max(0, Math.min(textSizes.length - 1, sizeIndex + step))]
    update({ textSize: next })
  }
  const id = (name: string) => `${idPrefix}-${name}`
  const stepButton = 'inline-flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-card text-primary shadow-sm disabled:text-muted-foreground disabled:shadow-none'

  return (
    <div className="flex flex-col gap-6">
      <nav aria-label={t.mainNav}>
        <ul className="flex flex-col gap-1">
          {links.map(({ href, icon: Icon, label, tone, active, sub }) => (
            <li key={href} className={tone}>
              <Link
                href={href}
                onClick={onNavigate}
                aria-current={active ? 'page' : undefined}
                className={`relative flex items-center gap-3 rounded-xl py-2 pr-3 transition ${sub ? 'ml-6 min-h-11 border-l-2 border-border pl-4' : 'min-h-12 pl-3'} ${active ? 'bg-tone-soft font-black text-tone' : 'font-bold text-foreground hover:bg-muted'}`}
              >
                {active && !sub && <span aria-hidden="true" className="absolute inset-y-2 left-0 w-1.5 rounded-full bg-tone" />}
                <span className={`flex shrink-0 items-center justify-center rounded-lg ${sub ? 'h-8 w-8' : 'h-9 w-9'} ${active ? 'bg-tone text-tone-on' : 'bg-tone-soft text-tone'}`}>
                  <Icon size={sub ? 18 : 20} aria-hidden="true" />
                </span>
                <span className="min-w-0 [overflow-wrap:normal]">{label}</span>
              </Link>
            </li>
          ))}
        </ul>
      </nav>

      <section aria-labelledby={id('quick')} className="flex flex-col gap-4 rounded-2xl bg-muted p-3">
        <h2 id={id('quick')} className={sectionLabel}>{t.quick}</h2>

        <LanguageToggle />

        <div>
          <p id={id('theme-label')} className="mb-1 flex items-center gap-2 px-1 text-sm font-extrabold text-muted-foreground"><SunMoon size={16} aria-hidden="true" /> {t.appearance}</p>
          {/* Light or Dark in one tap. "System default" stays under More settings. */}
          <div role="group" aria-labelledby={id('theme-label')} className="grid grid-cols-2 gap-1 rounded-xl bg-card p-1 shadow-sm">
            {([['light', Sun, t.themeLight], ['dark', Moon, t.themeDark]] as const).map(([choice, Icon, label]) => {
              const selected = resolvedTheme === choice
              return (
                <button
                  key={choice}
                  type="button"
                  aria-pressed={selected}
                  onClick={() => update({ theme: choice })}
                  className={`inline-flex min-h-11 items-center justify-center gap-2 rounded-lg px-2 font-extrabold transition ${selected ? 'bg-primary text-primary-foreground' : 'text-muted-foreground hover:bg-muted hover:text-foreground'}`}
                >
                  <Icon size={18} aria-hidden="true" /> {label}
                </button>
              )
            })}
          </div>
        </div>

        <div>
          <p id={id('size-label')} className="mb-1 flex items-center gap-2 px-1 text-sm font-extrabold text-muted-foreground"><Type size={16} aria-hidden="true" /> {t.textSize}</p>
          <div role="group" aria-labelledby={id('size-label')} className="flex items-center gap-2">
            <button type="button" onClick={() => setSize(-1)} disabled={sizeIndex <= 0} aria-label={t.smaller} className={stepButton}><Minus size={20} aria-hidden="true" /></button>
            <output aria-live="polite" className="flex-1 text-center text-lg font-black">{textSize}%</output>
            <button type="button" onClick={() => setSize(1)} disabled={sizeIndex >= textSizes.length - 1} aria-label={t.larger} className={stepButton}><Plus size={20} aria-hidden="true" /></button>
          </div>
        </div>

        <div>
          <label htmlFor={id('contrast')} className="mb-1 flex items-center gap-2 px-1 text-sm font-extrabold text-muted-foreground"><Contrast size={16} aria-hidden="true" /> {t.contrast}</label>
          <ContrastSelect id={id('contrast')} value={contrast} onChange={value => update({ contrast: value })} className="min-h-12 w-full rounded-xl border border-border bg-card px-3 font-bold text-foreground" />
        </div>

        <div>
          <button
            type="button"
            data-magnifier-control
            aria-pressed={magnifier}
            aria-describedby={magnifier ? id('magnifier-help') : undefined}
            onClick={() => setMagnifier(!magnifier)}
            className={`flex min-h-12 w-full items-center justify-center gap-2 rounded-xl px-3 font-extrabold ${magnifier ? 'bg-primary text-primary-foreground' : 'bg-card text-primary shadow-sm'}`}
          >
            <ZoomIn size={20} aria-hidden="true" /> {t.magnifier}
          </button>
          {magnifier && <p id={id('magnifier-help')} role="status" className="mt-2 px-1 text-sm font-bold text-muted-foreground">{t.magnifierHelp}</p>}
        </div>

        <div className="flex flex-wrap gap-2">
          <button type="button" onClick={onOpenSettings} aria-haspopup="dialog" className="inline-flex min-h-11 flex-1 items-center justify-center gap-2 rounded-xl bg-accent px-3 font-extrabold text-accent-foreground">
            <Settings2 size={18} aria-hidden="true" /> {t.moreSettings}
          </button>
          <button type="button" onClick={reset} aria-label={t.reset} title={t.reset} className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-card text-primary shadow-sm">
            <RotateCcw size={18} aria-hidden="true" />
          </button>
        </div>
      </section>
    </div>
  )
}
