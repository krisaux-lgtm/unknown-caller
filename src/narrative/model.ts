import type { App, Pair } from '../localization/text'

export const variables = { trust: 0, suspicion: 0, defiance: 0, threat: 0, information: 0 }
export type Variables = typeof variables
export type Condition = { flag: string } | { variable: keyof Variables; atLeast: number }
export type Effects = { set?: string[]; add?: Partial<Variables> }
export type Character = { id: string; name: Pair }
export type Conversation = { id: string; participant: string }
export type Scene = { id: string; title: Pair }
export type Branch = { when: Condition; next: string }
export type Choice = Effects & {
  id: string
  body: Pair
  next: string
  when?: Condition
  evidence?: import('../investigation/catalog').Clue
  silent?: boolean
}
export type ApplicationEvent =
  { type: 'mail'; id: 'slip' } | { type: 'open'; app: App; target?: string }
export type Checkpoint = { id: string; chapter: string }
export type ChapterTransition = { checkpoint: string; nextChapter?: string }
export type EndingCondition = { id: string; requires: Condition[] }
export type Incoming = {
  speaker: string
  body: Pair
  delay: number
  typing: number
  notify?: boolean
}
export type Node = Incoming &
  Effects & {
    id: string
    scene: string
    conversation: string
    advance?: number
    application?: ApplicationEvent
    optional?: boolean
    choices?: Choice[]
    branches?: Branch[]
    next?: string
    complete?: ChapterTransition
  }
export type Chapter = {
  id: string
  title: Pair
  scenes: Scene[]
  characters: Character[]
  conversations: Conversation[]
  entry: string
  nodes: Node[]
}
export type Scheduled = { id: string; phase: 'pause' | 'typing'; ms: number }
export type Entry = { id: string; conversation: string; minute: number; day: number; mine: boolean }
export type Story = {
  run?: import('./night/model').Run
  chapter: string
  scene: string
  node: string | null
  pending: Scheduled | null
  variables: Variables
  flags: string[]
  choices: string[]
  log: Entry[]
  start: number
  day: number
  receipt: { minute: number; day: number } | null
  checkpoint: Checkpoint | null
}
