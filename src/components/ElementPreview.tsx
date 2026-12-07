import type { CSSProperties } from 'react'
import { Box, Droplets, Scale, Zap } from 'lucide-react'
import type { ElementData } from '../data/elements'
import { formatMassShort, formatValue, getCategoryInfo } from '../data/elements'
import { localizedElementName, localizedElementSummary } from '../data/names'
import { useI18n } from '../i18n/context'

interface ElementPreviewProps {
  element: ElementData | null
  visible: boolean
}

export default function ElementPreview({ element, visible }: ElementPreviewProps) {
  const { t, lang } = useI18n()

  if (!element) {
    return <div className="element-preview" aria-hidden="true" />
  }

  const category = getCategoryInfo(element.category)
  const name = localizedElementName(element, lang)
  const description = localizedElementSummary(element, lang)
  const categoryLabel = t.categories[category.key] ?? category.label
  const phase = t.phases[element.phase] ?? element.phase
  const style = { '--preview-color': category.color } as CSSProperties

  return (
    <div
      className={`element-preview${visible ? ' is-visible' : ''}`}
      style={style}
      aria-hidden="true"
    >
      <div className="preview-inner" key={element.number}>
        <div className="preview-head">
          <span className="preview-kicker">
            // {t.element} {String(element.number).padStart(3, '0')}
          </span>
          <div className="preview-tags">
            <span className="preview-config-tag">
              {element.electron_configuration_semantic || element.electron_configuration}
            </span>
            <span className="preview-meta">
              G{element.group} · P{element.period}
            </span>
            <span className="preview-block">{t.blockLabel(element.block)}</span>
            <span className="preview-cat">{categoryLabel}</span>
          </div>
        </div>

        <div className="preview-body">
          <div className="preview-identity">
            <span className="preview-number">{element.number}</span>
            <span className="preview-symbol">{element.symbol}</span>
            <span className="preview-name">{name}</span>
            <span className="preview-mass">{formatMassShort(element.atomic_mass)} u</span>
          </div>

          <div className="preview-side">
            <div className="preview-data">
            <div className="preview-quick">
              <Scale size={14} />
              <span className="preview-quick-label">{t.quickMass}</span>
              <span className="preview-quick-value">{formatValue(element.atomic_mass, 'u')}</span>
            </div>
            <div className="preview-quick">
              <Droplets size={14} />
              <span className="preview-quick-label">{t.quickPhase}</span>
              <span className="preview-quick-value">{phase}</span>
            </div>
            <div className="preview-quick">
              <Box size={14} />
              <span className="preview-quick-label">{t.quickShells}</span>
              <span className="preview-quick-value">{element.shells.length}</span>
            </div>
            <div className="preview-quick">
              <Zap size={14} />
              <span className="preview-quick-label">{t.quickElectronegativity}</span>
              <span className="preview-quick-value">
                {formatValue(element.electronegativity_pauling)}
              </span>
            </div>
            </div>
            <p className="preview-description">{description}</p>
          </div>
        </div>
      </div>
    </div>
  )
}
