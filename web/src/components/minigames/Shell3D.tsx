import { Suspense, useEffect, useMemo, useRef, useState } from 'react'
import { Canvas, useFrame } from '@react-three/fiber'
import { ContactShadows, useGLTF } from '@react-three/drei'
import * as THREE from 'three'
import { gameAudio } from '../../lib/audio'

const base = `${import.meta.env.BASE_URL}models/`

type Phase = 'preview' | 'shuffle' | 'pick' | 'reveal'

function CupMesh({
  slotX,
  lift,
  showGift,
  dim,
}: {
  slotX: number
  lift: number
  showGift: boolean
  dim?: boolean
}) {
  const { scene } = useGLTF(base + 'present-a-cube.glb')
  const cup = useMemo(() => {
    const c = scene.clone(true)
    c.traverse((obj) => {
      const mesh = obj as THREE.Mesh
      if (mesh.isMesh && mesh.material) {
        const mats = Array.isArray(mesh.material) ? mesh.material : [mesh.material]
        mats.forEach((m) => {
          const mat = (m as THREE.MeshStandardMaterial).clone()
          // Identical cups — same warm wrap, no color coding
          mat.color = new THREE.Color('#c4a574')
          mat.roughness = 0.55
          mat.metalness = 0.15
          if (mat.map) mat.map = null
          mesh.material = mat
        })
      }
    })
    return c
  }, [scene])

  const gref = useRef<THREE.Group>(null)
  const target = useRef({ x: slotX, y: 0 })
  target.current = { x: slotX, y: lift }

  useFrame((_, dt) => {
    if (!gref.current) return
    gref.current.position.x = THREE.MathUtils.damp(gref.current.position.x, target.current.x, 8, dt)
    gref.current.position.y = THREE.MathUtils.damp(gref.current.position.y, target.current.y, 10, dt)
  })

  return (
    <group ref={gref} position={[slotX, 0, 0]}>
      {showGift && (
        <mesh position={[0, 0.12, 0]}>
          <sphereGeometry args={[0.11, 16, 16]} />
          <meshStandardMaterial color="#ffc857" emissive="#ff8a3d" emissiveIntensity={0.55} metalness={0.4} />
        </mesh>
      )}
      <primitive object={cup} scale={0.55} position={[0, lift > 0.2 ? 0.35 : 0.02, 0]} />
      {dim && (
        <mesh position={[0, 0.01, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <circleGeometry args={[0.28, 24]} />
          <meshBasicMaterial color="#1a1024" transparent opacity={0.25} />
        </mesh>
      )}
    </group>
  )
}

useGLTF.preload(base + 'present-a-cube.glb')

function ShellScene({
  n,
  order,
  prizeId,
  phase,
  liftId,
  pickId,
}: {
  n: number
  order: number[]
  prizeId: number
  phase: Phase
  liftId: number | null
  pickId: number | null
}) {
  const spacing = n <= 3 ? 0.85 : 0.72
  const xs = useMemo(
    () => Array.from({ length: n }, (_, i) => (i - (n - 1) / 2) * spacing),
    [n, spacing],
  )

  return (
    <>
      <ambientLight intensity={0.55} color="#c8d4ff" />
      <directionalLight position={[2, 4, 3]} intensity={1.1} color="#ffe6c8" />
      <pointLight position={[0, 2, 2]} intensity={0.7} color="#ff9a7a" />
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.02, 0]}>
        <circleGeometry args={[2.2, 40]} />
        <meshStandardMaterial color="#dfe6f4" roughness={0.95} />
      </mesh>
      {order.map((id, slot) => {
        const lifted =
          (phase === 'preview' && id === prizeId) ||
          liftId === id ||
          (phase === 'reveal' && (id === prizeId || id === pickId))
        return (
          <CupMesh
            key={id}
            slotX={xs[slot] ?? 0}
            lift={lifted ? 0.42 : 0}
            showGift={lifted && id === prizeId}
          />
        )
      })}
      <ContactShadows position={[0, -0.01, 0]} opacity={0.4} scale={5} blur={2} far={2} color="#1a1024" />
    </>
  )
}

export function Shell3DGame({
  onSuccess,
  short,
}: {
  today?: string
  onSuccess: () => void
  short: boolean
}) {
  const n = short ? 3 : 4
  const [round, setRound] = useState(0)
  const prizeId = useMemo(() => Math.floor(Math.random() * n), [n, round])
  const [order, setOrder] = useState(() => Array.from({ length: n }, (_, i) => i))
  const [phase, setPhase] = useState<Phase>('preview')
  const [liftId, setLiftId] = useState<number | null>(null)
  const [pickId, setPickId] = useState<number | null>(null)
  const [fail, setFail] = useState(false)
  const busy = useRef(false)

  useEffect(() => {
    let cancelled = false
    busy.current = true
    setFail(false)
    setPickId(null)
    setLiftId(null)
    setOrder(Array.from({ length: n }, (_, i) => i))
    setPhase('preview')

    async function run() {
      await new Promise((r) => setTimeout(r, 200))
      if (cancelled) return
      // Preview: lift the prize cup
      setLiftId(prizeId)
      gameAudio.playOpen()
      await new Promise((r) => setTimeout(r, 1100))
      if (cancelled) return
      setLiftId(null)
      await new Promise((r) => setTimeout(r, 280))
      if (cancelled) return
      setPhase('shuffle')

      let cur = Array.from({ length: n }, (_, i) => i)
      const swaps = short ? 5 : 7
      for (let s = 0; s < swaps; s++) {
        if (cancelled) return
        const a = Math.floor(Math.random() * n)
        let b = Math.floor(Math.random() * n)
        while (b === a) b = Math.floor(Math.random() * n)
        ;[cur[a], cur[b]] = [cur[b], cur[a]]
        setOrder([...cur])
        gameAudio.playTap()
        await new Promise((r) => setTimeout(r, 520))
      }
      if (cancelled) return
      setPhase('pick')
      busy.current = false
    }

    void run()
    return () => {
      cancelled = true
    }
  }, [n, short, round, prizeId])

  const pick = (slot: number) => {
    if (phase !== 'pick' || busy.current) return
    busy.current = true
    const id = order[slot]
    setPickId(id)
    setLiftId(id)
    setPhase('reveal')
    if (id === prizeId) {
      gameAudio.playHit()
      window.setTimeout(() => onSuccess(), 700)
    } else {
      gameAudio.playMiss()
      window.setTimeout(() => setFail(true), 900)
    }
  }

  if (fail) {
    return (
      <div className="mg-fail">
        <p>Не тот колпак — следи за движением</p>
        <button
          type="button"
          className="btn btn-primary"
          onClick={() => {
            setRound((r) => r + 1)
            setFail(false)
          }}
        >
          Снова
        </button>
      </div>
    )
  }

  return (
    <div className="mg-shell3d">
      <div className="mg-shell3d-stage">
        <Canvas
          dpr={[1, 1.5]}
          camera={{ position: [0, 1.55, 2.8], fov: 40 }}
          gl={{ alpha: true, antialias: true }}
          style={{ width: '100%', height: '100%', background: 'transparent' }}
        >
          <Suspense fallback={null}>
            <ShellScene
              n={n}
              order={order}
              prizeId={prizeId}
              phase={phase}
              liftId={liftId}
              pickId={pickId}
            />
          </Suspense>
        </Canvas>
        {phase === 'pick' && (
          <div className="mg-shell3d-hits">
            {order.map((_, slot) => (
              <button
                key={slot}
                type="button"
                className="mg-shell3d-hit"
                aria-label={`Колпак ${slot + 1}`}
                onClick={() => pick(slot)}
              />
            ))}
          </div>
        )}
      </div>
      <p className="mg-hint muted">
        {phase === 'preview'
          ? 'Запомни, под каким колпаком шарик…'
          : phase === 'shuffle'
            ? 'Следи глазами за перемещениями'
            : phase === 'pick'
              ? 'Нажми на нужный колпак'
              : '…'}
      </p>
      <p className="mg-hint muted" style={{ fontSize: 11, opacity: 0.7 }}>
        Колпаки одинаковые — угадывай по движению, не по цвету
      </p>
    </div>
  )
}
