import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { motion } from 'framer-motion'
import { isFestiveShortDay, type MinigameId } from '../../game/minigames'
import { gameAudio } from '../../lib/audio'
import treeArt from '../../assets/scene/mg-tree-base.jpg'
import { OrnamentIcon } from './Ornament'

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

function useSuccess(onSuccess: () => void) {
  const done = useRef(false)
  return useCallback(() => {
    if (done.current) return
    done.current = true
    gameAudio.playHit()
    onSuccess()
  }, [onSuccess])
}

type OrnamentKind = 'star' | 'ball-r' | 'ball-g' | 'ball-b' | 'bow'

/** 1. Decorate tree — painted tree + shaped ghost slots matching ornaments */
export function DecorateTreeGame({ today, onSuccess }: Omit<Props, 'id'>) {
  const win = useSuccess(onSuccess)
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

  useEffect(() => {
    if (slots.every((s) => placed[s.id]) && junkGone) win()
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
        {slots.map((s) => (
          <button
            key={s.id}
            type="button"
            className={`mg-slot mg-slot-${s.id}${placed[s.id] ? ' filled' : ''}${
              selected === s.id ? ' target' : ''
            }`}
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
            <OrnamentIcon kind={s.id} size={placed[s.id] ? 30 : 26} ghost={!placed[s.id]} />
            <span className="mg-slot-label">{s.hint}</span>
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
              <OrnamentIcon kind={t} size={32} />
              <span className="mg-toy-cap">
                {t === 'junk'
                  ? 'Лишнее'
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
          🗑 Сюда — лишнее
        </button>
      </div>
      <p className="mg-hint muted">
        Выбери игрушку снизу → нажми на такой же контур на ёлке.
      </p>
    </div>
  )
}

/** 2. Simon */
export function SimonGame({ today, onSuccess }: Omit<Props, 'id'>) {
  const win = useSuccess(onSuccess)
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
  const [step, setStep] = useState(0)

  useEffect(() => {
    let cancelled = false
    let delay = 420
    async function play() {
      setPhase('show')
      setStep(0)
      await new Promise((r) => setTimeout(r, 500))
      for (let i = 0; i < seq.length; i++) {
        if (cancelled) return
        setLit(seq[i])
        gameAudio.playTap()
        await new Promise((r) => setTimeout(r, delay))
        setLit(null)
        await new Promise((r) => setTimeout(r, 140))
        delay = Math.max(240, delay * 0.9)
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
        }}
      />
    )
  }

  return (
    <div className="mg-simon">
      <div className="mg-simon-row">
        {colors.map((col, i) => (
          <button
            key={col.c}
            type="button"
            className={`mg-bulb${lit === i ? ' lit' : ''}`}
            style={{ background: col.c, color: col.c, boxShadow: lit === i ? `0 0 22px ${col.c}` : undefined }}
            aria-label={col.name}
            disabled={phase !== 'input'}
            onClick={() => {
              if (phase !== 'input') return
              gameAudio.playTap()
              setLit(i)
              window.setTimeout(() => setLit(null), 150)
              if (seq[step] !== i) {
                gameAudio.playMiss()
                setPhase('fail')
                return
              }
              const next = step + 1
              setStep(next)
              if (next >= seq.length) win()
            }}
          >
            <span className="mg-bulb-name">{col.name}</span>
          </button>
        ))}
      </div>
      <p className="mg-hint muted">
        {phase === 'show' ? `Смотри на цвета (${len})…` : `Повтори цвет · ${step + 1}/${len}`}
      </p>
    </div>
  )
}

/** 3. Shell */
export function ShellGame({ today, onSuccess }: Omit<Props, 'id'>) {
  const win = useSuccess(onSuccess)
  const short = isFestiveShortDay(today)
  const n = short ? 3 : 4
  const [round, setRound] = useState(0)
  const prizeAt = useMemo(() => Math.floor(Math.random() * n), [n, round])
  const [order, setOrder] = useState(() => Array.from({ length: n }, (_, i) => i))
  const [phase, setPhase] = useState<'preview' | 'shuffle' | 'pick' | 'fail'>('preview')
  const [lift, setLift] = useState<number | null>(null)

  useEffect(() => {
    let cancelled = false
    async function run() {
      setPhase('preview')
      setLift(null)
      setOrder(Array.from({ length: n }, (_, i) => i))
      // show prize briefly
      const startSlot = prizeAt
      setLift(startSlot)
      await new Promise((r) => setTimeout(r, 900))
      if (cancelled) return
      setLift(null)
      setPhase('shuffle')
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
        await new Promise((r) => setTimeout(r, 480))
      }
      if (!cancelled) setPhase('pick')
    }
    void run()
    return () => {
      cancelled = true
    }
  }, [n, short, round, prizeAt])

  if (phase === 'fail') {
    return (
      <FailBar
        text="Не тот колпак"
        onRetry={() => {
          setRound((r) => r + 1)
          setPhase('preview')
        }}
      />
    )
  }

  const cupColors = ['#ff5d6c', '#ffc857', '#7dffb3', '#9ec9ff']

  return (
    <div className="mg-shell">
      <div className="mg-shell-row">
        {order.map((id, slot) => (
          <button
            key={slot}
            type="button"
            className={`mg-cup${lift === slot ? ' lift' : ''}`}
            style={{ ['--cup' as string]: cupColors[id % cupColors.length] }}
            disabled={phase !== 'pick'}
            onClick={() => {
              if (phase !== 'pick') return
              setLift(slot)
              if (id === prizeAt) {
                window.setTimeout(() => win(), 350)
              } else {
                gameAudio.playMiss()
                window.setTimeout(() => setPhase('fail'), 450)
              }
            }}
          >
            <span className="mg-cup-cap" />
            <span className="mg-cup-num">{slot + 1}</span>
            {(lift === slot || phase === 'preview') && id === prizeAt && (
              <span className="mg-cup-gift">🎁</span>
            )}
          </button>
        ))}
      </div>
      <p className="mg-hint muted">
        {phase === 'preview'
          ? 'Запомни цвет колпака с подарком…'
          : phase === 'shuffle'
            ? 'Следи, куда уехал подарок…'
            : 'Нажми на нужный колпак'}
      </p>
    </div>
  )
}

/** 4. Trace */
export function TraceGame({ onSuccess }: Omit<Props, 'id' | 'today'>) {
  const win = useSuccess(onSuccess)
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const [progress, setProgress] = useState(0)
  const [round, setRound] = useState(0)
  const drawing = useRef(false)
  const covered = useRef(new Set<number>())
  const checkpoints = 30

  const drawGuide = useCallback(() => {
    const c = canvasRef.current
    if (!c) return
    const ctx = c.getContext('2d')
    if (!ctx) return
    const w = (c.width = Math.floor(c.clientWidth * 2))
    const h = (c.height = Math.floor(c.clientHeight * 2))
    ctx.clearRect(0, 0, w, h)
    ctx.strokeStyle = 'rgba(255,246,236,0.4)'
    ctx.lineWidth = 4
    ctx.lineCap = 'round'
    const cx = w / 2
    const cy = h / 2
    const r = Math.min(w, h) * 0.34
    ctx.beginPath()
    for (let i = 0; i < 6; i++) {
      const a = (Math.PI / 3) * i - Math.PI / 2
      ctx.moveTo(cx, cy)
      ctx.lineTo(cx + Math.cos(a) * r, cy + Math.sin(a) * r)
      const mx = cx + Math.cos(a) * r * 0.55
      const my = cy + Math.sin(a) * r * 0.55
      const perp = a + Math.PI / 2
      ctx.moveTo(mx - Math.cos(perp) * r * 0.18, my - Math.sin(perp) * r * 0.18)
      ctx.lineTo(mx + Math.cos(perp) * r * 0.18, my + Math.sin(perp) * r * 0.18)
    }
    ctx.stroke()
  }, [])

  useEffect(() => {
    covered.current.clear()
    setProgress(0)
    drawGuide()
  }, [round, drawGuide])

  const hitTest = (clientX: number, clientY: number) => {
    const c = canvasRef.current
    if (!c) return
    const rect = c.getBoundingClientRect()
    const px = ((clientX - rect.left) / rect.width) * c.width
    const py = ((clientY - rect.top) / rect.height) * c.height
    const cx = c.width / 2
    const cy = c.height / 2
    const r = Math.min(c.width, c.height) * 0.34
    for (let i = 0; i < checkpoints; i++) {
      const arm = Math.floor(i / 5)
      const t = (i % 5) / 4
      const a = (Math.PI / 3) * arm - Math.PI / 2
      const tx = cx + Math.cos(a) * r * t
      const ty = cy + Math.sin(a) * r * t
      if (Math.hypot(px - tx, py - ty) < 32) covered.current.add(i)
    }
    const ctx = c.getContext('2d')
    if (ctx) {
      ctx.fillStyle = 'rgba(255,200,87,0.9)'
      ctx.beginPath()
      ctx.arc(px, py, 7, 0, Math.PI * 2)
      ctx.fill()
    }
    const p = covered.current.size / checkpoints
    setProgress(p)
    if (p >= 0.92) win()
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
          if (progress > 0.2 && progress < 0.92) {
            /* keep drawing */
          }
        }}
      />
      <div className="mg-progress">
        <div style={{ width: `${Math.min(100, progress * 100)}%` }} />
      </div>
      <p className="mg-hint muted">Обведи контур снежинки — {Math.round(progress * 100)}% / 92%</p>
      {progress > 0 && progress < 0.92 && (
        <button type="button" className="btn btn-ghost" style={{ width: '100%', marginTop: 8 }} onClick={() => setRound((r) => r + 1)}>
          Сбросить линию
        </button>
      )}
    </div>
  )
}

/** 5. Word */
const WORDS = ['ЛЮБЛЮ', 'ЧУДО', 'ЗИМА', 'ТЕПЛО', 'УЮТНО', 'СВЕТ']

export function WordGame({ onSuccess }: Omit<Props, 'id' | 'today'>) {
  const win = useSuccess(onSuccess)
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

/** 6. Snow shoot */
export function SnowShootGame({ today, onSuccess }: Omit<Props, 'id'>) {
  const win = useSuccess(onSuccess)
  const short = isFestiveShortDay(today)
  const need = short ? 2 : 3
  const [round, setRound] = useState(0)
  const [gold, setGold] = useState(0)
  const [fail, setFail] = useState(false)
  const [left, setLeft] = useState(short ? 10 : 9)
  const [items, setItems] = useState<
    { id: number; x: number; type: 'gold' | 'coal' | 'normal' }[]
  >([])
  const idRef = useRef(0)
  const goldRef = useRef(0)

  useEffect(() => {
    goldRef.current = 0
    setGold(0)
    setFail(false)
    setItems([])
    setLeft(short ? 10 : 9)
    idRef.current = 0
    const dur = (short ? 10 : 9) * 1000
    const t0 = Date.now()
    const spawn = window.setInterval(() => {
      const elapsed = Date.now() - t0
      if (elapsed > dur) return
      setLeft(Math.max(0, Math.ceil((dur - elapsed) / 1000)))
      const roll = Math.random()
      const type = roll < 0.3 ? 'gold' : roll < 0.42 ? 'coal' : 'normal'
      const id = idRef.current++
      setItems((prev) => [...prev.filter((p) => p.id > id - 12), { id, x: 10 + Math.random() * 80, type }])
    }, 520)
    const end = window.setTimeout(() => {
      window.clearInterval(spawn)
      setItems([])
      if (goldRef.current < need) setFail(true)
    }, dur + 200)
    return () => {
      window.clearInterval(spawn)
      window.clearTimeout(end)
    }
  }, [round, short, need])

  useEffect(() => {
    goldRef.current = gold
    if (gold >= need) win()
  }, [gold, need, win])

  if (fail) {
    return (
      <FailBar
        text={`Нужно ${need} золотых`}
        onRetry={() => setRound((r) => r + 1)}
      />
    )
  }

  return (
    <div className="mg-shoot">
      <p className="mg-hint">
        ✦ {gold}/{need} · ⏱ {left}с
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
            transition={{ duration: 2.5, ease: 'linear' }}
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
      <p className="mg-hint muted">Лови золотые ✦ · уголь ● не трогай</p>
    </div>
  )
}

/** 7. Rhythm */
export function RhythmGame({ today, onSuccess }: Omit<Props, 'id'>) {
  const win = useSuccess(onSuccess)
  const short = isFestiveShortDay(today)
  const pattern = useMemo(() => (short ? [0, 340, 680] : [0, 300, 720, 1020]), [short])
  const [round, setRound] = useState(0)
  const [phase, setPhase] = useState<'show' | 'input' | 'fail'>('show')
  const [flash, setFlash] = useState(false)
  const taps = useRef<number[]>([])
  const start = useRef(0)

  useEffect(() => {
    let cancelled = false
    async function demo() {
      setPhase('show')
      taps.current = []
      const t0 = performance.now()
      for (const at of pattern) {
        if (cancelled) return
        const wait = at - (performance.now() - t0)
        if (wait > 0) await new Promise((r) => setTimeout(r, wait))
        setFlash(true)
        gameAudio.playTap()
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
          gameAudio.playTap()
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
        {phase === 'show' ? 'Слушай ритм…' : `Тап · ${taps.current.length}/${pattern.length}`}
      </button>
      <div className="mg-beat-row">
        {pattern.map((_, i) => (
          <span key={i} className={`mg-beat${phase === 'input' && i < taps.current.length ? ' on' : ''}`} />
        ))}
      </div>
    </div>
  )
}

/** 8. Ice path */
export function IcePathGame({ onSuccess }: Omit<Props, 'id' | 'today'>) {
  const win = useSuccess(onSuccess)
  const cols = 4
  const rows = 3
  const start = 0
  const goal = cols * rows - 1
  const [round, setRound] = useState(0)
  const [pos, setPos] = useState(start)
  const [cracks, setCracks] = useState<number[]>([])
  const [fail, setFail] = useState(false)

  useEffect(() => {
    setPos(start)
    setFail(false)
    const tick = window.setInterval(() => {
      setPos((cur) => {
        const pool = Array.from({ length: cols * rows }, (_, i) => i).filter(
          (i) => i !== start && i !== goal && i !== cur,
        )
        const a = pool[Math.floor(Math.random() * pool.length)]
        let b = pool[Math.floor(Math.random() * pool.length)]
        while (b === a && pool.length > 1) b = pool[Math.floor(Math.random() * pool.length)]
        setCracks([a, b])
        return cur
      })
    }, 1100)
    return () => window.clearInterval(tick)
  }, [round])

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
    if (cracks.includes(to)) {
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
      <p className="mg-hint muted">Ходи на соседнюю. Не наступай на ✕.</p>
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
