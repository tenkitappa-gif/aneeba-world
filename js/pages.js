/* Page behaviours: gallery, alphabet, wishlist, letters, guestbook, scratch card. */

(function () {
  'use strict';

  const A = window.ARCHIVE || {};
  const $ = (s, r) => (r || document).querySelector(s);
  const $$ = (s, r) => Array.from((r || document).querySelectorAll(s));
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  const COUNTS = {
    photos: (A.photos || []).length,
    songs: (A.tracks || []).length,
    notes: (A.notes || []).length,
    alphabet: (A.alphabet || []).length,
    wishes: (A.wishes || []).length
  };

  const store = {
    get(k, d) {
      try { const v = localStorage.getItem('archive.' + k); return v === null ? d : v; }
      catch (e) { return d; }
    },
    set(k, v) {
      try { localStorage.setItem('archive.' + k, v); } catch (e) {}
    }
  };

  function toast(msg) {
    if (window.archiveToast) window.archiveToast(msg);
  }

  function parseJSON(str, fallback) {
    try { const v = JSON.parse(str); return v == null ? fallback : v; }
    catch (e) { return fallback; }
  }

  function confetti(count, origin) {
    if (reduce) return;
    const colors = ['#f7d24f', '#ffe9a8', '#ffffff', '#e9b52a'];
    const o = origin || { x: innerWidth / 2, y: innerHeight / 2 };
    for (let i = 0; i < (count || 34); i++) {
      const el = document.createElement('span');
      el.className = 'confetti';
      const a = Math.random() * Math.PI * 2;
      const dist = 90 + Math.random() * 260;
      el.style.left = o.x + 'px';
      el.style.top = o.y + 'px';
      el.style.background = colors[i % colors.length];
      el.style.setProperty('--dx', Math.cos(a) * dist + 'px');
      el.style.setProperty('--dy', Math.sin(a) * dist - 60 + 'px');
      el.style.setProperty('--rot', (Math.random() * 720 - 360) + 'deg');
      el.style.setProperty('--dur', (1.2 + Math.random() * .9) + 's');
      el.style.borderRadius = Math.random() > .5 ? '50%' : '1px';
      document.body.appendChild(el);
      setTimeout(() => el.remove(), 2400);
    }
  }

  /* ---------- reveals ---------- */

  let revealIO = null;

  function animateReveal(el) {
    if (el.dataset.revealed) return;
    el.dataset.revealed = '1';
    if (reduce || typeof el.animate !== 'function') return;
    const raw = el.getAttribute('data-delay') || '0';
    const delay = parseFloat(raw) * (raw.indexOf('ms') > -1 ? 1 : 1000);
    el.animate(
      [
        { opacity: 0, transform: 'translateY(16px)', clipPath: 'inset(0 100% 0 0)' },
        { opacity: 1, transform: 'none', clipPath: 'inset(0 0 0 0)' }
      ],
      { duration: 780, delay: isFinite(delay) ? delay : 0, easing: 'cubic-bezier(.22,1,.36,1)', fill: 'backwards' }
    );
  }

  function observeReveals(root) {
    if (!('IntersectionObserver' in window)) return;
    if (!revealIO) {
      revealIO = new IntersectionObserver(entries => {
        entries.forEach(entry => {
          if (!entry.isIntersecting) return;
          revealIO.unobserve(entry.target);
          animateReveal(entry.target);
        });
      }, { threshold: .08, rootMargin: '0px 0px -7% 0px' });
    }
    $$('[data-reveal]', root || document).forEach(el => {
      if (el.dataset.revealed) return;
      const rect = el.getBoundingClientRect();
      // Already on screen: keep it visible, no flash.
      if (rect.top < window.innerHeight && rect.bottom > 0) {
        el.dataset.revealed = '1';
        return;
      }
      revealIO.observe(el);
    });
  }

  /* ---------- totals ---------- */

  function initTotals() {
    $$('[data-total]').forEach(el => {
      const key = el.getAttribute('data-total');
      if (COUNTS[key] == null) return;
      const pad = parseInt(el.getAttribute('data-pad') || '0', 10);
      el.textContent = pad ? String(COUNTS[key]).padStart(pad, '0') : String(COUNTS[key]);
    });
  }

  /* ---------- count up ---------- */

  function initCounters() {
    const els = $$('[data-count]');
    if (!els.length) return;

    els.forEach(el => {
      const raw = el.getAttribute('data-count');
      if (COUNTS[raw] != null) el.setAttribute('data-count', String(COUNTS[raw]));
    });

    const run = el => {
      const target = parseFloat(el.getAttribute('data-count')) || 0;
      const suffix = el.getAttribute('data-suffix') || '';
      const padTo = parseInt(el.getAttribute('data-pad') || '0', 10);
      const dur = reduce ? 1 : 1500;
      const start = performance.now();

      const paint = v => {
        let num = String(Math.round(v));
        if (padTo) num = num.padStart(padTo, '0');
        el.textContent = num + suffix;
      };

      const step = now => {
        const t = Math.min(1, (now - start) / dur);
        const eased = 1 - Math.pow(1 - t, 3);
        paint(target * eased);
        if (t < 1) requestAnimationFrame(step);
        else paint(target);
      };
      requestAnimationFrame(step);
    };

    if (!('IntersectionObserver' in window)) { els.forEach(run); return; }
    const io = new IntersectionObserver(entries => {
      entries.forEach(e => {
        if (!e.isIntersecting) return;
        io.unobserve(e.target);
        run(e.target);
      });
    }, { threshold: .4 });
    els.forEach(el => io.observe(el));
  }

  /* ---------- home strip ---------- */

  function initHomeStrip() {
    const strip = document.getElementById('homeStrip');
    if (!strip) return;
    const photos = (A.photos || []).slice(0, 5);
    strip.innerHTML = photos.map((p, i) => `
      <a href="gallery.html">
        <img src="${p.src}" alt="${p.title}" loading="${i === 0 ? 'eager' : 'lazy'}" decoding="async">
        <span>${p.title}</span>
      </a>`).join('');
  }

  /* ---------- hero tilt ---------- */

  function initHeroTilt() {
    const frame = $('.hero__frame');
    if (!frame || reduce || !window.matchMedia('(hover: hover) and (pointer: fine)').matches) return;
    const wrap = frame.parentElement;
    let raf = null;
    const set = (rx, ry, tx, ty) => {
      frame.style.transform = `perspective(900px) rotateX(${rx}deg) rotateY(${ry}deg) translate3d(${tx}px, ${ty}px, 0)`;
    };
    wrap.addEventListener('pointermove', e => {
      const r = wrap.getBoundingClientRect();
      const px = (e.clientX - r.left) / r.width - .5;
      const py = (e.clientY - r.top) / r.height - .5;
      if (raf) cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => set(-py * 7, px * 9, px * 6, py * 4));
    });
    wrap.addEventListener('pointerleave', () => {
      if (raf) cancelAnimationFrame(raf);
      frame.style.transition = 'transform .8s cubic-bezier(.22,1,.36,1)';
      set(0, 0, 0, 0);
      setTimeout(() => { frame.style.transition = ''; }, 800);
    });
  }

  /* ---------- gallery + lightbox ---------- */

  function initGallery() {
    const grid = document.getElementById('galleryGrid');
    if (!grid) return;

    const photos = A.photos || [];
    if (!photos.length) {
      grid.innerHTML = '<p class="guest-empty">Photographs coming soon.</p>';
      return;
    }

    grid.innerHTML = photos.map((p, i) => `
      <figure class="gallery-item" data-index="${i}" data-tag="${p.tag}" tabindex="0" role="button"
        aria-label="Open photograph: ${p.title}" data-reveal data-delay="${((i % 3) * .04).toFixed(2)}s">
        <img src="${p.src}" alt="${p.title}" loading="${i < 4 ? 'eager' : 'lazy'}" decoding="async" draggable="false">
        <figcaption><b>${p.title}</b><span>${p.tag}</span></figcaption>
      </figure>`).join('');

    const tags = [];
    photos.forEach(p => { if (p.tag && tags.indexOf(p.tag) === -1) tags.push(p.tag); });

    const filters = document.getElementById('galleryFilters');
    let activeTag = 'all';
    let visible = photos.map((_, i) => i);

    if (filters) {
      const counts = t => t === 'all' ? photos.length : photos.filter(p => p.tag === t).length;
      filters.innerHTML = ['all'].concat(tags).map(t => `
        <button class="filter${t === 'all' ? ' is-active' : ''}" type="button" data-filter="${t}">
          ${t === 'all' ? 'everything' : t}<span>${counts(t)}</span>
        </button>`).join('');
    }

    const countEl = document.getElementById('galleryCount');
    function paintCount() {
      if (!countEl) return;
      countEl.textContent = String(visible.length).padStart(2, '0') + ' / ' + String(photos.length).padStart(2, '0') + ' frames';
    }

    function applyFilter(tag) {
      activeTag = tag;
      visible = [];
      $$('.gallery-item', grid).forEach(el => {
        const i = parseInt(el.getAttribute('data-index'), 10);
        const show = tag === 'all' || el.getAttribute('data-tag') === tag;
        el.classList.toggle('is-hidden', !show);
        if (show) visible.push(i);
      });
      $$('.filter', filters).forEach(b => {
        b.classList.toggle('is-active', b.getAttribute('data-filter') === tag);
      });
      paintCount();
      if (lightbox && lightbox.classList.contains('is-open')) closeLB();
    }

    paintCount();

    if (filters) {
      filters.addEventListener('click', e => {
        const btn = e.target.closest('[data-filter]');
        if (!btn) return;
        applyFilter(btn.getAttribute('data-filter'));
      });
    }

    /* lightbox */

    const lb = document.createElement('div');
    lb.className = 'lightbox';
    lb.id = 'lightbox';
    lb.setAttribute('role', 'dialog');
    lb.setAttribute('aria-modal', 'true');
    lb.setAttribute('aria-label', 'Photograph viewer');
    lb.innerHTML = `
      <div class="lightbox__stage">
        <button class="lb-btn lb-btn--close" type="button" data-lb="close" aria-label="Close viewer">
          <svg aria-hidden="true"><use href="#i-close"/></svg>
        </button>
        <button class="lb-btn lightbox__nav lightbox__nav--prev" type="button" data-lb="prev" aria-label="Previous photograph">
          <svg aria-hidden="true"><use href="#i-left"/></svg>
        </button>
        <img class="lightbox__img" id="lbImg" alt="">
        <button class="lb-btn lightbox__nav lightbox__nav--next" type="button" data-lb="next" aria-label="Next photograph">
          <svg aria-hidden="true"><use href="#i-right"/></svg>
        </button>
      </div>
      <div class="lightbox__bar">
        <div>
          <div class="lightbox__cap" id="lbCap"></div>
          <div class="lightbox__count" id="lbCount"></div>
        </div>
        <div class="lightbox__tools">
          <button class="lb-btn lb-play" type="button" data-lb="play" aria-label="Start slideshow">
            <svg class="i-play" aria-hidden="true"><use href="#i-play"/></svg>
            <svg class="i-pause" aria-hidden="true"><use href="#i-pause"/></svg>
          </button>
          <button class="lb-btn" type="button" data-lb="prev" aria-label="Previous">
            <svg aria-hidden="true"><use href="#i-left"/></svg>
          </button>
          <button class="lb-btn" type="button" data-lb="next" aria-label="Next">
            <svg aria-hidden="true"><use href="#i-right"/></svg>
          </button>
          <button class="lb-btn" type="button" data-lb="close" aria-label="Close">
            <svg aria-hidden="true"><use href="#i-close"/></svg>
          </button>
        </div>
      </div>`;
    document.body.appendChild(lb);
    const lightbox = lb;

    const img = document.getElementById('lbImg');
    const cap = document.getElementById('lbCap');
    const count = document.getElementById('lbCount');
    let current = 0;
    let slideTimer = null;
    let lastFocus = null;

    function paintLB() {
      const photo = photos[current];
      if (!photo) return;
      img.src = photo.src;
      img.alt = photo.title;
      cap.textContent = photo.caption || photo.title;
      count.textContent = String(current + 1).padStart(2, '0') + ' / ' + String(photos.length).padStart(2, '0') + ' — ' + photo.tag;
    }

    function step(dir) {
      const pos = visible.indexOf(current);
      const nextPos = (pos + dir + visible.length) % visible.length;
      current = visible[nextPos];
      paintLB();
    }

    function openLB(i) {
      current = i;
      lastFocus = document.activeElement;
      paintLB();
      lightbox.classList.add('is-open');
      document.body.style.overflow = 'hidden';
      const closeBtn = lightbox.querySelector('[data-lb="close"]');
      if (closeBtn) closeBtn.focus({ preventScroll: true });
    }

    function closeLB() {
      lightbox.classList.remove('is-open');
      lightbox.classList.remove('is-playing');
      document.body.style.overflow = '';
      stopSlide();
      if (lastFocus && lastFocus.focus) lastFocus.focus({ preventScroll: true });
    }

    function startSlide() {
      if (slideTimer || visible.length < 2) return;
      lightbox.classList.add('is-playing');
      lightbox.querySelector('[data-lb="play"]').setAttribute('aria-label', 'Pause slideshow');
      slideTimer = setInterval(() => step(1), 3400);
    }

    function stopSlide() {
      if (slideTimer) clearInterval(slideTimer);
      slideTimer = null;
      lightbox.classList.remove('is-playing');
      const btn = lightbox.querySelector('[data-lb="play"]');
      if (btn) btn.setAttribute('aria-label', 'Start slideshow');
    }

    function toggleSlide() {
      if (slideTimer) stopSlide();
      else startSlide();
    }

    grid.addEventListener('click', e => {
      const item = e.target.closest('.gallery-item');
      if (!item) return;
      openLB(parseInt(item.getAttribute('data-index'), 10));
    });

    grid.addEventListener('keydown', e => {
      if (e.key !== 'Enter' && e.key !== ' ') return;
      const item = e.target.closest('.gallery-item');
      if (!item) return;
      e.preventDefault();
      openLB(parseInt(item.getAttribute('data-index'), 10));
    });

    lightbox.addEventListener('click', e => {
      const btn = e.target.closest('[data-lb]');
      if (btn) {
        const action = btn.getAttribute('data-lb');
        if (action === 'close') closeLB();
        if (action === 'prev') { stopSlide(); step(-1); }
        if (action === 'next') { stopSlide(); step(1); }
        if (action === 'play') toggleSlide();
        return;
      }
      if (e.target === lightbox || e.target.classList.contains('lightbox__stage')) closeLB();
    });

    document.addEventListener('keydown', e => {
      if (!lightbox.classList.contains('is-open')) return;
      if (e.key === 'Escape') closeLB();
      if (e.key === 'ArrowLeft') { stopSlide(); step(-1); }
      if (e.key === 'ArrowRight') { stopSlide(); step(1); }
    });

    let sx = null;
    img.addEventListener('pointerdown', e => { sx = e.clientX; });
    img.addEventListener('pointerup', e => {
      if (sx === null) return;
      const dx = e.clientX - sx;
      sx = null;
      if (Math.abs(dx) < 44) return;
      stopSlide();
      step(dx < 0 ? 1 : -1);
    });

    if (countEl) paintCount();
  }

  /* ---------- alphabet ---------- */

  function initAlphabet() {
    const grid = document.getElementById('alphabetGrid');
    if (!grid) return;
    const list = A.alphabet || [];
    grid.innerHTML = list.map((a, i) => `
      <article class="alpha__card" data-reveal data-delay="${((i % 4) * .05).toFixed(2)}s">
        <span class="alpha__letter">${a.letter}</span>
        <span class="alpha__word">${a.word}</span>
        <span class="alpha__line">${a.line}</span>
      </article>`).join('');
  }

  /* ---------- wishlist ---------- */

  function initWishlist() {
    const list = document.getElementById('wishList');
    if (!list) return;

    const wishes = A.wishes || [];
    let done = parseJSON(store.get('wishes', '[]'), []);
    if (!Array.isArray(done)) done = [];
    done = done.filter(n => Number.isInteger(n) && n >= 0 && n < wishes.length);

    const ring = document.getElementById('wishRing');
    const ringNum = document.getElementById('wishPercent');
    const ringSub = document.getElementById('wishSub');
    const totalEl = document.getElementById('wishTotal');

    const circle = ring ? ring.querySelector('.ring__fg') : null;
    let circumference = 0;
    if (circle) {
      const r = parseFloat(circle.getAttribute('r')) || 64;
      circumference = 2 * Math.PI * r;
      circle.style.strokeDasharray = circumference.toFixed(2);
    }

    function paintRing() {
      const ratio = wishes.length ? done.length / wishes.length : 0;
      if (circle) circle.style.strokeDashoffset = (circumference * (1 - ratio)).toFixed(2);
      if (ringNum) ringNum.innerHTML = Math.round(ratio * 100) + '<small>%</small>';
      if (ringSub) {
        ringSub.textContent = done.length === wishes.length && wishes.length
          ? 'all of them. now the hard part.'
          : done.length + ' of ' + wishes.length + ' tomorrows planned';
      }
      if (totalEl) totalEl.textContent = String(wishes.length).padStart(2, '0');
    }

    list.innerHTML = wishes.map((w, i) => `
      <div class="wish${done.indexOf(i) > -1 ? ' is-done' : ''}" data-wish="${i}" role="button" tabindex="0"
        aria-pressed="${done.indexOf(i) > -1}" aria-label="${w.title}">
        <span class="wish__check"><svg aria-hidden="true"><use href="#i-check"/></svg></span>
        <span class="wish__text">
          <b>${w.title}</b>
          <span>${w.note}</span>
        </span>
        <span class="wish__tag"><span class="wish__done-note">done</span><span class="wish__tag-note">${w.tag}</span></span>
      </div>`).join('');

    paintRing();

    function toggle(i, el, ev) {
      const pos = done.indexOf(i);
      if (pos > -1) done.splice(pos, 1);
      else {
        done.push(i);
        const r = el.getBoundingClientRect();
        confetti(24, { x: r.left + 30, y: r.top + r.height / 2 });
      }
      el.classList.toggle('is-done', pos === -1);
      el.setAttribute('aria-pressed', String(pos === -1));
      store.set('wishes', JSON.stringify(done));
      paintRing();
      if (done.length === wishes.length && wishes.length) {
        const rect = ring ? ring.getBoundingClientRect() : { left: innerWidth / 2, top: innerHeight / 2, width: 0, height: 0 };
        confetti(60, { x: rect.left + rect.width / 2, y: rect.top + rect.height / 2 });
        toast('every tomorrow, ticked');
      }
    }

    list.addEventListener('click', e => {
      const el = e.target.closest('[data-wish]');
      if (!el) return;
      toggle(parseInt(el.getAttribute('data-wish'), 10), el, e);
    });

    list.addEventListener('keydown', e => {
      if (e.key !== 'Enter' && e.key !== ' ') return;
      const el = e.target.closest('[data-wish]');
      if (!el) return;
      e.preventDefault();
      toggle(parseInt(el.getAttribute('data-wish'), 10), el, e);
    });

    const reset = document.querySelector('[data-wishes-reset]');
    if (reset) {
      reset.addEventListener('click', () => {
        done = [];
        store.set('wishes', '[]');
        $$('.wish', list).forEach(w => {
          w.classList.remove('is-done');
          w.setAttribute('aria-pressed', 'false');
        });
        paintRing();
        toast('list cleared');
      });
    }
  }

  /* ---------- notes ---------- */

  function initNotes() {
    const grid = document.getElementById('notesGrid');
    if (!grid) return;

    const notes = A.notes || [];
    grid.innerHTML = notes.map((n, i) => `
      <button class="envelope" type="button" data-note="${i}" data-reveal data-delay="${((i % 2) * .06).toFixed(2)}s">
        <span class="envelope__top">
          <span class="envelope__num">letter ${String(i + 1).padStart(2, '0')}</span>
          <span class="envelope__seal">${String.fromCharCode(65 + (i % 26))}</span>
        </span>
        <span class="envelope__when">${n.when}</span>
        <span class="envelope__open">open it <svg aria-hidden="true"><use href="#i-arrow"/></svg></span>
      </button>`).join('');

    const modal = document.createElement('div');
    modal.className = 'note-modal';
    modal.id = 'noteModal';
    modal.setAttribute('role', 'dialog');
    modal.setAttribute('aria-modal', 'true');
    modal.innerHTML = `
      <article class="note-paper">
        <button class="note-paper__close" type="button" data-note-close aria-label="Close letter">
          <svg aria-hidden="true"><use href="#i-close"/></svg>
        </button>
        <div class="note-paper__when" id="noteWhen"></div>
        <h3 id="noteTitle"></h3>
        <div id="noteBody"></div>
        <div class="note-paper__sign" id="noteSign"></div>
      </article>`;
    document.body.appendChild(modal);

    let lastFocus = null;

    function open(i) {
      const n = notes[i];
      if (!n) return;
      lastFocus = document.activeElement;
      document.getElementById('noteWhen').textContent = n.when;
      document.getElementById('noteTitle').textContent = n.title;
      const body = document.getElementById('noteBody');
      body.innerHTML = '';
      n.body.forEach(p => {
        const el = document.createElement('p');
        el.textContent = p;
        body.appendChild(el);
      });
      const sign = document.getElementById('noteSign');
      sign.textContent = '— ' + n.sign;
      modal.classList.add('is-open');
      document.body.style.overflow = 'hidden';
      const close = modal.querySelector('[data-note-close]');
      if (close) close.focus({ preventScroll: true });
    }

    function close() {
      modal.classList.remove('is-open');
      document.body.style.overflow = '';
      if (lastFocus && lastFocus.focus) lastFocus.focus({ preventScroll: true });
    }

    grid.addEventListener('click', e => {
      const btn = e.target.closest('[data-note]');
      if (!btn) return;
      open(parseInt(btn.getAttribute('data-note'), 10));
    });

    modal.addEventListener('click', e => {
      if (e.target === modal || e.target.closest('[data-note-close]')) close();
    });

    document.addEventListener('keydown', e => {
      if (e.key === 'Escape' && modal.classList.contains('is-open')) close();
    });

    const random = document.querySelector('[data-random-note]');
    if (random) {
      random.addEventListener('click', () => {
        let i = Math.floor(Math.random() * notes.length);
        if (notes.length > 1 && i === open.last) i = (i + 1) % notes.length;
        open.last = i;
        open(i);
      });
    }
  }

  /* ---------- guestbook ---------- */

  function initGuestbook() {
    const wall = document.getElementById('guestWall');
    const form = document.getElementById('guestForm');
    if (!wall || !form) return;

    const nameEl = document.getElementById('guestName');
    const msgEl = document.getElementById('guestMessage');
    const countEl = document.getElementById('guestCount');

    function ago(ts) {
      const s = Math.max(1, Math.floor((Date.now() - ts) / 1000));
      if (s < 60) return 'just now';
      const m = Math.floor(s / 60);
      if (m < 60) return m + 'm ago';
      const h = Math.floor(m / 60);
      if (h < 24) return h + 'h ago';
      const d = Math.floor(h / 24);
      if (d < 30) return d + 'd ago';
      return new Date(ts).toLocaleDateString('en-GB', { day: 'numeric', month: 'short' });
    }

    let entries = parseJSON(store.get('guestbook', 'null'), null);
    if (!Array.isArray(entries)) {
      entries = [
        { name: 'a friend', text: 'this whole thing is unreasonably lovely. do not delete it.', ts: Date.now() - 1000 * 60 * 60 * 52 },
        { name: 'M', text: 'the gallery made me smile. keep adding to it.', ts: Date.now() - 1000 * 60 * 60 * 9 }
      ];
      store.set('guestbook', JSON.stringify(entries));
    }

    function render() {
      wall.innerHTML = '';
      if (!entries.length) {
        wall.innerHTML = '<div class="guest-empty">No notes yet. Leave the first one.</div>';
      }
      entries.slice().sort((a, b) => b.ts - a.ts).forEach(n => {
        const card = document.createElement('div');
        card.className = 'guest-note';
        const head = document.createElement('div');
        head.className = 'guest-note__head';
        const name = document.createElement('b');
        name.textContent = n.name || 'anonymous';
        const time = document.createElement('span');
        time.textContent = ago(n.ts);
        head.appendChild(name);
        head.appendChild(time);
        const p = document.createElement('p');
        p.textContent = n.text;
        card.appendChild(head);
        card.appendChild(p);
        wall.appendChild(card);
      });
      if (countEl) countEl.textContent = String(entries.length).padStart(2, '0') + ' note' + (entries.length === 1 ? '' : 's');
    }

    render();

    form.addEventListener('submit', e => {
      e.preventDefault();
      const name = (nameEl.value || '').trim().slice(0, 24) || 'anonymous';
      const text = (msgEl.value || '').trim().slice(0, 240);
      if (!text) {
        msgEl.focus();
        toast('write something first');
        return;
      }
      entries.push({ name, text, ts: Date.now() });
      if (entries.length > 60) entries = entries.slice(-60);
      store.set('guestbook', JSON.stringify(entries));
      form.reset();
      render();
      toast('note left — thank you');
      confetti(18, { x: innerWidth / 2, y: innerHeight * .7 });
    });
  }

  /* ---------- music (local audio, no ads) ---------- */

  function youtubeId(value) {
    const str = String(value || '').trim();
    if (!str) return '';
    if (/^[a-zA-Z0-9_-]{11}$/.test(str)) return str;
    const m = str.match(/(?:youtu\.be\/|youtube\.com\/(?:watch\?v=|embed\/|shorts\/|live\/))([a-zA-Z0-9_-]{11})/);
    return m ? m[1] : '';
  }

  function initMusic() {
    const audio = document.getElementById('audioPlayer');
    const list = document.getElementById('musicList');
    if (!audio || !list) return;

    const tracks = A.tracks || [];
    const title = document.getElementById('musicTitle');
    const artist = document.getElementById('musicArtist');
    const note = document.getElementById('musicNote');
    const count = document.getElementById('musicCount');
    const player = document.querySelector('.record');
    const toggle = document.getElementById('audioToggle');
    const prev = document.getElementById('audioPrev');
    const next = document.getElementById('audioNext');
    const seek = document.getElementById('audioSeek');
    const cur = document.getElementById('audioCur');
    const dur = document.getElementById('audioDur');
    const initial = document.getElementById('playerInitial');
    const coverTitle = document.getElementById('playerCoverTitle');
    const coverArtist = document.getElementById('playerCoverArtist');
    const watch = document.getElementById('watchVideo');
    const video = document.getElementById('songVideo');
    const screen = document.querySelector('.record__screen');

    if (count) count.textContent = String(tracks.length).padStart(2, '0');

    if (!tracks.length) {
      list.innerHTML = '<p class="music-empty">No songs added yet. Add one in js/data.js.</p>';
      return;
    }

    tracks.forEach(t => {
      t._id = youtubeId(t.youtube || t.src);
      t._src = t.audio || (t._id ? 'assets/audio/' + t._id + '.m4a' : '');
      t._video = t.video || (t._id ? 'assets/video/' + t._id + '.mp4' : '');
      t._poster = t.poster || (t._id ? 'assets/video/' + t._id + '.jpg' : '');
    });

    function syncVideo() {
      if (!video) return;
      const t = tracks[index];
      if (!t || !t._video || audio.paused || video.readyState < 2) return;
      if (Math.abs(video.currentTime - audio.currentTime) > .45) {
        video.currentTime = audio.currentTime;
      }
    }

    function startVideo() {
      if (!video) return;
      const t = tracks[index];
      if (!t || !t._video) return;
      if (player) player.classList.add('is-started');
      if (video.readyState >= 1 && Math.abs(video.currentTime - audio.currentTime) > .45) {
        video.currentTime = audio.currentTime;
      }
      const p = video.play();
      if (p && p.catch) p.catch(() => {});
    }

    function stopVideo() {
      if (video) video.pause();
    }

    let index = 0;

    const fmt = seconds => {
      if (!isFinite(seconds) || seconds < 0) return '0:00';
      const m = Math.floor(seconds / 60);
      const s = Math.floor(seconds % 60);
      return m + ':' + String(s).padStart(2, '0');
    };

    function paintTime() {
      const total = audio.duration || 0;
      const pct = total ? (audio.currentTime / total) * 100 : 0;
      if (seek) {
        seek.value = String(Math.round(pct * 10));
        seek.style.setProperty('--progress', pct.toFixed(2) + '%');
      }
      if (cur) cur.textContent = fmt(audio.currentTime);
      if (dur) dur.textContent = fmt(total);
    }

    function setPlaying(on) {
      if (player) player.classList.toggle('is-playing', on);
      if (toggle) {
        toggle.setAttribute('aria-label', on ? 'Pause' : 'Play');
        toggle.setAttribute('aria-pressed', String(on));
      }
    }

    function paintRows() {
      $$('.music-row', list).forEach((row, i) => {
        const active = i === index;
        row.classList.toggle('is-active', active);
        row.setAttribute('aria-pressed', String(active));
        const action = row.querySelector('.music-row__action');
        if (action) action.textContent = active && !audio.paused ? 'playing' : (active ? 'paused' : 'play');
      });
    }

    function load(i, autoplay) {
      index = (i + tracks.length) % tracks.length;
      const t = tracks[index];
      if (t._src) {
        audio.src = t._src;
        audio.load();
      } else {
        audio.removeAttribute('src');
      }
      if (title) title.textContent = t.title;
      if (artist) artist.textContent = t.artist || 'Aneeba';
      if (note) note.textContent = t.note || 'A song that feels like us.';
      if (initial) initial.textContent = String(t.title || 'A').trim().charAt(0).toUpperCase();
      if (coverTitle) coverTitle.textContent = t.title;
      if (coverArtist) coverArtist.textContent = t.artist || '';
      if (watch && t._id) watch.href = 'https://www.youtube.com/watch?v=' + t._id;
      if (video) {
        video.pause();
        video.style.display = '';
        if (t._video) {
          if (video.getAttribute('src') !== t._video) {
            video.src = t._video;
            video.load();
          }
        } else {
          video.removeAttribute('src');
          video.load();
        }
        if (t._poster) video.setAttribute('poster', t._poster);
        else video.removeAttribute('poster');
      }
      if (player) player.classList.remove('is-started');
      if (cur) cur.textContent = '0:00';
      if (dur) dur.textContent = '0:00';
      if (seek) {
        seek.value = '0';
        seek.style.setProperty('--progress', '0%');
      }
      paintRows();
      if (autoplay && t._src) {
        const p = audio.play();
        if (p && p.catch) p.catch(() => setPlaying(false));
      } else {
        setPlaying(false);
      }
    }

    list.innerHTML = tracks.map((t, i) => `
      <button class="music-row${i === 0 ? ' is-active' : ''}" type="button" data-song="${i}" aria-pressed="${i === 0}">
        <span class="music-row__thumb">${t._id ? `<img src="assets/video/${t._id}.jpg" alt="" loading="lazy" decoding="async">` : '<span class="music-row__note">♪</span>'}</span>
        <span class="music-row__text"><b>${t.title}</b><span>${t.artist || ''}${t.album ? ' · ' + t.album : ''}</span></span>
        <span class="music-row__action">${i === 0 ? 'paused' : 'play'}</span>
      </button>`).join('');

    list.addEventListener('click', e => {
      const row = e.target.closest('[data-song]');
      if (!row) return;
      const i = parseInt(row.getAttribute('data-song'), 10);
      if (i === index && audio.src) {
        if (audio.paused) {
          const p = audio.play();
          if (p && p.catch) p.catch(() => setPlaying(false));
        } else {
          audio.pause();
        }
        return;
      }
      load(i, true);
    });

    if (toggle) {
      toggle.addEventListener('click', () => {
        if (!audio.src) {
          load(index, true);
          return;
        }
        if (audio.paused) {
          const p = audio.play();
          if (p && p.catch) p.catch(() => setPlaying(false));
        } else {
          audio.pause();
        }
      });
    }

    if (prev) prev.addEventListener('click', () => load(index - 1, true));
    if (next) next.addEventListener('click', () => load(index + 1, true));

    if (seek) {
      seek.addEventListener('input', () => {
        if (audio.duration) audio.currentTime = (Number(seek.value) / 1000) * audio.duration;
        if (video && video.readyState >= 1) video.currentTime = audio.currentTime;
        paintTime();
      });
    }

    function togglePlayback() {
      if (!audio.src) {
        load(index, true);
        return;
      }
      if (audio.paused) {
        const p = audio.play();
        if (p && p.catch) p.catch(() => setPlaying(false));
      } else {
        audio.pause();
      }
    }

    if (screen) {
      screen.addEventListener('click', togglePlayback);
      screen.style.cursor = 'pointer';
    }

    if (video) {
      video.addEventListener('error', () => { video.style.display = 'none'; });
      video.addEventListener('playing', () => {
        if (player) player.classList.add('is-started');
      });
    }

    audio.addEventListener('play', () => { setPlaying(true); startVideo(); paintRows(); });
    audio.addEventListener('pause', () => { setPlaying(false); stopVideo(); paintRows(); });
    audio.addEventListener('timeupdate', () => { paintTime(); syncVideo(); });
    audio.addEventListener('loadedmetadata', paintTime);
    audio.addEventListener('ended', () => load(index + 1, true));
    audio.addEventListener('error', () => setPlaying(false));

    load(0, false);
  }

  /* ---------- today's edition + the compliment press ---------- */

  function initEdition() {
    const dateEl = document.getElementById('editionDate');
    const pressDate = document.getElementById('pressDate');
    if (!dateEl && !pressDate) return;

    const now = new Date();
    const dateStr = now.toLocaleDateString('en-GB', {
      day: '2-digit', month: 'short', year: 'numeric'
    }).toUpperCase();
    if (dateEl) dateEl.textContent = dateStr;
    if (pressDate) pressDate.textContent = dateStr;

    const fortunes = [
      'Someone is thinking about you right now. This is not a metaphor. It is a full-time job.',
      'A small good thing is heading your way. It looks like a message you will read twice.',
      'You will be right about something today. You will be gracious about it. Annoyingly.',
      'The moon has been asked to keep an eye on you. It said yes before I finished the sentence.',
      'A song will find you at exactly the wrong-right moment. Let it.',
      'Today rewards the person who texts first. Consider this your sign. (It is me. I am the sign.)',
      'You are about to be missed more than usual. This is not new information.',
      'Somebody is keeping a screenshot of a conversation with you. It is me. It is this one.',
      'A quiet hour will turn into a good one. No plans required.',
      'You will make someone laugh today without trying. It will be the best part of their day.'
    ];

    const day = Math.floor((now - new Date(now.getFullYear(), 0, 0)) / 86400000);
    const horoscope = document.getElementById('dailyHoroscope');
    if (horoscope) horoscope.textContent = fortunes[day % fortunes.length];

    const number = document.getElementById('dailyNumber');
    if (number) number.textContent = String((day % 9) + 1).padStart(2, '0');

    const song = document.getElementById('dailySong');
    const tracks = A.tracks || [];
    if (song && tracks.length) song.textContent = tracks[day % tracks.length].title;
  }

  function initPress() {
    const lever = document.getElementById('pressLever');
    const ticket = document.getElementById('pressTicket');
    if (!lever || !ticket) return;

    const headline = document.getElementById('pressHeadline');
    const deck = document.getElementById('pressDeck');
    const number = document.getElementById('pressNo');
    if (!document.getElementById('pressDate')) {
      const d = document.createElement('span');
      d.id = 'pressDate';
      ticket.querySelector('.press__ticket-top').appendChild(d);
      d.textContent = new Date().toLocaleDateString('en-GB', {
        day: '2-digit', month: 'short', year: 'numeric'
      }).toUpperCase();
    }

    const stories = [
      ['Local man still not over her', 'Sources confirm he has no plans to be, and that the photos on his phone are mostly of her.'],
      ['Experts agree: her laugh should be studied', '“We have never heard anything like it,” says a panel of one very biased researcher.'],
      ['Area woman accidentally becomes someone’s whole personality', 'He is not seeking help. He has, however, made a website about it.'],
      ['Weather warning: incoming message from her', 'Expect sudden smiling. Schools may close early. Bring a jacket, just in case.'],
      ['Man reads old chat for the third time', '“It holds up,” he says. “Every single time.”'],
      ['Her name ranked number one for the fifth year running', 'The competition was described by organisers as “not really a competition.”'],
      ['Local photo of her causes unprecedented calm', 'Doctors recommend looking at it twice a day. Side effects include saying “aww” out loud.'],
      ['Late-night call lasts four hours, both parties call it “quick”', 'Scientists are baffled. The moon is not. The moon has seen this before.'],
      ['She says “I’m not even that nice”', 'Investigation finds no evidence for this claim. The claim has been sent back for correction.'],
      ['Man builds entire website instead of saying one sentence', 'The site reportedly says it forty-seven times. He denies none of this.'],
      ['Distance still losing to her', 'A rematch is scheduled for every single day until it gives up.'],
      ['“She is the best part,” says local man, again', 'Editor’s note: this is the ninth time this week. It is Tuesday.']
    ];

    let count = parseInt(store.get('press.count', '0'), 10) || 0;
    const paint = () => {
      if (number) number.textContent = String(count).padStart(3, '0');
    };
    paint();

    lever.addEventListener('click', () => {
      count += 1;
      store.set('press.count', String(count));

      let pick = stories[Math.floor(Math.random() * stories.length)];
      if (headline && stories.length > 1) {
        let guard = 0;
        while (pick[0] === headline.textContent && guard < 8) {
          pick = stories[Math.floor(Math.random() * stories.length)];
          guard += 1;
        }
      }

      if (headline) headline.textContent = pick[0];
      if (deck) deck.textContent = pick[1];
      paint();

      ticket.classList.remove('is-new');
      void ticket.offsetWidth;
      ticket.classList.add('is-new');

      lever.classList.add('is-pulled');
      setTimeout(() => lever.classList.remove('is-pulled'), 520);

      const r = lever.getBoundingClientRect();
      confetti(26, { x: r.left + r.width / 2, y: r.top + r.height / 2 });
    });
  }

  /* ---------- scratch card ---------- */

  function initScratch() {
    const wrap = document.getElementById('scratch');
    const canvas = document.getElementById('scratchCanvas');
    if (!wrap || !canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const actions = document.getElementById('revealActions');
    let revealed = false;
    let painting = false;
    let last = null;
    let moves = 0;
    let cssW = 0, cssH = 0;

    function paintCoat(w, h) {
      const g = ctx.createLinearGradient(0, 0, w, h);
      g.addColorStop(0, '#fffdf4');
      g.addColorStop(.34, '#ffe9a2');
      g.addColorStop(.62, '#fffef9');
      g.addColorStop(1, '#ffd873');
      ctx.globalCompositeOperation = 'source-over';
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, w, h);

      const soft = ctx.createRadialGradient(w * .78, h * .26, 0, w * .78, h * .26, Math.min(w, h) * .55);
      soft.addColorStop(0, 'rgba(255,255,255,.85)');
      soft.addColorStop(1, 'rgba(255,255,255,0)');
      ctx.fillStyle = soft;
      ctx.fillRect(0, 0, w, h);

      ctx.fillStyle = 'rgba(181,138,38,.13)';
      for (let i = 0; i < 240; i++) {
        const x = Math.random() * w;
        const y = Math.random() * h;
        const s = Math.random() > .82 ? 1.8 : 1.1;
        ctx.fillRect(x, y, s, s);
      }

      ctx.save();
      ctx.translate(w / 2, h / 2);
      ctx.rotate(-.07);
      ctx.textAlign = 'center';
      ctx.fillStyle = 'rgba(122,88,16,.68)';
      ctx.font = '600 ' + Math.max(13, Math.round(w * .03)) + 'px "IBM Plex Mono", monospace';
      ctx.fillText('S C R A T C H   T O   R E V E A L', 0, 0);
      ctx.fillStyle = 'rgba(122,88,16,.46)';
      ctx.font = '400 ' + Math.max(9, Math.round(w * .016)) + 'px "IBM Plex Mono", monospace';
      ctx.fillText('drag your finger or cursor across the card', 0, Math.max(18, w * .045));
      ctx.restore();
    }

    function fit() {
      if (revealed) return;
      const rect = wrap.getBoundingClientRect();
      if (!rect.width) return;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      cssW = rect.width;
      cssH = rect.height;
      canvas.width = Math.round(cssW * dpr);
      canvas.height = Math.round(cssH * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      paintCoat(cssW, cssH);
      wrapset();
    }

    function wrapset() { moves = 0; }

    function point(e) {
      const r = canvas.getBoundingClientRect();
      return { x: e.clientX - r.left, y: e.clientY - r.top };
    }

    function scrub(x, y) {
      const radius = Math.max(20, Math.min(cssW, cssH) * .075);
      ctx.globalCompositeOperation = 'destination-out';
      ctx.beginPath();
      ctx.arc(x, y, radius, 0, Math.PI * 2);
      ctx.fill();
      if (last) {
        const dist = Math.hypot(x - last.x, y - last.y);
        const steps = Math.max(1, Math.ceil(dist / (radius * .55)));
        for (let i = 1; i <= steps; i++) {
          const px = last.x + (x - last.x) * (i / steps);
          const py = last.y + (y - last.y) * (i / steps);
          ctx.beginPath();
          ctx.arc(px, py, radius, 0, Math.PI * 2);
          ctx.fill();
        }
      }
      last = { x, y };
    }

    function cleared() {
      const w = canvas.width, h = canvas.height;
      if (!w || !h) return 0;
      const data = ctx.getImageData(0, 0, w, h).data;
      let total = 0, clear = 0;
      for (let i = 3; i < data.length; i += 4 * 24) {
        total++;
        if (data[i] < 40) clear++;
      }
      return total ? clear / total : 0;
    }

    function reveal() {
      if (revealed) return;
      revealed = true;
      wrap.classList.add('is-revealed');
      const card = wrap.closest('.scratch-wrap');
      if (card) card.classList.add('is-revealed');
      if (actions) actions.classList.add('is-on');
      const r = wrap.getBoundingClientRect();
      confetti(56, { x: r.left + r.width / 2, y: r.top + r.height / 2 });
      toast('one last thing, revealed');
    }

    canvas.addEventListener('pointerdown', e => {
      if (revealed) return;
      canvas.setPointerCapture(e.pointerId);
      painting = true;
      last = null;
      const p = point(e);
      scrub(p.x, p.y);
    });

    canvas.addEventListener('pointermove', e => {
      if (!painting || revealed) return;
      const p = point(e);
      scrub(p.x, p.y);
      moves++;
      if (moves % 7 === 0 && cleared() > .42) reveal();
    });

    const stop = () => { painting = false; last = null; if (!revealed && cleared() > .42) reveal(); };
    canvas.addEventListener('pointerup', stop);
    canvas.addEventListener('pointercancel', stop);
    canvas.addEventListener('pointerleave', () => { painting = false; last = null; });

    let t = null;
    window.addEventListener('resize', () => {
      clearTimeout(t);
      t = setTimeout(fit, 180);
    });

    fit();
  }

  /* ---------- pick one ---------- */

  function initPick() {
    const grid = document.getElementById('pickOptions');
    if (!grid) return;

    const status = document.getElementById('pickStatus');
    const wishes = (A.wishes || []).slice(0, 2);
    if (!wishes.length) {
      const box = document.getElementById('pickOne');
      if (box) box.hidden = true;
      return;
    }

    let picked = parseInt(store.get('pick', '-1'), 10);
    if (!Number.isInteger(picked) || picked < 0 || picked >= wishes.length) picked = -1;

    grid.innerHTML = wishes.map((w, i) => `
      <button class="pick-option" type="button" data-pick="${i}" aria-pressed="false">
        <span class="pick-option__num">0${i + 1}</span>
        <span class="pick-option__title">${w.title}</span>
        <span class="pick-option__note">${w.note}</span>
      </button>`).join('');

    const buttons = $$('.pick-option', grid);

    function paint() {
      buttons.forEach((b, i) => {
        const on = i === picked;
        b.classList.toggle('is-picked', on);
        b.setAttribute('aria-pressed', on ? 'true' : 'false');
      });
      if (!status) return;
      status.classList.toggle('is-on', picked !== -1);
      status.textContent = picked === -1
        ? 'nothing picked yet · choose one'
        : 'picked: ' + wishes[picked].title + ' · saved for later';
    }

    buttons.forEach((b, i) => {
      b.addEventListener('click', () => {
        if (picked === i) {
          toast('already picked. still a good choice.');
          return;
        }
        picked = i;
        store.set('pick', String(i));
        paint();
        const r = b.getBoundingClientRect();
        confetti(18, { x: r.left + r.width / 2, y: r.top + r.height / 2 });
        toast('picked. good choice.');
      });
    });

    paint();
  }

  /* ---------- story ---------- */

  function initStory() {
    const list = document.getElementById('storyList');
    if (!list) return;
    const story = A.story || [];
    list.innerHTML = story.map((s, i) => `
      <article class="tl__item" data-reveal data-delay="${(i * .03).toFixed(2)}s">
        <div class="tl__side"><b>${s.index}</b> ${s.label}</div>
        <div class="tl__content">
          <h3>${s.title}</h3>
          <p>${s.text}</p>
          ${s.img ? `<img src="${s.img}" alt="${s.label}" decoding="async">` : ''}
        </div>
      </article>`).join('');
  }

  /* ---------- copy buttons ---------- */

  function initCopy() {
    $$('[data-copy]').forEach(btn => {
      btn.addEventListener('click', async () => {
        const value = btn.getAttribute('data-copy') || location.href;
        try {
          await navigator.clipboard.writeText(value);
          toast('copied — send it to her');
        } catch (e) {
          const ta = document.createElement('textarea');
          ta.value = value;
          ta.style.position = 'fixed';
          ta.style.opacity = '0';
          document.body.appendChild(ta);
          ta.select();
          try { document.execCommand('copy'); toast('copied — send it to her'); }
          catch (err) { toast('could not copy'); }
          ta.remove();
        }
      });
    });
  }

  /* ---------- one question ---------- */

  function initLove() {
    const row = document.getElementById('loveButtons');
    const yes = document.getElementById('loveYes');
    const no = document.getElementById('loveNo');
    if (!row || !yes || !no) return;

    const status = document.getElementById('loveStatus');
    const win = document.getElementById('loveWin');
    const reset = document.getElementById('loveReset');

    const lines = [
      'take your time. not too much time.',
      'hmm. that is not the button I would pick.',
      'the yes button is growing. suspicious.',
      'you know it gets bigger every time, right?',
      'this is a very stubborn no.',
      'the no button is getting smaller. just saying.',
      'okay, now it is personal.',
      'the universe is watching. and so am I.',
      'you are running out of no.',
      'one more and it is gone.',
      'gone. only yes left. (you did this.)'
    ];
    const MAX = 10;
    let count = 0;

    function paint() {
      const g = Math.min(count, MAX);
      const yesSize = 5.5 + g * 0.5;
      const yesFont = 1 + g * 0.12;
      const noSize = Math.max(0, 5.5 - g * 0.55);
      const noFont = Math.max(0, 1 - g * 0.1);

      yes.style.width = yesSize.toFixed(2) + 'rem';
      yes.style.height = yesSize.toFixed(2) + 'rem';
      yes.style.fontSize = yesFont.toFixed(2) + 'rem';

      if (g >= MAX) {
        no.style.display = 'none';
      } else {
        no.style.display = 'inline-flex';
        no.style.width = noSize.toFixed(2) + 'rem';
        no.style.height = noSize.toFixed(2) + 'rem';
        no.style.fontSize = noFont.toFixed(2) + 'rem';
      }

      if (status) {
        status.textContent = lines[Math.min(count, lines.length - 1)];
        status.classList.toggle('is-warn', count > 0);
      }
    }

    no.addEventListener('click', () => {
      if (count < MAX) count += 1;
      paint();
    });

    yes.addEventListener('click', () => {
      if (win) win.hidden = false;
      row.hidden = true;
      if (status) status.hidden = true;
    });

    if (reset) {
      reset.addEventListener('click', () => {
        count = 0;
        paint();
        if (win) win.hidden = true;
        row.hidden = false;
        if (status) status.hidden = false;
        yes.focus();
      });
    }

    paint();
  }

  /* ---------- boot ---------- */

  const boot = () => {
    initHomeStrip();
    initGallery();
    initAlphabet();
    initStory();
    initLove();
    initWishlist();
    initNotes();
    initMusic();
    initGuestbook();
    initScratch();
    initPick();
    initEdition();
    initPress();
    initTotals();
    initCounters();
    initHeroTilt();
    initCopy();
    observeReveals();
  };

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot, { once: true });
  else boot();
})();
