# Theme — extracted from https://tlsprc.org/

Inspected 2026-12-30 by fetching the homepage HTML/CSS and counting colour usage.

| Token | Hex | Source on tlsprc.org |
| --- | --- | --- |
| `--color-primary` | `#1E3A8A` | `rgb(30, 58, 138)` — most-used brand colour (55 occurrences); button backgrounds and borders |
| `--color-primary-dark` | `#243474` | `rgb(36, 52, 116)` — darker navy variant (9 occurrences) |
| `--color-accent` | `#39A3D1` | `rgb(57, 163, 209)` — secondary sky blue (11 occurrences) |
| `--color-accent-bright` | `#03A9F4` | `#03A9F4` hex occurrences (12) |

Neutrals were chosen for accessible contrast against the primary:
ink `#16233F`, muted text `#46536B`, paper background `#FAF8F3`, surface `#FFFFFF`.

Contrast notes:
- White on `#1E3A8A`: passes WCAG AA/AAA for normal text.
- `#1E3A8A` on `#FAF8F3` / white: passes WCAG AA/AAA.
- `#39A3D1` is used decoratively / for large accents only, not for small body text.
