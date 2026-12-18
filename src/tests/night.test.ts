import { it, expect } from 'vitest'
import legacy from '../../e2e/fixtures/schema3.json'
import { options } from '../narrative/engine'
import { initial, transition, type GameState } from '../state/game'
import { load } from '../state/save'
import { checkScene, validateNight } from '../narrative/night/validate'
import { timeline, mail } from '../narrative/night/runtime'
import { available, resolve } from '../core/files'
import { delivered } from '../narrative/night/records'
import { endings, scene, a } from '../narrative/night/model'
const read = (data: unknown) =>
  load(() => ({ getItem: () => JSON.stringify(data), setItem: () => {} }))
const prefix = read(legacy).state
const row = (s: GameState) => timeline(s).at(-1)
const choose = (s: GameState, id: string) =>
  transition(s, { type: 'turn', id, at: s.story.run?.steps.length ?? 0 })
it('validates future routing states with and without optional evidence', () => {
  for (const evidence of [true, false]) {
    const count = validateNight({
      old: (x) => x === 'read',
      did: () => false,
      photo: evidence,
      imprint: evidence,
      tough: false,
    })
    expect(count).toBeGreaterThan(100)
  }
})
it('rejects broken scenes', () => {
  const s = scene('notes', ['a', 'b'], [a('id', 'go', 'los', 'next')])
  for (const patch of [
    { answers: [] },
    { body: ['a', ''] as const },
    { ending: 'truth' as const },
    { answers: [...s.answers, ...s.answers] },
  ])
    expect(() => checkScene('test', { ...s, ...patch })).toThrow()
})
const plans = [
  [
    'escaped',
    'decline nothing quiet hide later past protect defer go relieve back inspect reopen back correct attached free',
  ],
  [
    'trapped',
    'words keep show later cup convince defer yesWitness take relieve accept box answerCall',
  ],
  [
    'truth',
    'number contact soft margins matched blank clean audit prepared wash destination submit acknowledge unfold',
  ],
  [
    'failure',
    'nothing quiet hide later past protect defer inspect reopen back inspect reopen discard recover',
  ],
  [
    'escaped',
    'number quiet hide later blank convince audit matched manual prepared yesWitness destination back correct signed free',
  ],
  [
    'truth',
    'nothing quiet hide later past protect defer lateAudit matched manual prepared destination submit acknowledge unfold',
  ],
] as const
for (const [ending, plan] of plans)
  it('round trips every prefix · ' + plan, () => {
    const queue = plan.split(' ')
    let s = prefix
    expect(s.story.checkpoint?.id).toBe('message.end')
    expect(available(s, 'Strip.txt')).toBe(false)
    for (let n = 0; n < 85 && !row(s)?.ending; n++) {
      const before = row(s)
      if (before?.hints) {
        const bad = before.answers.find((a) => a.error)!
        s = choose(s, bad.id)
        for (let h = 1; h <= 3; h++) s = choose(s, 'hint')
        expect(read({ ...s, version: 5 }).state.story.run).toEqual(s.story.run)
      }
      const replies = before?.answers.filter((a) => !a.error) ?? []
      const id = replies.some((a) => a.id === queue[0])
        ? queue.shift()!
        : (replies[0]?.id ?? 'continue')
      const stale = { type: 'turn' as const, id, at: n }
      const next = transition(s, stale)
      expect(next).not.toBe(s)
      expect(transition(next, stale)).toBe(next)
      s = next
      const r = row(s)!
      checkScene(r.id, r)
      if (r.id === 'strip') {
        expect(mail(timeline(s)).some((l) => l.attachment === 'Strip.txt')).toBe(true)
        s = transition(transition(s, { type: 'delete', id: 'Strip.txt' }), { type: 'empty' })
        expect(resolve(s, '/Documents/Archive', 'Strip.txt')).toBeUndefined()
        expect(delivered(s.story.run, 'Strip.txt')).toBe(true)
      }
      if (['warning', 'terms', 'destination', 'console'].includes(r.id)) {
        expect(choose(s, 'finish')).toBe(s)
        expect(transition(s, { type: 'newGame' })).toBe(s)
      }
      const restored = read({ ...s, version: 5 })
      expect(restored.writable, r.id).toBe(true)
      expect(restored.state).toEqual(s)
      s = restored.state
    }
    expect(queue).toEqual([])
    expect(row(s)?.ending).toBe(ending)
    expect(
      timeline(s)
        .filter((r) => r.checkpoint)
        .map((r) => r.checkpoint),
    ).toEqual(['chapter2.end', 'chapter3.end', 'chapter4.end'])
    for (const id of Object.keys(endings)) {
      const steps = [...s.story.run!.steps.slice(0, 1), { id, via: 'finish' }]
      expect(
        read({ ...s, story: { ...s.story, run: { steps, hint: 0 } }, version: 5 }).writable,
      ).toBe(false)
    }
    const reset = transition(transition(s, { type: 'language', locale: 'de' }), { type: 'newGame' })
    expect(reset.locale).toBe('de')
    expect(reset.story.node).toBe(null)
  })
it('preserves a completed schema 4 prefix and disallows future mail and stale handoffs', () => {
  const j = {
    ...prefix.journal,
    notes: 'Private',
    entries: prefix.journal.entries.map((x) => ({ ...x, star: true })),
  }
  const data = { ...prefix, journal: j, version: 4, erased: ['Aurora.webp', 'Keycard.txt'] }
  const migrated = read(data)
  expect(migrated.writable).toBe(true)
  expect(choose(migrated.state, 'continue').journal).toEqual(j)
  expect(read({ ...data, erased: ['Index.txt'] }).writable).toBe(false)
  expect(read({ ...data, story: choose(prefix, 'continue').story }).writable).toBe(false)
})
it('continues a schema 4 investigation and preserves its actual midnight journal', () => {
  let s = transition(initial, { type: 'start' })
  const migrate = () => {
    const migrated = read({ ...s, version: 4 })
    expect(migrated.writable).toBe(true)
    expect(migrated.state).toEqual(s)
    s = migrated.state
  }
  migrate()
  while (!s.story.checkpoint) {
    const event = s.story.pending
    if (event) {
      s = transition(s, { type: 'due', event })
      continue
    }
    if (s.story.node === 'sound') {
      migrate()
      s = transition(s, { type: 'collect', id: 'booking' })
      s = transition(s, { type: 'collect', id: 'train' })
      s = transition(s, { type: 'solve', id: 'reservation', answer: 'day' })
    }
    if (s.story.node === 'record') {
      migrate()
      s = transition(s, { type: 'solve', id: 'wallet', answer: '620832' })
      s = transition(s, { type: 'solve', id: 'extract', answer: 'issued' })
      s = transition(s, { type: 'collect', id: 'call' })
      s = transition(s, { type: 'solve', id: 'timeline', answer: 'incoming' })
    }
    s = transition(s, { type: 'reply', id: options(s.story, s.journal)[0].id })
  }
  s = transition(s, { type: 'write', text: 'My copy' })
  s = transition(s, { type: 'star', id: 'key' })
  s = transition(transition(s, { type: 'delete', id: 'Aurora.webp' }), { type: 'empty' })
  migrate()
  const later = choose(s, 'continue')
  expect(later.journal).toEqual(s.journal)
  expect(later.erased).toEqual(s.erased)
  expect(choose(later, 'continue')).toBe(later)
  expect(read({ ...later, version: 5 }).state).toEqual(later)
})
