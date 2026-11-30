import { motion } from 'framer-motion'
import { useEffect, useRef, useState } from 'react'
import { useGame } from '../game/GameContext'
import { isValidISODate, shiftISODate } from '../lib/dates'

export function AdminView() {
  const {
    state,
    isAdmin,
    loginAdmin,
    logoutAdmin,
    completeSetup,
    reshuffle,
    grantExtra,
    resetTodayMinigame,
    advanceTestDay,
    undoTodayShot,
    resetGame,
    downloadBackup,
    uploadBackup,
    updateConfig,
    updatePrizeStatus,
    today,
    setView,
  } = useGame()

  const [pin, setPin] = useState('')
  const [setupPin, setSetupPin] = useState('')
  const [error, setError] = useState('')
  const [resetWord, setResetWord] = useState('')
  const [debugDraft, setDebugDraft] = useState(state.config.debugDate ?? '')
  const fileRef = useRef<HTMLInputElement>(null)

  useEffect(() => {
    setDebugDraft(state.config.debugDate ?? '')
  }, [state.config.debugDate])

  if (!isAdmin) {
    return (
      <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} className="stack">
        <div className="row" style={{ justifyContent: 'space-between', alignItems: 'center' }}>
          <h1 className="display hero-title" style={{ margin: 0 }}>
            Админ
          </h1>
          {state.config.setupComplete && (
            <button type="button" className="btn btn-ghost" onClick={() => setView('home')}>
              К игре
            </button>
          )}
        </div>
        <p className="muted hero-sub">Только для ведущего. Игрок сюда не заглядывает.</p>
        <div className="card stack">
          {!state.config.setupComplete ? (
            <>
              <h3>Первый запуск</h3>
              <p className="muted" style={{ margin: 0, fontSize: 13 }}>
                Придумай PIN (4+ цифр), проверь секретную карту и нажми «Запустить игру».
              </p>
              <label className="field">
                <span>PIN организатора</span>
                <input
                  type="password"
                  inputMode="numeric"
                  value={setupPin}
                  onChange={(e) => setSetupPin(e.target.value)}
                  placeholder="••••"
                />
              </label>
              <button
                type="button"
                className="btn btn-primary"
                disabled={setupPin.length < 4}
                onClick={async () => {
                  await completeSetup(setupPin)
                  // Не уводим на поле сразу — сначала можно включить «День 1»
                }}
              >
                Запустить игру
              </button>
            </>
          ) : (
            <>
              <label className="field">
                <span>PIN</span>
                <input
                  type="password"
                  inputMode="numeric"
                  value={pin}
                  onChange={(e) => setPin(e.target.value)}
                  placeholder="••••"
                />
              </label>
              {error && <p style={{ color: '#ff8a9a', margin: 0 }}>{error}</p>}
              <button
                type="button"
                className="btn btn-primary"
                onClick={async () => {
                  const ok = await loginAdmin(pin)
                  setError(ok ? '' : 'Неверный PIN')
                }}
              >
                Войти
              </button>
            </>
          )}
        </div>

        {!state.config.setupComplete && (
          <SecretMap />
        )}
      </motion.div>
    )
  }

  return (
    <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} className="stack">
      <div className="row" style={{ justifyContent: 'space-between', alignItems: 'center' }}>
        <h1 className="display hero-title" style={{ margin: 0 }}>
          Админ
        </h1>
        <div className="row" style={{ flexWrap: 'wrap', justifyContent: 'flex-end' }}>
          <button
            type="button"
            className="btn btn-ghost"
            onClick={() => {
              window.location.hash = 'minigames'
              setView('minigames')
            }}
          >
            Мини-игры
          </button>
          <button
            type="button"
            className="btn btn-primary"
            disabled={!state.config.setupComplete}
            onClick={() => {
              window.location.hash = ''
              setView('home')
            }}
          >
            К игре
          </button>
          <button type="button" className="btn btn-ghost" onClick={logoutAdmin}>
            Выйти
          </button>
        </div>
      </div>

      <div className="card admin-section">
        <h3>Настройки</h3>
        <label className="field">
          <span>Имя игрока</span>
          <input
            value={state.config.playerName}
            onChange={(e) => updateConfig({ playerName: e.target.value })}
          />
        </label>
        <label className="field">
          <span>Название</span>
          <input
            value={state.config.title}
            onChange={(e) => updateConfig({ title: e.target.value })}
          />
        </label>
        <p className="muted" style={{ margin: 0, fontSize: 12 }}>
          Сегодня (Москва): {today}. Период: {state.config.startDate} — {state.config.endDate}.
        </p>
        {!state.config.setupComplete && (
          <p style={{ color: '#ff8a9a', margin: '0 0 8px', fontSize: 13 }}>
            Игра не запущена — выстрелы на поле не откроются. Задай PIN выше / перезапусти
            сессию.
          </p>
        )}
        <div className="field">
          <span>Тестовая дата — полный флоу дня: чудо → 1 клетка</span>
          <div className="row" style={{ marginTop: 6 }}>
            {[
              ['День 1', state.config.startDate],
              ['Новый год', '2027-01-01'],
              ['ДР', '2027-01-08'],
              ['Финиш', state.config.endDate],
            ].map(([label, date]) => (
              <button
                key={label}
                type="button"
                className={`btn ${state.config.debugDate === date ? 'btn-primary' : 'btn-ghost'}`}
                onClick={() => {
                  setDebugDraft(date)
                  updateConfig({ debugDate: date })
                }}
              >
                {label}
              </button>
            ))}
            <button
              type="button"
              className="btn btn-primary"
              disabled={!state.config.debugDate}
              title={
                state.config.debugDate
                  ? `Перейти на ${shiftISODate(state.config.debugDate, 1)}`
                  : undefined
              }
              onClick={() => advanceTestDay()}
            >
              Следующий день →
            </button>
            <button
              type="button"
              className="btn btn-ghost"
              onClick={() => {
                setDebugDraft('')
                updateConfig({ debugDate: null })
              }}
            >
              Сброс теста
            </button>
          </div>
          <input
            style={{ marginTop: 8 }}
            value={debugDraft}
            placeholder="2026-12-14"
            onChange={(e) => {
              const v = e.target.value.trim()
              setDebugDraft(v)
              if (!v) {
                updateConfig({ debugDate: null })
                return
              }
              if (isValidISODate(v)) {
                updateConfig({ debugDate: v })
              }
            }}
          />
        </div>
        <p className="muted" style={{ margin: 0, fontSize: 12 }}>
          Флоу как у жены: чудо дня → одна клетка. Потом «Следующий день →» или «Вернуть
          выстрел» + «Сбросить чудо». Перед ней — «Сброс теста». Админ: <code>#admin</code>.
        </p>
      </div>

      <div className="card admin-section">
        <h3>Действия дня / тест</h3>
        <div className="row">
          <button
            type="button"
            className="btn btn-primary"
            onClick={() => {
              undoTodayShot()
              resetTodayMinigame()
            }}
          >
            Повторить день (выстрел + чудо)
          </button>
          <button type="button" className="btn btn-ghost" onClick={undoTodayShot}>
            Только вернуть выстрел
          </button>
          <button type="button" className="btn btn-ghost" onClick={grantExtra}>
            +1 выстрел сегодня
          </button>
          <button type="button" className="btn btn-ghost" onClick={reshuffle}>
            Перемешать карту
          </button>
          <button type="button" className="btn btn-ghost" onClick={resetTodayMinigame}>
            Сбросить чудо дня
          </button>
        </div>
        <p className="muted" style={{ margin: 0, fontSize: 12 }}>
          «Повторить день» — закрыть клетку и снова пройти чудо. «Следующий день» — новый день
          сезона с другой мини-игрой.
        </p>
      </div>

      <div className="card admin-section">
        <h3>Секретная карта</h3>
        <SecretMap />
      </div>

      <div className="card admin-section">
        <h3>Подарки и упаковка</h3>
        <div style={{ overflowX: 'auto' }}>
          <table className="secret-table">
            <thead>
              <tr>
                <th>ID</th>
                <th>Название</th>
                <th>Статус</th>
              </tr>
            </thead>
            <tbody>
              {state.prizes.map((p) => (
                <tr key={p.id}>
                  <td>{p.packagingId}</td>
                  <td>
                    {p.name}
                    {p.isGuarantee ? ' ★' : ''}
                  </td>
                  <td>
                    <select
                      value={p.status}
                      onChange={(e) =>
                        updatePrizeStatus(p.id, e.target.value as typeof p.status)
                      }
                    >
                      <option value="planned">planned</option>
                      <option value="bought">bought</option>
                      <option value="wrapped">wrapped</option>
                      <option value="underTree">underTree</option>
                      <option value="delivered">delivered</option>
                    </select>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <div className="card admin-section">
        <h3>Backup</h3>
        <div className="row">
          <button type="button" className="btn btn-ghost" onClick={downloadBackup}>
            Скачать JSON
          </button>
          <button type="button" className="btn btn-ghost" onClick={() => fileRef.current?.click()}>
            Импорт JSON
          </button>
          <input
            ref={fileRef}
            type="file"
            accept="application/json"
            hidden
            onChange={async (e) => {
              const file = e.target.files?.[0]
              if (!file) return
              uploadBackup(await file.text())
            }}
          />
        </div>
      </div>

      <div className="card admin-section">
        <h3>Сброс</h3>
        <label className="field">
          <span>Введи СБРОС</span>
          <input value={resetWord} onChange={(e) => setResetWord(e.target.value)} />
        </label>
        <button
          type="button"
          className="btn btn-danger"
          disabled={resetWord !== 'СБРОС'}
          onClick={() => {
            resetGame()
            setResetWord('')
          }}
        >
          Сбросить игру
        </button>
      </div>
    </motion.div>
  )
}

function SecretMap() {
  const { state } = useGame()
  const prizeById = new Map(state.prizes.map((p) => [p.id, p]))

  return (
    <div className="card" style={{ padding: 12 }}>
      <div style={{ overflowX: 'auto' }}>
        <table className="secret-table">
          <thead>
            <tr>
              <th>Клетка</th>
              <th>Результат</th>
              <th>Коробка</th>
              <th>Название</th>
              <th>Открыта</th>
            </tr>
          </thead>
          <tbody>
            {state.cells.map((c) => {
              const prize = c.prizeId ? prizeById.get(c.prizeId) : null
              return (
                <tr key={c.coordinate}>
                  <td>{c.coordinate}</td>
                  <td>{c.outcome === 'hit' ? '🎁' : '· мимо'}</td>
                  <td>{prize?.packagingId ?? '—'}</td>
                  <td>{prize?.name ?? '—'}</td>
                  <td>{c.isRevealed ? 'да' : ''}</td>
                </tr>
              )
            })}
          </tbody>
        </table>
      </div>
    </div>
  )
}
