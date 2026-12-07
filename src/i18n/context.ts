import { createContext, useContext } from 'react'
import { messages } from './messages'
import type { Lang, Messages } from './messages'

export interface I18nValue {
  lang: Lang
  t: Messages
}

export const I18nContext = createContext<I18nValue>({ lang: 'en', t: messages.en })

export function useI18n() {
  return useContext(I18nContext)
}
