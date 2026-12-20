/* Mahmoud Diallo | My 2026 Journey — interactions */
(function () {
  'use strict';

  var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var $ = function (sel, root) { return (root || document).querySelector(sel); };
  var $$ = function (sel, root) { return Array.prototype.slice.call((root || document).querySelectorAll(sel)); };

  /* ---------- Editable content (content.json, managed from admin.html) ---------- */
  var isPreview = /[?&]preview\b/.test(window.location.search);
  var SECTION_IDS = ['academic', 'cyber', 'conakrygo', 'meetboard', 'ahead'];
  var THEME_KEYS = ['blue', 'pink', 'orange', 'navy', 'cream'];

  function getPath(obj, path) {
    return path.split('.').reduce(function (o, k) { return o == null ? undefined : o[k]; }, obj);
  }
  function str(v) { return typeof v === 'string' && v.trim() !== '' ? v.trim() : ''; }
  function safeUrl(u) {
    return typeof u === 'string' && /^https:\/\/[^\s"'<>]+$/i.test(u.trim()) ? u.trim() : '';
  }
  /* Pictures may only come from this site's images/ folder (or, in the admin preview, a local data image) */
  function safeImg(src) {
    if (typeof src !== 'string') return '';
    src = src.trim();
    if (/^images\/[\w\-./]+\.(jpe?g|png|webp|gif|svg)$/i.test(src) && src.indexOf('..') === -1) return src;
    if (isPreview && /^data:image\/(jpeg|png|webp);base64,[a-z0-9+/=]+$/i.test(src)) return src;
    return '';
  }

  function applyTheme(theme) {
    if (!theme || typeof theme !== 'object') return;
    var root = document.documentElement;
    THEME_KEYS.forEach(function (k) {
      var v = theme[k];
      if (typeof v === 'string' && /^#[0-9a-f]{6}$/i.test(v)) root.style.setProperty('--' + k, v);
    });
    var meta = $('meta[name="theme-color"]');
    if (meta && /^#[0-9a-f]{6}$/i.test(theme.navy || '')) meta.setAttribute('content', theme.navy);
  }

  function applyLayout(layout) {
    if (!Array.isArray(layout)) return;
    var order = [], seen = {};
    layout.forEach(function (item) {
      if (item && SECTION_IDS.indexOf(item.id) !== -1 && !seen[item.id]) { seen[item.id] = true; order.push(item); }
    });
    SECTION_IDS.forEach(function (id) { if (!seen[id]) order.push({ id: id, visible: true }); });
    var main = $('#main'), closing = $('#share');
    var navList = $('.site-nav ol'), navShare = $('.site-nav a[href="#share"]');
    var number = 0;
    order.forEach(function (item) {
      var sec = $('section[data-section="' + item.id + '"]');
      var li = $('.site-nav li[data-section="' + item.id + '"]');
      if (!sec) return;
      main.insertBefore(sec, closing);
      if (li && navShare) navList.insertBefore(li, navShare.parentNode);
      var show = item.visible !== false;
      sec.hidden = !show;
      if (li) li.hidden = !show;
      if (show) { number++; var no = $('.chapter-no', sec); if (no) no.textContent = String(number); }
    });
    var firstVisible = order.filter(function (i) { return i.visible !== false; })[0];
    var start = $('#startBtn');
    if (start) start.setAttribute('href', firstVisible ? '#' + $('section[data-section="' + firstVisible.id + '"]').id : '#share');
  }

  function setTitle(el, text) {
    el.textContent = '';
    text.split(/\s+/).forEach(function (word, i) {
      if (i) el.appendChild(document.createTextNode(' '));
      var span = document.createElement('span');
      span.textContent = word;
      el.appendChild(span);
    });
  }

  var placeholders = new WeakMap();
  function applyPhoto(fig, img) {
    var slot = $('.photo-slot', fig), tag = $('.tag', fig);
    if (!placeholders.has(fig)) placeholders.set(fig, slot.innerHTML);
    var src = img ? safeImg(img.src) : '';
    if (src) {
      var el = $('img', slot);
      if (!el) { slot.textContent = ''; el = document.createElement('img'); el.decoding = 'async'; slot.appendChild(el); }
      el.src = src; el.alt = str(img.alt);
      if (tag) { tag.textContent = 'Photo'; tag.classList.add('tag-photo'); }
    } else {
      if (!$('.placeholder', slot)) slot.innerHTML = placeholders.get(fig);
      if (tag) { tag.textContent = 'Photo placeholder'; tag.classList.remove('tag-photo'); }
    }
  }

  function applyContent(input) {
    if (!input || typeof input !== 'object') return;
    var data = JSON.parse(JSON.stringify(input));
    if (data.hero) {
      data.hero.fullName = [str(data.hero.firstName), str(data.hero.lastName)].filter(Boolean).join(' ');
      if (data.hero.fullName) {
        $('#heroTitle').setAttribute('aria-label', data.hero.fullName);
        $('.brand').setAttribute('aria-label', data.hero.fullName + ', back to the start');
      }
    }
    applyTheme(data.theme);

    $$('[data-c]').forEach(function (el) {
      var v = str(getPath(data, el.getAttribute('data-c')));
      if (v && el.textContent !== v) el.textContent = v;
    });
    $$('[data-c-title]').forEach(function (el) {
      var v = str(getPath(data, el.getAttribute('data-c-title')));
      if (v && el.textContent.replace(/\s+/g, ' ').trim() !== v) setTitle(el, v);
    });
    $$('[data-c-list]').forEach(function (box) {
      var list = getPath(data, box.getAttribute('data-c-list'));
      if (!Array.isArray(list)) return;
      var items = list.map(str).filter(Boolean);
      var tag = box.getAttribute('data-c-item') || 'p';
      box.textContent = '';
      items.forEach(function (t) {
        var p = document.createElement(tag);
        p.textContent = t;
        box.appendChild(p);
      });
      box.hidden = !items.length;
    });
    $$('[data-c-href]').forEach(function (a) {
      var url = safeUrl(getPath(data, a.getAttribute('data-c-href')));
      if (url) { a.href = url; a.hidden = false; }
      else if (!a.hasAttribute('data-c-keep')) { a.hidden = true; }
    });
    $$('[data-c-photo]').forEach(function (fig) { applyPhoto(fig, getPath(data, fig.getAttribute('data-c-photo'))); });
    $$('[data-c-img]').forEach(function (img) {
      var item = getPath(data, img.getAttribute('data-c-img'));
      var src = item ? safeImg(item.src) : '';
      if (src) { if (img.getAttribute('src') !== src) img.src = src; img.alt = str(item.alt); img.hidden = false; }
      else if (item) { img.hidden = true; }
    });
    var best = $('.best');
    if (best && data.ahead && Array.isArray(data.ahead.closingLines)) {
      best.setAttribute('aria-label', data.ahead.closingLines.map(str).filter(Boolean).join(' '));
    }
    if (data.settings) {
      if (str(data.settings.pageTitle)) document.title = str(data.settings.pageTitle);
      var desc = $('meta[name="description"]');
      if (desc && str(data.settings.description)) desc.setAttribute('content', str(data.settings.description));
    }
    applyLayout(data.layout);
    splitName();
  }
  window.applyContent = applyContent; // used by the admin page's live preview

  /* ---------- Animated name (letter by letter) ---------- */
  function splitName() {
    var delay = 0.15;
    $$('.name-line').forEach(function (line) {
      var text = line.textContent;
      if (line.getAttribute('data-split') === text) return;
      line.textContent = '';
      text.split('').forEach(function (letter) {
        var span = document.createElement('span');
        span.className = 'ch';
        span.textContent = letter;
        span.style.animationDelay = delay.toFixed(2) + 's';
        delay += 0.045;
        line.appendChild(span);
      });
      line.setAttribute('data-split', text);
    });
  }

  /* Show the page once its content is in place (the page stays hidden for at most 1.5 s) */
  var revealed = false;
  function reveal() {
    if (revealed) return;
    revealed = true;
    splitName();
    document.documentElement.classList.remove('cl');
  }
  if (!isPreview && window.fetch && window.location.protocol !== 'file:') {
    setTimeout(reveal, 1500);
    fetch('content.json', { cache: 'no-cache' })
      .then(function (r) { return r.ok ? r.json() : null; })
      .then(function (data) { applyContent(data); reveal(); })
      .catch(reveal);
  } else {
    reveal();
  }

  /* ---------- Scroll progress bar ---------- */
  var bar = $('#progressBar');
  var ticking = false;
  function updateProgress() {
    var max = document.documentElement.scrollHeight - window.innerHeight;
    var p = max > 0 ? window.scrollY / max : 0;
    bar.style.transform = 'scaleX(' + Math.min(1, Math.max(0, p)) + ')';
    ticking = false;
  }
  window.addEventListener('scroll', function () {
    if (!ticking) { window.requestAnimationFrame(updateProgress); ticking = true; }
  }, { passive: true });
  updateProgress();

  /* ---------- Mobile menu ---------- */
  var menuBtn = $('#menuToggle');
  var nav = $('#siteNav');
  function setMenu(open) {
    menuBtn.setAttribute('aria-expanded', String(open));
    nav.classList.toggle('open', open);
  }
  menuBtn.addEventListener('click', function () {
    setMenu(menuBtn.getAttribute('aria-expanded') !== 'true');
  });
  $$('a', nav).forEach(function (a) { a.addEventListener('click', function () { setMenu(false); }); });
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && nav.classList.contains('open')) { setMenu(false); menuBtn.focus(); }
  });

  /* ---------- In-view effects + current chapter in nav ---------- */
  var watched = $$('.chapter, .best');
  var navLinks = $$('.site-nav a');
  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) entry.target.classList.add('in-view');
      });
    }, { threshold: 0.18 });
    watched.forEach(function (el) { io.observe(el); });

    var navIO = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        navLinks.forEach(function (a) {
          a.setAttribute('aria-current', a.getAttribute('href') === '#' + entry.target.id ? 'true' : 'false');
        });
      });
    }, { rootMargin: '-45% 0px -50% 0px' });
    $$('.chapter[id]').forEach(function (s) { navIO.observe(s); });
  } else {
    watched.forEach(function (el) { el.classList.add('in-view'); });
  }

  /* ---------- Flip card: biggest lesson ---------- */
  var flip = $('#lessonCard');
  var flipBtn = $('#lessonBtn');
  var front = $('.flip-front', flip);
  var back = $('.flip-back', flip);
  function toggleFlip() {
    var open = !flip.classList.contains('flipped');
    flip.classList.toggle('flipped', open);
    flipBtn.setAttribute('aria-expanded', String(open));
    front.setAttribute('aria-hidden', String(open));
    back.setAttribute('aria-hidden', String(!open));
  }
  flipBtn.addEventListener('click', toggleFlip);
  $('.flip-inner', flip).addEventListener('click', toggleFlip);

  /* ---------- Reveal panels (vision, ConakryGo, SmartShare) ---------- */
  function wireReveal(btn) {
    var panel = document.getElementById(btn.getAttribute('aria-controls'));
    btn.addEventListener('click', function () {
      var open = btn.getAttribute('aria-expanded') !== 'true';
      btn.setAttribute('aria-expanded', String(open));
      if (open) {
        panel.hidden = false;
        void panel.offsetHeight; // let the browser register the closed state first
        panel.classList.add('open');
      } else {
        panel.classList.remove('open');
        var done = function () { if (!panel.classList.contains('open')) panel.hidden = true; };
        if (reduceMotion) done(); else setTimeout(done, 650);
      }
    });
  }
  wireReveal($('#visionBtn'));
  wireReveal($('#conakryBtn'));
  wireReveal($('#smartBtn'));

  /* ---------- Cyber terminal (illustration only) ---------- */
  var term = $('#termLines');
  var script = [
    ['> load scenario: suspicious logins', ''],
    ['> analyzing 2,400 log lines...', ''],
    ['! pattern: repeated failed sign-ins', 'ok'],
    ['> explain: possible password guessing', ''],
    ['> next step: lock account, enable MFA', 'ok'],
    ['> concept preview. not a live system.', '']
  ];
  function renderStatic() {
    term.innerHTML = script.map(function (l) {
      return '<span class="' + l[1] + '">' + l[0] + '</span>';
    }).join('\n');
  }
  if (reduceMotion) {
    renderStatic();
  } else {
    var lineIdx = 0, charIdx = 0, done = [];
    var started = false;
    var tick = function () {
      if (lineIdx >= script.length) {
        setTimeout(function () { lineIdx = 0; charIdx = 0; done = []; tick(); }, 3500);
        return;
      }
      var line = script[lineIdx];
      charIdx++;
      var current = '<span class="' + line[1] + '">' + line[0].slice(0, charIdx) + '</span>';
      term.innerHTML = done.concat(current).join('\n') + '<span class="cursor"></span>';
      if (charIdx >= line[0].length) {
        done.push('<span class="' + line[1] + '">' + line[0] + '</span>');
        lineIdx++; charIdx = 0;
        setTimeout(tick, 650);
      } else {
        setTimeout(tick, 32);
      }
    };
    if ('IntersectionObserver' in window) {
      new IntersectionObserver(function (entries, obs) {
        if (entries[0].isIntersecting && !started) { started = true; tick(); obs.disconnect(); }
      }, { threshold: 0.3 }).observe(term);
    } else { tick(); }
  }

  /* ---------- Share ---------- */
  var pageUrl = window.location.href.split('#')[0];
  var shareTitle = 'Mahmoud Diallo | My 2026 Journey';
  var shareText = '2026: The year I turned ideas into possibilities.';
  var status = $('#shareStatus');
  function say(msg) {
    status.textContent = msg;
    clearTimeout(say.t);
    say.t = setTimeout(function () { status.textContent = ''; }, 4000);
  }
  function copyLink() {
    if (navigator.clipboard && window.isSecureContext) {
      return navigator.clipboard.writeText(pageUrl).then(function () { say('Link copied.'); });
    }
    var ta = document.createElement('textarea');
    ta.value = pageUrl; ta.setAttribute('readonly', ''); ta.style.position = 'fixed'; ta.style.opacity = '0';
    document.body.appendChild(ta); ta.select();
    var ok = false;
    try { ok = document.execCommand('copy'); } catch (e) { ok = false; }
    document.body.removeChild(ta);
    say(ok ? 'Link copied.' : 'Copy this link: ' + pageUrl);
    return Promise.resolve();
  }
  $('#copyBtn').addEventListener('click', copyLink);
  $('#shareBtn').addEventListener('click', function () {
    if (navigator.share) {
      navigator.share({ title: shareTitle, text: shareText, url: pageUrl }).catch(function () {});
    } else {
      copyLink().then(function () { say('Link copied. Paste it anywhere to share.'); });
    }
  });
  $('#linkedinBtn').href = 'https://www.linkedin.com/sharing/share-offsite/?url=' + encodeURIComponent(pageUrl);
})();
