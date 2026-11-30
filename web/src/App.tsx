import { useEffect, useRef } from 'react'
import { Atmosphere } from './components/Atmosphere'
import { ConfirmModal, GuaranteeModal, ResultModal } from './components/Modals'
import { MinigameSheet } from './components/minigames/MinigameSheet'
import { ResultBoundary } from './components/ResultBoundary'
import { SoundToggle } from './components/SoundToggle'
import { StagePlayButton } from './components/StagePlayButton'
import { StagePlayOverlay } from './components/StagePlayOverlay'
import { GameProvider, useGame } from './game/GameContext'
import { useStagePlayMode } from './hooks/useStageDirector'
import { AdminView } from './views/AdminView'
import { FinaleView } from './views/FinaleView'
import { HomeView } from './views/HomeView'
import { MinigamesTestView } from './views/MinigamesTestView'
import { isAfterEnd } from './lib/dates'

function Shell() {
  const { view, setView, loading, state, today, clearLastResult } = useGame()
  const stagePlay = useStagePlayMode()
  const booted = useRef(false)

  // Первый заход: админ / песочница мини-игр / поле.
  useEffect(() => {
    if (booted.current) return
    booted.current = true

    const hash = window.location.hash.replace(/^#\/?/, '')
    const params = new URLSearchParams(window.location.search)
    const wantsAdmin = hash === 'admin' || params.has('admin')
    const wantsMinigames =
      hash === 'minigames' || hash === 'games' || params.has('minigames') || params.has('games')

    if (wantsMinigames) {
      setView('minigames')
      return
    }

    if (wantsAdmin || !state.config.setupComplete) {
      setView('admin')
      return
    }

    // Финал только на реальной дате после сезона, не в тест-режиме
    if (!state.config.debugDate && isAfterEnd(today, state.config.endDate)) {
      setView('finale')
      return
    }

    setView('home')
  }, [setView, state.config.setupComplete, state.config.debugDate, today, state.config.endDate])

  if (loading) {
    return (
      <div className="app-shell" style={{ display: 'grid', placeItems: 'center' }}>
        <p className="display" style={{ fontSize: 28 }}>
          Собираем сцену…
        </p>
      </div>
    )
  }

  return (
    <>
      {!stagePlay && (
        <div
          className={`app-shell${view === 'home' || view === 'minigames' ? ' app-shell-play' : ''}`}
        >
          {view === 'home' && <HomeView />}
          {view === 'admin' && <AdminView />}
          {view === 'finale' && <FinaleView />}
          {view === 'minigames' && <MinigamesTestView />}
        </div>
      )}

      {view !== 'admin' && !stagePlay && <SoundToggle />}
      {view === 'home' && !stagePlay && <StagePlayButton />}
      <StagePlayOverlay />

      {!stagePlay && view !== 'minigames' && <MinigameSheet />}
      {!stagePlay && <ConfirmModal />}
      {!stagePlay && (
        <ResultBoundary onReset={clearLastResult}>
          <ResultModal />
        </ResultBoundary>
      )}
      <GuaranteeModal />
    </>
  )
}

export default function App() {
  return (
    <GameProvider>
      <Atmosphere />
      <Shell />
    </GameProvider>
  )
}
