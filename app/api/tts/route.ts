import { z } from 'zod'
import { MsEdgeTTS, OUTPUT_FORMAT } from 'msedge-tts'

export const runtime = 'nodejs'

/**
 * Natural read-aloud voices (Microsoft's Philippine neural voices). Browsers on
 * most computers have no Filipino voice and read Filipino with an English one,
 * so the app asks this route first and only falls back to the browser's own
 * voices when it fails.
 *
 * With AZURE_SPEECH_KEY and AZURE_SPEECH_REGION set, the official Azure Speech
 * service is used. Without them, the same voices come from the free service
 * behind Microsoft Edge's Read Aloud (no account needed, but it is not an
 * official API and could stop working).
 */

const voices = {
  en: { female: 'en-PH-RosaNeural', male: 'en-PH-JamesNeural', lang: 'en-PH' },
  fil: { female: 'fil-PH-BlessicaNeural', male: 'fil-PH-AngeloNeural', lang: 'fil-PH' },
} as const

const request = z.object({
  text: z.string().trim().min(1).max(1500),
  language: z.enum(['en', 'fil']),
  gender: z.enum(['female', 'male']),
  rate: z.number().min(0.5).max(2),
})

function config() {
  const key = process.env.AZURE_SPEECH_KEY
  const region = process.env.AZURE_SPEECH_REGION
  return key && region ? { key, region } : null
}

const escapeXml = (text: string) =>
  text.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&apos;')

/** Lets the app know natural voices can be asked for. */
export function GET() {
  return Response.json({ available: true })
}

/** The free Edge Read Aloud voices, collected into one MP3. */
async function edgeSpeech(voice: string, text: string, rate: number) {
  const tts = new MsEdgeTTS()
  try {
    await tts.setMetadata(voice, OUTPUT_FORMAT.AUDIO_24KHZ_48KBITRATE_MONO_MP3)
    const { audioStream } = tts.toStream(escapeXml(text), { rate })
    const parts: Buffer[] = []
    await new Promise<void>((resolve, reject) => {
      const timer = setTimeout(() => reject(new Error('timeout')), 15000)
      audioStream.on('data', (part: Buffer) => parts.push(part))
      audioStream.on('end', () => { clearTimeout(timer); resolve() })
      audioStream.on('close', () => { clearTimeout(timer); resolve() })
      audioStream.on('error', error => { clearTimeout(timer); reject(error) })
    })
    const audio = Buffer.concat(parts)
    if (!audio.length) throw new Error('empty audio')
    return audio
  } finally {
    tts.close()
  }
}

const audioHeaders = { 'Content-Type': 'audio/mpeg', 'Cache-Control': 'private, max-age=86400' }

export async function POST(req: Request) {
  const parsed = request.safeParse(await req.json().catch(() => null))
  if (!parsed.success) return Response.json({ error: 'Invalid request.' }, { status: 400 })
  const { text, language, gender, rate } = parsed.data
  const voice = voices[language]

  const azure = config()
  if (!azure) {
    try {
      return new Response(new Uint8Array(await edgeSpeech(voice[gender], text, rate)), { headers: audioHeaders })
    } catch (error) {
      console.error('Edge speech failed', error)
      return Response.json({ error: 'The voice service did not respond.' }, { status: 502 })
    }
  }

  const ssml =
    `<speak version="1.0" xmlns="http://www.w3.org/2001/10/synthesis" xml:lang="${voice.lang}">` +
    `<voice name="${voice[gender]}"><prosody rate="${rate.toFixed(2)}">${escapeXml(text)}</prosody></voice></speak>`

  const response = await fetch(`https://${azure.region}.tts.speech.microsoft.com/cognitiveservices/v1`, {
    method: 'POST',
    headers: {
      'Ocp-Apim-Subscription-Key': azure.key,
      'Content-Type': 'application/ssml+xml',
      'X-Microsoft-OutputFormat': 'audio-24khz-48kbitrate-mono-mp3',
      'User-Agent': 'klaroph',
    },
    body: ssml,
  })

  if (!response.ok) {
    console.error('Azure speech failed', response.status, await response.text().catch(() => ''))
    return Response.json({ error: 'The voice service did not respond.' }, { status: 502 })
  }

  return new Response(response.body, { headers: audioHeaders })
}
