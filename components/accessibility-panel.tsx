'use client'

import { copy } from './klaro-copy'
import { useKlaroSettings } from './settings-provider'
import { QuickSettings } from './quick-settings'
import { Drawer } from './drawer'

/**
 * "Make it yours": the accessibility settings, opened from the yellow
 * Accessibility button in the top bar of every page. A bottom sheet on
 * phones, a panel from the right on wider screens. Changes apply straight
 * away, so people can see the page behind it change and close it whenever
 * they are happy. Voice and speed are on the full Accessibility page.
 */
export function AccessibilityPanel({ onClose }: { onClose: () => void }) {
  const { language } = useKlaroSettings()
  const t = copy[language]
  return (
    <Drawer ink side="right" sheet title={t.makeItYours} intro={t.makeItYoursText} titleId="accessibility-panel-title" closeLabel={t.closeMenu} closeText={t.close} onClose={onClose}>
      <QuickSettings variant="panel" idPrefix="panel" onNavigate={onClose} />
    </Drawer>
  )
}
