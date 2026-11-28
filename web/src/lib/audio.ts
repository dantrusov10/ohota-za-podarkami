/** Синтезированный новогодний звук на Web Audio — без внешних файлов */

type Tone = {
  freq: number
  dur: number
  type?: OscillatorType
  gain?: number
  delay?: number
  slideTo?: number
}

class GameAudio {
  private ctx: AudioContext | null = null
  private master: GainNode | null = null
  private ambientGain: GainNode | null = null
  private ambientTimer: number | null = null
  private ambientOscillators: OscillatorNode[] = []
  private unlocked = false
  enabled = true

  private ensure() {
    if (!this.ctx) {
      const Ctx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext
      this.ctx = new Ctx()
      this.master = this.ctx.createGain()
      this.master.gain.value = 0.72
      this.master.connect(this.ctx.destination)
      this.ambientGain = this.ctx.createGain()
      this.ambientGain.gain.value = 0
      this.ambientGain.connect(this.master)
    }
    return this.ctx
  }

  async unlock() {
    const ctx = this.ensure()
    if (ctx.state === 'suspended') await ctx.resume()
    this.unlocked = true
    if (this.enabled) this.startAmbient()
  }

  setEnabled(on: boolean) {
    this.enabled = on
    if (!on) this.stopAmbient()
    else if (this.unlocked) this.startAmbient()
  }

  private tone(t: Tone) {
    if (!this.enabled || !this.unlocked) return
    const ctx = this.ensure()
    const now = ctx.currentTime + (t.delay ?? 0)
    const osc = ctx.createOscillator()
    const g = ctx.createGain()
    const filter = ctx.createBiquadFilter()
    filter.type = 'lowpass'
    filter.frequency.setValueAtTime(3200, now)
    filter.frequency.exponentialRampToValueAtTime(900, now + t.dur)
    osc.type = t.type ?? 'sine'
    osc.frequency.setValueAtTime(t.freq, now)
    if (t.slideTo) osc.frequency.exponentialRampToValueAtTime(t.slideTo, now + t.dur * 0.85)
    const peak = t.gain ?? 0.12
    g.gain.setValueAtTime(0.0001, now)
    g.gain.exponentialRampToValueAtTime(peak, now + 0.018)
    g.gain.exponentialRampToValueAtTime(0.0001, now + t.dur)
    osc.connect(filter)
    filter.connect(g)
    g.connect(this.master!)
    osc.start(now)
    osc.stop(now + t.dur + 0.05)
  }

  private sparkle(delay = 0) {
    this.tone({ freq: 1760, dur: 0.18, gain: 0.03, delay, type: 'triangle' })
    this.tone({ freq: 2349, dur: 0.22, gain: 0.02, delay: delay + 0.04, type: 'sine' })
  }

  private chord(freqs: number[], dur = 0.45, gain = 0.07) {
    freqs.forEach((freq, i) => this.tone({ freq, dur, gain, delay: i * 0.018, type: 'triangle' }))
  }

  playSelect() {
    this.tone({ freq: 698.46, dur: 0.1, gain: 0.055, type: 'sine' })
    this.tone({ freq: 1046.5, dur: 0.14, gain: 0.035, delay: 0.035, type: 'triangle' })
  }

  playOpen() {
    this.chord([523.25, 659.25, 783.99], 0.38, 0.075)
    this.sparkle(0.1)
    this.tone({ freq: 1174.7, dur: 0.42, gain: 0.045, delay: 0.14, type: 'sine' })
  }

  playHit() {
    this.chord([523.25, 659.25, 783.99, 1046.5], 0.58, 0.085)
    this.sparkle(0.12)
    this.tone({ freq: 1318.5, dur: 0.55, gain: 0.05, delay: 0.16, type: 'sine' })
    this.tone({ freq: 1568, dur: 0.4, gain: 0.028, delay: 0.28, type: 'triangle' })
  }

  playMiss() {
    this.tone({ freq: 311, dur: 0.32, gain: 0.045, type: 'sine', slideTo: 220 })
    this.tone({ freq: 246.94, dur: 0.4, gain: 0.035, delay: 0.1, type: 'triangle' })
  }

  playGuarantee() {
    const notes = [523.25, 587.33, 659.25, 783.99, 987.77, 1174.7, 1318.5]
    notes.forEach((freq, i) =>
      this.tone({ freq, dur: 0.42, gain: 0.065, delay: i * 0.085, type: 'triangle' }),
    )
    this.sparkle(0.55)
  }

  startAmbient() {
    if (!this.enabled || !this.unlocked || this.ambientTimer != null) return
    const ctx = this.ensure()
    if (!this.ambientGain) return
    this.stopAmbientOscOnly()

    const g = this.ambientGain
    const now = ctx.currentTime
    g.gain.cancelScheduledValues(now)
    g.gain.setValueAtTime(Math.max(g.gain.value, 0.0001), now)
    g.gain.linearRampToValueAtTime(0.04, now + 1.4)

    ;[174.61, 220, 261.63].forEach((freq, i) => {
      const osc = ctx.createOscillator()
      const og = ctx.createGain()
      const f = ctx.createBiquadFilter()
      osc.type = 'sine'
      osc.frequency.value = freq
      f.type = 'lowpass'
      f.frequency.value = 780
      og.gain.value = 0.32 - i * 0.07
      osc.connect(f)
      f.connect(og)
      og.connect(g)
      osc.start()
      this.ambientOscillators.push(osc)
    })

    const chime = () => {
      if (!this.enabled || !this.unlocked) return
      const base = [784, 988, 1175, 1318][Math.floor(Math.random() * 4)]
      this.tone({ freq: base, dur: 1.35, gain: 0.03, type: 'sine' })
      this.tone({ freq: base * 1.5, dur: 1.1, gain: 0.016, delay: 0.06, type: 'triangle' })
    }
    chime()
    this.ambientTimer = window.setInterval(chime, 4800 + Math.random() * 2200)
  }

  private stopAmbientOscOnly() {
    this.ambientOscillators.forEach((o) => {
      try {
        o.stop()
      } catch {
        /* already stopped */
      }
    })
    this.ambientOscillators = []
  }

  stopAmbient() {
    if (this.ambientTimer != null) {
      window.clearInterval(this.ambientTimer)
      this.ambientTimer = null
    }
    const ctx = this.ctx
    if (ctx && this.ambientGain) {
      const now = ctx.currentTime
      this.ambientGain.gain.cancelScheduledValues(now)
      this.ambientGain.gain.linearRampToValueAtTime(0.0001, now + 0.45)
    }
    this.stopAmbientOscOnly()
  }
}

export const gameAudio = new GameAudio()
