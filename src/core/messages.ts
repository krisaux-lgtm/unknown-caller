import type { App, Pair } from '../localization/text'
import type { FileId } from './files'

type Message = { source?: string; day?: number; minute: number; mine?: boolean; body: Pair }
export type Contact = {
  id: string
  name: string
  color: string
  online: boolean
  typing?: boolean
  history: Message[]
}
export const contacts: Contact[] = [
  {
    id: 'mira',
    name: 'Mira Chen',
    color: '#9baddf',
    online: true,
    history: [
      {
        minute: 1391,
        body: [
          'Did you find the train times for Saturday?',
          'Hast du die Zugzeiten für Samstag gefunden?',
        ],
      },
      {
        minute: 1393,
        mine: true,
        body: [
          'Yes! We can get the 8:32 and walk from the station.',
          'Ja! Wir können den Zug um 8:32 nehmen und vom Bahnhof laufen.',
        ],
      },
      {
        minute: 1394,
        mine: true,
        body: ['I’ll bring the camera this time.', 'Diesmal bringe ich die Kamera mit.'],
      },
      {
        minute: 1398,
        body: [
          'Good call. The lake should be perfectly still in the morning.',
          'Gute Idee. Morgens dürfte der See ganz still sein.',
        ],
      },
      { minute: 1404, body: ['See you at the ticket office ☕', 'Bis dann am Schalter ☕'] },
    ],
  },
  {
    id: 'leo',
    name: 'Leo Brandt',
    color: '#e4b088',
    online: true,
    typing: true,
    history: [
      {
        minute: 1360,
        mine: true,
        body: ['Have you finished the prints?', 'Sind die Abzüge fertig?'],
      },
      {
        minute: 1373,
        body: [
          'Just hung the last one up to dry.',
          'Hab gerade den letzten zum Trocknen aufgehängt.',
        ],
      },
    ],
  },
  {
    id: 'nora',
    name: 'Nora Wells',
    color: '#7dc9b3',
    online: false,
    history: [
      {
        minute: 1198,
        body: ['Left your book on the kitchen table.', 'Dein Buch liegt auf dem Küchentisch.'],
      },
      { minute: 1210, mine: true, body: ['Thanks, Nora!', 'Danke, Nora!'] },
    ],
  },
  { id: 'sam', name: 'Sam Lee', color: '#ce99bb', online: false, history: [] },
]
export type Mailbox = 'inbox' | 'sent' | 'drafts'
export type Letter = {
  id: string
  box: Mailbox
  name: string
  address: string
  minute: number
  title: Pair
  body: Pair
  attachment?: FileId
}
export const letters: Letter[] = [
  {
    id: 'photo',
    box: 'inbox',
    name: 'Leo Brandt',
    address: 'leo@studio.test',
    minute: 1396,
    title: ['Last night at the lake', 'Gestern Nacht am See'],
    body: [
      'Hi Alex,\n\nHere’s the shot I mentioned. I took it from the north shore just after midnight. You can even see the light in the kitchen.\n\nFeel free to keep a copy for your desktop.\n\nLeo',
      'Hallo Alex,\n\nhier ist das Foto, das ich erwähnt habe. Ich habe es kurz nach Mitternacht vom Nordufer aus gemacht. Man sieht sogar das Licht in der Küche.\n\nNimm es gerne als Hintergrundbild.\n\nLeo',
    ],
    attachment: 'Aurora.webp',
  },
  {
    id: 'walk',
    box: 'inbox',
    name: 'Mira Chen',
    address: 'mira@post.test',
    minute: 1132,
    title: ['Trail notes', 'Wegbeschreibung'],
    body: [
      'I typed up my notes from the last hike. The lower trail is beautiful in October. See you Saturday!',
      'Ich habe meine Notizen von der letzten Wanderung abgetippt. Der untere Weg ist im Oktober wunderschön. Bis Samstag!',
    ],
    attachment: 'North Shore.txt',
  },
  {
    id: 'booking',
    box: 'inbox',
    name: 'North Shore',
    address: 'reservations@northshore.test',
    minute: 1422,
    title: ['Point Cabin · key notice', 'Hütte auf der Landzunge · Schlüssel'],
    body: [
      'Alex,\n\nPoint Cabin · two guests · arrival Saturday, 18 October. Your locker is 62.\n\nA key has been issued against your booking.\nKey tag   62/17   (locker / day of issue)\n\nYour travel wallet keeps a protected copy of the register below. If you have not arrived, leave the signature line blank.',
      'Hallo Alex,\n\nHütte auf der Landzunge · zwei Gäste · Anreise Samstag, 18. Oktober. Dein Schließfach ist die 62.\n\nFür deine Buchung wurde ein Schlüssel ausgegeben.\nSchlüsselmarke   62/17   (Fach / Ausgabetag)\n\nUnten findest du die geschützte Kopie des Schlüsselbuchs aus deiner Reisemappe. Falls du noch nicht angereist bist, lass das Unterschriftsfeld frei.',
    ],
    attachment: 'Keycard.txt',
  },
  {
    id: 'library',
    box: 'inbox',
    name: 'West Library',
    address: 'desk@west.test',
    minute: 610,
    title: ['Renewal confirmed', 'Verlängerung bestätigt'],
    body: [
      'Your loan of Light and Landscape has been extended until 31 October.',
      'Ihre Ausleihe von Licht und Landschaft wurde bis zum 31. Oktober verlängert.',
    ],
  },
  {
    id: 'key',
    box: 'sent',
    name: 'Nora Wells',
    address: 'nora@post.test',
    minute: 980,
    title: ['Spare key', 'Ersatzschlüssel'],
    body: [
      'I’ll drop it off on my way home. Thanks again!',
      'Ich bringe ihn auf dem Heimweg vorbei. Noch mal danke!',
    ],
  },
  {
    id: 'print',
    box: 'drafts',
    name: 'Leo Brandt',
    address: 'leo@studio.test',
    minute: 1400,
    title: ['Autumn prints', 'Herbstabzüge'],
    body: [
      'Could you put aside one of the larger prints for',
      'Könntest du einen der größeren Abzüge zurücklegen für',
    ],
  },
]
export type Notice = {
  id: string
  source: App
  title: Pair
  body: Pair
  minute: number
  read: boolean
  action?: App
  target?: string
}
export const notices: Notice[] = [
  {
    id: 'chat',
    source: 'messenger',
    title: ['Mira Chen', 'Mira Chen'],
    body: contacts[0].history.at(-1)!.body,
    minute: 1404,
    read: false,
    action: 'messenger',
    target: 'mira',
  },
  {
    id: 'letter',
    source: 'mail',
    title: letters[0].title,
    body: ['Leo Brandt sent an image.', 'Leo Brandt hat ein Bild geschickt.'],
    minute: 1396,
    read: false,
    action: 'mail',
    target: 'photo',
  },
]
