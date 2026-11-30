import { Suspense, useEffect, useLayoutEffect, useMemo, useRef, useState, type ReactNode } from 'react'
import { Canvas, useFrame, useThree } from '@react-three/fiber'
import { useGLTF } from '@react-three/drei'
import type { Group } from 'three'
import * as THREE from 'three'
import { isLiteVisuals } from '../lib/device'
import { ensureHeroBody, resolveHeroPhysics } from '../lib/heroSim'
import {
  stageDirector,
  type StageHeroInstance,
  type StageHeroKind,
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

/** Свой rAF: WebGLRenderer.setAnimationLoop на части GPU/WebKit не крутит кадры */
function RafRenderLoop() {
  const advance = useThree((s) => s.advance)
  useEffect(() => {
    let raf = 0
    const tick = (t: number) => {
      advance(t, true)
      raf = requestAnimationFrame(tick)
    }
    raf = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(raf)
  }, [advance])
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

/** Дед Мороз на санях с оленями — редкий пролёт по небу */
function SantaFlyby() {
  const ref = useRef<Group>(null)
  const nextAt = useRef(8 + Math.random() * 10)
  const flying = useRef(false)
  const t0 = useRef(0)

  useFrame(({ clock }, dt) => {
    if (!ref.current) return
    const t = clock.elapsedTime
    if (!flying.current) {
      ref.current.visible = false
      if (t >= nextAt.current) {
        flying.current = true
        t0.current = t
        ref.current.visible = true
        ref.current.position.set(-7.5, 2.35 + Math.random() * 0.35, -1.1)
        ref.current.rotation.set(0.08, Math.PI / 2, 0.05)
      }
      return
    }
    const u = (t - t0.current) / 11
    if (u >= 1) {
      flying.current = false
      nextAt.current = t + 16 + Math.random() * 18
      ref.current.visible = false
      return
    }
    const x = -7.5 + u * 15.5
    const y = 2.4 + Math.sin(u * Math.PI) * 0.45 + Math.sin(t * 2.2) * 0.04
    const z = -1.15 + Math.sin(u * Math.PI * 2) * 0.15
    ref.current.position.set(x, y, z)
    ref.current.rotation.z = 0.04 + Math.sin(t * 3) * 0.03
    ref.current.rotation.x = 0.06 + Math.sin(t * 2.4) * 0.02
    // лёгкий след «ускорения»
    void dt
  })

  return (
    <group ref={ref} visible={false}>
      {/* упряжка */}
      <Model path="reindeer.glb" scale={0.26} position={[-1.35, 0.02, 0.08]} rotation={[0, Math.PI / 2, 0]} />
      <Model path="reindeer.glb" scale={0.26} position={[-0.85, 0.02, -0.08]} rotation={[0, Math.PI / 2, 0]} />
      <Model path="reindeer.glb" scale={0.24} position={[-0.4, 0.02, 0.05]} rotation={[0, Math.PI / 2, 0]} />
      {/* сани */}
      <mesh position={[0.35, 0.02, 0]} castShadow={false}>
        <boxGeometry args={[0.9, 0.22, 0.48]} />
        <meshStandardMaterial color="#b01e2f" roughness={0.45} metalness={0.15} />
      </mesh>
      <mesh position={[0.35, -0.12, 0.2]} rotation={[0, 0, 0.15]}>
        <boxGeometry args={[0.95, 0.05, 0.06]} />
        <meshStandardMaterial color="#d4af37" roughness={0.35} metalness={0.4} />
      </mesh>
      <mesh position={[0.35, -0.12, -0.2]} rotation={[0, 0, 0.15]}>
        <boxGeometry args={[0.95, 0.05, 0.06]} />
        <meshStandardMaterial color="#d4af37" roughness={0.35} metalness={0.4} />
      </mesh>
      <mesh position={[0.7, 0.18, 0]}>
        <boxGeometry args={[0.12, 0.35, 0.42]} />
        <meshStandardMaterial color="#8b1522" roughness={0.5} />
      </mesh>
      {/* мешок подарков */}
      <mesh position={[0.55, 0.28, 0]}>
        <sphereGeometry args={[0.2, 12, 12]} />
        <meshStandardMaterial color="#1f6b3a" roughness={0.7} />
      </mesh>
      {/* Дед Мороз — низкополигональный «леденец» */}
      <group position={[0.15, 0.28, 0]}>
        <mesh position={[0, 0.12, 0]}>
          <sphereGeometry args={[0.11, 12, 12]} />
          <meshStandardMaterial color="#f2d2b6" roughness={0.6} />
        </mesh>
        <mesh position={[0, -0.02, 0]}>
          <sphereGeometry args={[0.16, 12, 12]} />
          <meshStandardMaterial color="#c41e3a" roughness={0.55} />
        </mesh>
        <mesh position={[0, 0.22, 0]} rotation={[0.2, 0, 0]}>
          <coneGeometry args={[0.12, 0.22, 10]} />
          <meshStandardMaterial color="#c41e3a" roughness={0.55} />
        </mesh>
        <mesh position={[0, 0.34, 0]}>
          <sphereGeometry args={[0.035, 8, 8]} />
          <meshStandardMaterial color="#fff6ec" roughness={0.8} />
        </mesh>
        <mesh position={[0, 0.02, 0.12]}>
          <boxGeometry args={[0.18, 0.06, 0.04]} />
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
 * Бежит к тапу → гуляет дальше.
 * Край и столкновения — через heroSim (падение / тряска головой / подъём).
 */
function HeroActor({
  hero,
  children,
  startX,
  startZ,
  y = -0.72,
  gait = 1,
  runSpeed = 2.6,
  walkSpeed = 0.85,
}: {
  hero: StageHeroInstance
  children: ReactNode
  startX: number
  startZ: number
  y?: number
  gait?: number
  runSpeed?: number
  walkSpeed?: number
}) {
  const ref = useRef<Group>(null)
  const body = useRef(ensureHeroBody(hero.id, startX, startZ))
  const seekId = useRef(0)
  const lastSeek = useRef<StageSeek | null>(null)
  const wanderUntil = useRef(0)

  useEffect(() => {
    body.current = ensureHeroBody(hero.id, startX, startZ)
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
    if (!ref.current) return
    const t = clock.elapsedTime
    const b = body.current

    if (b.mode === 'tumble') {
      // физика тумбла в resolveHeroPhysics
    } else if (b.mode === 'seek' && lastSeek.current) {
      const tx = lastSeek.current.x + (hero.id % 5) * 0.1 - 0.2
      const tz = lastSeek.current.z + (hero.id % 3) * 0.12 - 0.12
      const dx = tx - b.x
      const dz = tz - b.z
      const dist = Math.hypot(dx, dz)
      if (dist < 0.1) {
        b.x = tx
        b.z = tz
        b.mode = 'wander'
        b.dir = Math.atan2(dx, dz) + (Math.random() > 0.5 ? 1 : -1) * (0.7 + Math.random())
        wanderUntil.current = t + 2 + Math.random() * 2.5
      } else {
        const step = Math.min(dist, runSpeed * dt)
        b.x += (dx / dist) * step
        b.z += (dz / dist) * step
        b.dir = Math.atan2(dx, dz)
      }
    } else {
      if (t > wanderUntil.current) {
        b.dir += (Math.random() - 0.5) * 1.1
        wanderUntil.current = t + 1.6 + Math.random() * 2.4
      }
      b.x += Math.sin(b.dir) * walkSpeed * dt
      b.z += Math.cos(b.dir) * walkSpeed * dt
    }

    const moving = b.mode !== 'tumble'
    const runBob =
      b.mode === 'seek'
        ? Math.abs(Math.sin(t * 13 * gait)) * 0.055
        : moving
          ? Math.abs(Math.sin(t * 7.2 * gait)) * 0.035
          : 0
    b.yaw = THREE.MathUtils.damp(b.yaw, b.dir, b.mode === 'tumble' ? 2 : 7, dt)
    b.bob = b.mode === 'tumble' ? b.bob : runBob

    ref.current.position.set(b.x, y + b.bob, b.z)
    ref.current.rotation.set(b.pitch * 0.9 + (moving && b.mode !== 'seek' ? Math.sin(t * 7.2 * gait) * 0.03 : 0), b.yaw, b.roll)
  })

  return <group ref={ref}>{children}</group>
}

function HeroMesh({ kind }: { kind: StageHeroKind }) {
  if (kind === 'snowman') return <Model path="snowman-hat.glb" scale={0.58} />
  return <Model path="reindeer.glb" scale={0.4} />
}

function PhysicsStepper() {
  useFrame((_, dt) => {
    resolveHeroPhysics(Math.min(dt, 0.05))
  }, 1)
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
          gait={0.9 + (i % 3) * 0.12}
          runSpeed={2.4 + (i % 4) * 0.2}
          walkSpeed={0.7 + (i % 3) * 0.15}
        >
          <HeroMesh kind={h.kind} />
        </HeroActor>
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

      <SantaFlyby />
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
        // never + свой rAF: setAnimationLoop у WebGLRenderer на части WebKit/GPU молча не крутит кадры
        frameloop="never"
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
          camera.position.set(0, 2.25, 6.2)
          camera.lookAt(0, 0.15, 0)
          camera.updateMatrixWorld()
          if ('updateProjectionMatrix' in camera) {
            ;(camera as THREE.PerspectiveCamera).updateProjectionMatrix()
          }
        }}
        style={{ width: '100%', height: '100%', background: 'transparent', pointerEvents: 'none' }}
      >
        <RafRenderLoop />
        <SceneBase lite={lite} />
        <Suspense fallback={null}>
          <SceneModels lite={lite} />
        </Suspense>
      </Canvas>
    </div>
  )
}
