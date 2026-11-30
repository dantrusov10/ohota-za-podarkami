import {
  Suspense,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
  type RefObject,
} from 'react'
import { Canvas, useFrame, useThree } from '@react-three/fiber'
import { useGLTF } from '@react-three/drei'
import type { Group } from 'three'
import * as THREE from 'three'
import { isLiteVisuals } from '../lib/device'
import { ensureHeroBody, resolveHeroPhysics } from '../lib/heroSim'
import {
  stageDirector,
  type StageHeroInstance,
  type StageSeek,
} from '../lib/stageDirector'

const base = `${import.meta.env.BASE_URL}models/`

function TransparentClear() {
  const { gl } = useThree()
  useLayoutEffect(() => {
    gl.setClearColor(0x000000, 0)
  }, [gl])
  return null
}

/** Без lookAt камера смотрит горизонтально мимо диорамы — сцена «пропадает» */
function FramedCamera({ lite }: { lite: boolean }) {
  const { camera, size } = useThree()
  useLayoutEffect(() => {
    const tall = size.height > size.width * 1.1
    camera.position.set(0, tall ? 2.55 : 2.25, tall ? 6.8 : 6.2)
    camera.lookAt(0, tall ? 0.05 : 0.15, 0)
    if ('fov' in camera) {
      ;(camera as THREE.PerspectiveCamera).fov = tall ? 42 : 38
      ;(camera as THREE.PerspectiveCamera).updateProjectionMatrix()
    }
  }, [camera, size.height, size.width, lite])
  return null
}

function Model({
  path,
  scale = 1,
  position = [0, 0, 0],
  rotation = [0, 0, 0],
}: {
  path: string
  scale?: number | [number, number, number]
  position?: [number, number, number]
  rotation?: [number, number, number]
}) {
  const { scene } = useGLTF(base + path)
  const cloned = useMemo(() => {
    const c = scene.clone(true)
    c.traverse((obj) => {
      const mesh = obj as THREE.Mesh
      if (mesh.isMesh && mesh.material) {
        const mats = Array.isArray(mesh.material) ? mesh.material : [mesh.material]
        mats.forEach((m) => {
          const mat = m as THREE.MeshStandardMaterial
          if (mat.map) mat.map.colorSpace = THREE.SRGBColorSpace
          mat.needsUpdate = true
        })
      }
    })
    return c
  }, [scene])
  return <primitive object={cloned} scale={scale} position={position} rotation={rotation} />
}

function SpinningSnowflake({
  position,
  speed = 1,
  size = 0.22,
  path = 'snowflake-a.glb',
}: {
  position: [number, number, number]
  speed?: number
  size?: number
  path?: string
}) {
  const ref = useRef<Group>(null)
  useFrame((state, dt) => {
    if (!ref.current) return
    ref.current.rotation.y += dt * speed
    ref.current.rotation.x += dt * speed * 0.25
    ref.current.position.y = position[1] + Math.sin(state.clock.elapsedTime * speed + position[0]) * 0.08
  })
  return (
    <group ref={ref} position={position}>
      <Model path={path} scale={size} />
    </group>
  )
}

function FallingSnow({ count }: { count: number }) {
  const speeds = useMemo(() => {
    const s = new Float32Array(count)
    for (let i = 0; i < count; i++) s[i] = 0.4 + Math.random() * 0.9
    return s
  }, [count])

  const geo = useMemo(() => {
    const positions = new Float32Array(count * 3)
    for (let i = 0; i < count; i++) {
      positions[i * 3] = (Math.random() - 0.5) * 11
      positions[i * 3 + 1] = Math.random() * 5.5
      positions[i * 3 + 2] = (Math.random() - 0.5) * 6
    }
    const g = new THREE.BufferGeometry()
    g.setAttribute('position', new THREE.BufferAttribute(positions, 3))
    return g
  }, [count])

  const mat = useMemo(
    () =>
      new THREE.PointsMaterial({
        size: 0.055,
        color: '#fff6ec',
        transparent: true,
        opacity: 0.82,
        depthWrite: false,
        sizeAttenuation: true,
      }),
    [],
  )

  useFrame((_, dt) => {
    const attr = geo.getAttribute('position') as THREE.BufferAttribute
    if (!attr) return
    const burst = stageDirector.snowIntensity()
    const mul = 1 + burst * 2.8
    mat.size = 0.055 + burst * 0.08
    mat.opacity = 0.72 + burst * 0.28
    for (let i = 0; i < count; i++) {
      let y = attr.getY(i) - speeds[i] * dt * mul
      if (y < -0.8) {
        y = 4.5
        attr.setX(i, (Math.random() - 0.5) * 11)
      }
      attr.setY(i, y)
      attr.setX(i, attr.getX(i) + Math.sin(y + i) * dt * (0.14 + burst * 0.35))
    }
    attr.needsUpdate = true
  })

  return <points geometry={geo} material={mat} />
}

/** Дед Мороз на санях — компактный силуэт, целиком в кадре */
function SantaFlyby() {
  const ref = useRef<Group>(null)
  const nextAt = useRef(2 + Math.random() * 3)
  const flying = useRef(false)
  const t0 = useRef(0)
  const duration = useRef(10)

  useFrame(({ clock }) => {
    if (!ref.current) return
    const t = clock.elapsedTime
    if (!flying.current) {
      ref.current.visible = false
      if (t >= nextAt.current) {
        flying.current = true
        t0.current = t
        duration.current = 9 + Math.random() * 2
        ref.current.visible = true
        // ниже и чуть дальше — весь экипаж в кадре над диорамой
        ref.current.position.set(-4.6, 1.05, -1.05)
        ref.current.rotation.set(0.05, Math.PI / 2, 0.02)
        ref.current.scale.setScalar(0.48)
      }
      return
    }
    const u = (t - t0.current) / duration.current
    if (u >= 1) {
      flying.current = false
      nextAt.current = t + 10 + Math.random() * 10
      ref.current.visible = false
      return
    }
    const x = -4.6 + u * 9.2
    const y = 1.1 + Math.sin(u * Math.PI) * 0.28 + Math.sin(t * 2.1) * 0.025
    const z = -1.05 + Math.sin(u * Math.PI) * 0.15
    ref.current.position.set(x, y, z)
    ref.current.rotation.z = 0.03 + Math.sin(t * 2.8) * 0.025
    ref.current.rotation.x = 0.05 + Math.sin(t * 2) * 0.02
  })

  const brown = '#6b3e24'
  const gold = '#d4af37'
  return (
    <group ref={ref} visible={false}>
      {[ -1.15, -0.7, -0.28 ].map((px, i) => (
        <group key={i} position={[px, 0.02, i === 1 ? -0.08 : 0.05]} rotation={[0, Math.PI / 2, 0]} scale={0.72 - i * 0.05}>
          <mesh position={[0, 0.18, 0]}>
            <boxGeometry args={[0.22, 0.18, 0.42]} />
            <meshStandardMaterial color={brown} roughness={0.7} />
          </mesh>
          <mesh position={[0, 0.34, 0.14]}>
            <boxGeometry args={[0.16, 0.13, 0.18]} />
            <meshStandardMaterial color={brown} roughness={0.7} />
          </mesh>
          <mesh position={[0.05, 0.42, 0.16]} rotation={[0.35, 0, 0.45]}>
            <coneGeometry args={[0.03, 0.16, 5]} />
            <meshStandardMaterial color={gold} roughness={0.4} />
          </mesh>
          <mesh position={[-0.05, 0.42, 0.16]} rotation={[0.35, 0, -0.45]}>
            <coneGeometry args={[0.03, 0.16, 5]} />
            <meshStandardMaterial color={gold} roughness={0.4} />
          </mesh>
        </group>
      ))}
      <mesh position={[0.32, 0.05, 0]}>
        <boxGeometry args={[0.72, 0.2, 0.42]} />
        <meshStandardMaterial color="#b01e2f" roughness={0.45} metalness={0.15} />
      </mesh>
      <mesh position={[0.32, -0.08, 0.18]} rotation={[0, 0, 0.1]}>
        <boxGeometry args={[0.78, 0.045, 0.05]} />
        <meshStandardMaterial color={gold} roughness={0.35} metalness={0.4} />
      </mesh>
      <mesh position={[0.32, -0.08, -0.18]} rotation={[0, 0, 0.1]}>
        <boxGeometry args={[0.78, 0.045, 0.05]} />
        <meshStandardMaterial color={gold} roughness={0.35} metalness={0.4} />
      </mesh>
      <mesh position={[0.58, 0.24, 0]}>
        <sphereGeometry args={[0.16, 10, 10]} />
        <meshStandardMaterial color="#1f6b3a" roughness={0.7} />
      </mesh>
      <group position={[0.12, 0.28, 0]}>
        <mesh position={[0, -0.02, 0]}>
          <sphereGeometry args={[0.14, 10, 10]} />
          <meshStandardMaterial color="#c41e3a" roughness={0.55} />
        </mesh>
        <mesh position={[0, 0.12, 0]}>
          <sphereGeometry args={[0.1, 10, 10]} />
          <meshStandardMaterial color="#f2d2b6" roughness={0.6} />
        </mesh>
        <mesh position={[0, 0.22, 0]} rotation={[0.2, 0, 0]}>
          <coneGeometry args={[0.1, 0.2, 8]} />
          <meshStandardMaterial color="#c41e3a" roughness={0.55} />
        </mesh>
        <mesh position={[0, 0.32, 0]}>
          <sphereGeometry args={[0.03, 6, 6]} />
          <meshStandardMaterial color="#fff6ec" roughness={0.8} />
        </mesh>
      </group>
    </group>
  )
}

function TreeSway({
  children,
  amp = 0.04,
  speed = 0.55,
  phase = 0,
}: {
  children: ReactNode
  amp?: number
  speed?: number
  phase?: number
}) {
  const ref = useRef<Group>(null)
  useFrame(({ clock }) => {
    if (!ref.current) return
    const t = clock.elapsedTime * speed + phase
    ref.current.rotation.z = Math.sin(t) * amp
    ref.current.rotation.x = Math.sin(t * 0.7 + 1.2) * amp * 0.35
  })
  return <group ref={ref}>{children}</group>
}

function GiftIdle({ children, phase = 0 }: { children: ReactNode; phase?: number }) {
  const ref = useRef<Group>(null)
  useFrame(({ clock }) => {
    if (!ref.current) return
    const t = clock.elapsedTime * 0.9 + phase
    ref.current.position.y = Math.sin(t) * 0.012
    ref.current.rotation.y = Math.sin(t * 0.45) * 0.04
  })
  return <group ref={ref}>{children}</group>
}

/**
 * Корень: позиция+yaw. Корпус: падение.
 * Снеговик: голова отдельно. Олень: Kenney GLB (верх) + ноги отдельно.
 */
function HeroActor({
  hero,
  startX,
  startZ,
  y = -0.72,
  gait = 1,
  runSpeed = 1.35,
  walkSpeed = 0.38,
}: {
  hero: StageHeroInstance
  startX: number
  startZ: number
  y?: number
  gait?: number
  runSpeed?: number
  walkSpeed?: number
}) {
  const root = useRef<Group>(null)
  const bodyGrp = useRef<Group>(null)
  const headGrp = useRef<Group>(null)
  const legsRef = useRef<Group>(null)
  const body = useRef(ensureHeroBody(hero.id, startX, startZ))
  const seekId = useRef(0)
  const lastSeek = useRef<StageSeek | null>(null)
  const wanderUntil = useRef(0)
  const walkPhase = useRef(Math.random() * Math.PI * 2)
  const targetDir = useRef(body.current.dir)

  useEffect(() => {
    body.current = ensureHeroBody(hero.id, startX, startZ)
    targetDir.current = body.current.dir
    return stageDirector.subscribe(() => {
      const s = stageDirector.seek
      if (s && s.id !== seekId.current) {
        seekId.current = s.id
        lastSeek.current = s
        if (body.current.mode !== 'tumble') body.current.mode = 'seek'
      }
    })
  }, [hero.id, startX, startZ])

  useFrame(({ clock }, dt) => {
    if (!root.current || !bodyGrp.current) return
    const t = clock.elapsedTime
    const b = body.current
    let moving = false
    const dampDt = Math.min(dt, 0.05)

    if (b.mode === 'tumble') {
      // физика в resolveHeroPhysics
    } else if (b.mode === 'seek' && lastSeek.current) {
      const tx = lastSeek.current.x + (hero.id % 5) * 0.1 - 0.2
      const tz = lastSeek.current.z + (hero.id % 3) * 0.12 - 0.12
      const dx = tx - b.x
      const dz = tz - b.z
      const dist = Math.hypot(dx, dz)
      if (dist < 0.12) {
        b.x = tx
        b.z = tz
        b.mode = 'wander'
        targetDir.current = Math.atan2(dx, dz) + (Math.random() > 0.5 ? 1 : -1) * (0.5 + Math.random() * 0.6)
        wanderUntil.current = t + 2.8 + Math.random() * 3
      } else {
        targetDir.current = Math.atan2(dx, dz)
        b.dir = THREE.MathUtils.damp(b.dir, targetDir.current, 3.2, dampDt)
        const step = Math.min(dist, runSpeed * dampDt)
        b.x += Math.sin(b.dir) * step
        b.z += Math.cos(b.dir) * step
        moving = true
      }
    } else {
      if (t > wanderUntil.current) {
        targetDir.current += (Math.random() - 0.5) * 0.7
        wanderUntil.current = t + 2.8 + Math.random() * 3.5
      }
      b.dir = THREE.MathUtils.damp(b.dir, targetDir.current, 2.4, dampDt)
      b.x += Math.sin(b.dir) * walkSpeed * dampDt
      b.z += Math.cos(b.dir) * walkSpeed * dampDt
      moving = true
    }

    const pace = b.mode === 'seek' ? 6.5 : 4.2
    const runBob =
      b.mode === 'tumble'
        ? b.bob
        : moving
          ? Math.abs(Math.sin(t * pace * gait)) * (b.mode === 'seek' ? 0.022 : 0.014)
          : 0
    b.yaw = THREE.MathUtils.damp(b.yaw, b.dir, b.mode === 'tumble' ? 1.6 : 3.2, dampDt)
    if (b.mode !== 'tumble') b.bob = runBob

    if (moving && b.mode !== 'tumble') {
      walkPhase.current += dampDt * pace * gait
    }

    root.current.position.set(b.x, y + b.bob, b.z)
    root.current.rotation.set(0, b.yaw, 0)

    const walkLean = moving && b.mode !== 'tumble' ? Math.sin(t * pace * gait) * 0.015 : 0
    bodyGrp.current.rotation.set(b.bodyPitch + walkLean, 0, b.bodyRoll)

    if (headGrp.current) {
      headGrp.current.rotation.set(b.headPitch, b.headYaw, b.headRoll)
    }

    if (legsRef.current && hero.kind === 'reindeer') {
      const amp = moving && b.mode !== 'tumble' ? (b.mode === 'seek' ? 0.55 : 0.4) : 0
      const ph = walkPhase.current
      legsRef.current.children.forEach((leg, i) => {
        const swing = Math.sin(ph + (i % 2 === 0 ? 0 : Math.PI) + (i < 2 ? 0.12 : -0.12)) * amp
        leg.rotation.x = swing
      })
    }
  })

  return (
    <group ref={root}>
      <group ref={bodyGrp}>
        {hero.kind === 'snowman' ? (
          <SnowmanRig headRef={headGrp} />
        ) : (
          <ReindeerRig headRef={headGrp} legsRef={legsRef} />
        )}
      </group>
    </group>
  )
}

/** Снеговик: две палки-руки + голова отдельно */
function SnowmanRig({ headRef }: { headRef: RefObject<Group | null> }) {
  const snow = '#f2f6fb'
  const coal = '#1a1520'
  const stick = '#5c3a1e'
  const scarf = '#c41e3a'
  const carrot = '#e8792f'
  return (
    <group scale={0.58}>
      <mesh position={[0, 0.28, 0]}>
        <sphereGeometry args={[0.32, 16, 16]} />
        <meshStandardMaterial color={snow} roughness={0.85} />
      </mesh>
      <mesh position={[0, 0.62, 0]}>
        <sphereGeometry args={[0.24, 14, 14]} />
        <meshStandardMaterial color={snow} roughness={0.85} />
      </mesh>
      {/* шарф — короткий виток, не «полукруг-руки» */}
      <mesh position={[0.14, 0.58, 0.1]} rotation={[0.3, 0.4, 0.5]}>
        <boxGeometry args={[0.08, 0.28, 0.05]} />
        <meshStandardMaterial color={scarf} roughness={0.7} />
      </mesh>
      {/* две отдельные руки */}
      <group position={[0.3, 0.62, 0]} rotation={[0, 0, -0.85]}>
        <mesh position={[0, -0.18, 0]}>
          <cylinderGeometry args={[0.025, 0.03, 0.38, 6]} />
          <meshStandardMaterial color={stick} roughness={0.85} />
        </mesh>
        <mesh position={[0.04, -0.38, 0]} rotation={[0, 0, 0.6]}>
          <cylinderGeometry args={[0.015, 0.018, 0.1, 5]} />
          <meshStandardMaterial color={stick} roughness={0.85} />
        </mesh>
        <mesh position={[-0.04, -0.38, 0]} rotation={[0, 0, -0.5]}>
          <cylinderGeometry args={[0.015, 0.018, 0.1, 5]} />
          <meshStandardMaterial color={stick} roughness={0.85} />
        </mesh>
      </group>
      <group position={[-0.3, 0.62, 0]} rotation={[0, 0, 0.85]}>
        <mesh position={[0, -0.18, 0]}>
          <cylinderGeometry args={[0.025, 0.03, 0.38, 6]} />
          <meshStandardMaterial color={stick} roughness={0.85} />
        </mesh>
        <mesh position={[0.04, -0.38, 0]} rotation={[0, 0, 0.5]}>
          <cylinderGeometry args={[0.015, 0.018, 0.1, 5]} />
          <meshStandardMaterial color={stick} roughness={0.85} />
        </mesh>
        <mesh position={[-0.04, -0.38, 0]} rotation={[0, 0, -0.6]}>
          <cylinderGeometry args={[0.015, 0.018, 0.1, 5]} />
          <meshStandardMaterial color={stick} roughness={0.85} />
        </mesh>
      </group>
      <group ref={headRef} position={[0, 0.92, 0]}>
        <mesh>
          <sphereGeometry args={[0.18, 14, 14]} />
          <meshStandardMaterial color={snow} roughness={0.85} />
        </mesh>
        <mesh position={[0.06, 0.04, 0.15]}>
          <sphereGeometry args={[0.025, 8, 8]} />
          <meshStandardMaterial color={coal} roughness={0.9} />
        </mesh>
        <mesh position={[-0.06, 0.04, 0.15]}>
          <sphereGeometry args={[0.025, 8, 8]} />
          <meshStandardMaterial color={coal} roughness={0.9} />
        </mesh>
        <mesh position={[0, 0.0, 0.18]} rotation={[Math.PI / 2, 0, 0]}>
          <coneGeometry args={[0.035, 0.14, 8]} />
          <meshStandardMaterial color={carrot} roughness={0.65} />
        </mesh>
        <mesh position={[0, 0.16, 0]}>
          <cylinderGeometry args={[0.2, 0.2, 0.04, 16]} />
          <meshStandardMaterial color={coal} roughness={0.7} />
        </mesh>
        <mesh position={[0, 0.28, 0]}>
          <cylinderGeometry args={[0.12, 0.12, 0.2, 16]} />
          <meshStandardMaterial color={coal} roughness={0.7} />
        </mesh>
      </group>
    </group>
  )
}

/** Kenney-олень: корпус GLB обрезан снизу, ноги анимируются, голова кивает */
function ReindeerRig({
  headRef,
  legsRef,
}: {
  headRef: RefObject<Group | null>
  legsRef: RefObject<Group | null>
}) {
  const { scene } = useGLTF(base + 'reindeer.glb')
  const { gl } = useThree()
  const clipLocal = useMemo(() => new THREE.Plane(new THREE.Vector3(0, 1, 0), -0.28), [])
  const clipWorld = useMemo(() => new THREE.Plane(), [])
  const bodyRef = useRef<Group>(null)

  useLayoutEffect(() => {
    gl.localClippingEnabled = true
  }, [gl])

  const cloned = useMemo(() => {
    const c = scene.clone(true)
    c.traverse((obj) => {
      const mesh = obj as THREE.Mesh
      if (!mesh.isMesh || !mesh.material) return
      const src = Array.isArray(mesh.material) ? mesh.material : [mesh.material]
      const next = src.map((m) => {
        const mat = (m as THREE.MeshStandardMaterial).clone()
        if (mat.map) mat.map.colorSpace = THREE.SRGBColorSpace
        mat.clippingPlanes = [clipWorld]
        mat.clipShadows = true
        mat.needsUpdate = true
        return mat
      })
      mesh.material = next.length === 1 ? next[0] : next
    })
    return c
  }, [scene, clipWorld])

  useFrame(() => {
    if (!bodyRef.current) return
    clipWorld.copy(clipLocal).applyMatrix4(bodyRef.current.matrixWorld)
  })

  const fur = '#6b4228'
  const hoof = '#2a1810'
  const neckY = 0.4

  return (
    <group>
      <group ref={headRef} position={[0, neckY, 0.05]}>
        <group ref={bodyRef} position={[0, -neckY, -0.05]} scale={0.4}>
          <primitive object={cloned} />
        </group>
      </group>
      <group ref={legsRef} scale={0.4}>
        {(
          [
            [0.14, 0.3, 0.2],
            [-0.14, 0.3, 0.2],
            [0.13, 0.3, -0.22],
            [-0.13, 0.3, -0.22],
          ] as const
        ).map((p, i) => (
          <group key={i} position={p}>
            <mesh position={[0, -0.18, 0]}>
              <capsuleGeometry args={[0.04, 0.26, 3, 6]} />
              <meshStandardMaterial color={fur} roughness={0.75} />
            </mesh>
            <mesh position={[0, -0.36, 0.02]}>
              <boxGeometry args={[0.07, 0.05, 0.1]} />
              <meshStandardMaterial color={hoof} roughness={0.9} />
            </mesh>
          </group>
        ))}
      </group>
    </group>
  )
}

function PhysicsStepper() {
  // Без priority: любой priority>0 в R3F отключает автоматический gl.render
  useFrame((_, dt) => {
    resolveHeroPhysics(Math.min(dt, 0.05))
  })
  return null
}

function HeroesLayer() {
  const [heroes, setHeroes] = useState(() => stageDirector.heroes)
  useEffect(() => stageDirector.subscribe(() => setHeroes([...stageDirector.heroes])), [])

  return (
    <>
      {heroes.map((h, i) => (
        <HeroActor
          key={h.id}
          hero={h}
          startX={-1.1 + (i % 4) * 0.65}
          startZ={0.55 - Math.floor(i / 4) * 0.5}
          gait={0.85 + (i % 3) * 0.08}
          runSpeed={1.15 + (i % 4) * 0.12}
          walkSpeed={0.32 + (i % 3) * 0.06}
        />
      ))}
      <PhysicsStepper />
    </>
  )
}

/** Свет + площадка без Suspense — иначе при зависании GLB сцена остаётся пустой */
function SceneBase({ lite }: { lite: boolean }) {
  return (
    <>
      <TransparentClear />
      <FramedCamera lite={lite} />
      <ambientLight intensity={0.7} color="#d0dcff" />
      <directionalLight position={[3, 6, 4]} intensity={1.35} color="#ffe0b8" />
      <pointLight position={[-3, 2.4, 1.2]} intensity={1.2} color="#ff7a6e" distance={10} />
      <pointLight position={[3, 3, 0.8]} intensity={0.9} color="#7dffb3" distance={9} />
      <spotLight position={[0, 5.5, 2.5]} angle={0.65} penumbra={0.75} intensity={1.0} color="#ffd27a" />

      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.72, 0]} receiveShadow={false}>
        <circleGeometry args={[5.4, lite ? 32 : 64]} />
        <meshStandardMaterial color="#eef3fb" roughness={0.88} metalness={0.04} emissive="#9eb0d0" emissiveIntensity={0.12} />
      </mesh>
      <FallingSnow count={lite ? 70 : 140} />
      <SantaFlyby />
    </>
  )
}

function SceneModels({ lite }: { lite: boolean }) {
  const treeScale = lite ? 0.95 : 1
  return (
    <>
      <TreeSway amp={0.04} speed={0.5} phase={0}>
        <Model
          path="tree-decorated.glb"
          scale={1.08 * treeScale}
          position={[-1.95, -0.72, -0.45]}
          rotation={[0, 0.7, 0]}
        />
      </TreeSway>
      <TreeSway amp={0.035} speed={0.62} phase={1.4}>
        <Model
          path="tree-decorated-snow.glb"
          scale={1.0 * treeScale}
          position={[1.95, -0.72, -0.55]}
          rotation={[0, -0.75, 0]}
        />
      </TreeSway>
      <TreeSway amp={0.028} speed={0.45} phase={2.1}>
        <Model
          path="tree-decorated.glb"
          scale={0.78 * treeScale}
          position={[-1.35, -0.72, -1.35]}
          rotation={[0, 0.2, 0]}
        />
      </TreeSway>
      <TreeSway amp={0.03} speed={0.58} phase={0.7}>
        <Model
          path="tree-decorated-snow.glb"
          scale={0.72 * treeScale}
          position={[1.4, -0.72, -1.4]}
          rotation={[0, -0.3, 0]}
        />
      </TreeSway>
      <TreeSway amp={0.022} speed={0.4} phase={2.8}>
        <Model
          path="tree-decorated.glb"
          scale={0.58 * treeScale}
          position={[0.05, -0.72, -1.85]}
          rotation={[0, 0.9, 0]}
        />
      </TreeSway>
      <TreeSway amp={0.026} speed={0.52} phase={1.1}>
        <Model
          path="tree-decorated-snow.glb"
          scale={0.5 * treeScale}
          position={[-0.55, -0.72, -2.05]}
          rotation={[0, -1.1, 0]}
        />
      </TreeSway>
      <TreeSway amp={0.024} speed={0.48} phase={2.4}>
        <Model
          path="tree-decorated.glb"
          scale={0.48 * treeScale}
          position={[0.75, -0.72, -2.0]}
          rotation={[0, 0.4, 0]}
        />
      </TreeSway>

      <HeroesLayer />

      <GiftIdle phase={0}>
        <Model path="present-a-cube.glb" scale={0.48} position={[1.35, -0.7, 1.05]} />
      </GiftIdle>
      <GiftIdle phase={1.2}>
        <Model path="present-b-cube.glb" scale={0.38} position={[1.75, -0.7, 0.75]} rotation={[0, 0.7, 0]} />
      </GiftIdle>
      {!lite && (
        <>
          <GiftIdle phase={2.1}>
            <Model path="present-a-rectangle.glb" scale={0.4} position={[-1.55, -0.7, 1.1]} rotation={[0, -0.5, 0]} />
          </GiftIdle>
          <GiftIdle phase={0.6}>
            <Model path="candy-cane-red.glb" scale={0.4} position={[-1.2, -0.42, 1.25]} rotation={[0.15, 0.4, 0.1]} />
          </GiftIdle>
        </>
      )}

      <SpinningSnowflake position={[-1.9, 1.45, 0.3]} speed={0.75} size={0.3} />
      <SpinningSnowflake position={[1.95, 1.55, 0.15]} speed={1.05} size={0.24} path="snowflake-b.glb" />
      {!lite && (
        <>
          <SpinningSnowflake position={[-0.7, 1.9, -0.5]} speed={0.9} size={0.26} />
          <SpinningSnowflake position={[0.85, 1.75, -0.35]} speed={1.2} size={0.18} path="snowflake-b.glb" />
        </>
      )}

      {/* Простая тень без ContactShadows — тот чанк ~900KB вешал Suspense на пустом канвасе */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.71, 0]}>
        <circleGeometry args={[2.8, 40]} />
        <meshBasicMaterial color="#1a1024" transparent opacity={0.22} depthWrite={false} />
      </mesh>
    </>
  )
}

useGLTF.preload(base + 'tree-decorated.glb')
useGLTF.preload(base + 'tree-decorated-snow.glb')
useGLTF.preload(base + 'snowman-hat.glb')
useGLTF.preload(base + 'present-a-cube.glb')
useGLTF.preload(base + 'present-b-cube.glb')
useGLTF.preload(base + 'present-a-rectangle.glb')
useGLTF.preload(base + 'snowflake-a.glb')
useGLTF.preload(base + 'snowflake-b.glb')
useGLTF.preload(base + 'candy-cane-red.glb')
useGLTF.preload(base + 'reindeer.glb')

export function Scene3D() {
  const lite = isLiteVisuals()
  return (
    <div className="scene3d-layer" aria-hidden>
      <Canvas
        dpr={lite ? 1 : [1, 1.5]}
        frameloop="always"
        camera={{ position: [0, 2.25, 6.2], fov: 38, near: 0.1, far: 60 }}
        gl={{
          alpha: true,
          antialias: !lite,
          premultipliedAlpha: false,
          powerPreference: 'default',
          failIfMajorPerformanceCaveat: false,
          preserveDrawingBuffer: true,
        }}
        onCreated={({ gl, camera }) => {
          gl.domElement.style.pointerEvents = 'none'
          gl.setClearColor(0x000000, 0)
          gl.localClippingEnabled = true
          camera.position.set(0, 2.25, 6.2)
          camera.lookAt(0, 0.15, 0)
          camera.updateMatrixWorld()
          if ('updateProjectionMatrix' in camera) {
            ;(camera as THREE.PerspectiveCamera).updateProjectionMatrix()
          }
        }}
        style={{ width: '100%', height: '100%', background: 'transparent', pointerEvents: 'none' }}
      >
        <SceneBase lite={lite} />
        <Suspense fallback={null}>
          <SceneModels lite={lite} />
        </Suspense>
      </Canvas>
    </div>
  )
}
