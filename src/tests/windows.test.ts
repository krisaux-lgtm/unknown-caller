import { describe, it, expect } from 'vitest'
import { manage, adjust, geometry, current, fit, type Edge } from '../os/windows'

const area = { width: 1280, height: 664 }
const first = manage([], { type: 'open', app: 'files', area })
describe('window manager', () => {
  it('raises a single existing instance, minimizes, restores and closes', () => {
    let stack = manage(first, { type: 'open', app: 'image', area, target: 'Aurora.webp' })
    expect(current(stack)).toBe('image')
    stack = manage(stack, { type: 'focus', app: 'files' })
    expect(current(stack)).toBe('files')
    stack = manage(stack, { type: 'toggle', app: 'files' })
    expect(current(stack)).toBe('image')
    stack = manage(stack, { type: 'toggle', app: 'files' })
    expect(current(stack)).toBe('files')
    stack = manage(stack, { type: 'open', app: 'image', area, target: 'Lookout.webp' })
    expect(stack).toHaveLength(2)
    expect(stack[1].target).toBe('Lookout.webp')
    expect(current(manage(stack, { type: 'close', app: 'image' }))).toBe('files')
    expect(current(manage(stack, { type: 'hideAll' }))).toBeUndefined()
  })
  it('keeps restored geometry through maximize and viewport changes', () => {
    const max = manage(first, { type: 'maximize', app: 'files' })
    expect(geometry(max[0], area)).toEqual({ ...area, left: 0, top: 0 })
    expect(geometry(first[0], { width: 300, height: 190 })).toEqual({
      width: 300,
      height: 190,
      left: 0,
      top: 0,
    })
    expect(manage(max, { type: 'maximize', app: 'files' })).toEqual(first)
  })
  it('bounds every edge, corner and drag without mutating the source', () => {
    const rect = { left: 300, top: 80, width: 570, height: 420 }
    for (const edge of ['move', 'n', 'e', 's', 'w', 'ne', 'nw', 'se', 'sw'] as Edge[]) {
      for (const delta of [-2000, 2000]) {
        const result = adjust(rect, area, edge, delta, delta)
        expect(result).toEqual(fit(result, area))
        expect(result.width).toBeGreaterThanOrEqual(360)
        expect(result.height).toBeGreaterThanOrEqual(240)
      }
    }
    expect(adjust(rect, area, 'nw', 2000, 2000)).toEqual({
      left: 510,
      top: 260,
      width: 360,
      height: 240,
    })
    expect(rect.left).toBe(300)
  })
})
