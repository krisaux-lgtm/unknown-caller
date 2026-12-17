import type { Pair, App } from '../localization/text'
import type { FileId } from '../core/files'

export const categories = {
  travel: ['Travel', 'Reise'],
  desk: ['Night desk', 'Nachtdienst'],
  lake: ['Lakeside', 'Seeufer'],
} satisfies Record<string, Pair>
export type Clue = 'claim' | 'train' | 'booking' | 'key' | 'call' | 'photo' | 'imprint'
export type PuzzleId = 'confront' | 'extract' | 'reservation' | 'wallet' | 'timeline'
type Source = { app: App; target: string }
export type Evidence = {
  id: Clue
  category: keyof typeof categories
  title: Pair
  body: Pair
  source: Source
  related: Clue[]
  optional?: boolean
  extraction?: PuzzleId
  requires?: PuzzleId
  after?: string
}
export type DocumentRecord = {
  id: FileId
  created: string
  lock?: PuzzleId
  archive?: string
  clue: Clue
}
export const documents: DocumentRecord[] = [
  { id: 'Keycard.txt', created: '14.10', lock: 'wallet', archive: 'booking', clue: 'key' },
  { id: 'ECHO-17.txt', created: '17.10', archive: 'slip', clue: 'call' },
  { id: 'Aurora.webp', created: '16.10', clue: 'photo' },
]
export const documentFor = (id: string) => documents.find((x) => x.id === id)
export const evidence: Evidence[] = [
  {
    id: 'claim',
    category: 'desk',
    source: { app: 'messenger', target: 'unknown' },
    after: 'extension',
    optional: true,
    title: ['UNKNOWN · the request', 'UNKNOWN · der Auftrag'],
    body: [
      'A call from the kitchen at 23:40. Wake Mum at twelve.',
      'Anruf aus der Küche um 23:40. Mama um zwölf wecken.',
    ],
    related: ['call'],
  },
  {
    id: 'booking',
    category: 'travel',
    source: { app: 'mail', target: 'booking' },
    title: ['Point Cabin · booking', 'Hütte auf der Landzunge · Buchung'],
    body: [
      'Arrival 18 Oct · locker 62. Key tag 62/17 (locker / day of issue).',
      'Anreise 18. Okt · Fach 62. Schlüsselmarke 62/17 (Fach / Ausgabetag).',
    ],
    related: ['train', 'key'],
  },
  {
    id: 'train',
    category: 'travel',
    source: { app: 'messenger', target: 'mira' },
    title: ['Mira · Saturday train', 'Mira · Zug am Samstag'],
    body: [
      'We leave together at 08:32 on Saturday, 18 Oct.',
      'Wir fahren am Samstag, 18. Okt., um 08:32 zusammen los.',
    ],
    related: ['booking'],
  },
  {
    id: 'key',
    extraction: 'extract',
    category: 'desk',
    source: { app: 'document', target: 'Keycard.txt' },
    requires: 'wallet',
    title: ['Key release · 62/17', 'Schlüsselausgabe · 62/17'],
    body: [
      '17 Oct, 23:41. First key issued to Alex. Signature blank.',
      '17. Okt., 23:41. Erster Schlüssel an Alex. Keine Unterschrift.',
    ],
    related: ['booking', 'call', 'imprint'],
  },
  {
    id: 'call',
    category: 'desk',
    source: { app: 'document', target: 'ECHO-17.txt' },
    after: 'slip',
    title: ['Guest copy · ECHO / 17', 'Gästekopie · ECHO / 17'],
    body: [
      '17 Oct, 23:40 from the kitchen. Midnight wake-up marked complete.',
      '17. Okt., 23:40 aus der Küche. Weckruf um Mitternacht als erledigt markiert.',
    ],
    related: ['key', 'claim'],
  },
  {
    id: 'photo',
    category: 'lake',
    source: { app: 'image', target: 'Aurora.webp' },
    optional: true,
    title: ['Leo · kitchen window', 'Leo · Küchenfenster'],
    body: [
      'Leo marked the kitchen light in last night’s print. Someone was there before us?',
      'Leo hat auf dem Abzug von letzter Nacht das Küchenlicht markiert. War vor uns jemand da?',
    ],
    related: ['key'],
  },
  {
    id: 'imprint',
    category: 'desk',
    source: { app: 'document', target: 'Keycard.txt' },
    requires: 'wallet',
    optional: true,
    title: ['Printer stamp', 'Druckervermerk'],
    body: ['Two keys cut. Only one issued.', 'Zwei Schlüssel gefertigt. Nur einer ausgegeben.'],
    related: ['key'],
  },
]
export const clue = (id: Clue) => evidence.find((x) => x.id === id)!
export type Puzzle = {
  id: PuzzleId
  kind: 'dialogue' | 'selection' | 'reference' | 'password' | 'comparison'
  needs: Clue[]
  support: Clue[]
  previous?: PuzzleId
  collect?: Clue
  gate?: string
  after?: string
  title: Pair
  question: Pair
  answers?: Record<string, Pair>
  solutions: string[]
  result: Pair
  hints: [Pair, Pair, Pair]
}
export const register = {
  cut: ['14 OCT  09:02   Key cut', '14. OKT  09:02   Schlüssel gefertigt'],
  issued: ['17 OCT  23:41   First key issued', '17. OKT  23:41   Erster Schlüssel ausgegeben'],
  printed: ['17 OCT  23:42   Guest copy sent', '17. OKT  23:42   Gästekopie gesendet'],
} satisfies Record<string, Pair>
export const puzzles: Puzzle[] = [
  {
    id: 'reservation',
    kind: 'reference',
    needs: ['booking', 'train'],
    support: ['photo'],
    gate: 'sound',
    title: ['When were we expected?', 'Wann wurden wir erwartet?'],
    question: [
      'Check the booking against Mira’s plans. Which part of the key tag doesn’t fit?',
      'Vergleiche die Buchung mit Miras Plänen. Was passt auf der Schlüsselmarke nicht?',
    ],
    answers: {
      locker: ['Locker number', 'Fachnummer'],
      day: ['Day of issue', 'Ausgabetag'],
      neither: ['Both match', 'Beides stimmt'],
    },
    solutions: ['day'],
    result: [
      'Our key was issued a day early.',
      'Unser Schlüssel wurde einen Tag zu früh ausgegeben.',
    ],
    hints: [
      [
        'Save the travel arrangements from Mail and Messenger to Notes.',
        'Übernimm die Reisepläne aus E-Mail und Messenger in die Notizen.',
      ],
      [
        'Read North Shore’s key tag legend. What day is Saturday?',
        'Lies die Erklärung zur Schlüsselmarke vom Nordufer. Welches Datum hat der Samstag?',
      ],
      [
        '62 is our locker. 17 means the key was issued on Friday, before Saturday’s train. Choose the day of issue.',
        '62 ist unser Fach. 17 bedeutet Freitag, vor der Zugfahrt am Samstag. Wähle den Ausgabetag.',
      ],
    ],
  },
  {
    id: 'wallet',
    kind: 'password',
    needs: ['booking', 'train'],
    support: [],
    title: ['Who took the key?', 'Wer hat den Schlüssel geholt?'],
    question: [
      'Travel wallet · Enter the locker number followed by the departure time of our train (HHMM).',
      'Reisemappe · Fachnummer und danach die Abfahrt unseres Zuges (HHMM) eingeben.',
    ],
    solutions: ['620832'],
    result: ['Keycard.txt unlocked', 'Keycard.txt entsperrt'],
    hints: [
      ['Look at the two travel arrangements.', 'Sieh dir beide Reisepläne an.'],
      [
        'Use the locker in Mail and the train in Mira’s chat. Include a leading zero.',
        'Nimm das Fach aus der E-Mail und den Zug aus Miras Chat. Vergiss die führende Null nicht.',
      ],
      ['Locker 62 and 08:32 give 620832.', 'Fach 62 und 08:32 ergeben 620832.'],
    ],
  },
  {
    id: 'timeline',
    after: 'slip',
    kind: 'comparison',
    previous: 'reservation',
    needs: ['key', 'call'],
    support: ['imprint', 'photo', 'claim'],
    gate: 'record',
    title: ['An empty kitchen', 'Eine leere Küche'],
    question: [
      'What had already happened when the first key was issued? Compare the two desk records.',
      'Was war bei Ausgabe des ersten Schlüssels schon passiert? Vergleiche beide Belege vom Empfang.',
    ],
    answers: {
      wake: ['Midnight had passed', 'Mitternacht war vorbei'],
      incoming: ['Someone had called from inside', 'Jemand hatte von drinnen angerufen'],
      arrival: ['Our train had left', 'Unser Zug war abgefahren'],
    },
    solutions: ['incoming'],
    result: [
      '23:40 → 23:41 · Someone called from inside a minute before the first key went out.',
      '23:40 → 23:41 · Eine Minute vor der ersten Schlüsselausgabe rief jemand von drinnen an.',
    ],
    hints: [
      [
        'Compare the two documents from North Shore.',
        'Vergleiche die beiden Dokumente vom Nordufer.',
      ],
      [
        'Save the key record and the guest copy. Separate the incoming request from the wake-up.',
        'Sichere die Schlüsselausgabe und die Gästekopie. Unterscheide Auftrag und Weckruf.',
      ],
      [
        'At 23:40 the kitchen called. The key went out at 23:41. Choose the call from inside.',
        'Um 23:40 kam der Anruf aus der Küche. Der Schlüssel wurde um 23:41 ausgegeben. Wähle den Anruf von drinnen.',
      ],
    ],
  },
  {
    id: 'extract',
    kind: 'selection',
    previous: 'wallet',
    needs: ['booking'],
    support: ['train'],
    collect: 'key',
    title: ['The handover', 'Die Übergabe'],
    question: [
      'Select the entry that shows when Alex could first get in.',
      'Markiere den Eintrag, der zeigt, ab wann Alex hineinkonnte.',
    ],
    answers: register,
    solutions: ['issued'],
    result: ['Handover saved to Notes', 'Übergabe in Notizen gesichert'],
    hints: [
      ['Check the key register.', 'Sieh im Schlüsselbuch nach.'],
      [
        'A key can be cut long before a guest collects it.',
        'Ein Schlüssel kann lange vor der Abholung gefertigt werden.',
      ],
      ['Select the first key issued at 23:41.', 'Markiere die erste Schlüsselausgabe um 23:41.'],
    ],
  },
  {
    id: 'confront',
    kind: 'dialogue',
    after: 'record',
    previous: 'timeline',
    needs: ['key', 'call'],
    support: ['photo', 'imprint'],
    title: ['How much do I tell them?', 'Wie viel verrate ich?'],
    question: [
      'I can challenge the clerk or keep the register to myself.',
      'Ich kann beim Nachtdienst nachhaken oder das Schlüsselbuch für mich behalten.',
    ],
    solutions: ['read', 'compare', 'cancel', 'minute', 'window', 'spare', 'withhold'],
    result: ['Reply sent', 'Antwort gesendet'],
    hints: [
      ['What else did we keep from the lake?', 'Was haben wir sonst noch vom See?'],
      [
        'Look at the register metadata. Leo also sent a photo.',
        'Prüfe die Metadaten des Schlüsselbuchs. Leo hat auch ein Foto geschickt.',
      ],
      [
        'Save the printer stamp for a question about the spare. The photo annotation lets you challenge the clerk about the light. Any reply continues.',
        'Sichere den Druckervermerk für die Frage zum Ersatzschlüssel. Mit der Bildnotiz kannst du den Nachtdienst auf das Licht ansprechen. Jede Antwort führt weiter.',
      ],
    ],
  },
]
export const puzzle = (id: PuzzleId) => puzzles.find((x) => x.id === id)!
