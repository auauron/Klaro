import type { Metadata } from 'next'
import { cms } from '@/lib/cms'
import { CommunicationBoard } from '@/components/communication-board'

export const metadata: Metadata = { title: 'Express your need | KlaroPH' }

export default async function Page() {
  const entries = await cms.getEntries('services')
  const services = entries
    .map(({ slug, data }) => ({ slug, ...data }))
    .sort((a, b) => a.title.localeCompare(b.title))
  return <CommunicationBoard services={services} asPage />
}
