import { ExternalLink, Phone } from 'lucide-react'
import type { Service } from '@/lib/service-schema'
import { copy, type Language } from './klaro-copy'

const button = 'inline-flex min-h-12 items-center justify-center gap-2 rounded-xl bg-tone px-5 py-3 font-extrabold text-tone-on shadow-sm transition hover:brightness-110'

/**
 * The clear next step for a service: the official portal (blue) or a
 * tap-to-call link (teal), or guidance text. KlaroPH points to official
 * channels; it never processes the transaction itself.
 */
export function ServiceAction({ service, language, className = '' }: { service: Service; language: Language; className?: string }) {
  const t = copy[language]
  if (service.source) {
    return (
      <a href={service.source} target="_blank" rel="noopener noreferrer" className={`tone-blue ${button} ${className}`}>
        {service.action} <ExternalLink size={18} aria-hidden="true" />
        <span className="sr-only"> ({t.newTab})</span>
      </a>
    )
  }
  if (service.phone) {
    return (
      <a href={`tel:${service.phone}`} className={`tone-teal ${button} ${className}`}>
        <Phone size={18} aria-hidden="true" /> {service.action}
      </a>
    )
  }
  return <p className={`font-extrabold text-primary ${className}`}>{service.action}</p>
}
