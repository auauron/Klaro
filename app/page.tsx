import { cms } from '@/lib/cms'
import { HomeDashboard } from '@/components/home-dashboard'

export default async function Page() {
  const entries = await cms.getEntries('services')
  const services = entries
    .map(({ slug, data }) => ({ slug, ...data }))
    .sort((a, b) => a.title.localeCompare(b.title))
  return <HomeDashboard services={services} />
}
