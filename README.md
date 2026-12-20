# ui-components — framework-free UI kit

[![tests](https://github.com/ziso96/ui-components/actions/workflows/tests.yml/badge.svg)](https://github.com/ziso96/ui-components/actions/workflows/tests.yml)

16 accessible UI components in plain HTML, CSS and JavaScript. Two files, `ui.css` and `ui.js`, no dependencies and no build step. Open `index.html` for the live gallery.

**Live demo:** [ziso96.github.io/ui-components/](https://ziso96.github.io/ui-components/)

![ui-components screenshot](docs/screenshot.png)

## Components

| Component | How to use |
|---|---|
| Tabs | `data-ui="tabs"`; arrow keys, Home and End |
| Accordion | `data-ui="accordion"`, add `data-single` for one open item |
| Modal | native `<dialog class="ui-modal">` and `data-ui-open="id"` |
| Toast | `UI.toast("Saved", { type: "success" })` |
| Tooltip | `data-tooltip="Text"` (CSS only) |
| Dropdown menu | `data-ui="dropdown"`; arrow keys and Esc; `ui:select` event |
| Lightbox gallery | `data-ui="lightbox"` around `<a href="big.jpg"><img></a>` |
| Pricing toggle | `data-ui="pricing"` with `data-monthly` / `data-yearly` |
| Animated counters | `data-ui="counter" data-to="420"` |
| Copy button | `data-copy="text"` or `data-copy-target="#id"` |
| Theme switch | `data-ui="theme"`; follows the system theme and remembers the choice |
| Scroll progress bar | `.ui-progress` |
| Back to top | `.ui-totop` |
| Hero slider | `sliders/hero-slider.html` |
| Card carousel | `sliders/card-carousel.html` |
| Services carousel (+ i18n) | `sliders/services-carousel*.html` |

## Quick start

```html
<link rel="stylesheet" href="assets/ui.css">
<script src="assets/ui.js" defer></script>
```

Components start automatically. After adding HTML dynamically, call `UI.init(container)`.

## Accessibility

- ARIA roles and states (`tablist`, `tab`, `aria-expanded`, `aria-controls`, `menu`, `role="status"` / `role="alert"`).
- Full keyboard support; focus returns to the trigger after closing.
- `prefers-reduced-motion` disables animations.
- Toast text is inserted as text, never as HTML.
- A toast does not disappear while the pointer or keyboard focus is on it.

## Theming

Every colour, radius and animation speed is a CSS variable (`--ui-accent`, `--ui-radius`, `--ui-speed`, …). Dark mode uses `:root[data-theme="dark"]`.

## Tests

```bash
npm install
npm test   # Vitest + jsdom
```

## License

[MIT](LICENSE)
