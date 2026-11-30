import { gameAudio } from '../lib/audio'
import { stageDirector } from '../lib/stageDirector'
import { useStageHeroes, useStagePlayMode } from '../hooks/useStageDirector'

export function StagePlayOverlay() {
  const play = useStagePlayMode()
  const heroes = useStageHeroes()
  if (!play) return null

  const snowmen = heroes.filter((h) => h.kind === 'snowman').length
  const deer = heroes.filter((h) => h.kind === 'reindeer').length

  return (
    <div
      className="stage-play-overlay"
      onPointerDown={(e) => {
        if ((e.target as HTMLElement).closest('button')) return
        void gameAudio.unlock()
        gameAudio.playTap()
        stageDirector.handleScreenTap(e.clientX, e.clientY)
      }}
    >
      <div className="stage-play-hud">
        <p className="stage-play-hint">Земля — герои бегут · Небо — летит Дед Мороз</p>
        <div className="stage-play-actions">
          <button
            type="button"
            className="btn btn-ghost"
            onClick={(e) => {
              e.stopPropagation()
              stageDirector.addHero('snowman')
              gameAudio.playSelect()
            }}
          >
            + Снеговик ({snowmen})
          </button>
          <button
            type="button"
            className="btn btn-ghost"
            onClick={(e) => {
              e.stopPropagation()
              stageDirector.addHero('reindeer')
              gameAudio.playSelect()
            }}
          >
            + Олень ({deer})
          </button>
        </div>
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
