import {
  categories,
  documents,
  evidence,
  puzzles,
  type DocumentRecord,
  type Evidence,
  type Puzzle,
} from './catalog'
import { book } from '../narrative/engine'
import { files } from '../core/files'
import { contacts, letters } from '../core/messages'
import { slip } from '../narrative/desk'
import type { Pair } from '../localization/text'

function index<T extends { id: string }>(rows: T[]) {
  const items = new Map<string, T>()
  for (const row of rows) {
    if (!row.id.trim() || items.has(row.id)) throw Error('Duplicate or empty ID ' + row.id)
    items.set(row.id, row)
  }
  return (id: string) => {
    const item = items.get(id)
    if (!item) throw Error('Missing reference ' + id)
    return item
  }
}
function translated(...pairs: Pair[]) {
  for (const pair of pairs)
    if (pair.length !== 2 || pair.some((x) => !x.trim())) throw Error('Missing translation')
}
// Removing a required event must disconnect the gate from the entry, even
// allowing all conditional branches. This conservatively includes mixed routes.
function guaranteed(event: string, gate: string) {
  const seen = new Set<string>()
  function reaches(id: string): boolean {
    if (id === event || seen.has(id)) return false
    if (id === gate) return true
    seen.add(id)
    const n = book.nodes.get(id)!
    return (
      !!(n.next && reaches(n.next)) ||
      [...(n.choices ?? []), ...(n.branches ?? [])].some((e) => reaches(e.next))
    )
  }
  return !reaches(book.chapter.entry)
}
export function validate(
  data: Puzzle[] = puzzles,
  items: Evidence[] = evidence,
  docs: DocumentRecord[] = documents,
) {
  const getPuzzle = index(data),
    getClue = index(items),
    getDoc = index(docs),
    mail = index([...letters, slip(0)])
  for (const doc of docs) {
    if (!Object.hasOwn(files, doc.id) || getClue(doc.clue).source.target !== doc.id)
      throw Error('Invalid document ' + doc.id)
    if (doc.lock && getPuzzle(doc.lock).kind !== 'password') throw Error('Invalid lock')
    if (doc.archive && mail(doc.archive).attachment !== doc.id) throw Error('Invalid archive')
  }
  for (const c of items) {
    translated(c.title, c.body, categories[c.category])
    c.related.forEach(getClue)
    if (c.extraction && getPuzzle(c.extraction).collect !== c.id) throw Error('Missing extraction')
    if (c.requires) getPuzzle(c.requires)
    if (c.after && !book.nodes.has(c.after)) throw Error('Missing event')
    const { app, target } = c.source
    if (app === 'mail') translated(mail(target).title, mail(target).body)
    else if (app === 'messenger') {
      if (
        !contacts.some((x) => x.id === target) &&
        !book.chapter.conversations.some((x) => x.id === target)
      )
        throw Error('Missing thread')
    } else {
      const doc = getDoc(target)
      if (files[doc.id].kind !== app || doc.lock !== c.requires) throw Error('Inconsistent unlock')
      if (!c.optional && !doc.archive) throw Error('No recovery for ' + c.id)
      if (doc.archive === 'slip' && c.after !== 'slip') throw Error('Premature archive')
    }
  }
  const gates = new Set<string>()
  function visit(p: Puzzle, path: Set<string>, gate?: string) {
    if (path.has(p.id)) throw Error('Circular requirement ' + p.id)
    const chain = new Set([...path, p.id])
    if (p.previous) visit(getPuzzle(p.previous), chain, gate)
    for (const id of p.needs) {
      const c = getClue(id)
      if (gate && c.optional) throw Error('Optional requirement ' + id)
      if (c.after && gate && !guaranteed(c.after, gate)) throw Error('Unreachable evidence ' + id)
      if (c.extraction) visit(getPuzzle(c.extraction), chain, gate)
      if (c.requires) visit(getPuzzle(c.requires), chain, gate)
    }
    if (p.after && (!book.nodes.has(p.after) || (gate && !guaranteed(p.after, gate))))
      throw Error('Impossible prerequisite')
  }
  for (const p of data) {
    translated(p.title, p.question, p.result, ...p.hints, ...Object.values(p.answers ?? {}))
    const choices = p.kind === 'dialogue' && p.after ? book.nodes.get(p.after)?.choices : undefined
    if (p.kind === 'dialogue' && (!choices || choices.some((c) => !p.solutions.includes(c.id))))
      throw Error('Missing reply')
    if (
      !p.needs.length ||
      p.hints.length !== 3 ||
      !p.solutions.length ||
      p.solutions.some((x) =>
        p.kind === 'password'
          ? !/^\d+$/.test(x)
          : choices
            ? !choices.some((c) => c.id === x)
            : !Object.hasOwn(p.answers ?? {}, x),
      )
    )
      throw Error('Invalid solution ' + p.id)
    if (p.collect) {
      const c = getClue(p.collect)
      if (c.extraction !== p.id || c.requires !== p.previous) throw Error('Invalid collection')
    }
    if (p.gate) {
      if (
        gates.has(p.gate) ||
        !book.nodes.get(p.gate)?.choices ||
        book.chapter.nodes.some((n) => n.complete && !guaranteed(p.gate!, n.id))
      )
        throw Error('Invalid gate ' + p.gate)
      gates.add(p.gate)
    }
    p.support.forEach(getClue)
    visit(p, new Set(), p.gate)
  }
  for (const n of book.nodes.values()) {
    if (n.choices?.every((c) => c.evidence || c.when)) throw Error('No fallback ' + n.id)
    for (const c of n.choices ?? [])
      if (c.evidence) {
        const item = getClue(c.evidence)
        if (item.after && !guaranteed(item.after, n.id)) throw Error('Unreachable reply ' + c.id)
        if (item.requires) visit(getPuzzle(item.requires), new Set(), n.id)
      }
  }
}
