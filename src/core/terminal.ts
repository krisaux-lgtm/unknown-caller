import { storyDate } from '../localization/text'
import { children, files, isFolder, resolve, type Folder, type Disk } from './files'
import { formatTime, type Translate } from '../localization/text'

const commands = ['help', 'clear', 'ls', 'cd', 'pwd', 'cat', 'whoami', 'date', 'status', 'exit']
type Result = { output?: string; cwd?: Folder; action?: 'exit' | 'clear' }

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
  if (arg && !['ls', 'cd', 'cat'].includes(cmd))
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
            'ls [path]   cd [folder]   cat "file name"   ↑ ↓ history',
            'ls [Pfad]   cd [Ordner]   cat "Dateiname"   ↑ ↓ Verlauf',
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
  return {
    output:
      file.kind === 'document'
        ? file.body(t)
        : t('Binary file. Open in Image Viewer.', 'Binärdatei. In der Bildanzeige öffnen.'),
  }
}
