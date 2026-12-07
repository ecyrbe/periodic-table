import raw from './element-names.json'
import rawSummaries from './element-summaries.json'
import type { Lang } from '../i18n/messages'
import type { ElementData } from './elements'

type LocalizedNames = { fr: string; de: string; es: string }

type LocalizedSummaries = { fr?: string; de?: string; es?: string }

const localNames = raw as Record<string, LocalizedNames>
const localSummaries = rawSummaries as Record<string, LocalizedSummaries>

export function localizedElementName(element: ElementData, lang: Lang): string {
  if (lang === 'en') return element.name
  return localNames[String(element.number)]?.[lang] ?? element.name
}

export function localizedElementSummary(element: ElementData, lang: Lang): string {
  if (lang === 'en') return element.summary
  return localSummaries[String(element.number)]?.[lang] ?? element.summary
}
