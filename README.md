# Aneeba — made for you

A clean, editorial personal website for Aneeba. Photos, songs (with two videos), letters, one plan,
a guestbook, a scratch card and one very important question — all in one place.

The look is **THE ANEEBA PRESS**, a printed-magazine style: white paper, gold ink, hairline rules,
hard corners, no clutter. It is mobile-first, so it feels just as good on a phone as on a laptop.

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
| `index.html` | Home — hero, live numbers, today's edition, photo strip, press machine, full index |
| `about.html` | Aneeba in short — one photo and an original poem about the moon |
| `gallery.html` | All photos, filters, lightbox and slideshow |
| `music.html` | The ad-free audio player + tracklist (eight songs; video for Barbad and Enna Sona) |
| `love.html` | "Do you love me?" — the no button shrinks away completely |
| `wishlist.html` | One plan (not a list), saved in the browser |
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

Songs live inside the site, so there are no YouTube ads, no ad overlay and nothing to load from
YouTube. Every track needs two files named after its YouTube id:

```
assets/audio/<youtube-id>.m4a   the sound (the main audio)
assets/video/<youtube-id>.jpg   the still poster shown while it plays
```

1. Put those two files in `assets/audio/` and `assets/video/`.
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

The player builds both paths from `youtube` automatically. A video is **optional and off by
default**: add `video: 'assets/video/<youtube-id>.mp4'` to a track to show it playing muted and in
sync with the sound. **Barbad** and **Enna Sona** have a video right now; every other song shows its
poster still.
You can also set `audio:` or `poster:` to point at different files. The first song loads when the
page opens; clicking any row plays that song with play/pause, seek and next/previous controls. Add as
many songs as you like — the tracklist, thumbnails and count update on their own.

## The fun bits

Home has two extra interactive pieces:

- **Today's edition** — a tiny newspaper strip with the date, a weather joke, a daily horoscope and
  classified ads. The horoscope and lucky song change with the day; the lucky number stays 06.
- **The compliment press** — pull the lever and it prints a new headline about Aneeba, with a serial
  number saved in the browser (`archive.press.count`) and a little confetti. It is just for fun.

## Edit everything else

All copy lives in `js/data.js`:

- `notes` — the letters (opened on the Letters page)
- `wishes` — the single plan (the first item is the one shown)

Page-specific static copy lives directly in each `.html` file.

## How it works

- `js/chrome.js` injects the shared shell on every page: loader, live aurora background, header,
  menu, custom cursor, page transitions, footer and toasts.
- `js/pages.js` renders the gallery, the yes/no question (`initLove`), the one plan (`initWishlist`),
  letters, guestbook, scratch card, today's edition (`initEdition`), the compliment press (`initPress`)
  and the local audio player (`initMusic`). Scroll reveals are progressive: all content is visible by
  default and only below-the-fold blocks get a wipe-in animation, so nothing can stay hidden.
- `js/lock.js` is the per-page password gate.
- `css/style.css` holds the base layout and old design tokens.
- `css/keepsake.css` is the older soft-editorial skin, kept as a base layer.
- `css/redesign.css` is the current look, loaded last: The Aneeba Press. It overrides the fonts,
  corners, colours, hero masthead, photos, buttons, cards, footer and animations. Remove its
  `<link>` to fall back to the older soft skin.

## Notes on storage

The saved plan and guestbook notes are stored in this browser only (`localStorage`). Nothing is
sent to a server. Clearing site data clears them.

## Fonts

Instrument Serif, Space Grotesk, IBM Plex Mono and Caveat are loaded from Google Fonts. Caveat is used only for
small handwritten accents. Offline, the site falls back to Georgia / system sans / monospace and
still works.
