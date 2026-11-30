import { useEffect, useState, useSyncExternalStore } from 'react'
import { stageDirector, type StageSeek } from '../lib/stageDirector'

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

/** Для R3F внутрихуков React 18 sync store */
export function useStageSeekVersion() {
  const [v, setV] = useState(0)
  useEffect(() => stageDirector.subscribe(() => setV((n) => n + 1)), [])
  return v
}
