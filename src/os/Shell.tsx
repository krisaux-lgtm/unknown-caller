import type { GameEvent } from '../core/events'
import type { GameState } from '../state/game'
import { text } from '../localization/text'
import { version } from '../../package.json'
import s from '../styles/shell.module.css'

type Props = {state:GameState, dispatch:(event:GameEvent)=>void, persistent:boolean}

export function Shell({state, dispatch, persistent}: Props) {
  const boot = state.screen === 'boot'
  const t = text[state.locale]
  return <main className={boot ? s.boot : s.desktop}>
    <header>
      <strong><svg width="32" height="28" viewBox="0 0 32 28" aria-hidden="true">
        <path fill="currentColor" d="M1 26V9l6 6v11zm0-24h8l22 24h-8zm24 0h6v17l-6-6z"/>
      </svg>NEXUS OS</strong>
      <div className={s.languages}>
        {(['en','de'] as const).map(locale =>
          <button key={locale} lang={locale} aria-pressed={locale===state.locale}
            onClick={()=>dispatch({type:'language', locale})}>{locale}</button>)}
      </div>
    </header>
    <section>
      {boot ? <>
        <svg className={s.wave} width="120" height="36" aria-hidden="true">
          {[3,5,11,6,16,30,12,23,8,4,10,19,34,13,22,10,6,13,7,3].map((h,i)=>
            <rect key={i} x={i*6} y={18-h/2} width="3" height={h}/>)}
        </svg>
        <h1>Unknown<br/>Caller</h1>
      </> : <><h1>23:47</h1><p>{t.date}</p></>}
      <button className={s.action} onClick={()=>dispatch({type:boot?'start':'lock'})}>
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
          <path d={boot?'M12 2v10 M6.5 5.5a9 9 0 1 0 11 0':'M5 10h14v11H5z M8 10V7a4 4 0 0 1 8 0v3'}/>
        </svg>{boot?t.start:t.lock}
      </button>
    </section>
    <footer>
      <span role="status">{persistent ? boot?t.ready:t.active : t.memory}</span>
      <small>v{version}</small>
      <time>23:47</time>
    </footer>
  </main>
}
