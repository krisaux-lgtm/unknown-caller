import type { Pair } from './model'
import { deliveries, type ArchiveId } from './records'

type Source = ArchiveId | 'correction' | 'guest'
type Selection = { id: string; title: Pair; options: Record<string, Pair> }
type Comparison = {
  sources: readonly Source[]
  groups?: Selection[]
  link?: Record<string, string>
}

export const comparisons: Record<string, Comparison> = {
  route: { sources: ['correction', 'guest', 'Cover.txt'] },
  align: {
    sources: ['Transcript.txt', 'Strip.txt', 'Card.txt'],
    groups: [
      {
        id: 'tape',
        title: ['Transcript · elapsed from tape start', 'Protokoll · seit Bandbeginn'],
        options: {
          chair: ['00 · chair against radiator', '00 · Stuhl an Heizung'],
          click: ['05 · click', '05 · Klick'],
          breath: ['07 · breath', '07 · Atem'],
        },
      },
      {
        id: 'strip',
        title: ['Maintenance · elapsed from pickup', 'Wartung · seit dem Abheben'],
        options: {
          pickup: ['+00 · receiver lifted', '+00 · Hörer abgehoben'],
          knock: ['+04 · scrape and knock', '+04 · Scharren und Stoß'],
          release: ['+09 · K ↓', '+09 · K ↓'],
          held: ['+11 · D HOLD', '+11 · D HOLD'],
        },
      },
    ],
    link: { tape: 'chair', strip: 'knock' },
  },
  release: { sources: ['Strip.txt', 'Card.txt'] },
  match: { sources: ['Strip.txt', 'Index.txt'] },
  classify: {
    sources: ['Original.txt', 'Revision.txt', 'Output.txt'],
    groups: [
      {
        id: 'assignment',
        title: [
          'Which record shows a held desk line feeding the kitchen speaker?',
          'Welcher Beleg zeigt, dass die gehaltene Empfangsleitung in den Küchenkanal übernommen wurde?',
        ],
        options: {
          original: ['Original call', 'Originalanruf'],
          revision: ['Training revision', 'Schulungsfassung'],
          output: ['Current output', 'Aktuelle Ausgabe'],
        },
      },
    ],
    link: { assignment: 'output' },
  },
}

export const sourceTitles: Record<Source, Pair> = {
  correction: ['Correction request', 'Korrekturanfrage'],
  guest: ['Wake-up receipt', 'Weckrufbeleg'],
  'Cover.txt': ['Routing cover', 'Deckblatt zur Zustellung'],
  'Shift.txt': ['Shift annotation', 'Notiz im Schichtbuch'],
  'Card.txt': ['Switching legend', 'Legende der Vermittlungsstelle'],
  'Strip.txt': ['Maintenance strip', 'Wartungsstreifen'],
  'Transcript.txt': ['Original timing transcript', 'Zeitprotokoll des Originalanrufs'],
  'Index.txt': ['Training archive index', 'Index des Schulungsarchivs'],
  'Original.txt': ['Original call', 'Originalanruf'],
  'Revision.txt': ['Training revision', 'Schulungsfassung'],
  'Output.txt': ['Current output', 'Aktuelle Ausgabe'],
}

export function sourceScene(id: string) {
  if (id === 'correction') return 'route'
  if (id === 'guest') return 'handoff'
  if (!Object.hasOwn(deliveries, id)) return undefined
  return deliveries[id as ArchiveId]
}
