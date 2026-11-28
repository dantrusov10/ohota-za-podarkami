import { Howl, Howler } from 'howler'

const base = import.meta.env.BASE_URL

function src(...names: string[]) {
  return names.map((n) => `${base}audio/${n}`)
}

class GameAudio {
  private unlocked = false
  enabled = true
  private music: Howl | null = null
  private sfx: Record<string, Howl> = {}

  private ensureSfx() {
    if (Object.keys(this.sfx).length) return
    const mk = (name: string, volume: number) =>
      new Howl({
        src: src(`${name}.wav`, `${name}.mp3`),
        volume,
        preload: true,
      })
    this.sfx = {
      tap: mk('tap', 0.35),
      select: mk('select', 0.4),
      open: mk('open', 0.45),
      hit: mk('hit', 0.55),
      miss: mk('miss', 0.4),
      guarantee: mk('guarantee', 0.55),
    }
  }

  private ensureMusic() {
    if (this.music) return
    this.music = new Howl({
      src: src('music.mp3', 'music.wav', 'ambient.wav'),
      loop: true,
      volume: 0.28,
      html5: true,
      preload: true,
    })
  }

  async unlock() {
    this.ensureSfx()
    this.ensureMusic()
    this.unlocked = true
    Howler.mute(!this.enabled)
    if (this.enabled) this.startAmbient()
  }

  setEnabled(on: boolean) {
    this.enabled = on
    Howler.mute(!on)
    if (!on) this.stopAmbient()
    else if (this.unlocked) this.startAmbient()
  }

  private play(key: string) {
    if (!this.enabled || !this.unlocked) return
    this.ensureSfx()
    const s = this.sfx[key]
    if (!s) return
    try {
      s.play()
    } catch {
      /* ignore */
    }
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
    if (!this.enabled || !this.unlocked) return
    this.ensureMusic()
    if (this.music && !this.music.playing()) {
      this.music.fade(0, 0.28, 1200)
      this.music.play()
    }
  }

  stopAmbient() {
    if (!this.music) return
    if (this.music.playing()) {
      this.music.fade(this.music.volume(), 0, 400)
      window.setTimeout(() => this.music?.pause(), 420)
    }
  }
}

export const gameAudio = new GameAudio()
