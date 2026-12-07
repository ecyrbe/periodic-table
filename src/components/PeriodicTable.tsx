import { useRef, useState } from 'react'
import type { FocusEvent, KeyboardEvent, MouseEvent } from 'react'
import type { ElementData } from '../data/elements'
import { elementByNumber, elements, getCategoryInfo } from '../data/elements'
import { localizedElementName } from '../data/names'
import { useI18n } from '../i18n/context'
import ElementCell from './ElementCell'
import ElementPreview from './ElementPreview'

interface PeriodicTableProps {
  query: string
  activeCategory: string | null
  onSelect: (element: ElementData, rect: DOMRect) => void
}

const GROUP_LABELS = Array.from({ length: 18 }, (_, i) => i + 1)
const NAV_KEYS = ['ArrowRight', 'ArrowLeft', 'ArrowUp', 'ArrowDown', 'Home', 'End']

function sortByX(a: ElementData, b: ElementData) {
  return a.xpos - b.xpos
}

function sortByY(a: ElementData, b: ElementData) {
  return a.ypos - b.ypos
}

function findNeighbor(current: ElementData, key: string): ElementData | undefined {
  const sameRow = elements.filter((element) => element.ypos === current.ypos)

  switch (key) {
    case 'ArrowRight':
      return sameRow.filter((element) => element.xpos > current.xpos).sort(sortByX)[0]
    case 'ArrowLeft':
      return sameRow.filter((element) => element.xpos < current.xpos).sort(sortByX).at(-1)
    case 'Home':
      return sameRow.slice().sort(sortByX)[0]
    case 'End':
      return sameRow.slice().sort(sortByX).at(-1)
    case 'ArrowDown':
      return elements
        .filter((element) => element.xpos === current.xpos && element.ypos > current.ypos)
        .sort(sortByY)[0]
    case 'ArrowUp':
      return elements
        .filter((element) => element.xpos === current.xpos && element.ypos < current.ypos)
        .sort(sortByY)
        .at(-1)
    default:
      return undefined
  }
}

export default function PeriodicTable({ query, activeCategory, onSelect }: PeriodicTableProps) {
  const { t, lang } = useI18n()
  const q = query.trim().toLowerCase()
  const [activeNumber, setActiveNumber] = useState(1)
  const [previewElement, setPreviewElement] = useState<ElementData | null>(null)
  const [previewVisible, setPreviewVisible] = useState(false)
  const previewNumberRef = useRef<number | null>(null)
  const cellRefs = useRef(new Map<number, HTMLButtonElement>())

  const matchesQuery = (element: ElementData) => {
    if (!q) return false
    return (
      element.name.toLowerCase().includes(q) ||
      localizedElementName(element, lang).toLowerCase().includes(q) ||
      element.symbol.toLowerCase().includes(q) ||
      String(element.number) === q
    )
  }

  const isVisible = (element: ElementData) => {
    const queryOk = !q || matchesQuery(element)
    const categoryOk = !activeCategory || getCategoryInfo(element.category).key === activeCategory
    return queryOk && categoryOk
  }

  const registerCell = (number: number, node: HTMLButtonElement | null) => {
    if (node) cellRefs.current.set(number, node)
    else cellRefs.current.delete(number)
  }

  const showPreview = (element: ElementData) => {
    previewNumberRef.current = element.number
    setPreviewElement(element)
    setPreviewVisible(true)
  }

  const hidePreview = () => {
    previewNumberRef.current = null
    setPreviewVisible(false)
  }

  const handleMouseOver = (event: MouseEvent<HTMLDivElement>) => {
    const target = event.target as HTMLElement
    const cell = target.closest<HTMLButtonElement>('.element-cell')
    if (!cell) return
    const number = Number(cell.dataset.number)
    if (!number || number === previewNumberRef.current) return
    const element = elementByNumber.get(number)
    if (element) showPreview(element)
  }

  const handleTableLeave = () => {
    const active = document.activeElement
    if (active instanceof HTMLElement) {
      const cell = active.closest<HTMLButtonElement>('.element-cell')
      if (cell) {
        const element = elementByNumber.get(Number(cell.dataset.number))
        if (element) {
          showPreview(element)
          return
        }
      }
    }
    hidePreview()
  }

  const handleTableFocus = (event: FocusEvent<HTMLDivElement>) => {
    const cell = (event.target as HTMLElement).closest<HTMLButtonElement>('.element-cell')
    if (!cell) return
    const element = elementByNumber.get(Number(cell.dataset.number))
    if (element) showPreview(element)
  }

  const handleTableBlur = (event: FocusEvent<HTMLDivElement>) => {
    const next = event.relatedTarget as HTMLElement | null
    if (next?.closest('.element-cell')) return
    hidePreview()
  }

  const handleSelect = (element: ElementData, rect: DOMRect) => {
    hidePreview()
    onSelect(element, rect)
  }

  const handleKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    const target = event.target as HTMLElement
    if (!target.classList.contains('element-cell')) return
    if (!NAV_KEYS.includes(event.key)) return

    const currentNumber = Number(target.dataset.number)
    const current = elements.find((element) => element.number === currentNumber)
    if (!current) return

    event.preventDefault()
    const next = findNeighbor(current, event.key)
    if (!next) return

    setActiveNumber(next.number)
    cellRefs.current.get(next.number)?.focus()
  }

  return (
    <div className="table-scroll">
      <div className="ptable-wrap">
        <div className="ptable-header" aria-hidden="true">
          {GROUP_LABELS.map((group) => (
            <span key={group} className="group-label">
              {group}
            </span>
          ))}
        </div>

        <div
          className="ptable"
          role="grid"
          aria-label={t.tableAria}
          onKeyDown={handleKeyDown}
          onMouseOver={handleMouseOver}
          onMouseLeave={handleTableLeave}
          onFocus={handleTableFocus}
          onBlur={handleTableBlur}
        >
          <ElementPreview element={previewElement} visible={previewVisible} />

          <div className="f-block-marker marker-lanthanide" style={{ gridColumn: 3, gridRow: 6 }}>
            <span>57–71</span>
          </div>
          <div className="f-block-marker marker-actinide" style={{ gridColumn: 3, gridRow: 7 }}>
            <span>89–103</span>
          </div>

          {elements.map((element) => (
            <ElementCell
              key={element.number}
              element={element}
              dimmed={!isVisible(element)}
              matched={matchesQuery(element)}
              tabIndex={element.number === activeNumber ? 0 : -1}
              onSelect={handleSelect}
              onFocus={() => setActiveNumber(element.number)}
              cellRef={(node) => registerCell(element.number, node)}
            />
          ))}
        </div>
      </div>
    </div>
  )
}
