import type { Locale } from '../core/events'

type Labels = Record<'start' | 'lock' | 'ready' | 'active' | 'memory' | 'date', string>
export const text: Record<Locale, Labels> = {
  en: {
    start: 'Boot system',
    lock: 'Lock session',
    ready: 'System ready',
    active: 'Session active',
    memory: 'Saving unavailable',
    date: 'Friday, October 17',
  },
  de: {
    start: 'System starten',
    lock: 'Sitzung sperren',
    ready: 'System bereit',
    active: 'Sitzung aktiv',
    memory: 'Speichern nicht verfügbar',
    date: 'Freitag, 17. Oktober',
  },
}

export type Pair = readonly [string, string]
export const translator = (locale: Locale) => (en: string, de: string) =>
  locale === 'de' ? de : en
export type Translate = ReturnType<typeof translator>
export const names = {
  messenger: ['Messenger', 'Messenger'],
  files: ['File Explorer', 'Dateimanager'],
  mail: ['Mail', 'E-Mail'],
  terminal: ['Terminal', 'Terminal'],
  settings: ['Settings', 'Einstellungen'],
  bin: ['Recycle Bin', 'Papierkorb'],
  image: ['Image Viewer', 'Bildanzeige'],
  document: ['Text Viewer', 'Textanzeige'],
  notes: ['Notes', 'Notizen'],
} satisfies Record<string, Pair>
export type App = keyof typeof names
export const apps = Object.keys(names) as App[]
export const formatTime = (minutes: number) =>
  [Math.floor(minutes / 60), minutes % 60].map((n) => String(n).padStart(2, '0')).join(':')
export const storyDate = (locale: Locale, day: number) =>
  day === 0 ? text[locale].date : translator(locale)('Saturday, October 18', 'Samstag, 18. Oktober')
