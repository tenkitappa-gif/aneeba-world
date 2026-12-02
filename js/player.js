/* Persistent audio player + music page playlist. */

(function () {
  'use strict';

  const A = window.ARCHIVE || {};
  const tracks = A.tracks || [];
  const audio = document.getElementById('audio');
  if (!audio || !tracks.length) return;

  const $ = (s, r) => (r || document).querySelector(s);
  const $$ = (s, r) => Array.from((r || document).querySelectorAll(s));

  const store = {
    get(k, d) {
      try { const v = localStorage.getItem('archive.' + k); return v === null ? d : v; }
      catch (e) { return d; }
    },
    set(k, v) {
      try { localStorage.setItem('archive.' + k, v); } catch (e) {}
    }
  };

  const pad = n => String(n).padStart(2, '0');
  const clamp = (n, a, b) => Math.min(b, Math.max(a, n));

  let index = clamp(parseInt(store.get('track', '0'), 10) || 0, 0, tracks.length - 1);
  let shuffle = store.get('shuffle', '0') === '1';
  let repeat = store.get('repeat', 'off');
  if (repeat !== 'off' && repeat !== 'all' && repeat !== 'one') repeat = 'off';
  let savedTime = parseFloat(store.get('time', '0')) || 0;
  let dragging = false;
  let lastSave = 0;

  audio.preload = 'metadata';
  audio.volume = clamp(parseFloat(store.get('volume', '0.8')) || .8, 0, 1);

  function fmt(sec) {
    if (!isFinite(sec) || sec < 0) return '0:00';
    const m = Math.floor(sec / 60);
    return m + ':' + pad(Math.floor(sec % 60));
  }

  function duration() {
    return isFinite(audio.duration) && audio.duration > 0 ? audio.duration : 0;
  }

  /* ---------- markup state ---------- */

  function updateMeta() {
    const t = tracks[index];
    $$('[data-now-title]').forEach(el => { el.textContent = t.title; });
    $$('[data-now-artist]').forEach(el => { el.textContent = t.artist; });
    $$('[data-now-index]').forEach(el => { el.textContent = pad(index + 1) + ' / ' + pad(tracks.length); });
    $$('[data-now-initial]').forEach(el => { el.textContent = (t.title || 'A').trim().charAt(0).toUpperCase(); });

    const title = document.getElementById('playerTitle');
    const artist = document.getElementById('playerArtist');
    if (title) title.textContent = t.title;
    if (artist) artist.textContent = t.artist;

    const trackEls = $$('[data-track]');
    trackEls.forEach(el => {
      const i = parseInt(el.getAttribute('data-track'), 10);
      el.classList.toggle('is-current', i === index);
      if (i !== index) el.classList.remove('is-playing');
      const d = el.querySelector('.track__dur');
      if (i === index && duration() && d) d.textContent = fmt(audio.duration);
    });

    if ('mediaSession' in navigator) {
      try {
        navigator.mediaSession.metadata = new MediaMetadata({
          title: t.title,
          artist: t.artist,
          album: 'Aneeba — archive'
        });
      } catch (e) {}
    }
  }

  function setPlaying(on) {
    document.body.classList.toggle('is-playing', on);
    const player = document.getElementById('player');
    if (player) player.classList.toggle('is-playing', on);

    const cur = $$('[data-track]')[index];
    if (cur) cur.classList.toggle('is-playing', on);

    const mainButtons = $$('.pbtn--main');
    mainButtons.forEach(b => b.setAttribute('aria-label', on ? 'Pause' : 'Play'));

    if (on) store.set('track', index);
  }

  function paintProgress() {
    const d = duration();
    const ratio = d ? clamp(audio.currentTime / d, 0, 1) : 0;

    $$('[data-cur]').forEach(el => { el.textContent = fmt(audio.currentTime); });
    $$('[data-dur]').forEach(el => { el.textContent = d ? fmt(d) : '0:00'; });

    if (!dragging) {
      $$('[data-seek]').forEach(el => {
        el.value = String(Math.round(ratio * 1000));
        el.style.setProperty('--p', (ratio * 100).toFixed(2) + '%');
      });
    }

    const mini = document.getElementById('miniProgress');
    if (mini) mini.style.width = (ratio * 100).toFixed(2) + '%';
  }

  function paintVolume() {
    const v = audio.volume;
    $$('[data-volume]').forEach(el => {
      el.value = String(Math.round(v * 100));
      el.style.setProperty('--p', (v * 100).toFixed(2) + '%');
    });
  }

  function paintModes() {
    $$('[data-p="shuffle"]').forEach(b => {
      b.classList.toggle('is-on', shuffle);
      b.setAttribute('aria-pressed', String(shuffle));
    });
    $$('[data-p="repeat"]').forEach(b => {
      b.classList.toggle('is-on', repeat !== 'off');
      b.classList.toggle('is-one', repeat === 'one');
      b.setAttribute('aria-pressed', String(repeat !== 'off'));
      b.setAttribute('title', repeat === 'one' ? 'Repeat one' : repeat === 'all' ? 'Repeat all' : 'Repeat off');
    });
  }

  /* ---------- transport ---------- */

  function load(i, play) {
    index = (i + tracks.length) % tracks.length;
    savedTime = 0;
    const t = tracks[index];
    audio.src = t.src;
    audio.load();
    updateMeta();
    paintProgress();
    store.set('track', index);
    store.set('time', '0');
    if (play) {
      const p = audio.play();
      if (p && p.catch) p.catch(() => setPlaying(false));
    }
    updateMediaSession();
  }

  function toggle() {
    if (audio.paused) {
      if (!audio.src) load(index, true);
      else {
        const p = audio.play();
        if (p && p.catch) p.catch(() => setPlaying(false));
      }
    } else {
      audio.pause();
      store.set('time', String(audio.currentTime || 0));
    }
  }

  function next() {
    if (shuffle && tracks.length > 1) {
      let n = index;
      while (n === index) n = Math.floor(Math.random() * tracks.length);
      load(n, true);
    } else {
      load(index + 1, true);
    }
  }

  function prev() {
    if (audio.currentTime > 3) { audio.currentTime = 0; return; }
    load(index - 1, true);
  }

  function updateMediaSession() {
    if (!('mediaSession' in navigator)) return;
    try {
      navigator.mediaSession.setActionHandler('play', () => { audio.play(); });
      navigator.mediaSession.setActionHandler('pause', () => { audio.pause(); });
      navigator.mediaSession.setActionHandler('previoustrack', prev);
      navigator.mediaSession.setActionHandler('nexttrack', next);
      navigator.mediaSession.setActionHandler('seekto', e => {
        if (e.seekTime != null) audio.currentTime = e.seekTime;
      });
    } catch (e) {}
  }

  /* ---------- playlist ---------- */

  const list = document.getElementById('playlist');
  if (list) {
    list.innerHTML = tracks.map((t, i) => `
      <div class="track" data-track="${i}" role="button" tabindex="0" aria-label="Play ${t.title} by ${t.artist}">
        <span class="track__num">${pad(i + 1)}</span>
        <span class="track__name"><b>${t.title}</b><span>${t.artist}</span></span>
        <span class="track__album">${t.album || 'archive'}</span>
        <span class="track__right">
          <span class="track__dur" data-track-dur="${i}">—</span>
          <span class="track__eq" aria-hidden="true"><i></i><i></i><i></i></span>
        </span>
      </div>`).join('');

    if (!(navigator.connection && navigator.connection.saveData)) {
      tracks.forEach((t, i) => {
        const probe = new Audio();
        probe.preload = 'metadata';
        probe.src = t.src;
        probe.addEventListener('loadedmetadata', () => {
          const el = list.querySelector('[data-track-dur="' + i + '"]');
          if (el && isFinite(probe.duration)) el.textContent = fmt(probe.duration);
          if (i === index) paintProgress();
          probe.removeAttribute('src');
          try { probe.load(); } catch (e) {}
        }, { once: true });
      });
    }
  }

  /* ---------- events ---------- */

  audio.addEventListener('play', () => setPlaying(true));
  audio.addEventListener('pause', () => setPlaying(false));
  audio.addEventListener('loadedmetadata', () => {
    if (savedTime > 0) {
      audio.currentTime = clamp(savedTime, 0, Math.max(0, duration() - 1));
      savedTime = 0;
    }
    paintProgress();
    updateMeta();
  });
  audio.addEventListener('timeupdate', () => {
    paintProgress();
    const now = performance.now();
    if (now - lastSave > 1200) {
      lastSave = now;
      store.set('time', String(audio.currentTime || 0));
    }
  });
  audio.addEventListener('durationchange', paintProgress);
  audio.addEventListener('ended', () => {
    store.set('time', '0');
    if (repeat === 'one') {
      audio.currentTime = 0;
      const p = audio.play();
      if (p && p.catch) p.catch(() => {});
      return;
    }
    if (repeat === 'off' && index === tracks.length - 1 && !shuffle) {
      setPlaying(false);
      audio.currentTime = 0;
      paintProgress();
      return;
    }
    next();
  });
  audio.addEventListener('error', () => setPlaying(false));

  document.addEventListener('click', e => {
    const mode = e.target.closest('[data-p]');
    if (mode) {
      const action = mode.getAttribute('data-p');
      if (action === 'toggle') { toggle(); return; }
      if (action === 'next') { next(); return; }
      if (action === 'prev') { prev(); return; }
      if (action === 'shuffle') {
        shuffle = !shuffle;
        store.set('shuffle', shuffle ? '1' : '0');
        paintModes();
        return;
      }
      if (action === 'repeat') {
        repeat = repeat === 'off' ? 'all' : repeat === 'all' ? 'one' : 'off';
        store.set('repeat', repeat);
        paintModes();
        return;
      }
    }

    const track = e.target.closest('[data-track]');
    if (track && track.classList.contains('track')) {
      load(parseInt(track.getAttribute('data-track'), 10), true);
    }
  });

  document.addEventListener('keydown', e => {
    if (e.key !== 'Enter' && e.key !== ' ') return;
    const track = e.target.closest('[data-track]');
    if (track && track.classList.contains('track')) {
      e.preventDefault();
      load(parseInt(track.getAttribute('data-track'), 10), true);
    }
  });

  $$('[data-seek]').forEach(el => {
    el.addEventListener('pointerdown', () => { dragging = true; });
    el.addEventListener('input', () => {
      dragging = true;
      const d = duration();
      if (d) {
        audio.currentTime = (parseFloat(el.value) / 1000) * d;
        el.style.setProperty('--p', ((parseFloat(el.value) / 1000) * 100).toFixed(2) + '%');
        $$('[data-cur]').forEach(c => { c.textContent = fmt(audio.currentTime); });
      }
    });
    const done = () => {
      dragging = false;
      paintProgress();
      store.set('time', String(audio.currentTime || 0));
    };
    el.addEventListener('change', done);
    el.addEventListener('pointerup', done);
  });

  $$('[data-volume]').forEach(el => {
    el.addEventListener('input', () => {
      audio.volume = clamp(parseFloat(el.value) / 100, 0, 1);
      el.style.setProperty('--p', (parseFloat(el.value)).toFixed(2) + '%');
      paintVolume();
      store.set('volume', String(audio.volume.toFixed(3)));
    });
  });

  /* ---------- boot ---------- */

  audio.src = tracks[index].src;
  updateMeta();
  paintVolume();
  paintModes();
  paintProgress();
  updateMediaSession();
})();
