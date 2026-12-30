# Photos

Drop original photographs here, then run `npm run prepare:photos`.
This copies + optimises them into `public/photos/` as kebab-case WebP files and regenerates `src/data/photos.json` (exact-duplicate files are skipped; originals here are never modified).

No visible captions are used. `src/data/photos.json` entries carry only `slug`, `src`, `width`, `height`, and accessible `alt` text; hand-edited alt text is preserved by slug on re-runs.
