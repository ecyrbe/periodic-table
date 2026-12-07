export type Lang = 'en' | 'fr' | 'de' | 'es'

export interface LanguageOption {
  code: Lang
  label: string
  flagUrl: string
}

const flagUrl = (code: string) =>
  `https://cdn.jsdelivr.net/gh/jdecked/twemoji@15.1.0/assets/svg/${code}.svg`

export const LANGUAGES: LanguageOption[] = [
  { code: 'en', label: 'English', flagUrl: flagUrl('1f1ec-1f1e7') },
  { code: 'fr', label: 'Français', flagUrl: flagUrl('1f1eb-1f1f7') },
  { code: 'de', label: 'Deutsch', flagUrl: flagUrl('1f1e9-1f1ea') },
  { code: 'es', label: 'Español', flagUrl: flagUrl('1f1ea-1f1f8') },
]

export interface Messages {
  brandSubtitle: string
  searchPlaceholder: string
  searchAria: string
  clearSearch: string
  introKicker: string
  hintDefault: string
  hintMatches: (count: number) => string
  categoriesTitle: string
  resetFilter: string
  tableAria: string
  categories: Record<string, string>
  phases: Record<string, string>
  element: string
  protons: string
  neutrons: string
  electrons: string
  dragHint: string
  valence: string
  valenceOnly: string
  showAllShells: string
  atomicNumber: string
  periodLower: string
  blockLabel: (block: string) => string
  atomicProperties: string
  physicalProperties: string
  discovery: string
  quickMass: string
  quickPhase: string
  quickShells: string
  quickElectronegativity: string
  rows: {
    atomicNumber: string
    atomicMass: string
    electronConfig: string
    electronsPerShell: string
    electronegativity: string
    ionizationEnergy: string
    electronAffinity: string
    block: string
    group: string
    period: string
    phaseAtStp: string
    appearance: string
    meltingPoint: string
    boilingPoint: string
    density: string
    discoveredBy: string
    namedBy: string
    source: string
  }
  unknown: string
  enterFullscreen: string
  exitFullscreen: string
  fullscreen: string
  closeDetails: string
  preparingAtom: string
  loadingAtom: string
  cellAria: (name: string, symbol: string, number: number) => string
  footerBuilt: string
  footerData: string
  themeToLight: string
  themeToDark: string
  languageLabel: string
}

const en: Messages = {
  brandSubtitle: 'Interactive Periodic Table',
  searchPlaceholder: 'Search by name, symbol or number…',
  searchAria: 'Search elements',
  clearSearch: 'Clear search',
  introKicker: '118 elements · one table',
  hintDefault: 'Use arrow keys to navigate · select any element to explore its atom in 3D.',
  hintMatches: (count) => `${count} match${count === 1 ? '' : 'es'} — press Enter to inspect`,
  categoriesTitle: 'Categories',
  resetFilter: 'Reset filter',
  tableAria:
    'Periodic table of the elements. Use the arrow keys to move between elements and press Enter to open details.',
  categories: {
    alkali: 'Alkali metal',
    alkaline: 'Alkaline earth',
    transition: 'Transition metal',
    'post-transition': 'Post-transition',
    metalloid: 'Metalloid',
    nonmetal: 'Reactive nonmetal',
    noble: 'Noble gas',
    lanthanide: 'Lanthanide',
    actinide: 'Actinide',
    unknown: 'Unknown',
  },
  phases: { Solid: 'Solid', Liquid: 'Liquid', Gas: 'Gas' },
  element: 'Element',
  protons: 'protons',
  neutrons: 'neutrons',
  electrons: 'electrons',
  dragHint: 'Drag to rotate · scroll to zoom',
  valence: 'Valence',
  valenceOnly: 'Show valence shell only',
  showAllShells: 'Show all shells',
  atomicNumber: 'Atomic number',
  periodLower: 'period',
  blockLabel: (block) => `${block}-block`,
  atomicProperties: 'Atomic properties',
  physicalProperties: 'Physical properties',
  discovery: 'Discovery',
  quickMass: 'Atomic mass',
  quickPhase: 'Phase at STP',
  quickShells: 'Electron shells',
  quickElectronegativity: 'Electronegativity',
  rows: {
    atomicNumber: 'Atomic number',
    atomicMass: 'Atomic mass',
    electronConfig: 'Electron configuration',
    electronsPerShell: 'Electrons per shell',
    electronegativity: 'Electronegativity (Pauling)',
    ionizationEnergy: 'First ionization energy',
    electronAffinity: 'Electron affinity',
    block: 'Block',
    group: 'Group',
    period: 'Period',
    phaseAtStp: 'Phase at STP',
    appearance: 'Appearance',
    meltingPoint: 'Melting point',
    boilingPoint: 'Boiling point',
    density: 'Density',
    discoveredBy: 'Discovered by',
    namedBy: 'Named by',
    source: 'Source',
  },
  unknown: 'Unknown',
  enterFullscreen: 'Enter full screen',
  exitFullscreen: 'Exit full screen',
  fullscreen: 'Full screen',
  closeDetails: 'Close details',
  preparingAtom: 'Preparing 3D atom…',
  loadingAtom: 'Loading atom visualization',
  cellAria: (name, symbol, number) =>
    `${name}, symbol ${symbol}, atomic number ${number}`,
  footerBuilt: 'Built with React & Three.js',
  footerData: 'Element data via Bowserinator JSON, Wikipedia & Wikidata',
  themeToLight: 'Switch to light mode',
  themeToDark: 'Switch to dark mode',
  languageLabel: 'Change language',
}

const fr: Messages = {
  brandSubtitle: 'Tableau périodique interactif',
  searchPlaceholder: 'Rechercher par nom, symbole ou numéro…',
  searchAria: 'Rechercher des éléments',
  clearSearch: 'Effacer la recherche',
  introKicker: '118 éléments · un tableau',
  hintDefault:
    'Utilisez les flèches pour naviguer · sélectionnez un élément pour explorer son atome en 3D.',
  hintMatches: (count) =>
    `${count} résultat${count === 1 ? '' : 's'} — appuyez sur Entrée pour inspecter`,
  categoriesTitle: 'Catégories',
  resetFilter: 'Réinitialiser le filtre',
  tableAria:
    'Tableau périodique des éléments. Utilisez les flèches pour vous déplacer et Entrée pour ouvrir les détails.',
  categories: {
    alkali: 'Métal alcalin',
    alkaline: 'Alcalino-terreux',
    transition: 'Métal de transition',
    'post-transition': 'Post-transition',
    metalloid: 'Métalloïde',
    nonmetal: 'Non-métal réactif',
    noble: 'Gaz noble',
    lanthanide: 'Lanthanide',
    actinide: 'Actinide',
    unknown: 'Inconnu',
  },
  phases: { Solid: 'Solide', Liquid: 'Liquide', Gas: 'Gaz' },
  element: 'Élément',
  protons: 'protons',
  neutrons: 'neutrons',
  electrons: 'électrons',
  dragHint: 'Faites glisser pour tourner · molette pour zoomer',
  valence: 'Valence',
  valenceOnly: 'Afficher uniquement la couche de valence',
  showAllShells: 'Afficher toutes les couches',
  atomicNumber: 'Numéro atomique',
  periodLower: 'période',
  blockLabel: (block) => `bloc ${block}`,
  atomicProperties: 'Propriétés atomiques',
  physicalProperties: 'Propriétés physiques',
  discovery: 'Découverte',
  quickMass: 'Masse atomique',
  quickPhase: 'Phase à TPN',
  quickShells: 'Couches électroniques',
  quickElectronegativity: 'Électronégativité',
  rows: {
    atomicNumber: 'Numéro atomique',
    atomicMass: 'Masse atomique',
    electronConfig: 'Configuration électronique',
    electronsPerShell: 'Électrons par couche',
    electronegativity: 'Électronégativité (Pauling)',
    ionizationEnergy: "Première énergie d'ionisation",
    electronAffinity: 'Affinité électronique',
    block: 'Bloc',
    group: 'Groupe',
    period: 'Période',
    phaseAtStp: 'Phase à TPN',
    appearance: 'Aspect',
    meltingPoint: 'Point de fusion',
    boilingPoint: "Point d'ébullition",
    density: 'Masse volumique',
    discoveredBy: 'Découvert par',
    namedBy: 'Nommé par',
    source: 'Source',
  },
  unknown: 'Inconnu',
  enterFullscreen: 'Passer en plein écran',
  exitFullscreen: 'Quitter le plein écran',
  fullscreen: 'Plein écran',
  closeDetails: 'Fermer les détails',
  preparingAtom: "Préparation de l'atome 3D…",
  loadingAtom: "Chargement de la visualisation de l'atome",
  cellAria: (name, symbol, number) =>
    `${name}, symbole ${symbol}, numéro atomique ${number}`,
  footerBuilt: 'Réalisé avec React et Three.js',
  footerData: 'Données des éléments via Bowserinator JSON, Wikipédia et Wikidata',
  themeToLight: 'Activer le mode clair',
  themeToDark: 'Activer le mode sombre',
  languageLabel: 'Changer de langue',
}

const de: Messages = {
  brandSubtitle: 'Interaktives Periodensystem',
  searchPlaceholder: 'Nach Name, Symbol oder Nummer suchen…',
  searchAria: 'Elemente durchsuchen',
  clearSearch: 'Suche löschen',
  introKicker: '118 Elemente · eine Tabelle',
  hintDefault:
    'Mit den Pfeiltasten navigieren · ein Element wählen, um sein Atom in 3D zu erkunden.',
  hintMatches: (count) => `${count} Treffer — mit Enter öffnen`,
  categoriesTitle: 'Kategorien',
  resetFilter: 'Filter zurücksetzen',
  tableAria:
    'Periodensystem der Elemente. Mit den Pfeiltasten navigieren und Enter drücken, um Details zu öffnen.',
  categories: {
    alkali: 'Alkalimetall',
    alkaline: 'Erdalkalimetall',
    transition: 'Übergangsmetall',
    'post-transition': 'Nachübergangsmetall',
    metalloid: 'Halbmetall',
    nonmetal: 'Reaktives Nichtmetall',
    noble: 'Edelgas',
    lanthanide: 'Lanthanid',
    actinide: 'Actinid',
    unknown: 'Unbekannt',
  },
  phases: { Solid: 'Fest', Liquid: 'Flüssig', Gas: 'Gas' },
  element: 'Element',
  protons: 'Protonen',
  neutrons: 'Neutronen',
  electrons: 'Elektronen',
  dragHint: 'Ziehen zum Drehen · scrollen zum Zoomen',
  valence: 'Valenz',
  valenceOnly: 'Nur die Valenzschale anzeigen',
  showAllShells: 'Alle Schalen anzeigen',
  atomicNumber: 'Ordnungszahl',
  periodLower: 'Periode',
  blockLabel: (block) => `${block}-Block`,
  atomicProperties: 'Atomare Eigenschaften',
  physicalProperties: 'Physikalische Eigenschaften',
  discovery: 'Entdeckung',
  quickMass: 'Atommasse',
  quickPhase: 'Aggregatzustand',
  quickShells: 'Elektronenschalen',
  quickElectronegativity: 'Elektronegativität',
  rows: {
    atomicNumber: 'Ordnungszahl',
    atomicMass: 'Atommasse',
    electronConfig: 'Elektronenkonfiguration',
    electronsPerShell: 'Elektronen pro Schale',
    electronegativity: 'Elektronegativität (Pauling)',
    ionizationEnergy: 'Erste Ionisierungsenergie',
    electronAffinity: 'Elektronenaffinität',
    block: 'Block',
    group: 'Gruppe',
    period: 'Periode',
    phaseAtStp: 'Phase bei Normbedingungen',
    appearance: 'Aussehen',
    meltingPoint: 'Schmelzpunkt',
    boilingPoint: 'Siedepunkt',
    density: 'Dichte',
    discoveredBy: 'Entdeckt von',
    namedBy: 'Benannt von',
    source: 'Quelle',
  },
  unknown: 'Unbekannt',
  enterFullscreen: 'Vollbild öffnen',
  exitFullscreen: 'Vollbild beenden',
  fullscreen: 'Vollbild',
  closeDetails: 'Details schließen',
  preparingAtom: '3D-Atom wird vorbereitet…',
  loadingAtom: 'Atomvisualisierung wird geladen',
  cellAria: (name, symbol, number) =>
    `${name}, Symbol ${symbol}, Ordnungszahl ${number}`,
  footerBuilt: 'Erstellt mit React & Three.js',
  footerData: 'Elementdaten via Bowserinator JSON, Wikipedia & Wikidata',
  themeToLight: 'Zum hellen Modus wechseln',
  themeToDark: 'Zum dunklen Modus wechseln',
  languageLabel: 'Sprache ändern',
}

const es: Messages = {
  brandSubtitle: 'Tabla periódica interactiva',
  searchPlaceholder: 'Buscar por nombre, símbolo o número…',
  searchAria: 'Buscar elementos',
  clearSearch: 'Borrar búsqueda',
  introKicker: '118 elementos · una tabla',
  hintDefault:
    'Usa las flechas para navegar · selecciona un elemento para explorar su átomo en 3D.',
  hintMatches: (count) =>
    `${count} resultado${count === 1 ? '' : 's'} — pulsa Enter para inspeccionar`,
  categoriesTitle: 'Categorías',
  resetFilter: 'Restablecer filtro',
  tableAria:
    'Tabla periódica de los elementos. Usa las flechas para moverte y Enter para abrir los detalles.',
  categories: {
    alkali: 'Metal alcalino',
    alkaline: 'Alcalinotérreo',
    transition: 'Metal de transición',
    'post-transition': 'Post-transición',
    metalloid: 'Metaloide',
    nonmetal: 'No metal reactivo',
    noble: 'Gas noble',
    lanthanide: 'Lantánido',
    actinide: 'Actínido',
    unknown: 'Desconocido',
  },
  phases: { Solid: 'Sólido', Liquid: 'Líquido', Gas: 'Gas' },
  element: 'Elemento',
  protons: 'protones',
  neutrons: 'neutrones',
  electrons: 'electrones',
  dragHint: 'Arrastra para girar · desplaza para hacer zoom',
  valence: 'Valencia',
  valenceOnly: 'Mostrar solo la capa de valencia',
  showAllShells: 'Mostrar todas las capas',
  atomicNumber: 'Número atómico',
  periodLower: 'período',
  blockLabel: (block) => `bloque ${block}`,
  atomicProperties: 'Propiedades atómicas',
  physicalProperties: 'Propiedades físicas',
  discovery: 'Descubrimiento',
  quickMass: 'Masa atómica',
  quickPhase: 'Fase a TPE',
  quickShells: 'Capas electrónicas',
  quickElectronegativity: 'Electronegatividad',
  rows: {
    atomicNumber: 'Número atómico',
    atomicMass: 'Masa atómica',
    electronConfig: 'Configuración electrónica',
    electronsPerShell: 'Electrones por capa',
    electronegativity: 'Electronegatividad (Pauling)',
    ionizationEnergy: 'Primera energía de ionización',
    electronAffinity: 'Afinidad electrónica',
    block: 'Bloque',
    group: 'Grupo',
    period: 'Período',
    phaseAtStp: 'Fase a TPE',
    appearance: 'Apariencia',
    meltingPoint: 'Punto de fusión',
    boilingPoint: 'Punto de ebullición',
    density: 'Densidad',
    discoveredBy: 'Descubierto por',
    namedBy: 'Nombrado por',
    source: 'Fuente',
  },
  unknown: 'Desconocido',
  enterFullscreen: 'Pantalla completa',
  exitFullscreen: 'Salir de pantalla completa',
  fullscreen: 'Pantalla completa',
  closeDetails: 'Cerrar detalles',
  preparingAtom: 'Preparando el átomo 3D…',
  loadingAtom: 'Cargando visualización del átomo',
  cellAria: (name, symbol, number) =>
    `${name}, símbolo ${symbol}, número atómico ${number}`,
  footerBuilt: 'Creado con React y Three.js',
  footerData: 'Datos de los elementos vía Bowserinator JSON, Wikipedia y Wikidata',
  themeToLight: 'Cambiar al modo claro',
  themeToDark: 'Cambiar al modo oscuro',
  languageLabel: 'Cambiar idioma',
}

export const messages: Record<Lang, Messages> = { en, fr, de, es }

export function isLang(value: string | null): value is Lang {
  return value === 'en' || value === 'fr' || value === 'de' || value === 'es'
}
