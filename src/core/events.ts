import type { Action } from '../narrative/engine'
import type { Scheduled } from '../narrative/model'
import type { wallpapers, FileId } from './files'
import type { Notice } from './messages'

export type Locale = 'en' | 'de'
export type GameEvent =
  | import('../investigation/engine').InvestigationEvent
  | import('../narrative/night/model').Turn
  | { type: 'newGame' }
  | Action
  | { type: 'suspend'; event: Scheduled; ms: number }
  | { type: 'start' }
  | { type: 'lock' }
  | { type: 'language'; locale: Locale }
  | { type: 'reset' }
  | { type: 'clock'; minute: number }
  | { type: 'preference'; key: 'motion' | 'flashing' | 'fastDialogue'; value: boolean }
  | { type: 'volume'; value: number }
  | { type: 'wallpaper'; value: keyof typeof wallpapers }
  | { type: 'delete' | 'restore'; id: FileId }
  | { type: 'empty' }
  | { type: 'read'; id: string }
  | { type: 'notify'; notice: Notice }
  | { type: 'dismiss' | 'seen'; id: string }
  | { type: 'seenAll' }
