import { initial, type GameState } from './game'
import { fileIds } from '../core/files'
import { contacts, letters, type Notice } from '../core/messages'
import { apps } from '../localization/text'

export const key = 'unknown-caller.save'
type StorageAccess = () => Pick<Storage, 'getItem' | 'setItem'>
const browser: StorageAccess = () => window.localStorage
const unique = (items: unknown[]) => new Set(items).size === items.length
const pair = (p: unknown) => Array.isArray(p) && p.length === 2 && p.every((x) => typeof x === 'string')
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
  if (!data || !['desktop', 'boot'].includes(data.screen) || !['de', 'en'].includes(data.locale)) return
  const { screen, locale } = data
  if (data.version === 1) return { ...initial, screen, locale, wallpaper: 'lookout' }
  const { motion, flashing, wallpaper, volume, trash, erased, history, unread } = data
  if (
    data.version !== 2 ||
    typeof motion !== 'boolean' ||
    typeof flashing !== 'boolean' ||
    !minute(data.minute) ||
    !['lake', 'lookout'].includes(wallpaper) ||
    !Number.isInteger(volume) ||
    volume < 0 ||
    volume > 100 ||
    !Array.isArray(trash) ||
    !Array.isArray(erased) ||
    !unique([...trash, ...erased]) ||
    ![...trash, ...erased].every((id) => fileIds.includes(id)) ||
    !Array.isArray(unread) ||
    !unique(unread) ||
    !unread.every((id) => [...contacts, ...letters].some((x) => x.id === id)) ||
    !Array.isArray(history) ||
    !history.every(validNotice) ||
    !unique(history.map((n) => n.id))
  )
    return
  return {
    screen,
    locale,
    motion,
    flashing,
    wallpaper,
    volume,
    minute: data.minute,
    trash,
    erased,
    history,
    unread,
  }
}

export function load(access = browser) {
  try {
    const raw = access().getItem(key)
    if (raw === null) return { state: initial, writable: true }
    const state = decode(JSON.parse(raw))
    if (state) return { state, writable: true }
  } catch {
    // Invalid JSON and blocked storage both fall back to memory.
  }
  return { state: initial, writable: false }
}

export function save(state: GameState, access = browser) {
  try {
    access().setItem(key, JSON.stringify({ ...state, version: 2 }))
    return true
  } catch {
    return false
  }
}
