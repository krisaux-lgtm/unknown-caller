import { comparisons } from '../narrative/night/comparison'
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
const due = (s: GameState) =>
  transition(s, { type: 'nightDue', event: s.story.run!.pending! })
const deliver = (s: GameState) => s.story.run?.pending ? due(due(s)) : s
const pin = (s: GameState, id: string) => transition(s, { type: 'pinSource', id })
const select = (s: GameState, group: string, id: string) =>
  transition(s, { type: 'selectEvent', group, id, at: s.story.run!.steps.length })

function collectSources(s: GameState, id: string) {
  return (comparisons[id]?.sources ?? []).reduce(pin, s)
}
function selectSolution(s: GameState, id: string) {
  for (const [group, selection] of Object.entries(comparisons[id]?.link ?? {})) {
    s = select(s, group, selection)
  }
  return s
}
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
      if (before) s = collectSources(s, before.id)
      if (before?.hints) {
        const bad = before.answers.find((a) => a.error)
        if (bad) s = choose(s, bad.id)
        for (let h = 1; h <= 3; h++) s = choose(s, 'hint')
        expect(read({ ...s, version: 6 }).state.story.run).toEqual(s.story.run)
      }
      if (before) s = selectSolution(s, before.id)
      const replies = before?.answers.filter((a) => !a.error) ?? []
      const id = replies.some((a) => a.id === queue[0])
        ? queue.shift()!
        : (replies[0]?.id ?? 'continue')
      const stale = { type: 'turn' as const, id, at: n }
      const next = transition(s, stale)
      expect(next).not.toBe(s)
      expect(transition(next, stale)).toBe(next)
      s = deliver(next)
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
      const restored = read({ ...s, version: 6 })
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
        read({ ...s, story: { ...s.story, run: { steps, hint: 0 } }, version: 6 }).writable,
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
  expect(read({ ...later, version: 6 }).state).toEqual(later)
})

it('resumes a queued reply through suspension, reload and lock exactly once', () => {
  let s = deliver(choose(prefix, 'continue'))
  const accepted = choose(s, 'decline')
  expect(accepted.story.run?.pending?.via).toBe('decline')
  expect(choose(accepted, 'shield')).toBe(accepted)
  expect(row(accepted)?.id).toBe('handoff')
  s = due(accepted)
  const task = s.story.run!.pending!
  expect(task.phase).toBe('typing')
  s = transition(s, { type: 'nightSuspend', event: task, ms: 291 })
  expect(transition(s, { type: 'nightDue', event: task })).toBe(s)
  s = transition(s, { type: 'preference', key: 'fastDialogue', value: true })
  s = transition(s, { type: 'lock' })
  const restored = read({ ...s, version: 6 })
  expect(restored.writable).toBe(true)
  expect(restored.state.story.run?.pending?.ms).toBe(291)
  expect(restored.state.fastDialogue).toBe(true)
  expect(due(restored.state)).toBe(restored.state)
  const unlocked = transition(restored.state, { type: 'start' })
  const after = due(unlocked)
  expect(row(after)?.id).toBe('lower')
  expect(after.story.run!.steps.filter((step) => step.via === 'decline')).toHaveLength(1)
  expect(transition(after, { type: 'nightDue', event: unlocked.story.run!.pending! })).toBe(after)
  expect(after.history.filter((notice) => notice.target === 'unknown')).toHaveLength(1)
})

it('requires earned evidence in either order and preserves comparison work across language and reload', () => {
  let s = prefix
  expect(pin(s, 'Strip.txt')).toBe(s)
  while (row(s)?.id !== 'route') s = deliver(choose(s, row(s)?.answers[0].id ?? 'continue'))
  expect(choose(s, 'desk17')).toBe(s)
  for (const id of ['guest', 'Cover.txt', 'correction']) s = pin(s, id)
  expect(choose(s, 'cabin').story.run?.wrong).toBe('cabin')
  while (row(s)?.id !== 'align') {
    const current = row(s)!
    s = deliver(choose(s, current.answers.find((a) => !a.error)!.id))
  }
  s = collectSources(s, 'align')
  s = select(select(s, 'tape', 'chair'), 'strip', 'pickup')
  const attempted = choose(s, 'knock')
  expect(attempted.story.run?.wrong).toBe('selection')
  s = transition(attempted, { type: 'language', locale: 'de' })
  const restored = read({ ...s, version: 6 })
  expect(restored.writable).toBe(true)
  expect(restored.state.story.run?.picks).toEqual({ tape: 'chair', strip: 'pickup' })
  expect(row(choose(select(restored.state, 'strip', 'knock'), 'knock'))?.id).toBe('release')
})

it('migrates real v0.5.0 snapshots at a puzzle, an unsent report and a completed ending', async () => {
  const { default: fixtures } = await import('../../e2e/fixtures/schema5.json')
  for (const [label, raw] of Object.entries(fixtures)) {
    const restored = read(raw)
    expect(restored.writable, label).toBe(true)
    const s = restored.state
    expect(s.erased).toEqual(['Strip.txt'])
    expect(s.journal.notes).toBe('Keep my train notes.')
    expect(s.locale).toBe('de')
    expect(s.volume).toBe(31)
    expect(s.story.run?.steps).toEqual(raw.story.run.steps)
    expect(s.story.choices).toEqual(raw.story.choices)
    expect(read({ ...s, version: 6 }).state).toEqual(s)
    if (label === 'align') {
      expect(s.story.run?.hint).toBe(1)
      expect(row(s)?.id).toBe('align')
      expect(choose(s, 'knock')).toBe(s)
      expect(row(choose(selectSolution(collectSources(s, 'align'), 'align'), 'knock'))?.id).toBe('release')
    }
    if (label === 'destination') {
      expect(row(s)?.id).toBe('destination')
      expect(s.story.run?.steps.some((step) => step.via === 'prepared')).toBe(true)
      expect(s.story.run?.steps.some((step) => step.via === 'submit')).toBe(false)
    }
    if (label === 'ending') {
      expect(row(s)?.ending).toBe('truth')
      expect(transition(s, { type: 'newGame' }).story.node).toBe(null)
    }
  }
})

it('keeps already-read branches stable when evidence is added', () => {
  let s = prefix
  while (row(s)?.id !== 'answer') {
    const current = row(s)
    if (current) s = selectSolution(collectSources(s, current.id), current.id)
    s = deliver(choose(s, current?.answers.find((a) => !a.error)?.id ?? 'continue'))
  }
  expect(row(s)?.answers.some((a) => a.id === 'reflection')).toBe(false)
  const late = transition(s, { type: 'collect', id: 'photo' })
  expect(late.journal.entries.some((e) => e.id === 'photo')).toBe(true)
  expect(timeline(late)).toEqual(timeline(s))
})

it('keeps the historic Sunday separate from import dates and relative record times', async () => {
  const { strip, transcript, original, revision, output } = await import('../narrative/night/records')
  const { duplicate } = await import('../narrative/desk')
  const { translator } = await import('../localization/text')
  expect(new Date('2005-10-16T00:00:00Z').getUTCDay()).toBe(0)
  expect(new Date('2025-10-17T23:40:00Z').getUTCDay()).toBe(5)
  expect(new Date('2025-10-18T00:00:00Z').getUTCDay()).toBe(6)
  for (const locale of ['en', 'de'] as const) {
    const t = translator(locale)
    expect(t(...strip)).toContain('2005')
    expect(t(...original)).toContain('2005')
    expect(t(...revision)).toContain('2025')
    expect(t(...strip).match(/\+00:\d\d/g)).toEqual(['+00:04', '+00:09', '+00:11', '+00:14'])
    expect(t(...transcript).match(/^\d\d /gm)).toEqual(['00 ', '05 ', '07 ', '10 '])
    expect(t(...output)).toContain('+11 / D HOLD')
    expect(duplicate(t)).toContain('D / 17')
  }
})
