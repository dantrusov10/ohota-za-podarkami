/** Движение героев: край поля + мягкое разведение (без падений) */

export type HeroBody = {
  id: number
  x: number
  z: number
  dir: number
  mode: 'seek' | 'wander'
  yaw: number
  bob: number
}

export const HERO_BOUNDS = {
  X_MIN: -2.05,
  X_MAX: 2.05,
  Z_MIN: -1.45,
  Z_MAX: 1.65,
  RADIUS: 0.3,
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
      yaw: 0,
      bob: 0,
    }
    bodies.set(id, b)
  }
  return b
}

export function removeHeroBody(id: number) {
  bodies.delete(id)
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
export function resolveHeroPhysics(_dt: number) {
  const list = [...bodies.values()]

  for (const b of list) bounceFromEdges(b)

  // Мягкое разведение — не ходят друг сквозь друга, без тряски/падений
  for (let i = 0; i < list.length; i++) {
    for (let j = i + 1; j < list.length; j++) {
      const a = list[i]
      const b = list[j]
      const dx = b.x - a.x
      const dz = b.z - a.z
      const dist = Math.hypot(dx, dz) || 0.0001
      const minDist = RADIUS * 2
      if (dist >= minDist) continue

      const nx = dx / dist
      const nz = dz / dist
      const push = (minDist - dist) * 0.55
      a.x -= nx * push
      a.z -= nz * push
      b.x += nx * push
      b.z += nz * push

      // слегка разводят курсы, чтобы не залипали
      if (a.mode === 'wander') a.dir -= 0.35
      if (b.mode === 'wander') b.dir += 0.35
    }
  }

  for (const b of list) bounceFromEdges(b)
}
