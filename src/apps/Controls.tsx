import { useRef, type ReactNode, type ButtonHTMLAttributes } from 'react'
import { Mark, type Glyph } from '../os/Icon'
import type { Translate } from '../localization/text'
import s from '../styles/apps.module.css'

export function Tool({
  icon,
  label,
  ...props
}: ButtonHTMLAttributes<HTMLButtonElement> & { icon: Glyph; label: string }) {
  return (
    <button title={label} aria-label={label} {...props}>
      <Mark name={icon} />
    </button>
  )
}

export function Confirm({
  t,
  label,
  detail,
  action,
  disabled,
}: {
  t: Translate
  label: string
  detail: string
  action: () => void
  disabled?: boolean
}) {
  const ref = useRef<HTMLDialogElement>(null)
  return (
    <>
      <button className={s.danger} disabled={disabled} onClick={() => ref.current?.showModal()}>
        {label}
      </button>
      <dialog className={s.confirm} ref={ref} aria-label={label}>
        <h3>{label}?</h3>
        <p>{detail}</p>
        <div>
          <button onClick={() => ref.current?.close()}>{t('Cancel', 'Abbrechen')}</button>
          <button
            className={s.danger}
            onClick={() => {
              ref.current?.close()
              action()
            }}
          >
            {label}
          </button>
        </div>
      </dialog>
    </>
  )
}
export function Empty({ children }: { children: ReactNode }) {
  return <div className={s.empty}>{children}</div>
}
