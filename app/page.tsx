import { cms } from '@/lib/cms'
import { KlaroDashboard } from '@/components/klaro-dashboard'

export default async function Page() {
  const entries = await cms.getEntries('services')
  const services = entries.map(({ slug, data }) => ({ slug, ...data }))
  return <KlaroDashboard services={services} />
}
