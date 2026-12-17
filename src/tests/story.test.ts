import { it, expect, describe } from 'vitest'
import { begin, book, options, step, type Progress } from '../narrative/engine'
import { chapter } from '../narrative/message'
import type { Node, Condition } from '../narrative/model'
import { compile } from '../narrative/validate'
import { arm } from '../narrative/scheduler'
import { initial, transition, type GameState } from '../state/game'
import { load, save, openSession } from '../state/save'
import { available, children } from '../core/files'

describe('story integrity', () => {
  it.each([
    ['duplicate', { id: 'arrival' }],
    ['translation', { body: ['x', ''] }],
    ['missing destination', { next: 'gone', choices: undefined }],
    ['unknown character', { speaker: 'echo' }],
    ['dead end', { choices: [] }],
    [
      'condition',
      {
        choices: [
          { ...chapter.nodes[0].choices![0], when: { variable: 'trust', atLeast: 11 } },
          chapter.nodes[0].choices![1],
        ],
      },
    ],
    ['cycle', { next: 'wake', choices: undefined }],
  ] as [string, Partial<Node>][])('rejects %s', (reason, patch) => {
    const [first, ...rest] = chapter.nodes
    expect(() => compile({ ...chapter, nodes: [{ ...first, ...patch }, ...rest] })).toThrow(
      new RegExp(reason),
    )
  })
  it('rejects unreachable mandatory content', () => {
    expect(() => compile({ ...chapter, entry: 'arrival' })).toThrow(/unreachable/)
  })
  it('checks every possible reply sequence including changes of approach', () => {
    // Memoize only equivalent futures. No condition can inspect past messages,
    // elapsed time, or any flag or variable outside this reachable subgraph.
    const dependencies = new Map<string, Set<Condition>>()
    function future(id: string): Set<Condition> {
      if (dependencies.has(id)) return dependencies.get(id)!
      const n = book.nodes.get(id)!
      const tests = new Set<Condition>()
      for (const edge of [
        ...(n.branches ?? []),
        ...(n.choices ?? []),
        { next: n.next, when: undefined },
      ]) {
        if (edge.when) tests.add(edge.when)
        if (edge.next) for (const c of future(edge.next)) tests.add(c)
      }
      dependencies.set(id, tests)
      return tests
    }
    const reached = new Set<string>(),
      memo = new Map<string, number>()
    function visit(p: Progress): number {
      while (p.story.pending) {
        reached.add(p.story.pending.id)
        p = step(p, { type: 'due', event: p.story.pending })
      }
      const s = p.story
      if (s.checkpoint) {
        if (
          s.checkpoint.id !== 'message.end' ||
          s.choices.length !== 11 ||
          p.minute !== 0 ||
          s.day !== 1
        )
          throw Error('Bad checkpoint')
        return 1
      }
      const key = JSON.stringify([
        s.node,
        s.choices.length,
        p.minute,
        s.day,
        ...[...future(s.node!)].map((c) =>
          'flag' in c ? s.flags.includes(c.flag) : s.variables[c.variable],
        ),
      ])
      if (memo.has(key)) return memo.get(key)!
      let count = 0
      for (const c of options(s)) {
        reached.add(c.id)
        const r = step(p, { type: 'reply', id: c.id })
        if (r === p) throw Error(c.id)
        count += visit(r)
      }
      if (!count) throw Error('Stranded at ' + s.node)
      memo.set(key, count)
      return count
    }
    const paths = visit({ story: initial.story, minute: initial.minute })
    expect([...book.messages.keys()].filter((id) => !reached.has(id))).toEqual([])
    expect(paths).toBe(673326)
    expect(book.nodes.size).toBe(74)
  }, 30000)
})
const desktop = transition(initial, { type: 'start' })
const due = (s: GameState) => transition(s, { type: 'due', event: s.story.pending! })
const reply = (s: GameState, id: string) => transition(s, { type: 'reply', id })
const decode = (data: unknown) =>
  load(() => ({ getItem: () => JSON.stringify(data), setItem: () => {} }))
function roundtrip(s: GameState) {
  let raw = ''
  save(s, () => ({
    getItem: () => null,
    setItem: (_, v) => {
      raw = v
    },
  }))
  const result = decode(JSON.parse(raw))
  expect(result.writable).toBe(true)
  expect(result.state).toEqual(s)
  return result.state
}
it('guards stale timers, locks and duplicate decisions, including silence', () => {
  const typing = due(desktop)
  expect(typing.story.pending?.phase).toBe('typing')
  expect(transition(typing, { type: 'due', event: desktop.story.pending! })).toBe(typing)
  const locked = transition(typing, { type: 'lock' })
  expect(due(locked)).toBe(locked)
  const first = due(typing)
  expect(first.unread).toContain('unknown')
  expect(first.history[0].minute).toBe(1427)
  const silent = reply(first, 'ignore')
  expect(silent.story.flags).toContain('ignore')
  expect(silent.story.log).toHaveLength(1)
  expect(reply(silent, 'help')).toBe(silent)
  expect(transition(silent, { type: 'reset' })).toEqual(initial)
})
it('can cancel and resume a partially elapsed task on an injected clock', () => {
  let time = 0,
    delivered = 0
  let fire = () => {}
  const cancel = arm(
    {
      now: () => time,
      later: (fn) => {
        fire = fn
        return 1
      },
      cancel: () => {},
    },
    desktop.story.pending!,
    () => delivered++,
  )
  time = 400
  expect(cancel()).toBe(12100)
  fire()
  expect(delivered).toBe(0)
  const suspended = transition(desktop, {
    type: 'suspend',
    event: desktop.story.pending!,
    ms: 12100,
  })
  roundtrip(suspended)
})
it('retains the complete schema 2 OS and seeds the narrative once', () => {
  const { story, ...old } = transition(desktop, { type: 'delete', id: 'Weekend.txt' })
  expect(decode({ ...old, version: 2, minute: 1439 }).state).toEqual({
    ...old,
    minute: 1439,
    story: begin(1439),
  })
})
it('protects malformed story data even when individual IDs exist', () => {
  const s = reply(due(due(desktop)), 'help')
  for (const patch of [
    { pending: null },
    { pending: { ...s.story.pending, ms: 999999 } },
    { flags: ['ignore'] },
    { choices: ['ignore'] },
    { log: [] },
    { day: 1 },
    { node: 'chair' },
  ]) {
    expect(decode({ ...s, version: 3, story: { ...s.story, ...patch } }).writable).toBe(false)
  }
})
it.each([0, 1, 2])('restores every delivery and decision on route %i', (index) => {
  function play(reload: boolean) {
    let s = desktop,
      elapsed = 0
    while (!s.story.checkpoint) {
      if (reload) s = roundtrip(s)
      if (s.story.receipt && available(s, 'ECHO-17.txt')) {
        expect(children(s, '/Documents/Archive')).toContain('ECHO-17.txt')
        s = transition(transition(s, { type: 'delete', id: 'ECHO-17.txt' }), { type: 'empty' })
        s = transition(s, { type: 'dismiss', id: 'mail.slip' })
      }
      if (s.story.pending) {
        elapsed += s.story.pending.ms
        s = due(s)
      } else {
        if (s.story.node === 'sound') {
          s = transition(s, { type: 'collect', id: 'train' })
          s = transition(s, { type: 'collect', id: 'booking' })
          s = transition(s, { type: 'solve', id: 'reservation', answer: 'day' })
        }
        if (s.story.node === 'record') {
          s = transition(s, { type: 'solve', id: 'wallet', answer: '620832' })
          s = transition(s, { type: 'solve', id: 'extract', answer: 'issued' })
          s = transition(s, { type: 'collect', id: 'call' })
          s = transition(s, { type: 'solve', id: 'timeline', answer: 'incoming' })
        }
        const next = reply(s, options(s.story)[index].id)
        expect(next).not.toBe(s)
        s = next
      }
    }
    expect(s.story.variables[(['trust', 'suspicion', 'defiance'] as const)[index]]).toBe(10)
    expect(s.story.flags).toContain(['stay', 'connect', 'cut'][index])
    expect(s.story.log.at(-1)?.minute).toBe(0)
    expect(elapsed).toBeGreaterThan(210000)
    expect(elapsed).toBeLessThan(330000)
    return roundtrip(s)
  }
  expect(play(true)).toEqual(play(false))
})
it('continues in memory after a quota failure during delivery', () => {
  const first = due(due(desktop))
  expect(
    save(first, () => ({
      getItem: () => null,
      setItem: () => {
        throw Error('quota')
      },
    })),
  ).toBe(false)
  const answered = reply(first, 'identify')
  expect(due(due(answered)).story.node).toBe('identify.answer')
})

it('checks for external updates before suspension and skips identical writes', () => {
  let raw: string | null = null,
    writes = 0
  const session = openSession(() => ({
    getItem: () => raw,
    setItem: (_, v) => {
      raw = v
      writes++
    },
  }))
  expect(session.persist(desktop)).toBe(true)
  expect(session.persist(desktop)).toBe(true)
  expect(writes).toBe(1)
  raw = 'bad data'
  expect(session.persist(due(desktop))).toBe(false)
  expect(raw).toBe('bad data')
  expect(session.reset()).toBe(true)
  expect(writes).toBe(2)
  expect(session.persist(initial)).toBe(true)
  expect(writes).toBe(2)
})
