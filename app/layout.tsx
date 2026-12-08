import type { Metadata, Viewport } from 'next'
import { Nunito } from 'next/font/google'
import './globals.css'

const nunito = Nunito({ subsets: ['latin'], variable: '--font-nunito' })

const title = 'Klaro | Your e-Gov, made clear'
const description = 'Find Philippine government services, understand what to prepare, and show staff what you need. In English and Filipino.'

export const metadata: Metadata = {
  metadataBase: new URL(process.env.VERCEL_PROJECT_PRODUCTION_URL ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}` : 'https://build-klaro-app.vercel.app'),
  title,
  description,
  applicationName: 'Klaro',
  openGraph: { title, description, siteName: 'Klaro', locale: 'en_PH', alternateLocale: ['fil_PH'], type: 'website' },
  twitter: { card: 'summary_large_image', title, description },
}

export const viewport: Viewport = { themeColor: '#f2f6fc' }

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" className="bg-background">
      <body className={`${nunito.variable} font-sans antialiased`}>{children}</body>
    </html>
  )
}
