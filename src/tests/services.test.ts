import { it, expect, describe } from 'vitest'
import { initial, transition } from '../state/game'
import { load, save } from '../state/save'
import { execute } from '../core/terminal'
import { children, resolve, files } from '../core/files'
import { translator } from '../localization/text'
const en = translator('en')
const run = (input: string, state = initial) => execute(input, '/Documents', state, en)

describe('virtual disk', () => {
  it('resolves absolute and relative paths and clamps at root', () => {
    expect(resolve(initial, '/Documents', '../../Pictures/Lookout.webp')).toBe('Lookout.webp')
    expect(resolve(initial, '/Documents', '/downloads/./hours.txt')).toBe('Hours.txt')
    expect(children(initial, '/Documents/Archive')).toEqual([])
    expect(run('  CD .. ')).toEqual({ cwd: '/' })
    expect(run('ls').output).toContain('Archive/')
    expect(run('cat "North Shore.txt"').output).toEqual(files['North Shore.txt'].body(en))
  })
  it('shares delete, restore and permanent removal with terminal', () => {
    const event = { type: 'delete', id: 'Weekend.txt' } as const
    const trash = transition(initial, event)
    expect(transition(trash, event)).toEqual(trash)
    expect(run('cat Weekend.txt', trash).output).toContain('not found')
    expect(run('ls', transition(trash, { type: 'restore', id: event.id })).output).toContain(
      event.id,
    )
    const erased = transition(trash, { type: 'empty' })
    expect(erased.trash).toEqual([])
    expect(run('ls', transition(erased, { type: 'restore', id: event.id })).output).not.toContain(
      event.id,
    )
  })
  it('returns safe errors for invalid input and unsupported file types', () => {
    expect(run('cat ../Pictures/Aurora.webp').output).toContain('Binary')
    expect(run('cat Archive').output).toContain('directory')
    expect(run('cd Weekend.txt').output).toContain('Not a directory')
    expect(run('cat "North').output).toContain('quote')
    expect(run('pwd extra').output).toContain('Unexpected')
    expect(run('something else').output).toContain('Unknown')
    expect(run('  ')).toEqual({})
  })
  it('uses only fictional identity, status and clock', () => {
    expect(run('date').output).toContain('23:47')
    expect(run('date', transition(initial, { type: 'clock', minute: 3 })).output).toContain('00:03')
    expect(run('whoami').output).toBe('alex')
    expect(run('pwd').output).toBe('/Documents')
    expect(run('status').output).toContain('Session active')
    expect(run('help').output).toContain('exit')
    expect(run('clear').action).toBe('clear')
    expect(run('exit').action).toBe('exit')
  })
})
describe('saves and notices', () => {
  const read = (data: unknown) =>
    load(() => ({ getItem: () => JSON.stringify(data), setItem: () => {} }))
  it.each(['boot', 'desktop'])(
    'migrates schema 1 %s while retaining original wallpaper',
    (screen) => {
      expect(read({ screen, locale: 'de', version: 1 })).toEqual({
        state: { ...initial, locale: 'de', screen, wallpaper: 'lookout' },
        writable: true,
      })
    },
  )
  it.each([
    { version: 7 },
    { volume: -1 },
    { unread: ['bad'] },
    { motion: 'true' },
    { trash: ['Hours.txt'], erased: ['Hours.txt'] },
    { history: [null] },
    { history: [{ ...initial.history[0], action: 'invalid' }] },
  ])('protects invalid data %o', (fields) => {
    expect(read({ ...initial, version: 2, ...fields }).writable).toBe(false)
  })
  it('saves preferences, disk changes, messages and notification history', () => {
    let state = transition(initial, { type: 'preference', key: 'motion', value: true })
    state = transition(state, { type: 'volume', value: 22 })
    state = transition(state, { type: 'wallpaper', value: 'lookout' })
    state = transition(state, { type: 'delete', id: 'Weekend.txt' })
    state = transition(state, { type: 'read', id: 'mira' })
    expect(state.history[0].read).toBe(true)
    expect(state.unread).not.toContain('mira')
    state = transition(state, { type: 'dismiss', id: 'chat' })
    expect(state.history).toHaveLength(1)
    state = transition(state, {
      type: 'notify',
      notice: { ...initial.history[0], id: 'example', action: undefined },
    })
    expect(state.history[0].id).toBe('example')
    state = transition(state, { type: 'seen', id: 'example' })
    expect(state.history[0].read).toBe(true)
    state = transition(state, { type: 'seenAll' })
    expect(state.history.every((n) => n.read)).toBe(true)
    let raw = ''
    const access = () => ({
      getItem: () => raw,
      setItem: (_: string, v: string) => {
        raw = v
      },
    })
    expect(save(state, access)).toBe(true)
    expect(load(access).state).toEqual(state)
    expect(transition(state, { type: 'reset' })).toEqual(initial)
  })
})
