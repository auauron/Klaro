import type { Metadata } from 'next'
import { cms } from '@/lib/cms'
import { ServiceDirectory } from '@/components/service-directory'

export const metadata: Metadata = { title: 'National Services | KlaroPH' }

export default async function Page() {
  const entries = await cms.getEntries('services')
  const services = entries
    .map(({ slug, data }) => ({ slug, ...data }))
    .filter(service => service.level === 'National')
    .sort((a, b) => a.title.localeCompare(b.title))
  return <ServiceDirectory services={services} level="National" />
}
