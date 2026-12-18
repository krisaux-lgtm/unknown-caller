import { Night } from './Night'
import { Mark } from '../os/Icon'
import { useState, useLayoutEffect, useRef } from 'react'
import {
  categories,
  clue,
  documentFor,
  puzzles,
  puzzle,
  type Clue,
  type Puzzle,
} from '../investigation/catalog'
import { has, done, ready, objective, dialoguePuzzle } from '../investigation/engine'
import { available, type FileId } from '../core/files'
import { names, formatTime, storyDate } from '../localization/text'
import type { AppProps } from './Application'
import s from '../styles/notes.module.css'

export function Collect({
  id,
  state,
  dispatch,
  t,
  open,
}: Pick<AppProps, 'state' | 'dispatch' | 't' | 'open'> & { id: Clue }) {
  const saved = has(state.journal, id)
  return (
    <button
      className={s.clip}
      data-collect={id}
      onClick={() => (saved ? open('notes') : dispatch({ type: 'collect', id }))}
    >
      {saved
        ? t('✓ View in Notes', '✓ In Notizen ansehen')
        : t('+ Save to Notes', '+ In Notizen sichern')}
    </button>
  )
}
export function Help({ p, state, dispatch, t }: AppProps & { p: Puzzle }) {
  const level = state.journal.progress[p.id]?.hint ?? 0
  return (
    <div className={s.help}>
      {level < 3 && (
        <button data-hint={p.id} onClick={() => dispatch({ type: 'hint', id: p.id })}>
          {t('Hint', 'Hinweis')} {level + 1}/3
        </button>
      )}
      <div aria-live="polite">
        {p.hints.slice(0, level).map((h, i) => (
          <p key={i}>
            {i + 1} · {t(...h)}
          </p>
        ))}
      </div>
    </div>
  )
}
function Sources({ p, state, t, open }: AppProps & { p: Puzzle }) {
  return (
    <div className={s.row}>
      {p.needs
        .filter((id) => !has(state.journal, id))
        .map((id) => {
          const { source } = clue(id)
          const doc = documentFor(source.target)
          const label = doc ? doc.id : id === 'train' ? 'Mira' : 'North Shore'
          if (id === 'call' && !state.story.receipt) return null
          return (
            <button
              key={id}
              data-find={id}
              onClick={() => (doc ? open('mail', doc.archive) : open(source.app, source.target))}
            >
              {doc ? t('Mail', 'E-Mail') : t(...names[source.app])} · {label}{' '}
              <Mark name="open" size={13} />
            </button>
          )
        })}
    </div>
  )
}
export function Password(props: AppProps) {
  const { state, t, dispatch } = props,
    p = puzzle('wallet')
  const [input, setInput] = useState('')
  const attempts = state.journal.progress[p.id]?.attempts
  return (
    <section className={s.pad}>
      <small>{t('LOCKED  /  LOCAL COPY', 'GESPERRT  /  LOKALE KOPIE')}</small>
      <h2>Keycard.txt</h2>
      <p>{t(...p.question)}</p>
      {ready(state.journal, p) ? (
        <form
          className={s.row}
          onSubmit={(e) => {
            e.preventDefault()
            dispatch({ type: 'solve', id: p.id, answer: input })
            setInput('')
          }}
        >
          <input
            aria-label={t('Wallet code', 'Mappencode')}
            placeholder="•• ••••"
            inputMode="numeric"
            autoComplete="off"
            maxLength={14}
            value={input}
            onChange={(e) => setInput(e.target.value)}
          />
          <button disabled={!input.trim()}>{t('Unlock', 'Entsperren')}</button>
        </form>
      ) : (
        <>
          <p>
            {t(
              'Save both travel details to Notes first.',
              'Sichere zuerst beide Reiseangaben in den Notizen.',
            )}
          </p>
          <Sources {...props} p={p} />
        </>
      )}
      {!!attempts && (
        <p key={attempts} role="alert">
          {t(
            'Code rejected. Check the order and try again.',
            'Code abgelehnt. Reihenfolge prüfen und erneut versuchen.',
          )}
        </p>
      )}
      <Help {...props} p={p} />
    </section>
  )
}

export function Notes(props: AppProps) {
  const { state, t, dispatch, open, frame } = props,
    j = state.journal,
    p = objective(state)
  const [query, search] = useState(''),
    [filter, select] = useState('')
  const pane = useRef<HTMLDivElement>(null)
  useLayoutEffect(() => {
    if (pane.current) pane.current.scrollTop = 0
  }, [frame.revision, p?.id, state.story.run?.steps.length])
  const results = j.entries.filter((e) => {
    const c = clue(e.id)
    return (
      (!filter || filter === c.category || (filter === 'star' && e.star)) &&
      [t(...c.title), t(...c.body), c.source.target]
        .join(' ')
        .toLowerCase()
        .includes(query.trim().toLowerCase())
    )
  })
  const dialogue = dialoguePuzzle(state.story, j)
  const chat = state.story.node && (
    <button data-return="" onClick={() => open('messenger', 'unknown')}>
      UNKNOWN <Mark name="open" size={13} />
    </button>
  )
  return (
    <div className={s.book} ref={pane}>
      {state.story.run ? (
        <Night props={props} view="notes" />
      ) : (
        <section className={s.focus}>
          <div className={s.row}>
            <small>{t('NORTH SHORE  /  PRIVATE', 'NORDUFER  /  PRIVAT')}</small>
            {chat}
          </div>
          {p && (
            <>
              <h2>{t(...p.title)}</h2>
              {p.id === 'wallet' ? (
                <>
                  <p>{t(...p.question)}</p>
                  <button data-wallet="" onClick={() => open('mail', 'booking')}>
                    {t('Open the protected key register', 'Geschütztes Schlüsselbuch öffnen')}{' '}
                    <Mark name="open" size={13} />
                  </button>
                </>
              ) : p.id === 'timeline' && !state.story.receipt ? (
                <>
                  <p>
                    {t(
                      'Keep the register for comparison.',
                      'Sichere das Schlüsselbuch zum Vergleich.',
                    )}
                  </p>
                  <Sources {...props} p={p} />
                </>
              ) : (
                <>
                  <p>
                    {p.id === 'reservation' && !ready(j, p)
                      ? t(
                          'Compare the booking in Mail with our travel plans.',
                          'Vergleiche die Buchung in E-Mail mit unseren Reiseplänen.',
                        )
                      : t(...p.question)}
                  </p>
                  {!ready(j, p) ? (
                    <>
                      <small>
                        {t(
                          'Save the missing records to Notes',
                          'Fehlende Belege in Notizen sichern',
                        )}
                      </small>
                      <Sources {...props} p={p} />
                    </>
                  ) : (
                    <div className={s.row}>
                      {Object.entries(p.answers!).map(([answer, label]) => (
                        <button
                          key={answer}
                          data-answer={answer}
                          onClick={() => dispatch({ type: 'solve', id: p.id, answer })}
                        >
                          {t(...label)}
                        </button>
                      ))}
                    </div>
                  )}
                  {!!j.progress[p.id]?.attempts && (
                    <p key={j.progress[p.id]?.attempts} role="alert">
                      {t(
                        'That doesn’t fit both records. Compare them again.',
                        'Das passt nicht zu beiden Belegen. Vergleiche sie noch einmal.',
                      )}
                    </p>
                  )}
                </>
              )}
              {(p.id !== 'timeline' || state.story.receipt) && <Help {...props} p={p} />}
            </>
          )}
          {puzzles
            .filter((x) => done(j, x.id) && x.gate)
            .map((x) => (
              <p className={s.result} key={x.id} data-result={x.id}>
                ✓ {t(...x.result)}
              </p>
            ))}
          {dialogue && (
            <>
              <h2>{t(...dialogue.title)}</h2>
              <p>{t(...dialogue.question)}</p>
              <Help {...props} p={dialogue} />
            </>
          )}
        </section>
      )}
      <div className={s.row}>
        <input
          type="search"
          aria-label={t('Search', 'Suche')}
          placeholder={t('Search clippings', 'Belege durchsuchen')}
          value={query}
          onChange={(e) => search(e.target.value)}
        />
        <select
          aria-label={t('Filter', 'Filter')}
          value={filter}
          onChange={(e) => select(e.target.value)}
        >
          <option value="">{t('All clippings', 'Alle Belege')}</option>
          <option value="star">★ {t('Important', 'Wichtig')}</option>
          {Object.entries(categories)
            .filter(([id]) => j.entries.some((e) => clue(e.id).category === id))
            .map(([id, label]) => (
              <option key={id} value={id}>
                {t(...label)}
              </option>
            ))}
        </select>
      </div>
      <div className={s.columns}>
        <div>
          {!results.length && <p>{t('No clippings here.', 'Keine Belege vorhanden.')}</p>}
          {results
            .slice()
            .reverse()
            .map((e) => {
              const c = clue(e.id),
                { app, target } = c.source,
                doc = documentFor(target)
              const missing = doc && !available(state, target as FileId)
              const related = c.related.filter((id) => has(j, id))
              return (
                <article key={e.id}>
                  <button
                    className={s.star}
                    aria-pressed={e.star}
                    aria-label={t('Important', 'Wichtig') + ' · ' + t(...c.title)}
                    onClick={() => dispatch({ type: 'star', id: e.id })}
                  >
                    {e.star ? '★' : '☆'}
                  </button>
                  <small>
                    {t(...categories[c.category])} · {storyDate(state.locale, e.day)} ·{' '}
                    {formatTime(e.minute)}
                  </small>
                  <h3>{t(...c.title)}</h3>
                  <p>{t(...c.body)}</p>
                  {related.length > 0 && (
                    <small>
                      {t('Related', 'Verwandt')} ·{' '}
                      {related.map((id) => t(...clue(id).title)).join(' / ')}
                    </small>
                  )}
                  <div>
                    <button
                      data-source={e.id}
                      disabled={missing && !doc.archive}
                      onClick={() => (missing ? open('mail', doc.archive) : open(app, target))}
                    >
                      {missing
                        ? doc.archive
                          ? t('Mail archive', 'Mailarchiv')
                          : t('Original removed', 'Original gelöscht')
                        : t(...names[app])}{' '}
                      <Mark name="open" size={13} />
                    </button>
                    {e.via === 'terminal' && <small> · Terminal</small>}
                  </div>
                </article>
              )
            })}
        </div>
        <label>
          {t('My notes', 'Meine Notizen')}
          <textarea
            value={j.notes}
            maxLength={4000}
            placeholder={t('Write here…', 'Hier schreiben…')}
            onChange={(e) => dispatch({ type: 'write', text: e.target.value })}
          />
        </label>
      </div>
    </div>
  )
}
