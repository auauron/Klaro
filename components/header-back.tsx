'use client'

import { usePathname, useRouter } from 'next/navigation'
import { ArrowLeft } from 'lucide-react'
import { copy } from './klaro-copy'
import { useKlaroSettings } from './settings-provider'

/**
 * Back button for the top-left of the top bar, shown on every page except
 * Home. It returns to the previous KlaroPH page when there is one, otherwise
 * to the list of all services.
 */
export function HeaderBack() {
  const { language } = useKlaroSettings()
  const t = copy[language]
  const router = useRouter()
  const pathname = usePathname()
  if (pathname === '/') return null

  const goBack = () => {
    let cameFromKlaro = false
    try { cameFromKlaro = Boolean(document.referrer) && new URL(document.referrer).origin === window.location.origin } catch {}
    if (cameFromKlaro && window.history.length > 1) router.back()
    else router.push('/services')
  }

  return (
    <button
      type="button"
      onClick={goBack}
      title={t.goBack}
      aria-label={t.back}
      className="k-btn inline-flex min-h-11 min-w-11 shrink-0 items-center justify-center gap-1.5 rounded-xl bg-primary px-2.5 font-black text-primary-foreground sm:min-h-12 sm:min-w-12 sm:px-3"
    >
      {/* Phones show the arrow only, so the logo has room; the word stays for screen readers. */}
      <ArrowLeft size={20} aria-hidden="true" /> <span className="max-sm:sr-only">{t.back}</span>
    </button>
  )
}
