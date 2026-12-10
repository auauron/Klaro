import { ArrowRight, Phone } from 'lucide-react'
import type { Service } from '@/lib/service-schema'
import { copy, type Language } from './klaro-copy'

/**
 * The clear next step for a service: the official portal, a tap-to-call link,
 * or guidance text. Klaro points to official channels; it never processes the
 * transaction itself.
 */
export function ServiceAction({ service, language, className = '' }: { service: Service; language: Language; className?: string }) {
  const t = copy[language]
  if (service.source) {
    return (
      <a href={service.source} target="_blank" rel="noopener noreferrer" className={`inline-flex min-h-12 items-center gap-2 rounded-xl bg-primary px-5 py-3 font-extrabold text-primary-foreground ${className}`}>
        {service.action} <ArrowRight size={18} aria-hidden="true" />
        <span className="sr-only"> ({t.newTab})</span>
      </a>
    )
  }
  if (service.phone) {
    return (
      <a href={`tel:${service.phone}`} className={`inline-flex min-h-12 items-center gap-2 rounded-xl bg-primary px-5 py-3 font-extrabold text-primary-foreground ${className}`}>
        <Phone size={18} aria-hidden="true" /> {service.action}
      </a>
    )
  }
  return <p className={`font-extrabold text-primary ${className}`}>{service.action}</p>
}
