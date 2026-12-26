# Contributing to Tanglish Caption Studio

Nandri for helping! This project stays **free, private and offline-first** — please keep contributions in that spirit: no uploads, no tracking, no accounts, no required API keys, no heavy dependencies.

## Easiest first contribution: dictionary words

If a common Tanglish word converts to the wrong Tamil:

1. Open `js/transliterate.js` and add the word to the `DICTIONARY` object, e.g. `'eppadi': 'எப்படி'`.
2. Add or update a check in `tests/run-tests.js` if it covers a common case.
3. Run `node tests/run-tests.js` — all tests must pass.
4. Open a pull request explaining the word and example sentence.

Tanglish spelling varies (`eppadi` / `epdi` / `eppadhi`) — adding common spelling variants of the same word is welcome.

## Code contributions

- Plain HTML/CSS/JS only. No build step, no frameworks, no npm dependencies for the app itself.
- Keep it mobile-first with big touch targets; test at ~360px width.
- UI labels: Tanglish first, English where clearer.
- Pure logic goes in `js/transliterate.js` or `js/captions.js` (they must keep working in both browser and Node); DOM code goes in `js/app.js`.
- Every behaviour change needs a test in `tests/run-tests.js` where practical.

## Bug reports

Please include: your Tanglish input, the Tamil output you got, the Tamil you expected, and your browser/phone. A screenshot helps for layout bugs.

## What we won't merge

- Anything that sends user scripts to a server
- Analytics/tracking, ads, or paywalls
- Fake engagement features (auto-stars, view bots, etc.)

## Maintainer workflow

Issues and PRs are triaged by the maintainer. Small dictionary PRs are usually merged quickly; bigger features — open an issue first so we can agree on scope.
