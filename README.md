# Aneeba — a personal archive

A premium, editorial-style personal website for Aneeba. Photographs, songs, letters, an A–Z,
a wishlist, a guestbook and a scratch card — all in one place.

The palette is soft and warm — light yellow, white and blush pink on a paper background — and the
layout is designed mobile-first, so it feels just as good on a phone as on a laptop.

No frameworks, no build step. Plain HTML, CSS and JavaScript.

## Live link

**https://tenkitappa-gif.github.io/aneeba-world/**

Hosted on GitHub Pages from the `main` branch of
[`tenkitappa-gif/aneeba-world`](https://github.com/tenkitappa-gif/aneeba-world). Pushing to `main`
updates the live site automatically (usually within a minute).

The link preview uses `assets/og.jpg` plus Open Graph tags in `index.html`.

## Run it

Requires Node.js (any recent version). From inside this folder:

```bash
node serve.js
```

Then open `http://127.0.0.1:8080` (or `node serve.js 3000` for a different port).

You can also open `index.html` directly in a browser. A local server is recommended so the songs
seek correctly and the browser remembers your place.

## Page locks

Every page opens behind its own little lock screen (`js/lock.js`). The **home page** password is
`AnEeBa` (capitals matter); every other page has a different word. The full map is the `PASSWORDS`
object at the top of `js/lock.js`, so changing a code is a one-line edit.

Nothing is remembered: every refresh, every link click and every new tab asks for that page's word
again. The page stays hidden (`visibility: hidden`) until the lock is opened, and returning with the
browser's back button forces a fresh load so the gate cannot be skipped from the bfcache. This is a
soft, front-end gate for privacy — it is **not** real security,
because the page source is still public. Use server-side or host-level auth if you ever need the
real thing.

## Pages

| File | What it is |
| --- | --- |
| `index.html` | Home — hero, live numbers, photo strip, full index |
| `about.html` | Aneeba in short — facts, favourites, small truths |
| `gallery.html` | All photographs, filters, lightbox and slideshow |
| `music.html` | Full music page with a nine-song playlist |
| `story.html` | The timeline, six chapters |
| `alphabet.html` | A–Z, redefined — written for long distance (keeps `Dua`) |
| `wishlist.html` | Twelve tomorrows, saved in the browser |
| `notes.html` | Letters to open when… plus the guestbook |
| `surprise.html` | Scratch card |
| `404.html` | Fallback page |

## Add a photograph

1. Drop the image into `assets/photos/`.
2. Add one line to the `photos` array in `js/data.js`:

```js
{ src: 'assets/photos/new-photo.jpg', title: 'Its title', tag: 'Portraits', caption: 'a small caption' }
```

The gallery, filters, counters and home strip all update automatically (the strip shows the first five
photographs). Tags become filter buttons.

## Add a song

1. Drop the MP3 into `assets/songs/`.
2. Add one line to the `tracks` array in `js/data.js`:

```js
{ title: 'Song name', artist: 'Artist', src: 'assets/songs/song.mp3' }
```

Optional: add `album: 'Side A'` to show a label in the playlist.

## Edit everything else

All copy lives in `js/data.js`:

- `notes` — the letters (opened on the Letters page)
- `wishes` — the tomorrow list
- `alphabet` — the 26 cards
- `story` — the timeline chapters

Page-specific static copy lives directly in each `.html` file.

## How it works

- `js/chrome.js` injects the shared shell on every page: cinematic loader, live aurora canvas,
  header, menu, persistent player, cursor, page transitions, footer and toasts.
- `js/player.js` runs the audio element, playlist, seek, volume, shuffle/repeat and remembers the
  last track, time and volume in `localStorage`.
- `js/pages.js` renders the gallery, alphabet, story, wishlist, letters, guestbook and scratch card.
- `css/style.css` holds the base design system (paper, blush, type scale) and responsive breakpoints.
- `css/keepsake.css` is the current skin, loaded after `style.css`: scrapbook paper, washi tape,
  polaroid frames, ruled letters, pressed-flower corners and handwritten accents. Remove this one
  `<link>` from a page to fall back to the plain light theme.

## Notes on storage

The wishlist ticks, guestbook notes, last played track and volume are stored in this browser only
(`localStorage`). Nothing is sent to a server. Clearing site data clears them.

## Fonts

Fraunces, Manrope, IBM Plex Mono and Caveat (the handwriting) are loaded from Google Fonts. Offline,
the site falls back to Georgia / system sans / monospace / a system script font and still works.
