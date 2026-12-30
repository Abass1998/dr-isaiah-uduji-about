# Theme — extracted from https://tlsprc.org/

Inspected 2026-12-30 by fetching the homepage HTML/CSS and counting colour usage,
then (second pass) parsing its inline `<style>` blocks (Thrive Visual Editor landing page)
for `@font-face`/Google Fonts imports and computed heading/body/button/nav rules.

## Colours

| Token | Hex | Source on tlsprc.org |
| --- | --- | --- |
| `--color-primary` | `#1E3A8A` | `rgb(30, 58, 138)` — most-used brand colour (55 occurrences); button backgrounds and borders |
| `--color-primary-dark` | `#243474` | `rgb(36, 52, 116)` — darker navy variant (9 occurrences) |
| `--color-accent` | `#39A3D1` | `rgb(57, 163, 209)` — secondary sky blue (11 occurrences) |
| `--color-accent-bright` | `#03A9F4` | `#03A9F4` hex occurrences (12) |

Neutrals were chosen for accessible contrast against the primary:
ink `#16233F`, muted text `#46536B`, paper background `#FAF8F3`, surface `#FFFFFF`.

Contrast notes:
- White on `#1E3A8A`: 10.36:1 — passes WCAG AA/AAA for normal text.
- `#1E3A8A` on `#FAF8F3`: 9.76:1 — passes WCAG AA/AAA.
- `#39A3D1` is used decoratively / for large accents only, not for small body text.

## Typography — exact fonts loaded by tlsprc.org

The church site loads three Google Fonts families via CSS `@import` in its
`tve_custom_style` block (exact URLs as found):

```css
@import url("//fonts.googleapis.com/css?family=Montserrat:400,500,700&subset=latin");
@import url("//fonts.googleapis.com/css?family=Roboto:400,500&subset=latin");
@import url("//fonts.googleapis.com/css?family=Open+Sans:400,700,300&subset=latin");
```

| Family | Weights loaded on tlsprc.org | Used here as |
| --- | --- | --- |
| **Open Sans** | 300, 400, 700 | `--font-body`, `--font-heading` |
| **Montserrat** | 400, 500, 700 | `--font-ui` (nav, buttons, eyebrows, labels) |
| **Roboto** | 400, 500 | `--font-accent` (loaded exactly as on tlsprc.org; site uses it for one bold 14px menu item) |

### Rhythm extracted from tlsprc.org (`#tcb_landing_page` base rules + Thrive element rules)

| Element | tlsprc.org rule |
| --- | --- |
| `p`, `li` (body text) | Open Sans 400, **18px**, `line-height: 1.5em`, colour `#3F3F3F` |
| `h1` | Open Sans 400, **50px**, `line-height: 1.3em` (`strong` → 700) |
| `h2` | Open Sans 400, **46px**, `line-height: 1.3em` |
| `h3` | Open Sans 400, **36px**, `line-height: 1.4em` |
| `h4` / `h5` / `h6` | Open Sans 400, 30px / 24px (lh 1.2em) / 20px |
| Thrive text elements | `font-family: var(--tve-font-family, Montserrat)` — Montserrat is the dominant element font; common size 18px, `line-height: 1.2em` |
| Buttons (`.tcb-button-link`) | `letter-spacing: 2px`, `line-height: 1.2em`, 18px base / 24px hero CTAs |
| Nav (`.tve_w_menu li > a`) | **16px**, `line-height: 2em`; one menu item is Roboto bold 14px, `letter-spacing: 1px` |

### How this site applies it

- `--font-body: 'Open Sans'` at 18px / 1.5 line-height; `--font-heading: 'Open Sans'`
  (h1 50px/1.3, h2 46px/1.3, h3 36px/1.4 on desktop, fluid below that; `strong` 700).
- `--font-ui: 'Montserrat'` for nav (16px), buttons (`letter-spacing: 2px`, lh 1.2),
  eyebrows, timeline dates and card labels — mirroring Thrive's Montserrat elements.
- `--font-accent: 'Roboto'` is defined from the same loaded family for parity.
- Loaded cleanly via one Google Fonts `css2` link with exactly the families/weights above.
