import type { GameEvent, Locale } from '../core/events'
import { available, type Disk, type wallpapers } from '../core/files'
import { notices, type Notice } from '../core/messages'

export type GameState = Readonly<
  Disk & {
    screen: 'boot' | 'desktop'
    locale: Locale
    minute: number
    wallpaper: keyof typeof wallpapers
    volume: number
    motion: boolean
    flashing: boolean
    unread: string[]
    history: Notice[]
  }
>

export const initial: GameState = {
  screen: 'boot',
  locale: 'en',
  minute: 23 * 60 + 47,
  wallpaper: 'lake',
  volume: 65,
  motion: false,
  flashing: false,
  trash: [],
  erased: [],
  unread: ['mira', 'photo', 'leo', 'walk'],
  history: notices,
}

export function transition(state: GameState, event: GameEvent): GameState {
  switch (event.type) {
    case 'language':
      return { ...state, locale: event.locale }
    case 'start':
      return { ...state, screen: 'desktop' }
    case 'lock':
      return { ...state, screen: 'boot' }
    case 'reset':
      return initial
    case 'clock':
      return Number.isInteger(event.minute) && event.minute >= 0 && event.minute < 1440
        ? { ...state, minute: event.minute }
        : state
    case 'volume':
      return Number.isInteger(event.value) && event.value >= 0 && event.value <= 100
        ? { ...state, volume: event.value }
        : state
    case 'wallpaper':
      return { ...state, wallpaper: event.value }
    case 'preference':
      return { ...state, [event.key]: event.value }
    case 'delete':
      return available(state, event.id) ? { ...state, trash: [...state.trash, event.id] } : state
    case 'restore':
      return { ...state, trash: state.trash.filter((id) => id !== event.id) }
    case 'empty':
      return { ...state, erased: [...state.erased, ...state.trash], trash: [] }
    case 'read':
      return {
        ...state,
        unread: state.unread.filter((id) => id !== event.id),
        history: state.history.map((n) => (n.target === event.id ? { ...n, read: true } : n)),
      }
    case 'notify':
      return {
        ...state,
        history: [event.notice, ...state.history.filter((n) => n.id !== event.notice.id)],
      }
    case 'dismiss':
      return { ...state, history: state.history.filter((n) => n.id !== event.id) }
    case 'seen':
    case 'seenAll':
      return {
        ...state,
        history: state.history.map((n) =>
          event.type === 'seenAll' || n.id === event.id ? { ...n, read: true } : n,
        ),
      }
  }
}
