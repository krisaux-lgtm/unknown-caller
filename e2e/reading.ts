import { contacts, letters } from '../src/core/messages'
import { puzzles, register } from '../src/investigation/catalog'
import { duplicate, slip } from '../src/narrative/desk'
import { chapter } from '../src/narrative/message'
import { archive, attachmentsFor } from '../src/narrative/night/records'
import { timeline } from '../src/narrative/night/runtime'
import { translator } from '../src/localization/text'
import type { GameState } from '../src/state/game'

export function readingWords(state: GameState) {
  const t = translator(state.locale)
  const rows = timeline(state)
  const messages = new Map(chapter.nodes.flatMap((node) => [node, ...(node.choices ?? [])].map((item) => [item.id, item.body])))
  const text = [
    ...state.story.log.map((message) => t(...messages.get(message.id)!)),
    ...contacts.find((contact) => contact.id === 'mira')!.history.map((message) => t(...message.body)),
    t(...letters.find((letter) => letter.id === 'booking')!.body),
    t(...slip(0).body),
    duplicate(t),
    ...Object.values(register).map((entry) => t(...entry)),
    ...puzzles.map((puzzle) => t(...puzzle.question)),
  ]
  for (const [i, row] of rows.entries()) {
    text.push(t(...row.body), ...(row.beats ?? []).map((beat) => t(...beat)))
    if (row.outgoing) text.push(t(...row.outgoing))
    const reply = row.answers.find((answer) => answer.id === rows[i + 1]?.via)
    if (reply) text.push(t(...reply.label))
    for (const file of attachmentsFor(row.id)) text.push(archive[file].body(t))
  }
  const unique = [...new Set(text)].join('\n')
  return Array.from(new Intl.Segmenter(state.locale, { granularity: 'word' }).segment(unique))
    .filter((word) => word.isWordLike).length
}
