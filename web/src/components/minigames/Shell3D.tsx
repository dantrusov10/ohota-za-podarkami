/**
 * Shell / cup shuffle — motion model adapted from VET-Bench cup.html
 * (liutiedong/shellgame, MIT): identical cups, arc path swaps, track by eye.
 */
import { Suspense, useEffect, useMemo, useRef, useState } from 'react'
import { Canvas, useFrame, useThree } from '@react-three/fiber'
import { ContactShadows } from '@react-three/drei'
import gsap from 'gsap'
import * as THREE from 'three'
import { gameAudio } from '../../lib/audio'

type Phase = 'preview' | 'shuffle' | 'pick' | 'reveal'

type CupHandle = {
  id: number
  group: THREE.Group
  slot: number
}

function RealCup({
  id,
  register,
  onPick,
  pickable,
}: {
  id: number
  register: (h: CupHandle) => void
  onPick: (id: number) => void
  pickable: boolean
}) {
  const ref = useRef<THREE.Group>(null)

  useEffect(() => {
    if (!ref.current) return
    register({ id, group: ref.current, slot: id })
  }, [id, register])

  return (
    <group
      ref={ref}
      position={[0, 0, 0]}
      onClick={(e) => {
        e.stopPropagation()
        if (pickable) onPick(id)
      }}
    >
      {/* Identical matte cups — no color coding */}
      <mesh castShadow position={[0, 0.28, 0]}>
        <cylinderGeometry args={[0.28, 0.34, 0.52, 24, 1, true]} />
        <meshStandardMaterial color="#8b7355" roughness={0.72} metalness={0.08} side={THREE.DoubleSide} />
      </mesh>
      <mesh castShadow position={[0, 0.54, 0]} rotation={[Math.PI, 0, 0]}>
        <coneGeometry args={[0.28, 0.12, 24]} />
        <meshStandardMaterial color="#7a6548" roughness={0.7} metalness={0.1} />
      </mesh>
      <mesh position={[0, 0.02, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <ringGeometry args={[0.22, 0.34, 24]} />
        <meshStandardMaterial color="#6a5640" roughness={0.85} />
      </mesh>
    </group>
  )
}

function Ball({ visible, follow }: { visible: boolean; follow: THREE.Group | null }) {
  const ref = useRef<THREE.Mesh>(null)
  useFrame(() => {
    if (!ref.current || !follow) return
    // шарик лежит на столе; когда колпак поднят — всё равно виден под ним
    ref.current.position.set(follow.position.x, 0.11, follow.position.z)
    ref.current.visible = visible
  })
  return (
    <mesh ref={ref} castShadow visible={visible}>
      <sphereGeometry args={[0.11, 20, 20]} />
      <meshStandardMaterial color="#ffc857" emissive="#ff8a3d" emissiveIntensity={0.85} metalness={0.35} />
    </mesh>
  )
}

function ShellBoard({
  n,
  short,
  round,
  onWin,
  onFail,
}: {
  n: number
  short: boolean
  round: number
  onWin: () => void
  onFail: () => void
}) {
  const spacing = n <= 3 ? 0.95 : 0.78
  const xs = useMemo(
    () => Array.from({ length: n }, (_, i) => (i - (n - 1) / 2) * spacing),
    [n, spacing],
  )
  const cups = useRef<Map<number, CupHandle>>(new Map())
  const slotOf = useRef<number[]>([])
  const prizeId = useRef(0)
  const [phase, setPhase] = useState<Phase>('preview')
  const [showBall, setShowBall] = useState(false)
  const [ballFollow, setBallFollow] = useState<THREE.Group | null>(null)
  const [liftY, setLiftY] = useState<Record<number, number>>({})
  const running = useRef(false)
  const { gl } = useThree()

  const register = (h: CupHandle) => {
    cups.current.set(h.id, h)
  }

  // Keep lift applied every frame
  useFrame(() => {
    cups.current.forEach((h) => {
      const baseY = liftY[h.id] ?? 0
      // don't fight GSAP x/z — only nudge y relative to tween base
      if (h.group.userData.baseY == null) h.group.userData.baseY = 0
      if (!h.group.userData.tweening) {
        h.group.position.y = baseY
      }
    })
  })

  useEffect(() => {
    let cancelled = false
    running.current = true

    async function wait(ms: number) {
      await new Promise((r) => setTimeout(r, ms))
    }

    function placeCups() {
      slotOf.current = Array.from({ length: n }, (_, i) => i)
      prizeId.current = Math.floor(Math.random() * n)
      cups.current.forEach((h) => {
        const slot = slotOf.current.indexOf(h.id)
        gsap.killTweensOf(h.group.position)
        h.group.userData.tweening = false
        h.group.position.set(xs[slot] ?? 0, 0, 0)
      })
      setLiftY({})
      setShowBall(false)
      setBallFollow(null)
      setPhase('preview')
    }

    function liftCup(id: number, y: number, dur = 0.35) {
      const h = cups.current.get(id)
      if (!h) return Promise.resolve()
      return new Promise<void>((resolve) => {
        h.group.userData.tweening = true
        gsap.to(h.group.position, {
          y,
          duration: dur,
          ease: 'power2.out',
          onComplete: () => {
            h.group.userData.tweening = false
            setLiftY((L) => ({ ...L, [id]: y }))
            resolve()
          },
        })
      })
    }

    /** VET-Bench-style arc swap: one cup goes back, one forward */
    function swapSlots(slotA: number, slotB: number) {
      const idA = slotOf.current[slotA]
      const idB = slotOf.current[slotB]
      const cupA = cups.current.get(idA)
      const cupB = cups.current.get(idB)
      if (!cupA || !cupB) return Promise.resolve()

      const xA = xs[slotA] ?? 0
      const xB = xs[slotB] ?? 0
      const adjacent = Math.abs(slotA - slotB) === 1
      const arc = adjacent ? 0.55 : 0.85
      const dur = short ? 0.48 : 0.42

      slotOf.current[slotA] = idB
      slotOf.current[slotB] = idA

      return new Promise<void>((resolve) => {
        cupA.group.userData.tweening = true
        cupB.group.userData.tweening = true
        const proxy = { t: 0 }
        gsap.to(proxy, {
          t: 1,
          duration: dur,
          ease: 'power1.inOut',
          onUpdate: () => {
            const t = proxy.t
            // A: left→right via back arc (−z)
            cupA.group.position.x = xA + (xB - xA) * t
            cupA.group.position.z = -arc * Math.sin(t * Math.PI)
            cupA.group.position.y = 0.05 * Math.sin(t * Math.PI)
            // B: right→left via front arc (+z)
            cupB.group.position.x = xB + (xA - xB) * t
            cupB.group.position.z = arc * Math.sin(t * Math.PI)
            cupB.group.position.y = 0.05 * Math.sin(t * Math.PI)
          },
          onComplete: () => {
            cupA.group.position.set(xB, 0, 0)
            cupB.group.position.set(xA, 0, 0)
            cupA.group.userData.tweening = false
            cupB.group.userData.tweening = false
            resolve()
          },
        })
      })
    }

    async function run() {
      // Wait until all cups mounted
      for (let i = 0; i < 40; i++) {
        if (cups.current.size >= n) break
        await wait(50)
      }
      if (cancelled || cups.current.size < n) return
      placeCups()
      await wait(200)
      if (cancelled) return

      // Reveal ball under prize cup
      const prize = prizeId.current
      const prizeCup = cups.current.get(prize)?.group ?? null
      setBallFollow(prizeCup)
      setShowBall(true)
      gameAudio.playOpen()
      await liftCup(prize, 0.48, 0.4)
      if (cancelled) return
      await wait(900)
      if (cancelled) return
      await liftCup(prize, 0, 0.35)
      setShowBall(false)
      if (cancelled) return
      await wait(250)
      if (cancelled) return

      setPhase('shuffle')
      const swaps = short ? 5 : 8
      for (let s = 0; s < swaps; s++) {
        if (cancelled) return
        let a = Math.floor(Math.random() * n)
        let b = Math.floor(Math.random() * n)
        while (b === a) b = Math.floor(Math.random() * n)
        gameAudio.playTap()
        await swapSlots(a, b)
        await wait(short ? 80 : 40)
      }
      if (cancelled) return
      setPhase('pick')
      running.current = false
    }

    void run()
    return () => {
      cancelled = true
      running.current = false
      cups.current.forEach((h) => gsap.killTweensOf(h.group.position))
    }
  }, [n, short, round, xs])

  const pick = (id: number) => {
    if (phase !== 'pick' || running.current) return
    running.current = true
    setPhase('reveal')
    const prize = prizeId.current
    const cup = cups.current.get(id)
    const prizeCup = cups.current.get(prize)
    // сначала поднимаем выбранный колпак — видно шарик или пусто
    if (cup) {
      setBallFollow(prizeCup?.group ?? null)
      setShowBall(id === prize)
      gsap.to(cup.group.position, { y: 0.55, duration: 0.4, ease: 'power2.out' })
    }
    // при промахе чуть позже открываем правильный
    if (id !== prize && prizeCup) {
      window.setTimeout(() => {
        setShowBall(true)
        setBallFollow(prizeCup.group)
        gsap.to(prizeCup.group.position, { y: 0.55, duration: 0.4, ease: 'power2.out' })
      }, 550)
    }
    if (id === prize) {
      gameAudio.playHit()
      window.setTimeout(onWin, 1500)
    } else {
      gameAudio.playMiss()
      window.setTimeout(onFail, 1800)
    }
  }

  // Expose phase to parent via DOM dataset on canvas parent — also local hint below
  useEffect(() => {
    gl.domElement.dataset.shellPhase = phase
  }, [gl, phase])

  return (
    <>
      <ambientLight intensity={0.55} color="#d8e0ff" />
      <directionalLight position={[2.2, 4.5, 3]} intensity={1.15} color="#ffe8c8" castShadow />
      <pointLight position={[-1.5, 2, 1.5]} intensity={0.55} color="#ff9a7a" />
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.001, 0]} receiveShadow>
        <circleGeometry args={[2.4, 48]} />
        <meshStandardMaterial color="#e7edf6" roughness={0.92} />
      </mesh>
      {Array.from({ length: n }, (_, id) => (
        <RealCup key={id} id={id} register={register} onPick={pick} pickable={phase === 'pick'} />
      ))}
      <Ball visible={showBall} follow={ballFollow} />
      <ContactShadows position={[0, 0, 0]} opacity={0.45} scale={5} blur={2.2} far={2.5} color="#1a1024" />
      {/* phase mirror for React hint */}
      <PhaseMirror phase={phase} />
    </>
  )
}

function PhaseMirror({ phase }: { phase: Phase }) {
  // write to a module-level / window so outer React can read — simpler: custom event
  useEffect(() => {
    window.dispatchEvent(new CustomEvent('shell-phase', { detail: phase }))
  }, [phase])
  return null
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
  const [fail, setFail] = useState(false)
  const [phase, setPhase] = useState<Phase>('preview')

  useEffect(() => {
    const onPhase = (e: Event) => setPhase((e as CustomEvent).detail as Phase)
    window.addEventListener('shell-phase', onPhase)
    return () => window.removeEventListener('shell-phase', onPhase)
  }, [])

  if (fail) {
    return (
      <div className="mg-fail">
        <p>Не тот колпак — следи за дугами</p>
        <button
          type="button"
          className="btn btn-primary"
          onClick={() => {
            setRound((r) => r + 1)
            setFail(false)
            setPhase('preview')
          }}
        >
          Снова
        </button>
      </div>
    )
  }

  return (
    <div className="mg-shell3d">
      <div className="mg-shell3d-stage mg-shell3d-stage-tall">
        <Canvas
          dpr={[1, 1.75]}
          shadows
          camera={{ position: [0, 2.1, 3.4], fov: 38 }}
          gl={{ alpha: true, antialias: true }}
          style={{ width: '100%', height: '100%', background: 'transparent' }}
        >
          <Suspense fallback={null}>
            <ShellBoard
              key={round}
              n={n}
              short={short}
              round={round}
              onWin={onSuccess}
              onFail={() => setFail(true)}
            />
          </Suspense>
        </Canvas>
      </div>
      <p className="mg-hint muted">
        {phase === 'preview'
          ? 'Смотри, под каким колпаком шарик'
          : phase === 'shuffle'
            ? 'Следи за перемещениями по дуге'
            : phase === 'pick'
              ? 'Кликни по колпаку'
              : 'Открываем колпак…'}
      </p>
    </div>
  )
}
