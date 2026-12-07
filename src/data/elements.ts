import raw from './elements.json'

export interface ElementImage {
  title: string
  url: string
  attribution: string
}

export interface ElementData {
  number: number
  symbol: string
  name: string
  atomic_mass: number
  category: string
  phase: string
  period: number
  group: number
  block: string
  xpos: number
  ypos: number
  shells: number[]
  electron_configuration: string
  electron_configuration_semantic: string
  electronegativity_pauling: number | null
  electron_affinity: number | null
  ionization_energy: number | null
  melt: number | null
  boil: number | null
  density: number | null
  density_unit: string | null
  discovered_by: string | null
  named_by: string | null
  summary: string
  source: string
  appearance: string | null
  image: ElementImage | null
  cpk: string | null
}

export interface CategoryInfo {
  key: string
  label: string
  color: string
}

export const elements = raw as ElementData[]

export const elementByNumber = new Map<number, ElementData>(
  elements.map((element) => [element.number, element]),
)

export function getCategoryInfo(category: string): CategoryInfo {
  const value = category.toLowerCase()

  if (value.startsWith('unknown')) {
    if (value.includes('noble gas')) {
      return { key: 'unknown', label: 'Unknown (predicted noble gas)', color: '#8b93a7' }
    }
    return { key: 'unknown', label: 'Unknown properties', color: '#8b93a7' }
  }
  if (value.includes('alkali metal')) {
    return { key: 'alkali', label: 'Alkali metal', color: '#ff6b6b' }
  }
  if (value.includes('alkaline earth')) {
    return { key: 'alkaline', label: 'Alkaline earth metal', color: '#ffb347' }
  }
  if (value.includes('transition metal')) {
    return { key: 'transition', label: 'Transition metal', color: '#4dabf7' }
  }
  if (value.includes('post-transition')) {
    return { key: 'post-transition', label: 'Post-transition metal', color: '#38d9a9' }
  }
  if (value.includes('metalloid')) {
    return { key: 'metalloid', label: 'Metalloid', color: '#a9e34b' }
  }
  if (value.includes('nonmetal')) {
    return { key: 'nonmetal', label: 'Reactive nonmetal', color: '#63e6be' }
  }
  if (value.includes('noble gas')) {
    return { key: 'noble', label: 'Noble gas', color: '#b197fc' }
  }
  if (value.includes('lanthanide')) {
    return { key: 'lanthanide', label: 'Lanthanide', color: '#f06595' }
  }
  if (value.includes('actinide')) {
    return { key: 'actinide', label: 'Actinide', color: '#ffa8a8' }
  }
  return { key: 'other', label: category, color: '#adb5bd' }
}

export const categoryOrder = [
  'alkali',
  'alkaline',
  'transition',
  'post-transition',
  'metalloid',
  'nonmetal',
  'noble',
  'lanthanide',
  'actinide',
  'unknown',
] as const

export const categories: CategoryInfo[] = [
  { key: 'alkali', label: 'Alkali metal', color: '#ff6b6b' },
  { key: 'alkaline', label: 'Alkaline earth', color: '#ffb347' },
  { key: 'transition', label: 'Transition metal', color: '#4dabf7' },
  { key: 'post-transition', label: 'Post-transition', color: '#38d9a9' },
  { key: 'metalloid', label: 'Metalloid', color: '#a9e34b' },
  { key: 'nonmetal', label: 'Reactive nonmetal', color: '#63e6be' },
  { key: 'noble', label: 'Noble gas', color: '#b197fc' },
  { key: 'lanthanide', label: 'Lanthanide', color: '#f06595' },
  { key: 'actinide', label: 'Actinide', color: '#ffa8a8' },
  { key: 'unknown', label: 'Unknown', color: '#8b93a7' },
]

export function protonsOf(element: ElementData): number {
  return element.number
}

export function neutronsOf(element: ElementData): number {
  return Math.max(0, Math.round(element.atomic_mass) - element.number)
}

export function massNumber(element: ElementData): number {
  return element.number + neutronsOf(element)
}

export function formatMassShort(mass: number): string {
  if (!Number.isFinite(mass)) return ''
  const text = mass >= 100 ? mass.toFixed(1) : mass.toFixed(2)
  return text.replace(/\.0+$/, '').replace(/(\.\d*?[1-9])0+$/, '$1').replace(/\.$/, '')
}

export function formatValue(value: number | null | undefined, unit = ''): string {
  if (value === null || value === undefined || Number.isNaN(value)) return '—'
  const formatted = Math.abs(value) >= 100 ? value.toFixed(1) : value.toFixed(2)
  return `${formatted.replace(/\.?0+$/, '')}${unit ? ` ${unit}` : ''}`
}
