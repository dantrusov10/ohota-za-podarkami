import { Suspense, useEffect, useMemo, useRef, type ReactNode } from 'react'
import { Canvas, useFrame, useThree } from '@react-three/fiber'
import { ContactShadows, useGLTF } from '@react-three/drei'
import type { Group } from 'three'
import * as THREE from 'three'
import { isLiteVisuals } from '../lib/device'
import { stageDirector, type StageHero, type StageSeek } from '../lib/stageDirector'

const base = `${import.meta.env.BASE_URL}models/`

function TransparentClear() {
  const { gl } = useThree()
  useMemo(() => {
    gl.setClearColor(0x000000, 0)
  }, [gl])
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
  const points = useMemo(() => {
    const n = count
    const positions = new Float32Array(n * 3)
    const speeds = new Float32Array(n)
    for (let i = 0; i < n; i++) {
      positions[i * 3] = (Math.random() - 0.5) * 10
      positions[i * 3 + 1] = Math.random() * 5
      positions[i * 3 + 2] = (Math.random() - 0.5) * 5
      speeds[i] = 0.35 + Math.random() * 0.7
    }
    return { positions, speeds, n }
  }, [count])
  const ref = useRef<THREE.Points>(null)
  useFrame((_, dt) => {
    const geo = ref.current?.geometry
    if (!geo) return
    const pos = geo.attributes.position as THREE.BufferAttribute
    for (let i = 0; i < points.n; i++) {
      let y = pos.getY(i) - points.speeds[i] * dt
      if (y < -0.8) y = 4.2
      pos.setY(i, y)
      pos.setX(i, pos.getX(i) + Math.sin(y + i) * dt * 0.12)
    }
    pos.needsUpdate = true
  })
  return (
    <points ref={ref}>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" args={[points.positions, 3]} />
      </bufferGeometry>
      <pointsMaterial size={0.045} color="#fff6ec" transparent opacity={0.75} depthWrite={false} sizeAttenuation />
    </points>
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

/** Патруль, пока нет цели; при seek — бежит к точке тапа */
function HeroActor({
  hero,
  children,
  xMin,
  xMax,
  z,
  y = -0.72,
  speed = 0.18,
  phase = 0,
  gait = 1,
  runSpeed = 2.4,
}: {
  hero: StageHero
  children: ReactNode
  xMin: number
  xMax: number
  z: number
  y?: number
  speed?: number
  phase?: number
  gait?: number
  runSpeed?: number
}) {
  const ref = useRef<Group>(null)
  const yaw = useRef(Math.PI / 2)
  const pos = useRef({ x: (xMin + xMax) / 2, z })
  const seekRef = useRef<StageSeek | null>(null)
  const seeking = useRef(false)

  useEffect(() => {
    return stageDirector.subscribe(() => {
      const s = stageDirector.seek
      if (s && s.hero === hero) {
        seekRef.current = s
        seeking.current = true
      }
    })
  }, [hero])

  useFrame(({ clock }, dt) => {
    if (!ref.current) return

    if (seeking.current && seekRef.current) {
      const tx = seekRef.current.x
      const tz = seekRef.current.z
      const dx = tx - pos.current.x
      const dz = tz - pos.current.z
      const dist = Math.hypot(dx, dz)
      if (dist < 0.06) {
        pos.current.x = tx
        pos.current.z = tz
        seeking.current = false
        const bob = Math.abs(Math.sin(clock.elapsedTime * 10)) * 0.02
        ref.current.position.set(tx, y + bob, tz)
        ref.current.rotation.set(0, yaw.current, 0)
        return
      }
      const step = Math.min(dist, runSpeed * dt)
      pos.current.x += (dx / dist) * step
      pos.current.z += (dz / dist) * step
      const targetYaw = Math.atan2(dx, dz)
      yaw.current = THREE.MathUtils.damp(yaw.current, targetYaw, 10, dt)
      const bob = Math.abs(Math.sin(clock.elapsedTime * 12 * gait)) * 0.05
      const lean = 0.12
      ref.current.position.set(pos.current.x, y + bob, pos.current.z)
      ref.current.rotation.set(0.05, yaw.current, lean)
      return
    }

    // Патруль
    const raw = (clock.elapsedTime * speed + phase) % 2
    let u: number
    let moving: number
    if (raw < 0.12) {
      u = 0
      moving = 0
    } else if (raw < 0.88) {
      const t = (raw - 0.12) / 0.76
      u = t * t * (3 - 2 * t)
      moving = 1
    } else if (raw < 1.12) {
      u = 1
      moving = 0
    } else if (raw < 1.88) {
      const t = (raw - 1.12) / 0.76
      u = 1 - t * t * (3 - 2 * t)
      moving = 1
    } else {
      u = 0
      moving = 0
    }

    const x = xMin + u * (xMax - xMin)
    pos.current.x = x
    pos.current.z = z
    const dir = raw < 1 ? 1 : -1
    const targetYaw = dir >= 0 ? Math.PI / 2 : -Math.PI / 2
    yaw.current = THREE.MathUtils.damp(yaw.current, targetYaw, 6, dt)
    const bob = moving * Math.abs(Math.sin(clock.elapsedTime * 7.5 * gait)) * 0.04
    const lean = moving * dir * 0.08
    const roll = moving * Math.sin(clock.elapsedTime * 7.5 * gait) * 0.06
    ref.current.position.set(x, y + bob, z)
    ref.current.rotation.set(roll * 0.3, yaw.current, lean)
  })

  return <group ref={ref}>{children}</group>
}

function SceneContent({ lite }: { lite: boolean }) {
  return (
    <>
      <TransparentClear />
      <ambientLight intensity={0.4} color="#b7c4ff" />
      <directionalLight position={[3, 6, 4]} intensity={1.05} color="#ffe0b8" />
      <pointLight position={[-3, 2.4, 1.2]} intensity={1.2} color="#ff7a6e" distance={10} />
      {!lite && <pointLight position={[3, 3, 0.8]} intensity={0.85} color="#7dffb3" distance={9} />}
      <spotLight position={[0, 5.5, 2.5]} angle={0.65} penumbra={0.75} intensity={0.9} color="#ffd27a" />

      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.72, 0]} receiveShadow>
        <circleGeometry args={[5.2, lite ? 32 : 64]} />
        <meshStandardMaterial color="#e8eef8" roughness={0.92} metalness={0.05} />
      </mesh>
      {!lite && (
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.71, 0]}>
          <ringGeometry args={[2.2, 4.2, 64]} />
          <meshStandardMaterial color="#d5deee" roughness={1} transparent opacity={0.5} />
        </mesh>
      )}

      <TreeSway amp={0.045} speed={0.5} phase={0}>
        <Model path="tree-decorated.glb" scale={1.35} position={[-2.35, -0.72, -0.4]} rotation={[0, 0.7, 0]} />
      </TreeSway>
      <TreeSway amp={0.038} speed={0.62} phase={1.4}>
        <Model path="tree-decorated-snow.glb" scale={1.2} position={[2.45, -0.72, -0.55]} rotation={[0, -0.75, 0]} />
      </TreeSway>
      <TreeSway amp={0.03} speed={0.45} phase={2.1}>
        <Model path="tree-decorated.glb" scale={0.95} position={[-1.7, -0.72, -1.55]} rotation={[0, 0.2, 0]} />
      </TreeSway>
      {!lite && (
        <>
          <TreeSway amp={0.032} speed={0.58} phase={0.7}>
            <Model path="tree-decorated-snow.glb" scale={0.85} position={[1.85, -0.72, -1.65]} rotation={[0, -0.3, 0]} />
          </TreeSway>
          <TreeSway amp={0.025} speed={0.4} phase={2.8}>
            <Model path="tree-decorated.glb" scale={0.7} position={[0.15, -0.72, -2.1]} rotation={[0, 0.9, 0]} />
          </TreeSway>
        </>
      )}

      <HeroActor hero="snowman" xMin={-1.55} xMax={1.45} z={1.55} speed={0.16} phase={0.2} gait={0.95} runSpeed={2.8}>
        <Model path="snowman-hat.glb" scale={0.62} />
      </HeroActor>

      <HeroActor hero="reindeer" xMin={-2.0} xMax={2.0} z={-0.95} speed={0.13} phase={1.1} gait={1.15} runSpeed={3.1}>
        <Model path="reindeer.glb" scale={0.42} />
      </HeroActor>

      <GiftIdle phase={0}>
        <Model path="present-a-cube.glb" scale={0.52} position={[1.55, -0.7, 1.15]} />
      </GiftIdle>
      <GiftIdle phase={1.2}>
        <Model path="present-b-cube.glb" scale={0.42} position={[1.95, -0.7, 0.85]} rotation={[0, 0.7, 0]} />
      </GiftIdle>
      {!lite && (
        <>
          <GiftIdle phase={2.1}>
            <Model path="present-a-rectangle.glb" scale={0.45} position={[-1.75, -0.7, 1.2]} rotation={[0, -0.5, 0]} />
          </GiftIdle>
          <GiftIdle phase={0.6}>
            <Model path="candy-cane-red.glb" scale={0.45} position={[-1.35, -0.42, 1.35]} rotation={[0.15, 0.4, 0.1]} />
          </GiftIdle>
        </>
      )}

      <SpinningSnowflake position={[-2.1, 1.35, 0.4]} speed={0.75} size={0.32} />
      <SpinningSnowflake position={[2.2, 1.5, 0.2]} speed={1.05} size={0.26} path="snowflake-b.glb" />
      {!lite && (
        <>
          <SpinningSnowflake position={[-0.9, 1.85, -0.6]} speed={0.9} size={0.28} />
          <SpinningSnowflake position={[1.0, 1.7, -0.4]} speed={1.2} size={0.2} path="snowflake-b.glb" />
          <SpinningSnowflake position={[0.2, 2.1, 0.5]} speed={0.85} size={0.24} />
        </>
      )}

      <FallingSnow count={lite ? 48 : 120} />
      {!lite && (
        <ContactShadows position={[0, -0.715, 0]} opacity={0.4} scale={9} blur={2.4} far={3} color="#1a1024" />
      )}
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
        dpr={lite ? [1, 1] : [1, 1.5]}
        camera={{ position: [0, 2.05, 5.4], fov: 38, near: 0.1, far: 50 }}
        gl={{
          alpha: true,
          antialias: !lite,
          premultipliedAlpha: false,
          powerPreference: lite ? 'low-power' : 'high-performance',
        }}
        onCreated={({ gl }) => {
          gl.setClearColor(0x000000, 0)
        }}
        style={{ width: '100%', height: '100%', background: 'transparent', pointerEvents: 'none' }}
      >
        <Suspense fallback={null}>
          <SceneContent lite={lite} />
        </Suspense>
      </Canvas>
    </div>
  )
}
