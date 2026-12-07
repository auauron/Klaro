import { ArrowRight } from 'lucide-react'
import { copy } from './klaro-copy'
import type { Language } from './accessibility-toolbar'

export type ServiceDetails = {
  scope?: string
  checked?: string
  eligibility?: string[]
  requirements?: string[]
  steps?: string[]
  fees?: string
  original?: string
  sources?: { label: string; url: string }[]
}

function DetailList({ title, items, ordered = false }: { title: string; items?: string[]; ordered?: boolean }) {
  if (!items?.length) return null
  const List = ordered ? 'ol' : 'ul'
  return <section className="mt-5"><h3 className="font-extrabold">{title}</h3><List className={`mt-2 flex flex-col gap-2 pl-5 text-sm leading-relaxed text-foreground ${ordered ? 'list-decimal' : 'list-disc'}`}>{items.map(item => <li key={item}>{item}</li>)}</List></section>
}

export function ServiceGuideDetails({ service, language }: { service: ServiceDetails; language: Language }) {
  if (!service.sources?.length) return null
  const t = copy[language]
  return <div className="mt-5 border-t border-border pt-5">
    {service.scope && <p className="text-sm font-extrabold text-primary">{t.scope}: {service.scope}</p>}
    {service.checked && <p className="mt-1 text-sm text-muted-foreground">{t.checked}: {service.checked}</p>}
    <DetailList title={t.applies} items={service.eligibility} />
    <DetailList title={t.prepare} items={service.requirements} />
    <DetailList title={t.steps} items={service.steps} ordered />
    {service.fees && <section className="mt-5"><h3 className="font-extrabold">{t.fees}</h3><p className="mt-2 text-sm leading-relaxed">{service.fees}</p></section>}
    {service.original && <section className="mt-5 rounded-2xl bg-muted p-4"><h3 className="font-extrabold">{t.sourceText}</h3><blockquote lang="en" className="mt-2 text-sm leading-relaxed">“{service.original}”</blockquote><p className="mt-2 text-sm text-muted-foreground">{t.excerpt} <span lang="en">{service.sources[0].label}</span>.</p></section>}
    <section className="mt-5"><h3 className="font-extrabold">{t.sources}</h3><ul className="mt-2 flex flex-col gap-2">{service.sources.map(source => <li key={source.url}><a href={source.url} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 text-sm font-bold text-primary underline underline-offset-2"><span lang="en">{source.label}</span> <ArrowRight size={15} aria-hidden="true" /><span className="sr-only"> ({t.newTab})</span></a></li>)}</ul></section>
  </div>
}
