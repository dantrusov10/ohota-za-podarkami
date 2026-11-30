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

/** Жёстко внутри кадра камеры (не уходят за край экрана) */
export const HERO_BOUNDS = {
  X_MIN: -1.55,
  X_MAX: 1.55,
  Z_MIN: -0.95,
  Z_MAX: 1.25,
  RADIUS: 0.28,
}

const { X_MIN, X_MAX, Z_MIN, Z_MAX, RADIUS } = HERO_BOUNDS

export function clampHeroPos(x: number, z: number) {
  return {
    x: Math.min(X_MAX, Math.max(X_MIN, x)),
    z: Math.min(Z_MAX, Math.max(Z_MIN, z)),
  }
}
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
  const c = clampHeroPos(b.x, b.z)
  if (c.x !== b.x) {
    b.x = c.x
    b.dir = b.x <= X_MIN + 0.01 ? 0.35 + Math.random() * 0.9 : Math.PI - (0.35 + Math.random() * 0.9)
  }
  if (c.z !== b.z) {
    b.z = c.z
    b.dir = b.z <= Z_MIN + 0.01 ? -0.45 + Math.random() * 0.9 : Math.PI + (-0.45 + Math.random() * 0.9)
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
