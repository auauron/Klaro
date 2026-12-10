import { z } from 'zod'

// Only https links are allowed, so a typo or a bad edit can't add an unsafe link.
const httpsUrl = z.url({ protocol: /^https$/ })

// How a citizen completes the service. Shown as labels on each card and guide.
export const channels = ['online', 'portal', 'office', 'contact'] as const
export type Channel = (typeof channels)[number]

// Text that has a Filipino version. Anything left out falls back to English.
const translatable = {
  title: z.string(),
  office: z.string(),
  description: z.string(),
  action: z.string(),
  scope: z.string().optional(),
  eligibility: z.array(z.string()).optional(),
  requirements: z.array(z.string()).optional(),
  steps: z.array(z.string()).optional(),
  fees: z.string().optional(),
  // The main amounts from the fees text, shown as large price tags. Only
  // amounts the official source states; the fees text stays the full answer.
  prices: z.array(z.object({ label: z.string(), amount: z.string() })).optional(),
  // A short plain-language version, written from the official details and checked by a person.
  simple: z.array(z.string()).optional(),
  // Questions a citizen can show to staff for this service.
  phrases: z.array(z.string()).optional(),
  // A note shown when local details still need to be confirmed.
  notice: z.string().optional(),
}

export const serviceSchema = z.object({
  ...translatable,
  level: z.enum(['National', 'Local']),
  category: z.enum(['Civil registry', 'Health', 'IDs and licenses', 'Clearances and certificates']),
  location: z.string().optional(),
  channels: z.array(z.enum(channels)).min(1),
  // Other words people search with, such as old agency names or Filipino terms.
  keywords: z.array(z.string()).optional(),
  source: httpsUrl.optional(),
  // A phone number to call, written for a tel: link. A comma waits, then dials the local extension: '+63333331111,812'.
  phone: z.string().regex(/^\+\d{8,15}(,\d{1,6})?$/).optional(),
  checked: z.iso.date().optional(),
  // How far the guide can be trusted, shown as a label on the guide:
  // verified = checked against the official sources listed below;
  // needs-confirmation = not yet confirmed with the office (e.g. local requirements);
  // not-verified = no check recorded. A guide with no status counts as not verified.
  verification: z.enum(['verified', 'needs-confirmation', 'not-verified']).optional(),
  original: z.string().optional(),
  // Official government sources only.
  sources: z.array(z.object({ label: z.string(), url: httpsUrl })).optional(),
  // News reports used for context. Never shown as official sources.
  news: z.array(z.object({ label: z.string(), url: httpsUrl })).optional(),
  filipino: z.object(translatable).partial().extend({ title: z.string(), office: z.string(), description: z.string(), action: z.string() }).optional(),
})

export type ServiceData = z.infer<typeof serviceSchema>
export type Service = ServiceData & { slug: string }
