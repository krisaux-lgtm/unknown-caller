import { variables, type Chapter, type Condition, type Effects } from './model'
import type { Pair } from '../localization/text'

const fail = (id: string, reason: string): never => {
  throw Error(`Story [${id}] ${reason}`)
}
function index<T extends { id: string }>(records: T[]) {
  const map = new Map<string, T>()
  for (const item of records) {
    if (!item.id.trim() || map.has(item.id)) fail(item.id, 'duplicate or empty ID')
    map.set(item.id, item)
  }
  return map
}
export function compile(chapter: Chapter) {
  const nodes = index(chapter.nodes)
  const characters = index(chapter.characters)
  const scenes = index(chapter.scenes)
  const conversations = index(chapter.conversations)
  const records = [...chapter.nodes, ...chapter.nodes.flatMap((n) => n.choices ?? [])]
  const messages = index(records)
  const flags = new Set(records.flatMap((r) => r.set ?? []))
  function localized(id: string, p: Pair) {
    if (p.length !== 2 || !p.every((s) => s?.trim())) fail(id, 'missing translation')
  }
  localized(chapter.id, chapter.title)
  for (const c of characters.values()) localized(c.id, c.name)
  for (const s of scenes.values()) localized(s.id, s.title)
  for (const c of conversations.values())
    if (!characters.has(c.participant)) fail(c.id, 'unknown character')
  function condition(id: string, c: Condition) {
    if (
      'flag' in c
        ? !flags.has(c.flag) || 'variable' in c
        : !Object.hasOwn(variables, c.variable) ||
          !Number.isInteger(c.atLeast) ||
          c.atLeast < 0 ||
          c.atLeast > 10
    )
      fail(id, 'invalid condition')
  }
  function effects(id: string, e: Effects) {
    for (const [key, value] of Object.entries(e.add ?? {}))
      if (!Object.hasOwn(variables, key) || !Number.isInteger(value))
        fail(id, 'invalid variable change')
    if (e.set?.some((f) => !f.trim())) fail(id, 'invalid flag')
  }
  const edges = new Map<string, string[]>()
  for (const n of nodes.values()) {
    const { id, choices = [], branches = [] } = n
    localized(id, n.body)
    effects(id, n)
    if (!scenes.has(n.scene)) fail(id, 'unknown scene')
    if (!characters.has(n.speaker) || conversations.get(n.conversation)?.participant !== n.speaker)
      fail(id, 'unknown character or conversation')
    if ([n.delay, n.typing, n.advance ?? 0].some((v) => !Number.isSafeInteger(v) || v < 0))
      fail(id, 'invalid timing')
    if (
      Number(!!n.next) + Number(choices.length > 0) + Number(!!n.complete) !== 1 ||
      (branches.length && !n.next) ||
      (choices.length && choices.every((c) => c.when)) ||
      (n.complete && !n.complete.checkpoint.trim())
    )
      fail(id, 'ambiguous exit or potential dead end')
    for (const c of choices) {
      localized(c.id, c.body)
      effects(c.id, c)
      if (c.when) condition(c.id, c.when)
    }
    for (const b of branches) condition(id, b.when)
    const exits = [
      ...(n.next ? [n.next] : []),
      ...choices.map((c) => c.next),
      ...branches.map((b) => b.next),
    ]
    for (const dest of exits) if (!nodes.has(dest)) fail(id, 'missing destination ' + dest)
    edges.set(id, exits)
  }
  const seen = new Set<string>(),
    visiting = new Set<string>()
  function visit(id: string) {
    if (visiting.has(id)) fail(id, 'cycle without guaranteed exit')
    if (seen.has(id)) return
    visiting.add(id)
    for (const dest of edges.get(id) ?? fail(id, 'missing entry')) visit(dest)
    visiting.delete(id)
    seen.add(id)
  }
  visit(chapter.entry)
  for (const n of nodes.values())
    if (!n.optional && !seen.has(n.id)) fail(n.id, 'unreachable mandatory node')
  return { chapter, nodes, messages, characters, conversations }
}
