import { Building, Globe } from 'lucide-react'
import type { Service } from '@/lib/service-schema'
import { copy, type Language } from './klaro-copy'

/**
 * Says at a glance whether a service can be done online, needs an office
 * visit, or both. Written out in words, never shown by color alone.
 */
export function ChannelTags({ service, language, className = '' }: { service: Pick<Service, 'channels'>; language: Language; className?: string }) {
  const t = copy[language]
  const tags = [
    service.channels.includes('online') && { key: 'online', icon: Globe, label: t.tagOnline },
    service.channels.includes('office') && { key: 'office', icon: Building, label: t.tagOffice },
  ].filter(Boolean) as { key: string; icon: typeof Globe; label: string }[]
  if (!tags.length) return null
  return (
    <>
      {tags.map(({ key, icon: Icon, label }) => (
        <span key={key} className={`inline-flex w-fit items-center gap-1.5 rounded-lg border-2 border-[var(--ink-line)] bg-card px-2 py-0.5 text-xs font-extrabold text-foreground ${className}`}>
          <Icon size={12} aria-hidden="true" /> {label}
        </span>
      ))}
    </>
  )
}
