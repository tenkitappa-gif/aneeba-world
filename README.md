# Aneeba — made for you

A clean, soft personal website for Aneeba. Photos, one song, letters, an A–Z, a wishlist, a
guestbook and a scratch card — all in one place.

The look is calm and editorial: white and cream cards, light yellow and blush pink accents, soft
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

You can also open `index.html` directly in a browser. A local server is recommended so the YouTube
embed and page paths behave exactly like the live site.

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

When you edit `js/lock.js`, bump the version on the home page (`js/lock.js?v=5` → `v=6`, etc.) so
browsers fetch the new file.

## Pages

| File | What it is |
| --- | --- |
| `index.html` | Home — hero, live numbers, photo strip, full index |
| `about.html` | Aneeba in short — facts, favourites, little truths |
| `gallery.html` | All photos, filters, lightbox and slideshow |
| `music.html` | The YouTube player + tracklist (one song for now) |
| `story.html` | The timeline, six chapters |
| `alphabet.html` | A–Z, rewritten for long distance (keeps `Dua`) |
| `wishlist.html` | Twelve things to do, saved in the browser |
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

## Add a song (YouTube)

The music page plays YouTube directly — no MP3 files needed.

1. Copy the YouTube link, or just the 11-character video id.
2. Add one object to the `tracks` array in `js/data.js`:

```js
{
  title: 'Song name',
  artist: 'Artist',
  youtube: 'https://www.youtube.com/watch?v=XXXXXXXXXXX',
  note: 'One line about why this song is here.'
}
```

`youtube` can be a full link (`youtu.be/...`, `youtube.com/watch?v=...`, `/shorts/...`) or just the
video id. The first song in the list loads when the page opens; clicking any track swaps the player.
Add as many as you like — the tracklist and count update on their own.

## Edit everything else

All copy lives in `js/data.js`:

- `notes` — the letters (opened on the Letters page)
- `wishes` — the tomorrow list
- `alphabet` — the 26 cards
- `story` — the timeline chapters

Page-specific static copy lives directly in each `.html` file.

## How it works

- `js/chrome.js` injects the shared shell on every page: loader, live aurora background, header,
  menu, custom cursor, page transitions, footer and toasts.
- `js/pages.js` renders the gallery, alphabet, story, wishlist, letters, guestbook, scratch card and
  the YouTube music player (`initMusic`).
- `js/lock.js` is the per-page password gate.
- `css/style.css` holds the base design system (paper, blush, type scale) and responsive breakpoints.
- `css/keepsake.css` is the soft-editorial skin loaded after `style.css`: clean cards, rounded
  corners, white/cream backgrounds, pink and butter accents, and the YouTube video/tracklist styles.
  Remove its `<link>` to fall back to the plain light theme.

## Notes on storage

The wishlist ticks and guestbook notes are stored in this browser only (`localStorage`). Nothing is
sent to a server. Clearing site data clears them.

## Fonts

Fraunces, Manrope, IBM Plex Mono and Caveat are loaded from Google Fonts. Caveat is used only for
small handwritten accents. Offline, the site falls back to Georgia / system sans / monospace and
still works.
