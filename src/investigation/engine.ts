import { timeline } from '../narrative/night/runtime'
import {
  clue,
  documentFor,
  puzzles,
  puzzle,
  type Clue,
  type PuzzleId,
  type Puzzle,
} from './catalog'
import type { Story } from '../narrative/model'
import type { GameState } from '../state/game'
import { available, type FileId } from '../core/files'

export type Discovery = {
  id: Clue
  minute: number
  day: number
  star: boolean
  via: 'source' | 'terminal'
}
export type PuzzleState = { attempts: number; done: boolean; hint: number }
export type Journal = {
  legacyChoices?: number
  entries: Discovery[]
  notes: string
  progress: Partial<Record<PuzzleId, PuzzleState>>
}
export const empty: Journal = { entries: [], notes: '', progress: {} }
export type InvestigationEvent =
  | { type: 'collect'; id: Clue; via?: 'terminal' }
  | { type: 'star'; id: Clue }
  | { type: 'write'; text: string }
  | { type: 'hint'; id: PuzzleId }
  | { type: 'solve'; id: PuzzleId; answer: string }

export const has = (j: Journal, id: Clue) => j.entries.some((e) => e.id === id)
export const done = (j: Journal, id: PuzzleId) => !!j.progress[id]?.done
export function locked(disk: { journal?: Journal }, file: FileId) {
  const lock = documentFor(file)?.lock
  return !!lock && !done(disk.journal ?? empty, lock)
}
export function migrateJournal(s: Story): Journal {
  const log = s.log.find((m) => m.id === 'extension')
  return log
    ? {
        ...empty,
        legacyChoices: s.choices.length,
        entries: [{ id: 'claim', via: 'source', day: log.day, minute: log.minute, star: false }],
      }
    : empty
}
export const gate = (story: Story, j: Journal) =>
  !story.pending && puzzles.find((p) => p.gate === story.node && !done(j, p.id))
export const ready = (j: Journal, p: Puzzle) =>
  (!p.previous || done(j, p.previous)) && p.needs.every((id) => has(j, id))
export function objective({ story, journal: j }: GameState) {
  if (story.checkpoint) return
  if (!done(j, 'reservation')) return puzzle('reservation')
  if (!done(j, 'wallet')) return puzzle('wallet')
  if (!done(j, 'timeline') && (story.receipt || !has(j, 'key'))) return puzzle('timeline')
}
export function dialoguePuzzle(story: Story, j: Journal) {
  return puzzles.find(
    (p) =>
      p.kind === 'dialogue' &&
      p.after === story.node &&
      !story.pending &&
      ready(j, p) &&
      !done(j, p.id),
  )
}
export function recordReply(s: Story, j: Journal, id: string) {
  const p = dialoguePuzzle(s, j)
  if (!p || !p.solutions.includes(id)) return j
  const hint = j.progress[p.id]?.hint ?? 0
  return { ...j, progress: { ...j.progress, [p.id]: { hint, attempts: 1, done: true } } }
}
export function discoverable(s: Story, j: Journal, id: Clue) {
  const c = clue(id)
  return (
    !!c &&
    (!c.extraction || done(j, c.extraction)) &&
    (!c.requires || done(j, c.requires)) &&
    (!c.after || s.log.some((x) => x.id === c.after))
  )
}
export function investigate(state: GameState, e: InvestigationEvent): Journal {
  const { journal: j, story } = state
  switch (e.type) {
    case 'write':
      return e.text.length <= 4000 ? { ...j, notes: e.text } : j
    case 'star':
      return { ...j, entries: j.entries.map((x) => (x.id === e.id ? { ...x, star: !x.star } : x)) }
    case 'collect': {
      if (has(j, e.id) || !discoverable(story, j, e.id)) return j
      const doc = documentFor(clue(e.id).source.target)
      if (doc && !available(state, doc.id) && (!doc.archive || e.via)) return j
      return {
        ...j,
        entries: [
          ...j.entries,
          { id: e.id, star: false, minute: state.minute, day: story.day, via: e.via ?? 'source' },
        ],
      }
    }
    default: {
      const p = puzzle(e.id)
      const old = j.progress[e.id] ?? { attempts: 0, done: false, hint: 0 }
      if (
        !p ||
        old.done ||
        (p.previous && !done(j, p.previous)) ||
        (p.after && !story.log.some((m) => m.id === p.after))
      )
        return j
      let next: PuzzleState
      if (e.type === 'hint') next = { ...old, hint: Math.min(3, old.hint + 1) }
      else {
        if (p.kind === 'dialogue' || !ready(j, p)) return j
        const answer = p.kind === 'password' ? e.answer.replace(/[\s:]/g, '') : e.answer
        next = { ...old, attempts: old.attempts + 1, done: p.solutions.includes(answer) }
      }
      const journal = { ...j, progress: { ...j.progress, [p.id]: next } }
      return p.collect && next.done
        ? investigate({ ...state, journal }, { type: 'collect', id: p.collect })
        : journal
    }
  }
}
export function validJournal(j: Journal, s: Story) {
  if (
    !j ||
    typeof j.notes !== 'string' ||
    j.notes.length > 4000 ||
    !Array.isArray(j.entries) ||
    !j.progress ||
    typeof j.progress !== 'object' ||
    Array.isArray(j.progress)
  )
    return false
  const legacy = j.legacyChoices ?? 0
  if (!Number.isInteger(legacy) || legacy < 0 || legacy > s.choices.length) return false
  for (const p of puzzles)
    if (
      p.kind === 'dialogue' &&
      done(j, p.id) !== s.choices.slice(legacy).some((id) => p.solutions.includes(id))
    )
      return false
  const stamps = new Set(s.log.map((m) => m.day * 1440 + m.minute))
  for (const row of timeline({ story: s, journal: j })) stamps.add(row.day * 1440 + row.minute)
  stamps.add(s.start)
  return (
    puzzles.every((p) => !p.collect || done(j, p.id) === has(j, p.collect)) &&
    has(j, 'claim') === s.log.some((m) => m.id === 'extension') &&
    new Set(j.entries.map((x) => x.id)).size === j.entries.length &&
    j.entries.every(
      (x) =>
        discoverable(s, j, x.id) &&
        typeof x.star === 'boolean' &&
        ['source', 'terminal'].includes(x.via) &&
        Number.isInteger(x.minute) &&
        x.minute >= 0 &&
        x.minute < 1440 &&
        Number.isInteger(x.day) &&
        stamps.has(x.day * 1440 + x.minute),
    ) &&
    Object.entries(j.progress).every(([id, x]) => {
      const p = puzzle(id as PuzzleId)
      return (
        p &&
        x &&
        typeof x.done === 'boolean' &&
        Number.isSafeInteger(x.attempts) &&
        x.attempts >= Number(x.done) &&
        Number.isInteger(x.hint) &&
        x.hint >= 0 &&
        x.hint <= 3 &&
        (!x.attempts || ready(j, p)) &&
        (!p.previous || done(j, p.previous)) &&
        (!p.after || s.log.some((m) => m.id === p.after))
      )
    })
  )
}
