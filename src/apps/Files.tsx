import { PinSource } from './NightSources'
import { Collect, Password, Help } from './Notes'
import { locked, done } from '../investigation/engine'
import { delivered } from '../narrative/night/records'
import { clue, documentFor, puzzle } from '../investigation/catalog'
import n from '../styles/notes.module.css'
import { useEffect, useState, useRef, useLayoutEffect } from 'react'
import {
  available,
  children,
  fileIds,
  files,
  folders,
  isFolder,
  labels,
  parent,
  pathOf,
  type Folder,
  type FileId,
} from '../core/files'
import type { AppProps } from './Application'
import { Icon, Mark } from '../os/Icon'
import { Confirm, Empty, Tool } from './Controls'
import s from '../styles/apps.module.css'

function itemCount(count: number, t: AppProps['t']) {
  return count + ' ' + (count === 1 ? t('item', 'Element') : t('items', 'Elemente'))
}

export function Explorer({ state, dispatch, t, open }: AppProps) {
  const [trail, setTrail] = useState<Folder[]>(['/'])
  const [index, setIndex] = useState(0)
  const [grid, setGrid] = useState(false)
  const [selection, select] = useState<Folder | FileId>()
  const [menu, setMenu] = useState<{ x: number; y: number }>()
  const popup = useRef<HTMLDivElement>(null)
  useLayoutEffect(() => {
    const el = popup.current
    const container = el?.offsetParent
    if (!el || !menu || !container) return
    const box = container.getBoundingClientRect()
    el.style.left = Math.max(0, Math.min(menu.x - box.left, box.width - el.offsetWidth)) + 'px'
    el.style.top = Math.max(0, Math.min(menu.y - box.top, box.height - el.offsetHeight)) + 'px'
    el.querySelector('button')?.focus()
  }, [menu])
  const folder = trail[index],
    entries = children(state, folder),
    names = labels(t)
  const selected = selection && entries.includes(selection) ? selection : undefined
  const crumbs = folders.filter(
    (path) => path === '/' || path === folder || folder.startsWith(path + '/'),
  )
  function navigate(entry: Folder | FileId) {
    if (isFolder(entry)) {
      if (entry === folder) return
      setTrail([...trail.slice(0, index + 1), entry])
      setIndex(index + 1)
      select(undefined)
    } else open(files[entry].kind, entry)
  }
  function remove() {
    if (selected && !isFolder(selected)) {
      dispatch({ type: 'delete', id: selected })
      select(undefined)
    }
  }
  return (
    <div
      className={s.pane}
      onKeyDown={(e) => {
        if (e.key === 'Delete') remove()
        if (e.key === 'Escape') setMenu(undefined)
      }}
    >
      <div className={s.toolbar}>
        <Tool
          icon="back"
          label={t('Back', 'Zurück')}
          disabled={!index}
          onClick={() => {
            select(undefined)
            setIndex(index - 1)
          }}
        />
        <Tool
          icon="forward"
          label={t('Forward', 'Vorwärts')}
          disabled={index === trail.length - 1}
          onClick={() => {
            select(undefined)
            setIndex(index + 1)
          }}
        />
        <Tool
          icon="up"
          label={t('Up', 'Nach oben')}
          disabled={folder === '/'}
          onClick={() => navigate(parent(folder))}
        />
        <span className={s.space} />
        <Tool
          icon="open"
          label={t('Open', 'Öffnen')}
          disabled={!selected}
          onClick={() => selected && navigate(selected)}
        />
        <Tool
          icon="trash"
          label={t('Delete', 'Löschen')}
          disabled={!selected || isFolder(selected)}
          onClick={remove}
        />
        <Tool
          icon="list"
          label={t('List', 'Liste')}
          aria-pressed={!grid}
          onClick={() => setGrid(false)}
        />
        <Tool
          icon="grid"
          label={t('Grid', 'Raster')}
          aria-pressed={grid}
          onClick={() => setGrid(true)}
        />
      </div>
      <div className={s.path}>
        {crumbs.map((path) => (
          <button key={path} onClick={() => navigate(path)}>
            <Mark name={path === '/' ? 'home' : 'forward'} size={15} />
            {names[path]}
          </button>
        ))}
      </div>
      <div className={s.split}>
        <aside className={s.places}>
          {folders.slice(0, 4).map((path) => (
            <button key={path} aria-pressed={folder === path} onClick={() => navigate(path)}>
              {path === '/' ? (
                <Mark name="home" />
              ) : (
                <Icon app={path === '/Pictures' ? 'image' : 'files'} size={18} />
              )}
              {names[path]}
            </button>
          ))}
          <hr />
          <button onClick={() => open('bin')}>
            <Icon app="bin" size={18} />
            {t('Recycle Bin', 'Papierkorb')}
          </button>
        </aside>
        {menu && selected && (
          <div
            className={s.fileMenu}
            ref={popup}
            onMouseDown={(e) => e.preventDefault()}
            onBlur={(e) => {
              if (!e.currentTarget.contains(e.relatedTarget)) setMenu(undefined)
            }}
          >
            <button
              onClick={() => {
                setMenu(undefined)
                navigate(selected)
              }}
            >
              <Mark name="open" />
              {t('Open', 'Öffnen')}
            </button>
            {!isFolder(selected) && (
              <button
                onClick={() => {
                  setMenu(undefined)
                  remove()
                }}
              >
                <Mark name="trash" />
                {t('Delete', 'Löschen')}
              </button>
            )}
          </div>
        )}
        <div className={s.entries} key={folder} data-grid={grid}>
          {!grid && (
            <div className={s.row}>
              <span>Name</span>
              <span>{t('Modified', 'Geändert')}</span>
              <span>{t('Size', 'Größe')}</span>
            </div>
          )}
          {entries.map((entry) => {
            const file = isFolder(entry) ? undefined : files[entry]
            return (
              <button
                key={entry}
                className={s.row}
                aria-pressed={entry === selected}
                onContextMenu={(e) => {
                  e.preventDefault()
                  select(entry)
                  setMenu({ x: e.clientX, y: e.clientY })
                }}
                onClick={(e) => {
                  select(entry)
                  const touch =
                    (e.nativeEvent as PointerEvent).pointerType === 'touch' ||
                    matchMedia('(pointer:coarse)').matches
                  if (!e.detail || (touch && (isFolder(entry) || selected === entry)))
                    navigate(entry)
                }}
                onDoubleClick={() => navigate(entry)}
              >
                <span>
                  {grid && file?.kind === 'image' ? (
                    <img src={file.src} alt="" />
                  ) : (
                    <Icon app={file?.kind ?? 'files'} size={grid ? 48 : 24} />
                  )}
                  {!isFolder(entry) && locked(state, entry) && (
                    <small>{t('Locked', 'Gesperrt')} · </small>
                  )}
                  {isFolder(entry) ? names[entry] : entry}
                </span>
                {!grid && (
                  <>
                    <small>{file?.date ?? '—'}</small>
                    <small>{file?.size ?? '—'}</small>
                  </>
                )}
              </button>
            )
          })}
          {!entries.length && <Empty>{t('This folder is empty', 'Dieser Ordner ist leer')}</Empty>}
        </div>
      </div>
      <div className={s.info}>
        {selected && !isFolder(selected)
          ? [pathOf(selected), files[selected].size, files[selected].date].join(' · ')
          : itemCount(entries.length, t)}
      </div>
    </div>
  )
}

export function Bin({ state, dispatch, t }: AppProps) {
  return (
    <>
      <div className={s.toolbar}>
        <span className={s.space}>{itemCount(state.trash.length, t)}</span>
        <Confirm
          t={t}
          label={t('Empty bin', 'Papierkorb leeren')}
          disabled={!state.trash.length}
          detail={t(
            'Permanently remove every file in the Recycle Bin? They cannot be restored.',
            'Alle Dateien im Papierkorb endgültig löschen? Sie können nicht wiederhergestellt werden.',
          )}
          action={() => dispatch({ type: 'empty' })}
        />
      </div>
      <div className={s.entries}>
        {!state.trash.length && (
          <Empty>
            <Icon app="bin" size={50} />
            {t('Recycle Bin is empty', 'Der Papierkorb ist leer')}
          </Empty>
        )}
        {state.trash.map((id) => (
          <div key={id} className={s.binRow}>
            <Icon app={files[id].kind} size={30} />
            <span className={s.space}>
              {id}
              <small>
                {files[id].folder} · {files[id].size}
              </small>
            </span>
            <button onClick={() => dispatch({ type: 'restore', id })}>
              <Mark name="undo" />
              {t('Restore', 'Wiederherstellen')}
            </button>
          </div>
        ))}
      </div>
    </>
  )
}

function Register(props: AppProps) {
  const { t, state, dispatch } = props,
    p = puzzle('extract')
  const entry = state.journal.progress[p.id]
  const lines = files['Keycard.txt'].body(t).split('\n')
  return (
    <div className={s.paper} tabIndex={0}>
      {lines.map((line, i) => {
        const answer = Object.entries(p.answers!).find(([, label]) => t(...label) === line)?.[0]
        if (!answer) return <div key={i}>{line || ' '}</div>
        if (entry?.done)
          return (
            <div key={i}>
              {p.solutions.includes(answer) ? <mark className={n.saved}>✓ {line}</mark> : line}
            </div>
          )
        return (
          <button
            className={n.line}
            key={i}
            data-line={answer}
            onClick={() => dispatch({ type: 'solve', id: p.id, answer })}
          >
            {line}
          </button>
        )
      })}
    </div>
  )
}
export function Viewer(props: AppProps) {
  const { state, t, frame, open } = props
  const target = frame.target?.replace(/^archive:/, '') as FileId
  const ids = fileIds.filter((id) => files[id].kind === frame.app && available(state, id))
  const [id, setId] = useState<FileId | undefined>(target || ids[0])
  const [zoom, setZoom] = useState(1)
  const photo = useRef<HTMLDivElement>(null)
  useLayoutEffect(() => {
    const pane = photo.current
    if (!pane) return
    pane.scrollLeft = (pane.scrollWidth - pane.clientWidth) / 2
    pane.scrollTop = (pane.scrollHeight - pane.clientHeight) / 2
  }, [zoom, id])
  const index = id ? ids.indexOf(id) : -1
  useEffect(() => {
    if (frame.target) {
      setId(target)
      setZoom(1)
    }
  }, [frame.revision])
  const doc = id && documentFor(id)
  const archive =
    (id && frame.target === 'archive:' + id && delivered(state.story.run, id)) ||
    (doc?.archive &&
      frame.target === 'archive:' + id &&
      (doc.archive !== 'slip' || state.story.receipt))
  if (!id || (index < 0 && !archive))
    return (
      <Empty>
        {t('File unavailable', 'Datei nicht verfügbar')}
        <button onClick={() => open('files')}>{t('Browse files', 'Dateien ansehen')}</button>
        {ids.length > 0 && (
          <button
            onClick={() => {
              setId(ids[0])
              setZoom(1)
            }}
          >
            {ids[0]}
          </button>
        )}
      </Empty>
    )
  const file = files[id]
  function change(delta: number) {
    setId(ids[(index + delta + ids.length) % ids.length])
    setZoom(1)
  }
  return (
    <>
      <div className={s.toolbar}>
        <Tool
          icon="back"
          disabled={ids.length < 2 || index < 0}
          label={t('Previous', 'Zurück')}
          onClick={() => change(-1)}
        />
        <Tool
          icon="forward"
          disabled={ids.length < 2 || index < 0}
          label={t('Next', 'Weiter')}
          onClick={() => change(1)}
        />
        <span className={s.space}>
          {archive ? t('Archive · ', 'Archiv · ') : ''}
          {id}
        </span>
        {file.kind === 'image' && (
          <>
            <Tool
              icon="minus"
              label={t('Zoom out', 'Verkleinern')}
              disabled={zoom <= 0.25}
              onClick={() => setZoom(zoom - 0.25)}
            />
            {Math.round(zoom * 100)}%
            <Tool
              icon="plus"
              label={t('Zoom in', 'Vergrößern')}
              disabled={zoom >= 4}
              onClick={() => setZoom(zoom + 0.25)}
            />
            <Tool icon="fit" label={t('Fit', 'Einpassen')} onClick={() => setZoom(1)} />
          </>
        )}
      </div>
      {locked(state, id) ? (
        <Password {...props} />
      ) : id === 'Keycard.txt' ? (
        <Register {...props} />
      ) : file.kind === 'document' ? (
        <pre key={id} tabIndex={0} className={s.paper}>
          {file.body(t)}
        </pre>
      ) : (
        <div ref={photo} key={id} tabIndex={0} className={s.photo}>
          <img
            src={file.src}
            alt={id}
            width={file.width}
            height={file.height}
            style={{
              width:
                'calc(min(100cqw, ' + (100 * file.width) / file.height + 'cqh) * ' + zoom + ')',
            }}
          />
        </div>
      )}
      {file.kind === 'document' && <PinSource props={props} id={id === 'ECHO-17.txt' ? 'guest' : id} />}
      {doc && !locked(state, id) && (
        <div className={n.inspect} key={'meta' + id}>
          {id === 'Keycard.txt' && !done(state.journal, 'extract') ? (
            <div className={n.prompt}>
              {t(...puzzle('extract').question)}
              {!!state.journal.progress.extract?.attempts && (
                <div role="alert">
                  {t(
                    'That entry doesn’t give Alex a key.',
                    'Dieser Eintrag gibt Alex keinen Schlüssel.',
                  )}
                </div>
              )}
              <Help {...props} p={puzzle('extract')} />
            </div>
          ) : (
            id !== 'Aurora.webp' && <Collect {...props} id={doc.clue} />
          )}
          <details>
            <summary>
              {id === 'Aurora.webp'
                ? t('Inspect Leo’s annotation', 'Leos Anmerkung ansehen')
                : t('Inspect metadata', 'Metadaten ansehen')}
            </summary>
            <small>
              {t('Created', 'Erstellt')} {doc.created} · {t('Modified', 'Geändert')} {file.date}
            </small>
            {id === 'Keycard.txt' && (
              <>
                <p>{t(...clue('imprint').body)}</p>
                <Collect {...props} id="imprint" />
              </>
            )}
            {id === 'Aurora.webp' && (
              <>
                <p>{t(...clue('photo').body)}</p>
                <Collect {...props} id="photo" />
              </>
            )}
            {doc.archive && (
              <button onClick={() => open('mail', doc.archive)}>
                {t('Mail', 'E-Mail')} <Mark name="open" size={13} />
              </button>
            )}
          </details>
        </div>
      )}
      <div className={s.info}>
        {pathOf(id)} ·{' '}
        {file.kind === 'image'
          ? file.width + ' × ' + file.height
          : t('Read only', 'Schreibgeschützt')}{' '}
        · {file.size} · {file.date}
      </div>
    </>
  )
}
