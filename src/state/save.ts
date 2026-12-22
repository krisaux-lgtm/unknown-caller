import { timeline, validRun, target, prefix, snapshotLeads } from '../narrative/night/runtime'
import { archive, delivered } from '../narrative/night/records'
import { migrateJournal, validJournal } from '../investigation/engine'
import { begin, restore } from '../narrative/engine'
import { initial, type GameState } from './game'
import { fileIds } from '../core/files'
import { contacts, letters, type Notice } from '../core/messages'
import { apps } from '../localization/text'

export const key = 'unknown-caller.save'
type StorageAccess = () => Pick<Storage, 'getItem' | 'setItem'>
const browser: StorageAccess = () => window.localStorage
const unique = (items: unknown[]) => new Set(items).size === items.length
const pair = (p: unknown) =>
  Array.isArray(p) && p.length === 2 && p.every((x) => typeof x === 'string')
const minute = (m: number) => Number.isInteger(m) && m >= 0 && m < 1440
const validNotice = (n: Notice) =>
  n &&
  typeof n.id === 'string' &&
  apps.includes(n.source) &&
  pair(n.body) &&
  pair(n.title) &&
  minute(n.minute) &&
  typeof n.read === 'boolean' &&
  (n.action === undefined || apps.includes(n.action)) &&
  (n.target === undefined || typeof n.target === 'string')

function decode(data: GameState & { version: number }): GameState | undefined {
  if (!data || !['desktop', 'boot'].includes(data.screen) || !['de', 'en'].includes(data.locale))
    return
  const { screen, locale } = data
  if (data.version === 1) return { ...initial, screen, locale, wallpaper: 'lookout' }
  const { motion, flashing, wallpaper, volume, trash, erased, history, unread } = data
  if (data.version === 5 && data.story?.run) {
    const run = data.story.run
    if (!Array.isArray(run.steps) || !run.steps.length) return
    data = {
      ...data,
      story: {
        ...data.story,
        run: {
          steps: run.steps,
          hint: run.hint,
          wrong: ['zero', 'click'].includes(run.wrong ?? '') ? undefined : run.wrong,
          leads: snapshotLeads(data.journal),
          legacySteps: run.steps.length,
        },
      },
    }
  }
  const run = data.story?.run
  if (run !== undefined && ![5, 6].includes(data.version)) return
  const fastDialogue = data.version === 6 ? data.fastDialogue : false
  const story =
    data.version === 2
      ? begin(data.minute)
      : [3, 4, 5, 6].includes(data.version)
        ? restore(
            run === undefined ? data.story : prefix(data.story),
            run === undefined ? data.minute : data.story.log.at(-1)!.minute,
            data.version >= 4 ? data.journal : migrateJournal(data.story),
          )
        : undefined
  if (
    !story ||
    (run !== undefined && !validRun(data, data.minute)) ||
    (data.version >= 4 && !validJournal(data.journal, data.story)) ||
    typeof motion !== 'boolean' ||
    typeof flashing !== 'boolean' ||
    typeof fastDialogue !== 'boolean' ||
    !minute(data.minute) ||
    !['lake', 'lookout'].includes(wallpaper) ||
    !Number.isInteger(volume) ||
    volume < 0 ||
    volume > 100 ||
    !Array.isArray(trash) ||
    !Array.isArray(erased) ||
    !unique([...trash, ...erased]) ||
    ![...trash, ...erased].every(
      (id) =>
        fileIds.includes(id) &&
        (!Object.hasOwn(archive, id) || delivered(run, id)) &&
        (id !== 'ECHO-17.txt' || story.receipt),
    ) ||
    !Array.isArray(unread) ||
    !unique(unread) ||
    !unread.every(
      (id) =>
        (run && timeline(data).some((r) => r.place === 'mail' && target(r) === id)) ||
        (id === 'unknown' && story.log.length) ||
        (id === 'slip' && story.receipt) ||
        [...contacts, ...letters].some((x) => x.id === id),
    ) ||
    !Array.isArray(history) ||
    !history.every(validNotice) ||
    !unique(history.map((n) => n.id))
  )
    return
  return {
    journal: data.version >= 4 ? data.journal : migrateJournal(story),
    story: run ? data.story : story,
    screen,
    locale,
    motion,
    flashing,
    fastDialogue,
    wallpaper,
    volume,
    minute: data.minute,
    trash,
    erased,
    history,
    unread,
  }
}

function snapshot(access: StorageAccess) {
  try {
    const raw = access().getItem(key)
    if (raw === null) return { raw, state: initial, writable: true }
    const state = decode(JSON.parse(raw))
    if (state) return { raw, state, writable: true }
  } catch {
    // Invalid JSON and blocked storage both fall back to memory.
  }
  return { raw: null, state: initial, writable: false }
}

export function load(access = browser) {
  const { state, writable } = snapshot(access)
  return { state, writable }
}

const encode = (state: GameState) => JSON.stringify({ ...state, version: 6 })
export function save(state: GameState, access = browser) {
  try {
    access().setItem(key, encode(state))
    return true
  } catch {
    return false
  }
}

// A suspension can run during pagehide, after another tab has replaced the
// save. Never write the outgoing page's stale session over that change.
export function openSession(access = browser) {
  const { raw, state, writable } = snapshot(access)
  let last = raw
  let enabled = writable
  return { state, writable, persist, reset }

  function persist(state: GameState) {
    if (!enabled) return false
    try {
      const storage = access()
      if (storage.getItem(key) !== last) return false
      const raw = encode(state)
      if (last !== raw) storage.setItem(key, raw)
      last = raw
      return true
    } catch {
      return false
    }
  }
  function reset() {
    if (!save(initial, access)) return false
    enabled = true
    last = encode(initial)
    return true
  }
}
