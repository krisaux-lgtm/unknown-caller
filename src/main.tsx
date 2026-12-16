import { useEffect, useReducer, useState } from 'react'
import { createRoot } from 'react-dom/client'
import { initial, transition } from './state/game'
import { load, save } from './state/save'
import { Shell } from './os/Shell'

const session = load()
function Game() {
  const [state, dispatch] = useReducer(transition, session.state)
  const [persistent, setPersistent] = useState(session.writable)
  useEffect(() => {
    document.documentElement.lang = state.locale
    if (persistent && !save(state)) setPersistent(false)
  }, [state, persistent])
  return (
    <Shell
      state={state}
      dispatch={(event) => {
        if (event.type === 'reset') setPersistent(save(initial))
        dispatch(event)
      }}
      persistent={persistent}
    />
  )
}

createRoot(document.getElementById('root')!).render(<Game />)
