import { Suspense, useRef } from 'react'
import { Canvas, useFrame } from '@react-three/fiber'
import { Float, Environment, ContactShadows, useGLTF } from '@react-three/drei'
import type { Group } from 'three'

const base = `${import.meta.env.BASE_URL}models/`

function Present({ big }: { big?: boolean }) {
  const { scene } = useGLTF(base + 'present-a-cube.glb')
  const ref = useRef<Group>(null)
  useFrame((_, dt) => {
    if (!ref.current) return
    ref.current.rotation.y += dt * 0.55
  })
  return (
    <Float speed={2.2} rotationIntensity={0.35} floatIntensity={0.55}>
      <group ref={ref} scale={big ? 1.35 : 1.05} position={[0, -0.1, 0]}>
        <primitive object={scene.clone(true)} />
      </group>
    </Float>
  )
}

useGLTF.preload(base + 'present-a-cube.glb')

export function Gift3D({ big = false }: { big?: boolean }) {
  return (
    <div className={`gift3d-stage${big ? ' is-big' : ''}`} aria-hidden>
      <Canvas
        dpr={[1, 1.5]}
        camera={{ position: [1.4, 1.1, 2.2], fov: 35 }}
        gl={{ alpha: true, antialias: true }}
        style={{ width: '100%', height: '100%' }}
      >
        <ambientLight intensity={0.7} />
        <directionalLight position={[3, 4, 2]} intensity={1.4} color="#fff1d6" />
        <pointLight position={[-2, 2, 1]} intensity={1} color="#ff8a6a" />
        <Suspense fallback={null}>
          <Present big={big} />
          <ContactShadows position={[0, -0.55, 0]} opacity={0.4} scale={4} blur={2} />
          <Environment preset="warehouse" />
        </Suspense>
      </Canvas>
    </div>
  )
}
