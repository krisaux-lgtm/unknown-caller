import type { Letter } from '../core/messages'
import type { Translate } from '../localization/text'

export const slip = (minute: number): Letter => ({
  id: 'slip',
  box: 'inbox',
  name: 'North Shore',
  address: 'desk@northshore.test',
  minute,
  title: ['Wake-up call · Guest copy', 'Weckruf · Gästekopie'],
  body: [
    'Alex,\n\nYour midnight wake-up call has been completed. If you did not receive a call, please contact the night desk before leaving the cabin.\n\nA duplicate has been filed in Documents / Archive.',
    'Hallo Alex,\n\ndein Weckruf um Mitternacht wurde ausgeführt. Falls du keinen Anruf erhalten hast, melde dich bitte vor der Abreise beim Nachtdienst.\n\nEine Kopie liegt unter Dokumente / Archiv.',
  ],
  attachment: 'ECHO-17.txt',
})
export const duplicate = (t: Translate) =>
  t(
    `NORTH SHORE    /    NIGHT DESK
GUEST COPY     /    ECHO / 17

17 OCT   23:40   Incoming   Kitchen, Point Cabin
18 OCT   00:00   Wake-up    Mum
                 Status     Completed

Previous request     17 OCT, 20 years ago
Caller               Alex
Operator note        Let the little one hang up first.

Carbon copy • Please retain until departure`,
    `NORDUFER       /    NACHTDIENST
GÄSTEKOPIE     /    ECHO / 17

17. OKT   23:40   Eingang    Küche, Hütte auf der Landzunge
18. OKT   00:00   Weckruf    Mama
                  Status     Erledigt

Letzter Auftrag      17. OKT vor 20 Jahren
Anruf von            Alex
Vermerk              Erst das Kind auflegen lassen.

Durchschlag • Bitte bis zur Abreise aufbewahren`,
  )
