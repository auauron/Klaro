'use client'

import Link from 'next/link'
import { copy } from './klaro-copy'
import { useKlaroSettings } from './settings-provider'
import { useNavLinks } from './sidebar'
import { Portal } from './portal'

/**
 * Bottom navigation for phones and tablets: the same links as the sidebar,
 * each with an icon and a written label. Hidden on wide screens, where the
 * sidebar is shown instead.
 */
export function MobileNav() {
  const { language } = useKlaroSettings()
  const links = useNavLinks().filter(link => !link.sub)
  return (
    <Portal>
      <nav aria-label={copy[language].mainNav} className="fixed inset-x-0 bottom-0 z-30 border-t-2 border-[var(--ink-line)] bg-card/95 pb-[env(safe-area-inset-bottom)] backdrop-blur lg:hidden">
        <ul className="mx-auto grid max-w-xl grid-cols-5">
          {links.map(({ href, icon: Icon, short, tone, active, inServices }) => {
            const current = active || inServices
            return (
            <li key={href} className={tone}>
              <Link
                href={href}
                aria-current={active ? 'page' : undefined}
                className={`flex min-h-16 flex-col items-center justify-center gap-1 px-0.5 py-2 text-center text-sm leading-tight [overflow-wrap:normal] max-[400px]:text-xs ${current ? 'font-black text-foreground' : 'font-bold text-muted-foreground'}`}
              >
                <span className={`flex h-8 w-12 items-center justify-center rounded-xl ${current ? 'bg-[var(--ink-strong)] text-[var(--ink-strong-fg)]' : ''}`}>
                  <Icon size={20} aria-hidden="true" />
                </span>
                {short}
              </Link>
            </li>
            )
          })}
        </ul>
      </nav>
    </Portal>
  )
}
