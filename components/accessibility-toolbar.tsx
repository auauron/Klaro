'use client'

import { Accessibility, Contrast, Languages, ZoomIn } from 'lucide-react'

export type Language = 'en' | 'fil'
export type ContrastMode = 'standard' | 'soft' | 'high'

export function AccessibilityToolbar({ language, setLanguage, contrast, setContrast, zoom, setZoom, magnifier, setMagnifier }: {
  language: Language; setLanguage: (language: Language) => void
  contrast: ContrastMode; setContrast: (contrast: ContrastMode) => void
  zoom: number; setZoom: (zoom: number) => void
  magnifier: boolean; setMagnifier: (active: boolean) => void
}) {
  const fil = language === 'fil'
  const label = 'text-xs font-extrabold uppercase tracking-wide text-muted-foreground'
  const select = 'min-h-10 rounded-lg border border-border bg-card px-3 text-sm font-bold text-foreground'
  return <section aria-label={fil ? 'Mga opsyon sa accessibility' : 'Accessibility options'} className="relative z-10 border-b border-border bg-card px-4 py-3 text-foreground shadow-sm sm:px-6">
    <div className="mx-auto flex max-w-7xl flex-wrap items-center gap-x-6 gap-y-3">
      <div className="flex items-center gap-2 font-black text-primary"><Accessibility size={20} aria-hidden="true" /><span>{fil ? 'Accessibility' : 'Accessibility'}</span></div>
      <div className="flex flex-wrap items-end gap-3 sm:gap-4">
        <label className="flex flex-col gap-1"><span className={label}><Languages size={14} className="mr-1 inline" aria-hidden="true" />{fil ? 'Wika' : 'Language'}</span><select className={select} value={language} onChange={e => setLanguage(e.target.value as Language)}><option value="en">English</option><option value="fil">Filipino</option></select></label>
        <label className="flex flex-col gap-1"><span className={label}><Contrast size={14} className="mr-1 inline" aria-hidden="true" />{fil ? 'Contrast' : 'Contrast'}</span><select className={select} value={contrast} onChange={e => setContrast(e.target.value as ContrastMode)}><option value="standard">{fil ? 'Karaniwan' : 'Standard'}</option><option value="soft">{fil ? 'Mas banayad' : 'Lower contrast'}</option><option value="high">{fil ? 'Mataas na contrast' : 'High contrast'}</option></select></label>
        <label className="flex flex-col gap-1"><span className={label}><ZoomIn size={14} className="mr-1 inline" aria-hidden="true" />{fil ? 'Laki ng pahina' : 'Page zoom'}</span><span className="relative inline-flex"><ZoomIn size={16} className="pointer-events-none absolute left-3 top-1/2 z-10 -translate-y-1/2 text-muted-foreground" aria-hidden="true" /><select className={select} style={{ paddingLeft: '32px', paddingRight: '11px' }} value={zoom} onChange={e => setZoom(Number(e.target.value))}>{[50, 60, 75, 90, 100, 110, 125, 150, 175, 200, 250, 300, 400].map(value => <option value={value} key={value}>{value}%</option>)}</select></span></label>
        <button type="button" data-magnifier-control aria-pressed={magnifier} aria-describedby={magnifier ? 'magnifier-help' : undefined} onClick={() => setMagnifier(!magnifier)} className={`inline-flex min-h-10 items-center gap-2 rounded-lg border border-primary px-3 text-sm font-extrabold ${magnifier ? 'bg-primary text-primary-foreground' : 'bg-card text-primary'}`}><ZoomIn size={18} aria-hidden="true" />{fil ? 'Magnifier' : 'Magnifier'}</button>
        <button type="button" onClick={() => { setContrast('standard'); setZoom(100); setMagnifier(false) }} className="min-h-10 rounded-lg px-3 text-sm font-extrabold text-primary underline underline-offset-4">{fil ? 'Ibalik sa dati' : 'Reset display'}</button>
        {magnifier && <p id="magnifier-help" role="status" className="basis-full text-sm font-bold text-muted-foreground">{fil ? 'Ituro o pindutin ang lugar na gustong palakihin. Habang nakapokus sa Magnifier, gamitin ang mga arrow key; Escape upang isara.' : 'Point or touch where you want to enlarge. With Magnifier focused, use arrow keys to move; press Escape to close.'}</p>}
      </div>
    </div>
  </section>
}
