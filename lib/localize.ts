import type { Language } from '@/components/klaro-copy'
import type { Service } from './service-schema'

/** Show the Filipino text of a guide where it exists; anything missing stays in English. */
export function localize(service: Service, language: Language): Service {
  if (language !== 'fil' || !service.filipino) return service
  const fil = Object.fromEntries(Object.entries(service.filipino).filter(([, value]) => value !== undefined))
  return { ...service, ...fil }
}
