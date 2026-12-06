# Aneeba — made for you

A clean, soft personal website for Aneeba. Photos, songs, letters, a wishlist, a
guestbook, a scratch card and one very important question — all in one place.

The look is **THE ANEEBA PRESS**, a printed-magazine style: white paper, gold ink, hairline rules,
shadows, rounded corners, no clutter. It is mobile-first, so it feels just as good on a phone as on a
laptop.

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

You can also open `index.html` directly in a browser, but a local server is recommended so audio
files and page paths behave exactly like the live site.

## Page locks

Only the **home page** has a lock (`js/lock.js`). Its password is `AnEeBa` (capitals matter). Every
other page opens directly — no passwords anywhere else. The full map is the `PASSWORDS` object at the
top of `js/lock.js`, so changing the word is a one-line edit. To lock another page later, add its
`data-page` name and a word to that object (and load `js/lock.js` on that page).

Nothing is remembered: every refresh and every new tab asks for the home word again. The page stays
hidden (`visibility: hidden`) until the lock is opened, and returning with the browser's back button
forces a fresh load so the gate cannot be skipped from the bfcache. This is a soft, front-end gate
for privacy — it is **not** real security, because the page source is still public. Use server-side
or host-level auth if you ever need the real thing.

When you edit `js/lock.js`, bump the version on the home page (`js/lock.js?v=7` → `v=8`, etc.) so
browsers fetch the new file.

## Pages

| File | What it is |
| --- | --- |
| `index.html` | Home — hero, live numbers, photo strip, full index |
| `about.html` | Aneeba in short — one photo and an original poem about the moon |
| `gallery.html` | All photos, filters, lightbox and slideshow |
| `music.html` | The ad-free audio player + tracklist (eight songs so far) |
| `love.html` | "Do you love me?" — the no button shrinks away completely |
| `wishlist.html` | Two things to do, saved in the browser |
| `notes.html` | Letters to open when… plus the guestbook |
| `surprise.html` | Scratch card |
| `404.html` | Fallback page |

## Add a photograph

1. Drop the image into `assets/photos/`.
2. Add one line to the `photos` array in `js/data.js`:

```js
{ src: 'assets/photos/new-photo.jpg', title: 'Its title', tag: 'you', caption: 'a small caption' }
```

The gallery, filters, counters and home strip all update automatically (the strip shows the first
five photos). Tags become filter buttons.

## Add a song (local audio, no ads)

Songs live in `assets/audio/` and play through the page's own player, so there are no YouTube ads,
no video overlay, and nothing to load from YouTube. Each file is named after the YouTube id it came
from, for example `assets/audio/0v5eHPfy5Lk.m4a`.

1. Put the audio file in `assets/audio/` as `<youtube-id>.m4a`.
2. Add one object to the `tracks` array in `js/data.js`:

```js
{
  title: 'Song name',
  artist: 'Artist',
  album: 'Album',
  youtube: 'XXXXXXXXXXX',
  note: 'One line about why this song is here.'
}
```

The player builds the path `assets/audio/<id>.m4a` from `youtube` automatically. You can also set
`audio: 'assets/audio/my-file.m4a'` to point at a different file. The first song loads when the page
opens; clicking any row plays that song, with play/pause, seek and next/previous controls. Add as
many as you like — the tracklist and count update on their own.

## Edit everything else

All copy lives in `js/data.js`:

- `notes` — the letters (opened on the Letters page)
- `wishes` — the tomorrow list

Page-specific static copy lives directly in each `.html` file.

## How it works

- `js/chrome.js` injects the shared shell on every page: loader, live aurora background, header,
  menu, custom cursor, page transitions, footer and toasts.
- `js/pages.js` renders the gallery, the yes/no question (`initLove`), wishlist, letters, guestbook,
  scratch card and the local audio player (`initMusic`).
- `js/lock.js` is the per-page password gate.
- `css/style.css` holds the base layout and old design tokens.
- `css/keepsake.css` is the older soft-editorial skin, kept as a base layer.
- `css/redesign.css` is the current look, loaded last: The Aneeba Press. It overrides the fonts,
  corners, colours, hero masthead, photos, buttons, cards, footer and animations. Remove its
  `<link>` to fall back to the older soft skin.

## Notes on storage

The wishlist ticks and guestbook notes are stored in this browser only (`localStorage`). Nothing is
sent to a server. Clearing site data clears them.

## Fonts

Instrument Serif, Space Grotesk, IBM Plex Mono and Caveat are loaded from Google Fonts. Caveat is used only for
small handwritten accents. Offline, the site falls back to Georgia / system sans / monospace and
still works.
