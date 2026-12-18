import { a, say, miss, scene, join, fragment, type Context, type Script, type Pair } from './model'
import { scan, card, strip, index, transcript } from './records'
const leads: Record<string, Pair> = {
  minute: [
    'The seal’s intact. The box number opens the archive.',
    'Das Siegel ist heil. Die Kastennummer öffnet das Archiv.',
  ],
  window: [
    'Found the archive tag under the bulb in my drawer.',
    'Unter der Birne in der Schublade lag der Archivzettel.',
  ],
  spare: [
    'The spare has an archive tag on its ring.',
    'Am Ersatzschlüssel hängt eine Archivmarke.',
  ],
  withhold: [
    'I left the name covered. The archive takes numbers.',
    'Der Name bleibt verdeckt. Fürs Archiv reicht die Nummer.',
  ],
  read: [
    'My handwritten rule is filed under child calls.',
    'Meine handschriftliche Regel steht unter Kinderanrufen.',
  ],
  compare: [
    'That matching number opens both years.',
    'Mit derselben Nummer krieg ich beide Jahrgänge auf.',
  ],
  cancel: [
    'The rejected cancellation came back with an archive link.',
    'Bei der abgelehnten Stornierung war ein Link zum Archiv dabei.',
  ],
} satisfies Record<string, Pair>
export function files({ old: o, did: d, tough, photo, imprint }: Context): Script {
  const later = d('audit') || d('lateAudit')
  return {
    key: scene(
      'unknown',
      join(Object.entries(leads).find(([id]) => o(id))![1], [
        'I found an envelope in the scan. Somebody’s tried to erase six across.',
        'Im Scan ist ein Umschlag. Jemand hat versucht, sechs waagerecht auszuradieren.',
      ]),
      [a('unseal', 'Open envelope', 'Umschlag öffnen', 'envelope')],
    ),
    envelope: scene('mail', scan, [a('legend', 'Read test card', 'Prüfkarte lesen', 'card')], {
      title: ['01 / Shift book', '01 / Schichtbuch'],
    }),
    card: scene(
      'mail',
      card,
      [a('roll', 'Unroll maintenance strip', 'Wartungsstreifen ausrollen', 'strip')],
      { title: ['02 / Exchange', '02 / Vermittlungsstelle'] },
    ),
    strip: scene(
      'mail',
      strip,
      [
        a(
          'pin',
          'Pin strip and compare staff copy',
          'Streifen anheften und Dienstkopie vergleichen',
          'align',
        ),
      ],
      { title: ['03 / Independent maintenance', '03 / Unabhängige Wartung'], advance: 1 },
    ),
    align: scene(
      'notes',
      join(transcript, strip, [
        'Pin sound 00 to a source event.',
        'Ordne Geräusch 00 einem Ereignis der Quelle zu.',
      ]),
      [
        miss(
          'zero',
          '+00 · pickup',
          '+00 · abgehoben',
          'The tape starts after pickup. Listen for furniture.',
          'Das Band beginnt nach dem Abheben. Achte auf das Möbelstück.',
        ),
        a('knock', '+04 · chair', '+04 · Stuhl', 'release'),
        miss(
          'click',
          '+09 · click',
          '+09 · Klick',
          'Click is five seconds into the tape.',
          'Das Klicken kommt erst nach fünf Sekunden Bandlaufzeit.',
        ),
      ],
      {
        hints: [
          ['Find a sound in both copies.', 'Suche ein Geräusch in beiden Kopien.'],
          ['Compare the chair marks.', 'Vergleiche die Stuhlmarken.'],
          [
            'The chair anchors tape 00 to strip +04.',
            'Der Stuhl verbindet Band 00 mit Streifen +04.',
          ],
        ],
      },
    ),
    release: scene(
      'notes',
      join(card, strip, [
        'Tape 05 = +09   /   07 = +11   /   10 = +14\nWhich side was left waiting?',
        'Band 05 = +09   /   07 = +11   /   10 = +14\nWelche Seite hat gewartet?',
      ]),
      [
        miss(
          'kid',
          'Kitchen · tape cuts off',
          'Küche · Band bricht ab',
          'A tape ending says nothing about a receiver.',
          'Das Bandende sagt nichts über den Hörer.',
        ),
        miss(
          'neither',
          'Neither · K ↓ ends both',
          'Keine · K ↓ beendet beide',
          'The exchange kept each side separately.',
          'Die Anlage erfasste beide Seiten getrennt.',
        ),
        a('pair', 'Desk · K ↓ +09 before D HOLD +11', 'Empfang · K ↓ +09 vor D HOLD +11', 'doubt'),
      ],
      {
        advance: 1,
        hints: [
          ['Read the test card.', 'Lies die Prüfkarte.'],
          ['Compare K +09 and D +11.', 'Vergleiche K +09 und D +11.'],
          [
            'K hung up. D held two seconds later.',
            'K hat aufgelegt. Zwei Sekunden später hielt D die Leitung.',
          ],
        ],
      },
    ),
    doubt: scene(
      'unknown',
      join(
        [
          'I know that crossword. I rubbed a hole through the page trying to fit “duck”.',
          'Das Rätsel kenne ich. Ich hab ein Loch ins Papier radiert, weil „Ente“ nicht passte.',
        ],
        tough
          ? [
              'You’ll need more than a click to get me to leave a child.',
              'Ein Klick reicht mir nicht, um ein Kind allein zu lassen.',
            ]
          : [
              'If that was my end clicking, who stayed with the child?',
              'Wenn es bei mir geklickt hat, wer ist dann beim Kind geblieben?',
            ],
      ),
      [
        say(
          'show',
          'K went down first. Here’s the strip.',
          'K hat zuerst aufgelegt. Hier ist der Streifen.',
          'answer',
        ),
        say(
          'soft',
          'The little one hung up. You stayed.',
          'Das Kind hat aufgelegt. Du bist geblieben.',
          'answer',
        ),
        say('hide', 'I need to check something first.', 'Ich muss erst etwas prüfen.', 'answer'),
      ],
    ),
    answer: scene(
      'unknown',
      join(
        d('hide')
          ? [
              'I’ll wait. I found the words just before the knock.',
              'Ich warte. Ich hab die Worte kurz vor dem Klopfen gefunden.',
            ]
          : [
              'So I was the one waiting. Look what she said before she stood up.',
              'Dann hab ich gewartet. Schau, was sie vor dem Aufstehen gesagt hat.',
            ],
        [
          'Kitchen · Mum to child\n“You can leave the cup. I’ll wash it in the morning.”',
          'Küche · Mama zum Kind\n„Lass die Tasse ruhig stehen. Ich spül sie morgen.“',
        ],
      ),
      [
        a('margins', 'Check the strip margin', 'Randnummer prüfen', 'index'),
        ...(photo
          ? [
              a(
                'reflection',
                'Read Leo’s follow-up privately',
                'Leos Nachtrag privat lesen',
                'leoNote',
              ),
            ]
          : []),
        ...(imprint
          ? [
              a(
                'stamp',
                'Use printer imprint to locate index',
                'Über den Druckvermerk zum Index',
                'index',
              ),
            ]
          : []),
        a('later', 'Leave the index for later', 'Index später prüfen', 'tooth'),
      ],
    ),
    leoNote: scene(
      'mail',
      [
        'Leo · second shot, text description\nYellow desk indicator reflected in the glass. Label 17-B. The light in the cabin window is separate. Can’t see anyone.',
        'Leo · zweite Aufnahme, Bildbeschreibung\nIm Glas spiegelt sich die gelbe Empfangslampe. Aufschrift 17-B. Das Licht im Hüttenfenster ist separat. Niemand zu erkennen.',
      ],
      [a('tag', 'Follow 17-B', '17-B nachgehen', 'index')],
      { title: ['Leo · second angle', 'Leo · anderer Blickwinkel'] },
    ),
    index: scene(
      'mail',
      index,
      [a('indexPin', 'Pin header beside strip', 'Kopfzeile neben Streifen heften', 'match')],
      { title: ['Training archive · index', 'Schulungsarchiv · Index'] },
    ),
    match: scene(
      'notes',
      join(strip, index, [
        'Which revision belongs with the strip?',
        'Welche Fassung gehört zum Streifen?',
      ]),
      [
        miss('lamp', '17-A / R2', '17-A / R2', 'That is the lamp test.', 'Das ist der Lampentest.'),
        a('matched', '17-B / R8', '17-B / R8', later ? 'verify' : 'tooth'),
        a(
          'skipIndex',
          'Put index aside',
          'Index weglegen',
          later ? (d('lateAudit') ? 'console' : 'witness') : 'tooth',
        ),
      ],
      {
        hints: [
          ['Look at the margin.', 'Sieh an den Rand.'],
          ['Match the suffix to the index.', 'Vergleiche den letzten Buchstaben mit dem Index.'],
          ['17-B identifies R8, the edited copy.', '17-B kennzeichnet R8, die bearbeitete Kopie.'],
        ],
      },
    ),
    tooth: scene(
      'mira',
      [
        'Packing my little tin for the tickets. Remember when you wanted it for your tooth? What happened after it fell out?',
        'Ich pack die kleine Dose für die Fahrkarten ein. Weißt du noch, wie du sie für deinen Zahn wolltest? Was war eigentlich, als der rausfiel?',
      ],
      [
        say(
          'unsure',
          'I might have slept in the chair.',
          'Vielleicht hab ich im Stuhl geschlafen.',
          'seven',
        ),
        say(
          'version',
          'I always say I stayed up for Mum.',
          'Ich erzähl immer, ich sei für Mama wach geblieben.',
          'seven',
        ),
        say(
          'mixed',
          'I’m mixing up two versions.',
          'Ich bring zwei Fassungen durcheinander.',
          'seven',
        ),
      ],
      { advance: 1 },
    ),
    seven: scene(
      'mira',
      join(
        d('unsure')
          ? ['With your feet sticking straight out, I bet.', 'Bestimmt mit ausgestreckten Beinen.']
          : d('version')
            ? ['I know. You sound proud every time.', 'Ich weiß. Du klingst jedes Mal ganz stolz.']
            : ['Keep both till morning.', 'Behalt beide bis morgen.'],
        [
          'Why did a seven-year-old have to be the one who stayed awake?',
          'Wieso musstest ausgerechnet du mit sieben wach bleiben?',
        ],
      ),
      [a('late', 'Read the desk annotation', 'Nachtrag vom Empfang lesen', 'indent')],
    ),
    indent: scene(
      'unknown',
      [
        'I held the shift sheet up against the lamp. The tooth is in pencil. The legs go right through to the next page.',
        'Ich hab den Schichtzettel gegen die Lampe gehalten. Der Zahn ist mit Bleistift gemalt. Die Beinchen drücken sich bis auf die nächste Seite durch.',
      ],
      [
        say(
          'tracePencil',
          'What’s on the page underneath?',
          'Was steht auf der Seite darunter?',
          'traceRow',
        ),
        say(
          'doNotRead',
          'Just the times. Leave the words alone.',
          'Nur die Zeiten. Lass die Worte in Ruhe.',
          'traceRow',
        ),
      ],
    ),
    traceRow: scene(
      'unknown',
      d('tracePencil')
        ? [
            'A box with my job title. The paper’s old. The ink came off on my thumb.',
            'Ein Feld mit meiner Dienstbezeichnung. Das Papier ist alt. Die Tinte färbt auf meinen Daumen ab.',
          ]
        : [
            'Fourteen seconds of tape. Fifteen seconds of entries. That extra second has a little tab of its own.',
            'Vierzehn Sekunden Band. Fünfzehn Sekunden Einträge. Die zusätzliche Sekunde hat einen eigenen Reiter.',
          ],
      [a('peel', 'Inspect the signature field', 'Unterschriftsfeld prüfen', 'lateRow')],
    ),
    lateRow: scene(
      'unknown',
      join(
        [
          'The last sound is at +14. I can peel back the label at +15. That part was written tonight.\n+15 · Operator · guest correction',
          'Der letzte Ton kommt bei +14. Bei +15 kann ich das Etikett abziehen. Das wurde heute Nacht geschrieben.\n+15 · Vermittlung · Gastkorrektur',
        ],
        fragment(d),
        ['Even the empty boxes have a signature.', 'Selbst die leeren Felder sind unterschrieben.'],
      ),
      [say('form', 'Show me who can edit it.', 'Zeig mir, wer das ändern darf.', 'staff')],
      { checkpoint: 'chapter3.end' },
    ),
  }
}
