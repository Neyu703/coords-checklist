# coords-checklist

Statische Seite (`app.js`, `index.html`), Daten werden per Workflow aktualisiert.

## Commits

Jeder Commit endet mit einem `Tags:`-Trailer (`Tags: <typ>, <bereich>, …`, siehe smart-commit). Erlaubte Bereiche, nach Gruppen:

- **Seite:** `checkliste` (app.js, index.html), `daten` (data.json, scripts/update_data.py), `design` (style.css, base.css, Icons), `offline` (sw.js, manifest)
- **Sonstiges:** `build` (sync-react-lib, Pages), `docs`

Commit-Tags: checkliste, daten, design, offline, build, docs

Typen (erster Wert) und Format: `~/.claude/skills/smart-commit/MESSAGE-FORMAT.md`.
