import type { Metadata } from 'next'
import { cms } from '@/lib/cms'
import { NotesPage } from '@/components/notes-page'

export const metadata: Metadata = { title: 'Important notes | KlaroPH' }

export default async function Page() {
  const entries = await cms.getEntries('services')
  const services = entries.map(({ slug, data }) => ({ slug, ...data }))
  return <NotesPage services={services} />
}
