import { usePlayback } from './narrative/usePlayback'
import { useLayoutEffect, useReducer, useState } from 'react'
import { createRoot } from 'react-dom/client'
import { transition } from './state/game'
import { openSession } from './state/save'
import { Shell } from './os/Shell'

const session = openSession()
function Game() {
  const [state, dispatch] = useReducer(transition, session.state)
  const [persistent, setPersistent] = useState(session.writable)
  const freeze = usePlayback(state, dispatch)
  useLayoutEffect(() => {
    document.documentElement.lang = state.locale
    if (persistent && !session.persist(state)) setPersistent(false)
  }, [state, persistent])
  return (
    <Shell
      state={state}
      dispatch={(event) => {
        if (event.type === 'lock' || (event.type === 'preference' && event.key === 'fastDialogue')) freeze()
        if (event.type === 'reset') setPersistent(session.reset())
        dispatch(event)
      }}
      persistent={persistent}
    />
  )
}

createRoot(document.getElementById('root')!).render(<Game />)
