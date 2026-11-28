import { Howl, Howler } from 'howler'

function asset(path: string) {
  const base = import.meta.env.BASE_URL || './'
  const root = base.endsWith('/') ? base : `${base}/`
  return `${root}${path}`
}

class GameAudio {
  private unlocked = false
  enabled = true
  private musicA: Howl | null = null
  private musicB: Howl | null = null
  private sfx: Record<string, Howl> = {}
  private ready = false
  private crossfadeTimer: number | null = null

  private ensureSfx() {
    if (Object.keys(this.sfx).length) return
    const mk = (file: string, volume: number) =>
      new Howl({
        src: [asset(`audio/${file}`)],
        volume,
        preload: true,
        html5: false,
      })
    this.sfx = {
      tap: mk('tap.wav', 0.5),
      select: mk('select.wav', 0.55),
      open: mk('open.wav', 0.6),
      hit: mk('hit.wav', 0.7),
      miss: mk('miss.wav', 0.5),
      guarantee: mk('guarantee.wav', 0.7),
    }
  }

  private ensureMusic() {
    if (this.musicA) return
    this.musicA = new Howl({
      src: [asset('audio/music.mp3'), asset('audio/music-festive.mp3')],
      loop: true,
      volume: 0,
      html5: true,
      preload: true,
      onplayerror: () => this.musicA?.once('unlock', () => this.musicA?.play()),
    })
    this.musicB = new Howl({
      src: [asset('audio/music-warm.mp3'), asset('audio/ambient.wav')],
      loop: true,
      volume: 0,
      html5: true,
      preload: true,
    })
  }

  async unlock() {
    this.ensureSfx()
    this.ensureMusic()
    Howler.mute(false)
    try {
      const ctx = Howler.ctx
      if (ctx && ctx.state === 'suspended') await ctx.resume()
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
      } catch (e) {
        console.warn('[audio] sfx', key, e)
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
    const a = this.musicA
    const b = this.musicB
    if (!a || !b) return

    const kick = (m: Howl, vol: number) => {
      if (!m.playing()) {
        m.volume(0)
        m.play()
      }
      m.fade(m.volume(), vol, 1600)
    }

    const startBoth = () => {
      kick(a, 0.34)
      // soft second bed under festive lead
      kick(b, 0.12)
      this.scheduleCrossfade()
    }

    if (a.state() === 'loaded') startBoth()
    else a.once('load', startBoth)
  }

  private scheduleCrossfade() {
    if (this.crossfadeTimer != null) window.clearInterval(this.crossfadeTimer)
    this.crossfadeTimer = window.setInterval(() => {
      if (!this.enabled || !this.musicA || !this.musicB) return
      // gentle swell swap so bed doesn't feel static
      const a = this.musicA
      const b = this.musicB
      const aUp = a.volume() < 0.25
      a.fade(a.volume(), aUp ? 0.36 : 0.18, 4000)
      b.fade(b.volume(), aUp ? 0.1 : 0.22, 4000)
    }, 28000)
  }

  stopAmbient() {
    if (this.crossfadeTimer != null) {
      window.clearInterval(this.crossfadeTimer)
      this.crossfadeTimer = null
    }
    for (const m of [this.musicA, this.musicB]) {
      if (!m) continue
      if (m.playing()) {
        m.fade(m.volume(), 0, 400)
        window.setTimeout(() => m.pause(), 420)
      }
    }
  }

  get isReady() {
    return this.ready
  }
}

export const gameAudio = new GameAudio()
