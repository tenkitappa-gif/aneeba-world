# Handoff notes — continue this project anywhere

This file exists so a new chat / new machine can pick this project up without losing context.
Read this first, then open `README.md`.

## What this is

A premium, editorial-style personal website for **Aneeba** — photographs, songs, letters, an A–Z,
a wishlist, a guestbook and a scratch card. Plain HTML, CSS and JavaScript. **No framework, no
build step, no npm install.** Only Node.js is needed to run the local server.

Deliberately **not** a breakup / "come back" site. The tone celebrates her.

The current theme is **light and soft**: warm paper, light yellow, white, blush pink, deep ink text
and rose accents. It is mobile-first and intentionally pretty on a phone.

## Live link

**https://tenkitappa-gif.github.io/aneeba-world/**

- GitHub repo: `tenkitappa-gif/aneeba-world` (public)
- Hosting: GitHub Pages, legacy build from `main` / root
- Pushing to `main` rebuilds the live site automatically.
- Share preview: `assets/og.jpg` + Open Graph tags in `index.html`.

## Run it (any OS)

```bash
cd aneeba-world
node serve.js          # http://127.0.0.1:8080
node serve.js 3000     # different port
```

`serve.js` is a zero-dependency static server with Range support (so audio seeking works).
Opening `index.html` directly also works, but a local server is recommended.

## Pages

| File | Page |
| --- | --- |
| `index.html` | Home — hero, live stats, photo strip, full index |
| `about.html` | Aneeba in short — facts, favourites, small truths |
| `gallery.html` | Photos, filters, lightbox, slideshow |
| `music.html` | Nine-song playlist, full controls |
| `story.html` | Timeline, six chapters |
| `alphabet.html` | A–Z, 26 cards — written around long distance; `Dua` is kept on purpose |
| `wishlist.html` | 12 wishes, saved in localStorage |
| `notes.html` | Letters to open when… + guestbook |
| `surprise.html` | Scratch card |
| `404.html` | Fallback |

## File map

- `js/lock.js` — per-page password gate. `PASSWORDS` maps each `body[data-page]` to its word
  (home is `AnEeBa` and is case-sensitive; all others are different). Nothing is stored — every
  reload, navigation or new tab locks again. The real page is hidden (`.is-page-locked`) until the
  gate opens, and a `pageshow` + `persisted` check reloads bfcache restores. The script is loaded as
  `js/lock.js?v=3` in every page — bump that query string after editing `lock.js` so browsers fetch
  the new file.
  Loaded before `chrome.js` so the gate covers the page immediately. It is a **soft front-end lock**,
  not real security — anyone reading the public source can find the words.
- `js/data.js` — **all content lives here**: `photos`, `tracks`, `notes`, `wishes`, `alphabet`, `story`.
- `js/chrome.js` — injected shell on every page: loader, aurora canvas, header, menu, player markup,
  custom cursor, page transitions, footer, toast.
- `js/player.js` — persistent audio player: playlist, seek, volume, shuffle/repeat, MediaSession,
  remembers track/time/volume in `localStorage`.
- `js/pages.js` — page behaviors: reveals, count-up, totals, home strip, hero tilt, gallery +
  lightbox + slideshow, alphabet, story, wishlist + confetti, notes modal, guestbook, scratch card.
- `css/style.css` — base design system, responsive breakpoints (≤900px, ≤620px) and reduced-motion
  support.
- `css/keepsake.css` — the **current skin** (loaded after `style.css` on every page): scrapbook desk
  background, washi tape, polaroid frames, ruled writing paper, pressed-flower corner doodles,
  sticker buttons and Caveat handwriting. All visual overrides live here, so the base layout and JS
  stay untouched. Delete its `<link>` to revert to the plain light theme.
- `assets/photos/` — 14 photos on disk; the gallery uses 10. `new-1.jpg`, `new-2.jpg` and `new-3.jpg`
  are the newest additions (hero uses `new-2`, About uses `new-3`). `hero.jpg` and `photo-1.jpg` are
  identical; `pic1/pic3/pic5` are older flower images no longer used by any page.
- `assets/songs/` — 9 MP3 tracks.
- `assets/favicon.svg`, `README.md`, `serve.js`, `HANDOFF.md` (this file).

## Data-driven bits (important if editing)

- Gallery, filter buttons, group counts and the home photo strip all render from `A.photos`.
- The home strip shows the **first five** photos and fills `#homeStrip`.
- `data-count` accepts a token: `photos`, `songs`, `notes`, `alphabet`, `wishes` (resolved by
  `initCounters`); `data-total="photos"` prints a total as plain text.
- Adding a photo = drop file in `assets/photos/` + one object in `data.js`.
- Adding a song = drop MP3 in `assets/songs/` + one object in `data.js`.

## Current status (verified in a real Chromium browser)

- The **light redesign** (yellow / white / blush) is live and verified: all 10 pages load with
  **0 console errors**, loader completes, and there is **no horizontal overflow at 390px or 1366px**.
- Live GitHub Pages build checked: index 200, images 200, MP3 Range requests return `206 Partial
  Content`, so seeking works.
- Gallery: 10 items, filters work, lightbox opens, slideshow works, keyboard + swipe work.
- Music: 9 tracks, playlist renders, durations fill in, track switches and plays, player persists
  across pages (hidden on the music page by design).
- Wishlist: ticks persist in `localStorage`, ring fills, confetti fires, reset works.
- Letters: 8 envelopes open in a modal; random letter works.
- Guestbook: notes save, persist and sort newest-first; sample notes seeded on first visit.
- Scratch card: canvas paints, dragging reveals, actions appear.
- Story images were switched from lazy to eager (lazy loading was unreliable there).
- Mobile: grids collapse 2-col at ≤900px, 1-col at ≤620px; menu opens full-screen; player shows
  compact mobile controls.
- **Keepsake skin (current):** verified at 390px and 1366px with `scrollWidth === clientWidth` on all
  10 pages, 0 console errors. Hero has a second tucked polaroid that does not overlap the nameplate,
  stamp, tag or floating note at either width. Gallery lightbox next/close, letters modal, wishlist
  ticks and scratch canvas were re-tested after the reskin.
- A–Z copy was rewritten for the long-distance relationship (call, fasla, intezaar, online, extra
  miles); the `Dua` card is intentionally unchanged.
- **Page locks:** all 10 pages show a paper-styled gate. Wrong codes shake and show an error;
  correct codes fade the gate. Verified on home (`AnEeBa`, exact case) and gallery (`tasveer`);
  refreshing the page shows the gate again (unlock state is intentionally not saved).

## Possible next steps (not done, ideas only)

- Swap in more photos/songs — just extend `js/data.js`.
- Add a `photos`/`songs` count badge in the menu.
- Add a dark-mode variant (the current theme is light, by design).
- Add more share cards / per-page preview images.
- Deployment is already live on GitHub Pages; just push to `main` to update it. The folder also works
  on any other static host (Netlify, Vercel, nginx).

## Notes

- Nothing is sent to a server. Wishlist, guestbook, last track and volume live in the browser's
  `localStorage` (`archive.*` keys). Clearing site data clears them.
- Fonts load from Google Fonts; offline it falls back to Georgia / system sans / monospace.
- Working copies may contain test localStorage data in a dev browser — clear site data to reset.
