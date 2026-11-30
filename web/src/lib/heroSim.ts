/** Общая физика героев: край без фриза + столкновения на снегу */

export type HeroBody = {
  id: number
  x: number
  z: number
  dir: number
  mode: 'seek' | 'wander' | 'tumble'
  tumble: number
  tumbleDur: number
  yaw: number
  /** Наклон корпуса при падении (не тряска) */
  bodyPitch: number
  bodyRoll: number
  /** Тряска только головы */
  headPitch: number
  headYaw: number
  headRoll: number
  /** Высота над снегом (компенсация при падении, не уход под плоскость) */
  bob: number
}

/** Радиус «туловища» — меньше, чтобы сходились ближе перед ударом */
export const HERO_BOUNDS = {
  X_MIN: -2.05,
  X_MAX: 2.05,
  Z_MIN: -1.45,
  Z_MAX: 1.65,
  RADIUS: 0.22,
}

const { X_MIN, X_MAX, Z_MIN, Z_MAX, RADIUS } = HERO_BOUNDS
const bodies = new Map<number, HeroBody>()

/** Примерная высота модели → подъём центра при tip-over, чтобы лежать НА снегу */
const FALL_LIFT = 0.32

export function ensureHeroBody(id: number, x: number, z: number): HeroBody {
  let b = bodies.get(id)
  if (!b) {
    b = {
      id,
      x,
      z,
      dir: Math.random() * Math.PI * 2,
      mode: 'wander',
      tumble: 0,
      tumbleDur: 0.9,
      yaw: 0,
      bodyPitch: 0,
      bodyRoll: 0,
      headPitch: 0,
      headYaw: 0,
      headRoll: 0,
      bob: 0,
    }
    bodies.set(id, b)
  }
  return b
}

export function removeHeroBody(id: number) {
  bodies.delete(id)
}

function startTumble(b: HeroBody, awayAngle: number) {
  if (b.mode === 'tumble' && b.tumble < 0.45) return
  b.mode = 'tumble'
  b.tumble = 0
  b.tumbleDur = 1.25 + Math.random() * 0.4
  b.dir = awayAngle
}

function bounceFromEdges(b: HeroBody) {
  if (b.x <= X_MIN) {
    b.x = X_MIN + 0.04
    b.dir = 0.35 + Math.random() * 0.9
  } else if (b.x >= X_MAX) {
    b.x = X_MAX - 0.04
    b.dir = Math.PI - (0.35 + Math.random() * 0.9)
  }
  if (b.z <= Z_MIN) {
    b.z = Z_MIN + 0.04
    b.dir = -0.45 + Math.random() * 0.9
  } else if (b.z >= Z_MAX) {
    b.z = Z_MAX - 0.04
    b.dir = Math.PI + (-0.45 + Math.random() * 0.9)
  }
}

/** Раз за кадр после апдейта позиций акторами */
export function resolveHeroPhysics(dt: number) {
  const list = [...bodies.values()]

  for (const b of list) {
    if (b.mode !== 'tumble') bounceFromEdges(b)
  }

  for (let i = 0; i < list.length; i++) {
    for (let j = i + 1; j < list.length; j++) {
      const a = list[i]
      const b = list[j]
      const dx = b.x - a.x
      const dz = b.z - a.z
      const dist = Math.hypot(dx, dz) || 0.0001
      if (dist >= RADIUS * 2) continue

      const nx = dx / dist
      const nz = dz / dist
      const overlap = RADIUS * 2 - dist
      // Жёсткое разведение — без «мягкого» недолёта
      a.x -= nx * (overlap * 0.5 + 0.01)
      a.z -= nz * (overlap * 0.5 + 0.01)
      b.x += nx * (overlap * 0.5 + 0.01)
      b.z += nz * (overlap * 0.5 + 0.01)

      startTumble(a, Math.atan2(-nx, -nz) + (Math.random() - 0.5) * 0.5)
      startTumble(b, Math.atan2(nx, nz) + (Math.random() - 0.5) * 0.5)
    }
  }

  for (const b of list) {
    if (b.mode !== 'tumble') {
      b.bodyPitch *= Math.max(0, 1 - dt * 6)
      b.bodyRoll *= Math.max(0, 1 - dt * 6)
      b.headPitch *= Math.max(0, 1 - dt * 8)
      b.headYaw *= Math.max(0, 1 - dt * 8)
      b.headRoll *= Math.max(0, 1 - dt * 8)
      continue
    }

    b.tumble += dt / b.tumbleDur
    const u = Math.min(1, b.tumble)

    if (u < 0.28) {
      // Удар: отскок + тряска головы, корпус ещё стоит
      const p = u / 0.28
      b.bodyPitch = p * 0.15
      b.bodyRoll = 0
      b.headPitch = Math.sin(u * 55) * 0.28
      b.headYaw = Math.sin(u * 41) * 0.4
      b.headRoll = Math.sin(u * 63) * 0.22
      b.bob = 0
      b.x += Math.sin(b.dir) * 0.55 * dt
      b.z += Math.cos(b.dir) * 0.55 * dt
    } else if (u < 0.62) {
      // Падение на снег: корпус ложится, центр поднимаем — не проваливаемся
      const p = (u - 0.28) / 0.34
      b.bodyPitch = 0.15 + p * 1.25
      b.bodyRoll = p * 0.35 * (b.id % 2 === 0 ? 1 : -1)
      b.headPitch = Math.sin(u * 30) * 0.25
      b.headYaw = Math.sin(u * 22) * 0.35
      b.headRoll = Math.sin(u * 26) * 0.2
      b.bob = Math.sin(Math.min(b.bodyPitch, Math.PI / 2)) * FALL_LIFT
      b.x += Math.sin(b.dir) * 0.18 * dt
      b.z += Math.cos(b.dir) * 0.18 * dt
    } else if (u < 0.82) {
      // Лежит на снегу, головой трясёт
      b.bodyPitch = 1.4
      b.bodyRoll = (b.id % 2 === 0 ? 1 : -1) * 0.35
      b.headPitch = Math.sin(u * 48) * 0.32
      b.headYaw = Math.sin(u * 37) * 0.45
      b.headRoll = Math.sin(u * 52) * 0.28
      b.bob = Math.sin(Math.PI / 2) * FALL_LIFT
    } else {
      // Встаёт
      const p = (u - 0.82) / 0.18
      b.bodyPitch = 1.4 * (1 - p)
      b.bodyRoll = (b.id % 2 === 0 ? 1 : -1) * 0.35 * (1 - p)
      b.headPitch = Math.sin(u * 20) * 0.15 * (1 - p)
      b.headYaw = 0
      b.headRoll = 0
      b.bob = Math.sin(b.bodyPitch) * FALL_LIFT
    }

    bounceFromEdges(b)

    if (u >= 1) {
      b.mode = 'wander'
      b.tumble = 0
      b.bodyPitch = 0
      b.bodyRoll = 0
      b.headPitch = 0
      b.headYaw = 0
      b.headRoll = 0
      b.bob = 0
      b.dir += (Math.random() - 0.5) * 1.4
    }
  }
}
