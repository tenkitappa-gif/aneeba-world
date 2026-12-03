/* ============================================================
   ANEEBA — page locks
   A soft, front-end lock on every page. Each page has its own
   word. Nothing is remembered: every refresh, every navigation
   and every new tab starts locked again.

   NOTE: this is a soft lock for privacy, not real security —
   the page source is still public. Real auth needs a server.
   ============================================================ */

(function () {
  var PASSWORDS = {
    home:     'AnEeBa',
    about:    'hum',
    gallery:  'tasveer',
    music:    'sur',
    story:    'safar',
    alphabet: 'fasla',
    wishlist: 'kal',
    notes:    'khat',
    surprise: 'khushiyan',
    lost:     'gum'
  };

  var TITLES = {
    home:     'This little world',
    about:    'About Aneeba',
    gallery:  'The photographs',
    music:    'The songs',
    story:    'The story',
    alphabet: 'The alphabet',
    wishlist: 'Tomorrows',
    notes:    'The letters',
    surprise: 'One last thing',
    lost:     'The quiet page'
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
    + 'background:radial-gradient(760px 580px at 84% 4%,rgba(247,215,226,.94),transparent 64%),'
    + 'radial-gradient(660px 540px at 4% 92%,rgba(250,235,185,.92),transparent 62%),'
    + 'radial-gradient(circle,rgba(120,86,98,.075) 1px,transparent 1.35px) 0 0/24px 24px,#fdf8ee;'
    + 'opacity:1;transition:opacity .45s ease}'
    + '.lock.is-gone{opacity:0;pointer-events:none}'
    + '.lock__card{position:relative;width:min(430px,100%);padding:40px 32px 26px;background:#fffdf8;'
    + 'border:1px solid rgba(120,86,98,.16);border-radius:4px;transform:rotate(-.6deg);'
    + 'box-shadow:4px 6px 0 rgba(228,160,178,.22),0 30px 70px rgba(142,96,110,.24)}'
    + '.lock__card::before{content:"";position:absolute;z-index:2;top:-15px;left:50%;width:118px;height:32px;'
    + 'margin-left:-59px;transform:rotate(-2.5deg);'
    + 'background:repeating-linear-gradient(90deg,rgba(247,226,168,.94) 0 9px,rgba(247,226,168,.74) 9px 18px);'
    + 'clip-path:polygon(2% 9%,100% 0,98% 91%,0 100%)}'
    + '.lock__eyebrow{margin:0 0 8px;font-family:Caveat,"Segoe Script","Bradley Hand",cursive;'
    + 'font-size:1.1rem;color:#a9566f}'
    + '.lock__title{margin:0 0 10px;font-family:Fraunces,Georgia,"Times New Roman",serif;font-weight:300;'
    + 'font-size:clamp(2rem,7vw,2.8rem);line-height:1.05;letter-spacing:-.03em;color:#4b3941}'
    + '.lock__title em{font-style:italic;color:#c96e87}'
    + '.lock__note{margin:0;font-family:Manrope,"Segoe UI",system-ui,sans-serif;font-size:14px;'
    + 'line-height:1.7;color:#8a737c}'
    + '.lock__field{display:block;margin:24px 0 14px}'
    + '.lock__field span{display:block;margin-bottom:7px;font-family:Caveat,"Segoe Script",cursive;'
    + 'font-size:1rem;color:#6f5861}'
    + '.lock__field input{width:100%;padding:13px 14px;border:1px solid rgba(120,86,98,.26);border-radius:3px;'
    + 'background:#fff;font-family:Manrope,"Segoe UI",system-ui,sans-serif;font-size:16px;color:#4b3941;'
    + 'letter-spacing:.04em;outline:none;transition:border-color .25s,box-shadow .25s}'
    + '.lock__field input:focus{border-color:#e4a0b2;box-shadow:0 0 0 3px rgba(228,160,178,.2)}'
    + '.lock__btn{width:100%;padding:12px 18px;border:2px solid #fff;border-radius:3px;cursor:pointer;'
    + 'font-family:Caveat,"Segoe Script",cursive;font-size:1.18rem;color:#4a3039;'
    + 'background:linear-gradient(135deg,#f8d6df,#eaa6ba);'
    + 'box-shadow:3px 4px 0 rgba(201,110,135,.22),0 12px 24px rgba(214,127,150,.22);'
    + 'transition:transform .2s,background .2s,color .2s}'
    + '.lock__btn:hover{background:linear-gradient(135deg,#eda4b8,#d67f96);color:#fff;transform:translateY(-1px)}'
    + '.lock__btn:active{transform:translateY(1px)}'
    + '.lock__err{min-height:1.5em;margin:10px 0 0;font-family:Caveat,"Segoe Script",cursive;'
    + 'font-size:1rem;color:#a9566f}'
    + '.lock__foot{margin:14px 0 0;text-align:center;font-family:Caveat,"Segoe Script",cursive;'
    + 'font-size:.94rem;color:#8a737c}'
    + '.lock__card.is-wrong{animation:lockShake .42s ease}'
    + '@keyframes lockShake{10%,90%{transform:rotate(-.6deg) translateX(-3px)}'
    + '30%,70%{transform:rotate(-.6deg) translateX(5px)}50%{transform:rotate(-.6deg) translateX(-5px)}}'
    + '@media(max-width:520px){.lock{padding:16px}.lock__card{padding:34px 22px 22px;transform:rotate(0)}'
    + '.lock__card.is-wrong{animation:none}.lock__card.is-wrong input{border-color:#d67f96}}'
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
    +   '<p class="lock__eyebrow">private page ✿ ' + page + '</p>'
    +   '<h1 class="lock__title" id="lockTitle">' + title + '</h1>'
    +   '<p class="lock__note">This page is kept under lock. Type its word to come in — each page has its own. Capitals matter.</p>'
    +   '<label class="lock__field"><span>password</span>'
    +     '<input type="password" name="password" autocomplete="current-password" '
    +     'autocapitalize="none" autocorrect="off" spellcheck="false" aria-label="Page password">'
    +   '</label>'
    +   '<button class="lock__btn" type="submit">Unlock this page</button>'
    +   '<p class="lock__err" aria-live="polite"></p>'
    +   '<p class="lock__foot">made only for aneeba · vol. 01</p>'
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
