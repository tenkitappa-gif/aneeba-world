/* ============================================================
   ANEEBA — page lock
   Only the home page has a lock now; every other page is open.
   Nothing is remembered: every refresh, every navigation and
   every new tab starts locked again.

   NOTE: this is a soft lock for privacy, not real security —
   the page source is still public. Real auth needs a server.
   ============================================================ */

(function () {
  /* Only the home page is gated. Every other page has no entry in
     this map, so the script returns early and stays out of the way. */
  var PASSWORDS = {
    home: 'AnEeBa'
  };

  var TITLES = {
    home: 'Hi, Aneeba.'
  };

  var page = (document.body && document.body.getAttribute('data-page')) || 'home';
  var expected = PASSWORDS[page];
  if (!expected) return;

  /* Hide the real page before it is parsed, so it can never flash
     (or stay open) behind the gate. */
  document.documentElement.classList.add('is-page-locked');

  /* Back/forward can restore a page from bfcache without running
     scripts again. Reload it so the lock always returns. */
  window.addEventListener('pageshow', function (event) {
    if (event.persisted) location.reload();
  });

  var css = ''
    + 'html.is-page-locked{overflow:hidden}'
    + 'html.is-page-locked body>*:not(.lock){visibility:hidden!important}'
    + '.lock{position:fixed;inset:0;z-index:4000;display:grid;place-items:center;padding:22px;'
    + 'background:'
    + 'radial-gradient(820px 620px at 82% 4%,rgba(255,233,155,.9),transparent 64%),'
    + 'radial-gradient(720px 620px at 6% 90%,rgba(250,235,185,.85),transparent 62%),'
    + 'linear-gradient(180deg,#fffdf5,#fffdf0);'
    + 'opacity:1;transition:opacity .45s ease}'
    + '.lock.is-gone{opacity:0;pointer-events:none}'
    + '.lock__card{position:relative;width:min(440px,100%);padding:40px 34px 28px;background:#fff;'
    + 'border:1px solid rgba(150,116,20,.14);border-radius:26px;'
    + 'box-shadow:0 30px 70px rgba(190,150,35,.18)}'
    + '.lock__eyebrow{margin:0 0 10px;font-family:"IBM Plex Mono",ui-monospace,monospace;'
    + 'font-size:.6rem;letter-spacing:.22em;text-transform:uppercase;color:#b8860b}'
    + '.lock__title{margin:0 0 10px;font-family:Fraunces,Georgia,"Times New Roman",serif;font-weight:300;'
    + 'font-size:clamp(2rem,7vw,2.7rem);line-height:1.05;letter-spacing:-.03em;color:#3b3116}'
    + '.lock__title em{font-style:italic;color:#b8860b}'
    + '.lock__note{margin:0;font-family:Manrope,"Segoe UI",system-ui,sans-serif;font-size:14px;'
    + 'line-height:1.7;color:#8a7a4a}'
    + '.lock__field{display:block;margin:24px 0 14px}'
    + '.lock__field span{display:block;margin-bottom:7px;font-family:"IBM Plex Mono",ui-monospace,monospace;'
    + 'font-size:.56rem;letter-spacing:.16em;text-transform:uppercase;color:#8a7a4a}'
    + '.lock__field input{width:100%;padding:13px 15px;border:1px solid rgba(150,116,20,.24);border-radius:13px;'
    + 'background:#fffdf5;font-family:Manrope,"Segoe UI",system-ui,sans-serif;font-size:16px;color:#3b3116;'
    + 'letter-spacing:.04em;outline:none;transition:border-color .25s,box-shadow .25s,background .25s}'
    + '.lock__field input:focus{border-color:#d9a516;background:#fff;box-shadow:0 0 0 4px rgba(217,165,22,.16)}'
    + '.lock__btn{width:100%;padding:14px 18px;border:0;border-radius:999px;cursor:pointer;'
    + 'font-family:"IBM Plex Mono",ui-monospace,monospace;font-size:.6rem;letter-spacing:.16em;'
    + 'text-transform:uppercase;color:#4a3a0a;'
    + 'background:linear-gradient(135deg,#ffe07a,#f4c430);'
    + 'box-shadow:0 10px 24px rgba(217,165,22,.24);'
    + 'transition:transform .2s,background .2s,color .2s,box-shadow .2s}'
    + '.lock__btn:hover{background:linear-gradient(135deg,#f4c430,#d9a516);color:#3b2200;transform:translateY(-2px)}'
    + '.lock__btn:active{transform:translateY(1px)}'
    + '.lock__err{min-height:1.5em;margin:12px 0 0;font-family:Manrope,"Segoe UI",system-ui,sans-serif;'
    + 'font-size:.8rem;color:#8a6508}'
    + '.lock__foot{margin:16px 0 0;text-align:center;font-family:"IBM Plex Mono",ui-monospace,monospace;'
    + 'font-size:.54rem;letter-spacing:.14em;text-transform:uppercase;color:#8a7a4a}'
    + '.lock__card.is-wrong{animation:lockShake .42s ease}'
    + '@keyframes lockShake{10%,90%{transform:translateX(-3px) rotate(-.5deg)}'
    + '30%,70%{transform:translateX(5px) rotate(.7deg)}50%{transform:translateX(-5px) rotate(-.7deg)}}'
    + '@media(max-width:520px){.lock{padding:16px}.lock__card{padding:34px 22px 24px;border-radius:22px}}'
    + '@media(prefers-reduced-motion:reduce){.lock,.lock__card,.lock__btn{transition:none;animation:none}}';

  var style = document.createElement('style');
  style.id = 'lockStyles';
  style.textContent = css;
  document.head.appendChild(style);

  var title = TITLES[page] || 'This page';
  var overlay = document.createElement('div');
  overlay.className = 'lock';
  overlay.setAttribute('role', 'dialog');
  overlay.setAttribute('aria-modal', 'true');
  overlay.setAttribute('aria-labelledby', 'lockTitle');
  overlay.innerHTML = ''
    + '<form class="lock__card" novalidate>'
    +   '<p class="lock__eyebrow">just for you · ' + page + '</p>'
    +   '<h1 class="lock__title" id="lockTitle">' + title + '</h1>'
    +   '<p class="lock__note">This page is private, so it has its own little password. Type the word to come in. Capitals matter.</p>'
    +   '<label class="lock__field"><span>password</span>'
    +     '<input type="password" name="password" autocomplete="current-password" '
    +     'autocapitalize="none" autocorrect="off" spellcheck="false" aria-label="Page password">'
    +   '</label>'
    +   '<button class="lock__btn" type="submit">Let me in</button>'
    +   '<p class="lock__err" aria-live="polite"></p>'
    +   '<p class="lock__foot">made for aneeba · always</p>'
    + '</form>';

  document.body.appendChild(overlay);
  document.documentElement.style.overflow = 'hidden';

  var card = overlay.querySelector('.lock__card');
  var input = overlay.querySelector('input');
  var err = overlay.querySelector('.lock__err');

  setTimeout(function () { try { input.focus(); } catch (e) {} }, 60);

  card.addEventListener('submit', function (event) {
    event.preventDefault();
    var value = String(input.value || '').trim();
    if (!value) {
      err.textContent = 'the page is waiting for its word.';
      input.focus();
      return;
    }
    if (value !== expected) {
      card.classList.remove('is-wrong');
      void card.offsetWidth;
      card.classList.add('is-wrong');
      err.textContent = 'not quite — try again.';
      input.value = '';
      input.focus();
      return;
    }

    err.textContent = '';
    overlay.classList.add('is-gone');
    document.documentElement.classList.remove('is-page-locked');
    document.documentElement.style.overflow = '';
    setTimeout(function () {
      overlay.remove();
      style.remove();
    }, 550);
  });

  overlay.addEventListener('click', function (event) {
    if (event.target === overlay) input.focus();
  });
})();
