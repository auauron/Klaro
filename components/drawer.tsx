'use client'

import { useRef, type ReactNode } from 'react'
import { X } from 'lucide-react'
import { useDialog } from './hooks'

/**
 * A slide-in panel from the left or right edge, with focus kept inside while
 * open. With `sheet`, phones get a bottom sheet instead, which is easier to
 * reach and dismiss with one thumb. It closes with the Close button, a tap on
 * the dimmed page, or Escape.
 */
export function Drawer({ side, title, titleId, closeLabel, closeText, onClose, children, hideTitle = false, sheet = false, intro, ink = false }: {
  side: 'left' | 'right'
  title: string
  titleId: string
  closeLabel: string
  /** Visible text on the close button. Without it, the button is an icon only. */
  closeText?: string
  onClose: () => void
  children: ReactNode
  hideTitle?: boolean
  sheet?: boolean
  /** A short line under the title. */
  intro?: string
  /** The dark ink panel style, used for "Make it yours". */
  ink?: boolean
}) {
  const closeRef = useRef<HTMLButtonElement>(null)
  const onKeyDown = useDialog(onClose, closeRef)
  const edge = side === 'left'
    ? 'inset-y-0 left-0 rounded-r-3xl border-r klaro-slide-left'
    : 'inset-y-0 right-0 rounded-l-3xl border-l klaro-slide-right'
  // The sheet is only used from the right edge: bottom sheet on phones, right panel from 640px up.
  const position = sheet
    ? 'klaro-sheet inset-x-0 bottom-0 max-h-[88vh] rounded-t-3xl border-t sm:inset-x-auto sm:inset-y-0 sm:right-0 sm:max-h-none sm:w-[26rem] sm:rounded-none sm:rounded-l-3xl sm:border-t-0 sm:border-l'
    : `w-[min(100%,24rem)] ${edge}`

  const surface = ink ? 'border-[var(--ink-line)] bg-[var(--ink-panel)] text-[var(--ink-panel-fg)]' : 'border-border bg-card'

  return (
    <div className="fixed inset-0 z-50">
      <div aria-hidden="true" onClick={onClose} className="klaro-fade absolute inset-0 bg-black/50" />
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        onKeyDown={onKeyDown}
        className={`absolute flex flex-col overflow-y-auto overscroll-contain shadow-2xl ${ink ? 'border-2' : ''} ${surface} ${position}`}
      >
        <div className={`sticky top-0 z-10 px-4 pb-3 pt-2 ${ink ? 'bg-[var(--ink-panel)]' : 'border-b border-border bg-card'}`}>
          {sheet && <div aria-hidden="true" className={`mx-auto mb-2 h-1.5 w-12 rounded-full sm:hidden ${ink ? 'bg-current/40' : 'bg-border'}`} />}
          <div className="flex items-center justify-between gap-3">
            <h2 id={titleId} className={hideTitle ? 'sr-only' : `min-w-0 font-black ${ink ? 'text-2xl' : 'text-xl'}`}>{title}</h2>
            <button
              ref={closeRef}
              type="button"
              onClick={onClose}
              aria-label={closeText ? undefined : closeLabel}
              className={`ml-auto inline-flex h-12 shrink-0 items-center justify-center gap-2 rounded-xl font-extrabold ${ink ? 'border-2 border-current px-4 hover:bg-white/10' : closeText ? 'bg-primary px-4 text-primary-foreground' : 'w-12 bg-muted text-foreground hover:bg-border'}`}
            >
              <X size={22} aria-hidden="true" />
              {closeText}
            </button>
          </div>
          {intro && <p className={`mt-1 font-semibold ${ink ? 'text-[var(--ink-panel-muted)]' : 'text-muted-foreground'}`}>{intro}</p>}
        </div>
        <div className="@container flex-1 p-4 pb-[max(1rem,env(safe-area-inset-bottom))]">{children}</div>
      </div>
    </div>
  )
}
