import type { GameEvent, Locale } from '../core/events'

export type GameState = Readonly<{
  screen: 'boot' | 'desktop'
  locale: Locale
}>

export const initial: GameState = { screen: 'boot', locale: 'en' }

export function transition(state: GameState, event: GameEvent): GameState {
  switch (event.type) {
    case 'language': return {...state, locale:event.locale}
    case 'start': return {...state, screen:'desktop'}
    case 'lock': return {...state, screen:'boot'}
  }
}
