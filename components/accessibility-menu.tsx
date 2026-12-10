'use client'

import { useRef, useState } from 'react'
import { Accessibility, X } from 'lucide-react'
import { copy } from './klaro-copy'
import { useDialog } from './hooks'
import { useKlaroSettings } from './settings-provider'
import { SettingsControls } from './settings-controls'

/**
 * Persistent accessibility button and slide-in menu. Available on every page,
 * in the same place, including on phones where the top toolbar is folded away.
 */
export function AccessibilityMenu() {
  const { language } = useKlaroSettings()
  const t = copy[language]
  const [open, setOpen] = useState(false)

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        aria-haspopup="dialog"
        aria-expanded={open}
        aria-label={t.openMenu}
        className="fixed bottom-4 right-4 z-40 flex min-h-[56px] items-center gap-2 rounded-full bg-primary px-4 font-extrabold text-primary-foreground shadow-xl ring-2 ring-primary-foreground/40 hover:bg-primary/90 sm:bottom-6 sm:right-6"
      >
        <Accessibility size={26} aria-hidden="true" />
        <span className="hidden sm:inline">{t.accessibilityMenu}</span>
      </button>
      {open && <MenuPanel onClose={() => setOpen(false)} />}
    </>
  )
}

function MenuPanel({ onClose }: { onClose: () => void }) {
  const { language } = useKlaroSettings()
  const t = copy[language]
  const closeRef = useRef<HTMLButtonElement>(null)
  const onKeyDown = useDialog(onClose, closeRef)

  return (
    <div className="fixed inset-0 z-50">
      <div aria-hidden="true" onClick={onClose} className="absolute inset-0 bg-black/50" />
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="accessibility-menu-title"
        onKeyDown={onKeyDown}
        className="absolute inset-x-0 bottom-0 max-h-[92vh] overflow-y-auto overscroll-contain rounded-t-3xl border border-border bg-background p-4 pb-[max(1rem,env(safe-area-inset-bottom))] shadow-2xl sm:inset-y-0 sm:left-auto sm:right-0 sm:w-[27rem] sm:max-h-none sm:rounded-none sm:rounded-l-3xl sm:p-5"
      >
        <div className="sticky top-0 z-10 -mx-4 mb-3 flex items-center justify-between gap-3 border-b border-border bg-background px-4 pb-3 pt-1 sm:-mx-5 sm:px-5">
          <h2 id="accessibility-menu-title" className="min-w-0 text-lg font-black sm:text-xl">{t.accessibilityTitle}</h2>
          <button
            ref={closeRef}
            type="button"
            onClick={onClose}
            aria-label={t.closeMenu}
            className="inline-flex min-h-[48px] min-w-[48px] shrink-0 items-center justify-center rounded-xl bg-primary text-primary-foreground"
          >
            <X size={24} aria-hidden="true" />
          </button>
        </div>
        <SettingsControls idPrefix="menu" />
      </div>
    </div>
  )
}
