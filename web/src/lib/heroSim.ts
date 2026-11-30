/** Движение героев: только край поля, без столкновений */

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
}

const { X_MIN, X_MAX, Z_MIN, Z_MAX } = HERO_BOUNDS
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
  for (const b of bodies.values()) {
    bounceFromEdges(b)
  }
}
