import { a, say, miss, scene, join, fragment, type Context, type Script, type Pair } from './model'
import { strip, index } from './records'
export const original: Pair = [
  'SOURCE · Sunday · old call\nMum → desk “Thank you for staying with my little one.”\nMum → child “You can leave the cup. I’ll wash it in the morning.”\nChair / click / breath / end',
  'QUELLE · Sonntag · alter Anruf\nMama → Empfang „Danke, dass Sie bei meinem Kind geblieben sind.“\nMama → Kind „Lass die Tasse ruhig stehen. Ich spül sie morgen.“\nStuhl / Klick / Atem / Ende',
]
export const revision: Pair = [
  'R8 · night staff training · 17 OCT 22:10\nInterrupted call drill. If staff close before child release, reopen and supply a waiting adult.\nAdded prompt · locate grown guest using current booking.',
  'R8 · Schulung Nachtdienst · 17. OKT 22:10\nÜbung für Gesprächsabbrüche. Legt der Empfang vor dem Kind auf, wieder öffnen und eine erwachsene Begleitung einsetzen.\nZusatz · erwachsenen Gast über aktuelle Buchung suchen.',
]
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
      [a('source', 'Open original', 'Original öffnen', 'source')],
      { title: ['Project Echo · staff correction', 'Projekt Echo · Dienstkorrektur'] },
    ),
    source: scene('notes', original, [
      a('revise', 'Turn to revision', 'Zur Überarbeitung', 'revision'),
    ]),
    revision: scene('notes', revision, [
      a('current', 'Overlay tonight’s booking', 'Heutige Buchung einblenden', 'import'),
    ]),
    import: scene(
      'notes',
      [
        'CURRENT · Friday import → Saturday session\n23:40 guest and booking match · old call assigned to kitchen. Yellow lamp = circuit assigned. Window light cannot confirm occupancy.\n23:41 provisional key issue on match · Alex · no signed collection\n23:42 register copy mailed separately\n00:00 wake marked complete from old receipt · release pending',
        'AKTUELL · Import am Freitag → Sitzung am Samstag\n23:40 Gast und Buchung stimmen überein · alter Anruf der Küche zugeordnet. Gelbe Lampe = Leitung zugeteilt. Fensterlicht belegt keine Anwesenheit.\n23:41 vorläufige Schlüsselausgabe beim Abgleich · Alex · Abholung nicht quittiert\n23:42 Schlüsselbuch separat verschickt\n00:00 Weckruf laut altem Beleg erledigt · Leitung noch offen',
      ],
      [a('role', 'Inspect contact role', 'Kontaktrolle prüfen', 'role')],
      { advance: 1 },
    ),
    role: scene(
      'notes',
      join(
        [
          'EXERCISE 17 · current guest correction\nThis desktop → adult guest role · Alex\nContact from Saturday booking + prior operator attempts → new kitchen request for grown Alex.\nGuest field under Operator',
          'ÜBUNG 17 · laufende Gastkorrektur\nDieser Desktop → erwachsene Gastrolle · Alex\nKontakt aus Samstagsbuchung + frühere Vermittlungsversuche → neue Küchenfrage nach dem großen Alex.\nGastfeld unter Vermittlung',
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
                'Sunday fits the old tape. I’ve muted the mic.',
                'Sonntag passt zum alten Band. Mein Mikro ist jetzt aus.',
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
        d('guessNew')
          ? ['Prediction confirmed.', 'Vermutung bestätigt.']
          : ['Only training changed.', 'Nur die Schulung hat sich geändert.'],
        [
          'BEFORE                 AFTER\nSource · end      → end\nTraining K · —   → +02',
          'VORHER                 NACHHER\nQuelle · Ende     → Ende\nSchulung K · — → +02',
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
      join(original, revision, [
        'Tonight · R8 output asks for grown Alex.\nThanks / request — where did they originate?',
        'Heute Nacht · Ausgabe R8 fragt nach dem großen Alex.\nDank / Bitte — woher stammen sie?',
      ]),
      [
        miss(
          'both',
          'Both historic',
          'Beide historisch',
          'The source ends at the desk breath.',
          'Die Quelle endet beim Atem am Empfang.',
        ),
        a(
          'split',
          'Historic thanks / reconstructed request',
          'Alter Dank / rekonstruierte Bitte',
          'motive',
        ),
        miss(
          'swapped',
          'Reconstructed thanks / historic request',
          'Rekonstruierter Dank / alte Bitte',
          'Mum’s first line is already in the source.',
          'Mamas erster Satz steht schon in der Quelle.',
        ),
      ],
      {
        hints: [
          ['Compare the two versions.', 'Vergleiche beide Fassungen.'],
          ['Find the last sound on the original.', 'Finde den letzten Ton im Original.'],
          [
            'Thanks precedes the click. Only R8 generates the request.',
            'Der Dank kommt vor dem Klick. Nur R8 erzeugt die Bitte.',
          ],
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
              'I’m keeping the desk label. It borrows names.',
              'Ich bleib beim Nachtdienst. Das Ding leiht sich Namen.',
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
        '17-B ↔ R8 · attach release pair to current booking.',
        '17-B ↔ R8 · Leitungsbelege der aktuellen Buchung zuordnen.',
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
        say('yesWitness', 'Stay as witness.', 'Bleib als Zeugin.', 'offer'),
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
