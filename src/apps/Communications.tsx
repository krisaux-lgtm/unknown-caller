import { useEffect, useState } from 'react'
import { contacts, letters, type Mailbox } from '../core/messages'
import { available, files } from '../core/files'
import { formatTime, text, type Translate } from '../localization/text'
import { Icon, Mark } from '../os/Icon'
import type { AppProps } from './Application'
import { Empty } from './Controls'
import s from '../styles/apps.module.css'

function Avatar({ name, color, online }: { name: string; color: string; online: boolean }) {
  return (
    <span className={s.avatar} style={{ background: color }} data-online={online}>
      {name.split(' ').map((part) => part[0])}
    </span>
  )
}
function Typing({ t }: { t: Translate }) {
  return (
    <div className={s.typing}>
      <i />
      <i />
      <i />
      {t('Typing…', 'Schreibt…')}
    </div>
  )
}
export function Messenger({ state, dispatch, frame, t }: AppProps) {
  const [id, setId] = useState(frame.target || contacts[0].id)
  const [all, setAll] = useState(false)
  const contact = contacts.find((c) => c.id === id) ?? contacts[0]
  useEffect(() => {
    if (frame.target) setId(frame.target)
  }, [frame.revision])
  useEffect(() => {
    dispatch({ type: 'read', id: contact.id })
  }, [contact.id])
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
              <button key={c.id} aria-pressed={c.id === id} onClick={() => setId(c.id)}>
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
        <div key={contact.id} className={s.chat}>
          {!!contact.history.length && <small>{text[state.locale].date}</small>}
          {contact.history.map((m, i) => (
            <div key={i} data-mine={!!m.mine}>
              {t(...m.body)}
              <time>{formatTime(m.minute)}</time>
            </div>
          ))}
          {contact.typing && <Typing t={t} />}
          {!contact.history.length && <Empty>{t('No messages yet', 'Noch keine Nachrichten')}</Empty>}
        </div>
      </div>
    </div>
  )
}

export function Mail({ state, dispatch, t, frame, open }: AppProps) {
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
            {text[state.locale].date} · {formatTime(letter.minute)}
          </small>
          <h2>{t(...letter.title)}</h2>
          <b>
            {box === 'inbox' ? t('From', 'Von') : t('To', 'An')} · {letter.name}
          </b>{' '}
          <small>&lt;{letter.address}&gt;</small>
          <p>{t(...letter.body)}</p>
          {attachment && (
            <button
              className={s.attachment}
              disabled={!available(state, attachment)}
              onClick={() => open(files[attachment].kind, attachment)}
            >
              <Icon app={files[attachment].kind} size={34} />
              <span>
                {attachment}
                <small>
                  {available(state, attachment)
                    ? files[attachment].size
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
