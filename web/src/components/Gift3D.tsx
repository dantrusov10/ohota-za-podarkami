import { Suspense, useRef } from 'react'
import { Canvas, useFrame } from '@react-three/fiber'
import { Float, ContactShadows, useGLTF } from '@react-three/drei'
import type { Group } from 'three'

const base = `${import.meta.env.BASE_URL}models/`

function Present({ big }: { big?: boolean }) {
  const { scene } = useGLTF(base + 'present-a-cube.glb')
  const ref = useRef<Group>(null)
  useFrame((_, dt) => {
    if (!ref.current) return
    ref.current.rotation.y += dt * 0.6
  })
  return (
    <Float speed={2} rotationIntensity={0.25} floatIntensity={0.4}>
      <group ref={ref} scale={big ? 1.25 : 1} position={[0, -0.05, 0]}>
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
        camera={{ position: [1.5, 1.15, 2.1], fov: 34 }}
        gl={{ alpha: true, antialias: true, premultipliedAlpha: false }}
        onCreated={({ gl }) => gl.setClearColor(0x000000, 0)}
        style={{ width: '100%', height: '100%', background: 'transparent' }}
      >
        <ambientLight intensity={0.4} color="#c8d4ff" />
        <directionalLight position={[3, 4, 2]} intensity={1.1} color="#ffe2c0" />
        <pointLight position={[-2, 2, 1]} intensity={0.9} color="#ff8a6a" />
        <Suspense fallback={null}>
          <Present big={big} />
          <ContactShadows position={[0, -0.5, 0]} opacity={0.35} scale={3.5} blur={2} color="#1a1024" />
        </Suspense>
      </Canvas>
    </div>
  )
}
