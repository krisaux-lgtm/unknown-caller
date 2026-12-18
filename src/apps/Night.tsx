import { useLayoutEffect, useRef } from 'react'
import { timeline, target } from '../narrative/night/runtime'
import { chapters, endings } from '../narrative/night/model'
import { formatTime, names } from '../localization/text'
import { Confirm } from './Controls'
import type { AppProps } from './Application'
import s from '../styles/night.module.css'

export function Night({ props, view }: { props: AppProps; view: string }) {
  const { t, open, state, dispatch, active, frame } = props
  const rows = timeline(state)
  const row = rows.at(-1)!
  const run = state.story.run!
  const here = view === target(row)
  const ref = useRef<HTMLElement>(null)
  useLayoutEffect(() => {
    if (active && here) {
      ref.current?.focus({ preventScroll: true })
      if (frame.app === 'mail' && ref.current?.parentElement)
        ref.current.parentElement.scrollTop = 0
    }
  }, [row.id, active, here])
  const app = row.place === 'mail' || row.place === 'notes' ? row.place : 'messenger'
  const send = (id: string) => dispatch({ type: 'turn', id, at: rows.length })
  const wrong = row.answers.find((x) => x.id === run.wrong)?.error
  const next = () => open(app, target(row))
  return (
    <section
      className={s.panel}
      data-live={here ? row.id : undefined}
      ref={ref}
      tabIndex={-1}
      aria-live="polite"
    >
      <small>{t(...chapters[row.chapter])}</small>
      {!here ? (
        <button data-follow="" onClick={next}>
          → {t(...names[app])} ·{' '}
          {row.title
            ? t(...row.title)
            : row.place === 'mira'
              ? 'Mira'
              : row.place === 'unknown'
                ? 'UNKNOWN'
                : t('Current record', 'Aktueller Beleg')}
        </button>
      ) : row.ending ? (
        <>
          <h2>{t(...endings[row.ending])}</h2>
          <button onClick={() => open('notes', 'review')}>
            {t('Review run', 'Verlauf ansehen')}
          </button>
          <Confirm
            t={t}
            label={t('New game', 'Neues Spiel')}
            detail={t(
              'Replace this run, clippings and notes? Preferences will stay.',
              'Diesen Durchlauf samt Belegen und Notizen ersetzen? Einstellungen bleiben erhalten.',
            )}
            action={() => dispatch({ type: 'newGame' })}
          />
        </>
      ) : (
        <>
          {view === 'notes' && <p>{t(...row.body)}</p>}
          {row.answers.map((x) => (
            <button
              key={row.id + x.id}
              data-turn={x.id}
              onClick={(e) => {
                if (e.detail < 2) send(x.id)
              }}
            >
              {t(...x.label)}
            </button>
          ))}
          {wrong && <p role="alert">{t(...wrong)}</p>}
          {row.hints && (
            <>
              {run.hint < 3 && (
                <button data-help="" onClick={() => send('hint')}>
                  {t('Hint', 'Hinweis')} {run.hint + 1}/3
                </button>
              )}
              {row.hints.slice(0, run.hint).map((h, i) => (
                <p key={i}>{t(...h)}</p>
              ))}
            </>
          )}
        </>
      )}
      {view === 'notes' && (
        <details key={frame.revision} open={frame.target === 'review' || undefined}>
          <summary>
            {t('Session records', 'Sitzungsprotokoll')} · {rows.length}
          </summary>
          {rows.map((r, i) => {
            const reply = r.answers.find((a) => a.id === rows[i + 1]?.via)
            return (
              <article key={i}>
                <small>
                  {formatTime(r.minute)} ·{' '}
                  {r.title
                    ? t(...r.title)
                    : r.place === 'notes'
                      ? t(...names.notes)
                      : r.place === 'mira'
                        ? 'Mira'
                        : 'UNKNOWN'}
                </small>
                <p>{t(...r.body)}</p>
                {r.outgoing && <p>Alex → {t(...r.outgoing)}</p>}
                {reply && <b>→ {t(...reply.label)}</b>}
                {(r.place === 'mira' || r.place === 'unknown') && !r.ending && (
                  <button onClick={() => open('messenger', r.place + '#' + r.id)}>
                    {t('Show message', 'Nachricht anzeigen')}
                  </button>
                )}
                {r.place === 'mail' && (
                  <button onClick={() => open('mail', target(r))}>
                    {t('Open source', 'Quelle öffnen')}
                  </button>
                )}
              </article>
            )
          })}
          <button onClick={() => open('messenger', 'unknown')}>
            {t('Earlier messages', 'Frühere Nachrichten')}
          </button>
        </details>
      )}
    </section>
  )
}
