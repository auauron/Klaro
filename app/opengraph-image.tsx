import { readFile } from 'node:fs/promises'
import { join } from 'node:path'
import { ImageResponse } from 'next/og'

// The preview card shown when someone shares a Klaro link on Messenger, Facebook or Viber.
export const alt = 'Klaro: Your Service Beyond Words.'
export const size = { width: 1200, height: 630 }
export const contentType = 'image/png'

export default async function OpenGraphImage() {
  const logo = await readFile(join(process.cwd(), 'public/klaro-logo.jpg'))
  const logoSrc = `data:image/jpeg;base64,${logo.toString('base64')}`
  return new ImageResponse(
    (
      <div style={{ width: '100%', height: '100%', display: 'flex', flexDirection: 'column', justifyContent: 'center', padding: 80, background: '#1157ba', color: '#ffffff' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 32 }}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={logoSrc} width={160} height={160} style={{ borderRadius: 80 }} alt="" />
          <div style={{ display: 'flex', fontSize: 120, fontWeight: 900 }}>
            klaro<span style={{ color: '#f7c94e' }}>.</span>
          </div>
        </div>
        <div style={{ marginTop: 40, fontSize: 56, fontWeight: 700 }}>Your Service Beyond Words.</div>
        <div style={{ marginTop: 20, fontSize: 30, opacity: 0.9 }}>Find services. Understand requirements. Follow the official steps.</div>
      </div>
    ),
    size,
  )
}
