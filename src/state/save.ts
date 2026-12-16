import { initial, type GameState } from './game'

export const key = 'unknown-caller.save'
type StorageAccess = () => Pick<Storage,'getItem'|'setItem'>
const browser: StorageAccess = () => window.localStorage

export function load(access = browser) {
  try {
    const raw = access().getItem(key)
    if (raw === null) return {state: initial, writable:true}
    const data = JSON.parse(raw)
    if (data?.version === 1 &&
        (data.screen === 'desktop' || data.screen === 'boot') &&
        (data.locale === 'en' || data.locale === 'de')) {
      const state: GameState = {screen:data.screen, locale:data.locale}
      return {state, writable:true}
    }
  } catch {
    // Invalid JSON and blocked storage both fall back to memory.
  }
  return {state:initial, writable:false}
}

export function save(state: GameState, access = browser) {
  try {
    access().setItem(key, JSON.stringify({version:1, ...state}))
    return true
  } catch {
    return false
  }
}
