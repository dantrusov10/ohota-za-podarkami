import { Suspense, useMemo, useRef, type ReactNode } from 'react'
import { Canvas, useFrame, useThree } from '@react-three/fiber'
import { Float, ContactShadows, useGLTF } from '@react-three/drei'
import type { Group } from 'three'
import * as THREE from 'three'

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

function FallingSnow() {
  const points = useMemo(() => {
    const n = 90
    const positions = new Float32Array(n * 3)
    const speeds = new Float32Array(n)
    for (let i = 0; i < n; i++) {
      positions[i * 3] = (Math.random() - 0.5) * 6
      positions[i * 3 + 1] = Math.random() * 4
      positions[i * 3 + 2] = (Math.random() - 0.5) * 3
      speeds[i] = 0.35 + Math.random() * 0.7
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
      if (y < -0.6) y = 3.8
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
      <pointsMaterial size={0.04} color="#fff6ec" transparent opacity={0.8} depthWrite={false} sizeAttenuation />
    </points>
  )
}

function Bobbing({
  children,
  amp = 0.05,
  speed = 1,
}: {
  children: ReactNode
  amp?: number
  speed?: number
}) {
  const ref = useRef<Group>(null)
  const y0 = useRef<number | null>(null)
  useFrame(({ clock }) => {
    if (!ref.current) return
    if (y0.current == null) y0.current = ref.current.position.y
    ref.current.position.y = y0.current + Math.sin(clock.elapsedTime * speed) * amp
  })
  return <group ref={ref}>{children}</group>
}

/** Thematic New Year diorama — framed for mobile portrait */
function SceneContent() {
  return (
    <>
      <TransparentClear />
      {/* Cool night light, not white studio */}
      <ambientLight intensity={0.35} color="#b7c4ff" />
      <directionalLight position={[2.5, 5, 3]} intensity={0.95} color="#ffe0b8" />
      <pointLight position={[-2, 2.2, 1.5]} intensity={1.15} color="#ff7a6e" distance={8} />
      <pointLight position={[2.2, 2.8, 0.5]} intensity={0.7} color="#7dffb3" distance={7} />
      <spotLight position={[0, 4.5, 2]} angle={0.55} penumbra={0.7} intensity={0.85} color="#ffd27a" />

      {/* Snow ground */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.72, 0]} receiveShadow>
        <circleGeometry args={[3.2, 48]} />
        <meshStandardMaterial color="#e8eef8" roughness={0.92} metalness={0.05} />
      </mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.71, 0]}>
        <ringGeometry args={[1.6, 2.6, 48]} />
        <meshStandardMaterial color="#d5deee" roughness={1} transparent opacity={0.55} />
      </mesh>

      {/* Left tree */}
      <Bobbing amp={0.035} speed={0.85}>
        <Model path="tree-decorated.glb" scale={1.05} position={[-1.25, -0.72, -0.15]} rotation={[0, 0.55, 0]} />
      </Bobbing>
      {/* Right tree */}
      <Bobbing amp={0.03} speed={1}>
        <Model path="tree-decorated-snow.glb" scale={0.88} position={[1.35, -0.72, -0.25]} rotation={[0, -0.65, 0]} />
      </Bobbing>

      {/* Snowman front-center-left */}
      <Float speed={1.2} rotationIntensity={0.08} floatIntensity={0.2}>
        <Model path="snowman-hat.glb" scale={0.72} position={[-0.2, -0.72, 0.75]} rotation={[0, 0.25, 0]} />
      </Float>

      {/* Gift pile front-right */}
      <Float speed={1.5} rotationIntensity={0.12} floatIntensity={0.28}>
        <Model path="present-a-cube.glb" scale={0.58} position={[0.55, -0.7, 0.9]} />
      </Float>
      <Float speed={1.35} rotationIntensity={0.1} floatIntensity={0.25}>
        <Model path="present-b-cube.glb" scale={0.48} position={[0.9, -0.7, 0.65]} rotation={[0, 0.7, 0]} />
      </Float>
      <Float speed={1.45} rotationIntensity={0.14} floatIntensity={0.3}>
        <Model path="present-a-rectangle.glb" scale={0.5} position={[0.35, -0.7, 1.05]} rotation={[0, -0.35, 0]} />
      </Float>

      <Float speed={1.8} rotationIntensity={0.25} floatIntensity={0.35}>
        <Model path="candy-cane-red.glb" scale={0.48} position={[0.15, -0.45, 1.15]} rotation={[0.15, 0.4, 0.1]} />
      </Float>

      {/* Reindeer mid-right */}
      <Bobbing amp={0.04} speed={0.65}>
        <Model path="reindeer.glb" scale={0.48} position={[0.95, -0.72, 0.15]} rotation={[0, -1.05, 0]} />
      </Bobbing>

      <SpinningSnowflake position={[-0.95, 1.05, 0.6]} speed={0.75} size={0.28} />
      <SpinningSnowflake position={[1.05, 1.2, 0.35]} speed={1.05} size={0.22} path="snowflake-b.glb" />
      <SpinningSnowflake position={[0.05, 1.45, 0.1]} speed={0.9} size={0.26} />
      <SpinningSnowflake position={[-0.4, 0.85, 1.1]} speed={1.2} size={0.18} path="snowflake-b.glb" />

      <FallingSnow />
      <ContactShadows position={[0, -0.715, 0]} opacity={0.45} scale={6} blur={2.2} far={2.5} color="#1a1024" />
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
        camera={{ position: [0, 1.15, 3.6], fov: 36, near: 0.1, far: 40 }}
        gl={{ alpha: true, antialias: true, premultipliedAlpha: false, powerPreference: 'high-performance' }}
        onCreated={({ gl }) => {
          gl.setClearColor(0x000000, 0)
        }}
        style={{ width: '100%', height: '100%', background: 'transparent', pointerEvents: 'none' }}
      >
        <Suspense fallback={null}>
          <SceneContent />
        </Suspense>
      </Canvas>
    </div>
  )
}
