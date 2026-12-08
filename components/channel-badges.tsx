import { Building2, ExternalLink, Globe, Phone, type LucideIcon } from 'lucide-react'
import type { Channel } from '@/lib/service-schema'
import { copy, type Language } from './klaro-copy'

export const channelIcons: Record<Channel, LucideIcon> = {
  online: Globe,
  portal: ExternalLink,
  office: Building2,
  contact: Phone,
}

/** Labels that say how a service is completed: online, on a portal, at an office, or by contacting the office. */
export function ChannelBadges({ channels, language, className = '' }: { channels: Channel[]; language: Language; className?: string }) {
  const t = copy[language]
  return (
    <ul className={`flex flex-wrap gap-2 ${className}`}>
      {channels.map(channel => {
        const Icon = channelIcons[channel]
        return (
          <li key={channel} className="inline-flex items-center gap-1.5 rounded-full border border-border bg-background px-3 py-1 text-sm font-extrabold">
            <Icon size={16} aria-hidden="true" className="text-primary" />
            {t.channelLabels[channel]}
          </li>
        )
      })}
    </ul>
  )
}
