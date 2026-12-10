import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { cms } from '@/lib/cms'
import { ServicePage } from '@/components/service-page'

type Params = { params: Promise<{ slug: string }> }

// Only the guides that exist are built; anything else is a 404.
export const dynamicParams = false

export async function generateStaticParams() {
  const slugs = await cms.getEntrySlugs('services')
  return slugs.map(slug => ({ slug }))
}

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const { slug } = await params
  const entry = await cms.getEntry('services', slug)
  if (!entry) return {}
  return { title: `${entry.data.title} | KlaroPH`, description: entry.data.description }
}

export default async function Page({ params }: Params) {
  const { slug } = await params
  const entry = await cms.getEntry('services', slug)
  if (!entry) notFound()
  return <ServicePage service={{ slug: entry.slug, ...entry.data }} />
}
