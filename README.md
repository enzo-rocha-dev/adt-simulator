# ADT Simulator - Visual Data Structures and Graph Algorithms

![HTML5](https://img.shields.io/badge/HTML5-555?logo=html5&logoColor=white) ![CSS3](https://img.shields.io/badge/CSS3-555?logo=css&logoColor=white) ![JavaScript](https://img.shields.io/badge/JavaScript-555?logo=javascript&logoColor=white) ![GitHub Pages](https://img.shields.io/badge/GitHub%20Pages-555?logo=github&logoColor=white)

**Live demo:** https://enzo-rocha-dev.github.io/adt-simulator/

## Goal

ADT Simulator is a browser tool for studying abstract data types. You build a structure, run an operation and watch it step by step, with every decision recorded in a history panel.

| Structure | What you can do |
| --- | --- |
| **Binary search tree** | Insert, delete, search, and traverse (pre-order, in-order, post-order, level-order). |
| **AVL tree** | Same operations, with balance factors and rotations logged. |
| **m-way search tree** | Insert and search, with order m from 2 to 10. |
| **Graph** | Directed or undirected, weighted or not; BFS, DFS, Dijkstra and Bellman-Ford. |

Other features:

- A Home tab that explains how to use the simulator.
- Animation with adjustable speed.
- Draggable nodes, zoom and panning.
- Editable Mermaid-style text: copy it, change it and apply it back.
- SVG export of the diagram.
- Light and dark themes, following the system setting.

## Technologies

HTML, CSS and vanilla JavaScript. No framework, no build step and no dependencies to install. Fonts and icons are loaded from Google Fonts and Bootstrap Icons (jsDelivr).

## Getting started

```bash
git clone https://github.com/enzo-rocha-dev/adt-simulator.git
cd adt-simulator
```

## Running locally

Open `index.html` in your browser. To serve it over HTTP instead:

```bash
python -m http.server 8000
```

Then go to **http://localhost:8000**.

## Deployment

GitHub Pages is deployed by the workflow in `.github/workflows/pages.yml` on every push to `main`. In the repository, set Settings > Pages > Source to GitHub Actions.

## Structure

```
index.html           page markup
css/                 design tokens, layout and one file per component
js/config.js         author and repository data
js/algorithms.js     data structures, searches and traversals
js/render.js         layout, SVG drawing and Mermaid text
js/app.js            controls and events
js/theme.js          light and dark themes
js/main.js           header and footer data
.github/workflows/   GitHub Pages deployment
```

## License

MIT. See [LICENSE](LICENSE).
