# Handoff notes — continue this project anywhere

This file exists so a new chat / new machine can pick this project up without losing context.
Read this first, then open `README.md`.

## What this is

A clean, editorial personal website for **Aneeba** - photos, songs (local audio, no ads; video for
Barbad and Enna Sona), letters, one plan, a guestbook, a scratch card and one very important question.
Plain HTML, CSS and JavaScript. **No framework, no build step, no npm install.** Only Node.js is
needed to run the local server.

Deliberately **not** a breakup / "come back" site. The tone celebrates her: she is genuinely good,
and the writing always keeps the promise "no matter what, I will always love you and always stay."

The current theme is **THE ANEEBA PRESS — Issue No. 01**: a sharp, printed-magazine look in white
paper and gold ink. Big Instrument Serif headlines, Space Grotesk body text, IBM Plex Mono labels,
hairline rules, hard corners, warm film-toned photos and an ink footer. The old soft/rounded
scrapbook look is gone. It is mobile-first and intentionally striking on a phone.

Copy is **normal, chat-style English** — short sentences, contractions, written like a person talking
to her. Not formal "AI English".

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

`serve.js` is a zero-dependency static server. Opening `index.html` directly also works, but a local
server is recommended.

## Pages

| File | Page |
| --- | --- |
| `index.html` | Home — hero, live stats, today's edition, photo strip, compliment press, full index |
| `about.html` | About you — one photo and an original moon poem (compliments removed) |
| `gallery.html` | Photos, filters, lightbox, slideshow |
| `music.html` | Ad-free audio player + tracklist (eight songs; video for Barbad and Enna Sona) |
| `love.html` | "Do you love me?" — every No click grows Yes; after 10 clicks No is gone |
| `wishlist.html` | One plan (not a list), saved in localStorage |
| `notes.html` | Letters to open when… + guestbook |
| `surprise.html` | Scratch card |
| `404.html` | Fallback |

## File map

- `js/lock.js` — the **home page** password gate. `PASSWORDS` only maps `home` to `AnEeBa`
  (case-sensitive). Every other page has no entry, so the script returns early and those pages are
  open. Nothing is stored — every reload or new tab locks the home page again. The real page is
  hidden (`.is-page-locked`) until the gate opens, and a `pageshow` + `persisted` check reloads
  bfcache restores. The script is loaded only on `index.html` as `js/lock.js?v=7` — bump that query
  string after editing `lock.js` so browsers fetch the new file. Loaded before `chrome.js` so the gate
  covers the page immediately. It is a **soft front-end lock**, not real security — anyone reading
  the public source can find the word.
- `js/data.js` — **all content lives here**: `photos`, `tracks`, `notes`, `wishes`. Each track keeps
  its `youtube` id; the player turns that into `assets/audio/<id>.m4a` and `assets/video/<id>.jpg`
  (or explicit `audio` / `poster` paths). A video is opt-in: Barbad and Enna Sona have
  `video: 'assets/video/<id>.mp4'`, and only those two tracks show moving pictures; the rest show a
  still.
  (`alphabet` and `story` data may remain but their pages were removed.)
- `js/chrome.js` — injected shell on every page: loader, aurora canvas, header, menu, cursor, page
  transitions, footer, toast. **No audio player.**
- `js/pages.js` — page behaviors: reveals, count-up, totals, home strip, hero tilt, gallery +
  lightbox + slideshow, `initLove()` for the yes/no page, the one plan (`initWishlist`) + confetti,
  notes modal, guestbook, scratch card, `initEdition()` / `initPress()` for the Home fun bits, and
  `initMusic()` / `youtubeId()` for the local audio player and tracklist.
- `css/style.css` — base design system, responsive breakpoints (≤900px, ≤620px) and reduced-motion
  support.
- `css/keepsake.css` — the older soft-editorial skin (loaded after `style.css` on every page). Kept
  only as a base layer; the new look overrides it.
- `css/redesign.css` — **the current look** (loaded last on every page): the Aneeba Press design
  system. Flat paper with hairline columns, sharp corners, rectangular gold buttons, editorial
  masthead, film-toned photos, ink footer and wipe-in scroll reveals. Delete its `<link>` to fall
  back to the older soft skin.
- `assets/photos/` — **only five photos now**: `aneeba-1.jpg` … `aneeba-5.jpg`. The gallery uses all
  five; home hero uses `aneeba-2.jpg`, its thumb and About use `aneeba-1.jpg`. Old photos were
  deleted.
- `assets/audio/` — the eight songs as `.m4a`, named by YouTube id. Self-hosted so playback has no
  ads and no YouTube chrome. Total ~26 MB. Heer was quiet on purpose-mastered audio; it was
  loudness-normalized with ffmpeg (`loudnorm=I=-9:TP=-1:LRA=11`) so it now plays at normal volume.
- `assets/video/` — one `.jpg` poster per song named by the same YouTube id, plus **two** muted
  `.mp4` files (Barbad and Enna Sona) that play inside the record-sleeve screen in sync with the
  audio. Every other song shows its poster still. Total ~5.4 MB.
- `assets/favicon.svg`, `README.md`, `serve.js`, `HANDOFF.md` (this file).

## Data-driven bits (important if editing)

- Gallery, filter buttons, group counts and the home photo strip all render from `A.photos`.
- The home strip shows the **first five** photos and fills `#homeStrip`.
- `data-count` accepts a token: `photos`, `songs`, `notes`, `wishes` (resolved by `initCounters`);
  `data-total="photos"` prints a total as plain text.
- Adding a photo = drop file in `assets/photos/` + one object in `data.js`.
- Adding a song = drop `<youtube-id>.m4a` into `assets/audio/` and `<youtube-id>.jpg` into
  `assets/video/`, then add one object with the same `youtube` id to `data.js`. Clicking a row plays
  the local audio with play/pause, seek, previous and next. Add `video: 'assets/video/<id>.mp4'`
  only if that song should also show a muted video; it is nudged back into sync if it drifts. No
  iframe, no ads.
- Current playlist (8): **Barbad** — Jubin Nautiyal; **Zeher** — Praagya; **Zulfe** — Saahel,
  Trosk; **Heer** — Ali & Shjr; **Tera Yu Jaana** — badkrazy; **Humsafar** — Sachet & Parampara;
  **Enna Sona** — Arijit Singh; **Saiyaara Reprise (Female)** — Shreya Ghoshal. The audio files are
  self-hosted in `assets/audio/` and named after their original YouTube ids.

## Current status

- The Aneeba Press design is applied across all pages. No scrapbook tape, rotations, flowers or
  handwritten-everywhere clutter.
- All copy rewritten in casual, direct English, addressing Aneeba as "you". The always-love /
  always-stay promise appears naturally on Home, About, the letters and the scratch card.
- "Our story" and the A–Z pages were removed. In their place is `love.html`: one question with Yes
  and No buttons — every No click makes Yes bigger and No smaller; after 10 clicks No disappears
  completely (`MAX = 10`, `display: none`), and "Ask me again" resets both.
- The About page was simplified: all compliment copy, facts, favourites and little-things cards were
  removed. It now shows one portrait (`aneeba-1.jpg`) and an original moon poem, "The moon is you",
  written as if she is the moon, plus the always-love / always-stay line.
- The gallery now uses only the five supplied photos (`aneeba-1.jpg` … `aneeba-5.jpg`); every older
  photo file was deleted.
- Music is self-hosted audio, not YouTube: a sharp record-sleeve player with play/pause, seek,
  previous/next, a spinning disc while playing, a 16:9 screen and the tracklist with thumbnails. The
  sound comes from the local `.m4a`. Video is opt-in and only **Barbad** and **Enna Sona** have it:
  those tracks play their muted `.mp4` in sync with the audio, while every other track shows a still
  poster. The cover fades away on the first play. No ads and no video iframe.
- Home also has **Today's edition** (date, weather joke, daily horoscope, lucky number/song and
  classified ads) and **The compliment press** (a lever prints a random headline with a serial
  number saved in `localStorage` as `archive.press.count`, plus confetti). The lucky number is fixed
  at **06**; the lucky song still changes with the day. The old ink marquee line (songs / long routes
  home / chai at two) was removed from Home. To keep the phone and laptop versions identical, every
  page also sends no-cache meta tags so a stale copy is not served after a deploy.
- The whole site was recoloured to a **white + light-yellow + honey-gold** palette (no pink left):
  `--paper`, `--blush`, `--pink`, `--rose` and the shadows in `style.css` now point at cream/white
  and gold, and every hard-coded pink in `keepsake.css`, `chrome.js` (aurora), `pages.js` (confetti)
  and `lock.js` (home gate) was mapped to gold. The Yes/No buttons stay green/red on purpose.
- The site was then **fully redesigned** (not just recoloured) as THE ANEEBA PRESS: Instrument Serif
  + Space Grotesk replace Fraunces + Manrope, the hero is a giant editorial masthead with a new lead
  photo, corners/shadows are gone, the background is flat paper with hairline columns, the footer is
  ink-black, and the home gate is sharp too.
- Animations are editorial now: the masthead wipes open and the portrait is revealed by a
  clip-path curtain, below-the-fold `[data-reveal]` blocks wipe in from the left, the loader letters
  mask-rise, the page wipe is four hard ink/gold columns, buttons fill with ink from the bottom,
  index rows invert to ink on hover, cards get a thin gold rule, and a gold stamp turns slowly.
  `prefers-reduced-motion` disables all of it. Reveals use the Web Animations API and are
  progressive-enhancement only: content is **visible by default**, so an observer error, a blocked
  script or a background tab can never leave a page blank. This was the cause of the earlier
  "site looks empty" report.
- Static assets are versioned (`js/data.js?v=14`, `js/pages.js?v=16`, `js/chrome.js?v=12`,
  `css/redesign.css?v=8`, `js/lock.js?v=7`, audio `?v=2`) so a Pages deploy shows up immediately.
- Only the home page is locked (`js/lock.js?v=7`, word `AnEeBa`). Every other page opens directly
  with no password. The home gate still hides content before paint, re-locks on refresh/back, and
  never persists an unlocked state.
- The wishlist is now **one plan, not a list**: a single featured card rendered from `A.wishes[0]`,
  with one save/undo button, confetti and a saved state (`archive.plan`). The old list, ring and
  checklist UI were removed. `surprise.html` shows the same single plan under the scratch card and
  shares the `archive.plan` key, so saving in one place updates the other.
- The logo is a circular ink-and-gold monogram: the header mark is a gold-ringed ink circle with a
  small gold dot, and `assets/favicon.svg` matches it.
- Guestbook, gallery lightbox, letters and scratch card JS are unchanged, still driven by
  `js/data.js`. The letters now number six: "when it rains" and "when you want to run away" were
  removed, and the photo references were taken out of "when you miss me" and "when you are happy".
  The old seeded guestbook note ("a friend" / "unreasonably lovely") is gone, and `initGuestbook`
  filters it out of browsers that still have it saved. The scratch page's heading is now
  "One more thing."
- Local check URL: `http://127.0.0.1:8093` (start with `node serve.js 8093`). On Windows prefer
  `127.0.0.1` over `localhost`.

## Notes

- Nothing is sent to a server. The saved plan and guestbook notes live in the browser's
  `localStorage` (`archive.*` keys). Clearing site data clears them.
- Fonts load from Google Fonts; offline it falls back to Georgia / system sans / monospace.
- Working copies may contain test localStorage data in a dev browser — clear site data to reset.
- GitHub Pages HTML is cached for about 10 minutes; hard-refresh after a deploy.

## Possible next steps (not done, ideas only)

- Add more songs from links the user sends — one object each in `js/data.js`.
- Swap in more photos, or add new tags for the gallery filters.
- Add a per-page share card image (currently one shared `assets/og.jpg`).
- Add a dark-mode variant if the user wants one (the current theme is light by design).
- Deployment is already live on GitHub Pages; just push to `main` to update it. The folder also works
  on any other static host (Netlify, Vercel, nginx).
