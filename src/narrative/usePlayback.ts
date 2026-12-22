import { useRef, useLayoutEffect, type Dispatch } from 'react'
import { flushSync } from 'react-dom'
import type { GameEvent } from '../core/events'
import type { GameState } from '../state/game'
import { arm, browserClock } from './scheduler'
import { book, options } from './engine'

export function usePlayback(state: GameState, dispatch: Dispatch<GameEvent>) {
  const task = state.story.pending
  const continuation = state.story.run?.pending
  const pending = task ?? continuation
  const freeze = useRef<() => void>(() => {})
  useLayoutEffect(() => {
    if (!pending || state.screen !== 'desktop') return
    const speed = import.meta.env.DEV && new URLSearchParams(location.search).has('fast') ? 20 : state.fastDialogue ? 2.5 : 1
    let stop: (() => number) | undefined
    function resume() {
      if (!document.hidden && !stop && pending)
        stop = arm(
          browserClock,
          pending,
          () => {
            if (document.hidden) {
              pause()
              return
            }
            flushSync(deliver)
          },
          speed,
        )
    }
    function deliver() {
      if (task) dispatch({ type: 'due', event: task })
      else if (continuation) dispatch({ type: 'nightDue', event: continuation })
    }
    function pause() {
      if (!stop) return
      const ms = stop()
      stop = undefined
      flushSync(() => {
        if (task) dispatch({ type: 'suspend', event: task, ms })
        else if (continuation) dispatch({ type: 'nightSuspend', event: continuation, ms })
      })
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
  }, [pending, state.screen, state.fastDialogue, dispatch])

  useLayoutEffect(() => {
    if (!import.meta.env.DEV) return
    const s = state.story
    const n = s.node && book.nodes.get(s.node)
    Object.assign(window, {
      nexusStory: {
        inspect: () =>
          structuredClone({ ...s, options: options(s, state.journal), branches: n && n.branches }),
        step: () => {
          if (task) dispatch({ type: 'due', event: task })
          else if (continuation) dispatch({ type: 'nightDue', event: continuation })
        },
        choose: (id: string) => dispatch({ type: 'reply', id }),
        reset: () => {
          if (confirm('Reset local NEXUS save?')) dispatch({ type: 'reset' })
        },
      },
    })
    return () => {
      Reflect.deleteProperty(window, 'nexusStory')
    }
  }, [state, dispatch, task, continuation])
  return () => freeze.current()
}
