# Luna's Club 🌙 — 1st Birthday Edition

A handcrafted, static birthday gift for Luna. The welcome and birthday finale use quieter, more personal language and softer editorial typography, while preserving the original Luna SVG rig, wardrobe, games, sound engine, and interactions.

## Publish to GitHub Pages

1. Extract this ZIP.
2. Upload **the contents** of this folder to the root of the `Luna-s-Club` repository (not the containing folder).
3. Confirm `photos/` is beside `index.html` and contains `peek.jpg`, `pot-peek.webp`, `kitten.jpg`, `bw.jpg`, `mouse.jpg`, `stare.jpg`, `hearts.jpg`, and `owner.jpg`.
4. Commit the files to the branch configured for GitHub Pages (`main`, if that is your current setting).
5. Wait for the Pages deployment to finish, then test `https://cournel046.github.io/Luna-s-Club/photos/peek.jpg`.

## Kept intact

- `luna-rig.js` — original spring/IK SVG animation rig (unmodified).
- `wardrobe.js` — 62-item dress-up catalogue.
- `bgm.js` and `fx.js` — audio and effects engines.
- Existing route IDs, buttons, game IDs, cake controls, and event hooks.

## Notes

- No build step, framework, or external CDN is required.
- Serve locally with `python -m http.server 8000` from this folder.
- Microphone candle blowing requires a secure context (HTTPS or localhost) and permission. Swipe/tap remains available as a fallback.
- The Star Map photo card has an in-page fallback if a photo URL cannot be loaded.

## Maintenance release — 27 December 2026
- Refined the 12-candle row inset so the outer candles sit within the top tier.
- Made the automatic candle-blow sequence cancellable on relight and route changes.
- Added explicit lifecycle cleanup for dynamically created Treat Catch cat rigs.
- Prevented background music from restarting after the user explicitly turns it off during the birthday song.
- Added pointer-cancel/blur cleanup for candle swipe gestures.
- See `QA-REPORT.md` for the changes and validation limits.
