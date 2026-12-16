# Spiral Journal

An unofficial, browser-based Wizard101 tracker. Keep separate quest and badge progress for multiple wizards, follow story branches, and export or restore your progress with a JSON backup. No game login, backend, or automatic sync.

[Open Spiral Journal](https://jpluker.github.io/SpiralJournal/app/) · progress is stored in your browser.

## Run locally

Serve the static app with Python 3:

```sh
python3 -m http.server 8000 --directory docs
```

Open http://localhost:8000/app/. Once **Settings** says the offline copy is ready, the app can reopen without a connection. To host elsewhere, serve `docs/` on HTTPS. GitHub Pages serves `main:/docs`; `docs/app/` is the only app source.

## Tests

Node.js 20 or later, with no package installation needed:

```sh
for test in tests/*.cjs; do node "$test" || exit; done
```

## Catalog and credits

This is a manual journal, not a live in-game tracker. Catalog gaps and unverified routes are noted in `docs/`. The expanded badge entries link to the source for requirements. Please don’t include game files or personal journal data in issue reports.

Wizard101 belongs to KingsIsle Entertainment. Spiral Journal is an unofficial fan project and is not endorsed by or affiliated with KingsIsle. The public source does not contain official game artwork, private hosting configuration, or journal backups.
