'use client'

import { useRef, type ReactNode } from 'react'
import { X } from 'lucide-react'
import { useDialog } from './hooks'

/** A slide-in panel from the left or right edge, with focus kept inside while open. */
export function Drawer({ side, title, titleId, closeLabel, onClose, children, hideTitle = false }: {
  side: 'left' | 'right'
  title: string
  titleId: string
  closeLabel: string
  onClose: () => void
  children: ReactNode
  hideTitle?: boolean
}) {
  const closeRef = useRef<HTMLButtonElement>(null)
  const onKeyDown = useDialog(onClose, closeRef)
  const position = side === 'left'
    ? 'left-0 rounded-r-3xl border-r'
    : 'right-0 rounded-l-3xl border-l'

  return (
    <div className="fixed inset-0 z-50">
      <div aria-hidden="true" onClick={onClose} className="absolute inset-0 bg-black/50" />
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        onKeyDown={onKeyDown}
        className={`absolute inset-y-0 flex w-[min(100%,24rem)] flex-col overflow-y-auto overscroll-contain border-border bg-card shadow-2xl ${position}`}
      >
        <div className="sticky top-0 z-10 flex items-center justify-between gap-3 border-b border-border bg-card px-4 py-3">
          <h2 id={titleId} className={hideTitle ? 'sr-only' : 'min-w-0 text-xl font-black'}>{title}</h2>
          <button
            ref={closeRef}
            type="button"
            onClick={onClose}
            aria-label={closeLabel}
            className="ml-auto inline-flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-muted text-foreground hover:bg-border"
          >
            <X size={24} aria-hidden="true" />
          </button>
        </div>
        <div className="flex-1 p-4">{children}</div>
      </div>
    </div>
  )
}
