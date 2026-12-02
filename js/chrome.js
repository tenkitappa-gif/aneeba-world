/* Shared shell: loader, live background, header, menu, player, cursor, transitions. */

(function () {
  'use strict';

  const $ = (s, r) => (r || document).querySelector(s);
  const $$ = (s, r) => Array.from((r || document).querySelectorAll(s));
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  const PAGES = [
    { file: 'index.html',    label: 'Home',       note: 'the beginning',        num: '00' },
    { file: 'about.html',    label: 'About',      note: 'aneeba, in short',     num: '01' },
    { file: 'gallery.html',  label: 'Gallery',    note: 'ten frames',           num: '02' },
    { file: 'music.html',    label: 'Music',      note: 'songs that sound like you', num: '03' },
    { file: 'story.html',    label: 'Story',      note: 'the timeline so far',  num: '04' },
    { file: 'alphabet.html', label: 'A — Z',      note: 'the alphabet, rewritten', num: '05' },
    { file: 'wishlist.html', label: 'Tomorrow',   note: 'a list of tomorrows',  num: '06' },
    { file: 'notes.html',    label: 'Letters',    note: 'open when…',           num: '07' },
    { file: 'surprise.html', label: 'Surprise',   note: 'one last thing',       num: '08' }
  ];

  const current = (location.pathname.split('/').pop() || 'index.html').toLowerCase();
  const here = PAGES.find(p => p.file === current) || PAGES[0];
  const icon = (id, cls) => `<svg class="ico ${cls || ''}" aria-hidden="true"><use href="#${id}"/></svg>`;

  const navLinks = ['about.html', 'gallery.html', 'music.html', 'story.html']
    .map(f => {
      const p = PAGES.find(x => x.file === f);
      return `<a href="${f}" ${f === current ? 'aria-current="page"' : ''}>${p.label}</a>`;
    }).join('');

  const menuLinks = PAGES.filter(p => p.file !== 'index.html').map(p => `
    <a href="${p.file}" ${p.file === current ? 'aria-current="page"' : ''}>
      <em>${p.num}</em>
      <strong>${p.label}</strong>
      <small>${p.note}</small>
    </a>`).join('');

  const markup = `
<svg class="sprite" aria-hidden="true" focusable="false" style="position:absolute;width:0;height:0;overflow:hidden">
  <symbol id="i-play" viewBox="0 0 24 24"><path d="M8 5.6v12.8L19 12z" fill="currentColor" stroke="none"/></symbol>
  <symbol id="i-pause" viewBox="0 0 24 24"><rect x="6.5" y="5" width="3.6" height="14" rx="1" fill="currentColor" stroke="none"/><rect x="13.9" y="5" width="3.6" height="14" rx="1" fill="currentColor" stroke="none"/></symbol>
  <symbol id="i-prev" viewBox="0 0 24 24"><path d="M7 5v14"/><path d="M19 5.5v13L9 12z" fill="currentColor" stroke="none"/></symbol>
  <symbol id="i-next" viewBox="0 0 24 24"><path d="M17 5v14"/><path d="M5 5.5v13L15 12z" fill="currentColor" stroke="none"/></symbol>
  <symbol id="i-close" viewBox="0 0 24 24"><path d="m5.5 5.5 13 13M18.5 5.5l-13 13"/></symbol>
  <symbol id="i-arrow" viewBox="0 0 24 24"><path d="M5 12h14M13 6l6 6-6 6"/></symbol>
  <symbol id="i-up" viewBox="0 0 24 24"><path d="M12 19V5M6 11l6-6 6 6"/></symbol>
  <symbol id="i-check" viewBox="0 0 24 24"><path d="m5 12.5 4.5 4.5L19 7"/></symbol>
  <symbol id="i-music" viewBox="0 0 24 24"><path d="M9 18V6l11-2v12"/><circle cx="6.5" cy="18" r="2.6"/><circle cx="17.5" cy="16" r="2.6"/></symbol>
  <symbol id="i-volume" viewBox="0 0 24 24"><path d="M4 9.5v5h4L13 19V5L8 9.5z"/><path d="M16.5 8.5a5 5 0 0 1 0 7M19 6a8.5 8.5 0 0 1 0 12"/></symbol>
  <symbol id="i-mute" viewBox="0 0 24 24"><path d="M4 9.5v5h4L13 19V5L8 9.5z"/><path d="m17 9 5 6M22 9l-5 6"/></symbol>
  <symbol id="i-shuffle" viewBox="0 0 24 24"><path d="M16 4h4v4M20 4l-6.5 6.5M4 20l6-6M16 20h4v-4M20 20l-5-5M4 4l4 4"/></symbol>
  <symbol id="i-repeat" viewBox="0 0 24 24"><path d="M17 3l4 4-4 4"/><path d="M3 11V9a2 2 0 0 1 2-2h16"/><path d="M7 21l-4-4 4-4"/><path d="M21 13v2a2 2 0 0 1-2 2H3"/></symbol>
  <symbol id="i-mail" viewBox="0 0 24 24"><rect x="3" y="5" width="18" height="14" rx="2.5"/><path d="m3.5 7 8.5 6 8.5-6"/></symbol>
  <symbol id="i-copy" viewBox="0 0 24 24"><rect x="8" y="8" width="12" height="12" rx="2.5"/><path d="M16 8V6a2.5 2.5 0 0 0-2.5-2.5H6A2.5 2.5 0 0 0 3.5 6v7.5A2.5 2.5 0 0 0 6 16h2"/></symbol>
  <symbol id="i-camera" viewBox="0 0 24 24"><path d="M4 8h3l1.5-2h7L17 8h3v11H4z"/><circle cx="12" cy="13" r="3.2"/></symbol>
  <symbol id="i-left" viewBox="0 0 24 24"><path d="m14.5 5-7 7 7 7"/></symbol>
  <symbol id="i-right" viewBox="0 0 24 24"><path d="m9.5 5 7 7-7 7"/></symbol>
  <symbol id="i-note" viewBox="0 0 24 24"><path d="M5 3h14v18H5z"/><path d="M8 8h8M8 12h8M8 16h5"/></symbol>
  <symbol id="i-spark" viewBox="0 0 24 24"><path d="M12 3.5c.8 4.4 2.1 5.7 6.5 6.5-4.4.8-5.7 2.1-6.5 6.5-.8-4.4-2.1-5.7-6.5-6.5 4.4-.8 5.7-2.1 6.5-6.5z"/></symbol>
</svg>

<div class="veil" id="veil" role="status" aria-live="polite">
  <div class="veil__top">
    <span class="veil__label">Aneeba — a personal archive</span>
    <span class="veil__label">vol. 01</span>
  </div>
  <div class="veil__mid">
    <h1 class="veil__name" id="veilName" aria-label="Aneeba"></h1>
    <p class="veil__sub">photographs · songs · letters</p>
  </div>
  <div class="veil__bottom">
    <span class="veil__label">loading the archive</span>
    <span class="veil__count"><b id="veilPct">00</b> / 100</span>
  </div>
  <div class="veil__track"><span id="veilBar"></span></div>
</div>

<div class="bg" aria-hidden="true"><canvas id="aurora"></canvas></div>
<div class="grain" aria-hidden="true"></div>
<div class="vignette" aria-hidden="true"></div>

<a class="skip" href="#main">Skip to content</a>

<header class="site-head" id="siteHead">
  <a class="brand" href="index.html" aria-label="Aneeba — home">
    <span class="brand__mark">A</span>
    <span class="brand__name">Aneeba</span>
    <span class="brand__sub">archive</span>
  </a>
  <nav class="site-nav" aria-label="Primary">${navLinks}</nav>
  <div class="head-side">
    <span class="clock" id="clock">— <b>PKT</b></span>
    <button class="menu-btn" id="menuBtn" type="button" aria-expanded="false" aria-controls="menu">
      <span class="menu-btn__lines"><i></i><i></i></span>
      <em>menu</em>
    </button>
  </div>
</header>

<div class="menu" id="menu" aria-hidden="true">
  <button class="menu__close" id="menuClose" type="button">close</button>
  <div class="menu__inner">
    <aside class="menu__aside">
      <div>
        <p class="eyebrow eyebrow--plain">index</p>
        <p class="menu__title">A small<br><em>universe.</em></p>
      </div>
      <p class="menu__note">A personal archive of photographs, songs and sentences. Made slowly, by hand, for one person.</p>
    </aside>
    <nav class="menu__links" aria-label="All pages">${menuLinks}</nav>
  </div>
</div>

<div class="player" id="player" aria-label="Music player">
  <span class="player__progress" id="miniProgress" aria-hidden="true"></span>
  <div class="player__meta">
    <a class="player__art" id="playerArt" href="music.html" aria-label="Open music page">${icon('i-music')}</a>
    <div class="player__text">
      <span class="player__eyebrow">now playing</span>
      <a class="player__title" id="playerTitle" href="music.html">Favour</a>
      <span class="player__artist" id="playerArtist">AveNoir</span>
    </div>
  </div>
  <div class="player__center">
    <div class="player__controls">
      <button class="pbtn" data-p="prev" type="button" aria-label="Previous track">${icon('i-prev')}</button>
      <button class="pbtn pbtn--main" data-p="toggle" type="button" aria-label="Play or pause">${icon('i-play', 'i-play')}${icon('i-pause', 'i-pause')}</button>
      <button class="pbtn" data-p="next" type="button" aria-label="Next track">${icon('i-next')}</button>
    </div>
    <div class="player__timeline">
      <span class="time" data-cur>0:00</span>
      <input type="range" data-seek id="seek" min="0" max="1000" value="0" aria-label="Seek">
      <span class="time time--right" data-dur>0:00</span>
    </div>
  </div>
  <div class="player__right">
    <span class="viz" aria-hidden="true"><i></i><i></i><i></i><i></i><i></i></span>
    <button class="pbtn" data-p="shuffle" type="button" aria-label="Shuffle">${icon('i-shuffle')}</button>
    <button class="pbtn" data-p="repeat" type="button" aria-label="Repeat">${icon('i-repeat')}</button>
    <input class="volume" type="range" data-volume id="volume" min="0" max="100" value="80" aria-label="Volume">
    <a class="player__open" href="music.html">playlist</a>
  </div>
  <div class="player__mobile">
    <button class="pbtn pbtn--main" data-p="toggle" type="button" aria-label="Play or pause">${icon('i-play', 'i-play')}${icon('i-pause', 'i-pause')}</button>
    <button class="pbtn" data-p="next" type="button" aria-label="Next track">${icon('i-next')}</button>
  </div>
</div>

<div class="cursor" id="cursor" aria-hidden="true"><span class="cursor__dot"></span><span class="cursor__ring"></span></div>
<div class="wipe" id="wipe" aria-hidden="true"><span></span><span></span><span></span><span></span></div>
<div class="toast" id="toast" role="status" aria-live="polite"></div>
<audio id="audio" preload="none"></audio>
`;

  const host = document.getElementById('chrome');
  if (host) host.innerHTML = markup;

  const veilName = document.getElementById('veilName');
  if (veilName) {
    veilName.innerHTML = 'A n e e b a'.split(' ').map((ch, i) =>
      `<span style="animation-delay:${0.06 * i + 0.1}s">${ch}</span>`).join('');
  }

  document.body.classList.add('is-loading');
  window.ARCHIVE_PAGES = PAGES;
  window.ARCHIVE_CURRENT = here;

  /* ---------- loader ---------- */

  const veil = document.getElementById('veil');
  const pct = document.getElementById('veilPct');
  const bar = document.getElementById('veilBar');
  let finished = false;

  function finishLoader() {
    if (finished) return;
    finished = true;
    if (pct) pct.textContent = '100';
    if (bar) bar.style.width = '100%';
    if (veil) {
      veil.classList.add('is-done');
      setTimeout(() => { veil.style.display = 'none'; }, reduce ? 60 : 1200);
    }
    document.body.classList.remove('is-loading');
    window.dispatchEvent(new CustomEvent('archive:ready'));
  }

  function loader() {
    const start = performance.now();
    let loaded = document.readyState === 'complete';
    window.addEventListener('load', () => { loaded = true; }, { once: true });
    const min = reduce ? 150 : 1650;
    const max = reduce ? 300 : 3600;
    setTimeout(finishLoader, max + 500);

    function step(now) {
      if (finished) return;
      const elapsed = now - start;
      const ceiling = loaded ? 100 : Math.min(90, 10 + elapsed / 22);
      const value = Math.min(ceiling, Math.min(100, (elapsed / min) * 100));
      if (pct) pct.textContent = String(Math.floor(value)).padStart(2, '0');
      if (bar) bar.style.width = value + '%';
      if ((value >= 100 && elapsed >= min) || elapsed >= max) { finishLoader(); return; }
      requestAnimationFrame(step);
    }
    requestAnimationFrame(step);
  }

  /* ---------- live aurora ---------- */

  function aurora() {
    const canvas = document.getElementById('aurora');
    if (!canvas || !canvas.getContext) return;
    const ctx = canvas.getContext('2d');
    let w = 0, h = 0, raf = null;
    const blobs = [
      { x: .22, y: .28, r: .48, c: '244,182,198', a: .22, sx: .00007, sy: .00005, p: .2 },
      { x: .78, y: .18, r: .42, c: '247,226,168', a: .24, sx: .00006, sy: .00007, p: 2.1 },
      { x: .62, y: .78, r: .50, c: '251,220,229', a: .18, sx: .00005, sy: .00006, p: 4.0 },
      { x: .14, y: .82, r: .40, c: '233,165,183', a: .16, sx: .00008, sy: .00004, p: 1.2 }
    ];
    let dust = [];

    function resize() {
      const dpr = Math.min(window.devicePixelRatio || 1, 1.6);
      w = window.innerWidth; h = window.innerHeight;
      canvas.width = Math.floor(w * dpr);
      canvas.height = Math.floor(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const count = Math.min(70, Math.round((w * h) / 26000));
      dust = Array.from({ length: count }, () => ({
        x: Math.random() * w, y: Math.random() * h,
        r: Math.random() * 1.1 + .2, a: Math.random() * .28 + .06,
        s: Math.random() * .01 + .003, p: Math.random() * Math.PI * 2
      }));
      if (reduce) draw(0);
    }

    function draw(t) {
      ctx.clearRect(0, 0, w, h);
      ctx.globalCompositeOperation = 'lighter';
      const base = Math.min(w, h);
      for (const b of blobs) {
        const cx = (b.x + Math.sin(t * b.sx + b.p) * .13) * w;
        const cy = (b.y + Math.cos(t * b.sy + b.p) * .12) * h;
        const r = b.r * base * (1 + Math.sin(t * .00018 + b.p) * .09);
        const g = ctx.createRadialGradient(cx, cy, 0, cx, cy, r);
        g.addColorStop(0, `rgba(${b.c},${b.a})`);
        g.addColorStop(.55, `rgba(${b.c},${b.a * .32})`);
        g.addColorStop(1, `rgba(${b.c},0)`);
        ctx.fillStyle = g;
        ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI * 2); ctx.fill();
      }
      for (const d of dust) {
        const a = d.a * (reduce ? 1 : .55 + .45 * Math.sin(t * d.s + d.p));
        ctx.fillStyle = `rgba(214,127,150,${a * .7})`;
        ctx.beginPath(); ctx.arc(d.x, d.y, d.r, 0, Math.PI * 2); ctx.fill();
      }
      ctx.globalCompositeOperation = 'source-over';
    }

    function loop(t) { if (!document.hidden) draw(t); raf = requestAnimationFrame(loop); }

    resize();
    window.addEventListener('resize', resize, { passive: true });
    if (!reduce) raf = requestAnimationFrame(loop);
    document.addEventListener('visibilitychange', () => {
      if (document.hidden && raf) { cancelAnimationFrame(raf); raf = null; }
      else if (!document.hidden && !raf && !reduce) raf = requestAnimationFrame(loop);
    });
  }

  /* ---------- header / clock ---------- */

  function header() {
    const head = document.getElementById('siteHead');
    if (!head) return;
    const update = () => head.classList.toggle('is-scrolled', window.scrollY > 16);
    window.addEventListener('scroll', update, { passive: true });
    update();
  }

  function clock() {
    const el = document.getElementById('clock');
    if (!el) return;
    const fmt = new Intl.DateTimeFormat('en-GB', { hour: '2-digit', minute: '2-digit', timeZone: 'Asia/Karachi' });
    const tick = () => { el.innerHTML = `${fmt.format(new Date())} <b>PKT</b>`; };
    tick();
    setInterval(tick, 15000);
  }

  /* ---------- menu ---------- */

  function menu() {
    const btn = document.getElementById('menuBtn');
    const overlay = document.getElementById('menu');
    const close = document.getElementById('menuClose');
    if (!btn || !overlay) return;
    function set(open) {
      overlay.classList.toggle('is-open', open);
      overlay.setAttribute('aria-hidden', String(!open));
      btn.setAttribute('aria-expanded', String(open));
      document.body.style.overflow = open ? 'hidden' : '';
      if (open && close) close.focus();
    }
    btn.addEventListener('click', () => set(!overlay.classList.contains('is-open')));
    if (close) close.addEventListener('click', () => { set(false); btn.focus(); });
    overlay.addEventListener('click', e => { if (e.target.closest('a')) set(false); });
    document.addEventListener('keydown', e => { if (e.key === 'Escape') set(false); });
  }

  /* ---------- cursor ---------- */

  function cursor() {
    if (!window.matchMedia('(hover: hover) and (pointer: fine)').matches || reduce) return;
    const el = document.getElementById('cursor');
    if (!el) return;
    const dot = $('.cursor__dot', el);
    const ring = $('.cursor__ring', el);
    let mx = innerWidth / 2, my = innerHeight / 2, rx = mx, ry = my;

    window.addEventListener('mousemove', e => {
      mx = e.clientX; my = e.clientY;
      dot.style.transform = `translate(${mx}px, ${my}px)`;
      const hit = e.target.closest('a, button, input, textarea, [data-p], .gallery-item, .envelope, .wish, .alpha__card');
      el.classList.toggle('is-hover', !!hit);
    }, { passive: true });
    window.addEventListener('mousedown', () => el.classList.add('is-hover'));
    window.addEventListener('mouseup', () => el.classList.remove('is-hover'));

    (function loop() {
      rx += (mx - rx) * .14; ry += (my - ry) * .14;
      ring.style.transform = `translate(${rx}px, ${ry}px)`;
      requestAnimationFrame(loop);
    })();
  }

  /* ---------- page transitions ---------- */

  function transitions() {
    const wipe = document.getElementById('wipe');
    document.addEventListener('click', e => {
      const a = e.target.closest('a');
      if (!a || !wipe || reduce) return;
      const href = a.getAttribute('href');
      if (!href || href.startsWith('#') || href.startsWith('http') || href.startsWith('mailto:') || a.target === '_blank' || a.hasAttribute('download')) return;
      if (!/\.html(\?.*)?$/.test(href.split('#')[0])) return;
      if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      e.preventDefault();
      wipe.classList.add('is-out');
      setTimeout(() => { location.href = href; }, 480);
    });
    window.addEventListener('pageshow', () => wipe && wipe.classList.remove('is-out'));
  }

  /* ---------- footer ---------- */

  function footer() {
    const foot = document.createElement('footer');
    foot.className = 'site-foot';
    const links = ['about.html', 'gallery.html', 'music.html', 'story.html', 'notes.html', 'surprise.html']
      .map(f => `<a href="${f}">${PAGES.find(p => p.file === f).label}</a>`).join('');
    foot.innerHTML = `
      <div class="site-foot__inner">
        <div>
          <div class="site-foot__brand">Aneeba <span>— archive</span></div>
          <p>A personal collection of photographs, songs and sentences. Built slowly, kept carefully.</p>
        </div>
        <div class="site-foot__links">${links}</div>
        <div class="site-foot__note">
          <b>vol. 01</b><br>
          made by hand · 2026<br>
          all photographs belong to their people
        </div>
      </div>`;
    document.body.appendChild(foot);
  }

  function toast(msg) {
    const el = document.getElementById('toast');
    if (!el) return;
    el.textContent = msg;
    el.classList.add('is-show');
    clearTimeout(toast._t);
    toast._t = setTimeout(() => el.classList.remove('is-show'), 2600);
  }
  window.archiveToast = toast;

  loader();
  aurora();
  header();
  clock();
  menu();
  cursor();
  transitions();
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', footer, { once: true });
  else footer();
})();
