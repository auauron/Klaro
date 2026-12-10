import type { Metadata } from 'next'
import { DisplaySettings } from '@/components/display-settings'

export const metadata: Metadata = { title: 'Accessibility Settings | KlaroPH' }

export default function Page() {
  return <DisplaySettings />
}
