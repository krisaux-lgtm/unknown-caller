import type { App } from '../localization/text'

export type Size = { width: number; height: number }
export type Rect = Size & { left: number; top: number }
export type Frame = Rect & {
  app: App
  minimized: boolean
  maximized: boolean
  target?: string
  revision: number
}
export type Edge = 'n' | 's' | 'w' | 'e' | 'nw' | 'ne' | 'sw' | 'se' | 'move'
export type Command =
  | { type: 'open'; app: App; target?: string; area: Size }
  | { type: 'close' | 'minimize' | 'maximize' | 'focus' | 'toggle'; app: App }
  | { type: 'position'; app: App; rect: Rect }
  | { type: 'hideAll' }
const preferred: Record<App, [number, number]> = {
  messenger: [824, 556],
  files: [844, 526],
  mail: [900, 568],
  settings: [610, 586],
  terminal: [692, 426],
  bin: [628, 404],
  image: [834, 556],
  notes: [750, 580],
  document: [644, 520],
}
const clamp = (value: number, min: number, max: number) => Math.min(max, Math.max(min, value))
export function fit(rect: Rect, area: Size): Rect {
  const width = clamp(rect.width, 360, area.width)
  const height = clamp(rect.height, 240, area.height)
  return {
    width,
    height,
    left: clamp(rect.left, 0, area.width - width),
    top: clamp(rect.top, 0, area.height - height),
  }
}
export function geometry(frame: Frame, area: Size) {
  return frame.maximized ? { ...area, left: 0, top: 0 } : fit(frame, area)
}
export function adjust(rect: Rect, area: Size, edge: Edge, dx: number, dy: number): Rect {
  const { left, top, width, height } = rect
  if (edge === 'move') return fit({ ...rect, left: left + dx, top: top + dy }, area)
  const right = left + width,
    bottom = top + height
  const x = edge.includes('w') ? Math.max(0, Math.min(right - 360, left + dx)) : left
  const y = edge.includes('n') ? Math.max(0, Math.min(bottom - 240, top + dy)) : top
  return fit(
    {
      left: x,
      top: y,
      width: (edge.includes('e') ? Math.min(area.width, right + dx) : right) - x,
      height: (edge.includes('s') ? Math.min(area.height, bottom + dy) : bottom) - y,
    },
    area,
  )
}
export function current(stack: Frame[]) {
  return stack
    .slice()
    .reverse()
    .find((w) => !w.minimized)?.app
}
export function manage(stack: Frame[], cmd: Command): Frame[] {
  if (cmd.type === 'hideAll') return stack.map((w) => ({ ...w, minimized: true }))
  const w = stack.find((w) => w.app === cmd.app)
  if (cmd.type === 'position') return stack.map((v) => (v === w ? { ...v, ...cmd.rect } : v))
  const rest = stack.filter((v) => v !== w)
  if (cmd.type === 'close') return rest
  if (!w) {
    if (cmd.type !== 'open') return stack
    const [width, height] = preferred[cmd.app]
    const offset = (stack.length % 4) * 26
    const left = Math.round((cmd.area.width - width) / 2) + offset
    const top = Math.round((cmd.area.height - height) / 2) + offset
    return [
      ...stack,
      {
        app: cmd.app,
        width,
        height,
        left,
        top,
        minimized: false,
        maximized: false,
        target: cmd.target,
        revision: 0,
      },
    ]
  }
  if (cmd.type === 'minimize' || (cmd.type === 'toggle' && current(stack) === cmd.app))
    return stack.map((v) => (v === w ? { ...w, minimized: true } : v))
  if (cmd.type === 'focus' && current(stack) === cmd.app) return stack
  const next = { ...w, minimized: false }
  if (cmd.type === 'maximize') next.maximized = !w.maximized
  if (cmd.type === 'open') {
    next.target = cmd.target
    next.revision++
  }
  return [...rest, next]
}
