import { lazy, Suspense, useCallback, useEffect, useMemo, useRef, useState } from 'react'
import type { KeyboardEvent } from 'react'
import { Atom, ChevronDown, Maximize2, Minimize2, Moon, Search, Sun, X } from 'lucide-react'
import './App.css'
import { elements, categories } from './data/elements'
import type { ElementData } from './data/elements'
import { localizedElementName } from './data/names'
import PeriodicTable from './components/PeriodicTable'
import CategoryLegend from './components/CategoryLegend'
import ElementFlight from './components/ElementFlight'
import type { FlightRect } from './components/ElementFlight'
import { I18nProvider } from './i18n/provider'
import { LANGUAGES, messages, isLang } from './i18n/messages'
import type { Lang } from './i18n/messages'

const ElementDetail = lazy(() => import('./components/ElementDetail'))

type Theme = 'dark' | 'light'

const THEME_KEY = 'elementa-theme'
const LANG_KEY = 'elementa-lang'

function getInitialTheme(): Theme {
  try {
    const saved = localStorage.getItem(THEME_KEY)
    if (saved === 'light' || saved === 'dark') return saved
    return window.matchMedia('(prefers-color-scheme: light)').matches ? 'light' : 'dark'
  } catch {
    return 'dark'
  }
}

function detectLang(): Lang {
  if (typeof navigator === 'undefined') return 'en'
  const candidates = [navigator.language, ...(navigator.languages ?? [])]
  for (const candidate of candidates) {
    if (!candidate) continue
    const code = candidate.toLowerCase().split('-')[0]
    if (isLang(code)) return code
  }
  return 'en'
}

function getInitialLang(): Lang {
  try {
    const saved = localStorage.getItem(LANG_KEY)
    if (isLang(saved)) return saved
  } catch {}
  return detectLang()
}

interface FlightState {
  element: ElementData
  from: FlightRect
}

function App() {
  const [query, setQuery] = useState('')
  const [activeCategory, setActiveCategory] = useState<string | null>(null)
  const [selectedNumber, setSelectedNumber] = useState<number | null>(null)
  const [flight, setFlight] = useState<FlightState | null>(null)
  const [symbolRect, setSymbolRect] = useState<FlightRect | null>(null)
  const [flightLanded, setFlightLanded] = useState(false)
  const [appFullscreen, setAppFullscreen] = useState(false)
  const [theme, setTheme] = useState<Theme>(getInitialTheme)
  const [lang, setLang] = useState<Lang>(getInitialLang)
  const [langOpen, setLangOpen] = useState(false)
  const langRef = useRef<HTMLDivElement>(null)
  const langButtonRef = useRef<HTMLButtonElement>(null)

  const t = messages[lang]
  const currentLang = LANGUAGES.find((option) => option.code === lang) ?? LANGUAGES[0]

  const selected = useMemo(
    () => elements.find((element) => element.number === selectedNumber) ?? null,
    [selectedNumber],
  )

  useEffect(() => {
    document.documentElement.dataset.theme = theme
    document.documentElement.style.colorScheme = theme
    const meta = document.querySelector('meta[name="theme-color"]')
    if (meta) meta.setAttribute('content', theme === 'dark' ? '#04070e' : '#e7eff6')
    try {
      localStorage.setItem(THEME_KEY, theme)
    } catch {}
  }, [theme])

  useEffect(() => {
    document.documentElement.lang = lang
    try {
      localStorage.setItem(LANG_KEY, lang)
    } catch {}
  }, [lang])

  useEffect(() => {
    if (!langOpen) return
    const handlePointer = (event: globalThis.PointerEvent) => {
      if (langRef.current && !langRef.current.contains(event.target as Node)) {
        setLangOpen(false)
      }
    }
    const handleKey = (event: globalThis.KeyboardEvent) => {
      if (event.key === 'Escape') {
        setLangOpen(false)
        langButtonRef.current?.focus()
      }
    }
    window.addEventListener('pointerdown', handlePointer)
    window.addEventListener('keydown', handleKey)
    return () => {
      window.removeEventListener('pointerdown', handlePointer)
      window.removeEventListener('keydown', handleKey)
    }
  }, [langOpen])

  useEffect(() => {
    const timer = window.setTimeout(() => {
      void import('./components/ElementDetail')
      void import('./components/AtomCanvas')
    }, 1200)
    return () => window.clearTimeout(timer)
  }, [])

  useEffect(() => {
    const handleFullscreenChange = () => {
      setAppFullscreen(document.fullscreenElement === document.documentElement)
    }
    document.addEventListener('fullscreenchange', handleFullscreenChange)
    return () => document.removeEventListener('fullscreenchange', handleFullscreenChange)
  }, [])

  useEffect(() => {
    const handleEscape = (event: globalThis.KeyboardEvent) => {
      if (event.key === 'Escape' && document.fullscreenElement === document.documentElement) {
        void document.exitFullscreen()
      }
    }
    window.addEventListener('keydown', handleEscape)
    return () => window.removeEventListener('keydown', handleEscape)
  }, [])

  const toggleAppFullscreen = async () => {
    try {
      if (document.fullscreenElement) {
        await document.exitFullscreen()
      } else {
        await document.documentElement.requestFullscreen()
      }
    } catch {
      return
    }
  }

  const matches = useMemo(() => {
    const q = query.trim().toLowerCase()
    if (!q) return null
    return elements.filter(
      (element) =>
        element.name.toLowerCase().includes(q) ||
        localizedElementName(element, lang).toLowerCase().includes(q) ||
        element.symbol.toLowerCase().includes(q) ||
        String(element.number) === q,
    )
  }, [query, lang])

  const handleSelect = useCallback((element: ElementData, rect: DOMRect) => {
    setFlight({
      element,
      from: { left: rect.left, top: rect.top, width: rect.width, height: rect.height },
    })
    setSymbolRect(null)
    setFlightLanded(false)
    setSelectedNumber(element.number)
  }, [])

  const handleLand = useCallback(() => setFlightLanded(true), [])

  const handleSymbolRect = useCallback((rect: DOMRect) => {
    setSymbolRect({ left: rect.left, top: rect.top, width: rect.width, height: rect.height })
  }, [])

  const finishFlight = useCallback(() => {
    setFlight(null)
    setSymbolRect(null)
    setFlightLanded(false)
  }, [])

  const closeDetail = useCallback(() => {
    setSelectedNumber(null)
    setFlight(null)
    setSymbolRect(null)
    setFlightLanded(false)
  }, [])

  const beginClose = useCallback(() => {
    setFlight(null)
    setSymbolRect(null)
    setFlightLanded(false)
  }, [])

  const handleSearchKey = (event: KeyboardEvent<HTMLInputElement>) => {
    if (event.key === 'Enter' && matches && matches.length > 0) {
      setSelectedNumber(matches[0].number)
    }
    if (event.key === 'Escape') {
      setQuery('')
    }
  }

  const toggleCategory = (key: string) => {
    setActiveCategory((current) => (current === key ? null : key))
  }

  const toggleTheme = () => setTheme((current) => (current === 'dark' ? 'light' : 'dark'))

  return (
    <I18nProvider lang={lang}>
      <div className="app">
        <div className="aurora aurora-one" aria-hidden="true" />
        <div className="aurora aurora-two" aria-hidden="true" />
        <div className="starfield" aria-hidden="true" />

        <header className="app-header">
          <div className="brand">
            <div className="brand-mark">
              <Atom size={22} />
            </div>
            <div className="brand-text">
              <h1>Elementa</h1>
              <p>{t.brandSubtitle}</p>
            </div>
          </div>

          <div className="header-actions">
            <div className="search">
              <Search size={17} className="search-icon" />
              <input
                type="text"
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                onKeyDown={handleSearchKey}
                placeholder={t.searchPlaceholder}
                aria-label={t.searchAria}
              />
              {query && (
                <button
                  type="button"
                  className="search-clear"
                  onClick={() => setQuery('')}
                  aria-label={t.clearSearch}
                >
                  <X size={15} />
                </button>
              )}
            </div>

            <div className="lang-switch" ref={langRef}>
              <button
                ref={langButtonRef}
                type="button"
                className="header-action lang-trigger"
                onClick={() => setLangOpen((open) => !open)}
                aria-haspopup="listbox"
                aria-expanded={langOpen}
                aria-label={`${t.languageLabel} (${currentLang.label})`}
                title={currentLang.label}
              >
                <img className="flag-img" src={currentLang.flagUrl} alt="" width={22} height={22} />
                <ChevronDown size={11} className="lang-caret" aria-hidden="true" />
              </button>
              <div
                className={`lang-drawer${langOpen ? ' is-open' : ''}`}
                aria-hidden={!langOpen}
              >
                <div className="lang-menu" role="listbox" aria-label={t.languageLabel}>
                  {LANGUAGES.map((option) => (
                    <button
                      key={option.code}
                      type="button"
                      role="option"
                      aria-selected={option.code === lang}
                      className={`lang-option${option.code === lang ? ' is-active' : ''}`}
                      onClick={() => {
                        setLang(option.code)
                        setLangOpen(false)
                        langButtonRef.current?.focus()
                      }}
                    >
                      <img className="flag-img" src={option.flagUrl} alt="" width={20} height={20} />
                      <span className="lang-name">{option.label}</span>
                    </button>
                  ))}
                </div>
              </div>
            </div>

            <button
              type="button"
              className="header-action"
              onClick={toggleTheme}
              aria-label={theme === 'dark' ? t.themeToLight : t.themeToDark}
              title={theme === 'dark' ? t.themeToLight : t.themeToDark}
            >
              {theme === 'dark' ? <Sun size={18} /> : <Moon size={18} />}
            </button>

            <button
              type="button"
              className="header-action"
              onClick={toggleAppFullscreen}
              aria-label={appFullscreen ? t.exitFullscreen : t.enterFullscreen}
              title={appFullscreen ? t.exitFullscreen : t.fullscreen}
            >
              {appFullscreen ? <Minimize2 size={18} /> : <Maximize2 size={18} />}
            </button>
          </div>
        </header>

        <main className="app-main">
          <div className="intro">
            <p className="intro-kicker">{t.introKicker}</p>
            <p className="intro-hint">
              {matches ? t.hintMatches(matches.length) : t.hintDefault}
            </p>
          </div>

          <PeriodicTable query={query} activeCategory={activeCategory} onSelect={handleSelect} />

          <CategoryLegend
            categories={categories}
            active={activeCategory}
            onToggle={toggleCategory}
            onClear={() => setActiveCategory(null)}
          />
        </main>

        <footer className="app-footer">
          <span>{t.footerBuilt}</span>
          <span className="footer-sep">·</span>
          <span>{t.footerData}</span>
        </footer>

        {selected && (
          <Suspense
            fallback={
              <div className="detail-overlay">
                <div className="detail-loading">{t.preparingAtom}</div>
              </div>
            }
          >
            <ElementDetail
              element={selected}
              onClose={closeDetail}
              onCloseStart={beginClose}
              onNavigate={(element) => setSelectedNumber(element.number)}
              flightActive={flight !== null}
              hideSymbol={flight !== null && !flightLanded}
              onSymbolRect={handleSymbolRect}
              originRect={flight?.from ?? null}
            />
          </Suspense>
        )}

        {flight && (
          <ElementFlight
            element={flight.element}
            from={flight.from}
            target={symbolRect}
            onDone={finishFlight}
            onLand={handleLand}
          />
        )}
      </div>
    </I18nProvider>
  )
}

export default App
