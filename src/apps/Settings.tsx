import { wallpapers } from '../core/files'
import { text } from '../localization/text'
import { Mark } from '../os/Icon'
import { Confirm } from './Controls'
import type { AppProps } from './Application'
import s from '../styles/apps.module.css'

export function Settings({ state, dispatch, t }: AppProps) {
  return (
    <div className={s.settings}>
      <h3>{t('Wallpaper', 'Hintergrundbild')}</h3>
      <div className={s.walls}>
        {(['lake', 'lookout'] as const).map((value) => (
          <button
            key={value}
            aria-pressed={state.wallpaper === value}
            onClick={() => dispatch({ type: 'wallpaper', value })}
          >
            <img alt="" src={wallpapers[value]} />
            {value === 'lake' ? t('Aurora', 'Polarlicht') : t('Lookout', 'Wachturm')}
            {value === state.wallpaper && <Mark name="check" />}
          </button>
        ))}
      </div>
      <label>
        {t('Language', 'Sprache')}
        <select
          value={state.locale}
          onChange={(e) => dispatch({ type: 'language', locale: e.target.value === 'de' ? 'de' : 'en' })}
        >
          <option value="en">English</option>
          <option value="de">Deutsch</option>
        </select>
      </label>
      <label>
        <span>
          {t('Master volume', 'Gesamtlautstärke')}
          <small>
            {t('Preference only · audio planned for v0.6.0', 'Nur Vorgabe · Audio ab v0.6.0 geplant')}
          </small>
        </span>
        <input
          type="range"
          value={state.volume}
          onChange={(e) => dispatch({ type: 'volume', value: e.target.valueAsNumber })}
        />
        {state.volume}%
      </label>
      <label>
        {t('Reduce motion', 'Bewegung reduzieren')}
        <input
          type="checkbox"
          checked={state.motion}
          onChange={(e) => dispatch({ type: 'preference', key: 'motion', value: e.target.checked })}
        />
      </label>
      <label>
        <span>
          {t('Reduce flashing', 'Blitzen reduzieren')}
          <small>{t('Preference for future effects', 'Vorgabe für zukünftige Effekte')}</small>
        </span>
        <input
          type="checkbox"
          checked={state.flashing}
          onChange={(e) => dispatch({ type: 'preference', key: 'flashing', value: e.target.checked })}
        />
      </label>
      <label>
        {t('Faster dialogue', 'Kürzere Schreibpausen')}
        <input
          type="checkbox"
          checked={state.fastDialogue}
          onChange={(e) => dispatch({ type: 'preference', key: 'fastDialogue', value: e.target.checked })}
        />
      </label>
      <div className={s.actions}>
        <button onClick={() => dispatch({ type: 'lock' })}>
          <Mark name="lock" />
          {text[state.locale].lock}
        </button>
        <Confirm
          {...{ t }}
          label={t('Reset save', 'Spielstand löschen')}
          detail={t(
            'Erase all story progress, decisions, preferences and file changes? This cannot be undone.',
            'Spielverlauf, Entscheidungen, Einstellungen und Dateiänderungen löschen? Das lässt sich nicht rückgängig machen.',
          )}
          action={() => dispatch({ type: 'reset' })}
        />
      </div>
    </div>
  )
}
