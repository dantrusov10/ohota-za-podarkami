/** Общая физика героев: край без фриза + забавные столкновения */

export type HeroBody = {
  id: number
  x: number
  z: number
  dir: number
  mode: 'seek' | 'wander' | 'tumble'
  tumble: number
  tumbleDur: number
  yaw: number
  roll: number
  pitch: number
  bob: number
}

export const HERO_BOUNDS = {
  X_MIN: -2.05,
  X_MAX: 2.05,
  Z_MIN: -1.45,
  Z_MAX: 1.65,
  RADIUS: 0.38,
}

const { X_MIN, X_MAX, Z_MIN, Z_MAX, RADIUS } = HERO_BOUNDS
const bodies = new Map<number, HeroBody>()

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
      roll: 0,
      pitch: 0,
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
  if (b.mode === 'tumble' && b.tumble < 0.5) return
  b.mode = 'tumble'
  b.tumble = 0
  b.tumbleDur = 0.8 + Math.random() * 0.5
  b.dir = awayAngle
}

function bounceFromEdges(b: HeroBody) {
  // движение: x += sin(dir)*s, z += cos(dir)*s
  if (b.x <= X_MIN) {
    b.x = X_MIN + 0.04
    b.dir = 0.35 + Math.random() * 0.9 // вправо-вперёд/назад
  } else if (b.x >= X_MAX) {
    b.x = X_MAX - 0.04
    b.dir = Math.PI - (0.35 + Math.random() * 0.9) // влево
  }
  if (b.z <= Z_MIN) {
    b.z = Z_MIN + 0.04
    b.dir = -0.45 + Math.random() * 0.9 // к камере (+z примерно через cos>0 → dir~0)
  } else if (b.z >= Z_MAX) {
    b.z = Z_MAX - 0.04
    b.dir = Math.PI + (-0.45 + Math.random() * 0.9) // от камеры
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
      a.x -= nx * overlap * 0.55
      a.z -= nz * overlap * 0.55
      b.x += nx * overlap * 0.55
      b.z += nz * overlap * 0.55

      startTumble(a, Math.atan2(-nx, -nz) + (Math.random() - 0.5) * 0.6)
      startTumble(b, Math.atan2(nx, nz) + (Math.random() - 0.5) * 0.6)
    }
  }

  for (const b of list) {
    if (b.mode !== 'tumble') {
      b.roll *= Math.max(0, 1 - dt * 5)
      b.pitch *= Math.max(0, 1 - dt * 5)
      continue
    }

    b.tumble += dt / b.tumbleDur
    const u = Math.min(1, b.tumble)

    if (u < 0.35) {
      const p = u / 0.35
      b.pitch = p * 1.2
      b.roll = Math.sin(u * 42) * 0.2
      b.bob = -p * 0.14
      b.x += Math.sin(b.dir) * 0.7 * dt
      b.z += Math.cos(b.dir) * 0.7 * dt
    } else if (u < 0.7) {
      b.pitch = 1.1
      b.roll = Math.sin(u * 58) * 0.65
      b.yaw += dt * 2.6
      b.bob = -0.14
    } else {
      const p = (u - 0.7) / 0.3
      b.pitch = 1.1 * (1 - p)
      b.roll = Math.sin(u * 28) * 0.25 * (1 - p)
      b.bob = -0.14 * (1 - p)
    }

    bounceFromEdges(b)

    if (u >= 1) {
      b.mode = 'wander'
      b.tumble = 0
      b.pitch = 0
      b.roll = 0
      b.bob = 0
      b.dir += (Math.random() - 0.5) * 1.4
    }
  }
}
