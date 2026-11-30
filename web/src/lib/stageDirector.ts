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

/** Общий дирижёр сцены: земля → герои, небо → Дед Мороз */
class StageDirector {
  playMode = false
  seek: StageSeek | null = null
  /** Инкремент → SantaFlyby стартует пролёт */
  santaFlyId = 0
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
    // внутри видимого поля героев
    const x = Math.max(-1.5, Math.min(1.5, nx * 1.7))
    const z = Math.max(-0.9, Math.min(1.2, -ny * 1.35 + 0.15))
    return { x, z }
  }

  cellToGround(coordinate: string) {
    const col = coordinate.charCodeAt(0) - 65
    const row = Number(coordinate.slice(1)) - 1
    const x = -1.4 + (col / 6) * 2.8
    const z = 1.05 - (row / 3) * 1.7
    return { x, z }
  }

  isSkyTap(clientY: number) {
    const h = window.innerHeight || 1
    return clientY < h * 0.4
  }

  /** Герои бегут к точке, потом разбредаются; снег гуще */
  seekTo(x: number, z: number) {
    this.seekSeq += 1
    this.seek = { id: this.seekSeq, x, z, at: Date.now() }
    this.burstSnow(2800)
    this.notify()
  }

  requestSantaFly() {
    this.santaFlyId += 1
    this.burstSnow(1800)
    this.notify()
  }

  /** Тап: верх экрана — небо/Дед Мороз, низ — земля/герои */
  handleScreenTap(clientX: number, clientY: number) {
    if (this.isSkyTap(clientY)) {
      this.requestSantaFly()
      return
    }
    const p = this.screenToGround(clientX, clientY)
    this.seekTo(p.x, p.z)
  }

  seekFromScreen(clientX: number, clientY: number) {
    this.handleScreenTap(clientX, clientY)
  }

  seekFromCell(coordinate: string) {
    const p = this.cellToGround(coordinate)
    this.seekTo(p.x, p.z)
  }
}

export const stageDirector = new StageDirector()
