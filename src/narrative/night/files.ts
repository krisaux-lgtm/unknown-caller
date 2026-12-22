import { a, say, miss, scene, join, fragment, type Context, type Script, type Pair } from './model'
import { scan, card, strip, index } from './records'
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
        a('pin', 'Compare the two clocks', 'Zeitachsen vergleichen', 'align'),
      ],
      { title: ['03 / Independent maintenance', '03 / Unabhängige Wartung'], advance: 1 },
    ),
    align: scene(
      'notes',
      [
        'The tape counter and the exchange clock start at different points. Select the same event on both records to link the clocks.',
        'Bandzähler und Vermittlungsuhr beginnen zu verschiedenen Zeiten. Markiere dasselbe Ereignis in beiden Belegen, um die Zeitachsen zu verbinden.',
      ],
      [a('knock', 'Link selected events', 'Markierte Ereignisse verbinden', 'release')],
      {
        hints: [
          ['Open the timing transcript and the maintenance strip.', 'Öffne Zeitprotokoll und Wartungsstreifen.'],
          ['Look for the same physical sound. A circuit symbol is a separate observation.', 'Such in beiden Belegen nach demselben Geräusch. Die Leitungssymbole sind eine eigene Beobachtung.'],
          ['The chair at tape 00 matches the scrape and knock at +04.', 'Der Stuhl bei Bandzeit 00 passt zum Scharren und Stoß bei +04.'],
        ],
      },
    ),
    release: scene(
      'notes',
      [
        'Linked clocks · the tape starts four seconds after pickup. Which line released first?',
        'Zeitachsen verbunden · Das Band beginnt vier Sekunden nach dem Abheben. Welche Leitung wurde zuerst frei?',
      ],
      [
        miss('kid', 'Desk', 'Empfang', 'Check the symbols at the click and the breath.', 'Prüf die Symbole zum Klick und zum Atem.'),
        miss('neither', 'Both together', 'Beide zugleich', 'Look for a separate event for each circuit.', 'Such nach einem eigenen Ereignis pro Leitung.'),
        a('pair', 'Kitchen', 'Küche', 'doubt'),
      ],
      {
        advance: 1,
        hints: [
          ['Open the switching legend.', 'Öffne die Legende der Vermittlungsstelle.'],
          ['Use the linked clocks to place the tape’s click on the strip. Look up both symbols.', 'Ordne den Klick mithilfe der verbundenen Zeitachsen auf dem Streifen ein. Schlag beide Symbole nach.'],
          ['Tape 05 is strip +09. K ↓ means the kitchen hung up. D HOLD at +11 means the desk still held the call.', 'Bandzeit 05 entspricht +09. K ↓ bedeutet: Die Küche hat aufgelegt. D HOLD bei +11 zeigt, dass der Empfang die Leitung noch hielt.'],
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
      [
        'Which revision belongs with the strip?',
        'Welche Fassung gehört zum Streifen?',
      ],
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
            'The strip stops at +14. The service form has one more entry, under a tab I’ve never seen.',
            'Der Streifen endet bei +14. Auf dem Dienstformular steht noch eine Zeile unter einem Reiter, den ich nicht kenne.',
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
