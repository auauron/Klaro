import type { Metadata, Viewport } from 'next'
import { Nunito } from 'next/font/google'
import './globals.css'

const nunito = Nunito({ subsets: ['latin'], variable: '--font-nunito' })

export const metadata: Metadata = {
  title: 'Klaro | Your e-Gov, made clear',
  description: 'A clearer way to find public services and communicate your needs.',
}
export const viewport: Viewport = { themeColor: '#f3f7fc' }

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="en" className="bg-background"><body className={`${nunito.variable} font-sans antialiased`}>{children}</body></html>
}
