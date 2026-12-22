import { turn, timeline, target, position } from '../narrative/night/runtime'
import { empty, investigate, recordReply, type Journal } from '../investigation/engine'
import { begin, book, step } from '../narrative/engine'
import type { Story } from '../narrative/model'
import { slip } from '../narrative/desk'
import type { GameEvent, Locale } from '../core/events'
import { available, type Disk, type wallpapers } from '../core/files'
import { notices, type Notice } from '../core/messages'

export type GameState = Readonly<
  Disk & {
    story: Story
    journal: Journal
    screen: 'boot' | 'desktop'
    locale: Locale
    minute: number
    wallpaper: keyof typeof wallpapers
    volume: number
    motion: boolean
    flashing: boolean
    fastDialogue: boolean
    unread: string[]
    history: Notice[]
  }
>

const openingMinute = 23 * 60 + 47
export const initial: GameState = {
  journal: empty,
  screen: 'boot',
  story: begin(openingMinute),
  locale: 'en',
  minute: openingMinute,
  wallpaper: 'lake',
  volume: 65,
  motion: false,
  flashing: false,
  fastDialogue: false,
  trash: [],
  erased: [],
  unread: ['mira', 'photo', 'leo', 'walk'],
  history: notices,
}

export function transition(state: GameState, event: GameEvent): GameState {
  switch (event.type) {
    case 'newGame': {
      if (state.screen !== 'desktop' || !timeline(state).at(-1)?.ending) return state
      const { locale, wallpaper, motion, volume, flashing, fastDialogue } = state
      return { ...initial, locale, wallpaper, motion, volume, flashing, fastDialogue }
    }
    case 'pinSource':
    case 'selectEvent':
    case 'nightDue':
    case 'nightSuspend':
    case 'turn': {
      if (state.screen !== 'desktop') return state
      const run = turn(state, event)
      if (!run) return state
      const story = { ...state.story, run }
      if (run.steps.length === (state.story.run?.steps.length ?? 0)) return { ...state, story }
      const row = timeline({ story, journal: state.journal }).at(-1)!
      const result = { ...state, story: { ...story, ...position(row) }, minute: row.minute }
      if (row.place === 'notes') return result
      const id = target(row),
        source = row.place === 'mail' ? 'mail' : 'messenger'
      const notice: Notice = {
        id: (source === 'messenger' ? 'chat' : source) + '.' + id,
        source,
        action: source,
        target: id,
        minute: row.minute,
        read: false,
        title: row.title ?? (id === 'mira' ? ['Mira', 'Mira'] : ['UNKNOWN', 'UNKNOWN']),
        body: row.body,
      }
      return {
        ...result,
        unread: [...new Set([...state.unread, id])],
        history: [notice, ...state.history.filter((n) => n.id !== notice.id && n.id !== 'messenger.' + id)],
      }
    }
    case 'write':
    case 'star':
    case 'hint':
    case 'solve':
    case 'collect': {
      if (state.screen !== 'desktop') return state
      const journal = investigate(state, event)
      return journal === state.journal ? state : { ...state, journal }
    }
    case 'suspend': {
      if (
        event.event !== state.story.pending ||
        !Number.isInteger(event.ms) ||
        event.ms < 0 ||
        event.ms > event.event.ms
      )
        return state
      return { ...state, story: { ...state.story, pending: { ...event.event, ms: event.ms } } }
    }
    case 'due':
    case 'reply': {
      if (state.screen !== 'desktop') return state
      const progress = step(state, event)
      if (progress === state) return state
      const { story, minute } = progress
      let result = { ...state, ...progress }
      if (event.type === 'reply')
        return { ...result, journal: recordReply(state.story, state.journal, event.id) }
      if (story.node === state.story.node) return result
      const n = book.nodes.get(story.node!)!
      if (n.id === 'extension')
        result.journal = investigate(result, { type: 'collect', id: 'claim' })
      function receive(target: string, notice?: Notice) {
        if (!result.unread.includes(target))
          result = { ...result, unread: [...result.unread, target] }
        if (notice)
          result = {
            ...result,
            history: [notice, ...result.history.filter((x) => x.id !== notice.id)],
          }
      }
      receive(
        n.conversation,
        n.notify === false
          ? undefined
          : {
              id: 'chat.' + n.conversation,
              title: book.characters.get(n.speaker)!.name,
              body: n.body,
              source: 'messenger',
              action: 'messenger',
              target: n.conversation,
              minute,
              read: false,
            },
      )
      if (n.application?.type === 'mail') {
        const mail = slip(minute)
        receive(mail.id, {
          id: 'mail.' + mail.id,
          title: mail.title,
          body: ['North Shore · Night desk', 'Nordufer · Nachtdienst'],
          source: 'mail',
          action: 'mail',
          target: mail.id,
          minute,
          read: false,
        })
      }
      return result
    }
    case 'language':
      return { ...state, locale: event.locale }
    case 'start':
      return { ...state, screen: 'desktop' }
    case 'lock':
      return { ...state, screen: 'boot' }
    case 'reset':
      return initial
    case 'clock':
      return !state.story.node &&
        !state.journal.entries.length &&
        Number.isInteger(event.minute) &&
        event.minute >= 0 &&
        event.minute < 1440
        ? { ...state, minute: event.minute, story: { ...state.story, start: event.minute } }
        : state
    case 'volume':
      return Number.isInteger(event.value) && event.value >= 0 && event.value <= 100
        ? { ...state, volume: event.value }
        : state
    case 'wallpaper':
      return { ...state, wallpaper: event.value }
    case 'preference':
      return { ...state, [event.key]: event.value }
    case 'delete':
      return available(state, event.id) ? { ...state, trash: [...state.trash, event.id] } : state
    case 'restore':
      return { ...state, trash: state.trash.filter((id) => id !== event.id) }
    case 'empty':
      return { ...state, erased: [...state.erased, ...state.trash], trash: [] }
    case 'read':
      if (
        !state.unread.includes(event.id) &&
        !state.history.some((n) => n.target === event.id && !n.read)
      )
        return state
      return {
        ...state,
        unread: state.unread.filter((id) => id !== event.id),
        history: state.history.map((n) => (n.target === event.id ? { ...n, read: true } : n)),
      }
    case 'notify':
      return {
        ...state,
        history: [event.notice, ...state.history.filter((n) => n.id !== event.notice.id)],
      }
    case 'dismiss':
      return { ...state, history: state.history.filter((n) => n.id !== event.id) }
    case 'seen':
    case 'seenAll':
      return {
        ...state,
        history: state.history.map((n) =>
          event.type === 'seenAll' || n.id === event.id ? { ...n, read: true } : n,
        ),
      }
  }
}
