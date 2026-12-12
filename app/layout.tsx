import type { Metadata, Viewport } from 'next'
import { Nunito, Space_Mono } from 'next/font/google'
import './globals.css'
import { SettingsProvider } from '@/components/settings-provider'
import { SpeechProvider } from '@/components/speech-provider'
import { AppShell } from '@/components/app-shell'
import { PwaRegister } from '@/components/pwa-register'

const nunito = Nunito({ subsets: ['latin'], variable: '--font-nunito' })
// Only for small capital labels, like the print on a form or queue ticket.
const spaceMono = Space_Mono({ subsets: ['latin'], weight: '700', variable: '--font-space-mono' })

const title = 'KlaroPH | Your Service Beyond Words.'
const description = 'Discover, understand and access Philippine government services with simple language, visual guides and accessibility tools. In English and Filipino.'

export const metadata: Metadata = {
  metadataBase: new URL(process.env.VERCEL_PROJECT_PRODUCTION_URL ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}` : 'https://build-klaro-app.vercel.app'),
  title,
  description,
  applicationName: 'KlaroPH',
  // iPhone: Share, then Add to Home Screen opens KlaroPH in its own window.
  appleWebApp: { capable: true, title: 'KlaroPH', statusBarStyle: 'default' },
  openGraph: { title, description, siteName: 'KlaroPH', locale: 'en_PH', alternateLocale: ['fil_PH'], type: 'website' },
  twitter: { card: 'summary_large_image', title, description },
}

// The browser bar matches the page background in each appearance.
export const viewport: Viewport = {
  themeColor: [
    { media: '(prefers-color-scheme: light)', color: '#f6f2e8' },
    { media: '(prefers-color-scheme: dark)', color: '#0d1525' },
  ],
}

/**
 * Runs before the page is first painted, so a returning visitor never sees a
 * flash of the wrong theme, contrast or text size. It reads the same saved
 * settings as useSettings (components/hooks.ts) and follows the same rules;
 * React takes over once the page has loaded.
 */
const startupScript = `(function () {
  try {
    var root = document.documentElement;
    var saved = {};
    try { saved = JSON.parse(localStorage.getItem('klaro-settings') || '{}') || {}; } catch (e) {}
    var media = function (query) { return window.matchMedia && window.matchMedia(query).matches; };
    var theme = saved.theme === 'light' || saved.theme === 'dark' ? saved.theme : (media('(prefers-color-scheme: dark)') ? 'dark' : 'light');
    root.dataset.theme = theme;
    root.style.colorScheme = theme;
    var contrast = saved.contrast === 'soft' ? 'low' : saved.contrast;
    var modes = ['standard', 'high', 'low', 'protanopia', 'deuteranopia', 'tritanopia', 'grayscale'];
    root.dataset.contrast = modes.indexOf(contrast) >= 0 ? contrast : (media('(prefers-contrast: more)') ? 'high' : 'standard');
    var size = saved.textSize === 175 ? 170 : saved.textSize;
    if ([125, 150, 170, 200].indexOf(size) >= 0) {
      root.style.fontSize = size + '%';
      root.style.setProperty('--text-scale', String(size / 100));
    }
    if (saved.language === 'fil') root.lang = 'fil';
  } catch (e) {}
})();`

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    // The start-up script sets the theme, contrast and size on <html> before React loads.
    <html lang="en" className="bg-background" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: startupScript }} />
      </head>
      <body className={`${nunito.variable} ${spaceMono.variable} font-sans antialiased`}>
        <SettingsProvider>
          <SpeechProvider>
            <AppShell>{children}</AppShell>
            <PwaRegister />
          </SpeechProvider>
        </SettingsProvider>
      </body>
    </html>
  )
}
