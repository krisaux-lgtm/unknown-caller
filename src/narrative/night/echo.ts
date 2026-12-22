import { a, say, miss, scene, join, fragment, type Context, type Script, type Pair } from './model'
import { strip, index } from './records'
const packet: Pair = [
  'TO morning@northshore.test · independent morning desk\n17-B / R8 · +09 K ↓ / +11 D HOLD\nRequest separate retention of original and revision history. No names, speech, chats or private notes.',
  'AN morning@northshore.test · unabhängiger Frühdienst\n17-B / R8 · +09 K ↓ / +11 D HOLD\nOriginal und Änderungen getrennt aufbewahren. Ohne Namen, Gesprächsinhalte, Chats und private Notizen.',
]
export function echo({ old: o, did: d }: Context): Script {
  const marker: Pair = d('cup')
    ? ['The cup is upside down.', 'Die Tasse steht auf dem Kopf.']
    : d('blank')
      ? ['[    ] · 2 s', '[    ] · 2 s']
      : d('past')
        ? ['R4', 'R4']
        : ['R6', 'R6']
  const back = d('lateAudit') ? 'console' : 'witness'
  const named = o('nameGiven')
  return {
    staff: scene(
      'mail',
      join(
        d('hide')
          ? [
              'I need a witness. I can’t keep correcting this alone.',
              'Ich brauche jemanden, der das bezeugen kann. Ich kann das nicht länger allein berichtigen.',
            ]
          : [
              'You found a mismatch. That lets me open the staff form.',
              'Du hast einen Widerspruch gefunden. Damit kann ich das Dienstformular öffnen.',
            ],
        d('matched')
          ? [
              'R8 · Your index pin fits the edit seal.',
              'R8 · Deine Indexnummer passt zum Änderungssiegel.',
            ]
          : ['Exercise 17 · guest correction', 'Übung 17 · Gastkorrektur'],
      ),
      [a('source', 'Check source provenance', 'Herkunft der Belege prüfen', 'source')],
      { title: ['Project Echo · staff correction', 'Projekt Echo · Dienstkorrektur'] },
    ),
    source: scene('notes', [
      'The original is a read-only extract from the historic call. Its timestamp belongs to the call, not to this export.',
      'Das Original ist ein schreibgeschützter Auszug aus dem alten Anruf. Sein Zeitstempel gehört zum Anruf, nicht zum Export.',
    ], [a('revise', 'Check the revision header', 'Kopf der Schulungsfassung prüfen', 'revision')]),
    revision: scene('notes', [
      'The archive keeps revision R8 under the same exercise number. The current output has its own record.',
      'Im Archiv liegt R8 unter derselben Übungsnummer. Für die aktuelle Ausgabe gibt es einen eigenen Beleg.',
    ], [a('current', 'Trace the current import', 'Aktuellen Import zurückverfolgen', 'import')]),
    import: scene(
      'notes',
      [
        'CURRENT IMPORT · Fri 17 Oct → Sat 18 Oct 2025\n23:40 wake-up request copied to booking 62/17\n23:41 provisional key issue / Alex / no signature\n23:42 register copy queued\n00:00 wake marked complete from old receipt / release pending',
        'AKTUELLER IMPORT · Fr., 17. Okt. → Sa., 18. Okt. 2025\n23:40 Weckauftrag in Buchung 62/17 übernommen\n23:41 vorläufige Schlüsselausgabe / Alex / keine Unterschrift\n23:42 Kopie des Schlüsselbuchs zum Versand vorgemerkt\n00:00 Weckruf laut altem Beleg erledigt / Leitung noch offen',
      ],
      [a('role', 'Inspect contact role', 'Kontaktrolle prüfen', 'role')],
      { advance: 1 },
    ),
    role: scene(
      'notes',
      join(
        [
          'EXERCISE 17 · current guest correction\nThis desktop → adult guest role · Alex\nContact loaded from Saturday booking. Operator field attached.\nGuest field under Operator',
          'ÜBUNG 17 · laufende Gastkorrektur\nDieser Desktop → erwachsene Gastrolle · Alex\nKontakt aus der Samstagsbuchung geladen. Feld der Vermittlung angehängt.\nGastfeld unter Vermittlung',
        ],
        fragment(d),
      ),
      [a('testRole', 'Check the kitchen channel', 'Küchenkanal prüfen', 'marker')],
    ),
    marker: scene(
      'unknown',
      join(
        o('mute')
          ? ['Red bar. Still muted.', 'Roter Balken. Immer noch stumm.']
          : o('comfort')
            ? [
                'It repeated the bit about waking her. I’ve muted the mic now.',
                'Das mit dem Wecken kam zurück. Jetzt ist mein Mikro aus.',
              ]
            : [
                'The date on the tape makes sense now. I’ve muted the mic.',
                'Jetzt ergibt das Datum auf dem Band Sinn. Mein Mikro ist aus.',
              ],
        [
          'Only the field you pick goes into the exercise. Or we can use my old test.',
          'Nur das gewählte Feld geht in die Übung. Oder wir nehmen meinen alten Test.',
        ],
      ),
      [
        a('cup', 'The cup is upside down.', 'Die Tasse steht auf dem Kopf.', 'predict'),
        a('ref', 'R6', 'R6', 'predict'),
        a('blank', 'Empty field · two seconds', 'Leeres Feld · zwei Sekunden', 'predict'),
        a(
          'past',
          'No input. Compare a saved trial.',
          'Keine Eingabe. Gespeicherten Versuch ansehen.',
          'predict',
        ),
      ],
    ),
    predict: scene(
      'notes',
      join(
        d('past')
          ? ['PRIOR TRIAL · muted · saved field', 'FRÜHERER TEST · stumm · gespeichertes Feld']
          : ['TEST FIELD · muted', 'TESTFELD · stumm'],
        marker,
        ['Predict the changed copy.', 'Welche Kopie wird sich ändern?'],
      ),
      [
        a('guessOld', 'Source', 'Quelle', 'result'),
        a('guessNew', 'Training', 'Schulung', 'result'),
        a('guessNone', 'Neither', 'Keine', 'result'),
      ],
    ),
    result: scene(
      'notes',
      join(
        d('past')
          ? ['Saved R4 trial. No new entry written.', 'Gespeicherter R4-Versuch. Kein neuer Eintrag.']
          : d('guessNew')
          ? ['Prediction confirmed.', 'Vermutung bestätigt.']
          : ['Only training changed.', 'Nur die Schulung hat sich geändert.'],
        [
          'ORIGINAL · recording ends at +14 in both copies\nTRAINING K · additional turn 2 seconds after test input',
          'ORIGINAL · Aufnahme endet in beiden Kopien bei +14\nSCHULUNG K · zusätzlicher Beitrag 2 Sekunden nach Testeingabe',
        ],
        marker,
        o('silence')
          ? [
              'Earlier test · silent interval. Even pauses have a duration.',
              'Voriger Test · Stille. Auch Pausen haben eine Länge.',
            ]
          : o('cocoa')
            ? ['Earlier K return · salt', 'Frühere Antwort K · Salz']
            : [
                'Earlier K return · reversed word order',
                'Frühere Antwort K · umgekehrte Wortfolge',
              ],
      ),
      [a('origins', 'Trace both lines', 'Beide Sätze zuordnen', 'classify')],
      { advance: 1 },
    ),
    classify: scene(
      'notes',
      [
        'Which two lines are on the original call? Also flag the record that connects the wrong channels.',
        'Welche zwei Sätze stammen aus dem Originalanruf? Markiere außerdem den Beleg mit der falschen Leitungszuordnung.',
      ],
      [
        miss('both', 'Mum’s thanks and the request for adult Alex', 'Mamas Dank und die Bitte um Alex als erwachsene Person',
          'Check whether the old call contains a request for the adult guest.',
          'Prüf, ob im alten Anruf nach dem erwachsenen Gast gefragt wird.'),
        a('split', 'Mum’s thanks and the reminder about the cup',
          'Mamas Dank und die Bemerkung über die Tasse', 'motive'),
        miss('swapped', 'The reminder about the cup and the request for adult Alex',
          'Die Bemerkung über die Tasse und die Bitte um Alex als erwachsene Person',
          'Compare the first spoken turn with what the exercise generates.',
          'Vergleiche den ersten gesprochenen Satz mit dem, was die Übung erzeugt.'),
      ],
      {
        hints: [
          ['Open all three attachments on the staff correction.', 'Öffne die drei Anhänge der Dienstkorrektur.'],
          ['Compare the spoken lines with R8’s added prompt. Track D and K in the current output.', 'Vergleiche den Wortlaut mit der Ergänzung in R8. Verfolge D und K in der aktuellen Ausgabe.'],
          ['Mum’s thanks are in the original. R8 generates the request. Output.txt assigns the held D event to K.', 'Mamas Dank steht im Original. R8 erzeugt die Bitte. In Output.txt landet der gehaltene Eintrag D auf K.'],
        ],
      },
    ),
    motive: scene(
      'unknown',
      join(
        d('cup')
          ? [
              'I’d have turned it over. To keep the spiders out.',
              'Ich hätte sie auch umgedreht. Wegen der Spinnen.',
            ]
          : d('blank')
            ? [
                'Two seconds. I held my breath for both.',
                'Zwei Sekunden. So lange hab ich die Luft angehalten.',
              ]
            : d('past')
              ? ['That’s my R4. You gave it nothing.', 'Das ist mein R4. Von dir kam nichts.']
              : [
                  'R6 on the kitchen slip. I never said it.',
                  'R6 auf dem Küchenzettel. Ich hab das nie gesagt.',
                ],
        named
          ? [
              o('liv')
                ? 'It took my name again.'
                : 'Liv here. I tried getting the crossword wrong on purpose.',
              o('liv')
                ? 'Es hat wieder meinen Namen genommen.'
                : 'Hier ist Liv. Diesmal hab ich das Rätsel absichtlich falsch gelöst.',
            ]
          : [
              'Can we leave my name off the form? I’ve seen what happens when I type it in.',
              'Lassen wir meinen Namen vom Formular? Ich weiß, was passiert, wenn ich ihn eintippe.',
            ],
        [
          'Every time I tried to clear it I pictured a kid saying hello into a dead phone. So I stayed.',
          'Jedes Mal beim Beenden seh ich ein Kind vor mir, das in einen toten Hörer „Hallo“ sagt. Also bin ich geblieben.',
        ],
      ),
      [
        say(
          'convince',
          'Read the strip with me. K first.',
          'Lies den Streifen mit mir. Erst K.',
          'auditRow',
        ),
        say('clean', 'Make a clean copy for me.', 'Mach mir eine saubere Kopie.', 'auditRow'),
        say('protect', 'Keep this between us.', 'Das bleibt unter uns.', 'auditRow'),
      ],
      { hesitation: 1400 },
    ),
    auditRow: scene(
      'unknown',
      join(
        d('convince')
          ? ['I see it. I’ll sign for D.', 'Jetzt seh ich’s. Ich zeichne für D.']
          : d('clean')
            ? [
                'Here’s the row with my handwriting removed.',
                'Hier die Zeile ohne meine Handschrift.',
              ]
            : [
                'No signature, then. Read this before I fold it up.',
                'Dann ohne Unterschrift. Lies das, bevor ich es zusammenfalte.',
              ],
        [
          'IMPORT 17 · D HOLD → open child K · fill missing K turns from staff corrections, voice, booking and guest replies',
          'IMPORT 17 · D HOLD → Kind K offen · fehlende Beiträge K aus Dienstkorrekturen, Stimme, Buchung und Gastantworten ergänzen',
        ],
        [
          'Even my wrong crossword answer came back from the kitchen. The staff copy keeps every try.',
          'Sogar meine falsche Rätsellösung kam aus der Küche zurück. Die Dienstkopie behält jeden Versuch.',
        ],
      ),
      [
        say(
          'belong',
          'If the words were borrowed, who wanted me here?',
          'Wenn die Worte geliehen waren, wer wollte mich dann hier haben?',
          'borrowed',
        ),
        say(
          'enough',
          'You still stayed. That counts.',
          'Du bist trotzdem geblieben. Das zählt.',
          'borrowed',
        ),
      ],
      { advance: 1 },
    ),
    borrowed: scene(
      'unknown',
      d('belong')
        ? [
            'I did. The first time I pressed your name I wanted somebody to tell me I could go home. I didn’t know what it would do with that.',
            'Ich. Als ich das erste Mal auf deinen Namen gedrückt hab, sollte mir einfach jemand sagen, dass ich heim darf. Ich wusste nicht, was es daraus macht.',
          ]
        : [
            'There’s a blanket in the bottom drawer. I folded it for the kid before I remembered how far away the kitchen is. It’s still folded.',
            'Unten in der Schublade liegt eine Decke. Ich hab sie fürs Kind gefaltet, bevor mir einfiel, wie weit die Küche weg ist. Sie liegt noch genauso da.',
          ],
      [a('review', 'Review Notes', 'Notizen prüfen', 'review')],
    ),
    review: scene(
      'notes',
      [
        'Let the little one hang up first.\nK was already down. Each attempt to staff D gives the exercise another adult to wait. Review your clippings below before closing the file.',
        'Erst das Kind auflegen lassen.\nK war schon unten. Jede Besetzung von D gibt der Übung wieder jemanden zum Warten. Prüfe unten deine Belege.',
      ],
      [
        a(
          'audit',
          'Check independent archive',
          'Unabhängiges Archiv prüfen',
          d('matched') ? 'verify' : 'index',
        ),
        a('defer', 'Leave the file private', 'Akte privat lassen', 'witness'),
      ],
    ),
    verify: scene(
      'notes',
      join(strip, index, [
        '17-B ↔ R8 · link the verified release order to an independent copy of the booking.',
        '17-B ↔ R8 · die belegte Reihenfolge mit einer unabhängigen Kopie der Buchung verbinden.',
      ]),
      [
        d('quiet')
          ? a('manual', 'Retrieve archived original', 'Archiviertes Original abrufen', 'lookup')
          : a(
              'independent',
              'Use Mira’s independent copy',
              'Miras unabhängige Kopie nehmen',
              'attest',
            ),
      ],
    ),
    attest: scene(
      'mira',
      d('contact')
        ? [
            'To Alex · ticket photo, Tuesday print. Both names. And yes, that’s my number under emergency contact. Don’t make me put my glasses back on.',
            'An Alex · Foto vom Ausdruck von Dienstag. Beide Namen. Und ja, unter Notfallkontakt steht meine Nummer. Ich setz jetzt nicht noch mal die Brille auf.',
          ]
        : [
            'To Alex · ticket photo. Ignore the footprint. You can still read both names and the train.',
            'An Alex · Foto der Fahrkarte. Ignorier den Fußabdruck. Beide Namen und der Zug sind noch lesbar.',
          ],
      [a('attachTicket', 'Attach verification only', 'Nur Bestätigung anfügen', 'verified')],
    ),
    lookup: scene(
      'mail',
      [
        'Rail archive · requested copies may omit a passenger. Original issue Tuesday · two travellers · Saturday 08:32.',
        'Bahnarchiv · Nachdrucke können eine Person auslassen. Erstausgabe Dienstag · zwei Reisende · Samstag 08:32.',
      ],
      [a('retrieve', 'Attach Tuesday issue', 'Dienstagsausgabe anfügen', 'verified')],
      { title: ['Rail archive · Alex', 'Bahnarchiv · Alex'] },
    ),
    verified: scene(
      'notes',
      join(
        d('quiet')
          ? ['ARCHIVE · original ticket', 'ARCHIV · Originalfahrkarte']
          : [
              'Mira → Alex · Tuesday print · two seats',
              'Mira → Alex · Ausdruck vom Dienstag · zwei Plätze',
            ],
        [
          'Sat 18 OCT · 08:32 · booking intact\nDRAFT',
          'Sa 18. OKT · 08:32 · Buchung gültig\nENTWURF',
        ],
        packet,
      ),
      [
        a(
          'prepared',
          'Prepare redacted report · keep unsent',
          'Geschwärzten Bericht vorbereiten · nicht senden',
          back,
        ),
        a('declinePacket', 'Leave unprepared', 'Nicht vorbereiten', back),
      ],
    ),
    witness: scene(
      'unknown',
      [
        'I have to staff the desk until the guest closes the exercise. While I’m here it thinks the child is still on. Can I witness the release?',
        'Bis der Gast die Übung beendet, muss ich hierbleiben. Solange ich hier sitze, gilt das Kind als verbunden. Soll ich das Auflegen bezeugen?',
      ],
      [
        say('yesWitness', 'Stay and witness the release.', 'Bleib und bestätige das Auflegen.', 'offer'),
        say('noWitness', 'I’ll use the record.', 'Ich nehme den Beleg.', 'offer'),
      ],
    ),
    offer: scene(
      'unknown',
      join(
        d('yesWitness')
          ? ['I’ll watch the lights.', 'Ich behalte die Lämpchen im Auge.']
          : ['I’ll leave my name off it.', 'Ich lass meinen Namen raus.'],
        [
          'The exchange offers a transfer. You could relieve me. Mind the small print.',
          'Die Anlage bietet einen Wechsel an. Du könntest mich ablösen. Lies das Kleingedruckte.',
        ],
      ),
      [a('morning', 'Check the time', 'Auf die Uhr sehen', 'reminder')],
      { checkpoint: 'chapter4.end' },
    ),
  }
}
export { packet }
