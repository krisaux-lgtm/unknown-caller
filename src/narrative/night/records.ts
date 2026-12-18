import type { Pair, Translate } from '../../localization/text'
export const cover: Pair = [
  'GUEST COPY · ROUTING COVER\nKitchen = source extension\nGuest = delivery only\nReturn DESK / 17 = night desk',
  'GÄSTEKOPIE · DECKBLATT\nKüche = Herkunft\nGast = nur Zustellung\nRückweg DESK / 17 = Nachtdienst',
]
export const scan: Pair = [
  'SHIFT NOTE · scan / text\nAlex   ✎   [tooth, roots like legs]\n“Please let Mum sleep till twelve. She worked all night.”\nAcross 6 · Water bird · G R _ B _',
  'SCHICHTZETTEL · Scan / Text\nAlex   ✎   [Zahn mit Beinchen als Wurzeln]\n„Lass Mama bitte bis zwölf schlafen. Sie hat die ganze Nacht gearbeitet.“\n6 waagerecht · Wasservogel · R _ I H _ R',
]
export const card: Pair = [
  'TEST CARD    K Kitchen    D Desk\n↓ receiver replaced    HOLD line held locally by operator',
  'PRÜFKARTE    K Küche    D Empfang\n↓ aufgelegt    HOLD am Empfang gehalten',
]
export const strip: Pair = [
  'OLD SOURCE · 17/18 OCT · twenty years earlier\nMaintenance margin 17-B · Sunday 00:00 pickup\n+00:04 chair knocks\n+00:09 K ↓ replaced\n+00:11 D HOLD\n+00:14 staff copy ends',
  'ALTQUELLE · 17./18. OKT · vor zwanzig Jahren\nWartungsstreifen 17-B · Sonntag 00:00 abgehoben\n+00:04 Stuhl klopft\n+00:09 K ↓ aufgelegt\n+00:11 D HOLD\n+00:14 Dienstkopie endet',
]
export const index: Pair = [
  'ARCHIVE INDEX · original → staff copy\n17-A → R2 lighting test\n17-B → R8 edited for training\n62/17 → booking only',
  'ARCHIVINDEX · Original → Dienstkopie\n17-A → R2 Lampentest\n17-B → R8 für Schulung bearbeitet\n62/17 → nur Buchung',
]
export const transcript: Pair = [
  'STAFF · seconds from knock\n00 chair against radiator\n05 click\n07 desk breath\n10 end of tape',
  'DIENST · Sekunden ab Klopfen\n00 Stuhl an Heizung\n05 Klick\n07 Atem am Empfang\n10 Bandende',
]
const doc = (body: Pair) => ({
  kind: 'document' as const,
  folder: '/Documents/Archive' as const,
  size: '1 KB',
  date: '18.10',
  body: (t: Translate) => t(...body),
})
export const archive = {
  'Cover.txt': doc(cover),
  'Shift.txt': doc(scan),
  'Card.txt': doc(card),
  'Strip.txt': doc(strip),
  'Index.txt': doc(index),
}
export const deliveries: Record<keyof typeof archive, string> = {
  'Cover.txt': 'route',
  'Shift.txt': 'envelope',
  'Card.txt': 'card',
  'Strip.txt': 'strip',
  'Index.txt': 'index',
}
export function delivered(run: import('./model').Run | undefined, id: string) {
  return (
    Object.hasOwn(deliveries, id) &&
    !!run?.steps.some((s) => s.id === deliveries[id as keyof typeof archive])
  )
}
