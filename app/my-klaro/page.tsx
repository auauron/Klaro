import type { Metadata } from 'next'
import { cms } from '@/lib/cms'
import { MyKlaro } from '@/components/my-klaro'

export const metadata: Metadata = { title: 'My KlaroPH | KlaroPH' }

export default async function Page() {
  const entries = await cms.getEntries('services')
  const services = entries
    .map(({ slug, data }) => ({ slug, ...data }))
    .sort((a, b) => a.title.localeCompare(b.title))
  return <MyKlaro services={services} />
}
