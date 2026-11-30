type Listener = () => void

export type StageHero = 'snowman' | 'reindeer'

export type StageSeek = {
  id: number
  x: number
  z: number
  hero: StageHero
  at: number
}

/** Общий дирижёр сцены: тапы → герои бегут */
class StageDirector {
  playMode = false
  seek: StageSeek | null = null
  private seq = 0
  private listeners = new Set<Listener>()
  private heroTurn: StageHero = 'snowman'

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

  /** Экран → примерные координаты земли под камерой [0, 2.05, 5.4] */
  screenToGround(clientX: number, clientY: number) {
    const w = window.innerWidth || 1
    const h = window.innerHeight || 1
    const nx = (clientX / w) * 2 - 1
    const ny = (clientY / h) * 2 - 1
    const x = Math.max(-2.35, Math.min(2.35, nx * 2.55))
    const z = Math.max(-1.75, Math.min(1.85, -ny * 1.95 + 0.35))
    return { x, z }
  }

  /** Клетка поля A1–G4 → точка на переднем плане сцены */
  cellToGround(coordinate: string) {
    const col = coordinate.charCodeAt(0) - 65 // A=0
    const row = Number(coordinate.slice(1)) - 1
    const x = -1.9 + (col / 6) * 3.8
    const z = 1.55 - (row / 3) * 1.35
    return { x, z }
  }

  seekTo(x: number, z: number, hero?: StageHero) {
    const who = hero ?? this.heroTurn
    this.heroTurn = who === 'snowman' ? 'reindeer' : 'snowman'
    this.seq += 1
    this.seek = { id: this.seq, x, z, hero: who, at: Date.now() }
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
