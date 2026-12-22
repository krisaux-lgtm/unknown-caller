import { describe, expect, it } from 'vitest'
import { initial, transition } from '../state/game'
import { key, load, save } from '../state/save'

describe('game events', () => {
  it('switches language without losing the session, then locks', () => {
    const active = transition(initial, { type: 'start' })
    const german = transition(active, { type: 'language', locale: 'de' })
    expect(german).toEqual({ ...initial, screen: 'desktop', locale: 'de' })
    expect(transition(german, { type: 'lock' })).toEqual({
      ...initial,
      screen: 'boot',
      locale: 'de',
    })
    expect(active.locale).toBe('en')
    expect(initial.screen).toBe('boot')
  })
  it('repeated start is idempotent', () => {
    const active = transition(initial, { type: 'start' })
    expect(transition(active, { type: 'start' })).toEqual(active)
  })
})

describe('save format', () => {
  it('round trips the session under the game key', () => {
    const values = new Map<string, string>()
    const access = () => ({
      getItem: (k: string) => values.get(k) ?? null,
      setItem: (k: string, v: string) => values.set(k, v),
    })
    expect(load(access)).toEqual({ state: initial, writable: true })
    const state = transition(initial, { type: 'start' })
    expect(save(state, access)).toBe(true)
    expect(JSON.parse(values.get(key)!)).toEqual({ ...state, version: 6 })
    expect(load(access).state).toEqual(state)
  })
  it.each([
    '{',
    'null',
    '{"version":2,"screen":"desktop","locale":"de"}',
    '{"version":1,"screen":"desktop","locale":"xx"}',
    '{"version":1,"screen":"unknown","locale":"de"}',
  ])('protects invalid or unsupported data %s', (raw) => {
    expect(load(() => ({ getItem: () => raw, setItem: () => {} }))).toEqual({
      state: initial,
      writable: false,
    })
  })
  it('handles denied reads and quota failures', () => {
    const fail = () => {
      throw Error()
    }
    expect(load(fail).writable).toBe(false)
    expect(save(initial, () => ({ getItem: () => null, setItem: fail }))).toBe(false)
  })
})
