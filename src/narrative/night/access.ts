import { a, say, miss, scene, join, fragment, type Context, type Script, type Pair } from './model'
export function access({ old: o, did: d, tough }: Context): Script {
  const device: Pair = o('cut')
    ? [
        'The cord’s still out. The other phone is printing a transcript.',
        'Der Stecker ist noch draußen. Das andere Telefon druckt ein Protokoll.',
      ]
    : o('connect')
      ? [
          'One breath, twice. First marked Guest, then Operator.',
          'Ein Atemzug, zweimal. Einmal Gast, einmal Vermittlung.',
        ]
      : [
          'I can still hear the door. The latch sticks halfway.',
          'Ich höre immer noch die Tür. Die Klinke klemmt auf halber Höhe.',
        ]
  return {
    handoff: scene(
      'unknown',
      device,
      [
        say('exact', 'What were her exact words?', 'Was hat sie genau gesagt?', 'lower'),
        say('shield', 'Keep the child off this line.', 'Lass das Kind aus der Leitung.', 'lower'),
        say(
          'decline',
          'No transfer. Write it up.',
          'Nichts durchstellen. Schreib es auf.',
          'lower',
        ),
      ],
      { beats: [['Do you want me to put that through?', 'Soll ich das durchstellen?']] },
    ),
    lower: scene(
      'unknown',
      d('decline')
        ? [
            'Incident note · transfer refused. Woman requests receiver at floor level. Chair audible.',
            'Aktennotiz · Durchstellen abgelehnt. Frau bittet um Hörer in Bodennähe. Stuhl zu hören.',
          ]
        : d('shield')
          ? [
              'I’ve left the little one off the line. The woman wants the phone down by the chair.',
              'Das Kind lasse ich aus der Leitung. Die Frau will, dass ich den Hörer neben den Stuhl halte.',
            ]
          : [
              '“Could you hold the phone a little lower?” I nearly wrote “louder”.',
              '„Hältst du den Hörer etwas tiefer?“ Fast hätte ich „lauter“ geschrieben.',
            ],
      [
        say('chairWhy', 'So I can hear the chair?', 'Damit ich den Stuhl höre?', 'fear'),
        say(
          'detail',
          'Something you couldn’t have told her.',
          'Etwas, das sie nicht von dir wissen kann.',
          'fear',
        ),
        say(
          'messageMum',
          'Can you tell her I’m awake?',
          'Kannst du ihr sagen, dass ich wach bin?',
          'fear',
        ),
      ],
    ),
    fear: scene(
      'unknown',
      join(
        d('detail')
          ? [
              'A little brass screw under the seat. I can check the chair tomorrow. I can’t check her.',
              'Eine kleine Messingschraube unterm Sitz. Den Stuhl kann ich morgen prüfen. Sie nicht.',
            ]
          : d('messageMum')
            ? [
                'I’ll keep that here until you say what can leave the desk.',
                'Das bleibt bei mir, bis du sagst, was ich weitergeben darf.',
              ]
            : [
                'So you can hear her get up. That’s what the note says.',
                'Damit du hörst, wie sie aufsteht. So steht es hier.',
              ],
        [
          tough
            ? 'Check my work. One wrong word and it goes in under my name.'
            : 'I’m scared of getting even one word wrong.',
          tough
            ? 'Prüf das nach. Ein falsches Wort und mein Name steht drunter.'
            : 'Ich hab Angst, auch nur ein Wort falsch zu verstehen.',
        ],
      ),
      [say('request', 'Show me the form.', 'Zeig mir das Formular.', 'carbon')],
      { advance: 1 },
    ),
    carbon: scene(
      'unknown',
      join(
        d('decline')
          ? [
              'No sound is coming through. I’ve put the incident sheet on top.',
              'Es kommt kein Ton durch. Die Aktennotiz liegt obenauf.',
            ]
          : d('shield')
            ? [
                'I’ve covered the child’s part with my hand. I can feel the type through the paper.',
                'Ich decke den Teil vom Kind mit der Hand ab. Ich spüre die Schrift durchs Papier.',
              ]
            : [
                'There’s room for one more sentence. I keep thinking it might be hers.',
                'Ein Satz passt noch hin. Ich denke die ganze Zeit, vielleicht ist es ihrer.',
              ],
        [
          'There’s a copy for you. Before you write anything, check where the reply goes. I can’t promise it’ll stay between us.',
          'Eine Kopie ist für dich. Schau nach, wohin die Antwort geht, bevor du was schreibst. Ich kann dir nicht versprechen, dass sie unter uns bleibt.',
        ],
      ),
      [
        say(
          'lineForMe',
          'I want one more sentence from her.',
          'Ich will noch einen Satz von ihr.',
          'address',
        ),
        say(
          'routeOnly',
          'I want to know who gets mine.',
          'Ich will wissen, wer meinen bekommt.',
          'address',
        ),
      ],
    ),
    address: scene(
      'unknown',
      d('lineForMe')
        ? [
            'So do I. I want to know whether she thanked me, or somebody who sat here before me.',
            'Ich auch. Ich will wissen, ob sie mir gedankt hat oder jemandem, der vor mir hier saß.',
          ]
        : [
            'Good. I nearly sent my address to a room number once. It came back on the breakfast order.',
            'Gut. Ich hab mal fast meine Adresse an eine Zimmernummer geschickt. Sie stand dann auf der Frühstücksbestellung.',
          ],
      [a('readCover', 'Read the routing cover', 'Deckblatt lesen', 'route')],
    ),
    route: scene(
      'mail',
      [
        'POINT CABIN · correction request\nCopy to: Alex\nOrigin: Kitchen\nReturn address: use the code on the wake-up receipt\nRequested: one guest sentence',
        'HÜTTE AUF DER LANDZUNGE · Korrekturanfrage\nKopie an: Alex\nHerkunft: Küche\nAntwortadresse: Rücklaufcode auf dem Weckrufbeleg\nAngefordert: ein Satz des Gastes',
      ],
      [
        miss(
          'cabin',
          'Point Cabin',
          'Hütte',
          'Would the origin field still say Kitchen if the receipt were forwarded?',
          'Würde bei einer Weiterleitung im Herkunftsfeld weiterhin Küche stehen?',
        ),
        a('desk17', 'Night desk', 'Nachtdienst', 'consent'),
        miss(
          'alex',
          'Alex',
          'Alex',
          'Check whether the copy and return fields do the same job.',
          'Prüf, ob Kopie und Rücklauf dasselbe Feld sind.',
        ),
      ],
      {
        title: ['Booking correction', 'Buchung berichtigen'],
        hints: [
          ['Open the wake-up receipt and the routing cover.', 'Öffne Weckrufbeleg und Deckblatt.'],
          ['Use the receipt’s return code, then look it up on the cover.', 'Such den Rücklaufcode des Belegs auf dem Deckblatt.'],
          [
            'D / 17 routes replies to the night desk.',
            'D / 17 leitet Antworten an den Nachtdienst.',
          ],
        ],
      },
    ),
    consent: scene(
      'mail',
      [
        'D / 17 · Only the selected field will be copied. Declining creates a blank audit receipt.',
        'D / 17 · Nur das gewählte Feld wird kopiert. Bei Ablehnung bleibt der Prüfbeleg leer.',
      ],
      [
        a('words', 'Sentence · Keep the light on.', 'Satz · Lass das Licht an.', 'ticket'),
        a('number', 'Reference only · 62/17', 'Nur Nummer · 62/17', 'ticket'),
        a('nothing', 'Decline · send nothing', 'Ablehnen · nichts senden', 'ticket'),
      ],
      { title: ['Guest permission', 'Freigabe durch den Gast'] },
    ),
    ticket: scene(
      'mira',
      o('train')
        ? [
            'My saved ticket only shows me now. Please tell me you haven’t changed trains.',
            'Auf meiner gespeicherten Fahrkarte steh nur noch ich. Sag bitte, du hast nicht umgebucht.',
          ]
        : [
            'Why request the ticket again? I was two minutes from sleep.',
            'Wieso forderst du die Fahrkarte noch mal an? Ich war fast eingeschlafen.',
          ],
      [
        say('keep', 'Keep the original for me.', 'Heb das Original für mich auf.', 'copy'),
        say('quiet', 'Sorry. I’ll sort it.', 'Sorry. Ich regel das.', 'copy'),
        say('contact', 'Check the emergency contact?', 'Prüfst du den Notfallkontakt?', 'copy'),
      ],
      { advance: 1 },
    ),
    copy: scene(
      'mira',
      d('quiet')
        ? ['Fine. Set your own alarm this time.', 'Na gut. Stell dir diesmal selbst den Wecker.']
        : d('keep')
          ? [
              'Printed it on Tuesday. It’s in my shoe so I can’t forget it.',
              'Hab sie Dienstag ausgedruckt. Steckt im Schuh, damit ich sie nicht vergesse.',
            ]
          : [
              'Still me. Please have your emergency after breakfast.',
              'Immer noch ich. Bitte erst nach dem Frühstück einen Notfall haben.',
            ],
      [a('check', 'Check receipt', 'Beleg prüfen', 'receipt')],
    ),
    receipt: scene(
      'mail',
      join(
        [
          'OLDER CORRECTION · Operator · Wait by the door.\nCURRENT · Operator',
          'ÄLTERE KORREKTUR · Vermittlung · An der Tür warten.\nAKTUELL · Vermittlung',
        ],
        fragment(d),
      ),
      [a('challenge', 'Ask who filed both', 'Nach beiden Einträgen fragen', 'denial')],
      {
        title: d('nothing')
          ? ['Audit receipt', 'Prüfbeleg']
          : ['Correction receipt', 'Korrekturbeleg'],
        advance: 1,
      },
    ),
    denial: scene(
      'unknown',
      [
        'I don’t remember sending either. I keep my corrections on paper. Want to see?',
        'Ich weiß nichts davon. Meine Korrekturen schreibe ich auf Papier. Willst du sie sehen?',
      ],
      [say('paperwork', 'Show me.', 'Zeig her.', 'key')],
      { checkpoint: 'chapter2.end', hesitation: 1150 },
    ),
  }
}
