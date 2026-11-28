import { lazy, Suspense, useCallback, useEffect, useMemo, useRef, useState } from 'react'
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

/** 4. Trace */
function TraceInner({ win }: { win: () => void }) {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const [progress, setProgress] = useState(0)
  const [round, setRound] = useState(0)
  const drawing = useRef(false)
  const covered = useRef(new Set<number>())
  const checkpoints = 30
  const done = useRef(false)

  const drawGuide = useCallback(() => {
    const c = canvasRef.current
    if (!c) return
    const ctx = c.getContext('2d')
    if (!ctx) return
    const w = (c.width = Math.floor(c.clientWidth * 2))
    const h = (c.height = Math.floor(c.clientHeight * 2))
    ctx.clearRect(0, 0, w, h)
    // Soft plate
    const grd = ctx.createRadialGradient(w / 2, h / 2, 20, w / 2, h / 2, Math.min(w, h) * 0.48)
    grd.addColorStop(0, 'rgba(255,246,236,0.12)')
    grd.addColorStop(1, 'rgba(255,246,236,0)')
    ctx.fillStyle = grd
    ctx.fillRect(0, 0, w, h)
    ctx.strokeStyle = 'rgba(180,210,255,0.55)'
    ctx.lineWidth = 5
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
    done.current = false
    setProgress(0)
    drawGuide()
  }, [round, drawGuide])

  const hitTest = (clientX: number, clientY: number) => {
    if (done.current) return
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
      ctx.fillStyle = 'rgba(255,200,87,0.95)'
      ctx.beginPath()
      ctx.arc(px, py, 8, 0, Math.PI * 2)
      ctx.fill()
    }
    const p = covered.current.size / checkpoints
    setProgress(p)
    if (p >= 0.92) {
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
        }}
      />
      <div className="mg-progress">
        <div style={{ width: `${Math.min(100, progress * 100)}%` }} />
      </div>
      <p className="mg-hint muted">Контур · {Math.round(progress * 100)}% / 92%</p>
      {progress > 0 && progress < 0.92 && (
        <button
          type="button"
          className="btn btn-ghost"
          style={{ width: '100%', marginTop: 8 }}
          onClick={() => setRound((r) => r + 1)}
        >
          Сбросить линию
        </button>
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

/** 6. Snow shoot */
function SnowShootInner({ today, win }: { today: string; win: () => void }) {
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
  const done = useRef(false)

  useEffect(() => {
    goldRef.current = 0
    done.current = false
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
    if (!done.current && gold >= need) {
      done.current = true
      win()
    }
  }, [gold, need, win])

  if (fail) {
    return <FailBar text={`Нужно ${need} золотых`} onRetry={() => setRound((r) => r + 1)} />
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

/** 8. Ice path */
function IcePathInner({ win }: { win: () => void }) {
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

/** 10. Stocking sort */
function StockingSortInner({ win }: { win: () => void }) {
  const gifts = useMemo(
    () =>
      [
        { id: 'r', color: '#ff5d6c', label: 'Красный' },
        { id: 'g', color: '#7dffb3', label: 'Зелёный' },
        { id: 'b', color: '#9ec9ff', label: 'Синий' },
        { id: 'y', color: '#ffc857', label: 'Золотой' },
      ].sort(() => Math.random() - 0.5),
    [],
  )
  const [left, setLeft] = useState(gifts.map((g) => g.id))
  const [selected, setSelected] = useState<string | null>(null)
  const [errors, setErrors] = useState(0)
  const [fail, setFail] = useState(false)
  const [round, setRound] = useState(0)

  useEffect(() => {
    if (left.length === 0) win()
  }, [left, win])

  if (fail) {
    return (
      <FailBar
        onRetry={() => {
          setRound((r) => r + 1)
          setLeft(gifts.map((g) => g.id).sort(() => Math.random() - 0.5))
          setSelected(null)
          setErrors(0)
          setFail(false)
        }}
      />
    )
  }

  return (
    <div className="mg-stock" key={round}>
      <div className="mg-stock-row">
        {gifts.map((g) => (
          <button
            key={g.id}
            type="button"
            className="mg-stocking"
            style={{ ['--sock' as string]: g.color }}
            onClick={() => {
              if (!selected) return
              if (selected === g.id) {
                gameAudio.playTap()
                setLeft((L) => L.filter((x) => x !== selected))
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
            <span className="mg-stocking-cuff" />
            <span className="mg-stocking-label">{g.label}</span>
          </button>
        ))}
      </div>
      <div className="mg-toy-row">
        {left.map((id) => {
          const g = gifts.find((x) => x.id === id)!
          return (
            <button
              key={id}
              type="button"
              className={`mg-gift-chip${selected === id ? ' selected' : ''}`}
              style={{ ['--chip' as string]: g.color }}
              onClick={() => {
                gameAudio.playTap()
                setSelected(id)
              }}
            >
              🎁
            </button>
          )
        })}
      </div>
      <p className="mg-hint muted">Ошибок {errors}/3</p>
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

/** 11. Find odd */
function FindOddInner({ win }: { win: () => void }) {
  const [round, setRound] = useState(0)
  const puzzle = useMemo(() => {
    const kinds: OrnamentKind[] = ['ball-r', 'ball-g', 'ball-b', 'bow', 'star']
    const base = kinds[Math.floor(Math.random() * kinds.length)]
    let odd = kinds[Math.floor(Math.random() * kinds.length)]
    while (odd === base) odd = kinds[Math.floor(Math.random() * kinds.length)]
    const oddAt = Math.floor(Math.random() * 9)
    return { base, odd, oddAt }
  }, [round])
  const [fail, setFail] = useState(false)

  if (fail) {
    return (
      <FailBar
        text="Не та"
        onRetry={() => {
          setRound((r) => r + 1)
          setFail(false)
        }}
      />
    )
  }

  return (
    <div className="mg-odd">
      <div className="mg-odd-grid">
        {Array.from({ length: 9 }, (_, i) => {
          const kind = i === puzzle.oddAt ? puzzle.odd : puzzle.base
          return (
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
                  setFail(true)
                }
              }}
            >
              <OrnamentIcon kind={kind} size={34} />
            </button>
          )
        })}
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

/** 12. Wrap gift */
const WRAP_STEPS = [
  { id: 'paper', label: 'Бумага', icon: '📜' },
  { id: 'ribbon', label: 'Лента', icon: '🎀' },
  { id: 'bow', label: 'Бант', icon: '❁' },
  { id: 'tag', label: 'Бирка', icon: '🏷' },
] as const

function WrapGiftInner({ win }: { win: () => void }) {
  const [step, setStep] = useState(0)
  const [fail, setFail] = useState(false)
  const [round, setRound] = useState(0)
  const order = useMemo(
    () => [...WRAP_STEPS].sort(() => Math.random() - 0.5),
    [round],
  )

  if (fail) {
    return (
      <FailBar
        onRetry={() => {
          setRound((r) => r + 1)
          setStep(0)
          setFail(false)
        }}
      />
    )
  }

  return (
    <div className="mg-wrap">
      <div className="mg-wrap-box" data-step={step}>
        <div className="mg-wrap-layer paper" />
        <div className="mg-wrap-layer ribbon" />
        <div className="mg-wrap-layer bow" />
        <div className="mg-wrap-layer tag">❤</div>
      </div>
      <p className="mg-hint muted">Шаг {step + 1} из {WRAP_STEPS.length}</p>
      <div className="mg-toy-row">
        {order.map((s) => (
          <button
            key={s.id}
            type="button"
            className="mg-wrap-btn"
            disabled={step >= WRAP_STEPS.length}
            onClick={() => {
              if (WRAP_STEPS[step].id === s.id) {
                gameAudio.playTap()
                const next = step + 1
                setStep(next)
                if (next >= WRAP_STEPS.length) win()
              } else {
                gameAudio.playMiss()
                setFail(true)
              }
            }}
          >
            <span>{s.icon}</span>
            <span>{s.label}</span>
          </button>
        ))}
      </div>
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
    default:
      return null
  }
}
