'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { Accessibility, Building2, Contrast, Home, Landmark, LayoutGrid, Minus, Plus, RotateCcw, Settings2, Type, ZoomIn } from 'lucide-react'
import { copy, type Language } from './klaro-copy'
import { textSizes } from './hooks'
import { useKlaroSettings } from './settings-provider'
import { ContrastSelect } from './contrast-select'

/**
 * The Klaro wordmark, linking home. The sidebar shows the version with the
 * tagline; the slim phone bar and menu use the plain wordmark.
 */
export function Brand({ onNavigate, tagline = false }: { onNavigate?: () => void; tagline?: boolean }) {
  const { language } = useKlaroSettings()
  const t = copy[language]
  return (
    <Link href="/" onClick={onNavigate} className="inline-flex rounded-xl">
      {tagline ? (
        <img src="/klaro-text-with-tagline-trim.webp" alt={`Klaro — ${t.brand} ${t.home}`} width={916} height={381} className="h-auto w-[220px] max-w-full" />
      ) : (
        <img src="/klaro-text-trim.webp" alt={`Klaro — ${t.home}`} width={916} height={291} className="h-10 w-auto" />
      )}
    </Link>
  )
}

function useNavLinks() {
  const { language } = useKlaroSettings()
  const t = copy[language]
  const pathname = usePathname()
  const isGuide = pathname.startsWith('/services/') && !pathname.startsWith('/services/national') && !pathname.startsWith('/services/local')
  return [
    { href: '/', icon: Home, label: t.home, tone: 'tone-blue', active: pathname === '/' },
    { href: '/services', icon: LayoutGrid, label: t.services, tone: 'tone-teal', active: pathname === '/services' || isGuide },
    { href: '/services/national', icon: Landmark, label: t.national, tone: 'tone-purple', active: pathname.startsWith('/services/national') },
    { href: '/services/local', icon: Building2, label: t.local, tone: 'tone-orange', active: pathname.startsWith('/services/local') },
    { href: '/accessibility', icon: Accessibility, label: t.accessibility, tone: 'tone-pink', active: pathname === '/accessibility' },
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
  const { language, contrast, textSize, update, reset, magnifier, setMagnifier } = useKlaroSettings()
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
          {links.map(({ href, icon: Icon, label, tone, active }) => (
            <li key={href} className={tone}>
              <Link
                href={href}
                onClick={onNavigate}
                aria-current={active ? 'page' : undefined}
                className={`relative flex min-h-12 items-center gap-3 rounded-xl px-3 py-2 transition ${active ? 'bg-tone-soft font-black text-tone' : 'font-bold text-foreground hover:bg-muted'}`}
              >
                {active && <span aria-hidden="true" className="absolute inset-y-2 left-0 w-1.5 rounded-full bg-tone" />}
                <span className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-lg ${active ? 'bg-tone text-white' : 'bg-tone-soft text-tone'}`}>
                  <Icon size={20} aria-hidden="true" />
                </span>
                <span className="min-w-0">{label}</span>
              </Link>
            </li>
          ))}
        </ul>
      </nav>

      <section aria-labelledby={id('quick')} className="flex flex-col gap-4 rounded-2xl bg-muted p-3">
        <h2 id={id('quick')} className={sectionLabel}>{t.quick}</h2>

        <div role="group" aria-label={t.language} className="grid grid-cols-2 gap-1 rounded-xl bg-card p-1">
          {(['en', 'fil'] as Language[]).map(value => (
            <button
              key={value}
              type="button"
              lang={value}
              aria-pressed={language === value}
              onClick={() => update({ language: value })}
              className={`min-h-11 rounded-lg px-2 font-extrabold ${language === value ? 'bg-primary text-primary-foreground' : 'text-muted-foreground hover:text-foreground'}`}
            >
              {value === 'en' ? 'English' : 'Filipino'}
            </button>
          ))}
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
