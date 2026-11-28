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
  private sfx: Record<string, Howl> = {}
  private ready = false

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
      tap: mk('tap.wav', 0.45),
      select: mk('select.wav', 0.5),
      open: mk('open.wav', 0.55),
      hit: mk('hit.wav', 0.65),
      miss: mk('miss.wav', 0.5),
      guarantee: mk('guarantee.wav', 0.65),
    }
  }

  private ensureMusic() {
    if (this.music) return
    this.music = new Howl({
      src: [asset('audio/music.mp3'), asset('audio/ambient.wav')],
      loop: true,
      volume: 0.32,
      html5: true,
      preload: true,
      onloaderror: (_id, err) => console.warn('[audio] music load error', err),
      onplayerror: (_id, err) => {
        console.warn('[audio] music play error', err)
        this.music?.once('unlock', () => this.music?.play())
      },
    })
  }

  async unlock() {
    this.ensureSfx()
    this.ensureMusic()
    Howler.mute(false)
    // resume AudioContext (autoplay policy)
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
    const m = this.music
    if (!m) return
    const kick = () => {
      if (!this.enabled) return
      if (!m.playing()) {
        m.volume(0)
        m.play()
        m.fade(0, 0.32, 1400)
      }
    }
    if (m.state() === 'loaded') kick()
    else m.once('load', kick)
  }

  stopAmbient() {
    if (!this.music) return
    if (this.music.playing()) {
      const m = this.music
      m.fade(m.volume(), 0, 350)
      window.setTimeout(() => m.pause(), 380)
    }
  }

  get isReady() {
    return this.ready
  }
}

export const gameAudio = new GameAudio()
