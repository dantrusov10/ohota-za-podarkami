import { gameAudio } from '../lib/audio'
import { stageDirector } from '../lib/stageDirector'
import { useStagePlayMode } from '../hooks/useStageDirector'

export function StagePlayOverlay() {
  const play = useStagePlayMode()
  if (!play) return null

  return (
    <div
      className="stage-play-overlay"
      onPointerDown={(e) => {
        if ((e.target as HTMLElement).closest('button')) return
        void gameAudio.unlock()
        gameAudio.playTap()
        stageDirector.seekFromScreen(e.clientX, e.clientY)
      }}
    >
      <div className="stage-play-hud">
        <p className="stage-play-hint">Тапни — снеговик или олень прибегут</p>
        <button
          type="button"
          className="btn btn-primary stage-play-exit"
          onClick={(e) => {
            e.stopPropagation()
            stageDirector.setPlayMode(false)
          }}
        >
          Вернуться к игре
        </button>
      </div>
    </div>
  )
}
