import { useState } from 'react'
import type { GameEvent } from '../core/events'
import type { GameState } from '../state/game'
import { text, formatTime } from '../localization/text'
import { wallpapers } from '../core/files'
import { version } from '../../package.json'
import { Desktop } from './Desktop'
import { Logo, Mark } from './Icon'
import s from '../styles/shell.module.css'

export type Props = { state: GameState; dispatch: (event: GameEvent) => void; persistent: boolean }

export function Shell({ state, dispatch, persistent }: Props) {
  const boot = state.screen === 'boot'
  const t = text[state.locale]
  const [session, setSession] = useState(0)
  return (
    <main
      data-motion={state.motion}
      style={{ backgroundImage: 'url(' + wallpapers[state.wallpaper] + ')' }}
    >
      {boot && (
        <div className={s.boot}>
          <header>
            <strong>
              <Logo />
              NEXUS OS
            </strong>
            <div className={s.languages}>
              {(['en', 'de'] as const).map((locale) => (
                <button
                  key={locale}
                  lang={locale}
                  aria-pressed={locale === state.locale}
                  onClick={() => dispatch({ type: 'language', locale })}
                >
                  {locale}
                </button>
              ))}
            </div>
          </header>
          <section>
            <svg className={s.wave} width="120" height="36" aria-hidden="true">
              {[3, 5, 11, 6, 16, 30, 12, 23, 8, 4, 10, 19, 34, 13, 22, 10, 6, 13, 7, 3].map(
                (h, i) => (
                  <rect key={i} x={i * 6} y={18 - h / 2} width="3" height={h} />
                ),
              )}
            </svg>
            <h1>
              Unknown
              <br />
              Caller
            </h1>
            <button className={s.action} onClick={() => dispatch({ type: 'start' })}>
              <Mark name="power" size={20} />
              {t.start}
            </button>
          </section>
          <footer>
            <span role="status">{persistent ? t.ready : t.memory}</span>
            <small>v{version}</small>
            <time>{formatTime(state.minute)}</time>
          </footer>
        </div>
      )}
      <Desktop
        key={session}
        state={state}
        persistent={persistent}
        dispatch={(event) => {
          if (event.type === 'reset' || event.type === 'newGame') setSession(session + 1)
          dispatch(event)
        }}
      />
    </main>
  )
}
