import { useRef, useState } from 'react'
import { execute } from '../core/terminal'
import type { Folder } from '../core/files'
import type { AppProps } from './Application'
import { version } from '../../package.json'
import s from '../styles/apps.module.css'

type Line = { cwd: Folder; command: string; output?: string }
function Prompt({ cwd }: { cwd: Folder }) {
  return (
    <span>
      alex@nexus<span>:{cwd}</span> ${' '}
    </span>
  )
}
export function Terminal({ state, dispatch, t, close }: AppProps) {
  const [cwd, setCwd] = useState<Folder>('/')
  const [lines, setLines] = useState<Line[]>([])
  const [history, setHistory] = useState<string[]>([])
  const [position, setPosition] = useState(0)
  const [draft, setDraft] = useState('')
  const [input, setInput] = useState('')
  const [intro, setIntro] = useState(true)
  const field = useRef<HTMLInputElement>(null)
  return (
    <div
      className={s.terminal}
      onClick={() => {
        if (!window.getSelection()?.toString()) field.current?.focus()
      }}
    >
      {intro && (
        <p>
          NEXUS OS / v{version}
          <br />
          {t('Type help to list commands.', 'Gib help für die Befehlsliste ein.')}
        </p>
      )}
      {lines.map(({ command, output, cwd }, i) => (
        <div key={i}>
          <Prompt cwd={cwd} />
          {command}
          {output && <p>{output}</p>}
        </div>
      ))}
      <form
        onSubmit={(e) => {
          e.preventDefault()
          const result = execute(input, cwd, state, t)
          if (result.collect) dispatch({ type: 'collect', id: result.collect, via: 'terminal' })
          if (result.action === 'exit') return close()
          if (result.action === 'clear') {
            setLines([])
            setIntro(false)
          } else setLines([...lines.slice(-199), { command: input, cwd, output: result.output }])
          if (result.cwd) setCwd(result.cwd)
          if (input.trim()) setHistory([input, ...history.slice(0, 99)])
          setInput('')
          setPosition(0)
          requestAnimationFrame(() => field.current?.scrollIntoView({ block: 'nearest' }))
        }}
      >
        <Prompt cwd={cwd} />
        <input
          ref={field}
          data-initial=""
          aria-label={t('Command', 'Befehl')}
          value={input}
          spellCheck={false}
          autoCorrect="off"
          autoCapitalize="none"
          autoComplete="off"
          maxLength={512}
          onChange={(e) => {
            setInput(e.target.value)
            setPosition(0)
          }}
          onKeyDown={(e) => {
            if (e.altKey || !['ArrowUp', 'ArrowDown'].includes(e.key)) return
            e.preventDefault()
            const next = Math.min(
              history.length,
              Math.max(0, position + (e.key === 'ArrowUp' ? 1 : -1)),
            )
            if (position === 0) setDraft(input)
            setInput(next === 0 ? draft : history[next - 1])
            setPosition(next)
          }}
        />
      </form>
    </div>
  )
}
