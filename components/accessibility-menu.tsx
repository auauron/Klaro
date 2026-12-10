'use client'

import { copy } from './klaro-copy'
import { useKlaroSettings } from './settings-provider'
import { SettingsControls } from './settings-controls'
import { Drawer } from './drawer'

/** Every accessibility setting in a panel that slides in from the right, on any page. */
export function AccessibilityPanel({ onClose }: { onClose: () => void }) {
  const { language } = useKlaroSettings()
  const t = copy[language]
  return (
    <Drawer side="right" title={t.accessibilityTitle} titleId="accessibility-menu-title" closeLabel={t.closeMenu} onClose={onClose}>
      <SettingsControls idPrefix="menu" />
    </Drawer>
  )
}
