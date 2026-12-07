import type { CSSProperties } from 'react'
import type { CategoryInfo } from '../data/elements'
import { useI18n } from '../i18n/context'

interface CategoryLegendProps {
  categories: CategoryInfo[]
  active: string | null
  onToggle: (key: string) => void
  onClear: () => void
}

export default function CategoryLegend({ categories, active, onToggle, onClear }: CategoryLegendProps) {
  const { t } = useI18n()

  return (
    <div className="legend">
      <div className="legend-head">
        <span className="legend-title">{t.categoriesTitle}</span>
        {active && (
          <button type="button" className="legend-clear" onClick={onClear}>
            {t.resetFilter}
          </button>
        )}
      </div>
      <div className="legend-grid">
        {categories.map((category) => (
          <button
            key={category.key}
            type="button"
            className={`legend-item${active === category.key ? ' is-active' : ''}`}
            onClick={() => onToggle(category.key)}
            style={{ '--dot': category.color } as CSSProperties}
          >
            <span className="legend-dot" />
            {t.categories[category.key] ?? category.label}
          </button>
        ))}
      </div>
    </div>
  )
}
