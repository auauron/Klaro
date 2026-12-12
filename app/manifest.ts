import type { MetadataRoute } from 'next'

// Lets people install KlaroPH on their phone ("Add to Home Screen"), with its
// own icon and window. It does not make the app work offline.
export default function manifest(): MetadataRoute.Manifest {
  return {
    name: 'KlaroPH: Your Service Beyond Words.',
    short_name: 'KlaroPH',
    description: 'Discover, understand and access Philippine government services, with accessibility tools in English and Filipino.',
    id: '/',
    start_url: '/',
    scope: '/',
    display: 'standalone',
    orientation: 'portrait',
    background_color: '#f6f2e8',
    theme_color: '#1157ba',
    lang: 'en-PH',
    categories: ['government', 'utilities', 'accessibility'],
    icons: [
      { src: '/icons/icon-192.png', sizes: '192x192', type: 'image/png', purpose: 'any' },
      { src: '/icons/icon-512.png', sizes: '512x512', type: 'image/png', purpose: 'any' },
      { src: '/icons/maskable-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
    ],
  }
}
