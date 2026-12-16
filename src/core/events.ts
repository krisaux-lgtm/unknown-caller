export type Locale = 'en' | 'de'
export type GameEvent =
  | { type: 'start' }
  | { type: 'lock' }
  | { type: 'language', locale: Locale }
