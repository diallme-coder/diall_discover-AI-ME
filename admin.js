/* Site admin for "Mahmoud Diallo | My 2026 Journey"
   Edits content.json and photos in the GitHub repository through the GitHub REST API.
   The access token stays in this browser and is only ever sent to api.github.com. */
(function () {
  'use strict';

  var API = 'https://api.github.com';
  var CONTENT_PATH = 'content.json';
  var KEY_TOKEN = 'md_admin_token';
  var KEY_REPO = 'md_admin_repo';
  var KEY_BRANCH = 'md_admin_branch';
  var MAX_PHOTO_EDGE = 1600;
  var MAX_PHOTO_INPUT = 20 * 1024 * 1024;

  /* ---------- What can be edited ---------- */
  var SECTIONS = [
    {
      id: 'hero', title: 'Welcome', color: '#08122F',
      fields: [
        { path: 'hero.hello', label: 'Line above your name', max: 80, required: true },
        { path: 'hero.headline', label: 'Headline', max: 120, required: true },
        { path: 'hero.photoCaption', label: 'Portrait caption', max: 80, required: true }
      ],
      photo: { path: 'images/hero.jpg', label: 'Portrait', shape: 'portrait', tip: 'A clear, well-lit photo of you. A tall (portrait) photo fits best.' }
    },
    {
      id: 'academic', title: 'Academic growth', color: '#0057FF',
      fields: [
        { path: 'academic.lead', label: 'Opening line', max: 120, required: true },
        { path: 'academic.paragraphs', label: 'Your story', type: 'paragraphs', max: 600, maxItems: 6 },
        { path: 'academic.photoCaption', label: 'Photo caption', max: 80, required: true },
        { path: 'academic.lessonTeaser', label: 'Flip card, front', max: 120, required: true },
        { path: 'academic.lessonText', label: 'Flip card, back (your biggest lesson)', type: 'textarea', max: 320, required: true }
      ],
      photo: { path: 'images/academic.jpg', label: 'Study photo', shape: 'landscape', tip: 'You studying, on campus or at a laptop. A wide (landscape) photo fits best.' }
    },
    {
      id: 'cyber', title: 'AI CYBER 450', color: '#08122F',
      note: 'The "Concept in development" label always shows on the site, so visitors know the platform is not finished yet.',
      fields: [
        { path: 'cyber.lead', label: 'Opening line', max: 120, required: true },
        { path: 'cyber.paragraphs', label: 'Description', type: 'paragraphs', max: 600, maxItems: 4 },
        { path: 'cyber.pillars', label: '"Discover My Vision" cards', type: 'group', itemLabel: 'Card', count: 3,
          sub: [{ key: 'title', label: 'Title', max: 40, required: true }, { key: 'text', label: 'Text', type: 'textarea', max: 220, required: true }] }
      ]
    },
    {
      id: 'conakrygo', title: 'ConakryGo', color: '#FF8A00',
      note: 'The "Project in development" label always shows on the site.',
      fields: [
        { path: 'conakrygo.lead', label: 'Opening line', max: 120, required: true },
        { path: 'conakrygo.paragraphs', label: 'Description', type: 'paragraphs', max: 600, maxItems: 4 },
        { path: 'conakrygo.stack', label: 'Built with (tags)', type: 'paragraphs', itemType: 'text', itemLabel: 'Tag', max: 30, maxItems: 10 },
        { path: 'conakrygo.features', label: '"Explore ConakryGo" features', type: 'group', itemLabel: 'Feature', count: 4,
          sub: [{ key: 'title', label: 'Title', max: 50, required: true }, { key: 'text', label: 'Text', type: 'textarea', max: 220, required: true }] },
        { path: 'conakrygo.caption', label: 'Screenshot caption', max: 120, required: true },
        { path: 'conakrygo.github', label: 'GitHub link', type: 'url', host: 'github.com', required: true, placeholder: 'https://github.com/your-name/your-repo' },
        { path: 'conakrygo.live', label: 'Live app link (leave empty to hide the button)', type: 'url', placeholder: 'https://your-app.vercel.app' }
      ]
    },
    {
      id: 'meetboard', title: 'SmartShare Classroom', color: '#FFF6E9',
      note: 'The "Project in development" label always shows on the site.',
      fields: [
        { path: 'meetboard.lead', label: 'Opening line', max: 120, required: true },
        { path: 'meetboard.paragraphs', label: 'Description', type: 'paragraphs', max: 600, maxItems: 4 },
        { path: 'meetboard.stack', label: 'Built with (tags)', type: 'paragraphs', itemType: 'text', itemLabel: 'Tag', max: 30, maxItems: 10 },
        { path: 'meetboard.features', label: '"See what it can do" features', type: 'group', itemLabel: 'Feature', count: 4,
          sub: [{ key: 'title', label: 'Title', max: 50, required: true }, { key: 'text', label: 'Text', type: 'textarea', max: 220, required: true }] },
        { path: 'meetboard.caption', label: 'Screenshot caption', max: 120, required: true },
        { path: 'meetboard.live', label: 'Live site link (leave empty to hide the button)', type: 'url', placeholder: 'https://your-app.vercel.app' },
        { path: 'meetboard.github', label: 'GitHub link', type: 'url', host: 'github.com', required: true, placeholder: 'https://github.com/your-name/your-repo' }
      ]
    },
    {
      id: 'ahead', title: 'Looking ahead to 2027', color: '#FF2D8D',
      fields: [
        { path: 'ahead.lead', label: 'Opening line', max: 160, required: true },
        { path: 'ahead.goals', label: 'Goals', type: 'group', itemLabel: 'Goal', count: 4,
          sub: [{ key: 'title', label: 'Title', max: 40, required: true }, { key: 'text', label: 'Text', type: 'textarea', max: 200, required: true }] }
      ]
    },
    {
      id: 'closing', title: 'Closing message', color: '#08122F',
      fields: [
        { path: 'closing.title', label: 'Title', max: 100, required: true },
        { path: 'closing.message', label: 'Message', type: 'textarea', max: 400, required: true }
      ]
    },
    {
      id: 'links', title: 'Links', color: '#FF8A00',
      fields: [
        { path: 'links.github', label: 'GitHub profile', type: 'url', host: 'github.com', placeholder: 'https://github.com/your-name' },
        { path: 'links.linkedin', label: 'LinkedIn profile (leave empty to hide it)', type: 'url', host: 'linkedin.com', placeholder: 'https://www.linkedin.com/in/your-name' }
      ]
    }
  ];

  /* ---------- State ---------- */
  var state = {
    conn: null,          // { repo, branch, token }
    loaded: null,        // content as last loaded or saved
    draft: null,         // content being edited
    sha: null,           // content.json blob sha on GitHub
    photos: {},          // path -> { sha, exists, pending (base64), dataUrl, remove }
    busy: false
  };

  var $ = function (id) { return document.getElementById(id); };
  var els = {
    connectForm: $('connectForm'), repo: $('repoInput'), branch: $('branchInput'), token: $('tokenInput'),
    remember: $('rememberInput'), connectBtn: $('connectBtn'), signOut: $('signOutBtn'), badge: $('connBadge'),
    loadStatus: $('loadStatus'), form: $('contentForm'), sections: $('sections'),
    saveStatus: $('saveStatus'), saveBtn: $('saveBtn'), discardBtn: $('discardBtn'), exportBtn: $('exportBtn'),
    frame: $('previewFrame'), preview: $('previewPanel'), previewOpen: $('previewOpen'), previewClose: $('previewClose')
  };

  /* ---------- Helpers ---------- */
  function clone(o) { return JSON.parse(JSON.stringify(o)); }
  function getPath(obj, path) {
    return path.split('.').reduce(function (o, k) { return o == null ? undefined : o[k]; }, obj);
  }
  function setPath(obj, path, value) {
    var keys = path.split('.'); var last = keys.pop();
    var target = keys.reduce(function (o, k) { if (o[k] == null) o[k] = {}; return o[k]; }, obj);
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
  function setStatus(node, text, kind) {
    node.textContent = text;
    node.className = node.className.replace(/\b(ok|err|busy)\b/g, '').trim() + (kind ? ' ' + kind : '');
  }
  function setBadge(text, stateName) { els.badge.textContent = text; els.badge.setAttribute('data-state', stateName); }

  /* Make sure the content has every field the form expects */
  function normalize(data) {
    var d = data && typeof data === 'object' ? clone(data) : {};
    SECTIONS.forEach(function (s) {
      s.fields.forEach(function (f) {
        var v = getPath(d, f.path);
        if (f.type === 'paragraphs') {
          if (!Array.isArray(v) || !v.length) setPath(d, f.path, ['']);
        } else if (f.type === 'group') {
          var arr = Array.isArray(v) ? v.slice(0, f.count) : [];
          for (var i = 0; i < f.count; i++) {
            var item = arr[i] && typeof arr[i] === 'object' ? arr[i] : {};
            f.sub.forEach(function (sf) { if (typeof item[sf.key] !== 'string') item[sf.key] = ''; });
            arr[i] = item;
          }
          setPath(d, f.path, arr);
        } else if (typeof v !== 'string') {
          setPath(d, f.path, '');
        }
      });
    });
    return d;
  }

  /* ---------- GitHub API ---------- */
  function GitHubError(status, message) { this.status = status; this.message = message; }
  function gh(method, path, body) {
    var c = state.conn;
    var opts = {
      method: method,
      headers: {
        'Accept': 'application/vnd.github+json',
        'Authorization': 'Bearer ' + c.token,
        'X-GitHub-Api-Version': '2022-11-28'
      },
      cache: 'no-store'
    };
    if (body) { opts.headers['Content-Type'] = 'application/json'; opts.body = JSON.stringify(body); }
    return fetch(API + path, opts).then(function (res) {
      return res.text().then(function (txt) {
        var json = null; try { json = txt ? JSON.parse(txt) : null; } catch (e) { json = null; }
        if (!res.ok) throw new GitHubError(res.status, (json && json.message) || res.statusText);
        return json;
      });
    }, function () { throw new GitHubError(0, 'network'); });
  }
  function contentsUrl(path) {
    return '/repos/' + state.conn.repo + '/contents/' + path.split('/').map(encodeURIComponent).join('/');
  }
  function explain(err) {
    var s = err && err.status;
    if (s === 0) return 'Could not reach GitHub. Check your internet connection and try again.';
    if (s === 401) return 'GitHub did not accept this token. It may be mistyped or expired. Create a new token and connect again.';
    if (s === 403) {
      if (/rate limit/i.test(err.message)) return 'GitHub is limiting requests right now. Wait a few minutes and try again.';
      return 'This token cannot change the repository. Set Contents to "Read and write" and include diall_discover-AI-ME in the token.';
    }
    if (s === 404) return 'Repository or branch not found, or the token does not include this repository. Check the names above.';
    if (s === 409 || s === 422) return 'The site was changed on GitHub after you loaded it. Select "Discard changes" to load the latest version, then make your edits again. Download a backup first to keep your text.';
    return 'GitHub returned an error (' + s + '): ' + (err && err.message ? err.message : 'unknown') + '.';
  }

  /* ---------- Connect ---------- */
  function storedToken() {
    try { return localStorage.getItem(KEY_TOKEN) || sessionStorage.getItem(KEY_TOKEN) || ''; } catch (e) { return ''; }
  }
  function storeToken(token, remember) {
    try {
      localStorage.removeItem(KEY_TOKEN); sessionStorage.removeItem(KEY_TOKEN);
      (remember ? localStorage : sessionStorage).setItem(KEY_TOKEN, token);
    } catch (e) { /* storage blocked: stay signed in for this page only */ }
  }
  function clearToken() {
    try { localStorage.removeItem(KEY_TOKEN); sessionStorage.removeItem(KEY_TOKEN); } catch (e) {}
  }

  function connect(repo, branch, token, remember) {
    if (!/^[\w.-]+\/[\w.-]+$/.test(repo)) { setStatus(els.loadStatus, 'Enter the repository as owner/name, for example diallme-coder/diall_discover-AI-ME.', 'err'); els.repo.focus(); return Promise.resolve(); }
    if (!token) { setStatus(els.loadStatus, 'Paste your GitHub access token to connect.', 'err'); els.token.focus(); return Promise.resolve(); }
    state.conn = { repo: repo, branch: branch || 'main', token: token };
    setBadge('Connecting...', 'busy'); els.connectBtn.disabled = true;
    setStatus(els.loadStatus, 'Checking your token with GitHub...', '');
    return gh('GET', '/repos/' + repo).then(function (info) {
      if (info && info.permissions && info.permissions.push === false) {
        throw new GitHubError(403, 'read-only');
      }
      storeToken(token, remember);
      try { localStorage.setItem(KEY_REPO, repo); localStorage.setItem(KEY_BRANCH, state.conn.branch); } catch (e) {}
      return loadFromGitHub();
    }).then(function () {
      setBadge('Connected', 'on');
      els.token.value = ''; els.token.placeholder = 'Connected';
      els.signOut.hidden = false;
      updateDirty();
    }).catch(function (err) {
      state.conn = null;
      setBadge('Not connected', 'err');
      setStatus(els.loadStatus, explain(err), 'err');
      if (err && err.status === 401) clearToken();
    }).then(function () { els.connectBtn.disabled = false; });
  }

  function signOut() {
    if (isDirty() && !window.confirm('You have unsaved changes. Sign out anyway? Your changes stay on this page until you leave it.')) return;
    clearToken(); state.conn = null;
    els.signOut.hidden = true; els.token.placeholder = 'github_pat_...';
    setBadge('Not connected', 'off');
    setStatus(els.loadStatus, 'Signed out. The token was removed from this browser.', 'ok');
    updateDirty();
  }

  /* ---------- Load content ---------- */
  function loadFromGitHub() {
    setStatus(els.loadStatus, 'Loading your content from GitHub...', '');
    var ref = '?ref=' + encodeURIComponent(state.conn.branch);
    var contentP = gh('GET', contentsUrl(CONTENT_PATH) + ref).then(function (file) {
      state.sha = file.sha;
      return JSON.parse(b64DecodeUtf8(file.content));
    }, function (err) {
      if (err.status === 404) { state.sha = null; return fetchLocalContent(); }
      throw err;
    });
    var photoPaths = SECTIONS.filter(function (s) { return s.photo; }).map(function (s) { return s.photo.path; });
    var photosP = Promise.all(photoPaths.map(function (p) {
      return gh('GET', contentsUrl(p) + ref).then(function (f) {
        return { path: p, sha: f.sha, exists: true, dataUrl: f.content ? 'data:image/jpeg;base64,' + f.content.replace(/\s/g, '') : null };
      }, function (err) {
        if (err.status === 404) return { path: p, sha: null, exists: false };
        throw err;
      });
    }));
    return Promise.all([contentP, photosP]).then(function (res) {
      state.photos = {};
      res[1].forEach(function (p) { state.photos[p.path] = { sha: p.sha, exists: p.exists, currentUrl: p.dataUrl, pending: null, dataUrl: null, remove: false }; });
      setContent(res[0] || {});
      setStatus(els.loadStatus, 'Your latest content is loaded from GitHub. Edit any section below.', 'ok');
    });
  }
  function fetchLocalContent() {
    if (location.protocol === 'file:') return Promise.reject(new GitHubError(-1, 'file'));
    return fetch(CONTENT_PATH, { cache: 'no-cache' }).then(function (r) {
      if (!r.ok) throw new GitHubError(-1, 'missing'); return r.json();
    });
  }
  function loadLocalPreviewOnly() {
    fetchLocalContent().then(function (data) {
      SECTIONS.forEach(function (s) {
        if (s.photo && !state.photos[s.photo.path]) state.photos[s.photo.path] = { sha: null, exists: null, currentUrl: s.photo.path, pending: null, dataUrl: null, remove: false };
      });
      setContent(data);
      setStatus(els.loadStatus, 'Showing the content from your live site. Connect to GitHub above to save changes.', '');
    }).catch(function () {
      setStatus(els.loadStatus, 'Connect to GitHub above to load and edit your content.', '');
    });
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
  function renderForm() {
    var open = {};
    Array.prototype.forEach.call(els.sections.querySelectorAll('details'), function (d) { open[d.id] = d.open; });
    els.sections.textContent = '';
    SECTIONS.forEach(function (s, i) {
      var body = el('div', { class: 'section-body' });
      if (s.note) body.appendChild(el('p', { class: 'note', text: s.note }));
      s.fields.forEach(function (f) { body.appendChild(renderField(f)); });
      if (s.photo) body.appendChild(renderPhoto(s.photo));
      var swatch = el('span', { class: 'swatch', 'aria-hidden': 'true' }); swatch.style.background = s.color;
      var details = el('details', { class: 'card section-card', id: 'sec-' + s.id }, [
        el('summary', {}, [swatch, el('span', { text: s.title }), el('span', { class: 'dirty-dot', title: 'Unsaved changes' })]),
        body
      ]);
      details.open = open['sec-' + s.id] !== undefined ? open['sec-' + s.id] : i === 0;
      els.sections.appendChild(details);
    });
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
    input.addEventListener('input', function () { onEdit(path, input.value, spec, wrap); });
    var count = el('span', { class: 'count', 'aria-hidden': spec.max ? null : 'true' });
    var error = el('span', { class: 'field-error' });
    var wrap = el('div', { class: 'field' }, [
      spec.label ? el('label', { for: id, text: spec.label }) : null,
      input,
      el('div', { class: 'field-meta', id: id + '-meta' }, [error, count])
    ]);
    wrap._spec = spec; wrap._input = input; wrap._error = error; wrap._count = count;
    validateField(wrap, false);
    return wrap;
  }

  function renderField(f) {
    if (f.type === 'paragraphs') return renderParagraphs(f);
    if (f.type === 'group') {
      var items = (getPath(state.draft, f.path) || []).map(function (item, i) {
        var kids = [el('p', { class: 'item-label', text: f.itemLabel + ' ' + (i + 1) })];
        f.sub.forEach(function (sf) { kids.push(renderInput(f.path + '.' + i + '.' + sf.key, sf)); });
        return el('div', { class: 'group-item' }, kids);
      });
      return el('fieldset', { class: 'group' }, [el('legend', { class: 'group-title', text: f.label })].concat(items));
    }
    return renderInput(f.path, f);
  }

  function renderParagraphs(f) {
    var box = el('fieldset', { class: 'group' }, [el('legend', { class: 'group-title', text: f.label })]);
    var list = el('div', { class: 'para-list' });
    var paras = getPath(state.draft, f.path);
    paras.forEach(function (t, i) {
      var itemName = f.itemLabel || 'Paragraph';
      var input = renderInput(f.path + '.' + i, { label: itemName + ' ' + (i + 1), type: f.itemType === 'text' ? 'text' : 'paragraph', max: f.max, required: true });
      var remove = el('button', { type: 'button', class: 'btn btn-ghost btn-small', text: 'Remove', 'aria-label': 'Remove ' + itemName.toLowerCase() + ' ' + (i + 1) });
      remove.disabled = paras.length <= 1;
      remove.addEventListener('click', function () {
        var arr = getPath(state.draft, f.path); arr.splice(i, 1);
        box.replaceWith(renderParagraphs(f)); afterChange();
        var first = document.getElementById(idFor(f.path + '.' + Math.max(0, i - 1)));
        if (first) first.focus();
      });
      list.appendChild(el('div', { class: 'para' }, [input, remove]));
    });
    var add = el('button', { type: 'button', class: 'btn btn-ghost btn-small', text: 'Add ' + (f.itemLabel || 'paragraph').toLowerCase() });
    add.disabled = paras.length >= f.maxItems;
    add.addEventListener('click', function () {
      var arr = getPath(state.draft, f.path); arr.push('');
      var fresh = renderParagraphs(f); box.replaceWith(fresh); afterChange();
      var last = document.getElementById(idFor(f.path + '.' + (arr.length - 1)));
      if (last) last.focus();
    });
    box.appendChild(list);
    box.appendChild(el('div', { class: 'row' }, [add]));
    return box;
  }

  function renderPhoto(p) {
    var info = state.photos[p.path] || (state.photos[p.path] = { sha: null, exists: null, currentUrl: p.path, pending: null, dataUrl: null, remove: false });
    var thumb = el('div', { class: 'photo-thumb' + (p.shape === 'landscape' ? ' landscape' : '') });
    var stateText = el('p', { class: 'photo-state', role: 'status' });
    var fileInput = el('input', { type: 'file', accept: 'image/jpeg,image/png,image/webp', 'aria-label': 'Choose a new ' + p.label.toLowerCase() });
    var chooseBtn = el('span', { class: 'btn btn-ghost btn-small file-btn' }, [el('span', { text: 'Choose photo' }), fileInput]);
    var removeBtn = el('button', { type: 'button', class: 'btn btn-danger btn-small', text: 'Remove photo' });
    var undoBtn = el('button', { type: 'button', class: 'btn btn-ghost btn-small', text: 'Undo' });

    function paint() {
      thumb.textContent = '';
      var src = info.remove ? null : (info.dataUrl || (info.exists !== false ? info.currentUrl : null));
      if (src) {
        var img = el('img', { alt: '' });
        img.onerror = function () { thumb.textContent = 'No photo yet'; };
        img.src = src; thumb.appendChild(img);
      } else { thumb.textContent = 'No photo yet'; }
      removeBtn.hidden = !(info.exists && !info.remove && !info.pending);
      undoBtn.hidden = !(info.pending || info.remove);
      if (info.pending) setStatus(stateText, 'New photo ready. It uploads when you save.', 'pending');
      else if (info.remove) setStatus(stateText, 'This photo will be removed when you save. The placeholder shows again.', 'pending');
      else setStatus(stateText, p.tip, '');
    }
    fileInput.addEventListener('change', function () {
      var file = fileInput.files && fileInput.files[0];
      fileInput.value = '';
      if (!file) return;
      if (!/^image\//.test(file.type)) { setStatus(stateText, 'That file is not a photo. Choose a JPG, PNG or WebP image.', 'err'); return; }
      if (file.size > MAX_PHOTO_INPUT) { setStatus(stateText, 'That photo is larger than 20 MB. Choose a smaller one.', 'err'); return; }
      setStatus(stateText, 'Preparing photo...', '');
      resizePhoto(file).then(function (dataUrl) {
        info.dataUrl = dataUrl; info.pending = dataUrl.split(',')[1]; info.remove = false;
        paint(); afterChange();
      }).catch(function () {
        setStatus(stateText, 'Could not read this photo. Try a JPG or PNG. (iPhone HEIC photos may need converting first.)', 'err');
      });
    });
    removeBtn.addEventListener('click', function () { info.remove = true; paint(); afterChange(); });
    undoBtn.addEventListener('click', function () { info.pending = null; info.dataUrl = null; info.remove = false; paint(); afterChange(); });
    paint();

    return el('fieldset', { class: 'group' }, [
      el('legend', { class: 'group-title', text: p.label }),
      el('div', { class: 'photo-picker' }, [
        thumb,
        el('div', { class: 'photo-controls' }, [
          stateText,
          el('div', { class: 'row' }, [chooseBtn, removeBtn, undoBtn]),
          el('p', { class: 'photo-state', text: 'Photos are resized to 1600 px and saved without hidden details like location.' })
        ])
      ])
    ]);
  }

  /* Resize and re-encode a photo to JPEG (also strips EXIF data such as GPS location) */
  function resizePhoto(file) {
    return new Promise(function (resolve, reject) {
      var url = URL.createObjectURL(file);
      var img = new Image();
      img.onload = function () {
        var w = img.naturalWidth, h = img.naturalHeight;
        if (!w || !h) { URL.revokeObjectURL(url); reject(new Error('empty')); return; }
        var scale = Math.min(1, MAX_PHOTO_EDGE / Math.max(w, h));
        var canvas = document.createElement('canvas');
        canvas.width = Math.round(w * scale); canvas.height = Math.round(h * scale);
        var ctx = canvas.getContext('2d');
        ctx.fillStyle = '#fff'; ctx.fillRect(0, 0, canvas.width, canvas.height);
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
        URL.revokeObjectURL(url);
        resolve(canvas.toDataURL('image/jpeg', 0.85));
      };
      img.onerror = function () { URL.revokeObjectURL(url); reject(new Error('decode')); };
      img.src = url;
    });
  }

  /* ---------- Editing, validation, dirty tracking ---------- */
  function onEdit(path, value, spec, wrap) {
    setPath(state.draft, path, value);
    validateField(wrap, true);
    afterChange();
  }
  function validateField(wrap, show) {
    var spec = wrap._spec, v = wrap._input.value, msg = '';
    var trimmed = v.trim();
    if (spec.required && !trimmed) msg = 'This can\'t be empty.';
    else if (spec.max && v.length > spec.max) msg = 'Too long. Keep it under ' + spec.max + ' characters.';
    else if (spec.type === 'url' && trimmed) {
      var okUrl = /^https:\/\/[^\s"'<>]+$/i.test(trimmed);
      var host = '';
      try { host = new URL(trimmed).hostname; } catch (e) { okUrl = false; }
      if (!okUrl) msg = 'Enter a full link that starts with https://';
      else if (spec.host && !(host === spec.host || host.slice(-spec.host.length - 1) === '.' + spec.host)) msg = 'This should be a ' + spec.host + ' link.';
    }
    if (spec.max) {
      wrap._count.textContent = v.length + ' / ' + spec.max;
      wrap._count.classList.toggle('over', v.length > spec.max);
    }
    wrap._invalid = !!msg;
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
    }
    return !first;
  }
  function photosDirty() {
    return Object.keys(state.photos).some(function (k) { return state.photos[k].pending || state.photos[k].remove; });
  }
  function contentDirty() { return !!state.loaded && JSON.stringify(state.draft) !== JSON.stringify(state.loaded); }
  function isDirty() { return contentDirty() || photosDirty(); }

  function updateDirty() {
    var dirty = isDirty();
    SECTIONS.forEach(function (s) {
      var node = document.getElementById('sec-' + s.id); if (!node) return;
      var changed = JSON.stringify(state.draft && state.draft[s.id]) !== JSON.stringify(state.loaded && state.loaded[s.id]);
      if (s.photo && state.photos[s.photo.path]) changed = changed || !!(state.photos[s.photo.path].pending || state.photos[s.photo.path].remove);
      node.classList.toggle('is-dirty', changed);
    });
    els.discardBtn.disabled = !dirty || state.busy;
    els.saveBtn.disabled = !dirty || state.busy || !state.conn;
    if (!state.busy) {
      if (!dirty) setStatus(els.saveStatus, state.loaded ? 'All changes saved.' : 'No changes yet.', '');
      else if (!state.conn) setStatus(els.saveStatus, 'You have unsaved changes. Connect to GitHub to save them.', 'busy');
      else setStatus(els.saveStatus, 'You have unsaved changes.', 'busy');
    }
  }
  function afterChange() { updateDirty(); schedulePreview(); }

  /* ---------- Live preview ---------- */
  var previewTimer = null, frameReady = false;
  function schedulePreview() { clearTimeout(previewTimer); previewTimer = setTimeout(pushPreview, 300); }
  function pushPreview() {
    if (!frameReady || !state.draft) return;
    try {
      var win = els.frame.contentWindow;
      if (!win || typeof win.applyContent !== 'function') return;
      win.applyContent(state.draft);
      SECTIONS.forEach(function (s) {
        if (!s.photo) return;
        var info = state.photos[s.photo.path]; if (!info) return;
        var slot = win.document.querySelector('[data-photo-src="' + s.photo.path + '"] .photo-slot');
        if (!slot) return;
        if (info.dataUrl && !info.remove) {
          var img = slot.querySelector('img');
          if (!img) { img = win.document.createElement('img'); slot.textContent = ''; slot.appendChild(img); }
          img.alt = ''; img.src = info.dataUrl;
        }
      });
    } catch (e) {
      document.querySelector('.preview-note').textContent = 'The preview works once the site is published (it cannot run from a file on your computer).';
    }
  }
  els.frame.addEventListener('load', function () { frameReady = true; pushPreview(); });
  function openPreview() { els.preview.classList.add('open'); els.previewClose.focus(); pushPreview(); }
  function closePreview() { els.preview.classList.remove('open'); els.previewOpen.focus(); }
  els.previewOpen.addEventListener('click', openPreview);
  els.previewClose.addEventListener('click', closePreview);
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && els.preview.classList.contains('open')) closePreview();
  });

  /* ---------- Save ---------- */
  function save() {
    if (state.busy || !isDirty()) return;
    if (!state.conn) { setStatus(els.saveStatus, 'Connect to GitHub first, then save.', 'err'); els.token.focus(); return; }
    if (!validateAll()) { setStatus(els.saveStatus, 'Fix the highlighted fields, then save again.', 'err'); return; }
    state.busy = true; updateDirty();
    els.exportBtn.disabled = true;
    var branch = state.conn.branch;
    var steps = [];

    Object.keys(state.photos).forEach(function (path) {
      var info = state.photos[path];
      if (info.pending) {
        steps.push(function () {
          setStatus(els.saveStatus, 'Uploading ' + path.replace('images/', '') + '...', 'busy');
          var body = { message: 'Update ' + path + ' from site admin', content: info.pending, branch: branch };
          if (info.sha) body.sha = info.sha;
          return gh('PUT', contentsUrl(path), body).then(function (res) {
            info.sha = res.content.sha; info.exists = true; info.currentUrl = info.dataUrl; info.pending = null;
          });
        });
      } else if (info.remove && info.sha) {
        steps.push(function () {
          setStatus(els.saveStatus, 'Removing ' + path.replace('images/', '') + '...', 'busy');
          return gh('DELETE', contentsUrl(path), { message: 'Remove ' + path + ' from site admin', sha: info.sha, branch: branch }).then(function () {
            info.sha = null; info.exists = false; info.remove = false; info.dataUrl = null; info.currentUrl = null;
          });
        });
      } else if (info.remove) { info.remove = false; }
    });

    if (contentDirty()) {
      steps.push(function () {
        setStatus(els.saveStatus, 'Saving your text...', 'busy');
        var snapshot = clone(state.draft);
        var body = { message: 'Update site content from site admin', content: b64EncodeUtf8(JSON.stringify(snapshot, null, 2) + '\n'), branch: branch };
        if (state.sha) body.sha = state.sha;
        return gh('PUT', contentsUrl(CONTENT_PATH), body).then(function (res) {
          state.sha = res.content.sha; state.loaded = snapshot;
        });
      });
    }

    steps.reduce(function (p, step) { return p.then(step); }, Promise.resolve()).then(function () {
      state.busy = false;
      renderForm(); updateDirty();
      setStatus(els.saveStatus, 'Published. Your live site updates in about 1 to 2 minutes.', 'ok');
    }).catch(function (err) {
      state.busy = false; updateDirty();
      setStatus(els.saveStatus, explain(err), 'err');
      if (err && err.status === 401) { clearToken(); state.conn = null; setBadge('Not connected', 'err'); els.signOut.hidden = true; updateDirty(); setStatus(els.saveStatus, explain(err), 'err'); }
    }).then(function () { els.exportBtn.disabled = false; });
  }

  /* ---------- Other actions ---------- */
  function discard() {
    if (!isDirty()) return;
    if (!window.confirm('Discard all unsaved changes?')) return;
    Object.keys(state.photos).forEach(function (k) { var i = state.photos[k]; i.pending = null; i.dataUrl = null; i.remove = false; });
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
    a.download = 'content-backup-' + new Date().toISOString().slice(0, 10) + '.json';
    document.body.appendChild(a); a.click(); a.remove();
    setTimeout(function () { URL.revokeObjectURL(a.href); }, 1000);
    setStatus(els.saveStatus, 'Backup downloaded. It holds your text, not your photos.', 'ok');
  }

  els.connectForm.addEventListener('submit', function (e) {
    e.preventDefault();
    connect(els.repo.value.trim(), els.branch.value.trim(), els.token.value.trim() || storedToken(), els.remember.checked);
  });
  els.signOut.addEventListener('click', signOut);
  els.saveBtn.addEventListener('click', save);
  els.discardBtn.addEventListener('click', discard);
  els.exportBtn.addEventListener('click', exportBackup);
  window.addEventListener('beforeunload', function (e) {
    if (isDirty()) { e.preventDefault(); e.returnValue = ''; }
  });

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
  var token = storedToken();
  if (token) connect(els.repo.value.trim(), els.branch.value.trim(), token, els.remember.checked);
  else loadLocalPreviewOnly();
})();
