import { Collect } from './Notes'
import { gate } from '../investigation/engine'
import { documentFor } from '../investigation/catalog'
import { Fragment, useRef, useLayoutEffect, useEffect, useState } from 'react'
import {
  contacts as ordinary,
  letters as inbox,
  type Contact,
  type Mailbox,
} from '../core/messages'
import { available, files } from '../core/files'
import { formatTime, storyDate, type Translate } from '../localization/text'
import { book, options } from '../narrative/engine'
import { slip } from '../narrative/desk'
import { Icon, Mark } from '../os/Icon'
import type { AppProps } from './Application'
import { Empty } from './Controls'
import s from '../styles/apps.module.css'

function Avatar({ name, color, online }: { name: string; color: string; online: boolean }) {
  return (
    <span className={s.avatar} style={{ background: color }} data-online={online}>
      {name === 'UNKNOWN' ? '?' : name.split(' ').map((part) => part[0])}
    </span>
  )
}
function Typing({ t }: { t: Translate }) {
  return (
    <div className={s.typing} data-typing="">
      <i />
      <i />
      <i />
      {t('Typing…', 'Schreibt…')}
    </div>
  )
}
export function Messenger({ state, dispatch, frame, t, active, open }: AppProps) {
  const { story } = state
  const contacts: Contact[] = book.chapter.conversations
    .map((c) => ({
      id: c.id,
      name: t(...book.characters.get(c.participant)!.name),
      color: '#a9bdc9',
      online: !story.checkpoint,
      typing:
        story.pending?.phase === 'typing' &&
        book.nodes.get(story.pending.id)?.conversation === c.id,
      history: story.log
        .filter((m) => m.conversation === c.id)
        .map((m) => ({ ...m, body: book.messages.get(m.id)!.body })),
    }))
    .filter((c) => c.history.length)
  contacts.push(...ordinary.map((c) => (c.typing && story.node ? { ...c, typing: false } : c)))
  const [id, setId] = useState(frame.target || contacts[0].id)
  const [all, setAll] = useState(false)
  const contact = contacts.find((c) => c.id === id) ?? contacts[0]
  const chat = useRef<HTMLDivElement>(null)
  const [following, follow] = useState(true)
  const live = story.node && book.nodes.get(story.node)!.conversation === contact.id
  const replies = live ? options(story, state.journal) : []
  const select = (next: string) => {
    follow(true)
    setId(next)
  }
  useLayoutEffect(() => {
    if (frame.target) select(frame.target)
  }, [frame.revision])
  useLayoutEffect(() => {
    const el = chat.current!
    if (!following) return
    const end = () => {
      el.scrollTop = el.scrollHeight
    }
    end()
    const observer = new ResizeObserver(end)
    observer.observe(el)
    return () => observer.disconnect()
  }, [following, id, contact.history.length, contact.typing, active, state.locale, replies.length])
  useEffect(() => {
    if (active && following && state.unread.includes(contact.id))
      dispatch({ type: 'read', id: contact.id })
  }, [active, following, contact.id, state.unread])
  const status = (online: boolean) => (online ? 'Online' : 'Offline')
  return (
    <div className={s.split}>
      <aside className={s.sidebar}>
        <div className={s.tabs}>
          <button aria-pressed={!all} onClick={() => setAll(false)}>
            Chats
          </button>
          <button aria-pressed={all} onClick={() => setAll(true)}>
            {t('Contacts', 'Kontakte')}
          </button>
        </div>
        {contacts
          .filter((c) => all || c.history.length)
          .map((c) => {
            const last = c.history.at(-1)
            return (
              <button key={c.id} aria-pressed={c.id === id} onClick={() => select(c.id)}>
                <Avatar {...c} />
                <span>
                  <b>{c.name}</b>
                  <small>{!all && last ? t(...last.body) : status(c.online)}</small>
                </span>
                {!all && last && <time>{formatTime(last.minute)}</time>}
                {state.unread.includes(c.id) && <i aria-label={t('Unread', 'Ungelesen')} />}
              </button>
            )
          })}
      </aside>
      <div className={s.pane}>
        <div className={s.person}>
          <Avatar {...contact} />
          <span>
            <b>{contact.name}</b>
            <small>{status(contact.online)}</small>
          </span>
        </div>
        <div
          ref={chat}
          key={contact.id}
          className={s.chat}
          role="log"
          tabIndex={0}
          aria-label={contact.name}
          onScroll={(e) => {
            const el = e.currentTarget
            if (el.clientHeight) follow(el.scrollHeight - el.scrollTop - el.clientHeight < 24)
          }}
        >
          {contact.history.map((m, i) => (
            <Fragment key={i}>
              {(!i || m.day !== contact.history[i - 1].day) && (
                <small>{storyDate(state.locale, m.day ?? 0)}</small>
              )}
              <div data-mine={!!m.mine}>
                {t(...m.body)}
                <time>{formatTime(m.minute)}</time>
              </div>
            </Fragment>
          ))}
          {contact.typing && <Typing t={t} />}
          {!contact.history.length && (
            <Empty>{t('No messages yet', 'Noch keine Nachrichten')}</Empty>
          )}
        </div>
        {contact.id === 'mira' && (
          <div className={s.replies}>
            <Collect {...{ state, t, dispatch, open }} id="train" />
          </div>
        )}
        {!following && (
          <button className={s.jump} onClick={() => follow(true)}>
            ↓ {t('Latest messages', 'Neueste Nachrichten')}
          </button>
        )}
        {live &&
          following &&
          (story.checkpoint ? (
            <footer className={s.finish} data-complete="" aria-live="polite">
              <small>{t('Chapter 1 complete', 'Kapitel 1 abgeschlossen')}</small>
              <strong>{t(...book.chapter.title)}</strong>
              <span>{t('End of preview', 'Ende der Vorschau')}</span>
            </footer>
          ) : (
            <div
              className={s.replies}
              role="group"
              aria-label={t('Reply', 'Antworten')}
              aria-live="polite"
            >
              {gate(story, state.journal) ? (
                <button data-investigate="" onClick={() => open('notes')}>
                  {story.node === 'sound'
                    ? t('Notes · Check the booking', 'Notizen · Buchung prüfen')
                    : t('Notes · Compare desk records', 'Notizen · Belege vergleichen')}{' '}
                  <Mark name="open" size={14} />
                </button>
              ) : replies.length ? (
                replies.map((c) => (
                  <button
                    key={c.id}
                    data-reply={c.id}
                    data-silent={!!c.silent}
                    onClick={() => {
                      chat.current?.focus({ preventScroll: true })
                      dispatch({ type: 'reply', id: c.id })
                    }}
                  >
                    {t(...c.body)}
                  </button>
                ))
              ) : (
                <button disabled>
                  <Mark name="send" size={15} />
                  {t('Waiting for reply', 'Warten auf Antwort')}
                </button>
              )}
            </div>
          ))}
      </div>
    </div>
  )
}

export function Mail({ state, dispatch, t, frame, open }: AppProps) {
  const letters = state.story.receipt ? [slip(state.story.receipt.minute), ...inbox] : inbox
  const [id, setId] = useState(frame.target || letters[0].id)
  const letter = letters.find((m) => m.id === id) ?? letters[0]
  const { box, attachment } = letter
  useEffect(() => {
    if (frame.target) setId(frame.target)
  }, [frame.revision])
  useEffect(() => {
    dispatch({ type: 'read', id: letter.id })
  }, [letter.id])
  const boxes: Record<Mailbox, string> = {
    inbox: t('Inbox', 'Posteingang'),
    sent: t('Sent', 'Gesendet'),
    drafts: t('Drafts', 'Entwürfe'),
  }
  return (
    <>
      <div className={s.toolbar}>
        {(['inbox', 'sent', 'drafts'] as const).map((f) => (
          <button
            key={f}
            aria-pressed={box === f}
            onClick={() => setId(letters.find((m) => m.box === f)!.id)}
          >
            <Mark name={f === 'sent' ? 'send' : f === 'inbox' ? f : 'draft'} />
            {boxes[f]}
          </button>
        ))}
      </div>
      <div className={s.split}>
        <aside className={s.sidebar}>
          {letters
            .filter((m) => m.box === box)
            .map((m) => (
              <button key={m.id} aria-pressed={m.id === id} onClick={() => setId(m.id)}>
                <span>
                  <b>{m.name}</b>
                  <small>{t(...m.title)}</small>
                </span>
                <time>{formatTime(m.minute)}</time>
                {state.unread.includes(m.id) && <i aria-label={t('Unread', 'Ungelesen')} />}
              </button>
            ))}
        </aside>
        <article className={s.letter} key={letter.id}>
          <small>
            {storyDate(state.locale, letter.id === 'slip' ? state.story.receipt!.day : 0)} ·{' '}
            {formatTime(letter.minute)}
          </small>
          <h2>{t(...letter.title)}</h2>
          <b>
            {box === 'inbox' ? t('From', 'Von') : t('To', 'An')} · {letter.name}
          </b>{' '}
          <small>&lt;{letter.address}&gt;</small>
          <p>{t(...letter.body)}</p>
          {letter.id === 'booking' && <Collect {...{ state, t, dispatch, open }} id="booking" />}
          {attachment && (
            <button
              className={s.attachment}
              disabled={!available(state, attachment) && !documentFor(attachment)?.archive}
              onClick={() =>
                open(
                  files[attachment].kind,
                  (available(state, attachment) ? '' : 'archive:') + attachment,
                )
              }
            >
              <Icon app={files[attachment].kind} size={34} />
              <span>
                {attachment}
                <small>
                  {available(state, attachment)
                    ? files[attachment].size
                    : documentFor(attachment)?.archive
                      ? t('Open archive copy', 'Archivkopie öffnen')
                      : t('File unavailable', 'Datei nicht verfügbar')}
                </small>
              </span>
              <Mark name="open" size={16} />
            </button>
          )}
        </article>
      </div>
    </>
  )
}
