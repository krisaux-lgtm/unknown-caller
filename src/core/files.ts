import { archive, delivered } from '../narrative/night/records'
import { register } from '../investigation/catalog'
import type { Story } from '../narrative/model'
import { duplicate } from '../narrative/desk'
import lake from '../assets/lake.webp'
import lookout from '../assets/lookout.webp'
import type { Translate } from '../localization/text'

export const wallpapers = { lake, lookout }
export const folders = ['/', '/Documents', '/Pictures', '/Downloads', '/Documents/Archive'] as const
export type Folder = (typeof folders)[number]
export const labels = (t: Translate): Record<Folder, string> => ({
  '/': t('Home', 'Start'),
  '/Documents': t('Documents', 'Dokumente'),
  '/Pictures': t('Pictures', 'Bilder'),
  '/Downloads': 'Downloads',
  '/Documents/Archive': t('Archive', 'Archiv'),
})

const notes = (t: Translate) =>
  t(
    `WEEKEND AT THE LAKE
17 OCT  /  Packing list

Meet Mira by the ticket office at 08:15.
Train leaves from platform 3.

  [x] Print the route map
  [x] Charge the camera
  [ ] Pack coffee, filters and two mugs
  [ ] Pick up bread at the station

The cabin has blankets. Bring a towel.
Return the key to the red box on Sunday.`,
    `WOCHENENDE AM SEE
17. OKT  /  Packliste

Um 08:15 mit Mira am Schalter treffen.
Der Zug fährt von Gleis 3 ab.

  [x] Karte ausdrucken
  [x] Kamera laden
  [ ] Kaffee, Filter und zwei Tassen einpacken
  [ ] Am Bahnhof Brot kaufen

In der Hütte gibt es Decken. Handtuch mitnehmen.
Am Sonntag den Schlüssel in den roten Kasten werfen.`,
  )

const guide = (t: Translate) =>
  t('NORTH SHORE  /  Field notebook', 'NORDUFER  /  Feldbuch') +
  '\n\n' +
  [
    t(
      'From the station, follow the blue markings under the railway bridge. The gravel road climbs slowly through a stand of silver birches.',
      'Vom Bahnhof aus den blauen Markierungen unter der Bahnbrücke folgen. Der Kiesweg steigt langsam durch einen Birkenhain an.',
    ),
    t(
      'Take the lower trail at the fork. The upper path ends at the old quarry and the gate is usually closed in autumn.',
      'An der Gabelung den unteren Weg nehmen. Der obere Weg endet am alten Steinbruch. Das Tor ist im Herbst meist zu.',
    ),
    t(
      'The first clearing is a good place for a break. Look west across the reeds to see the boathouse on the other side.',
      'Die erste Lichtung eignet sich für eine Pause. Hinter dem Schilf im Westen sieht man das Bootshaus am anderen Ufer.',
    ),
    t(
      'Beyond the wooden footbridge, the path narrows. Keep to the marked trail to protect the nesting grounds along this stretch of shore.',
      'Hinter dem Holzsteg wird der Pfad schmaler. Zum Schutz der Nistplätze am Ufer auf dem markierten Weg bleiben.',
    ),
    t(
      'At the trail sign, turn inland for the spring. There is a little bench here with a view over the entire valley.',
      'Am Wegweiser landeinwärts zur Quelle abbiegen. Von der kleinen Bank aus hat man einen Blick über das ganze Tal.',
    ),
    t(
      'Cross the logging road and follow the stream downhill. The first roof visible through the pine trees belongs to the ranger station.',
      'Den Forstweg überqueren und dem Bach bergab folgen. Das erste Dach zwischen den Kiefern gehört zur Forststation.',
    ),
    t(
      'The last kilometre is flat. The cabin is on the point, just past a sheltered beach of dark pebbles.',
      'Der letzte Kilometer ist flach. Die Hütte liegt auf der Landzunge gleich hinter dem geschützten Kiesstrand.',
    ),
    t(
      'For the return trip, take the ferry from the south pier. The last crossing on Sundays leaves at 16:30. Tickets are available on board.',
      'Für die Rückfahrt die Fähre am Südsteg nehmen. Die letzte Überfahrt am Sonntag ist um 16:30 Uhr. Fahrkarten gibt es an Bord.',
    ),
  ]
    .map((line, i) => '0' + (i + 1) + '   /   ' + line)
    .join('\n\n')

type Info = { folder: Folder; size: string; date: string }
export type FileInfo = Info &
  (
    | { kind: 'image'; src: string; width: number; height: number }
    | { kind: 'document'; body: (t: Translate) => string }
  )
export const files = {
  ...archive,
  'Keycard.txt': {
    kind: 'document',
    folder: '/Documents',
    size: '1 KB',
    date: '17.10',
    body: (t: Translate) =>
      t(
        `NORTH SHORE   /   POINT CABIN
KEY REGISTER  •   62/17

${Object.values(register)
  .map((row) => t(...row))
  .join('\n')}
Guest            Alex
Signature        __________________

Return to the red box on departure.
Do not leave a child alone in the cabin.`,
        `NORDUFER      /   HÜTTE AUF DER LANDZUNGE
SCHLÜSSELBUCH •   62/17

${Object.values(register)
  .map((row) => t(...row))
  .join('\n')}
Gast             Alex
Unterschrift     __________________

Bei Abreise in den roten Kasten werfen.
Kinder nicht allein in der Hütte lassen.`,
      ),
  },
  'ECHO-17.txt': {
    kind: 'document',
    folder: '/Documents/Archive',
    size: '1 KB',
    date: '17.10',
    body: duplicate,
  },
  'Weekend.txt': {
    kind: 'document',
    folder: '/Documents',
    size: '1 KB',
    date: '17.10',
    body: notes,
  },
  'North Shore.txt': {
    kind: 'document',
    folder: '/Documents',
    size: '2 KB',
    date: '14.10',
    body: guide,
  },
  'Aurora.webp': {
    kind: 'image',
    folder: '/Pictures',
    size: '218 KB',
    date: '16.10',
    src: lake,
    width: 1672,
    height: 941,
  },
  'Lookout.webp': {
    kind: 'image',
    folder: '/Pictures',
    size: '235 KB',
    date: '09.10',
    src: lookout,
    width: 1920,
    height: 1080,
  },
  'Hours.txt': {
    kind: 'document',
    folder: '/Downloads',
    size: '1 KB',
    date: '12.10',
    body: (t: Translate) =>
      t(
        'Station café\n\nMon–Fri   06:00 – 18:00\nSat–Sun   07:30 – 15:00',
        'Bahnhofscafé\n\nMo–Fr   06:00 – 18:00\nSa–So   07:30 – 15:00',
      ),
  },
} satisfies Record<string, FileInfo>
export type FileId = keyof typeof files
export const fileIds = Object.keys(files) as FileId[]
export type Disk = {
  journal?: import('../investigation/engine').Journal
  story?: Pick<Story, 'receipt' | 'day' | 'run'>
  trash: FileId[]
  erased: FileId[]
}
export const available = (disk: Disk, id: FileId) =>
  (!Object.hasOwn(archive, id) || delivered(disk.story?.run, id)) &&
  (id !== 'ECHO-17.txt' || !!disk.story?.receipt) &&
  !disk.trash.includes(id) &&
  !disk.erased.includes(id)
export const parent = (path: string) => (path.slice(0, path.lastIndexOf('/')) || '/') as Folder
export const pathOf = (id: FileId) => files[id].folder + '/' + id
export const children = (disk: Disk, folder: Folder) => [
  ...folders.filter((path) => path !== '/' && parent(path) === folder),
  ...fileIds.filter((id) => files[id].folder === folder && available(disk, id)),
]
export function resolve(disk: Disk, cwd: Folder, input: string) {
  const parts = input.startsWith('/') ? [] : cwd.split('/').filter(Boolean)
  for (const part of input.split('/')) {
    if (part === '..') parts.pop()
    else if (part && part !== '.') parts.push(part)
  }
  const path = '/' + parts.join('/').toLowerCase()
  return (
    folders.find((p) => p.toLowerCase() === path) ??
    fileIds.find((id) => available(disk, id) && pathOf(id).toLowerCase() === path)
  )
}
export const isFolder = (entry: FileId | Folder): entry is Folder => entry.startsWith('/')
