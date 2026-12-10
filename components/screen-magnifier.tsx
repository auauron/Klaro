'use client'

import { useEffect, useRef, type RefObject } from 'react'

const LENS_SIZE = 240
const SCALE = 2

export function ScreenMagnifier({ active, setActive, sourceRef }: {
  active: boolean
  setActive: (active: boolean) => void
  sourceRef: RefObject<HTMLDivElement | null>
}) {
  const lensRef = useRef<HTMLDivElement>(null)
  const mirrorRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const source = sourceRef.current
    const lens = lensRef.current
    const mirror = mirrorRef.current
    if (!active || !source || !lens || !mirror) return

    let point = { x: window.innerWidth / 2, y: window.innerHeight / 2 }
    let frame = 0

    const position = () => {
      const rect = source.getBoundingClientRect()
      const size = Math.min(LENS_SIZE, window.innerWidth, window.innerHeight)
      const left = Math.max(0, Math.min(point.x - size / 2, window.innerWidth - size))
      const top = Math.max(0, Math.min(point.y - size / 2, window.innerHeight - size))
      lens.style.width = `${size}px`
      lens.style.height = `${size}px`
      lens.style.left = `${left}px`
      lens.style.top = `${top}px`
      mirror.style.transform = `translate(${(rect.left - point.x) * SCALE + point.x - left}px, ${(rect.top - point.y) * SCALE + point.y - top}px) scale(${SCALE})`
    }

    const updateMirror = () => {
      frame = 0
      const clone = source.cloneNode(true) as HTMLDivElement
      clone.style.width = `${source.offsetWidth}px`
      clone.style.position = 'relative'
      clone.querySelectorAll('[id]').forEach(element => {
        element.setAttribute('data-magnifier-id', element.id)
        element.removeAttribute('id')
      })
      clone.querySelectorAll('[autofocus]').forEach(element => element.removeAttribute('autofocus'))
      clone.querySelectorAll('label[for]').forEach(element => element.removeAttribute('for'))
      const originals = source.querySelectorAll<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>('input, textarea, select')
      const copies = clone.querySelectorAll<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>('input, textarea, select')
      originals.forEach((original, index) => {
        if (copies[index]) copies[index].value = original.value
      })
      const sourceElements = source.querySelectorAll<HTMLElement>('*')
      const cloneElements = clone.querySelectorAll<HTMLElement>('*')
      const sourceRect = source.getBoundingClientRect()
      const sourceScale = sourceRect.width / source.offsetWidth || 1
      const stickies: [HTMLElement, HTMLElement][] = []
      sourceElements.forEach((original, index) => {
        const copy = cloneElements[index]
        if (!copy) return
        const position = getComputedStyle(original).position
        if (position === 'fixed') {
          const rect = original.getBoundingClientRect()
          Object.assign(copy.style, { position: 'absolute', left: `${(rect.left - sourceRect.left) / sourceScale}px`, top: `${(rect.top - sourceRect.top) / sourceScale}px`, width: `${rect.width / sourceScale}px`, height: `${rect.height / sourceScale}px`, right: 'auto', bottom: 'auto' })
        } else if (position === 'sticky') {
          stickies.push([original, copy])
        }
      })
      // Sticky elements (the sidebar and the phone top bar) stay on screen while
      // the page scrolls, but in the static copy they would sit at the top of the
      // page. Measure how far each one has been shifted and shift the copy too.
      stickies.forEach(([original, copy]) => {
        const stuck = original.getBoundingClientRect()
        const inline = original.style.position
        original.style.position = 'static'
        const natural = original.getBoundingClientRect()
        original.style.position = inline
        Object.assign(copy.style, { position: 'relative', top: `${(stuck.top - natural.top) / sourceScale}px`, left: `${(stuck.left - natural.left) / sourceScale}px`, bottom: 'auto', right: 'auto' })
      })
      // The measuring above touched the page's own styles; those are not real changes.
      if (stickies.length) observer.takeRecords()
      mirror.replaceChildren(clone)
      sourceElements.forEach((original, index) => {
        const copy = cloneElements[index]
        if (copy && (original.scrollTop || original.scrollLeft)) {
          copy.scrollTop = original.scrollTop
          copy.scrollLeft = original.scrollLeft
        }
      })
      position()
    }
    const scheduleUpdate = () => {
      if (!frame) frame = requestAnimationFrame(updateMirror)
    }
    const onScroll = (event: Event) => {
      if (event.target instanceof Node && lens.contains(event.target)) return
      position()
      scheduleUpdate()
    }
    const move = (event: PointerEvent) => {
      if (!source.contains(event.target as Node)) return
      point = { x: event.clientX, y: event.clientY }
      position()
    }
    const keydown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        // When a dialog (such as the accessibility menu) is open, Escape closes
        // that dialog first and leaves the magnifier running.
        if (document.querySelector('[role="dialog"]')) return
        setActive(false)
        return
      }
      if (!(document.activeElement instanceof HTMLElement) || !document.activeElement.hasAttribute('data-magnifier-control')) return
      const movement: Record<string, [number, number]> = { ArrowLeft: [-30, 0], ArrowRight: [30, 0], ArrowUp: [0, -30], ArrowDown: [0, 30] }
      const direction = movement[event.key]
      if (!direction) return
      event.preventDefault()
      point = { x: Math.max(0, Math.min(window.innerWidth, point.x + direction[0])), y: Math.max(0, Math.min(window.innerHeight, point.y + direction[1])) }
      position()
    }
    const observer = new MutationObserver(scheduleUpdate)
    observer.observe(source, { attributes: true, childList: true, characterData: true, subtree: true })
    updateMirror()
    document.addEventListener('pointermove', move)
    document.addEventListener('pointerdown', move)
    document.addEventListener('keydown', keydown, true)
    source.addEventListener('input', scheduleUpdate)
    source.addEventListener('change', scheduleUpdate)
    window.addEventListener('scroll', onScroll, true)
    window.addEventListener('resize', scheduleUpdate)
    return () => {
      observer.disconnect()
      cancelAnimationFrame(frame)
      document.removeEventListener('pointermove', move)
      document.removeEventListener('pointerdown', move)
      document.removeEventListener('keydown', keydown, true)
      source.removeEventListener('input', scheduleUpdate)
      source.removeEventListener('change', scheduleUpdate)
      window.removeEventListener('scroll', onScroll, true)
      window.removeEventListener('resize', scheduleUpdate)
      mirror.replaceChildren()
    }
  }, [active, setActive, sourceRef])

  if (!active) return null
  return <div ref={lensRef} aria-hidden="true" inert data-magnifier-lens className="pointer-events-none fixed z-50 overflow-hidden rounded-full border-4 border-primary bg-background shadow-xl"><div ref={mirrorRef} className="absolute left-0 top-0 origin-top-left" /></div>
}
