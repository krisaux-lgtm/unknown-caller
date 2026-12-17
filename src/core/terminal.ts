import { locked } from '../investigation/engine'
import { documentFor, clue, type Clue } from '../investigation/catalog'
import { storyDate } from '../localization/text'
import { children, files, isFolder, resolve, type Folder, type Disk } from './files'
import { formatTime, type Translate } from '../localization/text'

const commands = [
  'help',
  'inspect',
  'clear',
  'ls',
  'cd',
  'pwd',
  'cat',
  'whoami',
  'date',
  'status',
  'exit',
]
type Result = { collect?: Clue; output?: string; cwd?: Folder; action?: 'exit' | 'clear' }

export function execute(
  input: string,
  cwd: Folder,
  state: Disk & { minute: number },
  t: Translate,
): Result {
  const match = input.trim().match(/^(\S+)(?:\s+(.+))?$/)
  if (!match) return {}
  const cmd = match[1].toLowerCase()
  let arg = match[2] || ''
  if (!commands.includes(cmd))
    return { output: t('Unknown command. Try help.', 'Unbekannter Befehl. Versuche help.') }
  if (arg && !['ls', 'cd', 'cat', 'inspect'].includes(cmd))
    return { output: t('Unexpected argument', 'Unerwartetes Argument') + ': ' + arg }
  if (/^["']/.test(arg)) {
    if (arg.length < 2 || arg.at(-1) !== arg[0])
      return { output: t('Unclosed quote', 'Offenes Anführungszeichen') }
    arg = arg.slice(1, -1)
  }
  switch (cmd) {
    case 'clear':
    case 'exit':
      return { action: cmd }
    case 'help':
      return {
        output:
          commands.join('  ') +
          '\n' +
          t(
            'ls [path]   cd [folder]   cat "file name"   ↑ ↓ history\ninspect /Documents/Keycard.txt   save metadata to Notes',
            'ls [Pfad]   cd [Ordner]   cat "Dateiname"   ↑ ↓ Verlauf\ninspect /Documents/Keycard.txt   Metadaten in Notizen sichern',
          ),
      }
    case 'date':
      return {
        output:
          t(storyDate('en', state.story?.day ?? 0), storyDate('de', state.story?.day ?? 0)) +
          ' · ' +
          formatTime(state.minute),
      }
    case 'status':
      return {
        output: t(
          'Session active · Local virtual disk online',
          'Sitzung aktiv · Virtuelles Laufwerk online',
        ),
      }
    case 'whoami':
      return { output: 'alex' }
    case 'pwd':
      return { output: cwd }
  }
  if (cmd === 'cat' && !arg)
    return { output: t('Usage: cat "file name"', 'Aufruf: cat "Dateiname"') }
  const target = resolve(state, cwd, arg || (cmd === 'cd' ? '/' : '.'))
  if (!target) return { output: t('Path not found', 'Pfad nicht gefunden') + ': ' + arg }
  if (cmd === 'cd')
    return isFolder(target) ? { cwd: target } : { output: t('Not a directory', 'Kein Verzeichnis') }
  if (cmd === 'ls')
    return {
      output: isFolder(target)
        ? children(state, target)
            .map((entry) => (isFolder(entry) ? entry.split('/').pop() + '/' : entry))
            .join('  ') || t('(empty)', '(leer)')
        : target,
    }
  if (isFolder(target)) return { output: t('Is a directory', 'Ist ein Verzeichnis') }
  const file = files[target]
  if (locked(state, target))
    return { output: t('Locked · open in Text Viewer', 'Gesperrt · in der Textanzeige öffnen') }
  if (cmd === 'inspect') {
    const doc = documentFor(target)
    const collect = target === 'Keycard.txt' ? 'imprint' : doc?.clue
    return {
      collect,
      output: [
        target,
        file.size,
        file.date,
        collect
          ? t(...clue(collect).body) + ' · ' + t('Saved to Notes', 'In Notizen gesichert')
          : '',
      ].join('  '),
    }
  }
  return {
    output:
      file.kind === 'document'
        ? file.body(t)
        : t('Binary file. Open in Image Viewer.', 'Binärdatei. In der Bildanzeige öffnen.'),
  }
}
