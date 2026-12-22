import { access } from './access'
import { files } from './files'
import { echo } from './echo'
import { disconnect } from './disconnect'
import type { Context, Run, Turn, Scene, ContinuationTask } from './model'
import type { Story } from '../model'
import type { Journal } from '../../investigation/engine'
import type { Letter } from '../../core/messages'
import { attachmentsFor } from './records'
import { comparisons, sourceScene } from './comparison'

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
  const leads = run.leads ?? snapshotLeads(journal)
  const context: Context = {
    did: (id) => decisions.has(id),
    old: (id) => story.flags.includes(id),
    tough:
      story.variables.threat >= 3 || story.flags.includes('proof') || story.flags.includes('alone'),
    ...leads,
  }
  let next = 'handoff',
    chapter: Chapter = 'access'
  const start = story.log.at(-1)!
  let total = start.minute + 1440 * start.day
  for (const { id, via } of run.steps) {
    if (rows.length) {
      const answer = rows.at(-1)!.answers.find((a) => a.id === via)
      if (!answer || answer.error) throw Error('Invalid answer')
      if (rows.length >= (run.legacySteps ?? 0) && !hasSources(run, rows.at(-1)!.id, rows.length))
        throw Error('Missing sources')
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
export function snapshotLeads(journal: Journal) {
  return {
    photo: journal.entries.some((e) => e.id === 'photo'),
    imprint: journal.entries.some((e) => e.id === 'imprint'),
  }
}

export function hasSources(run: Run, scene: string, at = run.steps.length) {
  return comparisons[scene]?.sources.every((id) =>
    run.sources?.some((source) => source.id === id && source.at <= at),
  ) ?? true
}

function matchesSelection(run: Run, scene: string) {
  return Object.entries(comparisons[scene]?.link ?? {}).every(([group, id]) => run.picks?.[group] === id)
}

function nextTask(id: string, via: string, state: State, run: Run): ContinuationTask | undefined {
  // Resolve the destination against the accepted decision, just as on delivery.
  const next = timeline(state, { ...run, steps: [...run.steps, {id, via}] }).at(-1)!
  if (next.ending || (next.place !== 'unknown' && next.place !== 'mira')) return
  const pause = next.hesitation ?? (next.place === 'mira' ? 350 : 600)
  return { id, via, phase: 'pause', ms: pause }
}

function typingTime(row: Row) {
  return Math.min(2350, (row.place === 'mira' ? 310 : 530) + row.body[0].length * 9)
}

export function pendingRow(state: State) {
  const run = state.story.run
  if (!run?.pending) return undefined
  const { id, via } = run.pending
  return timeline(state, { ...run, steps: [...run.steps, { id, via }] }).at(-1)
}

export function turn(state: State, event: Turn): Run | undefined {
  const { story } = state
  if (story.node !== 'grown') return
  const run = story.run ?? { steps: [], hint: 0, leads: snapshotLeads(state.journal) }
  const row = timeline(state).at(-1)
  if (event.type === 'pinSource') {
    const delivery = sourceScene(event.id)
    if (!delivery || !run.steps.some((step) => step.id === delivery) ||
      run.sources?.some((source) => source.id === event.id)) return
    return { ...run, sources: [...(run.sources ?? []), { id: event.id, at: run.steps.length }] }
  }
  if (event.type === 'nightSuspend') {
    if (event.event !== run.pending || !Number.isInteger(event.ms) ||
      event.ms < 0 || event.ms > event.event.ms) return
    return { ...run, pending: { ...event.event, ms: event.ms } }
  }
  if (event.type === 'nightDue') {
    if (event.event !== run.pending) return
    const { id, via, phase } = event.event
    if (phase === 'pause')
      return { ...run, pending: { id, via, phase: 'typing', ms: typingTime(pendingRow(state)!) } }
    return { ...run, steps: [...run.steps, { id, via }], pending: undefined }
  }
  if (run.pending || event.at !== run.steps.length) return
  if (event.type === 'selectEvent') {
    const group = row && comparisons[row.id]?.groups?.find((g) => g.id === event.group)
    if (!row || !group || !hasSources(run, row.id) || !Object.hasOwn(group.options, event.id) ||
      run.picks?.[event.group] === event.id) return
    return { ...run, wrong: undefined, picks: { ...run.picks, [event.group]: event.id } }
  }
  if (event.id === 'hint' && run.hint < (row?.hints?.length ?? 0))
    return { ...run, hint: run.hint + 1 }
  const answer = row?.answers.find((a) => a.id === event.id)
  if (!row ? event.id !== 'continue' : !answer || !hasSources(run, row.id)) return
  if (answer?.error) return { ...run, wrong: answer.id }
  if (row && !matchesSelection(run, row.id)) return { ...run, wrong: 'selection' }
  const id = answer?.next ?? 'handoff'
  const next = { ...run, hint: 0, wrong: undefined, picks: undefined }
  const pending = nextTask(id, event.id, state, run)
  return pending
    ? { ...next, pending }
    : { ...next, steps: [...run.steps, { id, via: event.id }] }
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
        attachment: attachmentsFor(r.id)[0],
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
  if (!run || !Array.isArray(run.steps) || state.story.node !== 'grown' ||
    typeof run.leads?.photo !== 'boolean' || typeof run.leads.imprint !== 'boolean') return false
  if (run.legacySteps !== undefined && (!Number.isInteger(run.legacySteps) ||
    run.legacySteps < 1 || run.legacySteps > run.steps.length)) return false
  if (run.sources !== undefined) {
    if (!Array.isArray(run.sources)) return false
    const seen = new Set<string>()
    for (const source of run.sources) {
      const delivery = sourceScene(source.id)
      if (!delivery || seen.has(source.id) || !Number.isInteger(source.at) ||
        source.at < 1 || source.at > run.steps.length ||
        !run.steps.slice(0, source.at).some((step) => step.id === delivery)) return false
      seen.add(source.id)
    }
  }
  const row = timeline(state).at(-1)
  const expected = row ? position(row) : positionOfPrefix(state.story)
  const groups = row && comparisons[row.id]?.groups
  if (run.picks !== undefined && (!row || !hasSources(run, row.id) || !groups ||
    !Object.entries(run.picks).every(([key, id]) =>
      groups.some((group) => group.id === key && Object.hasOwn(group.options, id))))) return false
  if (run.pending) {
    const { id, via, phase, ms } = run.pending
    if (row ? !row.answers.some((answer) => !answer.error && answer.id === via && answer.next === id)
      : via !== 'continue' || id !== 'handoff') return false
    const task = nextTask(id, via, state, run)
    if (!task || (phase !== 'pause' && phase !== 'typing') || !Number.isInteger(ms) ||
      ms < 0 || ms > (phase === 'pause' ? task.ms : typingTime(pendingRow(state)!)) ||
      run.hint !== 0 || run.wrong !== undefined || run.picks !== undefined) return false
  } else if (!row) return false
  return (
    JSON.stringify({ ...state.story, ...expected }) === JSON.stringify(state.story) &&
    (row?.minute ?? state.story.log.at(-1)!.minute) === minute &&
    Number.isInteger(run.hint) &&
    run.hint >= 0 &&
    run.hint <= (row?.hints?.length ?? 0) &&
    (run.wrong === undefined || (run.wrong === 'selection' && !!groups) ||
      row?.answers.some((a) => a.id === run.wrong && a.error))
  )
}

function positionOfPrefix(story: Story) {
  const { chapter, scene, day, checkpoint } = prefix(story)
  return { chapter, scene, day, checkpoint }
}
