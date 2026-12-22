export type { Pair } from '../../localization/text'
import type { Pair } from '../../localization/text'
export const chapters = {
  access: ['Unauthorized Access', 'Unbefugter Zugriff'],
  files: ['Forgotten Files', 'Vergessene Dateien'],
  echo: ['Project Echo', 'Projekt Echo'],
  disconnect: ['Disconnect', 'Verbindung trennen'],
} satisfies Record<string, Pair>
export const endings = {
  escaped: ['Escaped', 'Entkommen'],
  trapped: ['Trapped', 'Gefangen'],
  truth: ['The Truth', 'Die Wahrheit'],
  failure: ['System Failure', 'Systemfehler'],
} satisfies Record<string, Pair>
export type Ending = keyof typeof endings
export type ContinuationTask = {
  id: string
  via: string
  phase: 'pause' | 'typing'
  ms: number
}
export type Run = {
  steps: { id: string; via: string }[]
  hint: number
  wrong?: string
  pending?: ContinuationTask
  // These optional leads are fixed at the Chapter 1 handoff.
  leads?: { photo: boolean; imprint: boolean }
  sources?: { id: string; at: number }[]
  picks?: Record<string, string>
  // Schema 5 already accepted these turns under the old evidence rules.
  legacySteps?: number
}
export type Turn =
  | { type: 'turn'; at: number; id: string }
  | { type: 'pinSource'; id: string }
  | { type: 'selectEvent'; at: number; group: string; id: string }
  | { type: 'nightDue'; event: ContinuationTask }
  | { type: 'nightSuspend'; event: ContinuationTask; ms: number }
export type Place = 'unknown' | 'mira' | 'notes' | 'mail'
export type Answer = { id: string; label: Pair; sent?: boolean; next: string; error?: Pair }
export type Scene = {
  place: Place
  body: Pair
  answers: Answer[]
  hints?: Pair[]
  title?: Pair
  advance?: number
  outgoing?: Pair
  beats?: Pair[]
  hesitation?: number
  ending?: Ending
  checkpoint?: string
}
export type Context = {
  old: (id: string) => boolean
  did: (id: string) => boolean
  tough: boolean
  photo: boolean
  imprint: boolean
}
export type Script = Record<string, Scene>
export const a = (id: string, en: string, de: string, next: string): Answer => ({
  id,
  label: [en, de],
  next,
})
export const say = (...args: Parameters<typeof a>): Answer => ({ ...a(...args), sent: true })
export const miss = (id: string, en: string, de: string, x: string, y: string): Answer => ({
  ...a(id, en, de, ''),
  error: [x, y],
})
export const scene = (
  place: Place,
  body: Pair,
  answers: Answer[],
  extra: Partial<Scene> = {},
): Scene => ({ place, body, answers, ...extra })
export const join = (...lines: Pair[]): Pair => [
  lines.map((x) => x[0]).join('\n'),
  lines.map((x) => x[1]).join('\n'),
]
export const fragment = (d: Context['did']): Pair =>
  d('words')
    ? ['Keep the light on.', 'Lass das Licht an.']
    : d('number')
      ? ['62/17', '62/17']
      : ['[   ] · Guest declined', '[   ] · Gast hat abgelehnt']
