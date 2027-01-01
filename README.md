# coords-checklist

Offline-capable checklist of Pokémon stamp rally spots with coordinates, in German.

**<https://neyu703.github.io/coords-checklist/>**

## What you can do

- Tick off visited spots; the progress stays in your browser.
- Filter by rally or by prefecture (Poké Lids) and jump to the next open spot.
- Copy a backup of your progress and restore it on another device.
- Add the page to the home screen and use it offline.

## How it works

A static page without a build step: `index.html`, `app.js`, `style.css`, `base.css`, `data.json` and the service worker `sw.js`.

- **Data:** a daily workflow runs `scripts/update_data.py`, which appends new spots from the rally feed to `data.json` on the `release` branch. Entries are never removed or renumbered, because saved progress refers to their numbers.
- **Deployment:** a push to `develop` is merged into `release`, and `release` is published with GitHub Pages.
- **`base.css`:** a copy from `@neyu703/react-lib` (a private package). After raising its version, run `pnpm run sync:react-lib` and commit the copy.

To try it locally, serve the folder over HTTP, for example `python3 -m http.server`; opening `index.html` as a file does not work.

## Licence

See [LICENSE](LICENSE) and [THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md).
