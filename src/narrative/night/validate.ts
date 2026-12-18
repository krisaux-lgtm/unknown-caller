import { registry, lookup } from './runtime'
import { chapters, endings, type Context, type Pair, type Scene } from './model'
import { archive, deliveries } from './records'

function translated(p: Pair) {
  if (p.length !== 2 || p.some((x) => !x.trim())) throw Error('Missing translation')
}
export function checkScene(id: string, s: Scene) {
  translated(s.body)
  if (s.outgoing) translated(s.outgoing)
  if (s.place === 'mail' && !s.title) throw Error('Missing mail title ' + id)
  if (s.title) translated(s.title)
  if (s.hints?.length !== 3 && s.answers.some((a) => a.error)) throw Error('Missing hints ' + id)
  s.hints?.forEach(translated)
  if (!!s.ending === s.answers.some((a) => !a.error) || (s.ending && s.answers.length))
    throw Error('Conflicting or missing exit ' + id)
  const ids = new Set<string>()
  for (const a of s.answers) {
    translated(a.label)
    if (a.error) translated(a.error)
    if (!a.id || ids.has(a.id) || !!a.next === !!a.error) throw Error('Invalid answer ' + id)
    ids.add(a.id)
  }
}
// Only these decisions change *edges*. Prose variants are checked on actual routes.
// Each invocation holds the entire previous chapter, including optional evidence, fixed.
const routing = new Set([
  'quiet',
  'matched',
  'audit',
  'lateAudit',
  'hide',
  'convince',
  'protect',
  'yesWitness',
  'prepared',
])
export function validateNight(base: Context) {
  Object.values({ ...chapters, ...endings }).forEach(translated)
  const ids = new Set<string>(),
    seen = new Set<string>(),
    stack = new Set<string>(),
    reached = new Set<string>()
  for (const build of Object.values(registry))
    for (const id of Object.keys(build(base))) {
      if (ids.has(id)) throw Error('Duplicate scene ' + id)
      ids.add(id)
    }
  function visit(id: string, chapter: keyof typeof chapters, flags: Set<string>) {
    const key = [chapter, id, ...[...flags].sort()].join('/')
    if (stack.has(key)) throw Error('Cycle ' + key)
    if (seen.has(key)) return
    stack.add(key)
    const s = lookup({ ...base, did: (x) => flags.has(x) }, id, chapter)
    checkScene(id, s)
    reached.add(id)
    for (const a of s.answers) {
      if (a.error) continue
      if (
        a.id === 'back' ||
        (a.id === 'declinePacket' && a.next === 'console') ||
        (a.id === 'skipIndex' && a.next === 'console')
      ) {
        if (a.next !== 'console' || !reached.has('console')) throw Error('Invalid preview return')
        continue
      }
      visit(a.next, s.chapter, routing.has(a.id) ? new Set([...flags, a.id]) : flags)
    }
    stack.delete(key)
    seen.add(key)
  }
  visit('handoff', 'access', new Set())
  for (const id of ids)
    if (!reached.has(id) && !(id === 'leoNote' && !base.photo)) throw Error('Unreachable ' + id)
  for (const file of Object.keys(archive) as (keyof typeof archive)[]) {
    const scene = deliveries[file]
    if (!reached.has(scene) || lookup(base, scene, 'access').place !== 'mail')
      throw Error('Missing recovery ' + file)
  }
  return seen.size
}
