import { Howl, Howler } from 'howler'

function asset(path: string) {
  const base = import.meta.env.BASE_URL || './'
  const root = base.endsWith('/') ? base : `${base}/`
  return `${root}${path}`
}

/**
 * Вокальные колядки (LibriVox PD) — песни с голосом, не чистые мелодии.
 * Стартовый трек = день конкурса % length, дальше по кругу.
 * Грузим по одному — иначе телефон душит 20 mp3 сразу и музыка «пропадает».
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
] as const

/** Fallback тоже колядка, не AI-bed */
const FALLBACK_MUSIC = ['audio/playlist/01-jingle-bells.mp3'] as const
const MUSIC_VOL = 0.48
const LOAD_TIMEOUT_MS = 12000

export function playlistIndexForContestDay(dayIndex0: number): number {
  const n = PLAYLIST.length
  if (n <= 0) return 0
  const d = Number.isFinite(dayIndex0) ? Math.max(0, Math.floor(dayIndex0)) : 0
  return d % n
}

class GameAudio {
  private unlocked = false
  enabled = true
  private bed: Howl | null = null
  private cache = new Map<number, Howl>()
  private trackIndex = 0
  private usingFallback = true
  private chimes: Howl | null = null
  private sfx: Record<string, Howl> = {}
  private ready = false
  private chimeTimer: number | null = null
  private nextTimer: number | null = null
  private ducked = false
  private targetVol = MUSIC_VOL
  private dayIndex = 0
  private dayKey = ''
  private promoting = false
  private promoteTries = 0

  setDay(isoDate: string, contestDay0 = 0) {
    const nextIdx = playlistIndexForContestDay(contestDay0)
    const dayChanged = isoDate !== this.dayKey
    this.dayKey = isoDate
    this.dayIndex = nextIdx
    if (!dayChanged) return
    if (!this.usingFallback && this.unlocked && this.enabled) {
      this.trackIndex = this.dayIndex
      this.startAmbient()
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

  private makeBed() {
    return new Howl({
      src: FALLBACK_MUSIC.map(asset),
      loop: true,
      volume: 0,
      html5: true,
      preload: true,
    })
  }

  private wrapIndex(index: number) {
    const n = PLAYLIST.length
    return ((index % n) + n) % n
  }

  private getOrCreateTrack(index: number, preload: boolean) {
    const i = this.wrapIndex(index)
    let h = this.cache.get(i)
    if (h) return h
    h = new Howl({
      src: [asset(PLAYLIST[i])],
      loop: false,
      volume: 0,
      html5: true,
      preload,
      onplayerror: () => {
        h?.once('unlock', () => {
          h?.play()
          if (h) this.scheduleNext(h)
        })
      },
    })
    h.on('end', () => {
      if (this.currentHowl() === h) this.playNext()
    })
    h.on('loaderror', () => {
      console.warn('track loaderror', PLAYLIST[i])
      this.cache.delete(i)
      try {
        h?.unload()
      } catch {
        /* ignore */
      }
      if (!this.usingFallback && this.trackIndex === i) this.playNext()
    })
    this.cache.set(i, h)
    return h
  }

  private currentHowl() {
    if (this.usingFallback) return this.bed
    return this.cache.get(this.trackIndex) ?? null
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
        if (this.currentHowl() !== h) return
        this.playNext()
      }, ms)
    }
    if (h.state() === 'loaded') kick()
    else h.once('load', kick)
  }

  /** Ждём load без гонки: если уже loaded — сразу, иначе once + повторная проверка */
  private whenLoaded(h: Howl, onOk: () => void, onErr: () => void, timeoutMs = LOAD_TIMEOUT_MS) {
    let done = false
    const finish = (fn: () => void) => {
      if (done) return
      done = true
      window.clearTimeout(timer)
      fn()
    }
    const timer = window.setTimeout(() => finish(onErr), timeoutMs)
    if (h.state() === 'loaded') {
      finish(onOk)
      return
    }
    h.once('load', () => finish(onOk))
    h.once('loaderror', () => finish(onErr))
    if (h.state() === 'loaded') finish(onOk)
  }

  private ensureMusic() {
    if (!this.bed) {
      this.bed = this.makeBed()
      this.chimes = new Howl({
        src: [asset('audio/hit.wav')],
        volume: 0.14,
        preload: true,
      })
    }
    if (this.usingFallback) this.beginPromote()
  }

  private beginPromote() {
    if (this.promoting) return
    this.promoting = true
    window.setTimeout(() => this.promoteDayTrack(), 0)
  }

  /** Подтягиваем трек дня (+ следующий); bed играет, пока плейлист реально не зазвучит */
  private promoteDayTrack() {
    this.trackIndex = this.dayIndex
    this.promoteTries = 0
    this.tryPromoteFrom(this.trackIndex)
  }

  private tryPromoteFrom(index: number) {
    if (!this.usingFallback) {
      this.promoting = false
      return
    }
    if (this.promoteTries >= PLAYLIST.length) {
      console.warn('playlist unavailable, staying on fallback bed')
      this.promoting = false
      return
    }
    this.promoteTries += 1
    this.trackIndex = this.wrapIndex(index)
    const starter = this.getOrCreateTrack(this.trackIndex, true)
    this.getOrCreateTrack(this.trackIndex + 1, true)

    this.whenLoaded(
      starter,
      () => this.activatePlaylist(starter),
      () => {
        this.cache.delete(this.trackIndex)
        this.tryPromoteFrom(this.trackIndex + 1)
      },
    )
  }

  private activatePlaylist(track: Howl) {
    if (!this.enabled) {
      this.promoting = false
      return
    }
    // даже если ещё не unlocked — помечаем готовность; play дожмём в unlock/startAmbient
    const prevBed = this.bed
    this.usingFallback = false
    this.promoting = false

    const kick = () => {
      if (!this.enabled || !this.unlocked) return
      try {
        if (prevBed?.playing()) {
          prevBed.fade(prevBed.volume(), 0, 500)
          window.setTimeout(() => {
            try {
              prevBed.stop()
            } catch {
              /* ignore */
            }
          }, 520)
        }
      } catch {
        /* ignore */
      }
      this.startAmbient()
    }

    if (this.unlocked) kick()
    else {
      // дождёмся unlock: startAmbient сам возьмёт плейлист
      void track
    }
  }

  private applyVol(h: Howl, vol: number, fadeMs = 0) {
    const v = this.ducked ? Math.min(vol, 0.06) : vol
    if (fadeMs > 0) h.fade(h.volume(), v, fadeMs)
    else h.volume(v)
  }

  private playNext() {
    if (!this.enabled) return
    if (this.usingFallback) {
      if (this.bed && !this.bed.playing()) {
        this.bed.volume(0)
        this.bed.play()
        this.applyVol(this.bed, this.targetVol, 600)
      }
      return
    }
    const prev = this.currentHowl()
    try {
      prev?.stop()
    } catch {
      /* ignore */
    }
    this.trackIndex = this.wrapIndex(this.trackIndex + 1)
    const next = this.getOrCreateTrack(this.trackIndex, true)
    this.getOrCreateTrack(this.trackIndex + 1, true)

    this.whenLoaded(
      next,
      () => {
        next.volume(0)
        next.play()
        this.applyVol(next, this.targetVol, 900)
        this.scheduleNext(next)
      },
      () => this.playNext(),
    )
  }

  async unlock() {
    this.ensureSfx()
    this.ensureMusic()
    Howler.mute(!this.enabled)
    try {
      const ctx = Howler.ctx
      if (ctx?.state === 'suspended') await ctx.resume()
    } catch {
      /* ignore */
    }
    this.unlocked = true
    this.ready = true
    if (this.enabled) {
      // если плейлист уже подтянут, пока ждали gesture — включаем его
      if (!this.usingFallback) this.startAmbient()
      else {
        const cur = this.currentHowl()
        if (!cur?.playing()) this.startAmbient()
        // повторная попытка promote (если прошлый раз сорвался)
        this.beginPromote()
      }
    }
  }

  setEnabled(on: boolean) {
    this.enabled = on
    if (!this.unlocked) return
    Howler.mute(!on)
    if (!on) this.stopAmbient()
    else this.startAmbient()
  }

  private duckResume = false

  /** Полностью глушит/ставит на паузу ВСЕ фоновые треки (ритм, демо колокольчиков) */
  duckMusic(on: boolean) {
    this.ducked = on
    if (on) {
      this.duckResume = false
      const pauseOne = (m: Howl | null) => {
        if (!m) return
        if (m.playing()) this.duckResume = true
        try {
          m.volume(0)
          if (m.playing()) m.pause()
        } catch {
          /* ignore */
        }
      }
      pauseOne(this.bed)
      this.cache.forEach((h) => pauseOne(h))
      return
    }
    if (this.duckResume && this.enabled && this.unlocked) {
      this.startAmbient()
    }
    this.duckResume = false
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
    if (this.ducked) return

    if (this.usingFallback) {
      const m = this.bed
      if (!m) return
      if (!m.playing()) {
        m.volume(0)
        m.play()
      }
      this.applyVol(m, this.targetVol, 280)
      return
    }

    const m = this.getOrCreateTrack(this.trackIndex, true)
    this.cache.forEach((h, i) => {
      if (i !== this.trackIndex && h.playing()) h.stop()
    })

    const kick = () => {
      if (this.ducked) return
      if (!m.playing()) {
        m.volume(0)
        m.play()
      }
      this.applyVol(m, this.targetVol, 700)
      this.scheduleNext(m)
      try {
        this.bed?.stop()
      } catch {
        /* ignore */
      }
      if (this.chimeTimer == null) {
        this.chimeTimer = window.setInterval(() => {
          if (!this.enabled || !this.chimes || this.ducked) return
          this.chimes.rate(0.9 + Math.random() * 0.25)
          this.chimes.play()
        }, 7200 + Math.random() * 3200)
      }
    }

    this.whenLoaded(
      m,
      kick,
      () => {
        this.usingFallback = true
        this.promoting = false
        this.beginPromote()
        if (this.bed) {
          if (!this.bed.playing()) {
            this.bed.volume(0)
            this.bed.play()
          }
          this.applyVol(this.bed, this.targetVol, 280)
        }
      },
    )
  }

  stopAmbient() {
    this.clearNextTimer()
    if (this.chimeTimer != null) {
      window.clearInterval(this.chimeTimer)
      this.chimeTimer = null
    }
    const stopFade = (m: Howl | null) => {
      if (!m || !m.playing()) return
      m.fade(m.volume(), 0, 400)
      window.setTimeout(() => {
        try {
          m.pause()
        } catch {
          /* ignore */
        }
      }, 420)
    }
    stopFade(this.bed)
    this.cache.forEach((h) => stopFade(h))
  }

  get isReady() {
    return this.ready
  }
}

export const gameAudio = new GameAudio()
