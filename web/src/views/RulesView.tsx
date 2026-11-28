import { motion } from 'framer-motion'

const rules = [
  'Каждый день с 14 декабря по 10 января — один выстрел.',
  'Выбери свободную координату и подтверди открытие.',
  'Попадание — забери под ёлкой коробку с названным номером.',
  'Промах — клетка пустая; завтра новая попытка.',
  '1 января и 8 января — отдельный гарантированный подарок + обычный выстрел.',
  'Что внутри коробок — сюрприз. Штрафов нет. Это праздник.',
]

export function RulesView() {
  return (
    <motion.div
      initial={{ opacity: 0, y: 14 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4 }}
      className="stack"
    >
      <h1 className="display hero-title">Правила</h1>
      <p className="muted hero-sub">Коротко, тепло и по делу.</p>
      <div className="card stack">
        {rules.map((r, i) => (
          <div key={r} className="row" style={{ alignItems: 'flex-start' }}>
            <span
              className="packaging-pill"
              style={{ minWidth: 44, fontSize: 18, padding: '8px 12px' }}
            >
              {i + 1}
            </span>
            <p style={{ margin: 0, lineHeight: 1.45 }}>{r}</p>
          </div>
        ))}
      </div>
    </motion.div>
  )
}
