import type { Frame } from '../os/windows'
import type { Props } from '../os/Shell'
import type { App, Translate } from '../localization/text'
import { Messenger, Mail } from './Communications'
import { Explorer, Bin, Viewer } from './Files'
import { Settings } from './Settings'
import { Notes } from './Notes'
import { Terminal } from './Terminal'

export type AppProps = Pick<Props, 'state' | 'dispatch'> & {
  active: boolean
  frame: Frame
  open: (app: App, target?: string) => void
  close: () => void
  t: Translate
}

const components = {
  messenger: Messenger,
  mail: Mail,
  files: Explorer,
  bin: Bin,
  image: Viewer,
  document: Viewer,
  settings: Settings,
  notes: Notes,
  terminal: Terminal,
}

export function Application(props: AppProps) {
  const Component = components[props.frame.app]
  return <Component {...props} />
}
