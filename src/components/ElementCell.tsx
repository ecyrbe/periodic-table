import type { CSSProperties, MouseEvent } from 'react'
import type { ElementData } from '../data/elements'
import { formatMassShort, getCategoryInfo } from '../data/elements'
import { localizedElementName } from '../data/names'
import { useI18n } from '../i18n/context'

interface ElementCellProps {
  element: ElementData
  dimmed: boolean
  matched: boolean
  tabIndex: number
  onSelect: (element: ElementData, rect: DOMRect) => void
  onFocus: () => void
  cellRef: (node: HTMLButtonElement | null) => void
}

export default function ElementCell({
  element,
  dimmed,
  matched,
  tabIndex,
  onSelect,
  onFocus,
  cellRef,
}: ElementCellProps) {
  const { t, lang } = useI18n()
  const category = getCategoryInfo(element.category)
  const name = localizedElementName(element, lang)
  const style = {
    '--cell-color': category.color,
    gridColumn: element.xpos,
    gridRow: element.ypos,
  } as CSSProperties

  const handleClick = (event: MouseEvent<HTMLButtonElement>) => {
    onSelect(element, event.currentTarget.getBoundingClientRect())
  }

  return (
    <button
      type="button"
      ref={cellRef}
      data-number={element.number}
      tabIndex={tabIndex}
      className={`element-cell${dimmed ? ' is-dimmed' : ''}${matched ? ' is-matched' : ''}`}
      style={style}
      onClick={handleClick}
      onFocus={onFocus}
      title={`${name} · ${element.symbol} · ${element.number}`}
      aria-label={t.cellAria(name, element.symbol, element.number)}
    >
      <span className="cell-number">{element.number}</span>
      <span className="cell-symbol">{element.symbol}</span>
      <span className="cell-name">{name}</span>
      <span className="cell-mass">{formatMassShort(element.atomic_mass)}</span>
    </button>
  )
}
