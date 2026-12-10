'use client'

import { useRouter } from 'next/navigation'
import { ArrowLeft } from 'lucide-react'
import { copy } from './klaro-copy'
import { useKlaroSettings } from './settings-provider'
import { Portal } from './portal'

/**
 * A floating Back button for phones and tablets, always within thumb reach in
 * the bottom-left corner. It returns to the previous KlaroPH page when there
 * is one, and otherwise to the list of all services. Hidden on wide screens,
 * where the sidebar is always visible.
 */
export function FloatingBack({ fallback = '/services' }: { fallback?: string }) {
  const { language } = useKlaroSettings()
  const t = copy[language]
  const router = useRouter()

  const goBack = () => {
    let cameFromKlaro = false
    try { cameFromKlaro = Boolean(document.referrer) && new URL(document.referrer).origin === window.location.origin } catch {}
    if (cameFromKlaro && window.history.length > 1) router.back()
    else router.push(fallback)
  }

  return (
    <Portal>
      <button
        type="button"
        onClick={goBack}
        title={t.goBack}
        className="fixed bottom-[max(1rem,env(safe-area-inset-bottom))] left-4 z-30 inline-flex min-h-14 items-center gap-2 rounded-full border-2 border-primary-foreground/30 bg-primary px-5 font-black text-primary-foreground shadow-xl lg:hidden"
      >
        <ArrowLeft size={22} aria-hidden="true" /> {t.back}
      </button>
    </Portal>
  )
}
