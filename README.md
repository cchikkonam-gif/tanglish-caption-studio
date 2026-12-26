<p align="center">
  <img src="assets/banner.svg" alt="Tanglish Caption Studio by Danger — Tanglish-la script ezhudhu, Tamil caption ready" width="100%">
</p>

<h1 align="center">Tanglish Caption Studio</h1>

<p align="center">
  <strong>Tanglish-la script ezhudhu. Tamil caption ready.</strong> 🎬<br>
  <sub>by <strong>Danger — Full Stack Developer</strong> · free tools for Tamil creators</sub>
</p>

<p align="center">
  <a href="https://github.com/cchikkonam-gif/tanglish-caption-studio/actions/workflows/test.yml"><img alt="Tests" src="https://github.com/cchikkonam-gif/tanglish-caption-studio/actions/workflows/test.yml/badge.svg"></a>
  <a href="LICENSE"><img alt="License: MIT" src="https://img.shields.io/badge/License-MIT-orange.svg"></a>
  <img alt="Free" src="https://img.shields.io/badge/Free-forever-ff7a1a">
  <img alt="Offline" src="https://img.shields.io/badge/Works-offline-0b0b10">
  <img alt="No uploads" src="https://img.shields.io/badge/No%20uploads-private-0b0b10">
  <img alt="Android" src="https://img.shields.io/badge/Android-PWA-ff7a1a">
  <img alt="iOS" src="https://img.shields.io/badge/iOS-PWA-0b0b10">
  <img alt="Version" src="https://img.shields.io/badge/version-v1.1.0-ff7a1a">
</p>

A free, private, offline web tool that turns a Tanglish script (Tamil written in Roman script) into editable Tamil captions for Shorts, Reels, class videos and YouTube — with timing, a 9:16 preview, and SRT/VTT export.

> Vanakkam nanba! Indha tool Tamil creators, students, teachers ellarukkum. Script-a Tanglish-la paste pannunga, Tamil captions ready aagidum. Upload illa, account illa, API key illa — ellame unga browser-laye run aagum.

## Why this exists

Many Tamil creators think and draft scripts in Tanglish because typing Tamil script on a phone is slow. Caption tools usually need uploads, accounts, paid plans, or they don't handle Tanglish at all. Tanglish Caption Studio is the opposite:

- **Free and open source** (MIT)
- **Private by design** — your script never leaves your device; there is no server, no tracking, no account
- **Works offline** — open the page once and it keeps working without internet
- **Phone-first** — big touch targets, designed for creators editing on mobile

## Features (v1.1)

- Paste a Tanglish script — one caption per line, or auto-split by sentences / word count
- Best-effort Tanglish → Tamil conversion (common-word dictionary of ~300 words + phonetic rules). **Output is fully editable** — conversion is a starting point, not a promise of perfection
- Per-caption editing, delete, re-convert, add caption
- Timing controls: start time, fixed seconds per caption **or** auto timing by words-per-second, gap between captions
- 9:16 phone preview (Shorts/Reels) with caption size, position (top/middle/bottom), highlight colour, background toggle, Tanglish/Tamil preview switch, and play-through preview using your timings
- Export: **Tamil .srt**, **Tanglish .srt**, **Tamil .vtt**, plain caption **.txt**, plus copy-to-clipboard buttons
- Sample script button so anyone can try it in one tap
- **Installable PWA on Android + iOS** — home-screen app, full offline use after first load (service worker app-shell cache)
- **Share export** via the native share sheet (Web Share API) — handy on iPhone where downloads can be awkward, with copy/download fallback

## How to use

1. Open `index.html` in any modern browser (or the hosted page, once deployed).
2. Paste your Tanglish script — one caption per line works best. Or press **Sample script podu**.
3. Press **Tamil captions ready pannu**.
4. Check each Tamil caption and fix any mistakes by typing directly in the box. Adjust timing if needed.
5. Download the **Tamil .srt** (or Tanglish .srt / .vtt) and import it into CapCut, Premiere Pro, YouTube, VLC, etc.

No installation, no build step, no dependencies.

## Install as an app (Android + iOS)

Live demo: https://cchikkonam-gif.github.io/tanglish-caption-studio/

- **Android (Chrome):** open the demo, tap **Install app** (or ⋮ menu → *Install app / Add to Home screen*).
- **iPhone/iPad (Safari):** open the demo, tap **Share** → **Add to Home Screen**. It then opens like an app and works offline.

Honest iOS notes: Apple does not allow a true install prompt, so Add to Home Screen is manual; iOS may clear cached data if the app is unused for a long time, and file downloads can be restricted — use **Share pannu** or copy export there.

## Run locally / develop

```bash
# just open the file…
open index.html

# …or serve it (nicer for testing on your phone over LAN)
python3 -m http.server 8000
# then visit http://localhost:8000

# run the tests (Node.js, no dependencies)
node tests/run-tests.js
```

Project structure:

```
index.html          page markup
styles.css          dark premium theme, orange accent, mobile-first
js/transliterate.js Tanglish -> Tamil (dictionary + phonetic rules)
js/captions.js      splitting, timing, SRT/VTT/TXT export (pure functions)
js/app.js           UI wiring (browser only)
tests/run-tests.js  dependency-free Node tests
assets/logo.svg     Danger branding logo (original SVG)
assets/banner.svg   README / social banner (original SVG)
manifest.webmanifest PWA manifest (Android + iOS install)
sw.js               service worker (offline app-shell cache)
```

## Known limits (honest list)

- Transliteration is **best-effort**. Tanglish spelling varies a lot (`eppadi` / `epdi`), and Tamil has sounds Tanglish can't distinguish (ட vs த, ண vs ந vs ன, ல vs ள vs ழ). Common words are dictionary-checked; rare words follow sound rules and may need a manual fix. That's why every caption is editable.
- Timing is estimated from your settings, not from actual audio. For frame-perfect sync, nudge timings in your editor.
- No speech-to-text and no video rendering — this tool makes caption files, your editor does the rest.
- PWA limits: iOS has no install prompt (manual Add to Home Screen), may evict offline cache after long disuse, and restricts some downloads (share/copy export is the fallback).

## Roadmap

- [ ] Bigger Tanglish dictionary, community-contributed words
- [ ] Import existing .srt and re-time it
- [ ] Caption style presets (karaoke highlight, word-by-word pop)
- [ ] Burned-in caption image export per caption
- [ ] Tamil → Tanglish reverse conversion
- [x] PWA install + full offline cache (v1.1, Android + iOS)
- [ ] Optional on-device speech-to-text experiments (still no uploads)

## Contributing

Dictionary additions are the easiest first contribution — if a common Tanglish word converts wrong, add it. See [CONTRIBUTING.md](CONTRIBUTING.md).

## About the maintainer — Danger

<p>
  <img src="assets/logo.svg" alt="Tanglish Caption Studio logo" width="72" align="left">
</p>

**Danger — Full Stack Developer** and Tamil AI video creator, building free, practical tools for Tamil
creators, students and teachers — the kind of tools he needed himself while
making Tamil Shorts, Reels and awareness videos on a phone.

Tanglish Caption Studio is built in that spirit: **mass look, simple use,
zero cost, full privacy.** No uploads, no accounts, no API keys — your script
never leaves your device.

Issues and pull requests are welcome. If you contribute, please keep the tool
free, private, offline-first and phone-friendly.

<br clear="left">

## License

[MIT](LICENSE) © Danger. Use it, fork it, build on it.
