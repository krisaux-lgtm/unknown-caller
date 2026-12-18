import { access } from './access'
import { files } from './files'
import { echo } from './echo'
import { disconnect } from './disconnect'
import type { Context, Run, Turn, Scene } from './model'
import type { Story } from '../model'
import type { Journal } from '../../investigation/engine'
import type { Letter } from '../../core/messages'
import { deliveries } from './records'

export const registry = { access, files, echo, disconnect }
type Chapter = keyof typeof registry
type Row = Scene & { id: string; via: string; minute: number; day: number; chapter: Chapter }
type State = { story: Story; journal: Journal }
export function lookup(c: Context, id: string, chapter: Chapter) {
  for (const [key, build] of Object.entries(registry)) {
    const script = build(c)
    if (Object.hasOwn(script, id)) {
      const later = chapter === 'disconnect' || (chapter === 'echo' && key === 'files')
      return { ...script[id], chapter: later ? chapter : (key as Chapter) }
    }
  }
  throw Error('Missing scene ' + id)
}
// A frame, all open readers and the notification reducer share one immutable projection.
// Weak keys release the projection when a save prefix is no longer referenced.
const cache = new WeakMap<Run['steps'], { story: Story; journal: Journal; rows: Row[] }>()
export function timeline({ story, journal }: State, run = story.run): Row[] {
  if (!run) return []
  const hit = cache.get(run.steps)
  if (hit && hit.story === story && hit.journal === journal) return hit.rows
  const rows: Row[] = []
  const decisions = new Set<string>()
  const context: Context = {
    did: (id) => decisions.has(id),
    old: (id) => story.flags.includes(id),
    tough:
      story.variables.threat >= 3 || story.flags.includes('proof') || story.flags.includes('alone'),
    photo: journal.entries.some((e) => e.id === 'photo'),
    imprint: journal.entries.some((e) => e.id === 'imprint'),
  }
  let next = 'handoff',
    chapter: Chapter = 'access'
  const start = story.log.at(-1)!
  let total = start.minute + 1440 * start.day
  for (const { id, via } of run.steps) {
    if (rows.length) {
      const answer = rows.at(-1)!.answers.find((a) => a.id === via)
      if (!answer || answer.error) throw Error('Invalid answer')
      next = answer.next
    } else if (via !== 'continue') throw Error('Missing handoff')
    if (id !== next) throw Error('Invalid destination')
    decisions.add(via)
    const s = lookup(context, id, chapter)
    chapter = s.chapter
    if (id === 'dawn')
      total = 1440 * Math.floor(total / 1440) + 495 + (total % 1440 > 495 ? 1440 : 0)
    else total += s.advance ?? 0
    rows.push({ ...s, id, via, minute: total % 1440, day: Math.floor(total / 1440) })
  }
  cache.set(run.steps, { story, journal, rows })
  return rows
}
export function turn(state: State, event: Turn): Run | undefined {
  const { story } = state
  const run = story.run ?? { steps: [], hint: 0 }
  if (event.at !== run.steps.length || story.node !== 'grown') return
  const row = timeline(state).at(-1)
  if (!row)
    return event.id === 'continue'
      ? { steps: [{ id: 'handoff', via: 'continue' }], hint: 0 }
      : undefined
  if (event.id === 'hint' && run.hint < (row.hints?.length ?? 0))
    return { ...run, hint: run.hint + 1 }
  const answer = row.answers.find((a) => a.id === event.id)
  if (!answer) return
  if (answer.error) return { ...run, wrong: answer.id }
  return { steps: [...run.steps, { id: answer.next, via: answer.id }], hint: 0 }
}
export const target = (r: Row) => (r.place === 'mail' ? 'night.' + r.id : r.place)
export function mail(rows: Row[]): Letter[] {
  const result = new Map<string, Letter>()
  for (const r of rows)
    if (r.place === 'mail') {
      const id = target(r)
      const from =
        r.id === 'leoNote'
          ? 'Leo'
          : r.id === 'lookup'
            ? 'Rail'
            : r.id === 'ack'
              ? 'Morning Desk'
              : 'North Shore'
      result.set(id, {
        id,
        box: 'inbox',
        name: from,
        address:
          from === 'Leo'
            ? 'leo@studio.test'
            : from === 'Rail'
              ? 'archive@rail.test'
              : r.id === 'ack'
                ? 'morning@northshore.test'
                : 'desk@northshore.test',
        title: r.title!,
        body: r.body,
        minute: r.minute,
        attachment: (Object.keys(deliveries) as (keyof typeof deliveries)[]).find(
          (k) => deliveries[k] === r.id,
        ),
      })
    }
  return [...result.values()].reverse()
}
// The old node, log and choices remain a replayable prefix. Active scene and
// checkpoint are projected from the continuation and verified on load.
export function position(row: Row) {
  const id = row.ending ? 'ending.' + row.ending : row.checkpoint
  return {
    chapter: row.chapter,
    scene: row.id,
    day: row.day,
    checkpoint: id ? { id, chapter: row.chapter } : null,
  }
}
export function prefix(story: Story): Story {
  return {
    ...story,
    chapter: 'message',
    scene: 'midnight',
    day: story.log.at(-1)!.day,
    checkpoint: { id: 'message.end', chapter: 'message' },
    run: undefined,
  }
}
export function validRun(state: State, minute: number) {
  const run = state.story.run!
  if (!run || !Array.isArray(run.steps) || state.story.node !== 'grown') return false
  const row = timeline(state).at(-1)
  return (
    row &&
    JSON.stringify({ ...state.story, ...position(row) }) === JSON.stringify(state.story) &&
    row.minute === minute &&
    Number.isInteger(run.hint) &&
    run.hint >= 0 &&
    run.hint <= (row.hints?.length ?? 0) &&
    (run.wrong === undefined || row.answers.some((a) => a.id === run.wrong && a.error))
  )
}
