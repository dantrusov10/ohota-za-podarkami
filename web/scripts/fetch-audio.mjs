import https from 'node:https'
import http from 'node:http'
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const outDir = path.join(__dirname, '../public/audio')
fs.mkdirSync(outDir, { recursive: true })

function get(url) {
  return new Promise((resolve, reject) => {
    const lib = url.startsWith('https') ? https : http
    lib
      .get(url, { headers: { 'User-Agent': 'ohota-za-podarkami/1.0' } }, (res) => {
        if (res.statusCode >= 300 && res.statusCode < 400 && res.headers.location) {
          get(res.headers.location).then(resolve, reject)
          return
        }
        const chunks = []
        res.on('data', (c) => chunks.push(c))
        res.on('end', () => resolve({ status: res.statusCode, buf: Buffer.concat(chunks), headers: res.headers }))
      })
      .on('error', reject)
  })
}

async function download(url, name) {
  const { status, buf, headers } = await get(url)
  const type = headers['content-type'] || ''
  if (status !== 200 || buf.length < 1000) {
    throw new Error(`fail ${name}: ${status} ${type} ${buf.length}`)
  }
  const dest = path.join(outDir, name)
  fs.writeFileSync(dest, buf)
  console.log('ok', name, buf.length, type)
}

/** Generate tiny PCM WAV for SFX fallbacks */
function writeWav(name, samples, sampleRate = 22050) {
  const data = Buffer.alloc(44 + samples.length * 2)
  data.write('RIFF', 0)
  data.writeUInt32LE(36 + samples.length * 2, 4)
  data.write('WAVE', 8)
  data.write('fmt ', 12)
  data.writeUInt32LE(16, 16)
  data.writeUInt16LE(1, 20)
  data.writeUInt16LE(1, 22)
  data.writeUInt32LE(sampleRate, 24)
  data.writeUInt32LE(sampleRate * 2, 28)
  data.writeUInt16LE(2, 32)
  data.writeUInt16LE(16, 34)
  data.write('data', 36)
  data.writeUInt32LE(samples.length * 2, 40)
  for (let i = 0; i < samples.length; i++) {
    const s = Math.max(-1, Math.min(1, samples[i]))
    data.writeInt16LE((s * 32767) | 0, 44 + i * 2)
  }
  fs.writeFileSync(path.join(outDir, name), data)
  console.log('wav', name, samples.length)
}

function tone(freq, dur, gain = 0.25, sampleRate = 22050, type = 'sine') {
  const n = Math.floor(dur * sampleRate)
  const out = new Float64Array(n)
  for (let i = 0; i < n; i++) {
    const t = i / sampleRate
    const env = Math.min(1, i / (0.01 * sampleRate)) * Math.exp(-3.2 * t / dur)
    let v = Math.sin(2 * Math.PI * freq * t)
    if (type === 'tri') v = 1 - 4 * Math.abs(((t * freq) % 1) - 0.5)
    out[i] = v * gain * env
  }
  return out
}

function mix(...parts) {
  const len = Math.max(...parts.map((p) => p.length))
  const out = new Float64Array(len)
  for (const p of parts) {
    for (let i = 0; i < p.length; i++) out[i] += p[i]
  }
  return out
}

function offset(samples, delaySec, sampleRate = 22050) {
  const d = Math.floor(delaySec * sampleRate)
  const out = new Float64Array(samples.length + d)
  out.set(samples, d)
  return out
}

// Local SFX (always available, festive)
writeWav('tap.wav', mix(tone(880, 0.08, 0.22), tone(1320, 0.1, 0.12, 22050, 'tri')))
writeWav('select.wav', mix(tone(698, 0.1, 0.2), offset(tone(1046, 0.14, 0.14), 0.04)))
writeWav(
  'open.wav',
  mix(tone(523, 0.28, 0.16), offset(tone(659, 0.28, 0.14), 0.03), offset(tone(784, 0.32, 0.12), 0.06)),
)
writeWav(
  'hit.wav',
  mix(
    tone(523, 0.4, 0.16),
    offset(tone(659, 0.4, 0.14), 0.04),
    offset(tone(784, 0.45, 0.12), 0.08),
    offset(tone(1046, 0.5, 0.1), 0.12),
    offset(tone(1568, 0.35, 0.08), 0.2),
  ),
)
writeWav('miss.wav', mix(tone(311, 0.32, 0.16), offset(tone(233, 0.4, 0.12), 0.08)))
writeWav(
  'guarantee.wav',
  mix(
    ...[523, 587, 659, 784, 988, 1175].map((f, i) => offset(tone(f, 0.35, 0.11), i * 0.09)),
  ),
)

/** Soft looping pad as WAV ambient fallback (~8s) */
{
  const sr = 22050
  const dur = 8
  const n = sr * dur
  const out = new Float64Array(n)
  const freqs = [174.61, 220, 261.63, 329.63]
  for (let i = 0; i < n; i++) {
    const t = i / sr
    let v = 0
    for (let k = 0; k < freqs.length; k++) {
      v += Math.sin(2 * Math.PI * freqs[k] * t) * (0.045 - k * 0.007)
    }
    // gentle chime every ~2s
    const chimeT = t % 2.4
    if (chimeT < 1.2) {
      const env = Math.exp(-2.5 * chimeT) * 0.08
      v += Math.sin(2 * Math.PI * 784 * t) * env
      v += Math.sin(2 * Math.PI * 1175 * t) * env * 0.6
    }
    // fade edges for loop
    const edge = Math.min(1, t / 0.4, (dur - t) / 0.4)
    out[i] = v * edge
  }
  writeWav('ambient.wav', out, sr)
}

const candidates = [
  // Mixkit CDN previews (license: Mixkit License — free for projects)
  ['https://assets.mixkit.co/music/preview/mixkit-happy-holidays-116.mp3', 'music-a.mp3'],
  ['https://assets.mixkit.co/music/preview/mixkit-christmas-vibes-128.mp3', 'music-b.mp3'],
  ['https://assets.mixkit.co/music/preview/mixkit-winter-dreamscape-103.mp3', 'music-c.mp3'],
  ['https://assets.mixkit.co/active_storage/samba/preview/mixkit-a-very-happy-christmas-116.mp3', 'music-d.mp3'],
]

let musicOk = false
for (const [url, name] of candidates) {
  try {
    await download(url, name)
    fs.copyFileSync(path.join(outDir, name), path.join(outDir, 'music.mp3'))
    console.log('music ->', name)
    musicOk = true
    break
  } catch (e) {
    console.warn(String(e.message || e))
  }
}

if (!musicOk) {
  // Use ambient wav as music loop
  fs.copyFileSync(path.join(outDir, 'ambient.wav'), path.join(outDir, 'music.wav'))
  console.log('music fallback ambient.wav')
}

console.log('done')
