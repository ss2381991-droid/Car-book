/* Car Logo Book: a picture book of car brand logos.
   Page 0 is the cover, pages 1..N are the brands (see brands.js), and page N+1 is the last page. */
(function () {
  'use strict';

  var B = globalThis.BRANDS || [];
  var TOTAL = B.length;
  var LAST = TOTAL + 1;

  var root = document.documentElement;
  var stage = document.getElementById('stage');
  var book = document.getElementById('book');
  var prevBtn = document.getElementById('prev');
  var nextBtn = document.getElementById('next');
  var nextMain = document.getElementById('nextMain');
  var nextSub = document.getElementById('nextSub');
  var counter = document.getElementById('counter');
  var toast = document.getElementById('toast');

  var reduceMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var canAnimate = typeof Element.prototype.animate === 'function';
  var TURN_MS = 640;

  var cur = 0;
  var busy = false;

  /* ---------- small helpers ---------- */
  function h(tag, cls, text) {
    var e = document.createElement(tag);
    if (cls) e.className = cls;
    if (text != null) e.textContent = text;
    return e;
  }
  var HOME_SVG =
    '<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">' +
    '<path d="M3.5 11.2 12 4l8.5 7.2M6 9.8V20h4.2v-5.2h3.6V20H18V9.8" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg>';
  var SPEAKER =
    '<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">' +
    '<path d="M4 9.5v5h3.6L12.5 19V5L7.6 9.5H4z" fill="currentColor"/>' +
    '<path class="w1" d="M15.6 9.3a3.8 3.8 0 0 1 0 5.4" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round"/>' +
    '<path class="w2" d="M18.2 6.7a7.4 7.4 0 0 1 0 10.6" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round"/>' +
    '</svg>';
  var EMBLEM =
    '<svg class="emblem" viewBox="0 0 100 100" aria-hidden="true" focusable="false">' +
    '<circle cx="50" cy="50" r="43" fill="none" stroke="currentColor" stroke-width="6"/>' +
    '<circle cx="50" cy="50" r="9" fill="currentColor"/>' +
    '<path d="M50 50V10M50 50L84.6 70M50 50L15.4 70" stroke="currentColor" stroke-width="6" stroke-linecap="round"/>' +
    '</svg>';

  var toastTimer = null;
  function say(msg) {
    toast.textContent = msg;
    toast.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { toast.classList.remove('show'); }, 3200);
  }

  /* ---------- voice ---------- */
  var audio = new Audio();
  audio.preload = 'auto';
  var activeBtn = null;
  try { if (navigator.audioSession) navigator.audioSession.type = 'playback'; } catch (e) { /* iOS 16.4+ only */ }

  function clearPlaying() {
    if (activeBtn) { activeBtn.classList.remove('playing'); activeBtn = null; }
  }
  function stopAudio() {
    try { audio.pause(); } catch (e) { /* ignore */ }
    clearPlaying();
  }
  audio.addEventListener('ended', clearPlaying);
  audio.addEventListener('error', function () {
    if (!audio.getAttribute('src')) return;
    clearPlaying();
    say('The sound could not be loaded. Check your connection and try again.');
  });
  function speak(b, btn, key) {
    key = key || 'audio';
    if (!b[key]) return;
    if (btn === activeBtn && !audio.paused) { stopAudio(); return; }   /* tap again to stop */
    clearPlaying();
    audio.src = b[key];
    activeBtn = btn;
    btn.classList.add('playing');
    var p = audio.play();
    if (p && p.catch) {
      p.catch(function () {
        clearPlaying();
        say('Tap Listen again. Also check that your phone is not on silent.');
      });
    }
  }

  /* ---------- installing the app ---------- */
  var sheet = document.getElementById('sheet');
  var sheetSteps = document.getElementById('sheetSteps');
  var sheetHi = document.getElementById('sheetHi');
  var sheetClose = document.getElementById('sheetClose');
  var deferredPrompt = null;
  var installed = false;

  function isStandalone() {
    return (window.matchMedia && window.matchMedia('(display-mode: standalone)').matches) || navigator.standalone === true;
  }
  function isIOS() {
    return /iphone|ipad|ipod/i.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
  }
  function refreshInstall() {
    var show = !isStandalone() && !installed;
    Array.prototype.forEach.call(document.querySelectorAll('.install'), function (b) { b.hidden = !show; });
  }
  window.addEventListener('beforeinstallprompt', function (e) {
    e.preventDefault();          /* keep Chrome's own banner away; the Install app button replaces it */
    deferredPrompt = e;
    refreshInstall();
  });
  window.addEventListener('appinstalled', function () {
    deferredPrompt = null;
    installed = true;
    refreshInstall();
    say('Installed. Open it from your home screen.');
  });

  function openSheet() {
    var steps, hi;
    if (isIOS()) {
      steps = ['Open this page in Safari.', 'Tap the Share button (the square with an arrow).', 'Scroll down and tap “Add to Home Screen”.', 'Tap Add. The book now opens like an app.'];
      hi = 'Safari में शेयर बटन दबाएँ, फिर “होम स्क्रीन में जोड़ें” चुनें।';
    } else if (/android/i.test(navigator.userAgent)) {
      steps = ['Tap the ⋮ menu at the top right of Chrome.', 'Tap “Install app” or “Add to Home screen”.', 'Tap Install. The book now opens like an app.'];
      hi = 'Chrome में ⋮ मेनू दबाएँ, फिर “ऐप इंस्टॉल करें” या “होम स्क्रीन पर जोड़ें” चुनें।';
    } else {
      steps = ['Open your browser’s menu, or look for an install icon in the address bar.', 'Choose “Install app” or “Add to Home screen”.'];
      hi = 'ब्राउज़र के मेनू में “ऐप इंस्टॉल करें” चुनें।';
    }
    sheetSteps.textContent = '';
    steps.forEach(function (s) { sheetSteps.appendChild(h('li', null, s)); });
    sheetHi.textContent = hi;
    sheet.hidden = false;
    sheetClose.focus();
  }
  function closeSheet() { sheet.hidden = true; }
  sheetClose.addEventListener('click', closeSheet);
  sheet.addEventListener('click', function (e) { if (e.target === sheet) closeSheet(); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && !sheet.hidden) closeSheet(); });

  function onInstall() {
    if (deferredPrompt) {
      var p = deferredPrompt;
      deferredPrompt = null;
      try {
        p.prompt();
        Promise.resolve(p.userChoice).then(function (c) {
          if (c && c.outcome === 'accepted') installed = true;
          refreshInstall();
        });
      } catch (err) { openSheet(); }
      return;
    }
    openSheet();
  }
  function installBtn() {
    var b = h('button', 'again install');
    b.type = 'button';
    b.innerHTML = '<span>Install app</span><small lang="hi">ऐप इंस्टॉल करें</small>';
    b.hidden = isStandalone() || installed;
    b.addEventListener('click', onInstall);
    return b;
  }

  /* ---------- favourites: starred pages move to the front and are remembered ---------- */
  var STORE_KEY = 'carLogoBook.favourites.v1';
  var STAR_SVG =
    '<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">' +
    '<path d="M12 2.8l2.8 5.9 6.4.8-4.7 4.4 1.2 6.4L12 17.2 6.3 20.3l1.2-6.4L2.8 9.5l6.4-.8z"/></svg>';
  var stars = [];        /* English names of the starred brands, in the order they were starred */
  var seq = B.slice();   /* the brands in the order the pages are shown now */
  var warnedStorage = false;

  function loadStars() {
    try {
      var raw = localStorage.getItem(STORE_KEY);
      if (!raw) return [];
      var d = JSON.parse(raw);
      var list = d && d.stars;
      if (!Array.isArray(list)) return [];
      var known = {}, seen = {};
      B.forEach(function (b) { known[b.en] = true; });
      return list.filter(function (n) {
        if (typeof n !== 'string' || !known[n] || seen[n]) return false;
        seen[n] = true;
        return true;
      });
    } catch (e) { return []; }
  }
  function saveStars() {
    try {
      localStorage.setItem(STORE_KEY, JSON.stringify({ v: 1, stars: stars }));
      if (navigator.storage && navigator.storage.persist) navigator.storage.persist().catch(function () { /* optional */ });
      return true;
    } catch (e) { return false; }
  }
  function rebuildSeq() {
    var byName = {};
    B.forEach(function (b) { byName[b.en] = b; });
    var front = stars.map(function (n) { return byName[n]; });
    var rest = B.filter(function (b) { return stars.indexOf(b.en) === -1; });
    seq = front.concat(rest);
  }
  function isStar(b) { return stars.indexOf(b.en) !== -1; }
  function posOf(b) { return seq.indexOf(b) + 1; }
  stars = loadStars();
  rebuildSeq();

  function paintStar(btn, b) {
    var on = isStar(b);
    btn.setAttribute('aria-pressed', on ? 'true' : 'false');
    btn.setAttribute('aria-label', (on ? 'Remove ' : 'Add ') + b.en + (on ? ' from favourites' : ' to favourites'));
  }
  function refreshLeaf(leaf, b, p) {
    if (!leaf) return;
    leaf.setAttribute('aria-label', 'Page ' + p + ' of ' + TOTAL + ': ' + b.en);
    var f = leaf.querySelector('.folio');
    if (f) f.textContent = '— ' + p + ' —';
    var s = leaf.querySelector('.star');
    if (s) paintStar(s, b);
  }
  function toggleStar(b) {
    if (busy) return;
    var was = isStar(b);
    if (was) stars = stars.filter(function (n) { return n !== b.en; });
    else stars.push(b.en);
    rebuildSeq();
    var saved = saveStars();
    var p = posOf(b);
    update(p);
    refreshLeaf(book.querySelector('.leaf.current'), b, p);
    var msg = was ? b.en + ' is back at page ' + p : '★ ' + b.en + ' moved to page ' + p;
    if (!saved && !warnedStorage) {
      warnedStorage = true;
      msg = 'This browser cannot save favourites, so they will be lost when you close the page.';
    }
    say(msg);
  }

  /* ---------- building pages ---------- */
  function brandLeaf(b, i) {
    var leaf = h('section', 'leaf content');
    leaf.setAttribute('aria-label', 'Page ' + i + ' of ' + TOTAL + ': ' + b.en);

    var plate = h('div', 'plate');
    var avg = b.ar.reduce(function (a, x) { return a + x; }, 0) / b.ar.length;
    if (b.logos.length > 1 && avg > 1.5) plate.classList.add('stack');
    if (!b.logos.length) {
      plate.classList.add('nologo');
      plate.append(h('p', 'soon', 'Logo coming soon'));
    }
    b.logos.forEach(function (src) {
      var im = new Image();
      im.src = src;
      im.alt = b.en + ' logo';
      im.decoding = 'async';
      im.draggable = false;
      plate.appendChild(im);
    });

    var names = h('div', 'names');
    var hi = h('p', 'hi', b.hi);
    hi.lang = 'hi';
    var facts = h('div', 'facts');
    var f1 = h('p', 'f-en');
    f1.append('Founded ' + b.year + ' · ');
    (b.flags || []).forEach(function (code) {
      var fl = new Image();
      fl.src = 'assets/flags/' + code + '.svg';
      fl.alt = '';
      fl.className = 'flag';
      fl.draggable = false;
      f1.appendChild(fl);
    });
    f1.append(b.country);
    var f2 = h('p', 'f-hi', 'स्थापना ' + b.year + ' · ' + b.countryHi);
    f2.lang = 'hi';
    facts.append(f1, f2);
    names.append(h('h2', 'en', b.en), h('div', 'rule'), hi, facts);

    function voiceBtn(key, label, cls) {
      var v = h('button', 'listen' + (cls ? ' ' + cls : ''));
      v.type = 'button';
      if (b[key]) {
        v.setAttribute('aria-label', 'Pronounce ' + b.en + ' in ' + label + ' English');
        v.innerHTML = SPEAKER + '<span><i class="lead">Listen · </i>' + label + '</span><small lang="hi">सुनें</small>';
        v.addEventListener('click', function () { speak(b, v, key); });
      } else {
        v.disabled = true;
        v.classList.add('nosound');
        v.setAttribute('aria-label', label + ' voice for ' + b.en + ' is coming soon');
        v.innerHTML = SPEAKER + '<span>' + label + '<i class="lead"> voice</i><i class="lead"> soon</i></span><small lang="hi">जल्द</small>';
      }
      return v;
    }
    var voices = h('div', 'voices');
    voices.append(voiceBtn('audio', 'UK'), voiceBtn('audioIn', 'India', 'alt'));

    var text = h('div', 'text');
    text.append(names, voices);

    var star = h('button', 'star');
    star.type = 'button';
    star.innerHTML = STAR_SVG;
    paintStar(star, b);
    star.addEventListener('click', function () {
      toggleStar(b);
      star.classList.remove('pop');
      if (isStar(b)) { void star.offsetWidth; star.classList.add('pop'); }
    });
    var home = h('button', 'home');
    home.type = 'button';
    home.setAttribute('aria-label', 'Back to the front cover');
    home.title = 'Front cover';
    home.innerHTML = HOME_SVG;
    home.addEventListener('click', function () { go(0); });
    var tools = h('div', 'tools');
    tools.append(home, star);
    var head = h('div', 'head');
    head.append(h('span', null, 'Car Brand Logos'), tools);

    leaf.append(head, plate, text, h('div', 'folio', '— ' + i + ' —'));
    return leaf;
  }

  function coverLeaf() {
    var leaf = h('section', 'leaf cover');
    leaf.setAttribute('aria-label', 'Cover: Car Brand Logos');
    var hi = h('p', 'c-hindi', 'कार ब्रांड लोगो');
    hi.lang = 'hi';
    var count = h('p', 'c-count', TOTAL + ' brands · ' + TOTAL + ' ब्रांड');
    count.lang = 'hi';
    var favLine = stars.length
      ? '★ ' + stars.length + (stars.length === 1 ? ' favourite' : ' favourites') + ' at the front'
      : 'Star a page to move it to the front';
    leaf.append(h('div'), h('h1', 'c-title', 'Car Brand Logos'), hi, count, h('p', 'c-hint', 'Tap the cover or Open to start'),
      h('p', 'c-hint', favLine), installBtn());
    leaf.firstChild.outerHTML = EMBLEM;
    return leaf;
  }

  function endLeaf() {
    var leaf = h('section', 'leaf cover');
    leaf.setAttribute('aria-label', 'The end');
    var hi = h('p', 'c-hindi', 'समाप्त');
    hi.lang = 'hi';
    var again = h('button', 'again');
    again.type = 'button';
    again.innerHTML = '<span>Back to cover</span><small lang="hi">कवर पर जाएँ</small>';
    again.addEventListener('click', function () { go(0); });
    leaf.append(h('div'), h('h2', 'c-title', 'The End'), hi, h('p', 'c-hint', 'That was all ' + TOTAL + ' brands.'), again,
      h('p', 'c-note', 'Logos are trademarks of their respective owners.'));
    leaf.firstChild.outerHTML = EMBLEM;
    return leaf;
  }

  function makeLeaf(i) {
    var leaf = i === 0 ? coverLeaf() : i === LAST ? endLeaf() : brandLeaf(seq[i - 1], i);
    leaf.appendChild(h('div', 'shade'));
    return leaf;
  }

  /* ---------- turning pages ---------- */
  function update(t) {
    cur = t;
    counter.textContent = t === 0 ? 'Cover' : t === LAST ? 'The end' : t + ' / ' + TOTAL;
    prevBtn.disabled = t === 0;
    /* on the last page the right-hand button takes you straight back to the front cover */
    nextBtn.disabled = false;
    nextMain.textContent = t === 0 ? 'Open' : t === LAST ? 'Back to cover' : 'Next';
    nextSub.textContent = t === 0 ? 'खोलें' : t === LAST ? 'कवर पर जाएँ' : 'अगला';
    nextBtn.setAttribute('aria-label', t === 0 ? 'Open the book' : t === LAST ? 'Back to the front cover' : 'Next page');
    try { history.replaceState(null, '', t === 0 ? location.pathname + location.search : '#' + t); } catch (e) { /* ignore */ }
  }

  function go(t) {
    if (busy || t === cur || t < 0 || t > LAST) return;
    stopAudio();
    var from = book.querySelector('.leaf.current');
    var to = makeLeaf(t);
    var dir = t > cur ? 1 : -1;
    var adjacent = Math.abs(t - cur) === 1;

    if (!adjacent || reduceMotion || !canAnimate || !from) {
      if (from) from.remove();
      to.classList.add('current');
      book.appendChild(to);
      if (!reduceMotion && canAnimate) to.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 260 });
      update(t);
      return;
    }

    busy = true;
    update(t);
    var anims = [];
    var fromShade = from.querySelector('.shade');
    var toShade = to.querySelector('.shade');

    if (dir > 0) {
      /* the next page waits underneath while the current page swings away over the spine */
      to.classList.add('under');
      from.classList.add('top');
      book.insertBefore(to, from);
      anims.push(from.animate([{ transform: 'rotateY(0deg)' }, { transform: 'rotateY(-100deg)' }],
        { duration: TURN_MS, easing: 'cubic-bezier(.5,.05,.7,.45)', fill: 'forwards' }));
      anims.push(fromShade.animate([{ opacity: 0 }, { opacity: .7 }], { duration: TURN_MS, easing: 'ease-in', fill: 'forwards' }));
      anims.push(toShade.animate([{ opacity: .5 }, { opacity: 0 }], { duration: TURN_MS, easing: 'ease-out', fill: 'forwards' }));
      anims[0].onfinish = function () {
        anims.forEach(function (a) { a.cancel(); });
        from.remove();
        to.classList.remove('under');
        to.classList.add('current');
        busy = false;
      };
    } else {
      /* the earlier page swings back down over the current one */
      to.classList.add('top');
      to.style.transform = 'rotateY(-100deg)';
      book.appendChild(to);
      anims.push(to.animate([{ transform: 'rotateY(-100deg)' }, { transform: 'rotateY(0deg)' }],
        { duration: TURN_MS, easing: 'cubic-bezier(.3,.55,.5,.95)', fill: 'forwards' }));
      anims.push(toShade.animate([{ opacity: .7 }, { opacity: 0 }], { duration: TURN_MS, easing: 'ease-out', fill: 'forwards' }));
      anims.push(fromShade.animate([{ opacity: 0 }, { opacity: .5 }], { duration: TURN_MS, easing: 'ease-in', fill: 'forwards' }));
      anims[0].onfinish = function () {
        anims.forEach(function (a) { a.cancel(); });
        to.style.transform = '';
        from.remove();
        to.classList.remove('top');
        to.classList.add('current');
        busy = false;
      };
    }
  }

  /* ---------- sizing: the book fills the screen but keeps a page-like shape ---------- */
  function fit() {
    var r = stage.getBoundingClientRect();
    var aw = Math.max(200, r.width - 14);
    var ah = Math.max(240, r.height - 14);
    var w, hh;
    if (aw > ah * 1.25) {
      hh = Math.min(ah, 720);
      w = Math.min(aw, hh * 1.7, 980);
    } else {
      w = Math.min(aw, 520);
      hh = Math.min(ah, w * 1.6);
    }
    w = Math.round(w);
    hh = Math.round(hh);
    var u = Math.min(w / 100, hh / 62);
    root.style.setProperty('--w', w + 'px');
    root.style.setProperty('--h', hh + 'px');
    root.style.setProperty('--u', u.toFixed(3) + 'px');
    book.classList.toggle('wide', w / hh > 1.25);
  }
  if (window.ResizeObserver) new ResizeObserver(fit).observe(stage);
  window.addEventListener('resize', fit);
  fit();

  /* ---------- input ---------- */
  prevBtn.addEventListener('click', function () { go(cur - 1); });
  nextBtn.addEventListener('click', function () { go(cur === LAST ? 0 : cur + 1); });

  var sx = null, sy = null;
  book.addEventListener('pointerdown', function (e) {
    if (e.target.closest && e.target.closest('button')) { sx = null; return; }
    sx = e.clientX; sy = e.clientY;
  });
  book.addEventListener('pointerup', function (e) {
    if (sx == null) return;
    var dx = e.clientX - sx, dy = e.clientY - sy;
    sx = null;
    if (Math.abs(dx) > 48 && Math.abs(dx) > Math.abs(dy) * 1.4) go(cur + (dx < 0 ? 1 : -1));
    else if (cur === 0 && Math.abs(dx) < 10 && Math.abs(dy) < 10) go(1);
  });
  book.addEventListener('pointercancel', function () { sx = null; });
  document.addEventListener('keydown', function (e) {
    if (e.key === 'ArrowRight' || e.key === 'PageDown') go(cur + 1);
    else if (e.key === 'ArrowLeft' || e.key === 'PageUp') go(cur - 1);
  });
  document.addEventListener('visibilitychange', function () { if (document.hidden) stopAudio(); });

  /* ---------- start ---------- */
  var n = parseInt((location.hash || '').replace('#', ''), 10);
  var start = Number.isInteger(n) && n >= 0 && n <= LAST ? n : 0;
  var first = makeLeaf(start);
  first.classList.add('current');
  book.appendChild(first);
  update(start);

  /* works offline and installs on the home screen */
  if ('serviceWorker' in navigator && /^https?:$/.test(location.protocol)) {
    /* when an update takes over, reload once so the new files are used (the page number is kept in the address) */
    var hadController = !!navigator.serviceWorker.controller;
    var reloading = false;
    navigator.serviceWorker.addEventListener('controllerchange', function () {
      if (!hadController || reloading) return;
      reloading = true;
      location.reload();
    });
    window.addEventListener('load', function () {
      navigator.serviceWorker.register('sw.js').catch(function () { /* the book still works without it */ });
    });
  }
})();
