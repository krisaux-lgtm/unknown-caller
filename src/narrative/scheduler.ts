import type { Scheduled } from './model'

export interface Clock {
  now(): number
  later(fn: () => void, delay: number): number
  cancel(id: number): void
}
export const browserClock: Clock = {
  now: () => performance.now(),
  later: (fn, delay) => window.setTimeout(fn, delay),
  cancel: (id) => window.clearTimeout(id),
}
export function arm(clock: Clock, event: Scheduled, deliver: () => void, speed = 1) {
  const start = clock.now()
  let live = true
  const id = clock.later(() => {
    if (!live) return
    live = false
    deliver()
  }, event.ms / speed)
  return () => {
    live = false
    clock.cancel(id)
    return Math.max(0, Math.ceil(event.ms - (clock.now() - start) * speed))
  }
}
