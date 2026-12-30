# Metronome

A metronome by bitScribbles, with no ads, no sign-up and just a good click: 40–240 BPM, tap tempo, five time signatures, accent on beat one, light and dark modes. Free, and works offline.

Live at **https://metronome.bitscribbles.com**, a Cloudflare Worker that serves this repository's files as they are from `main` — there is no build step on Cloudflare.

## What's where

| Path | What it is |
|---|---|
| `index.html` | The page: fonts, styles, loads `app.js`, registers the service worker |
| `src/app.jsx` | **The app's source** (React). Edit this. |
| `src/count.js` | The monthly count: what it sends, and where it asks first. Tests: `node --test checks/count.test.mjs` |
| `app.js` | Built from `src/app.jsx` — the file browsers actually run. Commit it with every change. |
| `sw.js` | Service worker: saves the app so it opens offline (network first, saved copy as fallback) |
| `fonts/` | Self-hosted Space Grotesk, Inter, JetBrains Mono and Caveat (SIL OFL, `fonts/OFL.txt`) |
| `licenses.txt` | Written by `npm run build`: every open-source package in `app.js` with its full licence, and the fonts' licence. Linked from About → Credits. |
| `manifest.json`, `*.png` | Install details and icons |
| `share.png` | The picture a link to Metronome shows when it's sent to someone (the `og:` lines in `index.html`). Never cached offline. |
| `clips/` | The iPhone install clips (Safari and Chrome) and their stills, shown in the welcome. Never cached offline (`sw.js` skips them). From the "Metronome Install Clips" artifact; how to show them: `claude/platform/install-clips/README.md` in the Project. |
| `design/` | Icon source (`metronome-icon.svg`) and `make-icons.py`, which rebuilds every icon size |
| `build/` | Build tools (esbuild, React, axe-core). Kept out of the repo root so Cloudflare serves the site as plain files. |
| `checks/check.py` | Browser checks: tap tempo, keyboard, screen wake, offline, the welcome on each device path, accessibility (axe) in both themes |

## Making a change

```sh
cd build
npm install          # once
# edit ../src/app.jsx
npm run build        # writes ../app.js
npm run check        # optional: runs checks/check.py (needs Python Playwright + Chromium)
```

Commit `src/app.jsx` **and** `app.js` together.

## Releasing

Changes go on a branch and a pull request; merging to `main` publishes.

1. Bump `VERSION` in `src/app.jsx` (shown in the app and in About) and `CACHE` in `sw.js` to match. Fixes bump the last number, features the middle.
2. Add an entry to `CHANGELOG.md`.
3. `npm run build`, commit, push the branch, open the pull request.

iPhone keeps an old Home Screen icon until it is removed and re-added; the app itself updates on the next open while online.

## Licence

MIT — see `LICENSE`. The names "Metronome" and "bitScribbles" and the logos aren't covered by it.

`app.js` includes React, React DOM and scheduler (MIT); the fonts are under the SIL Open Font License. `licenses.txt`, rebuilt by `npm run build` from esbuild's record of what it bundled, has each one's full licence and is linked from About → Credits. The clicks are synthesised in the browser; there are no sound files.
