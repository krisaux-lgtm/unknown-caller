import { useRef, useLayoutEffect, type Dispatch } from 'react'
import { flushSync } from 'react-dom'
import type { GameEvent } from '../core/events'
import type { GameState } from '../state/game'
import { arm, browserClock } from './scheduler'
import { book, options } from './engine'

export function usePlayback(state: GameState, dispatch: Dispatch<GameEvent>) {
  const task = state.story.pending
  const freeze = useRef<() => void>(() => {})
  useLayoutEffect(() => {
    if (!task || state.screen !== 'desktop') return
    const speed = import.meta.env.DEV && new URLSearchParams(location.search).has('fast') ? 20 : 1
    let stop: (() => number) | undefined
    function resume() {
      if (!document.hidden && !stop && task)
        stop = arm(
          browserClock,
          task,
          () => flushSync(() => dispatch({ type: 'due', event: task })),
          speed,
        )
    }
    function pause() {
      if (!stop || !task) return
      const ms = stop()
      stop = undefined
      flushSync(() => dispatch({ type: 'suspend', event: task, ms }))
    }
    freeze.current = pause
    const visibility = () => (document.hidden ? pause() : resume())
    resume()
    document.addEventListener('visibilitychange', visibility)
    window.addEventListener('pagehide', pause)
    window.addEventListener('pageshow', resume)
    return () => {
      freeze.current = () => {}
      stop?.()
      document.removeEventListener('visibilitychange', visibility)
      window.removeEventListener('pagehide', pause)
      window.removeEventListener('pageshow', resume)
    }
  }, [task, state.screen, dispatch])

  useLayoutEffect(() => {
    if (!import.meta.env.DEV) return
    const s = state.story
    const n = s.node && book.nodes.get(s.node)
    Object.assign(window, {
      nexusStory: {
        inspect: () =>
          structuredClone({ ...s, options: options(s, state.journal), branches: n && n.branches }),
        step: () => task && dispatch({ type: 'due', event: task }),
        choose: (id: string) => dispatch({ type: 'reply', id }),
        reset: () => {
          if (confirm('Reset local NEXUS save?')) dispatch({ type: 'reset' })
        },
      },
    })
    return () => {
      Reflect.deleteProperty(window, 'nexusStory')
    }
  }, [state, dispatch, task])
  return () => freeze.current()
}
