import type { Pair } from '../localization/text'
import type { Chapter, Choice, Node, Variables } from './model'

const scenes = [
  { id: 'ordinary', title: ['Normality', 'Alltag'] },
  { id: 'desk', title: ['First contact', 'Erster Kontakt'] },
  { id: 'line', title: ['Growing suspicion', 'Verdacht'] },
  { id: 'carbon', title: ['The duplicate', 'Der Durchschlag'] },
  { id: 'midnight', title: ['Midnight', 'Mitternacht'] },
] satisfies Chapter['scenes']

type Tone = 'trust' | 'suspicion' | 'defiance'
type Exchange = [
  id: string,
  tone: Tone,
  reply: Pair,
  answer: Pair,
  extra?: Partial<Pick<Choice, 'silent' | 'when' | 'evidence'>>,
]
function line(
  scene: string,
  id: string,
  body: Pair,
  next: string | undefined,
  extra: Partial<Node> = {},
): Node {
  return {
    id,
    scene,
    conversation: 'unknown',
    speaker: 'unknown',
    body,
    next,
    delay: 1850,
    typing: Math.min(5100, 1400 + body[0].length * 42),
    ...extra,
  }
}
// Each reply has its own delivered answer before returning to a shared beat.
function ask(
  scene: string,
  id: string,
  body: Pair,
  next: string,
  rows: Exchange[],
  extra: Partial<Node> = {},
): Node[] {
  const choices = rows.map(([key, tone, reply, , extra]) => {
    const add: Partial<Variables> = { [tone]: 1 }
    if (tone === 'suspicion') add.information = 1
    if (tone === 'defiance') add.threat = 1
    if (tone === 'trust') add.threat = -1
    return { id: key, body: reply, next: key + '.answer', add, set: [key], ...extra }
  })
  return [
    line(scene, id, body, undefined, { advance: 1, choices, ...extra }),
    ...rows.map(([key, , , answer, extra]) =>
      line(scene, key + '.answer', answer, next, {
        ...(extra?.silent && { delay: 6500 }),
        // Retain the original typing window for restored Chapter 1 saves.
        ...(key === 'stop' && { typing: 3584 }),
      }),
    ),
  ]
}

export const chapter: Chapter = {
  id: 'message',
  title: ['The Message', 'Die Nachricht'],
  scenes,
  entry: 'wake',
  characters: [
    { id: 'alex', name: ['Alex', 'Alex'] },
    { id: 'unknown', name: ['UNKNOWN', 'UNKNOWN'] },
  ],
  conversations: [{ id: 'unknown', participant: 'unknown' }],
  nodes: [
    ...ask(
      'desk',
      'wake',
      [
        'Alex? Did you ask for a wake-up call at midnight?',
        'Alex? Wolltest du um Mitternacht geweckt werden?',
      ],
      'arrival',
      [
        [
          'help',
          'trust',
          ['No, but I’m awake. What’s up?', 'Nein, aber ich bin wach. Was ist los?'],
          [
            'Sorry. I’m covering the night desk at North Shore. I think I took a message down wrong.',
            'Sorry. Ich springe heute Nacht am Empfang am Nordufer ein. Ich glaube, ich hab was falsch aufgeschrieben.',
          ],
        ],
        [
          'identify',
          'suspicion',
          ['Who is this?', 'Wer ist da?'],
          [
            'Night desk, North Shore. This is the staff tablet. It never shows a name.',
            'Nachtdienst am Nordufer. Das hier ist das Tablet vom Empfang. Da steht nie ein Name.',
          ],
        ],
        [
          'refuse',
          'defiance',
          ['Wrong number.', 'Falsche Nummer.'],
          [
            'Possibly. I tapped the contact on a cabin booking. I work nights at North Shore.',
            'Kann sein. Ich hab den Kontakt in der Buchung angetippt. Ich hab Nachtdienst am Nordufer.',
          ],
        ],
        [
          'ignore',
          'defiance',
          ['Leave it unanswered', 'Nicht antworten'],
          [
            'I’ll try once more. It’s the night desk at North Shore. There’s a child on the phone.',
            'Ich versuch’s noch mal. Hier ist der Nachtdienst am Nordufer. Ich hab ein Kind am Telefon.',
          ],
          { silent: true },
        ],
      ],
      { advance: 0, delay: 12500, typing: 2000 },
    ),
    ...ask(
      'desk',
      'arrival',
      [
        'The cabin on the point. I’ve got two guests down for tomorrow, nobody tonight. Did one of you come up early?',
        'Es geht um die Hütte auf der Landzunge. Morgen kommen zwei Gäste, heute keiner. Ist jemand von euch schon vorgefahren?',
      ],
      'extension',
      [
        [
          'train',
          'trust',
          ['No. Mira and I take the 8:32.', 'Nein. Mira und ich nehmen den Zug um 8:32.'],
          [
            'Good. Then I can rule out a mix-up with the keys. I was about to wake the caretaker.',
            'Gut. Dann hat wohl niemand die Schlüssel vertauscht. Ich wollte schon den Hausmeister wecken.',
          ],
        ],
        [
          'proof',
          'suspicion',
          ['What makes you think someone’s there?', 'Warum glaubst du, dass da jemand ist?'],
          [
            'The cabin light came on at my desk. Little square of yellow plastic. It’s still lit.',
            'Hier am Empfang leuchtet das Lämpchen für die Hütte. So ein gelbes Plastikquadrat. Immer noch.',
          ],
        ],
        [
          'alone',
          'defiance',
          ['I’m alone in the cabin. Everything’s fine.', 'Ich bin allein in der Hütte. Alles in Ordnung.'],
          [
            'Then would you mind hanging up the kitchen phone? I need that line back.',
            'Dann leg bitte das Küchentelefon auf. Ich brauche die Leitung.',
          ],
        ],
      ],
    ),
    line(
      'line',
      'extension',
      [
        'Someone rang from the kitchen at 11:40. Asked me to wake Mum at twelve.',
        'Um 23:40 hat jemand aus der Küche angerufen. Ich soll um zwölf Mama wecken.',
      ],
      'sound',
    ),
    ...ask(
      'line',
      'sound',
      [
        'A kid. Maybe seven. Said the name was Alex, then put the receiver down on the table. Any idea who that might be?',
        'Ein Kind. Vielleicht sieben. Hat sich mit Alex gemeldet und den Hörer auf den Tisch gelegt. Hast du eine Idee, wer das sein könnte?',
      ],
      'mug',
      [
        [
          'summer',
          'trust',
          ['I used to go there with my mum.', 'Früher war ich mit meiner Mutter da.'],
          [
            'Did she work here? The kid knows how to get an outside line. Even I had to ask.',
            'Hat sie hier gearbeitet? Das Kind weiß, wie man nach draußen telefoniert. Selbst ich musste nachfragen.',
          ],
        ],
        [
          'trace',
          'suspicion',
          ['Could be someone calling from outside.', 'Kann doch jemand von außerhalb sein.'],
          [
            'Those calls ring twice, then pause. This was one long ring.',
            'Dann klingelt es zweimal kurz, dann kommt eine Pause. Das hier war ein langer Ton.',
          ],
        ],
        [
          'send',
          'defiance',
          ['Get someone over there. Now.', 'Schick jemanden hin. Sofort.'],
          [
            'I’ve sent the caretaker down the path. It takes a few minutes on foot.',
            'Der Hausmeister ist schon los. Zu Fuß dauert es ein paar Minuten.',
          ],
        ],
        [
          'test',
          'suspicion',
          ['Ask what I’m wearing, then.', 'Frag doch, was ich anhabe.'],
          ['“A blue swimming costume.” In October?', '„Einen blauen Badeanzug.“ Im Oktober?'],
          { when: { flag: 'alone' } },
        ],
      ],
    ),
    line(
      'line',
      'mug',
      [
        'I can hear a spoon going round in a cup. Every few turns it catches on something.',
        'Ich höre, wie jemand in einer Tasse rührt. Alle paar Umdrehungen bleibt der Löffel hängen.',
      ],
      'secret',
    ),
    ...ask(
      'line',
      'secret',
      [
        '“Tell big Alex I found the tooth.” Does that mean anything to you?',
        '„Sag dem großen Alex, ich hab den Zahn gefunden.“ Kannst du damit was anfangen?',
      ],
      'remember',
      [
        [
          'lost',
          'trust',
          [
            'I lost my first tooth in a cup of milk.',
            'Mein erster Milchzahn ist mir in die Milch gefallen.',
          ],
          [
            'That explains the spoon. I thought I was listening to someone making tea.',
            'Deshalb der Löffel. Ich dachte, da macht sich jemand Tee.',
          ],
        ],
        [
          'where',
          'suspicion',
          ['Where exactly did they find it?', 'Wo genau lag der Zahn?'],
          [
            'At the bottom of the yellow cup. The one with the rabbit inside.',
            'Unten in der gelben Tasse. In der mit dem Hasen innen drin.',
          ],
        ],
        [
          'lie',
          'defiance',
          ['We never stayed in that cabin.', 'Wir waren nie in der Hütte.'],
          [
            'The kid says you slept there every summer.',
            'Das Kind sagt, du hättest jeden Sommer da geschlafen.',
          ],
        ],
      ],
    ),
    ...ask(
      'line',
      'remember',
      [
        '“I drank it all so she wouldn’t have to get up and fetch the sieve.” Alex, are you still there?',
        '„Ich hab alles ausgetrunken, damit sie nicht aufstehen und das Sieb holen muss.“ Alex, bist du noch da?',
      ],
      'callback',
      [
        [
          'mother',
          'trust',
          [
            'Mum used to sleep in the kitchen chair after her night shifts.',
            'Nach der Nachtschicht hat Mama im Küchenstuhl geschlafen.',
          ],
          [
            'I know that chair. If you lean back it knocks against the radiator.',
            'Den Stuhl kenne ich. Wenn man sich zurücklehnt, stößt er an die Heizung.',
          ],
        ],
        [
          'private',
          'suspicion',
          [
            'Only Mum knew about the sieve. Who told you?',
            'Von dem Sieb wusste nur Mama. Wer hat dir das erzählt?',
          ],
          [
            'Nobody. I’m writing it down as I hear it. I’m afraid I’ll get a word wrong.',
            'Niemand. Ich schreibe mit, während ich zuhöre. Ich hab Angst, dass ich ein Wort falsch verstehe.',
          ],
        ],
        [
          'stop',
          'defiance',
          ['Stop quoting that kid.', 'Hör auf, das Kind zu zitieren.'],
          [
            'All right. I’ll leave those details off the guest copy.',
            'Okay. Die Einzelheiten lass ich aus der Gästekopie raus.',
          ],
        ],
      ],
    ),
    line(
      'line',
      'callback',
      [
        'I checked the arrivals book again. There’s no signature next to your name.',
        'Ich hab noch mal ins Gästebuch geschaut. Neben deinem Namen fehlt die Unterschrift.',
      ],
      'slip',
      {
        branches: [
          { when: { flag: 'train' }, next: 'mira' },
          { when: { flag: 'alone' }, next: 'empty' },
        ],
      },
    ),
    line(
      'line',
      'mira',
      [
        'You said Mira, right? She’s the only one on tomorrow’s booking now. Your name’s on tonight’s page.',
        'Mira, hast du gesagt? Für morgen steht jetzt nur noch sie drin. Dein Name steht auf der Seite von heute.',
      ],
      'slip',
    ),
    line(
      'line',
      'empty',
      [
        'You said you were alone in there. The caretaker’s at the window. He can see straight through to the empty kitchen.',
        'Du bist also allein da drin? Der Hausmeister steht am Fenster. Er sieht direkt in die leere Küche.',
      ],
      'slip',
    ),
    line(
      'carbon',
      'slip',
      [
        'I filed the call. The desk sends a copy to the guest automatically. It should be in your mail.',
        'Ich hab den Anruf eingetragen. Eine Kopie geht automatisch an den Gast. Schau mal in deine Mails.',
      ],
      'record',
      { application: { type: 'mail', id: 'slip' }, advance: 1 },
    ),
    ...ask(
      'carbon',
      'record',
      [
        'Two dates on my copy. Tonight, and a Sunday twenty years back. It’s filed under your name. Did you actually make either call?',
        'Auf meiner Kopie stehen zwei Daten: heute und ein Sonntag vor zwanzig Jahren. Beide laufen unter deinem Namen. Hast du einen der Anrufe gemacht?',
      ],
      'paper',
      [
        [
          'read',
          'trust',
          ['Read me the note at the bottom.', 'Lies mir die Notiz ganz unten vor.'],
          [
            '“Let the little one hang up first.” That line’s in my handwriting.',
            '„Erst das Kind auflegen lassen.“ Das ist meine Handschrift.',
          ],
        ],
        [
          'compare',
          'suspicion',
          [
            'Old booking. Same name. Check the reference.',
            'Alte Buchung, gleicher Name. Vergleich die Nummern.',
          ],
          [
            'Both marked ECHO / 17. I’ve never had that prefix on a guest copy.',
            'Auf beiden steht ECHO / 17. So einen Zusatz hab ich auf einer Gästekopie noch nie gesehen.',
          ],
        ],
        [
          'cancel',
          'defiance',
          ['Cancel it. I don’t want a call.', 'Stornier das. Ich will keinen Anruf.'],
          [
            'I tried. I can only cancel calls that haven’t happened.',
            'Hab ich versucht. Ich kann nur Weckrufe stornieren, die noch ausstehen.',
          ],
        ],
        [
          'minute',
          'suspicion',
          [
            'The kitchen called a minute before the key went out. Who let them in?',
            'Der Anruf kam eine Minute vor der Schlüsselausgabe. Wer hat sie reingelassen?',
          ],
          [
            'I checked the box. The paper seal is still across the lid. How did you get the key out?',
            'Ich hab am Kasten nachgesehen. Das Papiersiegel klebt noch über dem Deckel. Wie hast du den Schlüssel rausgeholt?',
          ],
          { evidence: 'key' },
        ],
        [
          'window',
          'defiance',
          [
            'The kitchen was lit last night too. Stop pretending this started today.',
            'Gestern Nacht brannte auch Licht in der Küche. Tu nicht so, als hätte das heute angefangen.',
          ],
          [
            'You saw it too? I took the bulb out this morning. It’s here in my drawer.',
            'Du hast es auch gesehen? Ich hab die Birne heute Morgen rausgedreht. Sie liegt hier in meiner Schublade.',
          ],
          { evidence: 'photo' },
        ],
        [
          'spare',
          'trust',
          [
            'Two keys were cut. Can you keep the spare with you?',
            'Zwei Schlüssel wurden gefertigt. Kannst du den Ersatzschlüssel bei dir behalten?',
          ],
          [
            'I’m holding it. It’s warm. There’s a little crescent where a nail pressed into my palm.',
            'Ich halte ihn fest. Er ist warm. In meiner Handfläche ist ein kleiner Halbmond von einem Fingernagel.',
          ],
          { evidence: 'imprint' },
        ],
        [
          'withhold',
          'defiance',
          [
            'I’ve got the register. I’m keeping the name to myself.',
            'Ich hab das Schlüsselbuch. Den Namen behalte ich für mich.',
          ],
          [
            'Good. The child keeps asking me to read that line aloud.',
            'Gut. Das Kind bittet mich immer wieder, die Zeile vorzulesen.',
          ],
          { evidence: 'key' },
        ],
      ],
      { delay: 3800 },
    ),
    line(
      'carbon',
      'paper',
      [
        'I’ve got my thumb on the paper. I can feel the dents where the pen went through.',
        'Ich fahre gerade mit dem Daumen übers Papier. Ich spüre, wo der Stift durchgedrückt hat.',
      ],
      'pencil',
      {
        branches: [
          { when: { flag: 'lost' }, next: 'drawing' },
          { when: { flag: 'lie' }, next: 'signature' },
        ],
      },
    ),
    line(
      'carbon',
      'drawing',
      [
        'There’s a little drawing beside the date. A tooth with roots like a pair of legs.',
        'Neben dem Datum ist eine kleine Zeichnung. Ein Zahn mit zwei Beinchen als Wurzeln.',
      ],
      'pencil',
    ),
    line(
      'carbon',
      'signature',
      [
        'You said you’d never stayed here. Someone’s put your name on the back in very shaky block letters.',
        'Du warst doch nie hier. Auf der Rückseite steht dein Name in ziemlich krakeligen Druckbuchstaben.',
      ],
      'pencil',
    ),
    ...ask(
      'carbon',
      'pencil',
      [
        'The spoon’s stopped. I think the kid’s waiting for me to say something.',
        'Der Löffel ist still. Ich glaube, das Kind wartet darauf, dass ich was sage.',
      ],
      'listen',
      [
        [
          'comfort',
          'trust',
          ['Tell them it’s okay to wake her.', 'Sag, dass es in Ordnung ist, sie zu wecken.'],
          [
            'I did. There’s a lot of sniffling now. I’ve turned the volume down a bit.',
            'Hab ich. Jetzt höre ich ein heftiges Schniefen. Ich hab ein bisschen leiser gedreht.',
          ],
        ],
        [
          'date',
          'suspicion',
          [
            'Ask what day it is. Don’t suggest a date.',
            'Frag, welcher Tag heute ist. Sag kein Datum dazu.',
          ],
          [
            'Sunday. Last day of the holidays, apparently. It’s Friday here.',
            'Die Stimme sagt, es ist Sonntag. Der letzte Ferientag. Hier ist noch Freitag.',
          ],
        ],
        [
          'mute',
          'defiance',
          ['Put yourself on mute.', 'Schalt dein Mikro aus.'],
          [
            'Done. There’s a red bar across the mouthpiece now.',
            'Erledigt. Jetzt leuchtet ein roter Balken an der Sprechmuschel.',
          ],
        ],
      ],
    ),
    line(
      'carbon',
      'listen',
      [
        'Can I tell you something off the record? I’ve had this call before.',
        'Das bleibt unter uns, ja? Den Anruf hatte ich schon mal.',
      ],
      'woman',
      {
        branches: [
          { when: { variable: 'suspicion', atLeast: 3 }, next: 'numbers' },
          { when: { variable: 'trust', atLeast: 3 }, next: 'name' },
        ],
      },
    ),
    line(
      'carbon',
      'numbers',
      [
        'Since you like things you can check, here are the last three calls. 23:40, 23:40, 23:40. All on one line.',
        'Du willst es ja genau wissen. Die letzten drei Anrufe kamen um 23:40, 23:40 und 23:40. Alle auf derselben Leitung.',
      ],
      'woman',
    ),
    line(
      'carbon',
      'name',
      [
        'My name’s Liv. I know I should’ve said that sooner. Last time I gave my name, the kid started using it.',
        'Ich heiße Liv. Hätte ich gleich sagen sollen. Als ich das letzte Mal meinen Namen gesagt habe, hat das Kind ihn übernommen.',
      ],
      'woman',
      { set: ['nameGiven'] },
    ),
    ...ask(
      'carbon',
      'woman',
      [
        'The first time I rang at twelve, a woman thanked me for staying on with her little one. Then I was back here taking the request.',
        'Als ich das erste Mal um zwölf anrief, bedankte sich eine Frau, dass ich bei ihrem Kind geblieben bin. Dann saß ich wieder hier und hab den Weckruf aufgenommen.',
      ],
      'bridge',
      [
        [
          'believe',
          'trust',
          [
            'I believe you. How long have you been there?',
            'Ich glaube dir. Wie lange sitzt du da schon?',
          ],
          [
            'Long enough to finish the crossword twice. I remember the answers this time.',
            'Ich bin zum zweiten Mal mit dem Kreuzworträtsel durch. Diesmal wusste ich die Lösungen noch.',
          ],
        ],
        [
          'repeat',
          'suspicion',
          ['What did I say the first time?', 'Was hab ich beim ersten Mal gesagt?'],
          [
            'You asked me to keep the child talking until you got here. I waited by the door.',
            'Ich sollte das Kind hinhalten, bis du da bist. Ich hab an der Tür gewartet.',
          ],
        ],
        [
          'quit',
          'defiance',
          ['Leave the desk. Walk out.', 'Steh auf und geh einfach raus.'],
          [
            'I got as far as the car park last time. I could still hear the spoon through the glass.',
            'Letztes Mal hab ich es bis zum Parkplatz geschafft. Ich hab den Löffel durch die Scheibe gehört.',
          ],
        ],
        [
          'liv',
          'trust',
          ['Liv, did the kid call you by name?', 'Liv, hat das Kind dich beim Namen genannt?'],
          [
            'No. When I asked who was speaking, the answer was Liv.',
            'Nein. Ich hab gefragt, wer dran ist. Die Antwort war Liv.',
          ],
          { when: { flag: 'nameGiven' } },
        ],
      ],
    ),
    line(
      'carbon',
      'bridge',
      [
        'The kitchen line is open again. There’s a second voice on it.',
        'Die Küchenleitung ist wieder offen. Ich höre eine zweite Stimme.',
      ],
      'choiceOfWords',
      {
        branches: [
          { when: { flag: 'mute' }, next: 'muted' },
          { when: { flag: 'comfort' }, next: 'awake' },
        ],
      },
    ),
    line(
      'carbon',
      'muted',
      [
        'My mic’s still off. Someone on the kitchen end is repeating everything I type.',
        'Mein Mikro ist immer noch aus. Jemand in der Küche spricht alles nach, was ich tippe.',
      ],
      'choiceOfWords',
    ),
    line(
      'carbon',
      'awake',
      [
        'I told the kid it was okay to wake her, like you said. Now someone’s whispering the same thing back.',
        'Ich hab dem Kind gesagt, es darf sie wecken. Wie du wolltest. Jetzt flüstert mir jemand genau das ins Ohr.',
      ],
      'choiceOfWords',
    ),
    ...ask(
      'carbon',
      'choiceOfWords',
      [
        'Can you write something she couldn’t possibly guess?',
        'Schreib mal was, worauf sie unmöglich kommen kann.',
      ],
      'heard',
      [
        [
          'cocoa',
          'trust',
          ['There’s salt in the cocoa.', 'Im Kakao ist Salz.'],
          [
            'She said “salt” just as your message came in. The kid laughed.',
            'Sie hat „Salz“ gesagt, als deine Nachricht ankam. Das Kind hat gelacht.',
          ],
        ],
        [
          'reverse',
          'suspicion',
          ['Read this backwards.', 'Lies das rückwärts.'],
          [
            'She said “backwards this read”. Then she asked if that was good enough.',
            '„Rückwärts das lies“, hat sie gesagt. Dann hat sie gefragt, ob das so reicht.',
          ],
        ],
        [
          'silence',
          'defiance',
          ['Say nothing', 'Schweigen'],
          [
            'She’s waiting too. I can hear her breathing in every time I start to type.',
            'Sie wartet auch. Jedes Mal, wenn ich anfange zu tippen, holt sie Luft.',
          ],
          { silent: true },
        ],
      ],
    ),
    line(
      'midnight',
      'heard',
      [
        'I know whose voice it is now. I hear it every time I play back the answering machine greeting.',
        'Jetzt erkenne ich die Stimme. Ich höre sie jedes Mal, wenn ich die Ansage auf dem Anrufbeantworter abspiele.',
      ],
      'voice',
    ),
    line('midnight', 'voice', ['It’s mine.', 'Das bin ich.'], 'switch'),
    ...ask(
      'midnight',
      'switch',
      [
        'It’s nearly twelve. What do I do with the line?',
        'Es ist gleich zwölf. Was mache ich mit der Leitung?',
      ],
      'ring',
      [
        [
          'stay',
          'trust',
          ['Stay with the kid. I’ll stay with you.', 'Bleib bei dem Kind. Ich bleib bei dir.'],
          [
            'All right. I’ve put the receiver against my other ear. I want to be able to hear the door.',
            'Gut. Ich halte den Hörer jetzt ans andere Ohr. Ich will hören, wenn jemand reinkommt.',
          ],
        ],
        [
          'connect',
          'suspicion',
          [
            'Join the two calls. See who answers.',
            'Schalte die Gespräche zusammen. Mal sehen, wer sich meldet.',
          ],
          [
            'Both lights are on. I can hear the room twice, just a breath apart.',
            'Beide Lämpchen leuchten. Ich höre den Raum doppelt, um einen Atemzug versetzt.',
          ],
        ],
        [
          'cut',
          'defiance',
          ['Pull the plug.', 'Zieh den Stecker.'],
          [
            'It’s out. I’ve got the end of the cord in my hand.',
            'Der Stecker ist raus. Ich hab ihn noch in der Hand.',
          ],
        ],
      ],
    ),
    line(
      'midnight',
      'ring',
      [
        'The other phone on my desk is ringing.',
        'Das andere Telefon auf meinem Schreibtisch klingelt.',
      ],
      'last',
      { advance: 1, delay: 3200, branches: [{ when: { flag: 'cut' }, next: 'unplugged' }] },
    ),
    line(
      'midnight',
      'unplugged',
      [
        'The bell’s still going. I can feel it through the cord.',
        'Es klingelt immer weiter. Ich spüre es durch das Kabel.',
      ],
      'last',
    ),
    ...ask(
      'midnight',
      'last',
      [
        'The child wants to know if you’re coming back for the tooth.',
        'Das Kind will wissen, ob du den Zahn noch abholen kommst.',
      ],
      'chair',
      [
        [
          'return',
          'trust',
          ['Tell them I’m on my way.', 'Sag, ich bin unterwegs.'],
          [
            'Two sets of feet just ran to the door. One of them came back.',
            'Zwei Paar Füße sind zur Tür gelaufen. Ein Paar ist zurückgekommen.',
          ],
        ],
        [
          'ask',
          'suspicion',
          ['Ask who else is in the room.', 'Frag, wer noch im Zimmer ist.'],
          [
            'The kid’s counting. Got to three, then started over.',
            'Das Kind zählt. Bei drei hat es noch mal von vorne angefangen.',
          ],
        ],
        [
          'leave',
          'defiance',
          [
            'They can keep it. I’m not coming back.',
            'Den Zahn können sie behalten. Ich komme nicht zurück.',
          ],
          [
            'I heard something small drop into a cup.',
            'Da ist gerade etwas Kleines in eine Tasse gefallen.',
          ],
        ],
      ],
    ),
    line(
      'midnight',
      'chair',
      ['A chair just knocked against the radiator.', 'Ein Stuhl ist gegen die Heizung gestoßen.'],
      'receiver',
      { advance: 1, delay: 3000 },
    ),
    line(
      'midnight',
      'receiver',
      [
        'A woman’s picked up in the kitchen. She sounds half asleep.',
        'Eine Frau hat in der Küche den Hörer genommen. Sie klingt ganz verschlafen.',
      ],
      'different',
    ),
    line(
      'midnight',
      'different',
      [
        'She thanked me for staying with her little one. But this part is new.',
        'Sie hat sich bedankt, dass ich bei ihrem Kind geblieben bin. Aber das hier ist neu.',
      ],
      'grown',
      { delay: 2800 },
    ),
    line(
      'midnight',
      'grown',
      [
        '“Could you put me through to the one who grew up?”',
        '„Können Sie mich mit Alex verbinden? Mit Alex, wenn Alex groß ist.“',
      ],
      undefined,
      { delay: 3300, complete: { checkpoint: 'message.end' } },
    ),
  ],
}
