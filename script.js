/* Mahmoud Diallo | My 2026 Journey — interactions */
(function () {
  'use strict';

  var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var $ = function (sel, root) { return (root || document).querySelector(sel); };
  var $$ = function (sel, root) { return Array.prototype.slice.call((root || document).querySelectorAll(sel)); };

  /* ---------- Editable content (content.json, managed from admin.html) ---------- */
  function getPath(obj, path) {
    return path.split('.').reduce(function (o, k) { return o == null ? undefined : o[k]; }, obj);
  }
  function safeUrl(u) {
    return typeof u === 'string' && /^https:\/\/[^\s"'<>]+$/i.test(u.trim()) ? u.trim() : '';
  }
  function applyContent(data) {
    if (!data || typeof data !== 'object') return;
    $$('[data-c]').forEach(function (el) {
      var v = getPath(data, el.getAttribute('data-c'));
      if (typeof v === 'string' && v.trim() !== '') el.textContent = v;
    });
    $$('[data-c-list]').forEach(function (box) {
      var list = getPath(data, box.getAttribute('data-c-list'));
      if (!Array.isArray(list)) return;
      var items = list.filter(function (t) { return typeof t === 'string' && t.trim() !== ''; });
      if (!items.length) return;
      var tag = box.getAttribute('data-c-item') || 'p';
      box.textContent = '';
      items.forEach(function (t) {
        var p = document.createElement(tag);
        p.textContent = t.trim();
        box.appendChild(p);
      });
    });
    $$('[data-c-href]').forEach(function (a) {
      var url = safeUrl(getPath(data, a.getAttribute('data-c-href')));
      if (url) { a.href = url; a.hidden = false; }
      else if (!a.hasAttribute('data-c-keep')) { a.hidden = true; }
    });
  }
  window.applyContent = applyContent; // used by the admin page's live preview

  var isPreview = /[?&]preview\b/.test(window.location.search);
  if (!isPreview && window.fetch && window.location.protocol !== 'file:') {
    fetch('content.json', { cache: 'no-cache' })
      .then(function (r) { return r.ok ? r.json() : null; })
      .then(applyContent)
      .catch(function () { /* keep the text already in the page */ });
  }

  /* ---------- Animated name (letter by letter) ---------- */
  var delay = 0.15;
  $$('.name-line').forEach(function (line) {
    var text = line.textContent;
    line.textContent = '';
    text.split('').forEach(function (letter) {
      var span = document.createElement('span');
      span.className = 'ch';
      span.textContent = letter;
      span.style.animationDelay = delay.toFixed(2) + 's';
      delay += 0.045;
      line.appendChild(span);
    });
  });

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

  /* ---------- Photos: swap placeholder for a real photo if the file exists ---------- */
  $$('[data-photo-src]').forEach(function (fig) {
    var src = fig.getAttribute('data-photo-src');
    var img = new Image();
    img.onload = function () {
      img.alt = fig.getAttribute('data-photo-alt') || '';
      img.decoding = 'async';
      var slot = $('.photo-slot', fig);
      slot.innerHTML = '';
      slot.appendChild(img);
      var tag = $('.tag', fig);
      if (tag) { tag.textContent = 'Photo'; tag.classList.add('tag-photo'); }
    };
    img.src = src;
  });

  /* ---------- Flip card: biggest lesson ---------- */
  var flip = $('#lessonCard');
  var flipBtn = $('#lessonBtn');
  var front = $('.flip-front', flip);
  var back = $('.flip-back', flip);
  function toggleFlip() {
    var open = !flip.classList.contains('flipped');
    flip.classList.toggle('flipped', open);
    flipBtn.setAttribute('aria-expanded', String(open));
    $('.btn-text', flipBtn).textContent = open ? 'Flip back' : 'Reveal my biggest lesson';
    front.setAttribute('aria-hidden', String(open));
    back.setAttribute('aria-hidden', String(!open));
  }
  flipBtn.addEventListener('click', toggleFlip);
  $('.flip-inner', flip).addEventListener('click', toggleFlip);

  /* ---------- Reveal panels (vision, ConakryGo, SmartShare) ---------- */
  function wireReveal(btn, openLabel, closeLabel) {
    var panel = document.getElementById(btn.getAttribute('aria-controls'));
    var label = $('.btn-text', btn);
    btn.addEventListener('click', function () {
      var open = btn.getAttribute('aria-expanded') !== 'true';
      btn.setAttribute('aria-expanded', String(open));
      label.textContent = open ? closeLabel : openLabel;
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
  wireReveal($('#visionBtn'), 'Discover My Vision', 'Hide My Vision');
  wireReveal($('#conakryBtn'), 'Explore ConakryGo', 'Close');
  wireReveal($('#smartBtn'), 'See what it can do', 'Hide features');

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
