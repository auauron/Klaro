'use client'

import Link from 'next/link'
import { Maximize2 } from 'lucide-react'
import { copy } from './klaro-copy'
import { useKlaroSettings } from './settings-provider'
import { SettingsControls } from './settings-controls'
import { Drawer } from './drawer'

/**
 * Every accessibility setting in a panel: from the right on wider screens, a
 * bottom sheet on phones. Changes apply straight away, so people can see the
 * page behind it change and close it whenever they are happy.
 */
export function AccessibilityPanel({ onClose }: { onClose: () => void }) {
  const { language } = useKlaroSettings()
  const t = copy[language]
  return (
    <Drawer side="right" sheet title={t.accessibilityTitle} titleId="accessibility-panel-title" closeLabel={t.closeMenu} closeText={t.close} onClose={onClose}>
      <SettingsControls idPrefix="panel" layout="panel" />
      <Link href="/accessibility" onClick={onClose} className="mt-4 inline-flex min-h-11 items-center gap-2 font-extrabold text-primary underline underline-offset-4">
        <Maximize2 size={16} aria-hidden="true" /> {t.fullPage}
      </Link>
    </Drawer>
  )
}
