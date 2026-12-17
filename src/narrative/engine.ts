import { gate, has, type Journal } from '../investigation/engine'
import { variables, type Condition, type Effects, type Scheduled, type Story } from './model'
import { compile } from './validate'
import { chapter } from './message'

export const book = compile(chapter)
const node = (id: string) => book.nodes.get(id)!
const schedule = (id: string): Scheduled => ({ id, phase: 'pause', ms: node(id).delay })
export const begin = (start: number): Story => ({
  chapter: chapter.id,
  scene: chapter.scenes[0].id,
  node: null,
  pending: schedule(chapter.entry),
  variables,
  flags: [],
  choices: [],
  log: [],
  start,
  day: 0,
  receipt: null,
  checkpoint: null,
})
export function matches(s: Story, c: Condition) {
  return 'flag' in c ? s.flags.includes(c.flag) : s.variables[c.variable] >= c.atLeast
}
export function options(s: Story, j?: Journal) {
  if (j && gate(s, j)) return []
  if (!s.node || s.pending || s.checkpoint) return []
  return (node(s.node).choices ?? []).filter(
    (c) => (!c.when || matches(s, c.when)) && (!j || !c.evidence || has(j, c.evidence)),
  )
}
function apply(s: Story, e: Effects): Story {
  const values = { ...s.variables }
  for (const key of Object.keys(e.add ?? {}) as (keyof typeof variables)[])
    values[key] = Math.max(0, Math.min(10, values[key] + e.add![key]!))
  return { ...s, variables: values, flags: [...new Set([...s.flags, ...(e.set ?? [])])] }
}
export type Progress = { journal?: Journal; story: Story; minute: number }
export type Action = { type: 'reply'; id: string } | { type: 'due'; event: Scheduled }
export function step(p: Progress, action: Action): Progress {
  const { story: s, minute } = p
  if (action.type === 'reply') {
    const choice = options(s, p.journal).find((c) => c.id === action.id)
    if (!choice) return p
    const entry = {
      id: choice.id,
      conversation: node(s.node!).conversation,
      mine: true,
      minute,
      day: s.day,
    }
    return {
      ...p,
      minute,
      story: {
        ...apply(s, choice),
        choices: [...s.choices, choice.id],
        log: choice.silent ? s.log : [...s.log, entry],
        pending: schedule(choice.next),
      },
    }
  }
  // Object identity also invalidates a queued callback after reset or suspension.
  if (action.event !== s.pending) return p
  const n = node(action.event.id)
  if (action.event.phase === 'pause' && n.typing) {
    return { ...p, minute, story: { ...s, pending: { id: n.id, phase: 'typing', ms: n.typing } } }
  }
  const changed = apply(s, n)
  const to = n.branches?.find((b) => matches(changed, b.when))?.next ?? n.next
  const total = minute + (n.advance ?? 0)
  const stamp = { minute: total % 1440, day: s.day + Math.floor(total / 1440) }
  return {
    ...p,
    minute: stamp.minute,
    story: {
      ...changed,
      scene: n.scene,
      node: n.id,
      day: stamp.day,
      log: [...s.log, { id: n.id, conversation: n.conversation, mine: false, ...stamp }],
      receipt: n.application?.type === 'mail' ? stamp : s.receipt,
      checkpoint: n.complete ? { id: n.complete.checkpoint, chapter: s.chapter } : null,
      pending: to ? schedule(to) : null,
    },
  }
}

// A valid save is a prefix of a real playthrough. Rebuild derived data rather
// than trusting flags, timestamps, destinations or even a claimed checkpoint.
export function restore(raw: Story, minute: number, j?: Journal): Story | undefined {
  if (
    !raw ||
    !Array.isArray(raw.choices) ||
    !Array.isArray(raw.log) ||
    !Number.isInteger(raw.start) ||
    raw.start < 0 ||
    raw.start >= 1440 ||
    raw.log.length > book.messages.size ||
    raw.choices.length > book.nodes.size
  )
    return
  let p: Progress = { story: begin(raw.start), minute: raw.start }
  while (p.story.log.length < raw.log.length || p.story.choices.length < raw.choices.length) {
    const { pending, choices } = p.story
    // Older prefixes may have passed a gate before investigations existed.
    if (!pending && j && choices.length >= (j.legacyChoices ?? 0) && gate(p.story, j)) return
    const requires =
      !pending && options(p.story).find((c) => c.id === raw.choices[choices.length])?.evidence
    if (requires && j && !has(j, requires)) return
    const result = step(
      p,
      pending
        ? { type: 'due', event: pending }
        : { type: 'reply', id: raw.choices[choices.length] },
    )
    if (result === p) return
    p = result
  }
  if (raw.pending?.phase === 'typing' && p.story.pending)
    p = step(p, { type: 'due', event: p.story.pending })
  const task = p.story.pending
  if (
    task &&
    raw.pending &&
    Number.isInteger(raw.pending.ms) &&
    raw.pending.ms >= 0 &&
    raw.pending.ms <= task.ms
  )
    p.story = { ...p.story, pending: { ...task, ms: raw.pending.ms } }
  if (p.minute === minute && JSON.stringify(p.story) === JSON.stringify(raw)) return p.story
}
