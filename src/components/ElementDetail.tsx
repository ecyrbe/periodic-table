import { lazy, Suspense, useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react'
import type { CSSProperties, ReactNode } from 'react'
import {
  Atom,
  ChevronLeft,
  ChevronRight,
  ExternalLink,
  Flame,
  Thermometer,
  X,
  Zap,
  Droplets,
  Scale,
  Box,
  Maximize2,
  Minimize2,
  Orbit,
} from 'lucide-react'
import type { ElementData } from '../data/elements'
import {
  elementByNumber,
  formatMassShort,
  formatValue,
  getCategoryInfo,
  neutronsOf,
} from '../data/elements'
import { localizedElementName, localizedElementSummary } from '../data/names'
import { useI18n } from '../i18n/context'
import type { FlightRect } from './ElementFlight'

const AtomCanvas = lazy(() => import('./AtomCanvas'))

function AtomLoader() {
  const { t } = useI18n()
  return (
    <div className="atom-loader" aria-label={t.loadingAtom}>
      <span className="atom-loader-ring" />
      <span className="atom-loader-core" />
    </div>
  )
}

interface ElementDetailProps {
  element: ElementData
  onClose: () => void
  onCloseStart?: () => void
  onNavigate: (element: ElementData) => void
  flightActive?: boolean
  hideSymbol?: boolean
  onSymbolRect?: (rect: DOMRect) => void
  originRect?: FlightRect | null
}

const CLOSE_DURATION = 380

function formatTemperature(kelvin: number | null): string {
  if (kelvin === null || kelvin === undefined) return '—'
  const celsius = kelvin - 273.15
  const k = kelvin >= 100 ? kelvin.toFixed(0) : kelvin.toFixed(2)
  const c = Math.abs(celsius) >= 100 ? celsius.toFixed(0) : celsius.toFixed(1)
  return `${k} K · ${c} °C`
}

function formatDensity(density: number | null): string {
  if (density === null || density === undefined) return '—'
  if (density === 0) return '—'
  if (density < 0.01) return `${density.toFixed(6).replace(/0+$/, '').replace(/\.$/, '')} g/cm³`
  return `${formatValue(density, '').trim()} g/cm³`
}

function DataRow({ label, value, mono }: { label: string; value: ReactNode; mono?: boolean }) {
  return (
    <div className="data-row">
      <span className="data-label">{label}</span>
      <span className={`data-value${mono ? ' is-mono' : ''}`}>{value}</span>
    </div>
  )
}

function Section({
  title,
  icon,
  children,
}: {
  title: string
  icon: ReactNode
  children: ReactNode
}) {
  return (
    <section className="detail-section">
      <h3 className="section-title">
        <span className="section-icon">{icon}</span>
        {title}
      </h3>
      <div className="section-card">{children}</div>
    </section>
  )
}

export default function ElementDetail({
  element,
  onClose,
  onCloseStart,
  onNavigate,
  flightActive = false,
  hideSymbol = false,
  onSymbolRect,
  originRect = null,
}: ElementDetailProps) {
  const { t, lang } = useI18n()
  const name = localizedElementName(element, lang)
  const description = localizedElementSummary(element, lang)
  const category = getCategoryInfo(element.category)
  const categoryLabel = t.categories[category.key] ?? category.label
  const phaseLabel = t.phases[element.phase] ?? element.phase
  const neutrons = neutronsOf(element)
  const panelRef = useRef<HTMLDivElement>(null)
  const symbolRef = useRef<HTMLDivElement>(null)
  const visualRef = useRef<HTMLElement>(null)
  const [openedWithFlight] = useState(flightActive)
  const [failedImages, setFailedImages] = useState<Record<number, boolean>>({})
  const [atomReady, setAtomReady] = useState(!flightActive)
  const [valenceOnly, setValenceOnly] = useState(false)
  const [isFullscreen, setIsFullscreen] = useState(false)
  const [closing, setClosing] = useState(false)
  const [closeShift, setCloseShift] = useState<{ x: number; y: number } | null>(null)
  const closeTimer = useRef(0)
  const imageOk = !failedImages[element.number]
  const [openShift] = useState<{ x: number; y: number } | null>(() => {
    if (!flightActive || !originRect) return null
    return {
      x: originRect.left + originRect.width / 2 - window.innerWidth / 2,
      y: originRect.top + originRect.height / 2 - window.innerHeight / 2,
    }
  })

  const requestClose = useCallback(() => {
    if (closing) return
    const vw = window.innerWidth
    const vh = window.innerHeight
    let shift: { x: number; y: number } = { x: 0, y: 0 }
    const cell = document.querySelector<HTMLElement>(`[data-number="${element.number}"]`)
    const rect = cell?.getBoundingClientRect()
    if (rect && rect.bottom > 0 && rect.top < vh && rect.right > 0 && rect.left < vw) {
      shift = {
        x: rect.left + rect.width / 2 - vw / 2,
        y: rect.top + rect.height / 2 - vh / 2,
      }
    } else {
      const tile = symbolRef.current?.getBoundingClientRect()
      if (tile) {
        shift = {
          x: tile.left + tile.width / 2 - vw / 2,
          y: tile.top + tile.height / 2 - vh / 2,
        }
      }
    }
    setCloseShift(shift)
    setClosing(true)
    onCloseStart?.()
    closeTimer.current = window.setTimeout(() => onClose(), CLOSE_DURATION)
  }, [closing, element.number, onClose, onCloseStart])

  useEffect(() => () => window.clearTimeout(closeTimer.current), [])

  useEffect(() => {
    const handleFullscreenChange = () => {
      setIsFullscreen(document.fullscreenElement === visualRef.current)
    }
    document.addEventListener('fullscreenchange', handleFullscreenChange)
    return () => document.removeEventListener('fullscreenchange', handleFullscreenChange)
  }, [])

  const toggleFullscreen = async () => {
    const node = visualRef.current
    if (!node) return
    try {
      if (document.fullscreenElement === node) {
        await document.exitFullscreen()
      } else {
        await node.requestFullscreen()
      }
    } catch {
      return
    }
  }

  useEffect(() => {
    panelRef.current?.focus()
  }, [])

  useEffect(() => {
    if (flightActive) return
    const timer = window.setTimeout(() => setAtomReady(true), 60)
    return () => window.clearTimeout(timer)
  }, [flightActive])

  const measuredRef = useRef(false)

  useLayoutEffect(() => {
    if (measuredRef.current || !flightActive || !onSymbolRect) return
    const panel = panelRef.current
    const tile = symbolRef.current
    if (!panel || !tile) return
    const previous = panel.style.animation
    panel.style.animation = 'none'
    const rect = tile.getBoundingClientRect()
    panel.style.animation = previous
    if (rect) {
      onSymbolRect(rect)
      measuredRef.current = true
    }
  }, [flightActive, onSymbolRect])

  useEffect(() => {
    const previous = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => {
      document.body.style.overflow = previous
    }
  }, [])

  useEffect(() => {
    const handleKey = (event: KeyboardEvent) => {
      if (closing) return
      if (event.key === 'Escape') {
        if (document.fullscreenElement) {
          void document.exitFullscreen()
          return
        }
        requestClose()
        return
      }
      if (event.key === 'ArrowRight' || event.key === 'ArrowLeft') {
        const target = document.activeElement
        if (target instanceof HTMLInputElement || target instanceof HTMLTextAreaElement) return
        event.preventDefault()
        const delta = event.key === 'ArrowRight' ? 1 : -1
        let nextNumber = element.number + delta
        if (nextNumber > 118) nextNumber = 1
        if (nextNumber < 1) nextNumber = 118
        const next = elementByNumber.get(nextNumber)
        if (next) onNavigate(next)
      }
    }
    window.addEventListener('keydown', handleKey)
    return () => window.removeEventListener('keydown', handleKey)
  }, [closing, element.number, onNavigate, requestClose])

  const prevNumber = element.number === 1 ? 118 : element.number - 1
  const nextNumber = element.number === 118 ? 1 : element.number + 1
  const prev = elementByNumber.get(prevNumber)
  const next = elementByNumber.get(nextNumber)

  const style = {
    '--accent': category.color,
    ...(openShift ? { '--open-x': `${openShift.x}px`, '--open-y': `${openShift.y}px` } : {}),
    ...(closeShift ? { '--close-x': `${closeShift.x}px`, '--close-y': `${closeShift.y}px` } : {}),
  } as CSSProperties

  return (
    <div className={`detail-overlay${closing ? ' is-closing' : ''}`} onClick={requestClose}>
      <div
        ref={panelRef}
        className={`detail-panel${openedWithFlight ? ' is-flight-target is-opening' : ''}${
          closing ? ' is-closing' : ''
        }`}
        style={style}
        role="dialog"
        aria-modal="true"
        aria-label={name}
        tabIndex={-1}
        onClick={(event) => event.stopPropagation()}
      >
        <button type="button" className="detail-close" onClick={requestClose} aria-label={t.closeDetails}>
          <X size={18} />
        </button>

        <div className="hud-corners" aria-hidden="true">
          <span />
          <span />
          <span />
          <span />
        </div>

        <aside ref={visualRef} className="detail-visual">
          <div className="visual-topline">
            <span className="visual-kicker">
              {t.element} {String(element.number).padStart(3, '0')}
            </span>
            <span className="visual-cat">{categoryLabel}</span>
          </div>

          <div className="atom-stage">
            <div className="atom-aura" aria-hidden="true" />
            <Suspense fallback={<AtomLoader />}>
              {atomReady ? (
                <div className="atom-canvas-wrap">
                  <AtomCanvas element={element} valenceOnly={valenceOnly} />
                </div>
              ) : (
                <AtomLoader />
              )}
            </Suspense>
          </div>

          <div className="nucleon-bar">
            <div className="nucleon-pill proton">
              <span className="pill-dot" />
              <span className="pill-count">{element.number}</span>
              <span className="pill-label">{t.protons}</span>
            </div>
            <div className="nucleon-pill neutron">
              <span className="pill-dot" />
              <span className="pill-count">{neutrons}</span>
              <span className="pill-label">{t.neutrons}</span>
            </div>
            <div className="nucleon-pill electron">
              <span className="pill-dot" />
              <span className="pill-count">{element.number}</span>
              <span className="pill-label">{t.electrons}</span>
            </div>
          </div>
          <div className="visual-controls">
            <p className="visual-hint">{t.dragHint}</p>
            <div className="visual-actions">
              <button
                type="button"
                className={`valence-button${valenceOnly ? ' is-active' : ''}`}
                onClick={() => setValenceOnly((value) => !value)}
                aria-pressed={valenceOnly}
                aria-label={valenceOnly ? t.showAllShells : t.valenceOnly}
                title={valenceOnly ? t.showAllShells : t.valenceOnly}
              >
                <Orbit size={15} />
                <span>{t.valence}</span>
              </button>
              <button
                type="button"
                className="fullscreen-button"
                onClick={toggleFullscreen}
                aria-label={isFullscreen ? t.exitFullscreen : t.enterFullscreen}
                title={isFullscreen ? t.exitFullscreen : t.fullscreen}
              >
                {isFullscreen ? <Minimize2 size={16} /> : <Maximize2 size={16} />}
              </button>
            </div>
          </div>
        </aside>

        <section className="detail-body">
          <header className="detail-header">
            <div
              ref={symbolRef}
              className={`symbol-tile${hideSymbol ? ' is-ghosting' : ''}`}
            >
              <div className="tile-face">
                <span className="symbol-tile-number">{element.number}</span>
                <span className="symbol-tile-symbol">{element.symbol}</span>
                <span className="symbol-tile-name">{name}</span>
                <span className="symbol-tile-mass">{formatMassShort(element.atomic_mass)}</span>
              </div>
            </div>
            <div className="title-block">
              <p className="eyebrow">
                {t.atomicNumber} {element.number} · {t.blockLabel(element.block)} ·{' '}
                {t.periodLower} {element.period}
              </p>
              <h2>{name}</h2>
              <p className="config-line">{element.electron_configuration_semantic}</p>
            </div>
          </header>

          <p className="summary">{description}</p>

          <div className="quick-stats">
            <div className="quick-card">
              <Scale size={16} />
              <span className="quick-label">{t.quickMass}</span>
              <span className="quick-value">{formatValue(element.atomic_mass, 'u')}</span>
            </div>
            <div className="quick-card">
              <Droplets size={16} />
              <span className="quick-label">{t.quickPhase}</span>
              <span className="quick-value">{phaseLabel}</span>
            </div>
            <div className="quick-card">
              <Box size={16} />
              <span className="quick-label">{t.quickShells}</span>
              <span className="quick-value">{element.shells.length}</span>
            </div>
            <div className="quick-card">
              <Zap size={16} />
              <span className="quick-label">{t.quickElectronegativity}</span>
              <span className="quick-value">
                {element.electronegativity_pauling ?? '—'}
              </span>
            </div>
          </div>

          <Section title={t.atomicProperties} icon={<Atom size={16} />}>
            <DataRow label={t.rows.atomicNumber} value={element.number} />
            <DataRow label={t.rows.atomicMass} value={formatValue(element.atomic_mass, 'u')} />
            <DataRow
              label={t.rows.electronConfig}
              value={element.electron_configuration_semantic || element.electron_configuration}
              mono
            />
            <DataRow label={t.rows.electronsPerShell} value={element.shells.join(' · ')} mono />
            <DataRow
              label={t.rows.electronegativity}
              value={element.electronegativity_pauling ?? '—'}
            />
            <DataRow
              label={t.rows.ionizationEnergy}
              value={element.ionization_energy ? formatValue(element.ionization_energy, 'kJ/mol') : '—'}
            />
            <DataRow
              label={t.rows.electronAffinity}
              value={element.electron_affinity ? formatValue(element.electron_affinity, 'kJ/mol') : '—'}
            />
            <DataRow label={t.rows.block} value={t.blockLabel(element.block)} />
            <DataRow label={t.rows.group} value={element.group} />
            <DataRow label={t.rows.period} value={element.period} />
          </Section>

          <Section title={t.physicalProperties} icon={<Thermometer size={16} />}>
            <DataRow label={t.rows.phaseAtStp} value={phaseLabel} />
            <DataRow label={t.rows.appearance} value={element.appearance || '—'} />
            <DataRow label={t.rows.meltingPoint} value={formatTemperature(element.melt)} />
            <DataRow label={t.rows.boilingPoint} value={formatTemperature(element.boil)} />
            <DataRow label={t.rows.density} value={formatDensity(element.density)} />
          </Section>

          <Section title={t.discovery} icon={<Flame size={16} />}>
            <DataRow label={t.rows.discoveredBy} value={element.discovered_by || t.unknown} />
            <DataRow label={t.rows.namedBy} value={element.named_by || t.unknown} />
            <DataRow
              label={t.rows.source}
              value={
                <a className="source-link" href={element.source} target="_blank" rel="noreferrer">
                  Wikipedia <ExternalLink size={13} />
                </a>
              }
            />
          </Section>

          {element.image && imageOk && (
            <figure className="element-photo">
              <img
                src={element.image.url}
                alt={element.image.title}
                loading="lazy"
                referrerPolicy="no-referrer"
                onError={() =>
                  setFailedImages((previous) => ({ ...previous, [element.number]: true }))
                }
              />
              <figcaption>{element.image.title}</figcaption>
            </figure>
          )}

          <footer className="detail-footer">
            <button type="button" className="nav-button" onClick={() => prev && onNavigate(prev)}>
              <ChevronLeft size={16} />
              <span>
                <small>{prevNumber}</small>
                {prev ? localizedElementName(prev, lang) : ''}
              </span>
            </button>
            <button
              type="button"
              className="nav-button is-next"
              onClick={() => next && onNavigate(next)}
            >
              <span>
                <small>{nextNumber}</small>
                {next ? localizedElementName(next, lang) : ''}
              </span>
              <ChevronRight size={16} />
            </button>
          </footer>
        </section>
      </div>
    </div>
  )
}
