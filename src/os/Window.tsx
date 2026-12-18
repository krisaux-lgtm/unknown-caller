import { useLayoutEffect, useRef, useState, type PointerEvent, type ReactNode } from 'react'
import {
  adjust,
  geometry,
  fit,
  type Rect,
  type Command,
  type Edge,
  type Frame,
  type Size,
} from './windows'
import { Icon, Mark } from './Icon'
import { names, type Translate } from '../localization/text'
import s from '../styles/desktop.module.css'

type Props = {
  night?: boolean
  frame: Frame
  area: Size
  index: number
  active: boolean
  send: (cmd: Command) => void
  t: Translate
  children: ReactNode
}
const edges: Edge[] = ['n', 's', 'e', 'w', 'ne', 'nw', 'se', 'sw']
export function Window({ night, frame, area, index, active, send, t, children }: Props) {
  const { app, maximized, minimized } = frame
  const ref = useRef<HTMLDivElement>(null)
  const last = useRef<HTMLElement | null>(null)
  const drag = useRef<{
    x: number
    y: number
    edge: Edge
    id: number
    rect: Rect
    next?: Rect
  } | null>(null)
  // Keep pointer updates local to the moving frame. Commit one command at release.
  const [preview, setPreview] = useState<Rect>()
  const rect = preview ? fit(preview, area) : geometry(frame, area)
  const title = night ? t('Night Desk', 'Nachtdienst') : t(...names[app])
  useLayoutEffect(() => {
    const root = ref.current
    if (!active || !root || root.contains(document.activeElement)) return
    const target = last.current
    const restore =
      target && root.contains(target) && target.offsetWidth && !target.matches(':disabled')
        ? target
        : root.querySelector<HTMLElement>('[data-initial]')
    ;(restore || root).focus({ preventScroll: true })
  }, [active, frame.revision])
  function begin(e: PointerEvent, edge: Edge) {
    if (maximized || e.button !== 0 || !e.isPrimary || (e.target as Element).closest('button'))
      return
    e.currentTarget.setPointerCapture(e.pointerId)
    drag.current = { x: e.clientX, y: e.clientY, id: e.pointerId, rect, edge }
  }
  const maximize = () => send({ type: 'maximize', app })
  return (
    <div
      ref={ref}
      className={s.window}
      role="dialog"
      aria-label={title}
      tabIndex={-1}
      data-app={app}
      data-active={active}
      data-max={maximized}
      style={{ ...rect, zIndex: index + 1 }}
      hidden={minimized}
      onPointerDownCapture={() => send({ type: 'focus', app })}
      onFocusCapture={(e) => {
        if (e.target !== ref.current && !e.target.closest('[data-controls],dialog'))
          last.current = e.target
        send({ type: 'focus', app })
      }}
      onPointerMove={(e) => {
        const d = drag.current
        if (d && d.id === e.pointerId) {
          d.next = adjust(d.rect, area, d.edge, e.clientX - d.x, e.clientY - d.y)
          setPreview(d.next)
        }
      }}
      onLostPointerCapture={(e) => {
        const d = drag.current
        if (d?.id !== e.pointerId) return
        if (d.next) send({ type: 'position', app, rect: d.next })
        setPreview(undefined)
        drag.current = null
      }}
      onKeyDown={(e) => {
        if (!e.altKey || !e.key.startsWith('Arrow') || maximized) return
        e.preventDefault()
        const dx = e.key === 'ArrowLeft' ? -24 : e.key === 'ArrowRight' ? 24 : 0
        const dy = e.key === 'ArrowUp' ? -24 : e.key === 'ArrowDown' ? 24 : 0
        send({
          type: 'position',
          app,
          rect: adjust(rect, area, e.shiftKey ? 'se' : 'move', dx, dy),
        })
      }}
    >
      <div
        className={s.title}
        onPointerDown={(e) => begin(e, 'move')}
        onDoubleClick={(e) => {
          if (!(e.target as Element).closest('button')) maximize()
        }}
      >
        <Icon app={app} size={21} />
        <b>{title}</b>
        <div data-controls="">
          <button
            title={t('Minimize', 'Minimieren')}
            onClick={() => send({ type: 'minimize', app })}
          >
            <Mark name="minimize" />
          </button>
          <button
            title={maximized ? t('Restore', 'Wiederherstellen') : t('Maximize', 'Maximieren')}
            onClick={maximize}
          >
            <Mark name={maximized ? 'restore' : 'maximize'} size={16} />
          </button>
          <button title={t('Close', 'Schließen')} onClick={() => send({ type: 'close', app })}>
            <Mark name="close" />
          </button>
        </div>
      </div>
      <div className={s.content}>{children}</div>
      {!maximized &&
        edges.map((edge) => (
          <div
            key={edge}
            className={s.edge}
            data-edge={edge}
            onPointerDown={(e) => begin(e, edge)}
          />
        ))}
    </div>
  )
}
