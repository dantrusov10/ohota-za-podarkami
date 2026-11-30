import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { gameAudio } from '../../lib/audio'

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

/** Корзины: цвет + узор, подписи корзин прячутся */
export function LightsTapInner({ win }: { win: () => void }) {
  const patterns = ['solid', 'stripe', 'dot'] as const
  const colors = [
    { id: 'r', color: '#c23b4a' },
    { id: 'g', color: '#2f8f5b' },
    { id: 'b', color: '#3d6fb8' },
  ] as const
  const [round, setRound] = useState(0)
  const targets = useMemo(() => {
    const list: Array<{ key: string; color: string; cid: string; pattern: (typeof patterns)[number] }> = []
    colors.forEach((c) => {
      patterns.forEach((p, i) => {
        if (i < 2) list.push({ key: `${c.id}-${p}`, color: c.color, cid: c.id, pattern: p })
      })
    })
    return list.sort(() => Math.random() - 0.5).slice(0, 6)
  }, [round])
  const bins = useMemo(
    () =>
      targets.map((t) => ({ ...t })).sort(() => Math.random() - 0.5),
    [targets],
  )
  const [left, setLeft] = useState(targets.map((t) => t.key))
  const [selected, setSelected] = useState<string | null>(null)
  const [showLabels, setShowLabels] = useState(true)
  const [errors, setErrors] = useState(0)
  const [fail, setFail] = useState(false)
  const [filled, setFilled] = useState<string[]>([])

  useEffect(() => {
    setLeft(targets.map((t) => t.key))
    setSelected(null)
    setErrors(0)
    setFail(false)
    setFilled([])
    setShowLabels(true)
    const t = window.setTimeout(() => setShowLabels(false), 2500)
    return () => window.clearTimeout(t)
  }, [targets])

  useEffect(() => {
    if (left.length === 0 && targets.length) win()
  }, [left, targets.length, win])

  if (fail) return <FailBar text="Не та корзина" onRetry={() => setRound((r) => r + 1)} />

  const Ball = ({ color, pattern }: { color: string; pattern: string }) => (
    <span
      className={`mg-ball-pat mg-ball-pat-${pattern}`}
      style={{ background: color, ['--pat' as string]: color }}
    />
  )

  return (
    <div className="mg-bins">
      <p className="mg-hint muted" style={{ marginTop: 0 }}>
        {showLabels ? 'Запомни узор корзин…' : 'Цвет + узор · ошибок ' + errors + '/2'}
      </p>
      <div className="mg-bin-row">
        {bins.map((bin) => (
          <button
            key={bin.key}
            type="button"
            className={`mg-bin${filled.includes(bin.key) ? ' done' : ''}`}
            onClick={() => {
              if (!selected || filled.includes(bin.key)) return
              const ball = targets.find((t) => t.key === selected)
              if (!ball) return
              if (ball.cid === bin.cid && ball.pattern === bin.pattern) {
                gameAudio.playTap()
                setLeft((L) => L.filter((k) => k !== selected))
                setFilled((f) => [...f, bin.key])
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
            {showLabels || filled.includes(bin.key) ? (
              <Ball color={bin.color} pattern={bin.pattern} />
            ) : (
              <span className="mg-bin-mystery">?</span>
            )}
          </button>
        ))}
      </div>
      <div className="mg-toy-row mg-gift-row-wrap">
        {left.map((key) => {
          const ball = targets.find((t) => t.key === key)!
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
              <Ball color={ball.color} pattern={ball.pattern} />
            </button>
          )
        })}
      </div>
    </div>
  )
}

/** Башня: уже допуск, ускорение, сужение блока */
export function GiftStackInner({ win }: { win: () => void }) {
  const NEED = 6
  const [round, setRound] = useState(0)
  const [count, setCount] = useState(0)
  const [offset, setOffset] = useState(0)
  const [fail, setFail] = useState(false)
  const [stack, setStack] = useState<{ x: number; w: number }[]>([{ x: 0, w: 100 }])
  const raf = useRef(0)
  const offsetRef = useRef(0)
  const dirRef = useRef(1)
  const last = useRef(0)
  const widthRef = useRef(100)
  const countRef = useRef(0)

  useEffect(() => {
    setCount(0)
    countRef.current = 0
    setOffset(0)
    offsetRef.current = 0
    dirRef.current = 1
    setFail(false)
    setStack([{ x: 0, w: 100 }])
    last.current = 0
    widthRef.current = 100
    const tick = () => {
      const speed = 1.25 + countRef.current * 0.22
      let o = offsetRef.current + dirRef.current * speed
      const lim = 46
      if (o > lim) {
        o = lim
        dirRef.current = -1
      } else if (o < -lim) {
        o = -lim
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
    const prevW = widthRef.current
    const diff = Math.abs(o - last.current)
    const tol = Math.max(12, 20 - count * 1.1)
    if (diff > tol) {
      gameAudio.playMiss()
      setFail(true)
      cancelAnimationFrame(raf.current)
      return
    }
    gameAudio.playTap()
    const overlap = prevW - diff * 0.7
    const newW = Math.max(48, overlap * 0.96)
    const placed = (last.current + o) / 2
    last.current = placed
    widthRef.current = newW
    setStack((s) => [...s, { x: placed, w: newW }])
    const next = count + 1
    countRef.current = next
    setCount(next)
    offsetRef.current = placed + (Math.random() > 0.5 ? 24 : -24)
    setOffset(offsetRef.current)
    if (next >= NEED) {
      cancelAnimationFrame(raf.current)
      win()
    }
  }

  if (fail) return <FailBar text="Башня рухнула!" onRetry={() => setRound((r) => r + 1)} />

  return (
    <div className="mg-tower">
      <div className="mg-tower-stage">
        {stack.map((b, i) => (
          <div
            key={i}
            className="mg-tower-block placed"
            style={{
              width: b.w,
              marginLeft: -b.w / 2,
              transform: `translateX(${b.x}px)`,
              bottom: 8 + i * 20,
              background: i % 2 ? '#c23b4a' : '#2f8f5b',
            }}
          />
        ))}
        {count < NEED && (
          <div
            className="mg-tower-block falling"
            style={{
              width: widthRef.current,
              marginLeft: -widthRef.current / 2,
              transform: `translateX(${offset}px)`,
              bottom: 8 + stack.length * 20,
              background: '#ffc857',
            }}
          />
        )}
      </div>
      <p className="mg-hint muted">
        Точнее и быстрее с каждым этажом · {count}/{NEED}
      </p>
      <button type="button" className="btn btn-primary" style={{ width: '100%' }} onClick={drop}>
        Поставить
      </button>
    </div>
  )
}

/** Звёзды: золотые лови, красные — проигрыш */
export function StarCatchInner({ win }: { win: () => void }) {
  const NEED = 6
  const [hits, setHits] = useState(0)
  const [items, setItems] = useState<Array<{ id: number; x: number; y: number; bad: boolean }>>([])
  const [left, setLeft] = useState(14)
  const [fail, setFail] = useState(false)
  const [round, setRound] = useState(0)
  const idRef = useRef(0)
  const hitsRef = useRef(0)

  useEffect(() => {
    hitsRef.current = 0
    setHits(0)
    setFail(false)
    setItems([])
    idRef.current = 0
    const t0 = Date.now()
    const spawn = window.setInterval(() => {
      const rem = Math.max(0, 14 - Math.floor((Date.now() - t0) / 1000))
      setLeft(rem)
      setItems((prev) => {
        const next = prev
          .map((p) => ({ ...p, y: p.y + 3.2 }))
          .filter((p) => p.y < 100)
        if (next.length < 5) {
          next.push({
            id: idRef.current++,
            x: 10 + Math.random() * 80,
            y: -5,
            bad: Math.random() < 0.28,
          })
        }
        return next
      })
    }, 120)
    const end = window.setTimeout(() => {
      window.clearInterval(spawn)
      if (hitsRef.current < NEED) setFail(true)
    }, 14000)
    return () => {
      window.clearInterval(spawn)
      window.clearTimeout(end)
    }
  }, [round])

  if (fail) return <FailBar text={`Нужно ${NEED} ★`} onRetry={() => setRound((r) => r + 1)} />

  return (
    <div className="mg-star-field">
      <p className="mg-hint">
        ★ {hits}/{NEED} · ⏱ {left}с · красные не трогай
      </p>
      <div className="mg-star-arena">
        {items.map((it) => (
          <button
            key={it.id}
            type="button"
            className={`mg-star-btn${it.bad ? ' bad' : ''}`}
            style={{ left: `${it.x}%`, top: `${it.y}%` }}
            onClick={() => {
              setItems((p) => p.filter((x) => x.id !== it.id))
              if (it.bad) {
                gameAudio.playMiss()
                setFail(true)
                return
              }
              gameAudio.playTap()
              const n = hits + 1
              hitsRef.current = n
              setHits(n)
              if (n >= NEED) win()
            }}
          >
            {it.bad ? '★' : '★'}
          </button>
        ))}
      </div>
    </div>
  )
}

/** Свечи: ветер гасит случайные — держи все горящими 12с */
export function CandleLightInner({ win }: { win: () => void }) {
  const N = 5
  const SECS = 14
  const [lit, setLit] = useState(() => Array(N).fill(true) as boolean[])
  const [left, setLeft] = useState(SECS)
  const [fail, setFail] = useState(false)
  const [round, setRound] = useState(0)
  const litRef = useRef(lit)
  litRef.current = lit
  const done = useRef(false)

  useEffect(() => {
    setLit(Array(N).fill(true))
    setFail(false)
    setLeft(SECS)
    done.current = false
    const t0 = Date.now()
    const wind = window.setInterval(() => {
      const rem = SECS - (Date.now() - t0) / 1000
      // последние 2.5с ветер стихает — успеть зажечь последнюю
      if (rem <= 2.5) return
      setLit((L) => {
        const next = [...L]
        const dark = next.map((v, i) => (!v ? i : -1)).filter((i) => i >= 0)
        // не гасим, если уже 2 погасли — даём догнать
        if (dark.length >= 2) return L
        const candidates = next.map((v, i) => (v ? i : -1)).filter((i) => i >= 0)
        if (!candidates.length) return L
        const i = candidates[Math.floor(Math.random() * candidates.length)]
        next[i] = false
        return next
      })
    }, 1100)
    const clock = window.setInterval(() => {
      const rem = Math.max(0, SECS - Math.floor((Date.now() - t0) / 1000))
      setLeft(rem)
      if (litRef.current.filter((x) => !x).length >= 3) setFail(true)
    }, 200)
    const end = window.setTimeout(() => {
      window.clearInterval(wind)
      window.clearInterval(clock)
      if (done.current) return
      if (!litRef.current.every(Boolean)) setFail(true)
      else {
        done.current = true
        win()
      }
    }, SECS * 1000)
    return () => {
      window.clearInterval(wind)
      window.clearInterval(clock)
      window.clearTimeout(end)
    }
  }, [round, win])

  if (fail) return <FailBar text="Свечи погасли" onRetry={() => setRound((r) => r + 1)} />

  return (
    <div className="mg-candles">
      <p className="mg-hint">⏱ {left}с · успевай зажигать</p>
      <div className="mg-toy-row">
        {lit.map((on, i) => (
          <button
            key={i}
            type="button"
            className={`mg-candle${on ? ' on' : ''}`}
            onClick={() => {
              if (on) return
              gameAudio.playTap()
              setLit((L) => {
                const next = L.map((v, idx) => (idx === i ? true : v))
                if (next.every(Boolean) && left <= 2 && !done.current) {
                  // на финише все горят — можно выиграть до таймера
                }
                return next
              })
            }}
          >
            {on ? '🕯️' : '💨'}
          </button>
        ))}
      </div>
    </div>
  )
}

/** Обёртка: ленты с скрытыми номерами — сними по порядку */
export function UnwrapInner({ win }: { win: () => void }) {
  const n = 5
  const [round, setRound] = useState(0)
  const order = useMemo(() => Array.from({ length: n }, (_, i) => i).sort(() => Math.random() - 0.5), [round])
  const [show, setShow] = useState(true)
  const [need, setNeed] = useState(0)
  const [gone, setGone] = useState<number[]>([])
  const [fail, setFail] = useState(false)

  useEffect(() => {
    setShow(true)
    setNeed(0)
    setGone([])
    setFail(false)
    const t = window.setTimeout(() => setShow(false), 2000)
    return () => window.clearTimeout(t)
  }, [round])

  if (fail) return <FailBar text="Не та лента" onRetry={() => setRound((r) => r + 1)} />

  const visible = order.filter((ord) => !gone.includes(ord))

  return (
    <div className="mg-unwrap">
      <p className="mg-hint muted">{show ? 'Запомни номера лент…' : `Сними ленту ${need + 1}`}</p>
      <div className="mg-ribbon-stack">
        {visible.map((ord, visual) => (
          <button
            key={ord}
            type="button"
            className="mg-ribbon-strip"
            style={{
              top: 8 + visual * 36,
              background: `hsl(${ord * 50 + 10} 65% 45%)`,
              zIndex: 10 - visual,
            }}
            onClick={() => {
              if (show) return
              if (ord === need) {
                gameAudio.playTap()
                const next = need + 1
                setGone((g) => [...g, ord])
                setNeed(next)
                if (next >= n) win()
              } else {
                gameAudio.playMiss()
                setFail(true)
              }
            }}
          >
            {show ? ord + 1 : '━━'}
          </button>
        ))}
      </div>
    </div>
  )
}

/** Печка: рули падающим подарком в движущийся люк */
export function ChimneyInner({ win }: { win: () => void }) {
  const [round, setRound] = useState(0)
  const [score, setScore] = useState(0)
  const [fail, setFail] = useState(false)
  const giftEl = useRef<HTMLSpanElement>(null)
  const holeEl = useRef<HTMLSpanElement>(null)
  const giftXRef = useRef(50)
  const holeXRef = useRef(50)
  const yRef = useRef(-8)
  const scoreRef = useRef(0)
  const done = useRef(false)
  const judged = useRef(false)

  useEffect(() => {
    setScore(0)
    scoreRef.current = 0
    done.current = false
    judged.current = false
    setFail(false)
    yRef.current = -8
    giftXRef.current = 50
    holeXRef.current = 50
    if (giftEl.current) {
      giftEl.current.style.left = '50%'
      giftEl.current.style.top = '-8%'
    }
    if (holeEl.current) holeEl.current.style.left = '50%'

    let dir = 1
    let last = performance.now()
    let raf = 0
    let pauseUntil = 0

    const place = () => {
      if (giftEl.current) {
        giftEl.current.style.left = `${giftXRef.current}%`
        giftEl.current.style.top = `${yRef.current}%`
      }
      if (holeEl.current) holeEl.current.style.left = `${holeXRef.current}%`
    }

    const touching = () => {
      const g = giftEl.current
      const h = holeEl.current
      if (!g || !h) return false
      const a = g.getBoundingClientRect()
      const b = h.getBoundingClientRect()
      return a.left < b.right && a.right > b.left && a.top < b.bottom && a.bottom > b.top
    }

    const missed = () => {
      const g = giftEl.current
      const h = holeEl.current
      if (!g || !h) return false
      return g.getBoundingClientRect().top > h.getBoundingClientRect().bottom
    }

    const respawn = () => {
      yRef.current = -8
      giftXRef.current = 18 + Math.random() * 64
      judged.current = false
      place()
    }

    place()

    const loop = (now: number) => {
      if (done.current) return
      const dt = Math.min(0.05, (now - last) / 1000)
      last = now

      let hx = holeXRef.current + dir * 18 * dt
      if (hx > 76) {
        hx = 76
        dir = -1
      } else if (hx < 24) {
        hx = 24
        dir = 1
      }
      holeXRef.current = hx

      if (now >= pauseUntil && !judged.current) {
        yRef.current += 26 * dt
      }

      place()

      if (now >= pauseUntil && !judged.current) {
        if (touching()) {
          judged.current = true
          gameAudio.playHit()
          const n = scoreRef.current + 1
          scoreRef.current = n
          setScore(n)
          if (n >= 3) {
            done.current = true
            win()
            return
          }
          pauseUntil = now + 220
          respawn()
        } else if (missed()) {
          judged.current = true
          gameAudio.playMiss()
          setFail(true)
          return
        }
      }

      raf = requestAnimationFrame(loop)
    }
    raf = requestAnimationFrame(loop)
    return () => cancelAnimationFrame(raf)
  }, [round, win])

  if (fail) return <FailBar text="Мимо люка!" onRetry={() => setRound((r) => r + 1)} />

  return (
    <div className="mg-chimney">
      <p className="mg-hint">В люк · {score}/3</p>
      <div className="mg-plinko">
        <span ref={giftEl} className="mg-plinko-gift">
          🎁
        </span>
        <span ref={holeEl} className="mg-plinko-hole wide">
          ⌒⌒⌒
        </span>
      </div>
      <div className="mg-toy-row">
        <button
          type="button"
          className="btn btn-ghost"
          onClick={() => {
            giftXRef.current = Math.max(8, giftXRef.current - 14)
            if (giftEl.current) giftEl.current.style.left = `${giftXRef.current}%`
          }}
        >
          ←
        </button>
        <button
          type="button"
          className="btn btn-ghost"
          onClick={() => {
            giftXRef.current = Math.min(92, giftXRef.current + 14)
            if (giftEl.current) giftEl.current.style.left = `${giftXRef.current}%`
          }}
        >
          →
        </button>
      </div>
    </div>
  )
}

/** Льдинки: обмен соседа — 3 в ряд с подсветкой и падением */
export function FreezePopInner({ win }: { win: () => void }) {
  const cols = 5
  const colors = ['#9ec9ff', '#7dffb3', '#ffc857', '#ff8a9a']
  const rand = () => colors[Math.floor(Math.random() * colors.length)]
  const [round, setRound] = useState(0)
  const [grid, setGrid] = useState(() => Array.from({ length: cols * cols }, rand))
  const [sel, setSel] = useState<number | null>(null)
  const [flash, setFlash] = useState<Set<number>>(() => new Set())
  const [cleared, setCleared] = useState(0)
  const [busy, setBusy] = useState(false)
  const [fail, setFail] = useState(false)

  useEffect(() => {
    setGrid(Array.from({ length: cols * cols }, rand))
    setSel(null)
    setFlash(new Set())
    setCleared(0)
    setBusy(false)
    setFail(false)
  }, [round])

  const findMatches = useCallback((g: string[]) => {
    const mark = new Set<number>()
    for (let r = 0; r < cols; r++) {
      let run = 1
      for (let c = 1; c <= cols; c++) {
        const i = r * cols + c
        const prev = r * cols + c - 1
        if (c < cols && g[i] === g[prev] && g[i]) run++
        else {
          if (run >= 3) for (let k = 0; k < run; k++) mark.add(prev - k)
          run = 1
        }
      }
    }
    for (let c = 0; c < cols; c++) {
      let run = 1
      for (let r = 1; r <= cols; r++) {
        const i = r * cols + c
        const prev = (r - 1) * cols + c
        if (r < cols && g[i] === g[prev] && g[i]) run++
        else {
          if (run >= 3) for (let k = 0; k < run; k++) mark.add(prev - k * cols)
          run = 1
        }
      }
    }
    return mark
  }, [])

  const applyGravity = (g: string[], mark: Set<number>) => {
    const next = [...g]
    mark.forEach((i) => {
      next[i] = ''
    })
    for (let c = 0; c < cols; c++) {
      const stack: string[] = []
      for (let r = cols - 1; r >= 0; r--) {
        const v = next[r * cols + c]
        if (v) stack.push(v)
      }
      for (let r = cols - 1; r >= 0; r--) {
        next[r * cols + c] = stack.shift() ?? rand()
      }
    }
    return next
  }

  if (fail) return <FailBar onRetry={() => setRound((r) => r + 1)} />

  return (
    <div className="mg-match3">
      <p className="mg-hint">Линии 3+ · {cleared}/5</p>
      <div className="mg-match3-grid">
        {grid.map((c, i) => (
          <button
            key={i}
            type="button"
            className={`mg-match3-cell${sel === i ? ' sel' : ''}${flash.has(i) ? ' flash' : ''}`}
            style={{ background: c || 'transparent' }}
            disabled={busy}
            onClick={() => {
              if (busy) return
              if (sel == null) {
                setSel(i)
                return
              }
              const a = sel
              const b = i
              setSel(null)
              const ar = Math.floor(a / cols)
              const ac = a % cols
              const br = Math.floor(b / cols)
              const bc = b % cols
              if (Math.abs(ar - br) + Math.abs(ac - bc) !== 1) {
                setSel(i)
                return
              }
              const g = [...grid]
              ;[g[a], g[b]] = [g[b], g[a]]
              const mark = findMatches(g)
              if (!mark.size) {
                gameAudio.playMiss()
                return
              }
              gameAudio.playTap()
              setBusy(true)
              setGrid(g)
              setFlash(mark)
              window.setTimeout(() => {
                const after = applyGravity(g, mark)
                setGrid(after)
                setFlash(new Set())
                const n = cleared + 1
                setCleared(n)
                setBusy(false)
                if (n >= 5) win()
              }, 420)
            }}
          />
        ))}
      </div>
    </div>
  )
}

/** Шарф: падающие цвета как ритм — тапни в зоне */
export function ScarfWeaveInner({ win }: { win: () => void }) {
  const colors = [
    { id: 'r', c: '#c23b4a' },
    { id: 'y', c: '#ffc857' },
    { id: 'g', c: '#2f8f5b' },
    { id: 'b', c: '#3d6fb8' },
  ]
  const [round, setRound] = useState(0)
  const [notes, setNotes] = useState<Array<{ id: number; color: number; y: number }>>([])
  const [score, setScore] = useState(0)
  const [fail, setFail] = useState(false)
  const idRef = useRef(0)
  const scoreRef = useRef(0)

  useEffect(() => {
    setNotes([])
    setScore(0)
    scoreRef.current = 0
    setFail(false)
    idRef.current = 0
    const spawn = window.setInterval(() => {
      setNotes((n) => [
        ...n.filter((x) => x.y < 110),
        { id: idRef.current++, color: Math.floor(Math.random() * 4), y: -10 },
      ])
    }, 900)
    const move = window.setInterval(() => {
      setNotes((n) => {
        const next = n.map((x) => ({ ...x, y: x.y + 2.4 }))
        const missed = next.some((x) => x.y >= 96)
        if (missed) {
          gameAudio.playMiss()
          setFail(true)
          return []
        }
        return next
      })
    }, 50)
    return () => {
      window.clearInterval(spawn)
      window.clearInterval(move)
    }
  }, [round])

  if (fail) return <FailBar text="Пропустил полосу" onRetry={() => setRound((r) => r + 1)} />

  const hit = (color: number) => {
    const hitNote = notes.find((n) => n.color === color && n.y > 64 && n.y < 92)
    if (!hitNote) {
      gameAudio.playMiss()
      return
    }
    gameAudio.playTap()
    setNotes((n) => n.filter((x) => x.id !== hitNote.id))
    const s = score + 1
    scoreRef.current = s
    setScore(s)
    if (s >= 10) win()
  }

  return (
    <div className="mg-ddr">
      <p className="mg-hint">Попади в зону · {score}/10</p>
      <div className="mg-ddr-field">
        <div className="mg-ddr-zone" />
        {notes.map((n) => (
          <span
            key={n.id}
            className="mg-ddr-note"
            style={{
              left: `${12 + n.color * 22}%`,
              top: `${n.y}%`,
              background: colors[n.color].c,
            }}
          />
        ))}
      </div>
      <div className="mg-toy-row">
        {colors.map((c, i) => (
          <button key={c.id} type="button" className="mg-toy" onClick={() => hit(i)}>
            <span className="mg-paper-swatch" style={{ background: c.c }} />
          </button>
        ))}
      </div>
    </div>
  )
}

/** Память 3×3: запомни 4 подарка, найди все */
export function PresentPeekInner({ win }: { win: () => void }) {
  const n = 9
  const [round, setRound] = useState(0)
  const prizes = useMemo(() => {
    const idx = Array.from({ length: n }, (_, i) => i).sort(() => Math.random() - 0.5).slice(0, 4)
    return new Set(idx)
  }, [round])
  const [phase, setPhase] = useState<'show' | 'pick'>('show')
  const [found, setFound] = useState<number[]>([])
  const [fail, setFail] = useState(false)
  const [wrong, setWrong] = useState(0)

  useEffect(() => {
    setPhase('show')
    setFound([])
    setFail(false)
    setWrong(0)
    const t = window.setTimeout(() => setPhase('pick'), 2200)
    return () => window.clearTimeout(t)
  }, [round, prizes])

  if (fail) return <FailBar text="Не те коробки" onRetry={() => setRound((r) => r + 1)} />

  return (
    <div className="mg-peek">
      <p className="mg-hint muted">
        {phase === 'show' ? 'Запомни, где подарки…' : `Найди все · ${found.length}/4`}
      </p>
      <div className="mg-peek-grid">
        {Array.from({ length: n }, (_, i) => {
          const isPrize = prizes.has(i)
          const opened = found.includes(i)
          return (
            <button
              key={i}
              type="button"
              className="mg-peek-cell"
              disabled={phase !== 'pick' || opened}
              onClick={() => {
                if (isPrize) {
                  gameAudio.playTap()
                  const next = [...found, i]
                  setFound(next)
                  if (next.length >= 4) win()
                } else {
                  gameAudio.playMiss()
                  const w = wrong + 1
                  setWrong(w)
                  if (w >= 2) setFail(true)
                }
              }}
            >
              {phase === 'show' ? (isPrize ? '🎁' : '📦') : opened ? '🎁' : '📦'}
            </button>
          )
        })}
      </div>
    </div>
  )
}

/** Крючок: уже окно попадания, 5 раз подряд */
export function OrnamentHangInner({ win }: { win: () => void }) {
  const [hits, setHits] = useState(0)
  const [x, setX] = useState(0)
  const [round, setRound] = useState(0)
  const xRef = useRef(0)
  useEffect(() => {
    setHits(0)
    let t = 0
    let raf = 0
    let last = performance.now()
    const loop = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000)
      last = now
      t += dt * 1.35
      const v = Math.sin(t) * 40
      xRef.current = v
      setX(v)
      raf = requestAnimationFrame(loop)
    }
    raf = requestAnimationFrame(loop)
    return () => cancelAnimationFrame(raf)
  }, [round])
  return (
    <div className="mg-hang">
      <div className="mg-hang-stage">
        <div className="mg-hang-hook" style={{ transform: `translateX(${x}px)` }}>
          🪝
        </div>
        <div className="mg-hang-center wide" />
      </div>
      <p className="mg-hint muted">Попади крючком · {hits}/4 подряд</p>
      <button
        type="button"
        className="btn btn-primary"
        style={{ width: '100%' }}
        onClick={() => {
          if (Math.abs(xRef.current) <= 16) {
            gameAudio.playTap()
            const n = hits + 1
            setHits(n)
            if (n >= 4) win()
          } else {
            gameAudio.playMiss()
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

/** Коньки: проведи пальцем через кольца по порядку */
export function IceSkateInner({ win }: { win: () => void }) {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const [round, setRound] = useState(0)
  const [need, setNeed] = useState(0)
  const [fail, setFail] = useState(false)
  const gates = useMemo(() => {
    return Array.from({ length: 5 }, (_, i) => ({
      x: 0.15 + i * 0.17 + (i % 2) * 0.08,
      y: 0.25 + (i % 3) * 0.2,
    }))
  }, [round])
  const drawing = useRef(false)
  const trail = useRef<{ x: number; y: number }[]>([])
  const needRef = useRef(0)
  needRef.current = need
  const sized = useRef(false)

  const ensureSize = () => {
    const c = canvasRef.current
    if (!c) return null
    const w = Math.floor(c.clientWidth * 2)
    const h = Math.floor(c.clientHeight * 2)
    if (!sized.current || c.width !== w || c.height !== h) {
      c.width = w
      c.height = h
      sized.current = true
      trail.current = []
    }
    return c
  }

  const paint = useCallback(() => {
    const c = ensureSize()
    if (!c) return
    const ctx = c.getContext('2d')
    if (!ctx) return
    const w = c.width
    const h = c.height
    ctx.clearRect(0, 0, w, h)
    gates.forEach((g, i) => {
      ctx.beginPath()
      ctx.strokeStyle =
        i < needRef.current ? 'rgba(125,255,179,0.9)' : i === needRef.current ? '#ffc857' : 'rgba(180,210,255,0.45)'
      ctx.lineWidth = 4
      ctx.arc(g.x * w, g.y * h, 26, 0, Math.PI * 2)
      ctx.stroke()
      ctx.fillStyle = ctx.strokeStyle
      ctx.font = '20px sans-serif'
      ctx.fillText(String(i + 1), g.x * w - 6, g.y * h + 6)
    })
    const pts = trail.current
    if (pts.length > 1) {
      ctx.beginPath()
      ctx.strokeStyle = 'rgba(255,246,236,0.85)'
      ctx.lineWidth = 5
      ctx.lineCap = 'round'
      ctx.lineJoin = 'round'
      ctx.moveTo(pts[0].x, pts[0].y)
      for (let i = 1; i < pts.length; i++) ctx.lineTo(pts[i].x, pts[i].y)
      ctx.stroke()
    }
  }, [gates])

  useEffect(() => {
    setNeed(0)
    needRef.current = 0
    setFail(false)
    sized.current = false
    trail.current = []
    requestAnimationFrame(() => paint())
  }, [round, paint])

  const hit = (clientX: number, clientY: number) => {
    const c = ensureSize()
    if (!c || fail) return
    const rect = c.getBoundingClientRect()
    const px = ((clientX - rect.left) / rect.width) * c.width
    const py = ((clientY - rect.top) / rect.height) * c.height
    trail.current.push({ x: px, y: py })
    if (trail.current.length > 240) trail.current.shift()
    paint()
    const g = gates[needRef.current]
    if (!g) return
    const dist = Math.hypot(px - g.x * c.width, py - g.y * c.height)
    if (dist < 36) {
      gameAudio.playTap()
      const n = needRef.current + 1
      needRef.current = n
      setNeed(n)
      paint()
      if (n >= gates.length) win()
    }
  }

  if (fail) return <FailBar onRetry={() => setRound((r) => r + 1)} />

  return (
    <div className="mg-gates">
      <p className="mg-hint muted">Проведи пальцем через кольца 1→5</p>
      <canvas
        ref={canvasRef}
        className="mg-gates-canvas"
        onPointerDown={(e) => {
          drawing.current = true
          trail.current = []
          ;(e.target as HTMLCanvasElement).setPointerCapture(e.pointerId)
          hit(e.clientX, e.clientY)
        }}
        onPointerMove={(e) => {
          if (!drawing.current) return
          hit(e.clientX, e.clientY)
        }}
        onPointerUp={() => {
          drawing.current = false
        }}
      />
    </div>
  )
}

/** Печать пряника: совмести метки, 3 раунда */
export function WishSpinInner({ win }: { win: () => void }) {
  const [round, setRound] = useState(0)
  const [phase, setPhase] = useState(0)
  const target = useMemo(() => 15 + Math.floor(Math.random() * 150), [round, phase])
  const [angle, setAngle] = useState(0)
  const [fail, setFail] = useState(false)
  const angRef = useRef(0)
  const raf = useRef(0)
  const spinning = useRef(true)

  useEffect(() => {
    setFail(false)
    spinning.current = true
    const speed = 0.9 + phase * 0.35
    let a = Math.random() * 180
    let last = performance.now()
    const tick = (now: number) => {
      if (!spinning.current) return
      const dt = Math.min(0.05, (now - last) / 1000)
      last = now
      a = (a + speed * 60 * dt) % 180
      angRef.current = a
      setAngle(a)
      raf.current = requestAnimationFrame(tick)
    }
    raf.current = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(raf.current)
  }, [round, phase])

  if (fail)
    return (
      <FailBar
        text="Печать мимо"
        onRetry={() => {
          setRound((r) => r + 1)
          setPhase(0)
        }}
      />
    )

  return (
    <div className="mg-cookie">
      <p className="mg-hint">Раунд {phase + 1}/3 · совмести ★ с меткой</p>
      <div className="mg-cookie-stage">
        <div className="mg-cookie-dough" style={{ transform: `rotate(${target}deg)` }}>
          <span className="mg-cookie-mark">◆</span>
        </div>
        <div className="mg-cookie-stamp" style={{ transform: `rotate(${angle}deg)` }}>
          <span className="mg-cookie-needle">★</span>
        </div>
      </div>
      <button
        type="button"
        className="btn btn-primary"
        style={{ width: '100%' }}
        onClick={() => {
          spinning.current = false
          cancelAnimationFrame(raf.current)
          const diff = Math.abs(angRef.current - target)
          const err = Math.min(diff, 180 - diff)
          const tol = 14 - phase * 2
          if (err <= tol) {
            gameAudio.playHit()
            if (phase >= 2) win()
            else setPhase((p) => p + 1)
          } else {
            gameAudio.playMiss()
            setFail(true)
          }
        }}
      >
        Печать!
      </button>
    </div>
  )
}
