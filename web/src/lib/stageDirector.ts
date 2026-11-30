type Listener = () => void

export type StageHeroKind = 'snowman' | 'reindeer'

export type StageHeroInstance = {
  id: number
  kind: StageHeroKind
}

export type StageSeek = {
  id: number
  x: number
  z: number
  at: number
}

/** Общий дирижёр сцены: тапы → герои бегут, снег вспыхивает */
class StageDirector {
  playMode = false
  seek: StageSeek | null = null
  snowBurstUntil = 0
  heroes: StageHeroInstance[] = [
    { id: 1, kind: 'snowman' },
    { id: 2, kind: 'reindeer' },
  ]
  private seq = 2
  private seekSeq = 0
  private listeners = new Set<Listener>()

  subscribe(fn: Listener): () => void {
    this.listeners.add(fn)
    return () => {
      this.listeners.delete(fn)
    }
  }

  private notify() {
    this.listeners.forEach((fn) => fn())
  }

  setPlayMode(on: boolean) {
    if (this.playMode === on) return
    this.playMode = on
    document.documentElement.classList.toggle('stage-play-mode', on)
    this.notify()
  }

  togglePlayMode() {
    this.setPlayMode(!this.playMode)
  }

  addHero(kind: StageHeroKind) {
    if (this.heroes.length >= 12) return
    this.seq += 1
    this.heroes = [...this.heroes, { id: this.seq, kind }]
    this.notify()
  }

  snowIntensity(now = Date.now()) {
    const left = this.snowBurstUntil - now
    if (left <= 0) return 0
    return Math.min(1, left / 2200)
  }

  burstSnow(ms = 2600) {
    this.snowBurstUntil = Math.max(this.snowBurstUntil, Date.now() + ms)
    this.notify()
  }

  screenToGround(clientX: number, clientY: number) {
    const w = window.innerWidth || 1
    const h = window.innerHeight || 1
    const nx = (clientX / w) * 2 - 1
    const ny = (clientY / h) * 2 - 1
    const x = Math.max(-2.2, Math.min(2.2, nx * 2.35))
    const z = Math.max(-1.55, Math.min(1.7, -ny * 1.75 + 0.25))
    return { x, z }
  }

  cellToGround(coordinate: string) {
    const col = coordinate.charCodeAt(0) - 65
    const row = Number(coordinate.slice(1)) - 1
    const x = -1.75 + (col / 6) * 3.5
    const z = 1.4 - (row / 3) * 1.2
    return { x, z }
  }

  /** Все герои бегут в точку + снег гуще */
  seekTo(x: number, z: number) {
    this.seekSeq += 1
    this.seek = { id: this.seekSeq, x, z, at: Date.now() }
    this.burstSnow(2800)
    this.notify()
  }

  seekFromScreen(clientX: number, clientY: number) {
    const p = this.screenToGround(clientX, clientY)
    this.seekTo(p.x, p.z)
  }

  seekFromCell(coordinate: string) {
    const p = this.cellToGround(coordinate)
    this.seekTo(p.x, p.z)
  }
}

export const stageDirector = new StageDirector()
