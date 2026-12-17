import { memo, useId } from 'react'
import type { App } from '../localization/text'

const paths = {
  close: 'M6 6l12 12M6 18L18 6',
  minimize: 'M5 13h14',
  maximize: 'M5 5h14v14H5z',
  restore: 'M8 8h12v12H8z M4 16V4h12',
  lock: 'M5 10h14v11H5z M8 10V7a4 4 0 0 1 8 0v3',
  power: 'M12 2v10 M6.5 5.5a9 9 0 1 0 11 0',
  bell: 'M4 17c3-4 2-6 2.5-9a5.6 5.6 0 0 1 11 0C18 11 17 13 20 17z M10 20q2 3 4 0',
  wifi: 'M2 8q10-9 20 0M5 12q7-6 14 0M8.5 16q3.5-3 7 0M12 19h.1',
  back: 'M14 5l-7 7 7 7',
  forward: 'M10 5l7 7-7 7',
  up: 'M5 11l7-7 7 7M12 4v16',
  grid: 'M4 4h6v6H4zM14 4h6v6h-6zM4 14h6v6H4zM14 14h6v6h-6z',
  list: 'M4 6h1m4 0h11M4 12h1m4 0h11M4 18h1m4 0h11',
  trash: 'M3 6h18M9 6V3h6v3M6 6l1 15h10l1-15M10 10v7m4-7v7',
  plus: 'M4 12h16M12 4v16',
  minus: 'M4 12h16',
  fit: 'M4 9V4h5m6 0h5v5m0 6v5h-5m-6 0H4v-5',
  undo: 'M9 5l-6 6 6 6M4 11h10q6 0 6 8',
  open: 'M5 7h7m-7 0v13h13v-7M10 14L20 4m-7 0h7v7',
  check: 'M4 12l5 5L20 6',
  desktop: 'M3 4h18v13H3zM12 17v3M8 20h8',
  home: 'M3 10l9-7 9 7M5 9v11h14V9',
  volume: 'M3 9h4l5-5v16l-5-5H3zM16 8q4 4 0 8M19 5q7 7 0 14',
  send: 'M3 10L21 3l-7 18-3-8zM11 13L21 3',
  draft: 'M4 16L17 3l4 4L8 20l-5 1z',
  inbox: 'M3 14l3-9h12l3 9v5H3zM3 14h5l2 2h4l2-2h5',
  down: 'M5 9l7 7 7-7',
}
export type Glyph = keyof typeof paths
export function Mark({ name, size = 18 }: { name: Glyph; size?: number }) {
  return (
    <svg
      aria-hidden="true"
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.7"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d={paths[name]} />
    </svg>
  )
}
export function Logo() {
  return (
    <svg width="30" height="27" viewBox="0 0 32 28" aria-hidden="true">
      <path fill="currentColor" d="M1 26V9l6 6v11zm0-24h8l22 24h-8zm24 0h6v17l-6-6z" />
    </svg>
  )
}

const colors: Record<App, string[]> = {
  messenger: ['#cdbaff', '#7253e9'],
  files: ['#ffe19a', '#ed9b42'],
  mail: ['#a0e9ff', '#4385ec'],
  notes: ['#ffe9b2', '#ffad68'],
  terminal: ['#273f50', '#0a151f'],
  settings: ['#ecf6ff', '#7893b2'],
  bin: ['#ccfff9', '#539b9f'],
  document: ['white', '#90b4d7'],
  image: ['#98eefb', '#547ad5'],
}
export const Icon = memo(function Icon({ app, size = 24 }: { app: App; size?: number }) {
  const id = useId()
  const paint = 'url(#' + id + ')'
  const [top, bottom] = colors[app]
  const shapes = {
    messenger: (
      <>
        <path fill="#5941b9" d="M26 50q8 6 19 3l10 5-2-10A17 17 0 1 0 26 50" />
        <path
          fill={paint}
          d="M9 51l2-11A21 21 0 0 1 6 26C6 13 16 6 29 6s23 8 23 21S41 48 28 48q-4 0-9-1z"
        />
        <path
          stroke="white"
          fill="none"
          strokeWidth="4"
          strokeLinecap="round"
          d="M17 27h.2M28 27h.2M39 27h.2"
        />
      </>
    ),
    files: (
      <>
        <path fill="#ce7730" d="M4 49V15q0-5 5-5h16l6 6h23q5 0 5 5v28z" />
        <path fill="#fff3cd" d="M9 19h45v25H9z" />
        <path fill={paint} d="M3 26q0-4 4-4h50q4 0 4 4l-2 23q0 5-5 5H10q-5 0-5-5z" />
      </>
    ),
    mail: (
      <>
        <rect x="3" y="12" width="58" height="41" rx="6" fill={paint} />
        <path d="M5 51l26-21 28 21" fill="#569bea" />
        <path fill="#d2f3ff" d="M4 16q1-4 6-4h44q5 0 6 4L36 35q-4 3-8 0z" />
      </>
    ),
    notes: (
      <>
        <rect x="10" y="5" width="46" height="54" rx="8" fill={paint} />
        <path d="M19 6v52M27 21h21M27 30h21M27 39h14" stroke="#98512d" strokeWidth="3" />
      </>
    ),
    terminal: (
      <>
        <rect
          x="4"
          y="9"
          width="56"
          height="46"
          rx="6"
          stroke="#90b4c6"
          strokeWidth="2"
          fill={paint}
        />
        <path
          d="M16 22l10 10-10 10m16 0h14"
          fill="none"
          stroke="#7cf2c4"
          strokeWidth="4"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </>
    ),
    settings: (
      <>
        <g fill={paint}>
          <path
            fillRule="evenodd"
            d="M26 4h12l2 7 6 3 7-2 6 10-5 6v8l5 6-6 10-7-2-6 3-2 7H26l-2-7-6-3-7 2-6-10 5-6v-8l-5-6 6-10 7 2 6-3zM32 18a14 14 0 1 0 .1 0"
          />
        </g>
        <circle cx="32" cy="32" r="12" stroke="#53697c" strokeWidth="5" fill="#213848" />
        <circle cx="32" cy="32" r="7" fill="#85d2e7" />
      </>
    ),
    bin: (
      <>
        <path fill={paint} d="M10 18h44l-5 36q0 4-4 4H19q-4 0-4-4zM8 15v-5h15V6h18v4h15v5z" />
        <path
          d="M22 27l2 22m8-22v22m10-22-2 22"
          stroke="#417780"
          strokeWidth="3"
          strokeLinecap="round"
        />
      </>
    ),
    document: (
      <>
        <path fill={paint} d="M12 5h27l13 13v41H12z" />
        <path fill="#7898bc" d="M39 5v14h13" />
        <path d="M21 27h22M21 36h22M21 45h14" stroke="#466884" strokeWidth="3" />
      </>
    ),
    image: (
      <>
        <rect x="4" y="9" width="56" height="46" rx="5" fill={paint} />
        <circle fill="#fff4ba" cx="44" cy="23" r="6" />
        <path d="M6 52l18-25 16 18 7-7 11 14" fill="#255380" />
      </>
    ),
  }
  return (
    <svg aria-hidden="true" width={size} height={size} viewBox="0 0 64 64">
      <defs>
        <linearGradient id={id} x2=".2" y2="1">
          <stop stopColor={top} />
          <stop offset="1" stopColor={bottom} />
        </linearGradient>
      </defs>
      {shapes[app]}
    </svg>
  )
})
