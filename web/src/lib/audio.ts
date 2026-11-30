import { Howl, Howler } from 'howler'

function asset(path: string) {
  const base = import.meta.env.BASE_URL || './'
  const root = base.endsWith('/') ? base : `${base}/`
  return `${root}${path}`
}

/**
 * Новогодние / рождественские инструменталы.
 * Стартовый трек = день конкурса % length, дальше по кругу всю сессию.
 */
export const PLAYLIST = [
  'audio/playlist/01-jingle-bells.mp3',
  'audio/playlist/02-oh-tannenbaum.mp3',
  'audio/playlist/03-we-wish-you.mp3',
  'audio/playlist/04-joy-to-world.mp3',
  'audio/playlist/05-come-all-ye-faithful.mp3',
  'audio/playlist/06-we-three-kings.mp3',
  'audio/playlist/07-o-holy-night.mp3',
  'audio/playlist/08-hark-herald.mp3',
  'audio/playlist/09-deck-the-halls.mp3',
  'audio/playlist/10-god-rest-ye.mp3',
  'audio/playlist/11-silent-night.mp3',
  'audio/playlist/12-what-child.mp3',
  'audio/playlist/13-away-in-manger.mp3',
  'audio/playlist/14-little-town.mp3',
  'audio/playlist/15-good-king.mp3',
  'audio/playlist/16-midnight-clear.mp3',
  'audio/playlist/17-first-noel.mp3',
  'audio/playlist/18-silent-night-cathedral.mp3',
  'audio/playlist/19-festive-bed.mp3',
  'audio/playlist/20-warm-bed.mp3',
] as const

const FALLBACK_MUSIC = ['audio/music-box.wav', 'audio/music.wav', 'audio/ambient.wav'] as const
const MUSIC_VOL = 0.42

/** День конкурса 0..N → стартовый трек */
export function playlistIndexForContestDay(dayIndex0: number): number {
  const n = PLAYLIST.length
  if (n <= 0) return 0
  const d = Number.isFinite(dayIndex0) ? Math.max(0, Math.floor(dayIndex0)) : 0
  return d % n
}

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
  private nextTimer: number | null = null
  private ducked = false
  private targetVol = MUSIC_VOL
  private dayIndex = 0
  private dayKey = ''

  /** isoDate + contestDay0 (0 = первый день сезона) */
  setDay(isoDate: string, contestDay0 = 0) {
    const nextIdx = playlistIndexForContestDay(contestDay0)
    const dayChanged = isoDate !== this.dayKey
    this.dayKey = isoDate
    this.dayIndex = nextIdx
    if (!dayChanged) return
    if (!this.usingFallback && this.tracks.length === PLAYLIST.length) {
      this.trackIndex = this.dayIndex
      if (this.unlocked && this.enabled) this.startAmbient()
    }
  }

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
      onplayerror: () => {
        const h = this.currentTrack()
        h?.once('unlock', () => {
          h.play()
          this.scheduleNext(h)
        })
      },
    })
  }

  private clearNextTimer() {
    if (this.nextTimer != null) {
      window.clearTimeout(this.nextTimer)
      this.nextTimer = null
    }
  }

  private scheduleNext(h: Howl) {
    this.clearNextTimer()
    if (this.usingFallback) return
    const kick = () => {
      const dur = h.duration()
      if (!dur || !Number.isFinite(dur) || dur <= 0) return
      const ms = Math.max(500, dur * 1000 - 200)
      this.clearNextTimer()
      this.nextTimer = window.setTimeout(() => {
        this.nextTimer = null
        if (!this.enabled) return
        if (this.currentTrack() !== h) return
        this.playNext()
      }, ms)
    }
    if (h.state() === 'loaded') kick()
    else h.once('load', kick)
  }

  private ensureMusic() {
    if (this.tracks.length) return
    const bed = this.makeTrack([...FALLBACK_MUSIC], true)
    this.tracks = [bed]
    this.trackIndex = 0
    this.usingFallback = true
    this.chimes = new Howl({
      src: [asset('audio/hit.wav')],
      volume: 0.14,
      preload: true,
    })
    window.setTimeout(() => this.promotePlaylist(), 0)
  }

  private promotePlaylist() {
    if (!this.usingFallback) return
    const howls = PLAYLIST.map((path) => {
      const h = this.makeTrack([path], false)
      h.on('end', () => this.playNext())
      h.on('loaderror', () => this.playNext())
      return h
    })
    const starter = howls[this.dayIndex] ?? howls[0]
    const go = () => {
      if (!this.usingFallback) return
      const prev = this.currentTrack()
      this.usingFallback = false
      this.tracks = howls
      this.trackIndex = this.dayIndex
      try {
        if (prev && prev !== starter) {
          prev.fade(prev.volume(), 0, 480)
          window.setTimeout(() => {
            try {
              prev.stop()
              prev.unload()
            } catch {
              /* ignore */
            }
          }, 500)
        }
      } catch {
        /* ignore */
      }
      if (this.enabled && this.unlocked) this.startAmbient()
    }
    if (starter.state() === 'loaded') go()
    else {
      starter.once('load', go)
      starter.once('loaderror', () => {
        /* bed */
      })
    }
  }

  private fallbackToMusicBox() {
    if (this.usingFallback) return
    this.usingFallback = true
    this.clearNextTimer()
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

  private applyVol(h: Howl, vol: number, fadeMs = 0) {
    const v = this.ducked ? Math.min(vol, 0.06) : vol
    if (fadeMs > 0) h.fade(h.volume(), v, fadeMs)
    else h.volume(v)
  }

  private playNext() {
    if (!this.enabled) return
    if (this.usingFallback) {
      const only = this.tracks[0]
      if (only && !only.playing()) {
        only.volume(0)
        only.play()
        this.applyVol(only, this.targetVol, 600)
      }
      return
    }
    const prev = this.currentTrack()
    try {
      prev?.stop()
    } catch {
      /* ignore */
    }
    this.trackIndex = (this.trackIndex + 1) % this.tracks.length
    const next = this.currentTrack()
    if (!next) {
      this.fallbackToMusicBox()
      return
    }
    next.volume(0)
    next.play()
    this.applyVol(next, this.targetVol, 900)
    this.scheduleNext(next)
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

  duckMusic(on: boolean) {
    this.ducked = on
    const m = this.currentTrack()
    if (!m || !m.playing()) return
    this.applyVol(m, this.targetVol, 280)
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
    this.tracks.forEach((t, i) => {
      if (i !== this.trackIndex && t.playing()) t.stop()
    })
    const kick = () => {
      if (!m.playing()) {
        m.volume(0)
        m.play()
      }
      this.applyVol(m, this.targetVol, this.usingFallback ? 280 : 700)
      this.scheduleNext(m)
      if (this.chimeTimer == null && !this.usingFallback) {
        this.chimeTimer = window.setInterval(() => {
          if (!this.enabled || !this.chimes || this.ducked) return
          this.chimes.rate(0.9 + Math.random() * 0.25)
          this.chimes.play()
        }, 7200 + Math.random() * 3200)
      }
    }
    if (m.state() === 'loaded') kick()
    else {
      m.once('load', kick)
      try {
        m.play()
      } catch {
        /* wait */
      }
    }
  }

  stopAmbient() {
    this.clearNextTimer()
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
