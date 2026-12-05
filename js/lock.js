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
    + 'background:linear-gradient(90deg,rgba(169,124,18,.06) 1px,transparent 1px) 0 0/16.666% 100%,#fffdf4;'
    + 'opacity:1;transition:opacity .4s ease}'
    + '.lock.is-gone{opacity:0;pointer-events:none}'
    + '.lock__card{position:relative;width:min(440px,100%);padding:40px 34px 28px;background:#fff;'
    + 'border:2px solid #1c170b;border-radius:0;box-shadow:none}'
    + '.lock__card::before{content:"";position:absolute;left:0;right:0;top:0;height:6px;'
    + 'background:linear-gradient(90deg,#e8b62a,#f6d36a,#c9971a)}'
    + '.lock__eyebrow{margin:0 0 12px;font-family:"IBM Plex Mono",ui-monospace,monospace;'
    + 'font-size:.58rem;letter-spacing:.24em;text-transform:uppercase;color:#8a6508}'
    + '.lock__title{margin:0 0 12px;font-family:"Instrument Serif",Georgia,"Times New Roman",serif;font-weight:400;'
    + 'font-size:clamp(2.3rem,8vw,3rem);line-height:.95;letter-spacing:-.03em;color:#1c170b}'
    + '.lock__title em{font-style:italic;color:#8a6508}'
    + '.lock__note{margin:0;font-family:"Space Grotesk","Segoe UI",system-ui,sans-serif;font-size:14px;'
    + 'line-height:1.7;color:#7d7150}'
    + '.lock__field{display:block;margin:26px 0 14px}'
    + '.lock__field span{display:block;margin-bottom:8px;font-family:"IBM Plex Mono",ui-monospace,monospace;'
    + 'font-size:.54rem;letter-spacing:.18em;text-transform:uppercase;color:#7d7150}'
    + '.lock__field input{width:100%;padding:13px 15px;border:1px solid rgba(28,23,11,.3);border-radius:0;'
    + 'background:#fffdf4;font-family:"Space Grotesk","Segoe UI",system-ui,sans-serif;font-size:16px;color:#1c170b;'
    + 'letter-spacing:.04em;outline:none;transition:border-color .25s,box-shadow .25s,background .25s}'
    + '.lock__field input:focus{border-color:#1c170b;background:#fff;box-shadow:0 3px 0 0 #e8b62a}'
    + '.lock__btn{width:100%;padding:15px 18px;border:1px solid #1c170b;border-radius:0;cursor:pointer;'
    + 'font-family:"IBM Plex Mono",ui-monospace,monospace;font-size:.58rem;letter-spacing:.2em;'
    + 'text-transform:uppercase;color:#1c170b;'
    + 'background:#e8b62a;'
    + 'box-shadow:none;'
    + 'transition:transform .2s,background .2s,color .2s}'
    + '.lock__btn:hover{background:#1c170b;color:#fffdf4}'
    + '.lock__btn:active{transform:translateY(1px)}'
    + '.lock__err{min-height:1.5em;margin:12px 0 0;font-family:"Space Grotesk","Segoe UI",system-ui,sans-serif;'
    + 'font-size:.8rem;color:#8a6508}'
    + '.lock__foot{margin:18px 0 0;text-align:center;font-family:"IBM Plex Mono",ui-monospace,monospace;'
    + 'font-size:.52rem;letter-spacing:.16em;text-transform:uppercase;color:#7d7150}'
    + '.lock__card.is-wrong{animation:lockShake .42s ease}'
    + '@keyframes lockShake{10%,90%{transform:translateX(-3px) rotate(-.5deg)}'
    + '30%,70%{transform:translateX(5px) rotate(.7deg)}50%{transform:translateX(-5px) rotate(-.7deg)}}'
    + '@media(max-width:520px){.lock{padding:16px}.lock__card{padding:34px 22px 24px}}'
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
