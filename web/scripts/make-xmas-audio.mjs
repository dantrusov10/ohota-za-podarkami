import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const outDir = path.join(path.dirname(fileURLToPath(import.meta.url)), '../public/audio')
fs.mkdirSync(outDir, { recursive: true })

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
  console.log(name, samples.length)
}

function bell(freq, dur, gain = 0.22, sr = 22050) {
  const n = Math.floor(dur * sr)
  const out = new Float64Array(n)
  for (let i = 0; i < n; i++) {
    const t = i / sr
    const env = Math.exp(-3.2 * t) * (1 - Math.exp(-80 * t))
    const partials =
      Math.sin(2 * Math.PI * freq * t) * 0.55 +
      Math.sin(2 * Math.PI * freq * 2.01 * t) * 0.25 +
      Math.sin(2 * Math.PI * freq * 3.02 * t) * 0.12 +
      Math.sin(2 * Math.PI * freq * 4.2 * t) * 0.08
    out[i] = partials * gain * env
  }
  return out
}

function mix(...parts) {
  const len = Math.max(...parts.map((p) => p.length))
  const out = new Float64Array(len)
  for (const p of parts) for (let i = 0; i < p.length; i++) out[i] += p[i]
  return out
}

function offset(samples, delaySec, sr = 22050) {
  const d = Math.floor(delaySec * sr)
  const out = new Float64Array(samples.length + d)
  out.set(samples, d)
  return out
}

writeWav('tap.wav', bell(1568, 0.35, 0.2))
writeWav('select.wav', mix(bell(1318, 0.28, 0.18), offset(bell(1760, 0.32, 0.12), 0.05)))
writeWav(
  'open.wav',
  mix(bell(784, 0.45, 0.16), offset(bell(1046, 0.5, 0.14), 0.08), offset(bell(1318, 0.55, 0.1), 0.16)),
)
writeWav(
  'hit.wav',
  mix(
    bell(659, 0.55, 0.16),
    offset(bell(880, 0.55, 0.14), 0.07),
    offset(bell(1175, 0.6, 0.12), 0.14),
    offset(bell(1568, 0.7, 0.1), 0.22),
  ),
)
writeWav('miss.wav', mix(bell(220, 0.4, 0.14), offset(bell(185, 0.5, 0.1), 0.1)))
writeWav(
  'guarantee.wav',
  mix(
    ...[523, 659, 784, 1046, 1318, 1568].map((f, i) => offset(bell(f, 0.55, 0.11), i * 0.1)),
  ),
)

/** Festive music-box-ish loop ~10s */
{
  const sr = 22050
  const dur = 10
  const n = sr * dur
  const out = new Float64Array(n)
  const melody = [659, 784, 880, 784, 659, 523, 587, 659, 784, 880, 988, 880, 784, 659, 587, 523]
  const step = 0.45
  for (let i = 0; i < n; i++) {
    const t = i / sr
    // soft pad
    let v =
      Math.sin(2 * Math.PI * 196 * t) * 0.03 * Math.sin((Math.PI * t) / dur) +
      Math.sin(2 * Math.PI * 246.94 * t) * 0.025
    const beat = Math.floor(t / step) % melody.length
    const local = t % step
    const f = melody[beat]
    const env = Math.exp(-4 * local) * (local < 0.02 ? local / 0.02 : 1)
    v +=
      (Math.sin(2 * Math.PI * f * t) * 0.12 +
        Math.sin(2 * Math.PI * f * 2 * t) * 0.05 +
        Math.sin(2 * Math.PI * f * 3 * t) * 0.03) *
      env
    // jingle every 4 beats
    if (beat % 4 === 0 && local < 0.35) {
      const je = Math.exp(-6 * local)
      v += Math.sin(2 * Math.PI * 2093 * t) * 0.04 * je
      v += Math.sin(2 * Math.PI * 3136 * t) * 0.02 * je
    }
    const edge = Math.min(1, t / 0.3, (dur - t) / 0.3)
    out[i] = v * edge * 0.95
  }
  writeWav('music-box.wav', out, sr)
}

console.log('xmas audio ready')
