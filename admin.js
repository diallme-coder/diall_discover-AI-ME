/* Site admin for "Mahmoud Diallo | My 2026 Journey"
   - Sign-in: a GitHub fine-grained token. Only the site owner's GitHub account is accepted.
   - Editing: every text, link and picture, section order and visibility, colors, link preview.
   - Publishing: one commit to GitHub per save (Vercel then redeploys the site).
   The token stays in this browser and is only ever sent to api.github.com. */
(function () {
  'use strict';

  var OWNER = 'diallme-coder';                 // the only GitHub account allowed to sign in
  var API = 'https://api.github.com';
  var CONTENT_PATH = 'content.json';
  var INDEX_PATH = 'index.html';
  var UPLOAD_DIR = 'images/uploads/';
  var KEY_TOKEN = 'md_admin_token';
  var KEY_REPO = 'md_admin_repo';
  var KEY_BRANCH = 'md_admin_branch';
  var IDLE_LIMIT_MS = 30 * 60 * 1000;          // sign out after 30 minutes without activity
  var MAX_PHOTO_INPUT = 20 * 1024 * 1024;

  var SECTION_NAMES = { academic: 'Academic growth', cyber: 'AI CYBER 450', conakrygo: 'ConakryGo', meetboard: 'SmartShare Classroom', ahead: 'Looking ahead to 2027' };
  var THEME_DEFAULT = { blue: '#0057FF', pink: '#FF2D8D', orange: '#FF8A00', navy: '#08122F', cream: '#FFF6E9' };
  var THEME_LABELS = { blue: 'Electric blue', pink: 'Vibrant pink', orange: 'Orange', navy: 'Dark navy', cream: 'Cream' };
  var THEME_PRESETS = {
    'Original': THEME_DEFAULT,
    'Ocean': { blue: '#0063D1', pink: '#E8467C', orange: '#F2A541', navy: '#0A1B33', cream: '#F4F7FB' },
    'Sunset': { blue: '#3D3BF3', pink: '#FF4F79', orange: '#FFA62B', navy: '#1B0F2E', cream: '#FFF3E6' }
  };

  function text(path, label, max, extra) { var f = { path: path, label: label, max: max, required: true }; for (var k in extra) f[k] = extra[k]; return f; }
  function area(path, label, max) { return { path: path, label: label, type: 'textarea', max: max, required: true }; }
  function paras(path, label, maxItems) { return { path: path, label: label, type: 'list', max: 600, maxItems: maxItems, minItems: 1 }; }
  function tags(path) { return { path: path, label: 'Built with (tags)', type: 'list', itemType: 'text', itemLabel: 'Tag', max: 30, maxItems: 10, minItems: 0 }; }
  function group(path, label, itemLabel, count, titleMax, textMax) {
    return { path: path, label: label, type: 'group', itemLabel: itemLabel, count: count,
      sub: [{ key: 'title', label: 'Title', max: titleMax, required: true }, { key: 'text', label: 'Text', type: 'textarea', max: textMax, required: true }] };
  }
  function url(path, label, opts) { var f = { path: path, label: label, type: 'url' }; for (var k in opts) f[k] = opts[k]; return f; }
  function image(path, label, opts) { var f = { path: path, label: label, type: 'image' }; for (var k in opts) f[k] = opts[k]; return f; }

  /* ---------- Everything the admin can edit ---------- */
  var SECTIONS = [
    { id: 'layout', title: 'Sections: order and visibility', color: '#47527A', fields: [{ path: 'layout', type: 'layout' }] },
    { id: 'theme', title: 'Colors', color: '#FF2D8D', fields: [{ path: 'theme', type: 'theme' }] },
    { id: 'settings', title: 'Page title and link preview', color: '#47527A',
      note: 'This is what Google, LinkedIn and messaging apps show when someone shares your link.',
      fields: [
        text('settings.pageTitle', 'Browser tab title', 70),
        area('settings.description', 'Search description', 200),
        text('settings.shareTitle', 'Link preview title', 90),
        area('settings.shareDescription', 'Link preview description', 200),
        image('settings.shareImage', 'Link preview image (cropped to 1200 x 630)', { crop: { w: 1200, h: 630 }, shape: 'wide' }),
        url('settings.siteUrl', 'Your site address', { required: true, placeholder: 'https://dialldiscover-ai-me.vercel.app' })
      ] },
    { id: 'hero', title: 'Welcome', color: '#08122F', fields: [
        text('hero.firstName', 'First name', 30), text('hero.lastName', 'Last name', 30),
        text('hero.hello', 'Line above your name', 80), text('hero.headline', 'Headline', 120),
        text('hero.button', 'Button', 30),
        image('hero.photo', 'Portrait', { removable: true, shape: 'portrait', tip: 'A clear, well-lit photo of you. A tall (portrait) photo fits best.' }),
        text('hero.photoCaption', 'Portrait caption', 80)
      ] },
    { id: 'academic', title: 'Academic growth', color: '#0057FF', fields: [
        text('academic.navLabel', 'Menu label', 20), text('academic.title', 'Chapter title', 40),
        text('academic.lead', 'Opening line', 120), paras('academic.paragraphs', 'Your story', 6),
        image('academic.photo', 'Study photo', { removable: true, shape: 'landscape', tip: 'You studying, on campus or at a laptop. A wide (landscape) photo fits best.' }),
        text('academic.photoCaption', 'Photo caption', 80),
        text('academic.lessonKicker', 'Flip card label', 60), text('academic.lessonTeaser', 'Flip card, front', 120),
        area('academic.lessonText', 'Flip card, back (your biggest lesson)', 320), text('academic.lessonButton', 'Flip card button', 40)
      ] },
    { id: 'cyber', title: 'AI CYBER 450', color: '#08122F',
      note: 'The "Concept in development" label always shows on the site, so visitors know the platform is not finished yet.',
      fields: [
        text('cyber.navLabel', 'Menu label', 20), text('cyber.title', 'Chapter title', 40),
        text('cyber.lead', 'Opening line', 120), paras('cyber.paragraphs', 'Description', 4),
        text('cyber.button', 'Button', 40), group('cyber.pillars', 'Vision cards', 'Card', 3, 40, 220),
        text('cyber.illustrationCaption', 'Illustration caption', 120)
      ] },
    { id: 'conakrygo', title: 'ConakryGo', color: '#FF8A00',
      note: 'The "Project in development" label always shows on the site.',
      fields: [
        text('conakrygo.navLabel', 'Menu label', 20), text('conakrygo.title', 'Chapter title', 40),
        text('conakrygo.lead', 'Opening line', 120), paras('conakrygo.paragraphs', 'Description', 4),
        tags('conakrygo.stack'), text('conakrygo.button', 'Button', 40),
        group('conakrygo.features', 'Features', 'Feature', 4, 50, 220),
        image('conakrygo.screenshots.0', 'Phone screenshot 1', { shape: 'phone', tip: 'A tall phone screenshot (for example 430 x 880).' }),
        image('conakrygo.screenshots.1', 'Phone screenshot 2', { shape: 'phone', tip: 'A tall phone screenshot (for example 430 x 880).' }),
        text('conakrygo.caption', 'Screenshot caption', 120),
        text('conakrygo.githubLabel', 'GitHub button label', 40),
        url('conakrygo.github', 'GitHub link', { host: 'github.com', required: true }),
        text('conakrygo.liveLabel', 'Live app button label', 40),
        url('conakrygo.live', 'Live app link (leave empty to hide the button)', { placeholder: 'https://your-app.vercel.app' })
      ] },
    { id: 'meetboard', title: 'SmartShare Classroom', color: '#FFF6E9',
      note: 'The "Project in development" label always shows on the site.',
      fields: [
        text('meetboard.navLabel', 'Menu label', 20), text('meetboard.title', 'Chapter title', 40),
        text('meetboard.lead', 'Opening line', 120), paras('meetboard.paragraphs', 'Description', 4),
        tags('meetboard.stack'), text('meetboard.button', 'Button', 40),
        group('meetboard.features', 'Features', 'Feature', 4, 50, 220),
        image('meetboard.screenshot', 'Website screenshot', { shape: 'wide', tip: 'A wide screenshot of the site (for example 1120 x 665).' }),
        text('meetboard.caption', 'Screenshot caption', 120),
        text('meetboard.liveLabel', 'Live site button label', 40),
        url('meetboard.live', 'Live site link (leave empty to hide the button)', { placeholder: 'https://your-app.vercel.app' }),
        text('meetboard.githubLabel', 'GitHub button label', 40),
        url('meetboard.github', 'GitHub link', { host: 'github.com', required: true })
      ] },
    { id: 'ahead', title: 'Looking ahead to 2027', color: '#FF2D8D', fields: [
        text('ahead.navLabel', 'Menu label', 20), text('ahead.title', 'Chapter title', 40),
        text('ahead.lead', 'Opening line', 160), group('ahead.goals', 'Goals', 'Goal', 4, 40, 200),
        { path: 'ahead.closingLines', label: 'Big closing message (3 lines)', type: 'list', itemType: 'text', itemLabel: 'Line', max: 20, minItems: 3, maxItems: 3 }
      ] },
    { id: 'closing', title: 'Closing and footer', color: '#08122F', fields: [
        text('closing.navLabel', 'Menu label', 20), text('closing.title', 'Title', 100), area('closing.message', 'Message', 400),
        text('closing.shareLabel', '"Share" button', 30), text('closing.copyLabel', '"Copy link" button', 30), text('closing.linkedinLabel', '"LinkedIn" button', 30), text('closing.adminLabel', '"Admin" button', 20),
        area('footer.note', 'Footer note', 200)
      ] },
    { id: 'links', title: 'Profile links', color: '#FF8A00', fields: [
        url('links.github', 'GitHub profile', { host: 'github.com', required: true, placeholder: 'https://github.com/your-name' }),
        url('links.linkedin', 'LinkedIn profile (leave empty to hide it)', { host: 'linkedin.com', placeholder: 'https://www.linkedin.com/in/your-name' })
      ] }
  ];

  /* ---------- State ---------- */
  var state = {
    conn: null,        // { repo, branch, token, login }
    loaded: null,      // content as last loaded or published
    draft: null,       // content being edited
    sha: null,         // content.json blob sha on GitHub when loaded
    pending: {},       // new image path -> { base64, dataUrl } (uploads on publish)
    localImages: {},   // image path -> dataUrl, for pictures published from this page
    busy: false
  };

  var $ = function (id) { return document.getElementById(id); };
  var els = {
    connectForm: $('connectForm'), repo: $('repoInput'), branch: $('branchInput'), token: $('tokenInput'),
    remember: $('rememberInput'), connectBtn: $('connectBtn'), badge: $('connBadge'),
    signedOut: $('signedOut'), signedIn: $('signedIn'), who: $('whoName'), avatar: $('whoAvatar'),
    expiry: $('tokenExpiry'), signOut: $('signOutBtn'), activity: $('activityList'),
    loadStatus: $('loadStatus'), form: $('contentForm'), sections: $('sections'),
    saveStatus: $('saveStatus'), saveBtn: $('saveBtn'), discardBtn: $('discardBtn'), exportBtn: $('exportBtn'),
    importInput: $('importInput'),
    frame: $('previewFrame'), preview: $('previewPanel'), previewOpen: $('previewOpen'), previewClose: $('previewClose')
  };

  /* ---------- Helpers ---------- */
  function clone(o) { return JSON.parse(JSON.stringify(o)); }
  function same(a, b) { return JSON.stringify(a) === JSON.stringify(b); }
  function getPath(obj, path) {
    return path.split('.').reduce(function (o, k) { return o == null ? undefined : o[k]; }, obj);
  }
  function setPath(obj, path, value) {
    var keys = path.split('.'); var last = keys.pop();
    var target = keys.reduce(function (o, k, i) {
      if (o[k] == null) o[k] = /^\d+$/.test(keys[i + 1] || last) ? [] : {};
      return o[k];
    }, obj);
    target[last] = value;
  }
  function el(tag, attrs, children) {
    var node = document.createElement(tag);
    Object.keys(attrs || {}).forEach(function (k) {
      if (k === 'text') node.textContent = attrs[k];
      else if (k === 'class') node.className = attrs[k];
      else if (attrs[k] === true) node.setAttribute(k, '');
      else if (attrs[k] !== false && attrs[k] != null) node.setAttribute(k, attrs[k]);
    });
    (children || []).forEach(function (c) { if (c) node.appendChild(c); });
    return node;
  }
  function idFor(path) { return 'f-' + path.replace(/[^a-z0-9]+/gi, '-'); }
  function b64EncodeUtf8(str) {
    var bytes = new TextEncoder().encode(str); var bin = '';
    for (var i = 0; i < bytes.length; i += 0x8000) bin += String.fromCharCode.apply(null, bytes.subarray(i, i + 0x8000));
    return btoa(bin);
  }
  function b64DecodeUtf8(b64) {
    var bin = atob(b64.replace(/\s/g, ''));
    var bytes = new Uint8Array(bin.length);
    for (var i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
    return new TextDecoder().decode(bytes);
  }
  function setStatus(node, msg, kind) {
    node.textContent = msg;
    node.className = node.className.replace(/\b(ok|err|busy|pending)\b/g, '').trim() + (kind ? ' ' + kind : '');
  }
  function setBadge(label, stateName) { els.badge.textContent = label; els.badge.setAttribute('data-state', stateName); }
  function isHex(v) { return typeof v === 'string' && /^#[0-9a-f]{6}$/i.test(v); }
  function validImgPath(src) { return typeof src === 'string' && /^images\/[\w\-./]+\.(jpe?g|png|webp|gif|svg)$/i.test(src) && src.indexOf('..') === -1; }
  function escAttr(s) { return String(s).replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;').replace(/>/g, '&gt;'); }
  function fmtDate(iso) {
    try { return new Date(iso).toLocaleString(undefined, { month: 'short', day: 'numeric', year: 'numeric', hour: 'numeric', minute: '2-digit' }); }
    catch (e) { return iso; }
  }

  /* Fill in anything the form expects but the content lacks */
  function normalize(data) {
    var d = data && typeof data === 'object' ? clone(data) : {};
    d.version = 2;
    var theme = d.theme && typeof d.theme === 'object' ? d.theme : {};
    d.theme = {};
    Object.keys(THEME_DEFAULT).forEach(function (k) { d.theme[k] = isHex(theme[k]) ? theme[k].toUpperCase() : THEME_DEFAULT[k]; });
    var seen = {}, layout = [];
    (Array.isArray(d.layout) ? d.layout : []).forEach(function (it) {
      if (it && SECTION_NAMES[it.id] && !seen[it.id]) { seen[it.id] = true; layout.push({ id: it.id, visible: it.visible !== false }); }
    });
    Object.keys(SECTION_NAMES).forEach(function (id) { if (!seen[id]) layout.push({ id: id, visible: true }); });
    d.layout = layout;
    SECTIONS.forEach(function (s) {
      s.fields.forEach(function (f) {
        if (f.type === 'layout' || f.type === 'theme') return;
        var v = getPath(d, f.path);
        if (f.type === 'list') {
          var arr = Array.isArray(v) ? v.filter(function (x) { return typeof x === 'string'; }) : [];
          while (arr.length < (f.minItems || 0)) arr.push('');
          setPath(d, f.path, arr.slice(0, f.maxItems));
        } else if (f.type === 'group') {
          var items = Array.isArray(v) ? v.slice(0, f.count) : [];
          for (var i = 0; i < f.count; i++) {
            var item = items[i] && typeof items[i] === 'object' ? items[i] : {};
            f.sub.forEach(function (sf) { if (typeof item[sf.key] !== 'string') item[sf.key] = ''; });
            items[i] = item;
          }
          setPath(d, f.path, items);
        } else if (f.type === 'image') {
          var img = v && typeof v === 'object' ? v : {};
          setPath(d, f.path, { src: typeof img.src === 'string' ? img.src : '', alt: typeof img.alt === 'string' ? img.alt : '' });
        } else if (typeof v !== 'string') {
          setPath(d, f.path, '');
        }
      });
    });
    return d;
  }

  /* ---------- GitHub API ---------- */
  function GitHubError(status, message) { this.status = status; this.message = message; }
  function gh(method, path, body, wantHeaders) {
    var c = state.conn;
    var opts = {
      method: method,
      headers: { 'Accept': 'application/vnd.github+json', 'Authorization': 'Bearer ' + c.token, 'X-GitHub-Api-Version': '2022-11-28' },
      cache: 'no-store'
    };
    if (body) { opts.headers['Content-Type'] = 'application/json'; opts.body = JSON.stringify(body); }
    return fetch(API + path, opts).then(function (res) {
      return res.text().then(function (txt) {
        var json = null; try { json = txt ? JSON.parse(txt) : null; } catch (e) { json = null; }
        if (!res.ok) throw new GitHubError(res.status, (json && json.message) || res.statusText);
        return wantHeaders ? { json: json, headers: res.headers } : json;
      });
    }, function () { throw new GitHubError(0, 'network'); });
  }
  function repoPath(rest) { return '/repos/' + state.conn.repo + rest; }
  function contentsUrl(path) { return repoPath('/contents/' + path.split('/').map(encodeURIComponent).join('/')) + '?ref=' + encodeURIComponent(state.conn.branch); }
  function explain(err) {
    var s = err && err.status;
    if (err && err.code === 'owner') return 'This admin only accepts the site owner\'s GitHub account (@' + OWNER + '). The token you entered belongs to @' + err.login + '.';
    if (err && err.code === 'readonly') return 'This token can read the repository but cannot change it. Set Contents to "Read and write" on the token.';
    if (s === 0) return 'Could not reach GitHub. Check your internet connection and try again.';
    if (s === 401) return 'GitHub did not accept this token. It may be mistyped or expired. Create a new token and sign in again.';
    if (s === 403) {
      if (/rate limit/i.test(err.message)) return 'GitHub is limiting requests right now. Wait a few minutes and try again.';
      return 'This token cannot change the repository. Set Contents to "Read and write" and include diall_discover-AI-ME in the token.';
    }
    if (s === 404) return 'Repository or branch not found, or the token does not include this repository. Check the repository settings.';
    if (s === 409 || s === 422) return 'The site was changed on GitHub after you loaded it. Download a backup to keep your edits, select "Discard changes" to load the latest version, then make your edits again.';
    return 'GitHub returned an error (' + s + '): ' + (err && err.message ? err.message : 'unknown') + '.';
  }

  /* ---------- Access: sign in, owner check, sign out, auto sign-out ---------- */
  function storedToken() { try { return localStorage.getItem(KEY_TOKEN) || sessionStorage.getItem(KEY_TOKEN) || ''; } catch (e) { return ''; } }
  function storeToken(token, remember) {
    try {
      localStorage.removeItem(KEY_TOKEN); sessionStorage.removeItem(KEY_TOKEN);
      (remember ? localStorage : sessionStorage).setItem(KEY_TOKEN, token);
    } catch (e) { /* storage blocked: stay signed in for this page only */ }
  }
  function clearToken() { try { localStorage.removeItem(KEY_TOKEN); sessionStorage.removeItem(KEY_TOKEN); } catch (e) {} }
  function showSignedIn(on) { els.signedOut.hidden = on; els.signedIn.hidden = !on; }

  function connect(repo, branch, token, remember) {
    if (!/^[\w.-]+\/[\w.-]+$/.test(repo)) { setStatus(els.loadStatus, 'Enter the repository as owner/name, for example diallme-coder/diall_discover-AI-ME.', 'err'); return Promise.resolve(); }
    if (!token) { setStatus(els.loadStatus, 'Paste your GitHub access token to sign in.', 'err'); els.token.focus(); return Promise.resolve(); }
    state.conn = { repo: repo, branch: branch || 'main', token: token };
    setBadge('Signing in...', 'busy'); els.connectBtn.disabled = true;
    setStatus(els.loadStatus, 'Checking your token with GitHub...', '');
    var expiry = null;
    return gh('GET', '/user', null, true).then(function (res) {
      var login = res.json && res.json.login;
      if (!login || login.toLowerCase() !== OWNER.toLowerCase()) { var e = new GitHubError(403, 'owner'); e.code = 'owner'; e.login = login || 'unknown'; throw e; }
      state.conn.login = login;
      state.conn.avatar = res.json.avatar_url;
      expiry = res.headers.get('github-authentication-token-expiration');
      return gh('GET', '/repos/' + repo);
    }).then(function (info) {
      if (info && info.permissions && info.permissions.push === false) { var e = new GitHubError(403, 'readonly'); e.code = 'readonly'; throw e; }
      storeToken(token, remember);
      try { localStorage.setItem(KEY_REPO, repo); localStorage.setItem(KEY_BRANCH, state.conn.branch); } catch (e) {}
      return loadFromGitHub();
    }).then(function () {
      setBadge('Signed in', 'on');
      els.token.value = '';
      els.who.textContent = '@' + state.conn.login;
      if (state.conn.avatar && /^https:\/\/avatars\.githubusercontent\.com\//.test(state.conn.avatar)) { els.avatar.src = state.conn.avatar; els.avatar.hidden = false; }
      els.expiry.textContent = expiry
        ? 'Your token expires on ' + fmtDate(expiry.replace(' UTC', 'Z').replace(' ', 'T')) + '. Make a new one before then.'
        : 'Check your token\'s expiration date on GitHub.';
      showSignedIn(true);
      resetIdle();
      loadActivity();
      updateDirty();
    }).catch(function (err) {
      state.conn = null;
      setBadge('Signed out', 'err');
      setStatus(els.loadStatus, explain(err), 'err');
      if (err && (err.status === 401 || err.code === 'owner')) clearToken();
    }).then(function () { els.connectBtn.disabled = false; });
  }

  function signOut(reason) {
    clearToken(); state.conn = null; clearTimeout(idleTimer);
    showSignedIn(false); setBadge('Signed out', 'off');
    els.activity.textContent = '';
    setStatus(els.loadStatus, reason || 'Signed out. The token was removed from this browser.', reason ? 'err' : 'ok');
    updateDirty();
  }

  var idleTimer = null;
  function resetIdle() {
    if (!state.conn) return;
    clearTimeout(idleTimer);
    idleTimer = setTimeout(function () {
      signOut('Signed out after 30 minutes without activity. Any unsaved changes are still on this page: sign in again to publish them.');
    }, IDLE_LIMIT_MS);
  }
  ['click', 'keydown', 'input', 'scroll', 'touchstart'].forEach(function (ev) {
    document.addEventListener(ev, function () { if (state.conn) resetIdle(); }, { passive: true, capture: true });
  });

  function loadActivity() {
    els.activity.textContent = '';
    els.activity.appendChild(el('li', { class: 'muted', text: 'Loading recent changes...' }));
    gh('GET', repoPath('/commits?sha=' + encodeURIComponent(state.conn.branch) + '&per_page=8')).then(function (list) {
      els.activity.textContent = '';
      (list || []).forEach(function (c) {
        var who = (c.author && c.author.login) || (c.commit && c.commit.author && c.commit.author.name) || 'unknown';
        var msg = (c.commit && c.commit.message || '').split('\n')[0];
        els.activity.appendChild(el('li', {}, [
          el('span', { class: 'act-msg', text: msg }),
          el('span', { class: 'act-meta', text: fmtDate(c.commit.author.date) + ' by @' + who })
        ]));
      });
      if (!els.activity.children.length) els.activity.appendChild(el('li', { class: 'muted', text: 'No changes yet.' }));
    }).catch(function () {
      els.activity.textContent = '';
      els.activity.appendChild(el('li', { class: 'muted', text: 'Could not load recent changes.' }));
    });
  }

  /* ---------- Load content ---------- */
  function loadFromGitHub() {
    setStatus(els.loadStatus, 'Loading your content from GitHub...', '');
    return gh('GET', contentsUrl(CONTENT_PATH)).then(function (file) {
      state.sha = file.sha;
      return JSON.parse(b64DecodeUtf8(file.content));
    }).then(function (data) {
      state.pending = {};
      setContent(data);
      setStatus(els.loadStatus, 'Your latest content is loaded. Edit any section below, then select "Save and publish".', 'ok');
    });
  }
  function fetchLocalContent() {
    if (location.protocol === 'file:') return Promise.reject(new Error('file'));
    return fetch(CONTENT_PATH, { cache: 'no-cache' }).then(function (r) { if (!r.ok) throw new Error('missing'); return r.json(); });
  }
  function setContent(data) {
    state.loaded = normalize(data);
    state.draft = clone(state.loaded);
    renderForm();
    els.form.hidden = false;
    updateDirty();
    pushPreview();
  }

  /* ---------- Form rendering ---------- */
  var openState = {};
  function renderForm() {
    Array.prototype.forEach.call(els.sections.querySelectorAll('details.section-card'), function (d) { openState[d.id] = d.open; });
    els.sections.textContent = '';
    SECTIONS.forEach(function (s, i) {
      var body = el('div', { class: 'section-body' });
      if (s.note) body.appendChild(el('p', { class: 'note', text: s.note }));
      s.fields.forEach(function (f) { body.appendChild(renderField(f)); });
      var swatch = el('span', { class: 'swatch', 'aria-hidden': 'true' }); swatch.style.background = s.color;
      var details = el('details', { class: 'card section-card', id: 'sec-' + s.id }, [
        el('summary', {}, [swatch, el('span', { text: s.title }), el('span', { class: 'dirty-dot', title: 'Unsaved changes' })]),
        body
      ]);
      details.open = openState['sec-' + s.id] !== undefined ? openState['sec-' + s.id] : i === 0;
      els.sections.appendChild(details);
    });
  }
  function rerenderField(f, oldNode, focusId) {
    var fresh = renderField(f); oldNode.replaceWith(fresh); afterChange();
    if (focusId) { var n = document.getElementById(focusId); if (n) n.focus(); }
  }

  function renderField(f) {
    if (f.type === 'list') return renderList(f);
    if (f.type === 'group') return renderGroup(f);
    if (f.type === 'image') return renderImage(f);
    if (f.type === 'layout') return renderLayout(f);
    if (f.type === 'theme') return renderTheme(f);
    return renderInput(f.path, f);
  }

  function renderInput(path, spec) {
    var id = idFor(path);
    var value = getPath(state.draft, path) || '';
    var multi = spec.type === 'textarea' || spec.type === 'paragraph';
    var input = el(multi ? 'textarea' : 'input', {
      id: id, 'data-path': path, 'aria-describedby': id + '-meta',
      type: multi ? null : (spec.type === 'url' ? 'url' : 'text'),
      placeholder: spec.placeholder || null, spellcheck: spec.type === 'url' ? 'false' : 'true',
      rows: multi ? (spec.type === 'paragraph' ? 4 : 3) : null
    });
    input.value = value;
    var wrap;
    input.addEventListener('input', function () {
      setPath(state.draft, path, input.value);
      validateField(wrap, true);
      afterChange();
    });
    var count = el('span', { class: 'count', 'aria-hidden': 'true' });
    var error = el('span', { class: 'field-error' });
    wrap = el('div', { class: 'field' }, [
      spec.label ? el('label', { for: id, text: spec.label }) : null,
      input,
      el('div', { class: 'field-meta', id: id + '-meta' }, [error, count])
    ]);
    wrap._spec = spec; wrap._input = input; wrap._error = error; wrap._count = count;
    validateField(wrap, false);
    return wrap;
  }

  function renderGroup(f) {
    var items = (getPath(state.draft, f.path) || []).map(function (item, i) {
      var kids = [el('p', { class: 'item-label', text: f.itemLabel + ' ' + (i + 1) })];
      f.sub.forEach(function (sf) { kids.push(renderInput(f.path + '.' + i + '.' + sf.key, sf)); });
      return el('div', { class: 'group-item' }, kids);
    });
    return el('fieldset', { class: 'group' }, [el('legend', { class: 'group-title', text: f.label })].concat(items));
  }

  function renderList(f) {
    var box = el('fieldset', { class: 'group' }, [el('legend', { class: 'group-title', text: f.label })]);
    var list = el('div', { class: 'para-list' + (f.itemType === 'text' ? ' compact' : '') });
    var arr = getPath(state.draft, f.path);
    var name = f.itemLabel || 'Paragraph';
    var fixed = f.minItems === f.maxItems;
    arr.forEach(function (t, i) {
      var input = renderInput(f.path + '.' + i, { label: name + ' ' + (i + 1), type: f.itemType === 'text' ? 'text' : 'paragraph', max: f.max, required: true });
      var row = el('div', { class: 'para' }, [input]);
      if (!fixed) {
        var remove = el('button', { type: 'button', class: 'btn btn-ghost btn-small', text: 'Remove', 'aria-label': 'Remove ' + name.toLowerCase() + ' ' + (i + 1) });
        remove.disabled = arr.length <= (f.minItems || 0);
        remove.addEventListener('click', function () {
          getPath(state.draft, f.path).splice(i, 1);
          rerenderField(f, box, idFor(f.path + '.' + Math.max(0, i - 1)));
        });
        row.appendChild(remove);
      }
      list.appendChild(row);
    });
    box.appendChild(list);
    if (!fixed) {
      var add = el('button', { type: 'button', class: 'btn btn-ghost btn-small', text: 'Add ' + name.toLowerCase() });
      add.disabled = arr.length >= f.maxItems;
      add.addEventListener('click', function () {
        var a = getPath(state.draft, f.path); a.push('');
        rerenderField(f, box, idFor(f.path + '.' + (a.length - 1)));
      });
      box.appendChild(el('div', { class: 'row' }, [add]));
    }
    return box;
  }

  /* Pictures */
  function imageUrl(src) { return state.pending[src] ? state.pending[src].dataUrl : (state.localImages[src] || src); }
  function renderImage(f) {
    var img = getPath(state.draft, f.path);
    var original = getPath(state.loaded, f.path) || { src: '', alt: '' };
    var thumb = el('div', { class: 'photo-thumb shape-' + (f.shape || 'portrait') });
    var stateText = el('p', { class: 'photo-state', role: 'status' });
    var fileInput = el('input', { type: 'file', accept: 'image/jpeg,image/png,image/webp', 'aria-label': 'Choose a new picture: ' + f.label });
    var chooseBtn = el('span', { class: 'btn btn-ghost btn-small file-btn' }, [el('span', { text: img.src ? 'Replace picture' : 'Choose picture' }), fileInput]);
    var removeBtn = el('button', { type: 'button', class: 'btn btn-danger btn-small', text: 'Remove' });
    var undoBtn = el('button', { type: 'button', class: 'btn btn-ghost btn-small', text: 'Undo' });
    var box;

    if (img.src) {
      var im = el('img', { alt: '' });
      im.onerror = function () { thumb.textContent = 'Picture not found'; };
      im.src = imageUrl(img.src);
      thumb.appendChild(im);
    } else {
      thumb.textContent = f.removable ? 'No picture: the placeholder shows' : 'No picture';
    }
    removeBtn.hidden = !(f.removable && img.src);
    undoBtn.hidden = img.src === original.src;
    if (state.pending[img.src]) setStatus(stateText, 'New picture ready. It uploads when you publish.', 'pending');
    else if (img.src !== original.src) setStatus(stateText, 'This picture will be removed when you publish.', 'pending');
    else setStatus(stateText, f.tip || (f.crop ? 'Your picture is cropped to fill ' + f.crop.w + ' x ' + f.crop.h + '.' : ''), '');

    fileInput.addEventListener('change', function () {
      var file = fileInput.files && fileInput.files[0];
      fileInput.value = '';
      if (!file) return;
      if (!/^image\/(jpeg|png|webp)$/.test(file.type)) { setStatus(stateText, 'Choose a JPG, PNG or WebP picture. (iPhone HEIC photos need converting first.)', 'err'); return; }
      if (file.size > MAX_PHOTO_INPUT) { setStatus(stateText, 'That picture is larger than 20 MB. Choose a smaller one.', 'err'); return; }
      setStatus(stateText, 'Preparing picture...', '');
      preparePicture(file, f).then(function (dataUrl) {
        var cur = getPath(state.draft, f.path);
        if (state.pending[cur.src]) delete state.pending[cur.src];
        var slug = f.path.replace(/\.(\d+)/g, '-$1').replace(/[^a-z0-9-]+/gi, '-').toLowerCase();
        var newSrc = UPLOAD_DIR + slug + '-' + Date.now().toString(36) + '.jpg';
        state.pending[newSrc] = { base64: dataUrl.split(',')[1], dataUrl: dataUrl };
        cur.src = newSrc;
        rerenderField(f, box);
      }).catch(function () { setStatus(stateText, 'Could not read this picture. Try a JPG or PNG.', 'err'); });
    });
    removeBtn.addEventListener('click', function () {
      var cur = getPath(state.draft, f.path);
      if (state.pending[cur.src]) delete state.pending[cur.src];
      cur.src = '';
      rerenderField(f, box);
    });
    undoBtn.addEventListener('click', function () {
      var cur = getPath(state.draft, f.path);
      if (state.pending[cur.src]) delete state.pending[cur.src];
      cur.src = original.src;
      rerenderField(f, box);
    });

    var altInput = renderInput(f.path + '.alt', { label: 'Description for screen readers (alt text)', type: 'text', max: 200, required: !!img.src, placeholder: 'Describe what the picture shows' });
    box = el('fieldset', { class: 'group' }, [
      el('legend', { class: 'group-title', text: f.label }),
      el('div', { class: 'photo-picker' }, [
        thumb,
        el('div', { class: 'photo-controls' }, [stateText, el('div', { class: 'row' }, [chooseBtn, removeBtn, undoBtn])])
      ]),
      altInput,
      el('p', { class: 'photo-state', text: 'Pictures are resized for the web and saved without hidden details like GPS location.' })
    ]);
    return box;
  }

  /* Resize (or crop to fill) and re-encode a picture to JPEG; this also strips EXIF data such as GPS location */
  function preparePicture(file, f) {
    return new Promise(function (resolve, reject) {
      var objectUrl = URL.createObjectURL(file);
      var img = new Image();
      img.onload = function () {
        var w = img.naturalWidth, h = img.naturalHeight;
        if (!w || !h) { URL.revokeObjectURL(objectUrl); reject(new Error('empty')); return; }
        var canvas = document.createElement('canvas'), ctx = canvas.getContext('2d');
        var sx = 0, sy = 0, sw = w, sh = h;
        if (f.crop) {
          var target = f.crop.w / f.crop.h;
          if (w / h > target) { sw = Math.round(h * target); sx = Math.round((w - sw) / 2); }
          else { sh = Math.round(w / target); sy = Math.round((h - sh) / 2); }
          canvas.width = f.crop.w; canvas.height = f.crop.h;
        } else {
          var maxEdge = f.shape === 'phone' ? 1000 : 1600;
          var scale = Math.min(1, maxEdge / Math.max(w, h));
          canvas.width = Math.round(w * scale); canvas.height = Math.round(h * scale);
        }
        ctx.fillStyle = '#fff'; ctx.fillRect(0, 0, canvas.width, canvas.height);
        ctx.drawImage(img, sx, sy, sw, sh, 0, 0, canvas.width, canvas.height);
        URL.revokeObjectURL(objectUrl);
        resolve(canvas.toDataURL('image/jpeg', 0.86));
      };
      img.onerror = function () { URL.revokeObjectURL(objectUrl); reject(new Error('decode')); };
      img.src = objectUrl;
    });
  }

  /* Section order and visibility */
  function renderLayout(f) {
    var box = el('div', { class: 'layout-editor' });
    box.appendChild(el('p', { class: 'hint', text: 'The welcome chapter always comes first and the closing chapter last. Chapter numbers and the menu follow this order.' }));
    var list = el('ol', { class: 'layout-list' });
    var layout = state.draft.layout;
    layout.forEach(function (item, i) {
      var name = SECTION_NAMES[item.id];
      var cbId = 'lay-show-' + item.id;
      var cb = el('input', { type: 'checkbox', id: cbId }); cb.checked = item.visible !== false;
      cb.addEventListener('change', function () { item.visible = cb.checked; rerenderField(f, box, cbId); });
      var up = el('button', { type: 'button', class: 'btn btn-ghost btn-small', id: 'lay-up-' + item.id, text: 'Up', 'aria-label': 'Move ' + name + ' up' });
      var down = el('button', { type: 'button', class: 'btn btn-ghost btn-small', id: 'lay-down-' + item.id, text: 'Down', 'aria-label': 'Move ' + name + ' down' });
      up.disabled = i === 0; down.disabled = i === layout.length - 1;
      up.addEventListener('click', function () { move(i, -1, up.id); });
      down.addEventListener('click', function () { move(i, 1, down.id); });
      list.appendChild(el('li', { class: 'layout-row' + (item.visible === false ? ' is-hidden' : '') }, [
        el('span', { class: 'layout-name', text: name }),
        el('label', { class: 'check', for: cbId }, [cb, el('span', { text: item.visible === false ? 'Hidden' : 'Shown' })]),
        el('span', { class: 'row' }, [up, down])
      ]));
    });
    function move(i, dir, focusId) {
      var arr = state.draft.layout, j = i + dir;
      var tmp = arr[i]; arr[i] = arr[j]; arr[j] = tmp;
      var fresh = renderLayout(f); box.replaceWith(fresh); afterChange();
      var btn = document.getElementById(focusId);
      if (btn && btn.disabled) btn = document.getElementById(dir < 0 ? focusId.replace('-up-', '-down-') : focusId.replace('-down-', '-up-'));
      if (btn) btn.focus();
    }
    box.appendChild(list);
    return box;
  }

  /* Colors, with a readability check */
  function luminance(hex) {
    var c = [1, 3, 5].map(function (i) {
      var v = parseInt(hex.substr(i, 2), 16) / 255;
      return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4);
    });
    return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2];
  }
  function contrast(a, b) {
    var la = luminance(a), lb = luminance(b);
    return (Math.max(la, lb) + 0.05) / (Math.min(la, lb) + 0.05);
  }
  function renderTheme(f) {
    var theme = state.draft.theme;
    var box = el('div', { class: 'theme-editor' });
    var presets = el('div', { class: 'row' }, [el('span', { class: 'group-title', text: 'Start from:' })]);
    Object.keys(THEME_PRESETS).forEach(function (name) {
      var b = el('button', { type: 'button', class: 'btn btn-ghost btn-small', text: name });
      b.addEventListener('click', function () { state.draft.theme = clone(THEME_PRESETS[name]); rerenderField(f, box); });
      presets.appendChild(b);
    });
    box.appendChild(presets);
    var grid = el('div', { class: 'theme-grid' });
    Object.keys(THEME_DEFAULT).forEach(function (k) {
      var id = 'theme-' + k;
      var picker = el('input', { type: 'color', id: id + '-pick', 'aria-label': THEME_LABELS[k] + ' color picker' });
      var hex = el('input', { type: 'text', id: id, spellcheck: 'false', maxlength: '7', 'aria-describedby': id + '-err' });
      var err = el('span', { class: 'field-error', id: id + '-err' });
      picker.value = theme[k].toLowerCase(); hex.value = theme[k];
      picker.addEventListener('input', function () { theme[k] = picker.value.toUpperCase(); hex.value = theme[k]; err.textContent = ''; afterChange(); updateChecks(); });
      hex.addEventListener('input', function () {
        var v = hex.value.trim(); if (v && v[0] !== '#') v = '#' + v;
        if (isHex(v)) { theme[k] = v.toUpperCase(); picker.value = v.toLowerCase(); err.textContent = ''; afterChange(); updateChecks(); }
        else err.textContent = 'Use a 6-digit color code, like #0057FF.';
      });
      grid.appendChild(el('div', { class: 'field theme-field' }, [el('label', { for: id, text: THEME_LABELS[k] }), el('div', { class: 'theme-inputs' }, [picker, hex]), err]));
    });
    box.appendChild(grid);
    var checks = el('ul', { class: 'contrast-list', 'aria-live': 'polite' });
    function updateChecks() {
      var t = state.draft.theme;
      var pairs = [
        ['White text on electric blue (Academic chapter)', '#FFFFFF', t.blue],
        ['Navy text on orange (ConakryGo chapter)', t.navy, t.orange],
        ['Navy text on pink (2027 chapter)', t.navy, t.pink],
        ['Navy text on cream (SmartShare chapter)', t.navy, t.cream],
        ['White text on navy (dark chapters)', '#FFFFFF', t.navy]
      ];
      checks.textContent = '';
      pairs.forEach(function (p) {
        var r = contrast(p[1], p[2]); var ok = r >= 4.5;
        checks.appendChild(el('li', { class: ok ? 'pass' : 'warn' }, [
          el('span', { class: 'mark', 'aria-hidden': 'true', text: ok ? '✓' : '!' }),
          el('span', { text: p[0] + ': ' + (ok ? 'easy to read' : 'hard to read, aim for at least 4.5:1') + ' (' + r.toFixed(1) + ':1)' })
        ]));
      });
    }
    updateChecks();
    box.appendChild(el('p', { class: 'group-title', text: 'Readability check' }));
    box.appendChild(checks);
    return box;
  }

  /* ---------- Validation and change tracking ---------- */
  function validateField(wrap, show) {
    var spec = wrap._spec, v = wrap._input.value, msg = '';
    var trimmed = v.trim();
    if (spec.required && !trimmed) msg = 'This can\'t be empty.';
    else if (spec.max && v.length > spec.max) msg = 'Too long. Keep it under ' + spec.max + ' characters.';
    else if (spec.type === 'url' && trimmed) {
      var host = '', okUrl = /^https:\/\/[^\s"'<>]+$/i.test(trimmed);
      try { host = new URL(trimmed).hostname; } catch (e) { okUrl = false; }
      if (!okUrl) msg = 'Enter a full link that starts with https://';
      else if (spec.host && !(host === spec.host || host.slice(-spec.host.length - 1) === '.' + spec.host)) msg = 'This should be a ' + spec.host + ' link.';
    }
    if (spec.max) { wrap._count.textContent = v.length + ' / ' + spec.max; wrap._count.classList.toggle('over', v.length > spec.max); }
    if (show || !msg) {
      wrap._error.textContent = msg;
      wrap.classList.toggle('has-error', !!msg);
      wrap._input.setAttribute('aria-invalid', msg ? 'true' : 'false');
    }
    return !msg;
  }
  function validateAll() {
    var first = null;
    Array.prototype.forEach.call(els.sections.querySelectorAll('.field'), function (w) {
      if (w._spec && !validateField(w, true) && !first) first = w;
    });
    if (first) {
      var details = first.closest('details'); if (details) details.open = true;
      first._input.focus();
      return false;
    }
    var badSection = null;
    SECTIONS.forEach(function (s) { s.fields.forEach(function (f) {
      if (f.type !== 'image' || badSection) return;
      var src = getPath(state.draft, f.path).src;
      if (src && !validImgPath(src)) badSection = document.getElementById('sec-' + s.id);
    }); });
    if (badSection) { badSection.open = true; badSection.scrollIntoView(); return false; }
    return true;
  }
  function isDirty() { return !!state.loaded && (!same(state.draft, state.loaded) || Object.keys(state.pending).length > 0); }
  function sectionDirty(s) {
    return s.fields.some(function (f) { return !same(getPath(state.draft, f.path), getPath(state.loaded, f.path)); });
  }
  function updateDirty() {
    var dirty = isDirty();
    SECTIONS.forEach(function (s) {
      var node = document.getElementById('sec-' + s.id); if (node) node.classList.toggle('is-dirty', !!state.loaded && sectionDirty(s));
    });
    els.discardBtn.disabled = !dirty || state.busy;
    els.saveBtn.disabled = !dirty || state.busy || !state.conn;
    if (!state.busy) {
      if (!dirty) setStatus(els.saveStatus, state.loaded ? 'Everything is published.' : 'No changes yet.', '');
      else if (!state.conn) setStatus(els.saveStatus, 'You have unsaved changes. Sign in to publish them.', 'busy');
      else setStatus(els.saveStatus, 'You have unsaved changes.', 'busy');
    }
  }
  function afterChange() { updateDirty(); schedulePreview(); }

  /* ---------- Live preview ---------- */
  var previewTimer = null, frameReady = false;
  function schedulePreview() { clearTimeout(previewTimer); previewTimer = setTimeout(pushPreview, 250); }
  function previewContent() {
    var c = clone(state.draft);
    SECTIONS.forEach(function (s) { s.fields.forEach(function (f) {
      if (f.type !== 'image') return;
      var img = getPath(c, f.path);
      if (img && img.src && (state.pending[img.src] || state.localImages[img.src])) img.src = imageUrl(img.src);
    }); });
    return c;
  }
  function pushPreview() {
    if (!frameReady || !state.draft) return;
    try {
      var win = els.frame.contentWindow;
      if (win && typeof win.applyContent === 'function') win.applyContent(previewContent());
    } catch (e) {
      document.querySelector('.preview-note').textContent = 'The preview works once the site is published (it cannot run from a file on your computer).';
    }
  }
  els.frame.addEventListener('load', function () { frameReady = true; pushPreview(); });
  function openPreview() { els.preview.classList.add('open'); els.previewClose.focus(); pushPreview(); }
  function closePreview() { els.preview.classList.remove('open'); els.previewOpen.focus(); }
  els.previewOpen.addEventListener('click', openPreview);
  els.previewClose.addEventListener('click', closePreview);
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && els.preview.classList.contains('open')) closePreview(); });

  /* ---------- Publish: one commit with every changed file ---------- */
  function collectImageSrcs(content) {
    var out = {};
    SECTIONS.forEach(function (s) { s.fields.forEach(function (f) {
      if (f.type !== 'image') return;
      var img = getPath(content, f.path); if (img && img.src) out[img.src] = true;
    }); });
    return out;
  }
  function updateIndexMeta(html, st) {
    var base = st.siteUrl.replace(/\/+$/, '');
    var imgUrl = st.shareImage && st.shareImage.src ? base + '/' + st.shareImage.src : '';
    function meta(attr, name, value) {
      var re = new RegExp('(<meta ' + attr + '="' + name + '" content=")[^"]*(")');
      html = html.replace(re, function (m, a, b) { return a + escAttr(value) + b; });
    }
    html = html.replace(/<title>[^<]*<\/title>/, function () { return '<title>' + escAttr(st.pageTitle) + '</title>'; });
    meta('name', 'description', st.description);
    meta('property', 'og:title', st.shareTitle);
    meta('property', 'og:description', st.shareDescription);
    if (imgUrl) meta('property', 'og:image', imgUrl);
    meta('property', 'og:url', base + '/');
    return html;
  }
  function summary() {
    var changed = SECTIONS.filter(sectionDirty).map(function (s) { return s.title; });
    return changed.length ? changed.join(', ') : 'pictures';
  }

  function publish() {
    if (state.busy || !isDirty()) return;
    if (!state.conn) { setStatus(els.saveStatus, 'Sign in first, then publish.', 'err'); els.token.focus(); return; }
    if (!validateAll()) { setStatus(els.saveStatus, 'Fix the highlighted fields, then publish again.', 'err'); return; }
    state.busy = true; updateDirty(); els.exportBtn.disabled = true;

    var draft = clone(state.draft);
    var used = collectImageSrcs(draft), before = collectImageSrcs(state.loaded);
    var uploads = Object.keys(state.pending).filter(function (src) { return used[src]; });
    var removals = Object.keys(before).filter(function (src) { return !used[src] && src.indexOf(UPLOAD_DIR) === 0; });
    var metaChanged = !same(draft.settings, state.loaded.settings);
    var commitMsg = 'Update site from admin: ' + summary();
    var headSha, files = [];

    setStatus(els.saveStatus, 'Checking for newer changes on GitHub...', 'busy');
    gh('GET', contentsUrl(CONTENT_PATH)).then(function (file) {
      if (state.sha && file.sha !== state.sha) throw new GitHubError(409, 'stale');
      return gh('GET', repoPath('/git/ref/heads/' + encodeURIComponent(state.conn.branch)));
    }).then(function (ref) {
      headSha = ref.object.sha;
      if (!metaChanged) return null;
      return gh('GET', contentsUrl(INDEX_PATH)).then(function (f) {
        files.push({ path: INDEX_PATH, base64: b64EncodeUtf8(updateIndexMeta(b64DecodeUtf8(f.content), draft.settings)) });
      });
    }).then(function () {
      uploads.forEach(function (src) { files.push({ path: src, base64: state.pending[src].base64 }); });
      files.push({ path: CONTENT_PATH, base64: b64EncodeUtf8(JSON.stringify(draft, null, 2) + '\n') });
      var n = 0;
      return files.reduce(function (p, file) {
        return p.then(function () {
          n++; setStatus(els.saveStatus, 'Uploading ' + n + ' of ' + files.length + '...', 'busy');
          return gh('POST', repoPath('/git/blobs'), { content: file.base64, encoding: 'base64' }).then(function (b) { file.sha = b.sha; });
        });
      }, Promise.resolve());
    }).then(function () {
      return gh('GET', repoPath('/git/commits/' + headSha));
    }).then(function (commit) {
      var tree = files.map(function (f) { return { path: f.path, mode: '100644', type: 'blob', sha: f.sha }; })
        .concat(removals.map(function (p) { return { path: p, mode: '100644', type: 'blob', sha: null }; }));
      setStatus(els.saveStatus, 'Publishing...', 'busy');
      return gh('POST', repoPath('/git/trees'), { base_tree: commit.tree.sha, tree: tree });
    }).then(function (tree) {
      return gh('POST', repoPath('/git/commits'), { message: commitMsg, tree: tree.sha, parents: [headSha] });
    }).then(function (commit) {
      return gh('PATCH', repoPath('/git/refs/heads/' + encodeURIComponent(state.conn.branch)), { sha: commit.sha, force: false });
    }).then(function () {
      uploads.forEach(function (src) { state.localImages[src] = state.pending[src].dataUrl; });
      state.pending = {};
      state.sha = files[files.length - 1].sha;
      state.loaded = draft;
      state.busy = false;
      renderForm(); updateDirty(); loadActivity();
      setStatus(els.saveStatus, 'Published. Vercel is updating your live site, which takes about a minute.', 'ok');
    }).catch(function (err) {
      state.busy = false; updateDirty();
      setStatus(els.saveStatus, explain(err), 'err');
      if (err && err.status === 401) signOut(explain(err));
    }).then(function () { els.exportBtn.disabled = false; });
  }

  /* ---------- Other actions ---------- */
  function discard() {
    if (!isDirty() || !window.confirm('Discard all unsaved changes?')) return;
    state.pending = {};
    var reload = state.conn ? loadFromGitHub() : Promise.resolve(setContent(state.loaded));
    Promise.resolve(reload).then(function () {
      if (frameReady) els.frame.contentWindow.location.reload();
      setStatus(els.saveStatus, 'Changes discarded.', '');
    }).catch(function (err) { setStatus(els.saveStatus, explain(err), 'err'); });
  }
  function exportBackup() {
    if (!state.draft) { setStatus(els.saveStatus, 'Load your content first.', 'err'); return; }
    var blob = new Blob([JSON.stringify(state.draft, null, 2) + '\n'], { type: 'application/json' });
    var a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = 'site-content-backup-' + new Date().toISOString().slice(0, 10) + '.json';
    document.body.appendChild(a); a.click(); a.remove();
    setTimeout(function () { URL.revokeObjectURL(a.href); }, 1000);
    setStatus(els.saveStatus, 'Backup downloaded. It holds your text, links, colors and layout (pictures stay on GitHub).', 'ok');
  }
  function importBackup(file) {
    if (!file) return;
    if (file.size > 2 * 1024 * 1024) { setStatus(els.saveStatus, 'That file is too large to be a backup.', 'err'); return; }
    file.text().then(function (txt) {
      var data = JSON.parse(txt);
      if (!data || typeof data !== 'object' || !data.hero) throw new Error('shape');
      var restored = normalize(data);
      SECTIONS.forEach(function (s) { s.fields.forEach(function (f) {
        if (f.type !== 'image') return;
        var img = getPath(restored, f.path);
        if (img.src && !validImgPath(img.src)) img.src = getPath(state.loaded, f.path).src;
      }); });
      state.draft = restored;
      renderForm(); afterChange();
      setStatus(els.saveStatus, 'Backup loaded. Check the preview, then select "Save and publish" to make it live.', 'busy');
    }).catch(function () { setStatus(els.saveStatus, 'That file is not a site backup.', 'err'); });
  }

  els.connectForm.addEventListener('submit', function (e) {
    e.preventDefault();
    connect(els.repo.value.trim(), els.branch.value.trim(), els.token.value.trim(), els.remember.checked);
  });
  els.signOut.addEventListener('click', function () {
    if (isDirty() && !window.confirm('You have unpublished changes. Sign out anyway? They stay on this page until you leave it.')) return;
    signOut();
  });
  els.saveBtn.addEventListener('click', publish);
  els.discardBtn.addEventListener('click', discard);
  els.exportBtn.addEventListener('click', exportBackup);
  els.importInput.addEventListener('change', function () { var f = els.importInput.files[0]; els.importInput.value = ''; importBackup(f); });
  window.addEventListener('beforeunload', function (e) { if (isDirty()) { e.preventDefault(); e.returnValue = ''; } });

  /* Keep page padding in step with the real height of the sticky save bar */
  var actionsBar = document.querySelector('.actions');
  function syncBarHeight() { document.documentElement.style.setProperty('--actions-h', actionsBar.offsetHeight + 'px'); }
  if ('ResizeObserver' in window) new ResizeObserver(syncBarHeight).observe(actionsBar);
  syncBarHeight();

  /* ---------- Start ---------- */
  try {
    var savedRepo = localStorage.getItem(KEY_REPO); if (savedRepo) els.repo.value = savedRepo;
    var savedBranch = localStorage.getItem(KEY_BRANCH); if (savedBranch) els.branch.value = savedBranch;
    els.remember.checked = !!localStorage.getItem(KEY_TOKEN);
  } catch (e) {}
  showSignedIn(false);
  var token = storedToken();
  if (token) {
    connect(els.repo.value.trim(), els.branch.value.trim(), token, els.remember.checked);
  } else {
    fetchLocalContent().then(function (data) {
      setContent(data);
      setStatus(els.loadStatus, 'You can look around and preview changes. Sign in to publish them.', '');
    }).catch(function () { setStatus(els.loadStatus, 'Sign in above to load and edit your site.', ''); });
  }
})();
