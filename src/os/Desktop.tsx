import { useEffect, useLayoutEffect, useReducer, useRef, useState, type MouseEvent } from 'react'
import {
  apps,
  storyDate,
  formatTime,
  names,
  text,
  translator,
  type App,
} from '../localization/text'
import type { Props } from './Shell'
import { current, manage } from './windows'
import { Icon, Logo, Mark } from './Icon'
import { Window } from './Window'
import { Application } from '../apps/Application'
import { book } from '../narrative/engine'
import { contacts, letters } from '../core/messages'
import s from '../styles/desktop.module.css'
import { version } from '../../package.json'

type Menu =
  { kind: 'launcher' | 'notifications' } | { kind: 'context'; x: number; y: number; app?: App }
const shortcuts = apps.slice(0, 6).concat('notes')
const pinned = apps.slice(0, 4).concat('notes')
export function Desktop({ state, dispatch, persistent }: Props) {
  const { locale, minute, history, unread } = state
  const t = translator(locale),
    labels = text[locale]
  const areaRef = useRef<HTMLDivElement>(null)
  const menuRef = useRef<HTMLDivElement>(null)
  const previous = useRef<HTMLElement | null>(null)
  const returnTo = useRef<HTMLElement | null>(null)
  const [area, setArea] = useState({ width: 0, height: 0 })
  const [stack, send] = useReducer(manage, [])
  const [selected, select] = useState<App>()
  const [menu, setMenu] = useState<Menu>()
  const active = current(stack)
  const visible = state.screen === 'desktop'
  const count = history.filter((n) => !n.read).length
  const badges: Partial<Record<App, number>> = {
    messenger:
      Number(unread.includes('unknown')) + contacts.filter((c) => unread.includes(c.id)).length,
    mail:
      unread.filter((id) => id.startsWith('night.')).length +
      Number(unread.includes('slip')) +
      letters.filter((c) => unread.includes(c.id)).length,
  }
  useLayoutEffect(() => {
    const el = areaRef.current!
    if (!visible) {
      setMenu(undefined)
      return
    }
    const measure = () => setArea({ width: el.clientWidth, height: el.clientHeight })
    measure()
    const observer = new ResizeObserver(measure)
    observer.observe(el)
    return () => observer.disconnect()
  }, [visible])
  useLayoutEffect(() => {
    if (!menu) return
    const panel = menuRef.current!
    if (menu.kind === 'context') {
      panel.style.left = Math.max(0, Math.min(menu.x, area.width - panel.offsetWidth - 4)) + 'px'
      panel.style.top = Math.max(0, Math.min(menu.y, area.height - panel.offsetHeight - 4)) + 'px'
    }
    previous.current = document.activeElement as HTMLElement
    panel.querySelector<HTMLButtonElement>('button:enabled')?.focus()
  }, [menu, area])
  useLayoutEffect(() => {
    if (!active && visible && !menu && document.activeElement === document.body) {
      const el = areaRef.current!
      const opener = returnTo.current
      const target =
        opener?.isConnected && opener.offsetWidth
          ? opener
          : el.querySelector<HTMLElement>('[data-shortcut][aria-pressed=true]') || el
      target.focus({ preventScroll: true })
    }
  }, [active, visible, menu])
  const open = (app: App, target?: string) => {
    const origin = menu ? previous.current : document.activeElement
    if (
      origin instanceof HTMLElement &&
      origin.closest('[data-shortcut],[data-task],button[data-menu]')
    ) {
      returnTo.current = origin
    }
    setMenu(undefined)
    send({ type: 'open', app, target, area })
  }
  const node = state.story.run ? null : state.story.node
  const [alert, setAlert] = useState<string>()
  const lastNode = useRef<string | null>(null)
  useEffect(() => {
    if (!node || lastNode.current === node) return
    lastNode.current = node
    const n = book.nodes.get(node)!
    if (n.application?.type === 'open') open(n.application.app, n.application.target)
    const target = n.application?.type === 'mail' ? n.application.id : n.conversation
    setAlert(target)
    const timer = window.setTimeout(() => setAlert(undefined), 8500)
    return () => window.clearTimeout(timer)
  }, [node])
  const toast = history.find((n) => alert && n.target === alert && !n.read)
  const lock = () => dispatch({ type: 'lock' })
  const context = (e: MouseEvent, app?: App) => {
    e.preventDefault()
    e.stopPropagation()
    select(app)
    setMenu({ kind: 'context', x: e.clientX, y: e.clientY, app })
  }
  const toggle = (kind: 'launcher' | 'notifications') =>
    setMenu(menu?.kind === kind ? undefined : { kind })
  const title = (app: App) => t(...names[app])
  const icon = (app: App, size: number) => (
    <span className={s.icon}>
      <Icon app={app} size={size} />
      {!!badges[app] && <i>{badges[app]}</i>}
    </span>
  )
  const noticeTitle = t('Notifications', 'Benachrichtigungen')
  const contextApp = menu?.kind === 'context' ? menu.app : undefined
  const running = stack.find((w) => w.app === contextApp)
  return (
    <div
      hidden={!visible}
      className={s.desktop}
      onPointerDownCapture={(e) => {
        if (!(e.target as Element).closest('[data-menu]')) setMenu(undefined)
        if (!(e.target as Element).closest('[data-shortcut]')) select(undefined)
      }}
      onKeyDown={(e) => {
        if (e.target instanceof Element && e.target.closest('dialog')) return
        if (e.key === 'Escape') {
          if (menu) {
            setMenu(undefined)
            previous.current?.focus()
          } else select(undefined)
        }
        if (menu && ['ArrowDown', 'ArrowUp'].includes(e.key)) {
          const buttons = Array.from(
            menuRef.current!.querySelectorAll<HTMLButtonElement>('button:enabled'),
          )
          const index = buttons.indexOf(document.activeElement as HTMLButtonElement)
          buttons[
            (index + (e.key === 'ArrowDown' ? 1 : -1) + buttons.length) % buttons.length
          ]?.focus()
          e.preventDefault()
        }
        if (e.key === 'F6' && !menu) {
          e.preventDefault()
          const windows = stack.filter((w) => !w.minimized)
          if (windows.length > 1) send({ type: 'focus', app: windows[0].app })
          else if (windows.length === 1)
            areaRef.current?.querySelector<HTMLElement>('[data-active=true]')?.focus()
        }
      }}
    >
      <div
        ref={areaRef}
        className={s.area}
        tabIndex={-1}
        onContextMenu={(e) => {
          if (!(e.target as Element).closest('[data-app],[data-menu]')) context(e)
        }}
      >
        <div className={s.clock} hidden={!!active}>
          <h1>{formatTime(minute)}</h1>
          <p>{storyDate(locale, state.story.day)}</p>
        </div>
        <div className={s.shortcuts}>
          {shortcuts.map((app, i) => (
            <button
              key={app}
              data-shortcut={app}
              aria-label={title(app)}
              aria-pressed={app === selected}
              onContextMenu={(e) => context(e, app)}
              onKeyDown={(e) => {
                if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(e.key)) {
                  e.preventDefault()
                  const index =
                    (i + (['ArrowUp', 'ArrowLeft'].includes(e.key) ? -1 : 1) + shortcuts.length) %
                    shortcuts.length
                  ;(e.currentTarget.parentElement!.children[index] as HTMLElement).focus()
                  select(shortcuts[index])
                }
              }}
              onClick={(e) => {
                select(app)
                if (
                  !e.detail ||
                  (e.nativeEvent as PointerEvent).pointerType === 'touch' ||
                  matchMedia('(pointer:coarse)').matches
                )
                  open(app)
              }}
              onDoubleClick={() => open(app)}
            >
              {icon(app, 46)}
              {title(app)}
            </button>
          ))}
        </div>
        {apps.map((app) => {
          const index = stack.findIndex((w) => w.app === app)
          if (index < 0) return null
          const frame = stack[index]
          return (
            <Window
              night={app === 'messenger' && state.story.run?.steps.some((x) => x.id === 'staffed')}
              key={app}
              {...{ frame, area, send, t, index }}
              active={active === app && visible}
            >
              <Application
                active={active === app && visible && !menu}
                {...{ frame, state, dispatch, open, t }}
                close={() => send({ type: 'close', app })}
              />
            </Window>
          )
        })}
        {!menu && toast && (
          <div className={s.toast} data-toast={toast.target} aria-live="polite">
            <div className={s.notice} data-unread="true">
              <button
                onClick={() => {
                  setAlert(undefined)
                  if (toast.action) open(toast.action, toast.target)
                }}
              >
                <Icon app={toast.source} />
                <span>
                  <small>
                    {title(toast.source)} · {formatTime(toast.minute)}
                  </small>
                  <b>{t(...toast.title)}</b>
                  {t(...toast.body)}
                </span>
              </button>
              <button title={t('Hide', 'Ausblenden')} onClick={() => setAlert(undefined)}>
                <Mark name="close" />
              </button>
            </div>
          </div>
        )}
        {menu && (
          <div
            data-menu=""
            className={s.popup}
            ref={menuRef}
            data-kind={menu.kind}
            onBlur={(e) => {
              if (
                e.relatedTarget &&
                !e.currentTarget.contains(e.relatedTarget) &&
                !(e.relatedTarget as Element).closest('[data-menu]')
              )
                setMenu(undefined)
            }}
          >
            {menu.kind === 'launcher' ? (
              <>
                <div className={s.heading}>
                  <Logo /> NEXUS OS <small>v{version}</small>
                </div>
                {apps.map((app) => (
                  <button key={app} aria-label={title(app)} onClick={() => open(app)}>
                    {icon(app, 26)}
                    {title(app)}
                  </button>
                ))}
                <hr />
                <button onClick={lock}>
                  <Mark name="lock" />
                  {labels.lock}
                </button>
              </>
            ) : menu.kind === 'notifications' ? (
              <>
                <div className={s.heading}>
                  {noticeTitle}
                  <button disabled={!count} onClick={() => dispatch({ type: 'seenAll' })}>
                    {t('Read all', 'Alle gelesen')}
                  </button>
                </div>
                {!history.length && <p>{t('No notifications', 'Keine Benachrichtigungen')}</p>}
                {history.map((n) => (
                  <div key={n.id} className={s.notice} data-unread={!n.read}>
                    <button
                      onClick={() => {
                        dispatch({ type: 'seen', id: n.id })
                        if (n.action) open(n.action, n.target)
                      }}
                    >
                      <Icon app={n.source} />
                      <span>
                        <small>
                          {title(n.source)} · {formatTime(n.minute)}
                        </small>
                        <b>{t(...n.title)}</b>
                        {t(...n.body)}
                      </span>
                    </button>
                    <button
                      title={t('Dismiss', 'Entfernen')}
                      onClick={() => dispatch({ type: 'dismiss', id: n.id })}
                    >
                      <Mark name="close" />
                    </button>
                  </div>
                ))}
              </>
            ) : contextApp ? (
              <>
                <button onClick={() => open(contextApp)}>
                  <Icon app={contextApp} />
                  {t('Open', 'Öffnen')} · {title(contextApp)}
                </button>
                {running && (
                  <>
                    {!running.minimized && (
                      <button
                        onClick={() => {
                          send({ type: 'minimize', app: contextApp })
                          setMenu(undefined)
                        }}
                      >
                        <Mark name="minimize" />
                        {t('Minimize', 'Minimieren')}
                      </button>
                    )}
                    <button
                      onClick={() => {
                        send({ type: 'close', app: contextApp })
                        setMenu(undefined)
                      }}
                    >
                      <Mark name="close" />
                      {t('Close', 'Schließen')}
                    </button>
                  </>
                )}
                {contextApp !== 'settings' && (
                  <>
                    <hr />
                    <button onClick={() => open('settings')}>
                      <Icon app="settings" />
                      {title('settings')}
                    </button>
                  </>
                )}
              </>
            ) : (
              <>
                <button onClick={() => open('settings')}>
                  <Mark name="desktop" />
                  {t('Change wallpaper', 'Hintergrund ändern')}
                </button>
                <button onClick={() => open('terminal')}>
                  <Icon app="terminal" />
                  {title('terminal')}
                </button>
                <button
                  onClick={() => {
                    send({ type: 'hideAll' })
                    setMenu(undefined)
                  }}
                >
                  <Mark name="minimize" />
                  {t('Show desktop', 'Desktop anzeigen')}
                </button>
                <hr />
                <button onClick={lock}>
                  <Mark name="lock" />
                  {labels.lock}
                </button>
              </>
            )}
          </div>
        )}
      </div>
      <div className={s.bar}>
        <button
          data-menu=""
          className={s.start}
          aria-label={t('Applications', 'Anwendungen')}
          aria-expanded={menu?.kind === 'launcher'}
          title={t('Applications', 'Anwendungen')}
          onClick={() => toggle('launcher')}
        >
          <Logo />
          <b>NEXUS</b>
        </button>
        <div className={s.tasks}>
          {apps
            .filter((app) => pinned.includes(app) || stack.some((w) => w.app === app))
            .map((app) => (
              <button
                key={app}
                data-task={app}
                aria-label={title(app)}
                title={title(app)}
                data-running={stack.some((w) => w.app === app)}
                aria-pressed={active === app}
                onContextMenu={(e) => context(e, app)}
                onClick={() =>
                  stack.some((w) => w.app === app) ? send({ type: 'toggle', app }) : open(app)
                }
              >
                {icon(app, 27)}
              </button>
            ))}
        </div>
        <span role="status" className={persistent ? s.sr : s.warning}>
          {persistent ? labels.active : labels.memory}
        </span>
        <button title={labels.lock} onClick={lock}>
          <Mark name="lock" />
          <span className={s.sr}>{labels.lock}</span>
        </button>
        <button
          className={s.lang}
          title={t('Switch language', 'Sprache wechseln')}
          onClick={() => dispatch({ type: 'language', locale: locale === 'en' ? 'de' : 'en' })}
        >
          {locale}
        </button>
        <span className={s.wifi} title={t('Connected', 'Verbunden')}>
          <Mark name="wifi" size={19} />
        </span>
        <button
          data-menu=""
          aria-expanded={menu?.kind === 'notifications'}
          title={noticeTitle}
          aria-label={noticeTitle + ' · ' + count}
          onClick={() => toggle('notifications')}
        >
          <span className={s.icon}>
            <Mark name="bell" size={20} />
            {!!count && <i>{count}</i>}
          </span>
        </button>
        <button
          className={s.time}
          title={t('Show desktop', 'Desktop anzeigen')}
          aria-label={t('Show desktop', 'Desktop anzeigen')}
          onClick={() => send({ type: 'hideAll' })}
        >
          <time>{formatTime(minute)}</time>
        </button>
      </div>
    </div>
  )
}
