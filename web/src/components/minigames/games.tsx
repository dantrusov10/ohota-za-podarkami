import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { motion } from 'framer-motion'
import { isFestiveShortDay, type MinigameId } from '../../game/minigames'
import { gameAudio } from '../../lib/audio'

type Props = {
  id: MinigameId
  today: string
  onSuccess: () => void
}

function FailBar({ onRetry }: { onRetry: () => void }) {
  return (
    <div className="mg-fail">
      <p>Почти! Ещё раз</p>
      <button type="button" className="btn btn-primary" onClick={onRetry}>
        Снова
      </button>
    </div>
  )
}

/** 1. Decorate tree */
export function DecorateTreeGame({ today, onSuccess }: Omit<Props, 'id'>) {
  const short = isFestiveShortDay(today)
  const slots = short
    ? (['star', 'ball-r', 'ball-g', 'bow'] as const)
    : (['star', 'ball-r', 'ball-g', 'ball-b', 'bow'] as const)
  const extra = 'coal' as const
  const toys = useMemo(() => {
    const all = [...slots, extra]
    return all.sort(() => Math.random() - 0.5)
  }, [slots])

  const [placed, setPlaced] = useState<Partial<Record<(typeof slots)[number], boolean>>>({})
  const [extraGone, setExtraGone] = useState(false)
  const [selected, setSelected] = useState<string | null>(null)
  const [fail, setFail] = useState(false)

  useEffect(() => {
    if (slots.every((s) => placed[s]) && extraGone) onSuccess()
  }, [placed, extraGone, slots, onSuccess])

  if (fail) {
    return (
      <FailBar
        onRetry={() => {
          setPlaced({})
          setExtraGone(false)
          setSelected(null)
          setFail(false)
        }}
      />
    )
  }

  const label: Record<string, string> = {
    star: '★',
    'ball-r': '●',
    'ball-g': '●',
    'ball-b': '●',
    bow: '🎀',
    coal: '✖',
  }

  return (
    <div className="mg-tree">
      <div className="mg-tree-silhouette">
        {slots.map((s) => (
          <button
            key={s}
            type="button"
            className={`mg-slot mg-slot-${s}${placed[s] ? ' filled' : ''}`}
            onClick={() => {
              if (!selected) return
              if (selected === s) {
                gameAudio.playTap()
                setPlaced((p) => ({ ...p, [s]: true }))
                setSelected(null)
              } else if (selected === 'coal') {
                setFail(true)
              } else {
                gameAudio.playMiss()
                setFail(true)
              }
            }}
          >
            {placed[s] ? label[s] : '○'}
          </button>
        ))}
      </div>
      <div className="mg-toy-row">
        {toys.map((t) => {
          const used = t === 'coal' ? extraGone : Boolean(placed[t as (typeof slots)[number]])
          if (used) return null
          return (
            <button
              key={t}
              type="button"
              className={`mg-toy${selected === t ? ' selected' : ''}${t === 'coal' ? ' junk' : ''}`}
              onClick={() => {
                gameAudio.playTap()
                if (t === 'coal' && selected === 'coal') {
                  setExtraGone(true)
                  setSelected(null)
                  return
                }
                setSelected(t)
              }}
            >
              {label[t]}
            </button>
          )
        })}
      </div>
      <p className="mg-hint muted">
        Выбери игрушку → слот. Лишнюю ({label.coal}) тапни дважды, чтобы убрать.
      </p>
    </div>
  )
}

/** 2. Simon garland */
export function SimonGame({ today, onSuccess }: Omit<Props, 'id'>) {
  const short = isFestiveShortDay(today)
  const len = short ? 3 : today.charCodeAt(8) % 3 === 0 ? 5 : 4
  const colors = ['#ff5d6c', '#ffc857', '#7dffb3', '#9ec9ff']
  const [round, setRound] = useState(0)
  const seq = useMemo(
    () => Array.from({ length: len }, () => Math.floor(Math.random() * 4)),
    [len, round],
  )
  const [phase, setPhase] = useState<'show' | 'input' | 'fail'>('show')
  const [lit, setLit] = useState<number | null>(null)
  const [step, setStep] = useState(0)
  const speedRef = useRef(380)

  useEffect(() => {
    let cancelled = false
    speedRef.current = 380
    async function play() {
      setPhase('show')
      setStep(0)
      for (let i = 0; i < seq.length; i++) {
        if (cancelled) return
        await new Promise((r) => setTimeout(r, 220))
        setLit(seq[i])
        gameAudio.playTap()
        await new Promise((r) => setTimeout(r, speedRef.current))
        setLit(null)
        speedRef.current = Math.max(220, speedRef.current * 0.92)
      }
      if (!cancelled) setPhase('input')
    }
    void play()
    return () => {
      cancelled = true
    }
  }, [seq])

  if (phase === 'fail') {
    return (
      <FailBar
        onRetry={() => {
          setRound((r) => r + 1)
          setPhase('show')
          setStep(0)
          setLit(null)
        }}
      />
    )
  }

  return (
    <div className="mg-simon">
      <div className="mg-simon-row">
        {colors.map((c, i) => (
          <button
            key={c}
            type="button"
            className={`mg-bulb${lit === i ? ' lit' : ''}`}
            style={{ background: c, color: c }}
            disabled={phase !== 'input'}
            onClick={() => {
              if (phase !== 'input') return
              gameAudio.playTap()
              if (seq[step] !== i) {
                gameAudio.playMiss()
                setPhase('fail')
                return
              }
              const next = step + 1
              setStep(next)
              setLit(i)
              setTimeout(() => setLit(null), 160)
              if (next >= seq.length) {
                gameAudio.playHit()
                onSuccess()
              }
            }}
          />
        ))}
      </div>
      <p className="mg-hint muted">{phase === 'show' ? 'Смотри…' : 'Повтори'}</p>
    </div>
  )
}

/** 3. Shell game */
export function ShellGame({ today, onSuccess }: Omit<Props, 'id'>) {
  const short = isFestiveShortDay(today)
  const n = short ? 3 : 4
  const [round, setRound] = useState(0)
  const prizeAt = useMemo(() => Math.floor(Math.random() * n), [n, round])
  const [order, setOrder] = useState(() => Array.from({ length: n }, (_, i) => i))
  const [phase, setPhase] = useState<'shuffle' | 'pick' | 'fail'>('shuffle')
  const [lift, setLift] = useState<number | null>(null)

  useEffect(() => {
    let cancelled = false
    async function shuffle() {
      setPhase('shuffle')
      setLift(null)
      let cur = Array.from({ length: n }, (_, i) => i)
      const swaps = short ? 4 : 6
      for (let s = 0; s < swaps; s++) {
        if (cancelled) return
        const a = Math.floor(Math.random() * n)
        let b = Math.floor(Math.random() * n)
        while (b === a) b = Math.floor(Math.random() * n)
        ;[cur[a], cur[b]] = [cur[b], cur[a]]
        setOrder([...cur])
        gameAudio.playTap()
        await new Promise((r) => setTimeout(r, 420))
      }
      if (!cancelled) setPhase('pick')
    }
    void shuffle()
    return () => {
      cancelled = true
    }
  }, [n, short, round, prizeAt])

  if (phase === 'fail') {
    return (
      <FailBar
        onRetry={() => {
          setRound((r) => r + 1)
          setPhase('shuffle')
        }}
      />
    )
  }

  return (
    <div className="mg-shell">
      <div className="mg-shell-row">
        {order.map((id, slot) => (
          <button
            key={slot}
            type="button"
            className={`mg-cup${lift === slot ? ' lift' : ''}`}
            disabled={phase !== 'pick'}
            onClick={() => {
              if (phase !== 'pick') return
              setLift(slot)
              if (id === prizeAt) {
                gameAudio.playHit()
                setTimeout(onSuccess, 400)
              } else {
                gameAudio.playMiss()
                setTimeout(() => setPhase('fail'), 500)
              }
            }}
          >
            <span className="mg-cup-cap">🎩</span>
            {lift === slot && id === prizeAt && <span className="mg-cup-gift">🎁</span>}
          </button>
        ))}
      </div>
      <p className="mg-hint muted">{phase === 'shuffle' ? 'Следи…' : 'Где подарок?'}</p>
    </div>
  )
}

/** 4. Trace snowflake */
export function TraceGame({ onSuccess }: Omit<Props, 'id' | 'today'>) {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const [progress, setProgress] = useState(0)
  const [fail, setFail] = useState(false)
  const drawing = useRef(false)
  const covered = useRef(new Set<number>())

  const checkpoints = 24

  useEffect(() => {
    const c = canvasRef.current
    if (!c) return
    const ctx = c.getContext('2d')
    if (!ctx) return
    const w = (c.width = c.offsetWidth * 2)
    const h = (c.height = c.offsetHeight * 2)
    ctx.clearRect(0, 0, w, h)
    ctx.strokeStyle = 'rgba(255,246,236,0.35)'
    ctx.lineWidth = 3
    ctx.beginPath()
    const cx = w / 2
    const cy = h / 2
    const r = Math.min(w, h) * 0.32
    for (let i = 0; i < 6; i++) {
      const a = (Math.PI / 3) * i - Math.PI / 2
      ctx.moveTo(cx, cy)
      ctx.lineTo(cx + Math.cos(a) * r, cy + Math.sin(a) * r)
    }
    ctx.stroke()
  }, [fail])

  const hitTest = (x: number, y: number) => {
    const c = canvasRef.current
    if (!c) return
    const rect = c.getBoundingClientRect()
    const px = ((x - rect.left) / rect.width) * c.width
    const py = ((y - rect.top) / rect.height) * c.height
    const cx = c.width / 2
    const cy = c.height / 2
    const r = Math.min(c.width, c.height) * 0.32
    for (let i = 0; i < checkpoints; i++) {
      const arm = Math.floor(i / 4)
      const t = (i % 4) / 3
      const a = (Math.PI / 3) * arm - Math.PI / 2
      const tx = cx + Math.cos(a) * r * t
      const ty = cy + Math.sin(a) * r * t
      const d = Math.hypot(px - tx, py - ty)
      if (d < 28) covered.current.add(i)
    }
    const ctx = c.getContext('2d')
    if (ctx) {
      ctx.fillStyle = 'rgba(255,200,87,0.85)'
      ctx.beginPath()
      ctx.arc(px, py, 6, 0, Math.PI * 2)
      ctx.fill()
    }
    const p = covered.current.size / checkpoints
    setProgress(p)
    if (p >= 0.92) {
      gameAudio.playHit()
      onSuccess()
    }
  }

  if (fail) {
    return (
      <FailBar
        onRetry={() => {
          covered.current.clear()
          setProgress(0)
          setFail(false)
        }}
      />
    )
  }

  return (
    <div className="mg-trace">
      <canvas
        ref={canvasRef}
        className="mg-trace-canvas"
        onPointerDown={(e) => {
          drawing.current = true
          ;(e.target as HTMLCanvasElement).setPointerCapture(e.pointerId)
          hitTest(e.clientX, e.clientY)
        }}
        onPointerMove={(e) => {
          if (!drawing.current) return
          hitTest(e.clientX, e.clientY)
        }}
        onPointerUp={() => {
          drawing.current = false
          if (progress < 0.92 && progress > 0.15) {
            /* allow continue */
          }
        }}
      />
      <div className="mg-progress">
        <div style={{ width: `${Math.min(100, progress * 100)}%` }} />
      </div>
      <p className="mg-hint muted">Обведи снежинку (~92%)</p>
    </div>
  )
}

/** 5. Word assemble */
const WORDS = ['ЛЮБЛЮ', 'ЧУДО', 'ЗИМА', 'ТЕПЛО', 'УЮТНО', 'СВЕТ']

export function WordGame({ onSuccess }: Omit<Props, 'id' | 'today'>) {
  const word = useMemo(() => WORDS[Math.floor(Math.random() * WORDS.length)], [])
  const letters = useMemo(() => {
    const extras = 'АБВГДЕЖЗИКЛМНОПРСТУФХЧШЭЮЯ'
    const junk = [
      extras[Math.floor(Math.random() * extras.length)],
      extras[Math.floor(Math.random() * extras.length)],
    ].filter((ch) => !word.includes(ch))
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
      <div className="mg-letter-row">
        {letters.map((ch, i) => (
          <button
            key={`${ch}-${i}`}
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
                if (next === word) {
                  gameAudio.playHit()
                  onSuccess()
                }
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

/** 6. Snow shoot */
export function SnowShootGame({ today, onSuccess }: Omit<Props, 'id'>) {
  const short = isFestiveShortDay(today)
  const need = short ? 2 : 3
  const [gold, setGold] = useState(0)
  const [fail, setFail] = useState(false)
  const [items, setItems] = useState<
    { id: number; x: number; type: 'gold' | 'coal' | 'normal'; y: number }[]
  >([])
  const idRef = useRef(0)

  useEffect(() => {
    const t0 = Date.now()
    const dur = short ? 10000 : 9000
    const spawn = window.setInterval(() => {
      if (Date.now() - t0 > dur) {
        window.clearInterval(spawn)
        return
      }
      const roll = Math.random()
      const type = roll < 0.28 ? 'gold' : roll < 0.4 ? 'coal' : 'normal'
      const id = idRef.current++
      setItems((prev) => [...prev.slice(-10), { id, x: 8 + Math.random() * 84, type, y: -10 }])
    }, 480)
    const end = window.setTimeout(() => {
      setItems([])
      setFail(true)
    }, dur + 400)
    return () => {
      window.clearInterval(spawn)
      window.clearTimeout(end)
    }
  }, [short, fail])

  useEffect(() => {
    if (gold >= need) onSuccess()
  }, [gold, need, onSuccess])

  if (fail && gold < need) {
    return (
      <FailBar
        onRetry={() => {
          setGold(0)
          setItems([])
          setFail(false)
        }}
      />
    )
  }

  return (
    <div className="mg-shoot">
      <p className="mg-hint">
        Золотых: {gold}/{need}
      </p>
      <div className="mg-shoot-field">
        {items.map((it) => (
          <motion.button
            key={it.id}
            type="button"
            className={`mg-flake-btn ${it.type}`}
            style={{ left: `${it.x}%` }}
            initial={{ top: '-10%', opacity: 1 }}
            animate={{ top: '110%', opacity: 0.9 }}
            transition={{ duration: 2.4, ease: 'linear' }}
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

/** 7. Rhythm */
export function RhythmGame({ today, onSuccess }: Omit<Props, 'id'>) {
  const short = isFestiveShortDay(today)
  const pattern = useMemo(
    () => (short ? [0, 320, 640] : [0, 280, 700, 980]),
    [short],
  )
  const [round, setRound] = useState(0)
  const [phase, setPhase] = useState<'show' | 'input' | 'fail'>('show')
  const taps = useRef<number[]>([])
  const start = useRef(0)

  useEffect(() => {
    let cancelled = false
    async function demo() {
      setPhase('show')
      const t0 = performance.now()
      for (const at of pattern) {
        if (cancelled) return
        const wait = at - (performance.now() - t0)
        if (wait > 0) await new Promise((r) => setTimeout(r, wait))
        gameAudio.playTap()
      }
      if (!cancelled) {
        taps.current = []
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
        className="mg-rhythm-pad btn btn-primary"
        disabled={phase !== 'input'}
        onClick={() => {
          if (phase !== 'input') return
          const now = performance.now()
          if (taps.current.length === 0) start.current = now
          const rel = now - start.current
          taps.current.push(rel)
          gameAudio.playTap()
          if (taps.current.length >= pattern.length) {
            const tol = 120
            const ok = pattern.every((p, i) => Math.abs((taps.current[i] ?? 0) - p) <= tol)
            if (ok) {
              gameAudio.playHit()
              onSuccess()
            } else {
              gameAudio.playMiss()
              setPhase('fail')
            }
          }
        }}
      >
        {phase === 'show' ? 'Слушай…' : 'Тап'}
      </button>
      <p className="mg-hint muted">Повтори ритм</p>
    </div>
  )
}

/** 8. Ice path */
export function IcePathGame({ onSuccess }: Omit<Props, 'id' | 'today'>) {
  const cols = 4
  const rows = 3
  const start = 0
  const goal = cols * rows - 1
  const [pos, setPos] = useState(start)
  const [cracks, setCracks] = useState<number[]>([])
  const [fail, setFail] = useState(false)

  useEffect(() => {
    const tick = window.setInterval(() => {
      const pool = Array.from({ length: cols * rows }, (_, i) => i).filter(
        (i) => i !== start && i !== goal && i !== pos,
      )
      const pick = () => pool[Math.floor(Math.random() * pool.length)]
      setCracks([pick(), pick()].filter(Boolean) as number[])
    }, 1200)
    return () => window.clearInterval(tick)
  }, [pos])

  const tryMove = (to: number) => {
    const pr = Math.floor(pos / cols)
    const pc = pos % cols
    const tr = Math.floor(to / cols)
    const tc = to % cols
    if (Math.abs(pr - tr) + Math.abs(pc - tc) !== 1) return
    if (cracks.includes(to)) {
      gameAudio.playMiss()
      setFail(true)
      return
    }
    gameAudio.playTap()
    setPos(to)
    if (to === goal) {
      gameAudio.playHit()
      onSuccess()
    }
  }

  if (fail) {
    return (
      <FailBar
        onRetry={() => {
          setPos(start)
          setFail(false)
        }}
      />
    )
  }

  return (
    <div className="mg-ice">
      <div className="mg-ice-grid" style={{ gridTemplateColumns: `repeat(${cols}, 1fr)` }}>
        {Array.from({ length: cols * rows }, (_, i) => (
          <button
            key={i}
            type="button"
            className={`mg-ice-cell${i === pos ? ' you' : ''}${i === goal ? ' goal' : ''}${
              cracks.includes(i) ? ' crack' : ''
            }`}
            onClick={() => tryMove(i)}
          >
            {i === pos ? '❄' : i === goal ? '🎁' : cracks.includes(i) ? '✕' : ''}
          </button>
        ))}
      </div>
      <p className="mg-hint muted">Ходи на соседнюю клетку. Трещины мигают — не наступай.</p>
    </div>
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
    default:
      return null
  }
}
