import { stageDirector } from '../lib/stageDirector'
import { useStagePlayMode } from '../hooks/useStageDirector'
import { gameAudio } from '../lib/audio'

export function StagePlayButton() {
  const play = useStagePlayMode()
  if (play) return null

  return (
    <button
      type="button"
      className="stage-play-btn"
      aria-label="Поиграть с фоном"
      title="Поиграть с фоном"
      onClick={() => {
        void gameAudio.unlock()
        stageDirector.setPlayMode(true)
      }}
    >
      ❄
    </button>
  )
}
