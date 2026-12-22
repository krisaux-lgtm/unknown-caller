import { a, say, scene, join, fragment, type Context, type Script, type Pair } from './model'
import { packet } from './echo'
import { chapter } from '../message'
const back = a('back', 'Back to line status', 'Zurück zum Leitungsstatus', 'console')
const aftermath = {
  escaped: ['Mira · I can see the clock from our table.', 'Mira · Von unserem Tisch aus seh ich die Uhr.'],
  trapped: ['23:47 · Your shift is still open.', '23:47 · Deine Schicht läuft weiter.'],
  truth: ['17-B · Original and amendments filed separately.', '17-B · Original und Änderungen getrennt abgelegt.'],
  failure: ['Recovery log saved. No operator assigned.', 'Wiederherstellungsprotokoll gespeichert. Keine Vermittlung besetzt.'],
} satisfies Record<string, Pair>

export function disconnect({ old: o, did: d }: Context): Script {
  const knows = !d('hide') || d('convince')
  const sign = knows && !d('protect') && d('yesWitness')
  const line: Pair = o('cut')
    ? ['Phone II · original cord disconnected', 'Telefon II · erstes Kabel abgezogen']
    : o('connect')
      ? ['Joined circuit · two labels, one breath', 'Zusammenschaltung · zwei Namen, ein Atemzug']
      : ['Receiver by the door · connected', 'Hörer an der Tür · verbunden']
  const status: Pair = [
    'HISTORY   K ↓ +09   D HOLD +11\nNOW   K marked open   D staffed by night desk',
    'DAMALS   K ↓ +09   D HOLD +11\nJETZT   K als offen geführt   D mit Nachtdienst besetzt',
  ]
  return {
    reminder: scene(
      'mira',
      d('quiet')
        ? [
            '08:15 at the ticket office. Bring coffee. I’m done being awake.',
            '08:15 am Schalter. Bring Kaffee mit. Für heute war ich genug wach.',
          ]
        : d('keep')
          ? [
              'Moved the ticket. Other shoe was wet. Both seats are on the printout.',
              'Fahrkarte umgesteckt. Der andere Schuh war nass. Auf dem Ausdruck sind beide Plätze.',
            ]
          : [
              'Emergency contact signing off. Two seats on the original. I want the window.',
              'Notfallkontakt meldet sich ab. Zwei Plätze auf dem Original. Fenster gehört mir.',
            ],
      [a('readChild', 'Read the kitchen transcript', 'Küchenprotokoll lesen', 'child')],
      { advance: 1 },
    ),
    child: scene(
      'unknown',
      join(
        line,
        o('return')
          ? [
              'Child · You said you were coming. I went to the door twice.',
              'Kind · Du wolltest doch kommen. Ich war zweimal an der Tür.',
            ]
          : o('ask')
            ? [
                'Child · I keep getting three. Do you count if you’re on the phone?',
                'Kind · Ich komm immer auf drei. Zählst du mit, wenn du am Telefon bist?',
              ]
            : [
                'Child · You said I could keep it. I put it in the cup.',
                'Kind · Ich darf ihn doch behalten. Ich hab ihn in die Tasse gelegt.',
              ],
        [
          'Child · Did you keep the tooth when you got big?',
          'Kind · Hast du den Zahn noch, jetzt wo du groß bist?',
        ],
      ),
      [
        say('take', 'I can take over now.', 'Ich kann jetzt übernehmen.', 'lastChild'),
        say('go', 'You can go. Leave the cup for Mum.', 'Du kannst gehen. Lass die Tasse für Mama stehen.', 'lastChild'),
        say(
          'wash',
          'Mum washed the cup in the morning.',
          'Mama hat die Tasse morgens gespült.',
          'lastChild',
        ),
      ],
    ),
    lastChild: scene(
      'unknown',
      join(
        d('take')
          ? [
              'Child · Then you get the chair. Don’t lean back.',
              'Kind · Dann kriegst du den Stuhl. Lehn dich nicht zurück.',
            ]
          : d('go')
            ? [
                'Child · I’m going in my socks so she can’t hear.',
                'Kind · Ich geh auf Socken, damit sie nichts hört.',
              ]
            : [
                'Child · Then she saw the rabbit at the bottom.',
                'Kind · Dann hat sie ja den Hasen am Boden gesehen.',
              ],
        d('take')
          ? [
              'Desk · Did you mean my shift? You’d have to sign separately.',
              'Empfang · Meinst du meine Schicht? Dafür musst du extra unterschreiben.',
            ]
          : [
              'Desk · I understand. The child can go either way.',
              'Empfang · Verstanden. Das Kind darf in jedem Fall gehen.',
            ],
      ),
      [a('status', 'Open line status in Notes', 'Leitungsstatus in Notizen öffnen', 'watch')],
      { advance: 1 },
    ),
    watch: scene(
      'notes',
      join(
        status,
        d('yesWitness')
          ? ['Witness present · night desk', 'Bestätigung vor Ort · Nachtdienst']
          : [
              'No witness · independent maintenance strip available',
              'Ohne Zeugin · unabhängiger Wartungsstreifen verfügbar',
            ],
        [
          'The guest session can change the assignment. The real Saturday booking is outside its reach.',
          'Die Gastsitzung kann die Zuweisung ändern. Die echte Samstagsbuchung bleibt davon unberührt.',
        ],
      ),
      [a('assignment', 'Manage the waiting adult', 'Wartende Person zuordnen', 'console')],
    ),
    console: scene(
      'notes',
      join(
        line,
        status,
        [
          'Correct the assignment to release the desk privately. Take the shift to release the operator while keeping the exercise running. Send an independent report to make the revision reviewable. Discarding ends both channels and leaves the assignment unresolved.',
          'Korrigiere die Zuordnung, um den Empfang ohne Bericht freizugeben. Übernimm die Schicht, um den bisherigen Nachtdienst abzulösen. Die Übung läuft dabei weiter. Ein unabhängiger Bericht macht die Änderungen überprüfbar. Beim Verwerfen enden beide Leitungen, ohne dass die Zuordnung geklärt wird.',
        ],
        d('prepared')
          ? ['Report sealed · unsent', 'Bericht versiegelt · ungesendet']
          : ['No independent report prepared', 'Kein unabhängiger Bericht vorbereitet'],
      ),
      [
        a('correct', 'Correct desk entry', 'Eintrag am Empfang berichtigen', 'proof'),
        a('relieve', 'Read relief terms', 'Ablösung prüfen', 'terms'),
        d('prepared')
          ? a('destination', 'Review destination', 'Zieladresse prüfen', 'destination')
          : a(
              'lateAudit',
              'Build independent file',
              'Unabhängige Akte anlegen',
              d('matched') ? 'verify' : 'index',
            ),
        a('inspect', 'Inspect unresolved conflict', 'Offenen Widerspruch prüfen', 'conflict'),
      ],
    ),
    proof: scene(
      'notes',
      join(
        status,
        sign
          ? [
              'Desk · I saw the order. I can countersign.',
              'Empfang · Ich kenne die Reihenfolge. Ich zeichne gegen.',
            ]
          : [
              'Attach the maintenance receipt as independent proof.',
              'Füge den Wartungsbeleg als unabhängigen Nachweis bei.',
            ],
      ),
      [
        sign
          ? a('signed', 'Use countersignature', 'Gegenzeichnung nutzen', 'corrected')
          : a('attached', 'Attach K ↓ / D HOLD', 'K ↓ / D HOLD beilegen', 'corrected'),
        back,
      ],
    ),
    corrected: scene(
      'mail',
      join(
        [
          'PREVIEW · K released by child. Only D remains. Release closes the exercise. Nothing goes to the morning desk.',
          'VORSCHAU · K vom Kind aufgelegt. Nur D bleibt. Freigabe beendet die Übung. Nichts geht an den Frühdienst.',
        ],
        d('prepared')
          ? ['Draft stays private.', 'Entwurf bleibt privat.']
          : ['No independent record.', 'Kein unabhängiger Beleg.'],
      ),
      [a('free', 'Release D and leave', 'D freigeben und gehen', 'free'), back],
      { title: ['Desk correction', 'Korrektur am Empfang'] },
    ),
    free: scene(
      'unknown',
      join(
        [
          'D is free. I’ve put the receiver down. Give me a second.',
          'D ist frei. Ich hab den Hörer hingelegt. Warte kurz.',
        ],
        [
          'Desk · Six across. “Grebb”. There. Finished.',
          'Empfang · Sechs waagerecht. „Raiher“. So. Fertig.',
        ],
        [
          'Nobody corrects the spelling. Your session is closed. The next shift will still find R8 in the drawer.',
          'Niemand verbessert das Wort. Deine Sitzung ist beendet. Die nächste Schicht findet R8 noch immer in der Schublade.',
        ],
      ),
      [
        a(
          'dawn',
          'Read morning message · Saturday 08:15',
          'Morgennachricht lesen · Samstag 08:15',
          'dawn',
        ),
      ],
      { advance: 1 },
    ),
    dawn: scene(
      'mira',
      join(
        d('quiet')
          ? ['Platform three, right?', 'Gleis drei, oder?']
          : d('keep')
            ? [
                'Still got your ticket. You can have it if you bring bread.',
                'Hab deine Fahrkarte noch. Kriegst du gegen Brötchen.',
              ]
            : ['Your emergency contact needs coffee.', 'Dein Notfallkontakt braucht Kaffee.'],
        [
          'There’s a yellow cup in the café window. Want one? I’m getting mine with a handle big enough for three fingers.',
          'Im Caféfenster steht eine gelbe Tasse. Willst du eine? Ich nehm eine, bei der drei Finger durch den Henkel passen.',
        ],
      ),
      [say('finish', 'Two cups. I’ll be there.', 'Zwei Tassen. Ich komme.', 'escaped')],
      { beats: [['Platform three. I’ll wait by the clock.', 'Gleis drei. Ich warte unter der Uhr.']] },
    ),
    terms: scene(
      'mail',
      [
        'Open-ended appointment · Alex replaces night desk. Last operator released on acceptance. Their corrections remain as kitchen replies. You wait through subsequent exercises. No end date.',
        'Unbefristete Übernahme · Alex löst den Nachtdienst ab. Bei Annahme wird die bisherige Kraft frei. Ihre Korrekturen bleiben als Küchenantworten. Du wartest über weitere Übungen hinweg. Kein Enddatum.',
      ],
      [a('accept', 'Accept indefinite shift', 'Unbefristete Schicht annehmen', 'staffed'), back],
      { title: ['Relief contract', 'Schichtübernahme'] },
    ),
    staffed: scene(
      'unknown',
      [
        'Desk · I’m outside. I can see the café from here. I’d forgotten how close it is.',
        'Empfang · Ich bin draußen. Von hier seh ich das Café. Ich hatte vergessen, wie nah es ist.',
      ],
      [
        say('box', 'In the red box.', 'In den roten Kasten.', 'nextCall'),
        say('counter', 'Leave it with me.', 'Bei mir abgeben.', 'nextCall'),
      ],
      { beats: [['Staff prompt · Where should late arrivals leave the key?', 'Dienstfrage · Wohin mit dem Schlüssel bei später Ankunft?']] },
    ),
    nextCall: scene(
      'unknown',
      d('box')
        ? ['Red box entered. One call waiting.', 'Roter Kasten eingetragen. Ein Anruf wartet.']
        : [
            'Collection at desk entered. One call waiting.',
            'Abgabe am Empfang eingetragen. Ein Anruf wartet.',
          ],
      [a('answerCall', 'Take the next call', 'Nächsten Anruf annehmen', 'loop')],
    ),
    loop: scene(
      'unknown',
      join(
        [
          'SUBSEQUENT EXERCISE · 23:47\nNight Desk · Alex → Guest',
          'FOLGEÜBUNG · 23:47\nNachtdienst · Alex → Gast',
        ],
        ['Operator field carried over', 'Übernommenes Vermittlungsfeld'],
        fragment(d),
        [
          'The line rings. Your hand goes to the receiver before the new guest’s name comes up.',
          'Es klingelt. Deine Hand liegt schon auf dem Hörer, bevor der Name des neuen Gastes erscheint.',
        ],
      ),
      [a('finish', 'File the first call of your shift', 'Ersten Anruf deiner Schicht ablegen', 'trapped')],
      { outgoing: chapter.nodes[0].body },
    ),
    destination: scene(
      'mail',
      join(packet, [
        'Submission preserves staff mistakes for audit. The original remains on file.',
        'Mit dem Versand werden auch Fehler des Personals prüfbar. Das Original bleibt vor Ort.',
      ]),
      [a('submit', 'Send corrected copy', 'Berichtigte Kopie senden', 'ack'), back],
      { title: ['Dispatch preview', 'Versandvorschau'] },
    ),
    ack: scene(
      'mail',
      [
        'Morning desk · receipt 17-B\n01 Original call preserved locally\n02 Later interventions preserved separately · operator review pending\nGuest profile discrepancy · session Alex is a working copy. Booking owner unchanged.',
        'Frühdienst · Eingang 17-B\n01 Originalanruf vor Ort gesichert\n02 Spätere Eingriffe getrennt gesichert · Dienstprüfung offen\nAbweichung im Gastprofil · Alex in der Sitzung ist eine Arbeitskopie. Buchung unverändert.',
      ],
      [
        a(
          'acknowledge',
          'Confirm receipt and release D',
          'Eingang bestätigen und D freigeben',
          'finalLine',
        ),
      ],
      { title: ['Independent receipt', 'Unabhängige Quittung'] },
    ),
    finalLine: scene(
      'notes',
      ['D released. Local archive unlocked.', 'D frei. Lokales Archiv geöffnet.'],
      [a('unfold', 'Open corrected last line', 'Berichtigte Schlusszeile öffnen', 'truthLine')],
    ),
    truthLine: scene(
      'unknown',
      join(
        [
          'LOCAL · At +09 the kitchen hung up. At +11 the desk was still holding. R8 put that held line back into the kitchen and supplied new speech. Only the original contains Mum’s thanks.',
          'LOKAL · Bei +09 legte die Küche auf. Bei +11 hielt der Empfang noch die Leitung. R8 hat die gehaltene Leitung der Küche zugeordnet und neue Sätze ergänzt. Mamas Dank steht schon im Original.',
        ],
        knows
          ? [
              'Desk · I knew which way it went. I still wish they didn’t have to read every attempt.',
              'Empfang · Ich kannte die Reihenfolge. Trotzdem müssten sie meinetwegen nicht jeden Versuch lesen.',
            ]
          : [
              'Desk · I’ve only just seen the order. They’ll see how often I got it wrong.',
              'Empfang · Jetzt erst sehe ich die Reihenfolge. Die sehen auch, wie oft ich falsch lag.',
            ],
        d('quiet')
          ? [
              'Tuesday’s archived ticket still has two seats.',
              'Auf der archivierten Dienstagskarte stehen noch zwei Plätze.',
            ]
          : [
              'On Mira’s printout the second seat has a crease straight through it. It’s yours.',
              'Durch den zweiten Platz auf Miras Ausdruck geht ein Knick. Das ist deiner.',
            ],
      ),
      [a('finish', 'Keep the original and the audit receipt', 'Original und Prüfbeleg aufbewahren', 'truth')],
    ),
    conflict: scene(
      'notes',
      [
        'Original · K down. Reconstruction · K waiting. Reopening suspends correction and relief.',
        'Original · K aufgelegt. Rekonstruktion · K wartet. Erneutes Öffnen setzt Berichtigung und Ablösung aus.',
      ],
      [a('reopen', 'Reopen unresolved record', 'Ungelöste Akte wieder öffnen', 'warning'), back],
    ),
    warning: scene(
      'mail',
      [
        'Discard this reconstruction? Both simulated channels will end. The assignment and pending corrections will be lost. No report sent. Your game history remains.',
        'Diese Rekonstruktion verwerfen? Beide simulierten Kanäle enden. Zuweisung und offene Korrekturen gehen verloren. Kein Bericht wird versandt. Dein Spielverlauf bleibt erhalten.',
      ],
      [
        a(
          'discard',
          'Discard and terminate both channels',
          'Verwerfen und beide Kanäle beenden',
          'lost',
        ),
        back,
      ],
      { title: ['Unsaved assignment', 'Ungesicherte Zuweisung'] },
    ),
    lost: scene(
      'notes',
      [
        'K —   D —\nDesktop A · guest here / B vacant\nDesktop B · guest here / A vacant\nNo operator assigned.',
        'K —   D —\nDesktop A · Gast hier / B frei\nDesktop B · Gast hier / A frei\nKeine Vermittlung zugewiesen.',
      ],
      [a('recover', 'Inspect recovery record', 'Wiederherstellungsbeleg prüfen', 'recovery')],
    ),
    recovery: scene(
      'notes',
      join(
        [
          'RECOVERY · This desktop belonged to exercise 17. Last recoverable outgoing line',
          'WIEDERHERSTELLUNG · Dieser Desktop gehörte zu Übung 17. Letzter lesbarer Satz von dir',
        ],
        d('take')
          ? ['I can take over now.', 'Ich kann jetzt übernehmen.']
          : d('go')
            ? ['You can go. Leave the cup for Mum.', 'Du kannst gehen. Lass die Tasse für Mama stehen.']
            : ['Mum washed the cup in the morning.', 'Mama hat die Tasse morgens gespült.'],
        [
          'The chair hits the radiator in both copies. On the second copy the click is gone. From the other phone at North Shore, there’s no busy signal. Just ringing.',
          'In beiden Kopien stößt der Stuhl gegen die Heizung. In der zweiten fehlt der Klick. Das andere Telefon am Nordufer ist nicht besetzt. Es klingelt weiter.',
        ],
      ),
      [a('finish', 'Save the recovery log', 'Wiederherstellungsprotokoll sichern', 'failure')],
    ),
    ...Object.fromEntries(
      (['escaped', 'trapped', 'truth', 'failure'] as const).map((ending) => [
        ending,
        scene('unknown', aftermath[ending], [], { ending }),
      ]),
    ),
  }
}
