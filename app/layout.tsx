import type { Metadata, Viewport } from 'next'
import { Nunito } from 'next/font/google'
import './globals.css'
import { SettingsProvider } from '@/components/settings-provider'
import { SpeechProvider } from '@/components/speech-provider'
import { AppShell } from '@/components/app-shell'

const nunito = Nunito({ subsets: ['latin'], variable: '--font-nunito' })

const title = 'Klaro | Your Service Beyond Words.'
const description = 'Discover, understand and access Philippine government services with simple language, visual guides and accessibility tools. In English and Filipino.'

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
      <body className={`${nunito.variable} font-sans antialiased`}>
        <SettingsProvider>
          <SpeechProvider>
            <AppShell>{children}</AppShell>
          </SpeechProvider>
        </SettingsProvider>
      </body>
    </html>
  )
}
