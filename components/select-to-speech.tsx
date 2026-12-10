'use client'

import { useEffect } from 'react'
import { useKlaroSettings } from './settings-provider'
import { useKlaroSpeech } from './speech-provider'

const IGNORED = 'input, textarea, select, button, a, [contenteditable="true"], [data-no-select-speech]'

/**
 * When "Read selected text aloud" is on, selecting text anywhere on the page
 * reads it with the shared speech controls. Short pause lets the selection
 * settle after a double-click before reading.
 */
export function SelectToSpeech() {
  const { selectToSpeech } = useKlaroSettings()
  const speech = useKlaroSpeech()

  useEffect(() => {
    if (!selectToSpeech || !speech.supported) return
    let timer = 0
    let lastRead = ''

    const read = () => {
      const selection = window.getSelection()
      if (!selection || selection.isCollapsed) return
      const text = selection.toString().trim()
      if (!text || text === lastRead) return
      const anchor = selection.anchorNode
      const element = anchor instanceof Element ? anchor : anchor?.parentElement
      if (element?.closest(IGNORED)) return
      lastRead = text
      speech.play(text.slice(0, 4000))
    }

    const queue = (event: Event) => {
      const target = event.target
      if (target instanceof Element && target.closest(IGNORED)) return
      if (event instanceof KeyboardEvent && !event.shiftKey && event.key !== 'Shift') return
      window.clearTimeout(timer)
      timer = window.setTimeout(read, 300)
    }

    document.addEventListener('pointerup', queue)
    document.addEventListener('keyup', queue)
    return () => {
      window.clearTimeout(timer)
      document.removeEventListener('pointerup', queue)
      document.removeEventListener('keyup', queue)
    }
  }, [selectToSpeech, speech])

  return null
}
