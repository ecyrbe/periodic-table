# Elementa

An interactive periodic table with 3D atoms, hover previews, and a multilingual interface.

**Live demo:** https://ecyrbe.github.io/periodic-table/

## Screenshots

### Hover preview

Explore key facts for any element without opening it.

![Periodic table with Carbon hover preview](docs/screenshots/table-carbon-preview.png)

### Element window

Open an element to explore its properties and 3D atom.

![Carbon detail window](docs/screenshots/carbon-window.png)

### Full-screen 3D atom

Rotate, zoom, toggle the valence shell, and watch the nucleus move.

![Carbon 3D atom in full screen](docs/screenshots/carbon-3d-fullscreen.png)

## Features

- All 118 elements with categories, properties, and localized data.
- Hover previews with a description, key stats, and category colors.
- Interactive 3D atoms built with Three.js, including a valence-only view and animated nucleons.
- English, French, German, and Spanish UI with automatic browser-language detection.
- Dark and light themes, search and category filters, keyboard navigation, and fullscreen views.
- Animated shared-element transitions between the table and detail window.

## Development

```bash
npm install
npm run dev
```

Build and preview the production bundle:

```bash
npm run build
npm run preview
```

Lint:

```bash
npm run lint
```

## Tech stack

React 19, TypeScript, Vite, Three.js, @react-three/fiber, @react-three/drei, and lucide-react.

## Data

Element data comes from the [Bowserinator periodic-table JSON](https://github.com/Bowserinator/Periodic-Table-JSON). Localized element names and descriptions use Wikipedia and Wikidata.

## License

[MIT](LICENSE) © Elementa contributors
