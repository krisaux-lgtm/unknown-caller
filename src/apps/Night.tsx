import { comparisons } from '../narrative/night/comparison'
import { SourceLinks } from './NightSources'
import { useLayoutEffect, useRef } from 'react'
import { timeline, target, hasSources } from '../narrative/night/runtime'
import { chapters, endings } from '../narrative/night/model'
import { formatTime, names } from '../localization/text'
import { Confirm } from './Controls'
import type { AppProps } from './Application'
import s from '../styles/night.module.css'

export function Night({ props, view }: { props: AppProps; view: string }) {
  const { t, open, state, dispatch, active, frame } = props
  const rows = timeline(state)
  const row = rows.at(-1)
  const run = state.story.run!
  const here = !!row && view === target(row)
  const ref = useRef<HTMLElement>(null)
  useLayoutEffect(() => {
    if (active && here) {
      ref.current?.focus({ preventScroll: true })
      if (frame.app === 'mail' && ref.current?.parentElement)
        ref.current.parentElement.scrollTop = 0
    }
  }, [row?.id, active, here])
  const waiting = t('Waiting for reply…', 'Warte auf Antwort …')
  if (!row) return <section className={s.panel} role="status">{waiting}</section>
  const app = row.place === 'mail' || row.place === 'notes' ? row.place : 'messenger'
  const send = (id: string) => dispatch({ type: 'turn', id, at: rows.length })
  const comparison = comparisons[row.id]
  const ready = hasSources(run, row.id)
  const wrong = row.answers.find((x) => x.id === run.wrong)?.error
  const selectionError = row.id === 'align'
    ? t('Choose the same event on both records.', 'Markiere in beiden Belegen dasselbe Ereignis.')
    : t(
        'Check the record of what actually ran for the channel assignment.',
        'Prüf die Leitungszuordnung im Beleg zum tatsächlichen Durchlauf.',
      )
  const source = row.id === 'source' ? 'Original.txt' : row.id === 'revision'
    ? 'Revision.txt' : row.id === 'import' ? 'Output.txt' : undefined
  const next = () => open(app, target(row))
  return (
    <section
      className={s.panel}
      data-live={here && !run.pending ? row.id : undefined}
      ref={ref}
      tabIndex={-1}
      aria-live="polite"
    >
      <small>{t(...chapters[row.chapter])}</small>
      {run.pending ? (
        <p role="status" data-night-waiting="">{waiting}</p>
      ) : !here ? (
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
          <p>{t(...row.body)}</p>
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
          {row.id === 'route' && <p>{t('Who receives the reply?', 'Wer bekommt die Antwort?')}</p>}
          {comparison && <SourceLinks props={props} ids={comparison.sources} />}
          {source && <SourceLinks props={props} ids={[source]} />}
          {!ready && <p>{t('Save the missing records from their sources to compare them.', 'Sichere die fehlenden Belege an der Quelle, um sie zu vergleichen.')}</p>}
          {ready && comparison?.groups?.map((group) => (
            <fieldset key={group.id} className={s.events}>
              <legend>{t(...group.title)}</legend>
              {Object.entries(group.options).map(([id, label]) => (
                <button
                  key={id}
                  data-event={group.id + ':' + id}
                  aria-pressed={run.picks?.[group.id] === id}
                  onClick={() => dispatch({ type: 'selectEvent', id, group: group.id, at: rows.length })}
                >
                  {t(...label)}
                </button>
              ))}
            </fieldset>
          ))}
          {row.answers.map((x) => (
            <button
              key={row.id + x.id}
              data-turn={x.id}
              disabled={!ready || comparison?.groups?.some((group) => !run.picks?.[group.id])}
              onClick={(e) => {
                if (e.detail < 2) send(x.id)
              }}
            >
              {t(...x.label)}
            </button>
          ))}
          {wrong && <p role="alert">{t(...wrong)}</p>}
          {run.wrong === 'selection' && <p role="alert">{selectionError}</p>}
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
      {view === 'notes' && !!run.sources?.length && (
        <details>
          <summary>{t('Saved sources', 'Gesicherte Belege')} · {run.sources.length}</summary>
          <SourceLinks props={props} ids={run.sources.map((source) => source.id)} />
        </details>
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
                <p>{[r.body, ...(r.beats ?? [])].map((beat) => t(...beat)).join('\n')}</p>
                {r.outgoing && <p>Alex → {t(...r.outgoing)}</p>}
                {reply && <b>→ {t(...reply.label)}</b>}
                {(r.place === 'mira' || r.place === 'unknown') && !r.ending && (
                  <button data-review-message="" onClick={() => open('messenger', r.place + '#' + r.id)}>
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
