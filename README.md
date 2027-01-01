# Hyponitic Rotation

[Live demo](https://gustavovitors.github.io/hyponitic-rotation/) · [Source code](https://github.com/GustavoVitorS/hyponitic-rotation) · [Project gallery](https://github.com/GustavoVitorS/Animations-made-with-javascript)

Drag to tilt a rotating geometric iris. Tap to change the blade alignment.

[![Hyponitic Rotation in a desktop browser](docs/current.jpg)](https://gustavovitors.github.io/hyponitic-rotation/)

## V2 — Interaction

Nested rotating polygons form an aperture. Neighboring layers drift out of alignment, revealing alternating light and dark faces.

| Control | Result |
| --- | --- |
| **Lâminas** | Polygon sides |
| Pause button | Pause or resume playback |
| Chevron or **H** | Hide or show the controls |
| **Space** | Pause or resume when the canvas has focus |

The scene starts as soon as the page loads. Use the arrow keys with the slider selected for fine adjustments. The controls are in Brazilian Portuguese.

## Mobile view

<img src="docs/mobile.jpg" width="260" alt="Hyponitic Rotation in a portrait viewport">

## Previous version

![Earlier Hyponitic Rotation rendering](docs/previous.jpg)

## Run locally

Open `index.html` directly, or start a local server with Python 3.

```bash
git clone https://github.com/GustavoVitorS/hyponitic-rotation.git
cd hyponitic-rotation
python3 -m http.server 8765 --bind 127.0.0.1
```

Visit [localhost:8765](http://localhost:8765/).

## Implementation

- `index.html` contains the canvas and playback controls.
- `style.css` adapts the interface to the viewport and mobile safe areas.
- `script.js` draws the scene with Canvas 2D and handles pointer input and playback.
- `docs/` contains captures of the previous version and the current desktop and mobile views.

Built with HTML, CSS and vanilla JavaScript by [Gustavo Vitor](https://github.com/GustavoVitorS). No build step or external runtime libraries are required.
