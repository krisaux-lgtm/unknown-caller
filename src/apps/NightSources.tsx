import { available, type FileId } from '../core/files'
import { sourceScene, sourceTitles } from '../narrative/night/comparison'
import { target, timeline } from '../narrative/night/runtime'
import type { AppProps } from './Application'
import s from '../styles/night.module.css'

export function SourceLinks({ props, ids }: { props: AppProps; ids: readonly string[] }) {
  const { t, state, open } = props
  return (
    <ul className={s.sources}>
      {ids.map((id) => {
        const saved = state.story.run?.sources?.some((source) => source.id === id)
        const label = sourceTitles[id as keyof typeof sourceTitles]
        return (
          <li key={id}>
            <button
              data-night-source={id}
              onClick={() => {
                if (id === 'correction') open('mail', 'night.route')
                else {
                  const file = (id === 'guest' ? 'ECHO-17.txt' : id) as FileId
                  open('document', (available(state, file) ? '' : 'archive:') + file)
                }
              }}
            >
              {t(...label)}{saved && ' ✓'}
            </button>
          </li>
        )
      })}
    </ul>
  )
}

export function PinSource({ props, id }: { props: AppProps; id: string }) {
  const { state, dispatch, t, open } = props
  const run = state.story.run
  if (!run?.steps.some((step) => step.id === sourceScene(id))) return null
  const saved = run.sources?.some((source) => source.id === id)
  const row = timeline(state).at(-1)
  const here = props.frame.app === 'mail' && row?.id === sourceScene(id)
  return (
    <div className={s.pin}>
      <button
        data-night-pin={id}
        disabled={saved}
        onClick={() => dispatch({ type: 'pinSource', id })}
      >
        {saved ? t('Saved to Notes', 'In Notizen gesichert') : t('Save to Notes', 'In Notizen sichern')}
      </button>
      {row && !here && (
        <button
          data-investigation-return=""
          onClick={() => open(
            row.place === 'mail' || row.place === 'notes' ? row.place : 'messenger',
            target(row),
          )}
        >
          {t('Back to current objective', 'Zurück zum aktuellen Ziel')}
        </button>
      )}
    </div>
  )
}
