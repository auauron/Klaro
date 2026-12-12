import Link from 'next/link'
import { ArrowRight, type LucideIcon } from 'lucide-react'

/** A large colored link to one of KlaroPH's tools, with an icon, a short description and a clear action. */
export function FeatureCard({ href, icon: Icon, tone, title, text, action, extra }: {
  href: string
  icon: LucideIcon
  tone: string
  title: string
  text: string
  action: string
  extra?: string
}) {
  return (
    <Link href={href} className={`${tone} k-card k-lift group flex h-full flex-col items-start gap-3 rounded-3xl bg-tone-soft p-4 @2xl:p-5`}>
      <span className="k-line flex h-12 w-12 items-center justify-center rounded-2xl bg-tone text-tone-on @2xl:h-14 @2xl:w-14"><Icon size={26} aria-hidden="true" /></span>
      <span className="text-xl font-black">{title}</span>
      {extra && <span className="font-black text-tone">{extra}</span>}
      <span className="flex-1 text-foreground">{text}</span>
      <span className="k-btn inline-flex min-h-12 items-center gap-2 rounded-xl bg-tone px-4 font-extrabold text-tone-on">
        {action} <ArrowRight size={18} aria-hidden="true" className="transition group-hover:translate-x-1" />
      </span>
    </Link>
  )
}
