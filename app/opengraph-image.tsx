import { readFile } from 'node:fs/promises'
import { join } from 'node:path'
import { ImageResponse } from 'next/og'

// The preview card shown when someone shares a KlaroPH link on Messenger, Facebook or Viber.
export const alt = 'KlaroPH: Service Beyond Words.'
export const size = { width: 1200, height: 630 }
export const contentType = 'image/png'

export default async function OpenGraphImage() {
  const wordmark = await readFile(join(process.cwd(), 'public/klaro-text-with-tagline.png'))
  const src = `data:image/png;base64,${wordmark.toString('base64')}`
  const stripes = ['#1565f0', '#ffbf00', '#e8161f', '#1157ba']
  return new ImageResponse(
    (
      <div style={{ width: '100%', height: '100%', display: 'flex', flexDirection: 'column', background: '#ffffff' }}>
        <div style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={src} width={1000} height={530} alt="" />
        </div>
        <div style={{ display: 'flex', height: 24 }}>
          {stripes.map(color => <div key={color} style={{ flex: 1, background: color }} />)}
        </div>
      </div>
    ),
    size,
  )
}
