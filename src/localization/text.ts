import type { Locale } from '../core/events'

type Labels = Record<'start'|'lock'|'ready'|'active'|'memory'|'date', string>
export const text: Record<Locale, Labels> = {
  en: {start:'Boot system', lock:'Lock session', ready:'System ready', active:'Session active', memory:'Saving unavailable', date:'Friday, October 17'},
  de: {start:'System starten', lock:'Sitzung sperren', ready:'System bereit', active:'Sitzung aktiv', memory:'Speichern nicht verfügbar', date:'Freitag, 17. Oktober'}
}
