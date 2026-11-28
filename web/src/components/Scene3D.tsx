import { Suspense, useMemo, useRef, type ReactNode } from 'react'
import { Canvas, useFrame } from '@react-three/fiber'
import { Float, ContactShadows, Environment, useGLTF } from '@react-three/drei'
import type { Group } from 'three'
import * as THREE from 'three'

const base = `${import.meta.env.BASE_URL}models/`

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
  const cloned = useMemo(() => scene.clone(true), [scene])
  return <primitive object={cloned} scale={scale} position={position} rotation={rotation} />
}

function SpinningSnowflake({
  position,
  speed = 1,
  size = 0.25,
  path = 'snowflake-a.glb',
}: {
  position: [number, number, number]
  speed?: number
  size?: number
  path?: string
}) {
  const ref = useRef<Group>(null)
  useFrame((_, dt) => {
    if (!ref.current) return
    ref.current.rotation.y += dt * speed
    ref.current.rotation.z += dt * speed * 0.4
    ref.current.position.y += Math.sin(performance.now() * 0.001 * speed + position[0]) * 0.002
  })
  return (
    <group ref={ref} position={position}>
      <Model path={path} scale={size} />
    </group>
  )
}

function FallingSnow() {
  const points = useMemo(() => {
    const n = 120
    const positions = new Float32Array(n * 3)
    const speeds = new Float32Array(n)
    for (let i = 0; i < n; i++) {
      positions[i * 3] = (Math.random() - 0.5) * 8
      positions[i * 3 + 1] = Math.random() * 5
      positions[i * 3 + 2] = (Math.random() - 0.5) * 4 - 1
      speeds[i] = 0.4 + Math.random() * 0.8
    }
    return { positions, speeds, n }
  }, [])
  const ref = useRef<THREE.Points>(null)

  useFrame((_, dt) => {
    const geo = ref.current?.geometry
    if (!geo) return
    const pos = geo.attributes.position as THREE.BufferAttribute
    for (let i = 0; i < points.n; i++) {
      let y = pos.getY(i) - points.speeds[i] * dt
      if (y < -1.2) y = 4.5
      pos.setY(i, y)
      pos.setX(i, pos.getX(i) + Math.sin(y + i) * dt * 0.15)
    }
    pos.needsUpdate = true
  })

  return (
    <points ref={ref}>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" args={[points.positions, 3]} />
      </bufferGeometry>
      <pointsMaterial
        size={0.045}
        color="#fff6ec"
        transparent
        opacity={0.85}
        depthWrite={false}
        sizeAttenuation
      />
    </points>
  )
}

function Bobbing({
  children,
  amp = 0.08,
  speed = 1.2,
}: {
  children: ReactNode
  amp?: number
  speed?: number
}) {
  const ref = useRef<Group>(null)
  const baseY = useRef<number | null>(null)
  useFrame(({ clock }) => {
    if (!ref.current) return
    if (baseY.current == null) baseY.current = ref.current.position.y
    ref.current.position.y = baseY.current + Math.sin(clock.elapsedTime * speed) * amp
    ref.current.rotation.y = Math.sin(clock.elapsedTime * 0.35) * 0.08
  })
  return <group ref={ref}>{children}</group>
}

function SceneContent() {
  return (
    <>
      <color attach="background" args={['#00000000']} />
      <ambientLight intensity={0.55} />
      <directionalLight position={[4, 6, 3]} intensity={1.35} color="#fff1d6" castShadow />
      <pointLight position={[-3, 2.5, 1]} intensity={1.1} color="#ff8a6a" />
      <pointLight position={[2, 3, -1]} intensity={0.7} color="#9ec9ff" />
      <spotLight position={[0, 5, 2]} angle={0.5} penumbra={0.6} intensity={0.8} color="#ffd27a" />

      <Bobbing amp={0.05} speed={0.9}>
        <Model path="tree-decorated.glb" scale={1.15} position={[-1.55, -0.85, -0.4]} rotation={[0, 0.4, 0]} />
      </Bobbing>
      <Bobbing amp={0.04} speed={1.1}>
        <Model path="tree-decorated-snow.glb" scale={0.95} position={[1.7, -0.85, -0.55]} rotation={[0, -0.5, 0]} />
      </Bobbing>

      <Float speed={1.4} rotationIntensity={0.15} floatIntensity={0.35}>
        <Model path="snowman-hat.glb" scale={0.85} position={[-0.15, -0.85, 0.55]} rotation={[0, 0.35, 0]} />
      </Float>

      <Float speed={1.8} rotationIntensity={0.25} floatIntensity={0.45}>
        <Model path="present-a-cube.glb" scale={0.7} position={[0.55, -0.75, 0.85]} />
      </Float>
      <Float speed={1.5} rotationIntensity={0.2} floatIntensity={0.4}>
        <Model path="present-b-cube.glb" scale={0.55} position={[0.95, -0.78, 0.55]} rotation={[0, 0.6, 0]} />
      </Float>
      <Float speed={1.65} rotationIntensity={0.22} floatIntensity={0.5}>
        <Model path="present-a-rectangle.glb" scale={0.6} position={[0.35, -0.8, 1.05]} rotation={[0, -0.4, 0]} />
      </Float>

      <Float speed={2} rotationIntensity={0.4} floatIntensity={0.6}>
        <Model path="candy-cane-red.glb" scale={0.55} position={[-0.85, -0.55, 0.9]} rotation={[0.2, 0.3, 0.15]} />
      </Float>

      <Bobbing amp={0.06} speed={0.7}>
        <Model path="reindeer.glb" scale={0.55} position={[1.15, -0.85, 0.2]} rotation={[0, -0.9, 0]} />
      </Bobbing>

      <SpinningSnowflake position={[-1.1, 1.1, 0.8]} speed={0.7} size={0.35} />
      <SpinningSnowflake position={[1.2, 1.35, 0.4]} speed={1.1} size={0.28} path="snowflake-b.glb" />
      <SpinningSnowflake position={[0.1, 1.6, -0.2]} speed={0.85} size={0.32} />
      <SpinningSnowflake position={[-0.5, 0.9, 1.2]} speed={1.3} size={0.22} path="snowflake-b.glb" />

      <FallingSnow />
      <ContactShadows position={[0, -0.88, 0]} opacity={0.35} scale={8} blur={2.5} far={3} />
      <Environment preset="night" />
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
  return (
    <div className="scene3d-layer" aria-hidden>
      <Canvas
        dpr={[1, 1.5]}
        camera={{ position: [0, 0.55, 4.2], fov: 38, near: 0.1, far: 40 }}
        gl={{ alpha: true, antialias: true, powerPreference: 'high-performance' }}
        style={{ width: '100%', height: '100%', pointerEvents: 'none' }}
      >
        <Suspense fallback={null}>
          <SceneContent />
        </Suspense>
      </Canvas>
    </div>
  )
}
