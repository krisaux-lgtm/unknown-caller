import type { wallpapers, FileId } from './files'
import type { Notice } from './messages'

export type Locale = 'en' | 'de'
export type GameEvent =
  | { type: 'start' }
  | { type: 'lock' }
  | { type: 'language'; locale: Locale }
  | { type: 'reset' }
  | { type: 'clock'; minute: number }
  | { type: 'preference'; key: 'motion' | 'flashing'; value: boolean }
  | { type: 'volume'; value: number }
  | { type: 'wallpaper'; value: keyof typeof wallpapers }
  | { type: 'delete' | 'restore'; id: FileId }
  | { type: 'empty' }
  | { type: 'read'; id: string }
  | { type: 'notify'; notice: Notice }
  | { type: 'dismiss' | 'seen'; id: string }
  | { type: 'seenAll' }
