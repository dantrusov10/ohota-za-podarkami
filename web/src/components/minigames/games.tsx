import { lazy, Suspense, useCallback, useEffect, useMemo, useRef, useState, type ReactNode } from 'react'
import { motion } from 'framer-motion'
import { isFestiveShortDay, MINIGAME_META, type MinigameId } from '../../game/minigames'
import { gameAudio } from '../../lib/audio'
import treeArt from '../../assets/scene/mg-tree-base.jpg'
import { OrnamentIcon } from './Ornament'
import { MinigameFrame } from './MinigameFrame'

const Shell3DGame = lazy(() =>
  import('./Shell3D').then((m) => ({ default: m.Shell3DGame })),
)

type Props = {
  id: MinigameId
  today: string
  onSuccess: () => void
}

function FailBar({ onRetry, text = 'Почти! Ещё раз' }: { onRetry: () => void; text?: string }) {
  return (
    <div className="mg-fail">
      <p>{text}</p>
      <button type="button" className="btn btn-primary" onClick={onRetry}>
        Снова
      </button>
    </div>
  )
}

type OrnamentKind = 'star' | 'ball-r' | 'ball-g' | 'ball-b' | 'bow'

function DecorateTreeInner({
  today,
  win,
}: {
  today: string
  win: () => void
}) {
  const short = isFestiveShortDay(today)
  const slots = useMemo(
    () =>
      (short
        ? (['star', 'ball-r', 'ball-g', 'bow'] as const)
        : (['star', 'ball-r', 'ball-g', 'ball-b', 'bow'] as const)
      ).map((id) => ({
        id,
        hint:
          id === 'star'
            ? 'Звезда'
            : id === 'bow'
              ? 'Бант'
              : id === 'ball-r'
                ? 'Красный шар'
                : id === 'ball-g'
                  ? 'Зелёный шар'
                  : 'Синий шар',
      })),
    [short],
  )
  type SlotId = OrnamentKind
  const toys = useMemo(() => {
    const all: Array<SlotId | 'junk'> = [...slots.map((s) => s.id), 'junk']
    return all.sort(() => Math.random() - 0.5)
  }, [slots])

  const [placed, setPlaced] = useState<Partial<Record<SlotId, boolean>>>({})
  const [junkGone, setJunkGone] = useState(false)
  const [selected, setSelected] = useState<SlotId | 'junk' | null>(null)
  const [shake, setShake] = useState(false)
  const won = useRef(false)

  useEffect(() => {
    if (won.current) return
    if (slots.every((s) => placed[s.id]) && junkGone) {
      won.current = true
      win()
    }
  }, [placed, junkGone, slots, win])

  const wrong = () => {
    gameAudio.playMiss()
    setShake(true)
    setSelected(null)
    window.setTimeout(() => setShake(false), 400)
  }

  return (
    <div className={`mg-tree${shake ? ' mg-shake' : ''}`}>
      <div className="mg-tree-art" style={{ backgroundImage: `url(${treeArt})` }}>
        <div className="mg-tree-veil" aria-hidden />
        {slots.map((s) => (
          <button
            key={s.id}
            type="button"
            className={`mg-slot mg-slot-${s.id}${placed[s.id] ? ' filled' : ''}${
              selected === s.id ? ' target' : ''
            }${selected && selected !== 'junk' && selected !== s.id ? ' dim' : ''}`}
            aria-label={s.hint}
            onClick={() => {
              if (!selected || selected === 'junk') {
                if (selected === 'junk') wrong()
                return
              }
              if (selected === s.id) {
                gameAudio.playTap()
                setPlaced((p) => ({ ...p, [s.id]: true }))
                setSelected(null)
              } else wrong()
            }}
          >
            {placed[s.id] ? (
              <OrnamentIcon kind={s.id} size={34} />
            ) : (
              <span className="mg-hook" aria-hidden />
            )}
          </button>
        ))}
      </div>
      <div className="mg-toy-row">
        {toys.map((t) => {
          const used = t === 'junk' ? junkGone : Boolean(placed[t])
          if (used) return null
          return (
            <button
              key={t}
              type="button"
              className={`mg-toy${selected === t ? ' selected' : ''}${t === 'junk' ? ' junk' : ''}`}
              onClick={() => {
                gameAudio.playTap()
                setSelected(t)
              }}
            >
              <OrnamentIcon kind={t} size={36} />
              <span className="mg-toy-cap">
                {t === 'junk'
                  ? 'Уголь'
                  : t === 'star'
                    ? 'Звезда'
                    : t === 'bow'
                      ? 'Бант'
                      : t === 'ball-r'
                        ? 'Красный'
                        : t === 'ball-g'
                          ? 'Зелёный'
                          : 'Синий'}
              </span>
            </button>
          )
        })}
        <button
          type="button"
          className={`mg-trash${selected === 'junk' ? ' armed' : ''}`}
          onClick={() => {
            if (selected === 'junk') {
              gameAudio.playTap()
              setJunkGone(true)
              setSelected(null)
            } else if (selected) wrong()
          }}
        >
          В коробку
        </button>
      </div>
      <p className="mg-hint muted">Повесь украшения на крючки · уголь — в коробку</p>
    </div>
  )
}

function DecorateTreeGame({ today, onSuccess }: Omit<Props, 'id'>) {
  return (
    <MinigameFrame rules={MINIGAME_META['decorate-tree'].rules} onSuccess={onSuccess}>
      {(win) => <DecorateTreeInner today={today} win={win} />}
    </MinigameFrame>
  )
}

/** 2. Simon — lock input after demo; progress = completed/total */
function SimonInner({ today, win }: { today: string; win: () => void }) {
  const short = isFestiveShortDay(today)
  const len = short ? 3 : Number(today.slice(-1)) % 3 === 0 ? 5 : 4
  const colors = [
    { c: '#ff5d6c', name: 'Красный' },
    { c: '#ffc857', name: 'Жёлтый' },
    { c: '#7dffb3', name: 'Зелёный' },
    { c: '#9ec9ff', name: 'Синий' },
  ]
  const [round, setRound] = useState(0)
  const seq = useMemo(
    () => Array.from({ length: len }, () => Math.floor(Math.random() * 4)),
    [len, round],
  )
  const [phase, setPhase] = useState<'show' | 'input' | 'fail'>('show')
  const [lit, setLit] = useState<number | null>(null)
  const stepRef = useRef(0)
  const [step, setStep] = useState(0)
  const inputReady = useRef(false)

  useEffect(() => {
    let cancelled = false
    inputReady.current = false
    stepRef.current = 0
    setStep(0)
    setLit(null)
    let delay = 420
    async function play() {
      setPhase('show')
      await new Promise((r) => setTimeout(r, 600))
      for (let i = 0; i < seq.length; i++) {
        if (cancelled) return
        setLit(seq[i])
        gameAudio.playTap()
        await new Promise((r) => setTimeout(r, delay))
        setLit(null)
        await new Promise((r) => setTimeout(r, 160))
        delay = Math.max(240, delay * 0.9)
      }
      if (cancelled) return
      // Pause so the last bulb isn't "eaten" as a ghost tap
      await new Promise((r) => setTimeout(r, 380))
      if (cancelled) return
      setPhase('input')
      window.setTimeout(() => {
        if (!cancelled) inputReady.current = true
      }, 220)
    }
    void play()
    return () => {
      cancelled = true
      inputReady.current = false
    }
  }, [seq])

  if (phase === 'fail') {
    return (
      <FailBar
        onRetry={() => {
          setRound((r) => r + 1)
          setPhase('show')
        }}
      />
    )
  }

  return (
    <div className="mg-simon">
      <div className="mg-garland-wire" aria-hidden />
      <div className="mg-simon-row">
        {colors.map((col, i) => (
          <button
            key={col.c}
            type="button"
            className={`mg-bulb${lit === i ? ' lit' : ''}`}
            style={{ ['--bulb' as string]: col.c }}
            aria-label={col.name}
            disabled={phase !== 'input'}
            onPointerDown={(e) => {
              // Prevent ghost click from demo phase
              if (phase !== 'input' || !inputReady.current) {
                e.preventDefault()
                return
              }
              gameAudio.playTap()
              setLit(i)
              window.setTimeout(() => setLit(null), 160)
              const cur = stepRef.current
              if (seq[cur] !== i) {
                gameAudio.playMiss()
                setPhase('fail')
                return
              }
              const next = cur + 1
              stepRef.current = next
              setStep(next)
              if (next >= seq.length) {
                inputReady.current = false
                win()
              }
            }}
          >
            <span className="mg-bulb-glow" />
            <span className="mg-bulb-name">{col.name}</span>
          </button>
        ))}
      </div>
      <p className="mg-hint muted">
        {phase === 'show'
          ? `Смотри · ${len} огоньков…`
          : `Верно: ${step} из ${len}`}
      </p>
    </div>
  )
}

function SimonGame({ today, onSuccess }: Omit<Props, 'id'>) {
  return (
    <MinigameFrame rules={MINIGAME_META.simon.rules} onSuccess={onSuccess}>
      {(win) => <SimonInner today={today} win={win} />}
    </MinigameFrame>
  )
}

/** 3. Shell 3D */
function ShellGame({ today, onSuccess }: Omit<Props, 'id'>) {
  const short = isFestiveShortDay(today)
  return (
    <MinigameFrame rules={MINIGAME_META.shell.rules} onSuccess={onSuccess}>
      {(win) => (
        <Suspense fallback={<p className="mg-hint muted">Собираем колпаки…</p>}>
          <Shell3DGame short={short} onSuccess={win} />
        </Suspense>
      )}
    </MinigameFrame>
  )
}

/** 4. Trace — богатая снежинка, след пальца, canvas не снимается при fail */
function TraceInner({ win }: { win: () => void }) {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const [progress, setProgress] = useState(0)
  const [arm, setArm] = useState(0)
  const [round, setRound] = useState(0)
  const [fail, setFail] = useState(false)
  const drawing = useRef(false)
  const covered = useRef(new Set<number>())
  const offPath = useRef(0)
  const done = useRef(false)
  const armRef = useRef(0)
  const trail = useRef<Array<{ x: number; y: number }>>([])
  const ARMS = 6
  const PER_ARM = 10
  const BRANCH_PTS = 4
  const NEED = 0.92
  const HIT = 22

  const totalPts = ARMS * (PER_ARM + BRANCH_PTS)

  const resize = useCallback(() => {
    const c = canvasRef.current
    if (!c) return null
    const w = Math.max(2, Math.floor(c.clientWidth * 2))
    const h = Math.max(2, Math.floor(c.clientHeight * 2))
    if (c.width !== w || c.height !== h) {
      c.width = w
      c.height = h
    }
    return { w, h, cx: w / 2, cy: h / 2, r: Math.min(w, h) * 0.38 }
  }, [])

  const paint = useCallback(
    (activeArm: number, coveredSet: Set<number>) => {
      const c = canvasRef.current
      const g = resize()
      if (!c || !g) return
      const ctx = c.getContext('2d')
      if (!ctx) return
      const { w, h, cx, cy, r } = g
      ctx.clearRect(0, 0, w, h)

      // мягкое свечение центра
      const glow = ctx.createRadialGradient(cx, cy, 4, cx, cy, r * 0.35)
      glow.addColorStop(0, 'rgba(200,230,255,0.35)')
      glow.addColorStop(1, 'rgba(200,230,255,0)')
      ctx.fillStyle = glow
      ctx.beginPath()
      ctx.arc(cx, cy, r * 0.35, 0, Math.PI * 2)
      ctx.fill()

      // центр-розетка
      ctx.strokeStyle = 'rgba(220,235,255,0.55)'
      ctx.lineWidth = 2
      for (let i = 0; i < 6; i++) {
        const a = (Math.PI / 3) * i
        ctx.beginPath()
        ctx.moveTo(cx + Math.cos(a) * r * 0.08, cy + Math.sin(a) * r * 0.08)
        ctx.lineTo(cx + Math.cos(a) * r * 0.16, cy + Math.sin(a) * r * 0.16)
        ctx.stroke()
      }

      for (let i = 0; i < ARMS; i++) {
        const a = (Math.PI / 3) * i - Math.PI / 2
        const base = i * (PER_ARM + BRANCH_PTS)
        const armKeys = [...Array(PER_ARM)].map((_, k) => base + k)
        const brKeys = [...Array(BRANCH_PTS)].map((_, k) => base + PER_ARM + k)
        const doneArm = [...armKeys, ...brKeys].every((k) => coveredSet.has(k))
        const active = i === activeArm

        // пунктирный контур-подсказка (НЕ сплошная линия из центра)
        ctx.setLineDash(active ? [6, 8] : [4, 10])
        ctx.strokeStyle = active
          ? 'rgba(255,210,100,0.55)'
          : doneArm
            ? 'rgba(125,255,179,0.35)'
            : 'rgba(170,205,255,0.22)'
        ctx.lineWidth = active ? 2.5 : 2
        ctx.lineCap = 'round'
        ctx.beginPath()
        ctx.moveTo(cx + Math.cos(a) * r * 0.12, cy + Math.sin(a) * r * 0.12)
        ctx.lineTo(cx + Math.cos(a) * r, cy + Math.sin(a) * r)
        ctx.stroke()
        for (const t of [0.35, 0.62]) {
          const bx = cx + Math.cos(a) * r * t
          const by = cy + Math.sin(a) * r * t
          const len = r * (t < 0.5 ? 0.14 : 0.2)
          ctx.beginPath()
          ctx.moveTo(bx, by)
          ctx.lineTo(bx + Math.cos(a - 0.7) * len, by + Math.sin(a - 0.7) * len)
          ctx.moveTo(bx, by)
          ctx.lineTo(bx + Math.cos(a + 0.7) * len, by + Math.sin(a + 0.7) * len)
          ctx.stroke()
        }
        ctx.setLineDash([])

        // уже пройденные сегменты — сплошные куски, только где палец был
        ctx.strokeStyle = doneArm ? 'rgba(125,255,179,0.85)' : 'rgba(255,200,87,0.95)'
        ctx.lineWidth = 5
        ctx.lineCap = 'round'
        for (let k = 0; k < PER_ARM - 1; k++) {
          if (!coveredSet.has(base + k) || !coveredSet.has(base + k + 1)) continue
          const t0 = k / (PER_ARM - 1)
          const t1 = (k + 1) / (PER_ARM - 1)
          ctx.beginPath()
          ctx.moveTo(cx + Math.cos(a) * r * t0, cy + Math.sin(a) * r * t0)
          ctx.lineTo(cx + Math.cos(a) * r * t1, cy + Math.sin(a) * r * t1)
          ctx.stroke()
        }
      }

      // след пальца — только реальный жест
      if (trail.current.length > 1) {
        ctx.strokeStyle = 'rgba(255,246,236,0.9)'
        ctx.lineWidth = 7
        ctx.lineCap = 'round'
        ctx.lineJoin = 'round'
        ctx.beginPath()
        trail.current.forEach((p, idx) => {
          if (idx === 0) ctx.moveTo(p.x, p.y)
          else ctx.lineTo(p.x, p.y)
        })
        ctx.stroke()
        ctx.strokeStyle = 'rgba(100,180,255,0.65)'
        ctx.lineWidth = 3
        ctx.stroke()
      }
    },
    [resize],
  )

  useEffect(() => {
    covered.current.clear()
    offPath.current = 0
    done.current = false
    armRef.current = 0
    trail.current = []
    setProgress(0)
    setArm(0)
    setFail(false)
    const id = window.requestAnimationFrame(() => paint(0, covered.current))
    return () => window.cancelAnimationFrame(id)
  }, [round, paint])

  const sampleArm = (active: number, cx: number, cy: number, r: number, px: number, py: number) => {
    let onPath = false
    const a = (Math.PI / 3) * active - Math.PI / 2
    const base = active * (PER_ARM + BRANCH_PTS)
    for (let k = 0; k < PER_ARM; k++) {
      const t = k / (PER_ARM - 1)
      const tx = cx + Math.cos(a) * r * t
      const ty = cy + Math.sin(a) * r * t
      if (Math.hypot(px - tx, py - ty) < HIT) {
        onPath = true
        covered.current.add(base + k)
      }
    }
    // веточки
    let bi = 0
    for (const t of [0.35, 0.62]) {
      const bx = cx + Math.cos(a) * r * t
      const by = cy + Math.sin(a) * r * t
      const len = r * (t < 0.5 ? 0.14 : 0.2)
      for (const sign of [-1, 1] as const) {
        const ang = a + sign * 0.7
        for (let s = 0; s <= 3; s++) {
          const u = s / 3
          const x = bx + Math.cos(ang) * len * u
          const y = by + Math.sin(ang) * len * u
          if (Math.hypot(px - x, py - y) < HIT) {
            onPath = true
            covered.current.add(base + PER_ARM + Math.min(BRANCH_PTS - 1, bi))
          }
        }
        bi++
      }
    }
    return onPath
  }

  const hitTest = (clientX: number, clientY: number) => {
    if (done.current || fail) return
    const c = canvasRef.current
    const g = resize()
    if (!c || !g) return
    const rect = c.getBoundingClientRect()
    const px = ((clientX - rect.left) / rect.width) * g.w
    const py = ((clientY - rect.top) / rect.height) * g.h
    trail.current.push({ x: px, y: py })
    if (trail.current.length > 180) trail.current.shift()

    const active = armRef.current
    const onPath = sampleArm(active, g.cx, g.cy, g.r, px, py)
    if (!onPath) {
      offPath.current += 1
      if (offPath.current > 16) {
        gameAudio.playMiss()
        setFail(true)
        paint(active, covered.current)
        return
      }
    } else {
      offPath.current = Math.max(0, offPath.current - 1)
    }

    const base = active * (PER_ARM + BRANCH_PTS)
    const armDone = [...Array(PER_ARM + BRANCH_PTS)].every((_, k) => covered.current.has(base + k))
    if (armDone && active < ARMS - 1) {
      const next = active + 1
      armRef.current = next
      setArm(next)
      paint(next, covered.current)
    } else {
      paint(active, covered.current)
    }
    const p = covered.current.size / totalPts
    setProgress(p)
    if (p >= NEED) {
      done.current = true
      win()
    }
  }

  return (
    <div className="mg-trace">
      <canvas
        ref={canvasRef}
        className="mg-trace-canvas"
        onPointerDown={(e) => {
          if (fail) return
          drawing.current = true
          trail.current = []
          ;(e.target as HTMLCanvasElement).setPointerCapture(e.pointerId)
          hitTest(e.clientX, e.clientY)
        }}
        onPointerMove={(e) => {
          if (!drawing.current || fail) return
          hitTest(e.clientX, e.clientY)
        }}
        onPointerUp={() => {
          drawing.current = false
        }}
      />
      <div className="mg-progress">
        <div style={{ width: `${Math.min(100, progress * 100)}%` }} />
      </div>
      <p className="mg-hint muted">
        Луч {arm + 1}/{ARMS} · {Math.round(progress * 100)}% · обводи узоры
      </p>
      {fail && (
        <div className="mg-fail mg-fail-overlay">
          <p>Съехала с линии — веди точнее</p>
          <button type="button" className="btn btn-primary" onClick={() => setRound((r) => r + 1)}>
            Снова
          </button>
        </div>
      )}
    </div>
  )
}

function TraceGame({ onSuccess }: Omit<Props, 'id' | 'today'>) {
  return (
    <MinigameFrame rules={MINIGAME_META.trace.rules} onSuccess={onSuccess}>
      {(win) => <TraceInner win={win} />}
    </MinigameFrame>
  )
}

/** 5. Word */
const WORDS = ['ЛЮБЛЮ', 'ЧУДО', 'ЗИМА', 'ТЕПЛО', 'УЮТНО', 'СВЕТ']

function WordInner({ win }: { win: () => void }) {
  const [round, setRound] = useState(0)
  const word = useMemo(() => WORDS[Math.floor(Math.random() * WORDS.length)], [round])
  const letters = useMemo(() => {
    const pool = 'АБВГДЕЖЗИКЛМНОПРСТУФХЧШЭЮЯ'
    const junk: string[] = []
    while (junk.length < 2) {
      const ch = pool[Math.floor(Math.random() * pool.length)]
      if (!word.includes(ch) && !junk.includes(ch)) junk.push(ch)
    }
    return [...word.split(''), ...junk].sort(() => Math.random() - 0.5)
  }, [word])
  const [built, setBuilt] = useState('')
  const [used, setUsed] = useState<number[]>([])
  const [errors, setErrors] = useState(0)
  const [fail, setFail] = useState(false)

  if (fail) {
    return (
      <FailBar
        onRetry={() => {
          setRound((r) => r + 1)
          setBuilt('')
          setUsed([])
          setErrors(0)
          setFail(false)
        }}
      />
    )
  }

  return (
    <div className="mg-word">
      <p className="mg-word-out display">{built || '…'}</p>
      <p className="mg-hint muted">Собери слово · ошибок {errors}/3</p>
      <div className="mg-letter-row">
        {letters.map((ch, i) => (
          <button
            key={`${ch}-${i}-${round}`}
            type="button"
            className="mg-letter"
            disabled={used.includes(i)}
            onClick={() => {
              const need = word[built.length]
              gameAudio.playTap()
              if (ch === need) {
                const next = built + ch
                setBuilt(next)
                setUsed((u) => [...u, i])
                setErrors(0)
                if (next === word) win()
              } else {
                gameAudio.playMiss()
                const e = errors + 1
                setErrors(e)
                if (e >= 3) setFail(true)
              }
            }}
          >
            {ch}
          </button>
        ))}
      </div>
    </div>
  )
}

function WordGame({ onSuccess }: Omit<Props, 'id' | 'today'>) {
  return (
    <MinigameFrame rules={MINIGAME_META.word.rules} onSuccess={onSuccess}>
      {(win) => <WordInner win={win} />}
    </MinigameFrame>
  )
}

/** 6. Snow shoot — 20с, больше золота, быстрее падение, чаще уголь */
function SnowShootInner({ today, win }: { today: string; win: () => void }) {
  const short = isFestiveShortDay(today)
  const need = short ? 4 : 5
  const secs = short ? 18 : 20
  const [round, setRound] = useState(0)
  const [gold, setGold] = useState(0)
  const [fail, setFail] = useState(false)
  const [left, setLeft] = useState(secs)
  const [items, setItems] = useState<
    { id: number; x: number; type: 'gold' | 'coal' | 'normal'; fall: number }[]
  >([])
  const idRef = useRef(0)
  const goldRef = useRef(0)
  const done = useRef(false)

  useEffect(() => {
    goldRef.current = 0
    done.current = false
    setGold(0)
    setFail(false)
    setItems([])
    setLeft(secs)
    idRef.current = 0
    const dur = secs * 1000
    const t0 = Date.now()
    const spawn = window.setInterval(() => {
      const elapsed = Date.now() - t0
      if (elapsed > dur) return
      setLeft(Math.max(0, Math.ceil((dur - elapsed) / 1000)))
      // со временем гуще и злее
      const heat = elapsed / dur
      const roll = Math.random()
      const goldP = 0.22 - heat * 0.06
      const coalP = 0.18 + heat * 0.12
      const type = roll < goldP ? 'gold' : roll < goldP + coalP ? 'coal' : 'normal'
      const id = idRef.current++
      const fall = 1.35 + Math.random() * 0.55 + heat * 0.7
      setItems((prev) => [
        ...prev.filter((p) => p.id > id - 16),
        { id, x: 6 + Math.random() * 88, type, fall },
      ])
    }, 380)
    const end = window.setTimeout(() => {
      window.clearInterval(spawn)
      setItems([])
      if (goldRef.current < need) setFail(true)
    }, dur + 200)
    return () => {
      window.clearInterval(spawn)
      window.clearTimeout(end)
    }
  }, [round, secs, need])

  useEffect(() => {
    goldRef.current = gold
    if (!done.current && gold >= need) {
      done.current = true
      win()
    }
  }, [gold, need, win])

  if (fail) {
    return <FailBar text={`Нужно ${need} золотых за ${secs}с`} onRetry={() => setRound((r) => r + 1)} />
  }

  return (
    <div className="mg-shoot">
      <p className="mg-hint">
        ✦ {gold}/{need} · ⏱ {left}с · уголь = проигрыш
      </p>
      <div className="mg-shoot-field">
        {items.map((it) => (
          <motion.button
            key={it.id}
            type="button"
            className={`mg-flake-btn ${it.type}`}
            style={{ left: `${it.x}%` }}
            initial={{ top: '-12%', opacity: 1 }}
            animate={{ top: '112%' }}
            transition={{ duration: it.fall, ease: 'linear' }}
            onAnimationComplete={() => setItems((p) => p.filter((x) => x.id !== it.id))}
            onClick={() => {
              setItems((p) => p.filter((x) => x.id !== it.id))
              if (it.type === 'gold') {
                gameAudio.playTap()
                setGold((g) => g + 1)
              } else if (it.type === 'coal') {
                gameAudio.playMiss()
                setFail(true)
              }
            }}
          >
            {it.type === 'gold' ? '✦' : it.type === 'coal' ? '●' : '❄'}
          </motion.button>
        ))}
      </div>
    </div>
  )
}

function SnowShootGame({ today, onSuccess }: Omit<Props, 'id'>) {
  return (
    <MinigameFrame rules={MINIGAME_META['snow-shoot'].rules} onSuccess={onSuccess}>
      {(win) => <SnowShootInner today={today} win={win} />}
    </MinigameFrame>
  )
}

/** 7. Rhythm — ducks bed music */
function RhythmInner({ today, win }: { today: string; win: () => void }) {
  const short = isFestiveShortDay(today)
  const pattern = useMemo(() => (short ? [0, 340, 680] : [0, 300, 720, 1020]), [short])
  const [round, setRound] = useState(0)
  const [phase, setPhase] = useState<'show' | 'input' | 'fail'>('show')
  const [flash, setFlash] = useState(false)
  const [tapCount, setTapCount] = useState(0)
  const taps = useRef<number[]>([])
  const start = useRef(0)

  useEffect(() => {
    gameAudio.duckMusic(true)
    return () => gameAudio.duckMusic(false)
  }, [])

  useEffect(() => {
    let cancelled = false
    async function demo() {
      setPhase('show')
      taps.current = []
      setTapCount(0)
      const t0 = performance.now()
      for (const at of pattern) {
        if (cancelled) return
        const wait = at - (performance.now() - t0)
        if (wait > 0) await new Promise((r) => setTimeout(r, wait))
        setFlash(true)
        gameAudio.playHit()
        await new Promise((r) => setTimeout(r, 120))
        setFlash(false)
      }
      if (!cancelled) {
        start.current = 0
        setPhase('input')
      }
    }
    void demo()
    return () => {
      cancelled = true
    }
  }, [pattern, round])

  if (phase === 'fail') {
    return (
      <FailBar
        onRetry={() => {
          setRound((r) => r + 1)
          setPhase('show')
        }}
      />
    )
  }

  return (
    <div className="mg-rhythm">
      <button
        type="button"
        className={`mg-rhythm-pad btn btn-primary${flash ? ' flash' : ''}`}
        disabled={phase !== 'input'}
        onClick={() => {
          if (phase !== 'input') return
          const now = performance.now()
          if (taps.current.length === 0) start.current = now
          taps.current.push(now - start.current)
          setTapCount(taps.current.length)
          gameAudio.playHit()
          setFlash(true)
          window.setTimeout(() => setFlash(false), 100)
          if (taps.current.length >= pattern.length) {
            const tol = 140
            const ok = pattern.every((p, i) => Math.abs((taps.current[i] ?? 0) - p) <= tol)
            if (ok) win()
            else {
              gameAudio.playMiss()
              setPhase('fail')
            }
          }
        }}
      >
        {phase === 'show' ? 'Слушай ритм…' : `Тап · ${tapCount}/${pattern.length}`}
      </button>
      <div className="mg-beat-row">
        {pattern.map((_, i) => (
          <span key={i} className={`mg-beat${phase === 'input' && i < tapCount ? ' on' : ''}`} />
        ))}
      </div>
    </div>
  )
}

function RhythmGame({ today, onSuccess }: Omit<Props, 'id'>) {
  return (
    <MinigameFrame rules={MINIGAME_META.rhythm.rules} onSuccess={onSuccess}>
      {(win) => <RhythmInner today={today} win={win} />}
    </MinigameFrame>
  )
}

/** 8. Ice path — решаемый лабиринт (BFS-проверка) + мигающие трещины не на единственном пути */
function IcePathInner({ win }: { win: () => void }) {
  const cols = 5
  const rows = 5
  const start = 0
  const goal = cols * rows - 1
  const [round, setRound] = useState(0)
  const [pos, setPos] = useState(start)
  const [cracks, setCracks] = useState<number[]>([])
  const [fail, setFail] = useState(false)

  const walls = useMemo(() => {
    const total = cols * rows
    const neighbors = (i: number) => {
      const r = Math.floor(i / cols)
      const c = i % cols
      const out: number[] = []
      if (c > 0) out.push(i - 1)
      if (c < cols - 1) out.push(i + 1)
      if (r > 0) out.push(i - cols)
      if (r < rows - 1) out.push(i + cols)
      return out
    }
    const reachable = (blocked: Set<number>) => {
      const seen = new Set<number>([start])
      const q = [start]
      while (q.length) {
        const cur = q.shift()!
        if (cur === goal) return true
        for (const n of neighbors(cur)) {
          if (seen.has(n) || blocked.has(n)) continue
          seen.add(n)
          q.push(n)
        }
      }
      return false
    }
    const w = new Set<number>()
    const candidates = Array.from({ length: total }, (_, i) => i).filter((i) => i !== start && i !== goal)
    // перемешаем
    candidates.sort(() => Math.random() - 0.5)
    for (const cell of candidates) {
      if (w.size >= 8) break
      w.add(cell)
      if (!reachable(w)) w.delete(cell)
    }
    return w
  }, [round])

  useEffect(() => {
    setPos(start)
    setFail(false)
    const tick = window.setInterval(() => {
      setPos((cur) => {
        const pool = Array.from({ length: cols * rows }, (_, i) => i).filter(
          (i) => i !== start && i !== goal && i !== cur && !walls.has(i),
        )
        const next = new Set<number>()
        while (next.size < 2 && pool.length) {
          next.add(pool[Math.floor(Math.random() * pool.length)])
        }
        setCracks([...next])
        return cur
      })
    }, 1200)
    return () => window.clearInterval(tick)
  }, [round, walls])

  if (fail) {
    return (
      <FailBar
        text="Трещина!"
        onRetry={() => {
          setRound((r) => r + 1)
          setFail(false)
        }}
      />
    )
  }

  const tryMove = (to: number) => {
    const pr = Math.floor(pos / cols)
    const pc = pos % cols
    const tr = Math.floor(to / cols)
    const tc = to % cols
    if (Math.abs(pr - tr) + Math.abs(pc - tc) !== 1) return
    if (walls.has(to) || cracks.includes(to)) {
      gameAudio.playMiss()
      setFail(true)
      return
    }
    gameAudio.playTap()
    setPos(to)
    if (to === goal) win()
  }

  return (
    <div className="mg-ice">
      <p className="mg-hint muted" style={{ marginTop: 0 }}>
        Обходи стены ▓ и трещины ✕ · путь есть всегда
      </p>
      <div className="mg-ice-grid" style={{ gridTemplateColumns: `repeat(${cols}, 1fr)` }}>
        {Array.from({ length: cols * rows }, (_, i) => (
          <button
            key={i}
            type="button"
            className={`mg-ice-cell${i === pos ? ' you' : ''}${i === goal ? ' goal' : ''}${
              cracks.includes(i) ? ' crack' : ''
            }${walls.has(i) ? ' wall' : ''}`}
            onClick={() => tryMove(i)}
            disabled={walls.has(i)}
          >
            {i === pos ? '❄' : i === goal ? '🎁' : walls.has(i) ? '▓' : cracks.includes(i) ? '✕' : ''}
          </button>
        ))}
      </div>
    </div>
  )
}

function IcePathGame({ onSuccess }: Omit<Props, 'id' | 'today'>) {
  return (
    <MinigameFrame rules={MINIGAME_META['ice-path'].rules} onSuccess={onSuccess}>
      {(win) => <IcePathInner win={win} />}
    </MinigameFrame>
  )
}

/** 9. Match pairs */
const PAIR_KINDS: OrnamentKind[] = ['star', 'ball-r', 'ball-g', 'bow']

function MatchPairsInner({ win }: { win: () => void }) {
  const deck = useMemo(() => {
    const d = [...PAIR_KINDS, ...PAIR_KINDS].map((k, i) => ({ id: i, kind: k }))
    return d.sort(() => Math.random() - 0.5)
  }, [])
  const [open, setOpen] = useState<number[]>([])
  const [matched, setMatched] = useState<number[]>([])
  const [lock, setLock] = useState(false)

  useEffect(() => {
    if (matched.length === deck.length && deck.length) win()
  }, [matched, deck.length, win])

  return (
    <div className="mg-pairs">
      <div className="mg-pairs-grid">
        {deck.map((card) => {
          const isOpen = open.includes(card.id) || matched.includes(card.id)
          return (
            <button
              key={card.id}
              type="button"
              className={`mg-pair-card${isOpen ? ' open' : ''}${matched.includes(card.id) ? ' matched' : ''}`}
              disabled={lock || matched.includes(card.id)}
              onClick={() => {
                if (lock || open.includes(card.id) || matched.includes(card.id)) return
                gameAudio.playTap()
                const next = [...open, card.id]
                setOpen(next)
                if (next.length === 2) {
                  setLock(true)
                  const [a, b] = next
                  const ka = deck.find((c) => c.id === a)!.kind
                  const kb = deck.find((c) => c.id === b)!.kind
                  window.setTimeout(() => {
                    if (ka === kb) {
                      setMatched((m) => [...m, a, b])
                      gameAudio.playSelect()
                    } else {
                      gameAudio.playMiss()
                    }
                    setOpen([])
                    setLock(false)
                  }, 480)
                }
              }}
            >
              {isOpen ? <OrnamentIcon kind={card.kind} size={28} /> : <span className="mg-pair-back">❄</span>}
            </button>
          )
        })}
      </div>
      <p className="mg-hint muted">Пары · {matched.length / 2}/{PAIR_KINDS.length}</p>
    </div>
  )
}

function MatchPairsGame({ onSuccess }: Omit<Props, 'id' | 'today'>) {
  return (
    <MinigameFrame rules={MINIGAME_META['match-pairs'].rules} onSuccess={onSuccess}>
      {(win) => <MatchPairsInner win={win} />}
    </MinigameFrame>
  )
}

/** 10. Stocking sort — SVG stockings + ribbon-coded boxes */
function StockingSvg({ color }: { color: string }) {
  return (
    <svg viewBox="0 0 64 88" className="mg-stock-svg" aria-hidden>
      <path
        d="M18 8h28c3 0 5 2 5 5v14H13V13c0-3 2-5 5-5z"
        fill="#fff6ec"
      />
      <path
        d="M13 26h38v22c0 4-2 7-6 9l-8 4c-6 3-10 8-10 14v5H27v-5c0-4 2-8 7-11l8-4c2-1 3-2 3-4V34H21v16c0 2-1 3-3 3s-3-1-3-3V26z"
        fill={color}
      />
      <path d="M13 26h38" stroke="rgba(0,0,0,0.15)" strokeWidth="2" />
      <circle cx="44" cy="48" r="3" fill="rgba(255,246,236,0.35)" />
    </svg>
  )
}

function GiftBoxSvg({ color, ribbon = '#ffc857' }: { color: string; ribbon?: string }) {
  return (
    <svg viewBox="0 0 48 48" width="48" height="48" aria-hidden>
      <rect x="6" y="16" width="36" height="26" rx="3" fill={color} />
      <rect x="6" y="16" width="36" height="8" fill="rgba(255,255,255,0.22)" />
      <rect x="22" y="16" width="5" height="26" fill={ribbon} />
      <rect x="6" y="26" width="36" height="5" fill={ribbon} />
      <circle cx="24.5" cy="16" r="5" fill="#ff5d6c" />
      <circle cx="20" cy="14" r="3.5" fill="#ff5d6c" />
      <circle cx="29" cy="14" r="3.5" fill="#ff5d6c" />
    </svg>
  )
}

function StockingSortInner({ win }: { win: () => void }) {
  // близкие оттенки + узор на ленте; один «чужой» подарок надо отложить
  const gifts = useMemo(
    () =>
      [
        { id: 'r1', color: '#c23b4a', ribbon: '#ffc857', label: 'Алый · золото' },
        { id: 'r2', color: '#a83248', ribbon: '#9ec9ff', label: 'Бордо · синяя' },
        { id: 'g', color: '#2f8f5b', ribbon: '#ffc857', label: 'Еловый · золото' },
        { id: 'b', color: '#3d6fb8', ribbon: '#ff5d6c', label: 'Синий · алая' },
        { id: 'y', color: '#c9922e', ribbon: '#7dffb3', label: 'Золото · зелёная' },
      ].sort(() => Math.random() - 0.5),
    [],
  )
  const decoy = useMemo(() => ({ id: 'x', color: '#6a5a70', ribbon: '#ffb4a2' }), [])
  const [left, setLeft] = useState(() =>
    [...gifts.map((g) => g.id), decoy.id].sort(() => Math.random() - 0.5),
  )
  const [filled, setFilled] = useState<string[]>([])
  const [selected, setSelected] = useState<string | null>(null)
  const [errors, setErrors] = useState(0)
  const [fail, setFail] = useState(false)
  const [round, setRound] = useState(0)
  const [decoyBin, setDecoyBin] = useState(false)

  useEffect(() => {
    if (filled.length === gifts.length && decoyBin) win()
  }, [filled, gifts.length, decoyBin, win])

  if (fail) {
    return (
      <FailBar
        onRetry={() => {
          setRound((r) => r + 1)
          setLeft([...gifts.map((g) => g.id), decoy.id].sort(() => Math.random() - 0.5))
          setFilled([])
          setSelected(null)
          setErrors(0)
          setFail(false)
          setDecoyBin(false)
        }}
      />
    )
  }

  const giftById = (id: string) => (id === decoy.id ? decoy : gifts.find((x) => x.id === id)!)

  return (
    <div className="mg-stock" key={round}>
      <div className="mg-stock-row mg-stock-row-wrap">
        {gifts.map((g) => (
          <button
            key={g.id}
            type="button"
            className={`mg-stocking-btn${filled.includes(g.id) ? ' filled' : ''}${
              selected === g.id ? ' target' : ''
            }`}
            onClick={() => {
              if (!selected || filled.includes(g.id)) return
              if (selected === g.id) {
                gameAudio.playTap()
                setLeft((L) => L.filter((x) => x !== selected))
                setFilled((f) => [...f, g.id])
                setSelected(null)
              } else {
                gameAudio.playMiss()
                const e = errors + 1
                setErrors(e)
                setSelected(null)
                if (e >= 3) setFail(true)
              }
            }}
          >
            <StockingSvg color={g.color} />
            {filled.includes(g.id) && (
              <span className="mg-stock-filled">
                <GiftBoxSvg color={g.color} ribbon={g.ribbon} />
              </span>
            )}
            <span className="mg-stocking-label" style={{ borderBottom: `3px solid ${g.ribbon}` }}>
              {g.label.split(' · ')[0]}
            </span>
          </button>
        ))}
      </div>
      <div className="mg-toy-row mg-gift-row-wrap">
        {left.map((id) => {
          const g = giftById(id)
          return (
            <button
              key={id}
              type="button"
              className={`mg-gift-chip${selected === id ? ' selected' : ''}`}
              onClick={() => {
                gameAudio.playTap()
                setSelected(id)
              }}
            >
              <GiftBoxSvg color={g.color} ribbon={'ribbon' in g ? g.ribbon : '#ffc857'} />
            </button>
          )
        })}
      </div>
      <button
        type="button"
        className={`mg-trash${selected === decoy.id ? ' armed' : ''}`}
        onClick={() => {
          if (selected === decoy.id) {
            gameAudio.playTap()
            setLeft((L) => L.filter((x) => x !== decoy.id))
            setDecoyBin(true)
            setSelected(null)
          } else if (selected) {
            gameAudio.playMiss()
            const e = errors + 1
            setErrors(e)
            setSelected(null)
            if (e >= 3) setFail(true)
          }
        }}
      >
        Лишний → сюда
      </button>
      <p className="mg-hint muted">
        Цвет носка = цвет коробки · лишний в отбой · ошибок {errors}/3
      </p>
    </div>
  )
}

function StockingSortGame({ onSuccess }: Omit<Props, 'id' | 'today'>) {
  return (
    <MinigameFrame rules={MINIGAME_META['stocking-sort'].rules} onSuccess={onSuccess}>
      {(win) => <StockingSortInner win={win} />}
    </MinigameFrame>
  )
}

/** 11. Find odd — same color family, tiny cue (not “one red among green”) */
type OddCue = 'no-shine' | 'tilt' | 'crack' | 'cap-miss' | 'small'

function SubtleBall({
  cue,
  odd,
}: {
  cue: OddCue
  odd: boolean
}) {
  const color = '#3dcf7a'
  const rot = odd && cue === 'tilt' ? -14 : 0
  const scale = odd && cue === 'small' ? 0.88 : 1
  return (
    <svg width="40" height="40" viewBox="0 0 32 32" style={{ transform: `rotate(${rot}deg) scale(${scale})` }} aria-hidden>
      <circle cx="16" cy="18" r="10" fill={color} stroke="#2a9e5c" strokeWidth="1.5" />
      <rect
        x="14"
        y="5"
        width="4"
        height="5"
        rx="1"
        fill={odd && cue === 'cap-miss' ? '#8a7a60' : '#ffc857'}
        stroke={odd && cue === 'cap-miss' ? '#6a5a40' : '#e0a830'}
        strokeWidth="1"
      />
      {!(odd && cue === 'no-shine') && (
        <>
          <circle cx="12" cy="15" r="1.6" fill="#fff6ec" opacity="0.75" />
          <circle cx="20" cy="20" r="1.1" fill="#fff6ec" opacity="0.45" />
        </>
      )}
      {odd && cue === 'crack' && (
        <path d="M14 12l2 5 3-3" stroke="#1a4030" strokeWidth="1.4" fill="none" opacity="0.7" />
      )}
    </svg>
  )
}

function FindOddInner({ win }: { win: () => void }) {
  const [round, setRound] = useState(0)
  const puzzle = useMemo(() => {
    const cues: OddCue[] = ['no-shine', 'tilt', 'crack', 'cap-miss', 'small']
    return {
      cue: cues[Math.floor(Math.random() * cues.length)],
      oddAt: Math.floor(Math.random() * 12),
    }
  }, [round])
  const [fail, setFail] = useState(false)
  const [lives, setLives] = useState(2)

  if (fail) {
    return (
      <FailBar
        text="Мимо — смотри внимательнее"
        onRetry={() => {
          setRound((r) => r + 1)
          setFail(false)
          setLives(2)
        }}
      />
    )
  }

  return (
    <div className="mg-odd">
      <p className="mg-hint muted" style={{ marginTop: 0 }}>
        Все шары зелёные. Один чуть другой · попыток {lives}
      </p>
      <div className="mg-odd-grid mg-odd-grid-12">
        {Array.from({ length: 12 }, (_, i) => (
          <button
            key={i}
            type="button"
            className="mg-odd-cell"
            onClick={() => {
              if (i === puzzle.oddAt) {
                gameAudio.playTap()
                win()
              } else {
                gameAudio.playMiss()
                const left = lives - 1
                setLives(left)
                if (left <= 0) setFail(true)
              }
            }}
          >
            <SubtleBall cue={puzzle.cue} odd={i === puzzle.oddAt} />
          </button>
        ))}
      </div>
    </div>
  )
}

function FindOddGame({ onSuccess }: Omit<Props, 'id' | 'today'>) {
  return (
    <MinigameFrame rules={MINIGAME_META['find-odd'].rules} onSuccess={onSuccess}>
      {(win) => <FindOddInner win={win} />}
    </MinigameFrame>
  )
}

/** 12. Wrap gift — 3 шага: бумага → лента → бант */
const WRAP_PAPERS = [
  { id: 'red', color: '#c23b4a', label: 'Алая' },
  { id: 'green', color: '#2f8f5b', label: 'Еловая' },
  { id: 'navy', color: '#2a4a7a', label: 'Ночная' },
  { id: 'gold', color: '#c9922e', label: 'Золотая' },
] as const

function WrapGiftInner({ win }: { win: () => void }) {
  const [round, setRound] = useState(0)
  const needPaper = useMemo(() => WRAP_PAPERS[Math.floor(Math.random() * WRAP_PAPERS.length)], [round])
  const target = useMemo(() => 15 + Math.floor(Math.random() * 150), [round])
  const bowNeed = useMemo(() => Math.floor(Math.random() * 3), [round]) // 0 left 1 mid 2 right
  const [step, setStep] = useState<0 | 1 | 2>(0)
  const [paper, setPaper] = useState<string | null>(null)
  const [angle, setAngle] = useState(0)
  const [spinning, setSpinning] = useState(false)
  const [locked, setLocked] = useState(false)
  const [bow, setBow] = useState<number | null>(null)
  const [fail, setFail] = useState(false)
  const [failText, setFailText] = useState('Мимо')
  const raf = useRef(0)

  useEffect(() => {
    setStep(0)
    setPaper(null)
    setAngle(0)
    setSpinning(false)
    setLocked(false)
    setBow(null)
    setFail(false)
  }, [round])

  useEffect(() => {
    if (step !== 1) return
    setSpinning(true)
    setLocked(false)
    const speed = 0.85 + Math.random() * 0.35
    let a = Math.random() * 180
    const tick = () => {
      a = (a + speed) % 180
      setAngle(a)
      raf.current = requestAnimationFrame(tick)
    }
    raf.current = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(raf.current)
  }, [step, round])

  const stopRibbon = () => {
    if (!spinning || locked) return
    cancelAnimationFrame(raf.current)
    setSpinning(false)
    setLocked(true)
    const diff = Math.abs(angle - target)
    const err = Math.min(diff, 180 - diff)
    if (err <= 6) {
      gameAudio.playHit()
      setStep(2)
    } else {
      gameAudio.playMiss()
      setFailText(`Лента мимо на ${Math.round(err)}°`)
      setFail(true)
    }
  }

  if (fail) {
    return (
      <FailBar
        text={failText}
        onRetry={() => setRound((r) => r + 1)}
      />
    )
  }

  return (
    <div className="mg-wrap">
      <p className="mg-hint muted" style={{ marginTop: 0 }}>
        Шаг {step + 1}/3 · {step === 0 ? 'выбери бумагу' : step === 1 ? 'останови ленту' : 'поставь бант'}
      </p>
      <div className="mg-wrap-stage">
        <div className="mg-wrap-box-3d" style={{ background: paper ? undefined : undefined }}>
          <div
            className="mg-wrap-face"
            style={{ background: paper ? WRAP_PAPERS.find((p) => p.id === paper)?.color : '#5a4060' }}
          />
          {(step >= 1 || paper) && (
            <>
              <div className="mg-wrap-ribbon ghost" style={{ transform: `translate(-50%,-50%) rotate(${target}deg)` }} />
              <div className="mg-wrap-ribbon live" style={{ transform: `translate(-50%,-50%) rotate(${angle}deg)` }} />
            </>
          )}
          {bow != null && (
            <div
              className="mg-wrap-bow-real"
              style={{ left: bow === 0 ? '28%' : bow === 2 ? '72%' : '50%' }}
              aria-hidden
            >
              🎀
            </div>
          )}
        </div>
      </div>

      {step === 0 && (
        <div className="mg-toy-row">
          {WRAP_PAPERS.map((p) => (
            <button
              key={p.id}
              type="button"
              className={`mg-toy${paper === p.id ? ' selected' : ''}`}
              onClick={() => {
                gameAudio.playTap()
                if (p.id === needPaper.id) {
                  setPaper(p.id)
                  setStep(1)
                } else {
                  gameAudio.playMiss()
                  setFailText(`Нужна бумага: ${needPaper.label}`)
                  setFail(true)
                }
              }}
            >
              <span className="mg-paper-swatch" style={{ background: p.color }} />
              <span className="mg-toy-cap">{p.label}</span>
            </button>
          ))}
        </div>
      )}
      {step === 0 && (
        <p className="mg-hint muted" style={{ display: 'flex', alignItems: 'center', gap: 8, justifyContent: 'center' }}>
          Заказ бумаги
          <span className="mg-paper-swatch" style={{ background: needPaper.color }} />
        </p>
      )}
      {step === 1 && (
        <button type="button" className="btn btn-primary" style={{ width: '100%' }} onClick={stopRibbon} disabled={locked}>
          {spinning ? 'Стоп!' : '…'}
        </button>
      )}
      {step === 2 && (
        <>
          <div className="mg-bow-marks" aria-hidden>
            {[0, 1, 2].map((i) => (
              <span key={i} className={`mg-bow-mark${i === bowNeed ? ' need' : ''}`} />
            ))}
          </div>
          <div className="mg-toy-row">
            {['Слева', 'Центр', 'Справа'].map((label, i) => (
              <button
                key={label}
                type="button"
                className={`mg-toy${bow === i ? ' selected' : ''}`}
                onClick={() => {
                  gameAudio.playTap()
                  setBow(i)
                  if (i === bowNeed) {
                    gameAudio.playHit()
                    window.setTimeout(win, 280)
                  } else {
                    gameAudio.playMiss()
                    setFailText('Бант не на том месте')
                    setFail(true)
                  }
                }}
              >
                <span className="mg-toy-cap">{label}</span>
              </button>
            ))}
          </div>
          <p className="mg-hint muted">Поставь бант на светящуюся метку</p>
        </>
      )}
    </div>
  )
}

function WrapGiftGame({ onSuccess }: Omit<Props, 'id' | 'today'>) {
  return (
    <MinigameFrame rules={MINIGAME_META['wrap-gift'].rules} onSuccess={onSuccess}>
      {(win) => <WrapGiftInner win={win} />}
    </MinigameFrame>
  )
}

/** 13. Bell count */
function BellCountInner({ win }: { win: () => void }) {
  const [round, setRound] = useState(0)
  const answer = useMemo(() => 3 + Math.floor(Math.random() * 5), [round])
  const [phase, setPhase] = useState<'show' | 'ask' | 'fail'>('show')
  const choices = useMemo(() => {
    const set = new Set<number>([answer])
    while (set.size < 4) set.add(2 + Math.floor(Math.random() * 7))
    return [...set].sort(() => Math.random() - 0.5)
  }, [answer])

  useEffect(() => {
    gameAudio.duckMusic(true)
    return () => gameAudio.duckMusic(false)
  }, [])

  useEffect(() => {
    let cancelled = false
    async function demo() {
      setPhase('show')
      await new Promise((r) => setTimeout(r, 500))
      for (let i = 0; i < answer; i++) {
        if (cancelled) return
        gameAudio.playHit()
        await new Promise((r) => setTimeout(r, 420 + Math.random() * 120))
      }
      if (!cancelled) setPhase('ask')
    }
    void demo()
    return () => {
      cancelled = true
    }
  }, [answer, round])

  if (phase === 'fail') {
    return <FailBar onRetry={() => { setRound((r) => r + 1); setPhase('show') }} />
  }

  return (
    <div className="mg-bell-count">
      <p className="mg-hint muted">
        {phase === 'show' ? 'Слушай колокольчики…' : 'Сколько ударов?'}
      </p>
      {phase === 'ask' && (
        <div className="mg-toy-row">
          {choices.map((n) => (
            <button
              key={n}
              type="button"
              className="mg-toy"
              onClick={() => {
                if (n === answer) {
                  gameAudio.playHit()
                  win()
                } else {
                  gameAudio.playMiss()
                  setPhase('fail')
                }
              }}
            >
              <span className="mg-toy-cap" style={{ fontSize: 22 }}>{n}</span>
            </button>
          ))}
        </div>
      )}
    </div>
  )
}

function BellCountGame({ onSuccess }: Omit<Props, 'id' | 'today'>) {
  return (
    <MinigameFrame rules={MINIGAME_META['bell-count'].rules} onSuccess={onSuccess}>
      {(win) => <BellCountInner win={win} />}
    </MinigameFrame>
  )
}

/** 14. Sled dodge */
function SledDodgeInner({ win }: { win: () => void }) {
  const lanes = 3
  const [round, setRound] = useState(0)
  const [lane, setLane] = useState(1)
  const [left, setLeft] = useState(15)
  const [trees, setTrees] = useState<{ id: number; lane: number; y: number }[]>([])
  const [fail, setFail] = useState(false)
  const idRef = useRef(0)
  const laneRef = useRef(1)
  const failRef = useRef(false)
  const done = useRef(false)

  useEffect(() => {
    laneRef.current = lane
  }, [lane])

  useEffect(() => {
    setLane(1)
    laneRef.current = 1
    setLeft(15)
    setTrees([])
    setFail(false)
    failRef.current = false
    done.current = false
    idRef.current = 0
    const t0 = Date.now()
    const dur = 12000
    setLeft(12)
    const tick = window.setInterval(() => {
      if (failRef.current || done.current) return
      const elapsed = Date.now() - t0
      setLeft(Math.max(0, Math.ceil((dur - elapsed) / 1000)))
      setTrees((prev) => {
        const moved = prev
          .map((t) => ({ ...t, y: t.y + 2.1 }))
          .filter((t) => t.y < 110)
        for (const t of moved) {
          // узкая зона удара — проще увернуться
          if (t.y > 78 && t.y < 86 && t.lane === laneRef.current) {
            gameAudio.playMiss()
            failRef.current = true
            setFail(true)
            return []
          }
        }
        if (Math.random() < 0.22) {
          // не спавнить в той же полосе, где игрок, слишком часто
          let lane = Math.floor(Math.random() * lanes)
          if (lane === laneRef.current && Math.random() < 0.55) {
            lane = (lane + 1 + Math.floor(Math.random() * 2)) % lanes
          }
          moved.push({ id: idRef.current++, lane, y: -12 })
        }
        return moved
      })
    }, 90)
    const end = window.setTimeout(() => {
      window.clearInterval(tick)
      if (!done.current && !failRef.current) {
        done.current = true
        win()
      }
    }, dur)
    return () => {
      window.clearInterval(tick)
      window.clearTimeout(end)
    }
  }, [round, win])

  if (fail) {
    return <FailBar text="Врезался в ёлку!" onRetry={() => setRound((r) => r + 1)} />
  }

  return (
    <div className="mg-sled">
      <p className="mg-hint">⏱ {left}с · ← →</p>
      <div className="mg-sled-field">
        {trees.map((t) => (
          <span
            key={t.id}
            className="mg-sled-tree"
            style={{ left: `${18 + t.lane * 32}%`, top: `${t.y}%` }}
          >
            🎄
          </span>
        ))}
        <span className="mg-sled-you" style={{ left: `${18 + lane * 32}%` }}>
          🛷
        </span>
      </div>
      <div className="mg-toy-row">
        <button type="button" className="btn btn-ghost" onClick={() => { gameAudio.playTap(); setLane((l) => Math.max(0, l - 1)) }}>←</button>
        <button type="button" className="btn btn-ghost" onClick={() => { gameAudio.playTap(); setLane((l) => Math.min(lanes - 1, l + 1)) }}>→</button>
      </div>
    </div>
  )
}

function SledDodgeGame({ onSuccess }: Omit<Props, 'id' | 'today'>) {
  return (
    <MinigameFrame rules={MINIGAME_META['sled-dodge'].rules} onSuccess={onSuccess}>
      {(win) => <SledDodgeInner win={win} />}
    </MinigameFrame>
  )
}

/** 15. Snowman build — больше частей + лишние */
const SNOW_PARTS = [
  { id: 'base', label: 'Большой', emoji: '⚪' },
  { id: 'mid', label: 'Средний', emoji: '🔘' },
  { id: 'head', label: 'Голова', emoji: '⛄' },
  { id: 'eyes', label: 'Глаза', emoji: '👀' },
  { id: 'nose', label: 'Нос', emoji: '🥕' },
  { id: 'hat', label: 'Шляпа', emoji: '🎩' },
  { id: 'scarf', label: 'Шарф', emoji: '🧣' },
] as const
const SNOW_DECOYS = [
  { id: 'junk1', label: 'Уголь', emoji: '🪨', decoy: true as const },
  { id: 'junk2', label: 'Ёлка', emoji: '🎄', decoy: true as const },
  { id: 'junk3', label: 'Подарок', emoji: '🎁', decoy: true as const },
]

function SnowmanBuildInner({ win }: { win: () => void }) {
  const [round, setRound] = useState(0)
  const [step, setStep] = useState(0)
  const [fail, setFail] = useState(false)
  const [goneJunk, setGoneJunk] = useState<string[]>([])
  const pool = useMemo(
    () => [...SNOW_PARTS, ...SNOW_DECOYS].sort(() => Math.random() - 0.5),
    [round],
  )

  if (fail) {
    return (
      <FailBar
        onRetry={() => {
          setRound((r) => r + 1)
          setStep(0)
          setFail(false)
          setGoneJunk([])
        }}
      />
    )
  }

  return (
    <div className="mg-snowman">
      <div className="mg-snowman-stack">
        {SNOW_PARTS.slice(0, step).map((p) => (
          <div key={p.id} className={`mg-snow-part mg-snow-${p.id}`}>{p.emoji}</div>
        ))}
      </div>
      <div className="mg-toy-row mg-gift-row-wrap">
        {pool.map((p) => {
          const isDecoy = 'decoy' in p && p.decoy
          const used = isDecoy
            ? goneJunk.includes(p.id)
            : SNOW_PARTS.findIndex((x) => x.id === p.id) < step
          if (used) return null
          return (
            <button
              key={p.id}
              type="button"
              className="mg-toy"
              onClick={() => {
                if (isDecoy) {
                  gameAudio.playMiss()
                  setFail(true)
                  return
                }
                if (p.id === SNOW_PARTS[step].id) {
                  gameAudio.playTap()
                  const next = step + 1
                  setStep(next)
                  if (next >= SNOW_PARTS.length) win()
                } else {
                  gameAudio.playMiss()
                  setFail(true)
                }
              }}
            >
              <span style={{ fontSize: 26 }}>{p.emoji}</span>
              <span className="mg-toy-cap">{p.label}</span>
            </button>
          )
        })}
      </div>
      <p className="mg-hint muted">
        Снизу вверх по порядку · лишнее не бери · {step}/{SNOW_PARTS.length}
      </p>
    </div>
  )
}

function SnowmanBuildGame({ onSuccess }: Omit<Props, 'id' | 'today'>) {
  return (
    <MinigameFrame rules={MINIGAME_META['snowman-build'].rules} onSuccess={onSuccess}>
      {(win) => <SnowmanBuildInner win={win} />}
    </MinigameFrame>
  )
}

/** 16. Color bins — разложи шары по корзинам */
function LightsTapInner({ win }: { win: () => void }) {
  const bins = useMemo(
    () =>
      [
        { id: 'r', color: '#c23b4a', label: 'Алая' },
        { id: 'g', color: '#2f8f5b', label: 'Еловая' },
        { id: 'b', color: '#3d6fb8', label: 'Синяя' },
      ] as const,
    [],
  )
  const [round, setRound] = useState(0)
  const balls = useMemo(() => {
    const list = [...bins, ...bins].map((b, i) => ({ key: `${b.id}-${i}`, id: b.id, color: b.color }))
    return list.sort(() => Math.random() - 0.5)
  }, [bins, round])
  const [left, setLeft] = useState(() => balls.map((b) => b.key))
  const [selected, setSelected] = useState<string | null>(null)
  const [filled, setFilled] = useState<Record<string, number>>({ r: 0, g: 0, b: 0 })
  const [fail, setFail] = useState(false)
  const [errors, setErrors] = useState(0)

  useEffect(() => {
    setLeft(balls.map((b) => b.key))
    setFilled({ r: 0, g: 0, b: 0 })
    setSelected(null)
    setErrors(0)
    setFail(false)
  }, [balls])

  useEffect(() => {
    if (left.length === 0) win()
  }, [left, win])

  if (fail) {
    return (
      <FailBar
        onRetry={() => {
          setRound((r) => r + 1)
        }}
      />
    )
  }

  return (
    <div className="mg-bins">
      <div className="mg-bin-row">
        {bins.map((bin) => (
          <button
            key={bin.id}
            type="button"
            className="mg-bin"
            style={{ borderColor: bin.color }}
            onClick={() => {
              if (!selected) return
              const ball = balls.find((b) => b.key === selected)
              if (!ball) return
              if (ball.id === bin.id) {
                gameAudio.playTap()
                setLeft((L) => L.filter((k) => k !== selected))
                setFilled((f) => ({ ...f, [bin.id]: f[bin.id] + 1 }))
                setSelected(null)
              } else {
                gameAudio.playMiss()
                const e = errors + 1
                setErrors(e)
                setSelected(null)
                if (e >= 2) setFail(true)
              }
            }}
          >
            <span className="mg-bin-swatch" style={{ background: bin.color }} />
            <span className="mg-toy-cap">{bin.label}</span>
            <span className="mg-hint muted">{filled[bin.id]}/2</span>
          </button>
        ))}
      </div>
      <div className="mg-toy-row mg-gift-row-wrap">
        {left.map((key) => {
          const ball = balls.find((b) => b.key === key)!
          return (
            <button
              key={key}
              type="button"
              className={`mg-toy${selected === key ? ' selected' : ''}`}
              onClick={() => {
                gameAudio.playTap()
                setSelected(key)
              }}
            >
              <span className="mg-ball-dot" style={{ background: ball.color }} />
            </button>
          )
        })}
      </div>
      <p className="mg-hint muted">Разложи шары по корзинам · ошибок {errors}/2</p>
    </div>
  )
}

function LightsTapGame({ onSuccess }: Omit<Props, 'id' | 'today'>) {
  return (
    <MinigameFrame rules={MINIGAME_META['lights-tap'].rules} onSuccess={onSuccess}>
      {(win) => <LightsTapInner win={win} />}
    </MinigameFrame>
  )
}

/** 17. Balance tower — падающий блок, успей «усадить» 6 штук */
function GiftStackInner({ win }: { win: () => void }) {
  const NEED = 6
  const [round, setRound] = useState(0)
  const [count, setCount] = useState(0)
  const [offset, setOffset] = useState(0)
  const [fail, setFail] = useState(false)
  const [stack, setStack] = useState<number[]>([0])
  const raf = useRef(0)
  const offsetRef = useRef(0)
  const dirRef = useRef(1)
  const last = useRef(0)

  useEffect(() => {
    setCount(0)
    setOffset(0)
    offsetRef.current = 0
    dirRef.current = 1
    setFail(false)
    setStack([0])
    last.current = 0
    const speed = 1.6
    const tick = () => {
      let o = offsetRef.current + dirRef.current * speed
      if (o > 42) {
        o = 42
        dirRef.current = -1
      } else if (o < -42) {
        o = -42
        dirRef.current = 1
      }
      offsetRef.current = o
      setOffset(o)
      raf.current = requestAnimationFrame(tick)
    }
    raf.current = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(raf.current)
  }, [round])

  const drop = () => {
    if (fail) return
    const o = offsetRef.current
    const diff = Math.abs(o - last.current)
    if (diff > 18) {
      gameAudio.playMiss()
      setFail(true)
      cancelAnimationFrame(raf.current)
      return
    }
    gameAudio.playTap()
    const placed = (last.current + o) / 2
    last.current = placed
    setStack((s) => [...s, placed])
    const next = count + 1
    setCount(next)
    offsetRef.current = 0
    setOffset(0)
    if (next >= NEED) {
      cancelAnimationFrame(raf.current)
      win()
    }
  }

  if (fail) {
    return <FailBar text="Башня упала!" onRetry={() => setRound((r) => r + 1)} />
  }

  return (
    <div className="mg-tower">
      <div className="mg-tower-stage">
        {stack.map((x, i) => (
          <div
            key={i}
            className="mg-tower-block placed"
            style={{
              transform: `translateX(${x}px)`,
              bottom: 8 + i * 22,
              background: i % 2 ? '#c23b4a' : '#2f8f5b',
            }}
          />
        ))}
        {count < NEED && (
          <div
            className="mg-tower-block falling"
            style={{
              transform: `translateX(${offset}px)`,
              bottom: 8 + stack.length * 22,
              background: '#ffc857',
            }}
          />
        )}
      </div>
      <p className="mg-hint muted">
        Блок шатается · жми «Поставить» ровно над башней · {count}/{NEED}
      </p>
      <button type="button" className="btn btn-primary" style={{ width: '100%' }} onClick={drop}>
        Поставить
      </button>
    </div>
  )
}

function GiftStackGame({ onSuccess }: Omit<Props, 'id' | 'today'>) {
  return (
    <MinigameFrame rules={MINIGAME_META['gift-stack'].rules} onSuccess={onSuccess}>
      {(win) => <GiftStackInner win={win} />}
    </MinigameFrame>
  )
}

/** 18. Wreath — листья внутрь, бант на кромке */
function WreathTurnInner({ win }: { win: () => void }) {
  // 0 = inward (победа)
  const [rots, setRots] = useState(() => {
    const r = Array.from({ length: 4 }, () => 1 + Math.floor(Math.random() * 3))
    return r
  })
  const won = useRef(false)

  useEffect(() => {
    if (won.current) return
    if (rots.every((r) => r % 4 === 0)) {
      won.current = true
      win()
    }
  }, [rots, win])

  return (
    <div className="mg-wreath">
      <div className="mg-wreath-ring">
        {rots.map((r, i) => (
          <button
            key={i}
            type="button"
            className="mg-wreath-seg"
            style={{
              // leaf default points up; rotate segment around ring, then local rot.
              // inward = tip toward center → local rotate 180 from "out"
              transform: `rotate(${i * 90}deg) translateY(-48px) rotate(${180 + r * 90}deg)`,
            }}
            onClick={() => {
              gameAudio.playTap()
              setRots((prev) => prev.map((v, idx) => (idx === i ? (v + 1) % 4 : v)))
            }}
          >
            🍃
          </button>
        ))}
        <span className="mg-wreath-bow">🎀</span>
      </div>
      <p className="mg-hint muted">Крути сегменты, пока листья не смотрят внутрь</p>
    </div>
  )
}

function WreathTurnGame({ onSuccess }: Omit<Props, 'id' | 'today'>) {
  return (
    <MinigameFrame rules={MINIGAME_META['wreath-turn'].rules} onSuccess={onSuccess}>
      {(win) => <WreathTurnInner win={win} />}
    </MinigameFrame>
  )
}

/** --- Days 19–28: compact unique games --- */
function StarCatchInner({ win }: { win: () => void }) {
  const [hits, setHits] = useState(0)
  const [pos, setPos] = useState({ x: 40, y: 40 })
  const [left, setLeft] = useState(12)
  const [fail, setFail] = useState(false)
  const [round, setRound] = useState(0)
  useEffect(() => {
    setHits(0)
    setFail(false)
    setLeft(12)
    const t0 = Date.now()
    const iv = window.setInterval(() => {
      const rem = Math.max(0, 12 - Math.floor((Date.now() - t0) / 1000))
      setLeft(rem)
      setPos({ x: 12 + Math.random() * 70, y: 12 + Math.random() * 60 })
    }, 700)
    const end = window.setTimeout(() => {
      window.clearInterval(iv)
      setFail(true)
    }, 12000)
    return () => {
      window.clearInterval(iv)
      window.clearTimeout(end)
    }
  }, [round])
  useEffect(() => {
    if (hits >= 5) win()
  }, [hits, win])
  if (fail && hits < 5) return <FailBar text="Звезда ускользнула" onRetry={() => setRound((r) => r + 1)} />
  return (
    <div className="mg-star-field" style={{ position: 'relative', height: 220 }}>
      <p className="mg-hint">✦ {hits}/5 · ⏱ {left}с</p>
      <button
        type="button"
        className="mg-star-btn"
        style={{ left: `${pos.x}%`, top: `${pos.y}%` }}
        onClick={() => {
          gameAudio.playTap()
          setHits((h) => h + 1)
          setPos({ x: 12 + Math.random() * 70, y: 12 + Math.random() * 60 })
        }}
      >
        ★
      </button>
    </div>
  )
}

function CandleLightInner({ win }: { win: () => void }) {
  const [lit, setLit] = useState(0)
  const [fail, setFail] = useState(false)
  if (fail) return <FailBar onRetry={() => { setLit(0); setFail(false) }} />
  return (
    <div className="mg-candles">
      <div className="mg-toy-row">
        {Array.from({ length: 5 }, (_, i) => (
          <button
            key={i}
            type="button"
            className={`mg-candle${i < lit ? ' on' : ''}`}
            onClick={() => {
              if (i === lit) {
                gameAudio.playTap()
                const n = lit + 1
                setLit(n)
                if (n >= 5) win()
              } else {
                gameAudio.playMiss()
                setFail(true)
              }
            }}
          >
            {i < lit ? '🕯️' : '🧯'}
          </button>
        ))}
      </div>
      <p className="mg-hint muted">Слева направо · {lit}/5</p>
    </div>
  )
}

function UnwrapInner({ win }: { win: () => void }) {
  const layers = ['#c23b4a', '#2f8f5b', '#3d6fb8', '#c9922e']
  const [step, setStep] = useState(0)
  return (
    <div className="mg-unwrap">
      <button
        type="button"
        className="mg-unwrap-box"
        style={{ background: layers[Math.min(step, layers.length - 1)] }}
        onClick={() => {
          gameAudio.playTap()
          const n = step + 1
          setStep(n)
          if (n >= layers.length) win()
        }}
      >
        {step >= layers.length ? '🎁' : 'Снять слой'}
      </button>
      <p className="mg-hint muted">Слой {Math.min(step + 1, 4)}/4</p>
    </div>
  )
}

function ChimneyInner({ win }: { win: () => void }) {
  const [open, setOpen] = useState(false)
  const [score, setScore] = useState(0)
  const [fail, setFail] = useState(false)
  const [round, setRound] = useState(0)
  useEffect(() => {
    setScore(0)
    setFail(false)
    let on = false
    const iv = window.setInterval(() => {
      on = !on
      setOpen(on)
    }, 900)
    return () => window.clearInterval(iv)
  }, [round])
  if (fail) return <FailBar text="Люк закрыт!" onRetry={() => setRound((r) => r + 1)} />
  return (
    <div className="mg-chimney">
      <div className={`mg-chimney-door${open ? ' open' : ''}`}>{open ? 'OPEN' : 'CLOSED'}</div>
      <button
        type="button"
        className="btn btn-primary"
        style={{ width: '100%' }}
        onClick={() => {
          if (!open) {
            gameAudio.playMiss()
            setFail(true)
            return
          }
          gameAudio.playTap()
          const n = score + 1
          setScore(n)
          if (n >= 3) win()
        }}
      >
        Бросить · {score}/3
      </button>
    </div>
  )
}

function FreezePopInner({ win }: { win: () => void }) {
  const [round, setRound] = useState(0)
  const cells = useMemo(
    () =>
      Array.from({ length: 12 }, (_, i) => ({
        id: i,
        bad: Math.random() < 0.25,
        gone: false,
      })),
    [round],
  )
  const [gone, setGone] = useState<number[]>([])
  const [fail, setFail] = useState(false)
  const blueLeft = cells.filter((c) => !c.bad && !gone.includes(c.id)).length
  useEffect(() => {
    if (blueLeft === 0) win()
  }, [blueLeft, win])
  if (fail) return <FailBar onRetry={() => { setRound((r) => r + 1); setGone([]); setFail(false) }} />
  return (
    <div className="mg-freeze">
      <div className="mg-odd-grid mg-odd-grid-12">
        {cells.map((c) =>
          gone.includes(c.id) ? (
            <span key={c.id} className="mg-odd-cell" />
          ) : (
            <button
              key={c.id}
              type="button"
              className="mg-odd-cell"
              onClick={() => {
                if (c.bad) {
                  gameAudio.playMiss()
                  setFail(true)
                } else {
                  gameAudio.playTap()
                  setGone((g) => [...g, c.id])
                }
              }}
            >
              {c.bad ? '●' : '❄'}
            </button>
          ),
        )}
      </div>
      <p className="mg-hint muted">Лопай ❄ · не трогай ●</p>
    </div>
  )
}

function ScarfWeaveInner({ win }: { win: () => void }) {
  const colors = ['#c23b4a', '#ffc857', '#2f8f5b', '#3d6fb8']
  const [round, setRound] = useState(0)
  const pattern = useMemo(
    () => Array.from({ length: 5 }, () => colors[Math.floor(Math.random() * colors.length)]),
    [round],
  )
  const [built, setBuilt] = useState<string[]>([])
  const [fail, setFail] = useState(false)
  if (fail) return <FailBar onRetry={() => { setRound((r) => r + 1); setBuilt([]); setFail(false) }} />
  return (
    <div className="mg-scarf">
      <div className="mg-scarf-pattern">
        {pattern.map((c, i) => (
          <span key={i} className="mg-scarf-stripe" style={{ background: c }} />
        ))}
      </div>
      <div className="mg-scarf-pattern">
        {built.map((c, i) => (
          <span key={i} className="mg-scarf-stripe" style={{ background: c }} />
        ))}
      </div>
      <div className="mg-toy-row">
        {colors.map((c) => (
          <button
            key={c}
            type="button"
            className="mg-toy"
            onClick={() => {
              const need = pattern[built.length]
              if (c === need) {
                gameAudio.playTap()
                const next = [...built, c]
                setBuilt(next)
                if (next.length >= pattern.length) win()
              } else {
                gameAudio.playMiss()
                setFail(true)
              }
            }}
          >
            <span className="mg-paper-swatch" style={{ background: c }} />
          </button>
        ))}
      </div>
    </div>
  )
}

function PresentPeekInner({ win }: { win: () => void }) {
  const n = 4
  const [round, setRound] = useState(0)
  const prize = useMemo(() => Math.floor(Math.random() * n), [round])
  const [phase, setPhase] = useState<'show' | 'pick' | 'fail'>('show')
  const [order, setOrder] = useState(() => Array.from({ length: n }, (_, i) => i))
  useEffect(() => {
    setPhase('show')
    setOrder(Array.from({ length: n }, (_, i) => i))
    const t = window.setTimeout(() => {
      setOrder((o) => [...o].sort(() => Math.random() - 0.5))
      setPhase('pick')
    }, 1200)
    return () => window.clearTimeout(t)
  }, [round, prize])
  if (phase === 'fail') return <FailBar onRetry={() => { setRound((r) => r + 1); setPhase('show') }} />
  return (
    <div className="mg-peek">
      <p className="mg-hint muted">{phase === 'show' ? 'Запомни коробку…' : 'Где подарок?'}</p>
      <div className="mg-toy-row">
        {order.map((id) => (
          <button
            key={id}
            type="button"
            className="mg-toy"
            disabled={phase !== 'pick'}
            onClick={() => {
              if (id === prize) {
                gameAudio.playHit()
                win()
              } else {
                gameAudio.playMiss()
                setPhase('fail')
              }
            }}
          >
            {phase === 'show' && id === prize ? '🎁' : '📦'}
          </button>
        ))}
      </div>
    </div>
  )
}

function OrnamentHangInner({ win }: { win: () => void }) {
  const [hits, setHits] = useState(0)
  const [x, setX] = useState(0)
  const [failFlash, setFailFlash] = useState(false)
  const [round, setRound] = useState(0)
  const xRef = useRef(0)
  useEffect(() => {
    setHits(0)
    let t = 0
    const iv = window.setInterval(() => {
      t += 0.08
      const v = Math.sin(t) * 40
      xRef.current = v
      setX(v)
    }, 30)
    return () => window.clearInterval(iv)
  }, [round])
  return (
    <div className="mg-hang">
      <div className="mg-hang-stage">
        <div className="mg-hang-hook" style={{ transform: `translateX(${x}px)` }}>
          🪝
        </div>
        <div className="mg-hang-center" />
      </div>
      <p className="mg-hint muted">Попади в центр · {hits}/4{failFlash ? ' · мимо' : ''}</p>
      <button
        type="button"
        className="btn btn-primary"
        style={{ width: '100%' }}
        onClick={() => {
          if (Math.abs(xRef.current) <= 10) {
            gameAudio.playTap()
            const n = hits + 1
            setHits(n)
            setFailFlash(false)
            if (n >= 4) win()
          } else {
            gameAudio.playMiss()
            setFailFlash(true)
            setHits(0)
            setRound((r) => r + 1)
          }
        }}
      >
        Повесить
      </button>
    </div>
  )
}

function IceSkateInner({ win }: { win: () => void }) {
  // reuse sled but win on timer without crash — already have sled; simple lane dodge 10s
  return <SledDodgeInner win={win} />
}

function WishSpinInner({ win }: { win: () => void }) {
  const colors = ['#c23b4a', '#ffc857', '#2f8f5b', '#3d6fb8']
  const [round, setRound] = useState(0)
  const target = useMemo(() => Math.floor(Math.random() * 4), [round])
  const [ang, setAng] = useState(0)
  const [fail, setFail] = useState(false)
  const angRef = useRef(0)
  const raf = useRef(0)
  useEffect(() => {
    setFail(false)
    let a = 0
    const tick = () => {
      a = (a + 3.2) % 360
      angRef.current = a
      setAng(a)
      raf.current = requestAnimationFrame(tick)
    }
    raf.current = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(raf.current)
  }, [round])
  if (fail) return <FailBar onRetry={() => setRound((r) => r + 1)} />
  return (
    <div className="mg-wish">
      <p className="mg-hint muted" style={{ display: 'flex', gap: 8, justifyContent: 'center', alignItems: 'center' }}>
        Цель <span className="mg-paper-swatch" style={{ background: colors[target] }} />
      </p>
      <div
        className="mg-wish-wheel"
        style={{
          background: `conic-gradient(${colors[0]} 0 90deg, ${colors[1]} 90deg 180deg, ${colors[2]} 180deg 270deg, ${colors[3]} 270deg 360deg)`,
          transform: `rotate(${ang}deg)`,
        }}
      />
      <button
        type="button"
        className="btn btn-primary"
        style={{ width: '100%' }}
        onClick={() => {
          cancelAnimationFrame(raf.current)
          const sector = Math.floor(((360 - (angRef.current % 360)) % 360) / 90)
          if (sector === target) {
            gameAudio.playHit()
            win()
          } else {
            gameAudio.playMiss()
            setFail(true)
          }
        }}
      >
        Стоп!
      </button>
    </div>
  )
}

function SimpleFrame({
  id,
  onSuccess,
  children,
}: {
  id: MinigameId
  onSuccess: () => void
  children: (win: () => void) => ReactNode
}) {
  return (
    <MinigameFrame rules={MINIGAME_META[id].rules} onSuccess={onSuccess}>
      {children}
    </MinigameFrame>
  )
}

export function MinigamePlayer({ id, today, onSuccess }: Props) {
  const stableSuccess = useCallback(() => onSuccess(), [onSuccess])
  switch (id) {
    case 'decorate-tree':
      return <DecorateTreeGame today={today} onSuccess={stableSuccess} />
    case 'simon':
      return <SimonGame today={today} onSuccess={stableSuccess} />
    case 'shell':
      return <ShellGame today={today} onSuccess={stableSuccess} />
    case 'trace':
      return <TraceGame onSuccess={stableSuccess} />
    case 'word':
      return <WordGame onSuccess={stableSuccess} />
    case 'snow-shoot':
      return <SnowShootGame today={today} onSuccess={stableSuccess} />
    case 'rhythm':
      return <RhythmGame today={today} onSuccess={stableSuccess} />
    case 'ice-path':
      return <IcePathGame onSuccess={stableSuccess} />
    case 'match-pairs':
      return <MatchPairsGame onSuccess={stableSuccess} />
    case 'stocking-sort':
      return <StockingSortGame onSuccess={stableSuccess} />
    case 'find-odd':
      return <FindOddGame onSuccess={stableSuccess} />
    case 'wrap-gift':
      return <WrapGiftGame onSuccess={stableSuccess} />
    case 'bell-count':
      return <BellCountGame onSuccess={stableSuccess} />
    case 'sled-dodge':
      return <SledDodgeGame onSuccess={stableSuccess} />
    case 'snowman-build':
      return <SnowmanBuildGame onSuccess={stableSuccess} />
    case 'lights-tap':
      return <LightsTapGame onSuccess={stableSuccess} />
    case 'gift-stack':
      return <GiftStackGame onSuccess={stableSuccess} />
    case 'wreath-turn':
      return <WreathTurnGame onSuccess={stableSuccess} />
    case 'star-catch':
      return <SimpleFrame id={id} onSuccess={stableSuccess}>{(win) => <StarCatchInner win={win} />}</SimpleFrame>
    case 'candle-light':
      return <SimpleFrame id={id} onSuccess={stableSuccess}>{(win) => <CandleLightInner win={win} />}</SimpleFrame>
    case 'unwrap':
      return <SimpleFrame id={id} onSuccess={stableSuccess}>{(win) => <UnwrapInner win={win} />}</SimpleFrame>
    case 'chimney':
      return <SimpleFrame id={id} onSuccess={stableSuccess}>{(win) => <ChimneyInner win={win} />}</SimpleFrame>
    case 'freeze-pop':
      return <SimpleFrame id={id} onSuccess={stableSuccess}>{(win) => <FreezePopInner win={win} />}</SimpleFrame>
    case 'scarf-weave':
      return <SimpleFrame id={id} onSuccess={stableSuccess}>{(win) => <ScarfWeaveInner win={win} />}</SimpleFrame>
    case 'present-peek':
      return <SimpleFrame id={id} onSuccess={stableSuccess}>{(win) => <PresentPeekInner win={win} />}</SimpleFrame>
    case 'ornament-hang':
      return <SimpleFrame id={id} onSuccess={stableSuccess}>{(win) => <OrnamentHangInner win={win} />}</SimpleFrame>
    case 'ice-skate':
      return <SimpleFrame id={id} onSuccess={stableSuccess}>{(win) => <IceSkateInner win={win} />}</SimpleFrame>
    case 'wish-spin':
      return <SimpleFrame id={id} onSuccess={stableSuccess}>{(win) => <WishSpinInner win={win} />}</SimpleFrame>
    default:
      return null
  }
}
