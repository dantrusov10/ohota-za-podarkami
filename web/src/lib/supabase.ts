import { createClient, type SupabaseClient } from '@supabase/supabase-js'
import type { GameState } from '../game/types'

const url = import.meta.env.VITE_SUPABASE_URL as string | undefined
const key = import.meta.env.VITE_SUPABASE_ANON_KEY as string | undefined

export const supabaseEnabled = Boolean(url && key)

let client: SupabaseClient | null = null

export function getSupabase(): SupabaseClient | null {
  if (!supabaseEnabled) return null
  if (!client) client = createClient(url!, key!)
  return client
}

/** Single-row sync table `game_state` with column `payload` jsonb, id=1 */
export async function pullRemoteState(): Promise<GameState | null> {
  const sb = getSupabase()
  if (!sb) return null
  const { data, error } = await sb.from('game_state').select('payload').eq('id', 1).maybeSingle()
  if (error) {
    console.warn('Supabase pull failed', error.message)
    return null
  }
  return (data?.payload as GameState) ?? null
}

export async function pushRemoteState(state: GameState): Promise<void> {
  const sb = getSupabase()
  if (!sb) return
  const { error } = await sb.from('game_state').upsert({
    id: 1,
    payload: state,
    updated_at: new Date().toISOString(),
  })
  if (error) console.warn('Supabase push failed', error.message)
}
