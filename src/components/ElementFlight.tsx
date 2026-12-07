import { useEffect, useRef } from 'react'
import type { CSSProperties } from 'react'
import type { ElementData } from '../data/elements'
import { formatMassShort, getCategoryInfo } from '../data/elements'
import { localizedElementName } from '../data/names'
import { useI18n } from '../i18n/context'

export interface FlightRect {
  left: number
  top: number
  width: number
  height: number
}

interface ElementFlightProps {
  element: ElementData
  from: FlightRect
  target: FlightRect | null
  onDone: () => void
  onLand?: () => void
}

const FLIGHT_DURATION = 560

export default function ElementFlight({ element, from, target, onDone, onLand }: ElementFlightProps) {
  const ref = useRef<HTMLDivElement>(null)
  const { lang } = useI18n()
  const category = getCategoryInfo(element.category)
  const name = localizedElementName(element, lang)

  useEffect(() => {
    if (target) return
    const timer = window.setTimeout(() => onDone(), 1600)
    return () => window.clearTimeout(timer)
  }, [target, onDone])

  useEffect(() => {
    if (!target) return
    const node = ref.current
    if (!node || typeof node.animate !== 'function') {
      onDone()
      return
    }

    const animation = node.animate(
      [
        {
          left: `${from.left}px`,
          top: `${from.top}px`,
          width: `${from.width}px`,
          height: `${from.height}px`,
        },
        {
          left: `${target.left}px`,
          top: `${target.top}px`,
          width: `${target.width}px`,
          height: `${target.height}px`,
        },
      ],
      { duration: FLIGHT_DURATION, easing: 'cubic-bezier(0.4, 0, 0.2, 1)', fill: 'forwards' },
    )

    let doneTimer = 0
    animation.onfinish = () => {
      onLand?.()
      doneTimer = window.setTimeout(() => onDone(), 280)
    }

    return () => {
      window.clearTimeout(doneTimer)
      animation.cancel()
    }
  }, [target, from, onDone, onLand])

  const style = {
    left: from.left,
    top: from.top,
    width: from.width,
    height: from.height,
    '--flight-color': category.color,
  } as CSSProperties

  return (
    <div ref={ref} className="element-flight" style={style} aria-hidden="true">
      <div className="tile-face">
        <span className="flight-number">{element.number}</span>
        <span className="flight-symbol">{element.symbol}</span>
        <span className="flight-name">{name}</span>
        <span className="flight-mass">{formatMassShort(element.atomic_mass)}</span>
      </div>
    </div>
  )
}
