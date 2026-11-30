import { useSyncExternalStore } from 'react'
import { stageDirector, type StageHeroInstance, type StageSeek } from '../lib/stageDirector'

function subscribe(cb: () => void) {
  return stageDirector.subscribe(cb)
}

export function useStagePlayMode() {
  return useSyncExternalStore(
    subscribe,
    () => stageDirector.playMode,
    () => false,
  )
}

export function useStageSeek(): StageSeek | null {
  return useSyncExternalStore(
    subscribe,
    () => stageDirector.seek,
    () => null,
  )
}

export function useStageHeroes(): StageHeroInstance[] {
  return useSyncExternalStore(
    subscribe,
    () => stageDirector.heroes,
    () => stageDirector.heroes,
  )
}
