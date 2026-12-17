import { it, expect, describe } from 'vitest'
import { validate } from '../investigation/validate'
import { documents, puzzles, evidence } from '../investigation/catalog'
import { done, has, locked, empty } from '../investigation/engine'
import { initial, transition, type GameState } from '../state/game'
import { load, save } from '../state/save'
import { execute } from '../core/terminal'
import { translator } from '../localization/text'
import { options, step } from '../narrative/engine'

describe('investigation authoring', () => {
  it('connects each gate to recoverable records on all routes', () => validate())
  it('rejects duplicate IDs, missing translations and unreachable dependencies', () => {
    const [a, b, c, d, ...rest] = puzzles
    expect(() => validate([...puzzles, a])).toThrow(/Duplicate/)
    expect(() => validate(puzzles, [...evidence, evidence[0]])).toThrow(/Duplicate/)
    expect(() => validate([{ ...a, title: ['X', ''] }, b, c, d, ...rest])).toThrow(/translation/)
    expect(() => validate([{ ...a, solutions: ['bad'] }, b, c, d, ...rest])).toThrow(/solution/)
    expect(() => validate([a, { ...b, needs: ['key'] }, c, d, ...rest])).toThrow(/Circular/)
    expect(() => validate([{ ...a, needs: ['call'] }, b, c, d, ...rest])).toThrow(/Unreachable/)
    expect(() => validate([a, b, { ...c, gate: 'absent' }, d, ...rest])).toThrow(/gate/)
    expect(() => validate(puzzles, evidence, documents.slice(1))).toThrow(/reference/)
    expect(() =>
      validate(
        puzzles,
        evidence,
        documents.map((d) => ({ ...d, archive: undefined })),
      ),
    ).toThrow(/recovery/)
    expect(() =>
      validate(
        puzzles,
        evidence.filter((c) => c.id !== 'train'),
      ),
    ).toThrow(/reference/)
  })
})
const start = transition(initial, { type: 'start' })
const travel = transition(transition(start, { type: 'collect', id: 'booking' }), {
  type: 'collect',
  id: 'train',
})
const unlock = { type: 'solve', id: 'wallet', answer: '62 08:32' } as const
const unlocked = transition(travel, unlock)
const read = (value: unknown) =>
  load(() => ({ getItem: () => JSON.stringify(value), setItem: () => {} }))
const reload = (s: GameState) => {
  const r = read({ ...s, version: 4 })
  expect(r.writable).toBe(true)
  expect(r.state).toEqual(s)
  return r.state
}
function advance(s: GameState) {
  while (s.story.pending) s = transition(s, { type: 'due', event: s.story.pending })
  return s
}
it('guards early guesses, future evidence and duplicate clippings', () => {
  expect(transition(start, unlock)).toBe(start)
  expect(transition(start, { type: 'collect', id: 'call' })).toBe(start)
  expect(transition(travel, { type: 'solve', id: 'extract', answer: 'issued' })).toBe(travel)
  expect(transition(travel, { type: 'collect', id: 'booking' })).toBe(travel)
  expect(locked(travel, 'Keycard.txt')).toBe(true)
  expect(locked(unlocked, 'Keycard.txt')).toBe(false)
  expect(done(unlocked.journal, 'reservation')).toBe(false)
})
it('never solves by retrying, persists hints, locks and localized notes', () => {
  let s = travel
  for (let i = 0; i < 8; i++) {
    s = transition(s, { ...unlock, answer: '000000' })
    s = transition(s, { type: 'hint', id: 'wallet' })
  }
  s = transition(s, { type: 'write', text: 'Fach?' })
  s = transition(s, { type: 'star', id: 'booking' })
  s = reload(transition(transition(s, { type: 'language', locale: 'de' }), { type: 'lock' }))
  expect(s.journal.progress.wallet).toEqual({ attempts: 8, hint: 3, done: false })
  expect(transition(s, unlock)).toBe(s)
  const opened = reload(transition(transition(s, { type: 'start' }), unlock))
  expect(opened.journal.progress.wallet?.done).toBe(true)
  expect(transition(opened, { type: 'reset' }).journal).toEqual(empty)
})
it('respects locks and deletion across Terminal, Mail archive and Notes', () => {
  const run = (s: GameState, cmd: string) =>
    execute(cmd + ' /Documents/Keycard.txt', '/', s, translator('en'))
  for (const cmd of ['inspect', 'cat'])
    expect(run(travel, cmd)).toEqual({ output: expect.stringContaining('Locked') })
  expect(run(unlocked, 'cat').output).toContain('23:41')
  expect(run(unlocked, 'inspect').collect).toBe('imprint')
  let s = transition(unlocked, { type: 'delete', id: 'Keycard.txt' })
  s = transition(transition(s, { type: 'delete', id: 'Aurora.webp' }), { type: 'empty' })
  expect(run(s, 'inspect').collect).toBeUndefined()
  expect(transition(s, { type: 'collect', id: 'photo' })).toBe(s)
  expect(
    has(reload(transition(s, { type: 'solve', id: 'extract', answer: 'issued' })).journal, 'key'),
  ).toBe(true)
})
it('blocks ungated replies and retains early evidence through a storage failure', () => {
  let s = advance(transition(unlocked, { type: 'collect', id: 'photo' }))
  for (const id of ['help', 'proof']) s = advance(transition(s, { type: 'reply', id }))
  expect(options(s.story, s.journal)).toEqual([])
  expect(transition(s, { type: 'reply', id: 'trace' })).toBe(s)
  expect(
    save(s, () => ({
      getItem: () => null,
      setItem: () => {
        throw Error()
      },
    })),
  ).toBe(false)
  s = transition(s, { type: 'solve', id: 'reservation', answer: 'day' })
  for (const id of ['trace', 'lost', 'stop']) s = advance(transition(s, { type: 'reply', id }))
  s = transition(transition(s, { type: 'collect', id: 'call' }), {
    type: 'solve',
    id: 'extract',
    answer: 'issued',
  })
  s = transition(s, { type: 'solve', id: 'timeline', answer: 'incoming' })
  expect(transition(s, { type: 'reply', id: 'spare' })).toBe(s)
  s = advance(reload(transition(s, { type: 'reply', id: 'window' })))
  expect(s.story.flags).toContain('window')
  expect(s.story.variables.threat).toBe(2)
  expect(s.story.log.some((m) => m.id === 'window.answer')).toBe(true)
})
it('migrates completed schema 3 without replaying new gates', () => {
  let p = { story: start.story, minute: start.minute }
  while (!p.story.checkpoint)
    p = step(
      p,
      p.story.pending
        ? { type: 'due', event: p.story.pending }
        : { type: 'reply', id: options(p.story)[0].id },
    )
  const { journal, ...old } = start
  const migrated = read({ ...old, ...p, version: 3 })
  expect(migrated.writable).toBe(true)
  expect(reload(migrated.state).story).toEqual(p.story)
  expect(has(migrated.state.journal, 'claim')).toBe(true)
})
it('protects invalid progress and timestamps', () => {
  for (const journal of [
    { ...empty, progress: { wallet: { attempts: 1, hint: 0, done: true } } },
    { ...empty, entries: [{ ...travel.journal.entries[0], minute: 0 }] },
    { ...empty, progress: { ghost: {} } },
  ]) {
    expect(read({ ...start, journal, version: 4 }).writable).toBe(false)
  }
})
it('continues a schema 3 prefix at the next gate, without inventing deductions', () => {
  let p = { story: start.story, minute: start.minute }
  while (p.story.node !== 'record' || p.story.pending) {
    p = step(
      p,
      p.story.pending
        ? { type: 'due', event: p.story.pending }
        : { type: 'reply', id: options(p.story)[1].id },
    )
  }
  const { journal, ...desktop } = start
  const migrated = read({ ...desktop, ...p, version: 3 })
  expect(migrated.writable).toBe(true)
  const s = reload(migrated.state)
  expect(s.journal.progress).toEqual({})
  expect(transition(s, { type: 'reply', id: 'read' })).toBe(s)
  expect(read({ ...s, journal: { ...s.journal, legacyChoices: 0 }, version: 4 }).writable).toBe(
    false,
  )
})
it('keeps already clipped optional evidence after a purge and localizes the same discovery', () => {
  const s = transition(start, { type: 'collect', id: 'photo' })
  const purged = transition(transition(s, { type: 'delete', id: 'Aurora.webp' }), { type: 'empty' })
  expect(reload(transition(purged, { type: 'language', locale: 'de' })).journal).toEqual(s.journal)
})
