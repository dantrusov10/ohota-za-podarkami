import { Howl, Howler } from 'howler'

function asset(path: string) {
  const base = import.meta.env.BASE_URL || './'
  const root = base.endsWith('/') ? base : `${base}/`
  return `${root}${path}`
}

class GameAudio {
  private unlocked = false
  enabled = true
  private music: Howl | null = null
  private chimes: Howl | null = null
  private sfx: Record<string, Howl> = {}
  private ready = false
  private chimeTimer: number | null = null

  private ensureSfx() {
    if (Object.keys(this.sfx).length) return
    const mk = (file: string, volume: number) =>
      new Howl({ src: [asset(`audio/${file}`)], volume, preload: true })
    this.sfx = {
      tap: mk('tap.wav', 0.55),
      select: mk('select.wav', 0.55),
      open: mk('open.wav', 0.6),
      hit: mk('hit.wav', 0.7),
      miss: mk('miss.wav', 0.5),
      guarantee: mk('guarantee.wav', 0.7),
    }
  }

  private ensureMusic() {
    if (this.music) return
    // Новогодняя music-box петля + редкие колокольчики
    this.music = new Howl({
      src: [asset('audio/music-box.wav'), asset('audio/music.wav'), asset('audio/ambient.wav')],
      loop: true,
      volume: 0,
      html5: true,
      preload: true,
      onplayerror: () => this.music?.once('unlock', () => this.music?.play()),
    })
    this.chimes = new Howl({
      src: [asset('audio/hit.wav')],
      volume: 0.18,
      preload: true,
    })
  }

  async unlock() {
    this.ensureSfx()
    this.ensureMusic()
    Howler.mute(false)
    try {
      const ctx = Howler.ctx
      if (ctx?.state === 'suspended') await ctx.resume()
    } catch {
      /* ignore */
    }
    this.unlocked = true
    this.ready = true
    if (this.enabled) this.startAmbient()
    else Howler.mute(true)
  }

  setEnabled(on: boolean) {
    this.enabled = on
    if (!this.unlocked) return
    Howler.mute(!on)
    if (!on) this.stopAmbient()
    else this.startAmbient()
  }

  private play(key: string) {
    if (!this.enabled) return
    void this.unlock().then(() => {
      const s = this.sfx[key]
      if (!s) return
      try {
        s.stop()
        s.play()
      } catch {
        /* ignore */
      }
    })
  }

  playTap() {
    this.play('tap')
  }
  playSelect() {
    this.play('select')
  }
  playOpen() {
    this.play('open')
  }
  playHit() {
    this.play('hit')
  }
  playMiss() {
    this.play('miss')
  }
  playGuarantee() {
    this.play('guarantee')
  }

  startAmbient() {
    if (!this.enabled) return
    this.ensureMusic()
    const m = this.music
    if (!m) return
    const kick = () => {
      if (!m.playing()) {
        m.volume(0)
        m.play()
      }
      m.fade(m.volume(), 0.38, 1400)
      if (this.chimeTimer == null) {
        this.chimeTimer = window.setInterval(() => {
          if (!this.enabled || !this.chimes) return
          this.chimes.rate(0.9 + Math.random() * 0.25)
          this.chimes.play()
        }, 5200 + Math.random() * 2400)
      }
    }
    if (m.state() === 'loaded') kick()
    else m.once('load', kick)
  }

  stopAmbient() {
    if (this.chimeTimer != null) {
      window.clearInterval(this.chimeTimer)
      this.chimeTimer = null
    }
    if (this.music?.playing()) {
      const m = this.music
      m.fade(m.volume(), 0, 400)
      window.setTimeout(() => m.pause(), 420)
    }
  }

  get isReady() {
    return this.ready
  }
}

export const gameAudio = new GameAudio()
