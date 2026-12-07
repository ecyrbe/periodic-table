import { useMemo } from 'react'
import type { ReactNode } from 'react'
import { messages } from './messages'
import type { Lang } from './messages'
import { I18nContext } from './context'

export function I18nProvider({ lang, children }: { lang: Lang; children: ReactNode }) {
  const value = useMemo(() => ({ lang, t: messages[lang] }), [lang])
  return <I18nContext.Provider value={value}>{children}</I18nContext.Provider>
}
