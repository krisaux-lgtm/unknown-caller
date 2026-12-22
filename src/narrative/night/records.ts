import type { Pair, Translate } from '../../localization/text'
export const cover: Pair = [
  'ROUTING COVER · return codes\nK / 04   Point Cabin kitchen\nD / 17   night desk\nG / 62   guest mailbox\nThe return code names the recipient. The origin and copy fields describe this receipt.',
  'DECKBLATT · Rücklaufcodes\nK / 04   Küche der Hütte\nD / 17   Nachtdienst\nG / 62   Postfach des Gastes\nDer Rücklaufcode bestimmt, wohin die Antwort geht. Herkunft und Kopie beziehen sich auf diesen Beleg.',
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
  'SOURCE · Sunday 16 October 2005\n17-B · elapsed from pickup at 00:00\n+00:04 scrape, then knock\n+00:09 K ↓\n+00:11 D HOLD\n+00:14 recorder stops',
  'QUELLE · Sonntag, 16. Oktober 2005\n17-B · seit dem Abheben um 00:00\n+00:04 Scharren, dann ein Stoß\n+00:09 K ↓\n+00:11 D HOLD\n+00:14 Aufnahme endet',
]
export const index: Pair = [
  'ARCHIVE INDEX · original → staff copy\n17-A → R2 lighting test\n17-B → R8 edited for training\n62/17 → booking only',
  'ARCHIVINDEX · Original → Dienstkopie\n17-A → R2 Lampentest\n17-B → R8 für Schulung bearbeitet\n62/17 → nur Buchung',
]
export const transcript: Pair = [
  'ORIGINAL · transcript of the audible events, tape counter\n00 Chair leg catches on radiator\n05 Click (speaker unclear)\n07 Breathing at the desk\n10 End of tape\nThe recorder started after pickup.',
  'ORIGINAL · Abschrift der Geräusche, nach Bandzähler\n00 Stuhlbein stößt gegen die Heizung\n05 Klick (Seite unklar)\n07 Atem am Empfang\n10 Bandende\nDie Aufnahme begann nach dem Abheben.',
]
export const original: Pair = [
  '17-B · ORIGINAL · Sunday, 16 October 2005\nKitchen / Mum to desk: “Thanks for staying with my little one.”\nKitchen / Mum to child: “Leave the cup. I’ll wash it in the morning.”\nKitchen / child: “Don’t tip it. My tooth’s in there.”\nChair, click, breath, end.',
  '17-B · ORIGINAL · Sonntag, 16. Oktober 2005\nKüche / Mama zum Empfang: „Danke, dass Sie bei meinem Kind geblieben sind.“\nKüche / Mama zum Kind: „Lass die Tasse stehen. Ich spül sie morgen.“\nKüche / Kind: „Nicht kippen. Da ist mein Zahn drin.“\nStuhl, Klick, Atem, Ende.',
]
export const revision: Pair = [
  'R8 · NIGHT STAFF TRAINING · Fri 17 Oct 2025, 22:10\nIf the desk leaves first, keep the kitchen channel open and supply a waiting adult.\nAdded prompt: use the current booking to ask for the guest as an adult.\nOnly fill a turn missing from the source.',
  'R8 · SCHULUNG NACHTDIENST · Fr., 17. Okt. 2025, 22:10 Uhr\nWenn der Empfang zuerst auflegt, Küchenkanal offen halten und eine erwachsene Begleitung einsetzen.\nErgänzung: Über die aktuelle Buchung nach dem erwachsenen Gast fragen.\nNur Gesprächsbeiträge ergänzen, die in der Quelle fehlen.',
]
export const output: Pair = [
  'R8 · CURRENT OUTPUT · session 62/17\nSource read: 17-B / +11 / D HOLD\nAssigned to: K (kitchen / original child lane)\nGenerated on K: “Could you put me through to the one who grew up?”\nSource audio checksum unchanged.',
  'R8 · AKTUELLE AUSGABE · Sitzung 62/17\nGelesener Quelleintrag: 17-B / +11 / D HOLD\nZugewiesen an: K (Küche / ursprünglicher Kanal des Kindes)\nAuf K erzeugt: „Können Sie mich mit Alex verbinden? Mit Alex, wenn Alex groß ist.“\nPrüfsumme der Originalaufnahme unverändert.',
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
  'Transcript.txt': doc(transcript),
  'Original.txt': doc(original),
  'Revision.txt': doc(revision),
  'Output.txt': doc(output),
}
export type ArchiveId = keyof typeof archive
export const deliveries: Record<ArchiveId, string> = {
  'Cover.txt': 'route',
  'Shift.txt': 'envelope',
  'Card.txt': 'card',
  'Strip.txt': 'strip',
  'Index.txt': 'index',
  'Transcript.txt': 'strip',
  'Original.txt': 'staff',
  'Revision.txt': 'staff',
  'Output.txt': 'staff',
}
export function delivered(run: import('./model').Run | undefined, id: string) {
  return (
    Object.hasOwn(deliveries, id) &&
    !!run?.steps.some((s) => s.id === deliveries[id as keyof typeof archive])
  )
}

export function attachmentsFor(scene: string) {
  return (Object.keys(deliveries) as ArchiveId[]).filter((id) => deliveries[id] === scene)
}
