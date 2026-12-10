import type { Language } from './klaro-copy'

/** A date from the guides (YYYY-MM-DD) written out in full, e.g. "December 8, 2026". */
export function formatDate(value: string, language: Language) {
  return new Intl.DateTimeFormat(language === 'fil' ? 'fil-PH' : 'en-PH', { dateStyle: 'long', timeZone: 'UTC' }).format(new Date(`${value}T00:00:00Z`))
}
