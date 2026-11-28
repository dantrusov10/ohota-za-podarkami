import { Howl, Howler } from 'howler'

function asset(path: string) {
  const base = import.meta.env.BASE_URL || './'
  const root = base.endsWith('/') ? base : `${base}/`
  return `${root}${path}`
}

/** Public-domain / Archive.org Christmas carols (instrumental) */
const PLAYLIST = [
  'audio/playlist/01-jingle-bells.mp3',
  'audio/playlist/02-oh-tannenbaum.mp3',
  'audio/playlist/03-we-wish-you.mp3',
  'audio/playlist/04-joy-to-world.mp3',
] as const

const FALLBACK_MUSIC = ['audio/music-box.wav', 'audio/music.wav', 'audio/ambient.wav'] as const

class GameAudio {
  private unlocked = false
  enabled = true
  private tracks: Howl[] = []
  private trackIndex = 0
  private usingFallback = false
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

  private makeTrack(srcs: string[], loop: boolean) {
    return new Howl({
      src: srcs.map(asset),
      loop,
      volume: 0,
      html5: true,
      preload: true,
      onplayerror: (_id, _err) => {
        const h = this.currentTrack()
        h?.once('unlock', () => h.play())
      },
    })
  }

  private ensureMusic() {
    if (this.tracks.length) return
    this.tracks = PLAYLIST.map((path) => {
      const h = this.makeTrack([path], false)
      h.on('end', () => this.playNext())
      h.on('loaderror', () => {
        if (!this.usingFallback) this.fallbackToMusicBox()
      })
      return h
    })
    this.chimes = new Howl({
      src: [asset('audio/hit.wav')],
      volume: 0.14,
      preload: true,
    })
  }

  private fallbackToMusicBox() {
    if (this.usingFallback) return
    this.usingFallback = true
    this.tracks.forEach((t) => {
      try {
        t.unload()
      } catch {
        /* ignore */
      }
    })
    const fb = this.makeTrack([...FALLBACK_MUSIC], true)
    this.tracks = [fb]
    this.trackIndex = 0
    if (this.enabled && this.unlocked) this.startAmbient()
  }

  private currentTrack() {
    return this.tracks[this.trackIndex] ?? null
  }

  private playNext() {
    if (!this.enabled || this.usingFallback) return
    this.trackIndex = (this.trackIndex + 1) % this.tracks.length
    const next = this.currentTrack()
    if (!next) return
    next.volume(0)
    next.play()
    next.fade(0, 0.42, 900)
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
    const m = this.currentTrack()
    if (!m) return
    // Stop siblings so only one carol plays
    this.tracks.forEach((t, i) => {
      if (i !== this.trackIndex && t.playing()) t.stop()
    })
    const kick = () => {
      if (!m.playing()) {
        m.volume(0)
        m.play()
      }
      m.fade(m.volume(), 0.42, 1400)
      if (this.chimeTimer == null) {
        this.chimeTimer = window.setInterval(() => {
          if (!this.enabled || !this.chimes) return
          this.chimes.rate(0.9 + Math.random() * 0.25)
          this.chimes.play()
        }, 7200 + Math.random() * 3200)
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
    this.tracks.forEach((m) => {
      if (!m.playing()) return
      m.fade(m.volume(), 0, 400)
      window.setTimeout(() => {
        try {
          m.pause()
        } catch {
          /* ignore */
        }
      }, 420)
    })
  }

  get isReady() {
    return this.ready
  }
}

export const gameAudio = new GameAudio()
