/* Curiox Ai™ Builder — split-screen vibe-coding panel (live preview, code editor, console, undo, ZIP). */
(function () {
  'use strict';
  var Core = window.BuilderCore, App = null;
  var st = { cid: null, tab: 'preview', device: 'desktop', file: null, logs: [], errs: 0, dirty: false, warned: false, nonce: 0, timers: {} };
  var el = {};

  var $ = function (id) { return document.getElementById(id); };
  var narrow = function () { return window.innerWidth <= 900; };
  function debounce(key, fn, ms) { clearTimeout(st.timers[key]); st.timers[key] = setTimeout(fn, ms); }

  function proj() {
    var c = App.cur();
    if (!c || c.mode !== 'builder') return null;
    if (!c.project) c.project = Core.newProject();
    return c.project;
  }

  /* ---------- build the panel ---------- */
  function build() {
    var panel = document.createElement('aside');
    panel.id = 'bpanel';
    panel.innerHTML =
      '<div class="bp-bar">' +
        '<div class="bp-tabs" role="tablist">' +
          '<button data-tab="preview" class="on">Preview</button>' +
          '<button data-tab="code">Code</button>' +
          '<button data-tab="console">Console <span id="bp-errcount" hidden></span></button>' +
        '</div>' +
        '<div class="bp-tools">' +
          '<select id="bp-tpl" title="Start from a ready-made template"><option value="">Templates…</option></select>' +
          '<select id="bp-page" title="Page" hidden></select>' +
          '<button id="bp-dev-desktop" class="on" title="Desktop width">🖥</button>' +
          '<button id="bp-dev-tablet" title="Tablet width">▭</button>' +
          '<button id="bp-dev-phone" title="Phone width">📱</button>' +
          '<button id="bp-reload" title="Reload preview">⟳</button>' +
          '<button id="bp-undo" title="Undo last change">↶</button>' +
          '<button id="bp-redo" title="Redo">↷</button>' +
          '<button id="bp-open" title="Open in a new tab">↗</button>' +
          '<button id="bp-html" title="Download as one HTML file">HTML</button>' +
          '<button id="bp-zip" class="strong" title="Download all files as a ZIP">⭳ ZIP</button>' +
        '</div>' +
      '</div>' +
      '<div class="bp-body">' +
        '<div class="bp-view" data-view="preview">' +
          '<div id="bp-fixbar" hidden><span id="bp-fixtext"></span><button id="bp-fix" class="strong">Fix with AI</button></div>' +
          '<div id="bp-stage"><iframe id="bp-frame" title="Live preview" sandbox="allow-scripts allow-forms allow-modals allow-popups allow-popups-to-escape-sandbox"></iframe></div>' +
          '<div id="bp-quick" hidden></div>' +
        '</div>' +
        '<div class="bp-view" data-view="code" hidden>' +
          '<div class="bp-files"><div id="bp-filelist"></div>' +
            '<div class="bp-fbtns"><button id="bp-newfile">+ File</button><button id="bp-upload">Upload</button><button id="bp-rename">Rename</button><button id="bp-delfile">Delete</button><button id="bp-clear">Clear all</button></div>' +
            '<input type="file" id="bp-upfile" multiple accept=".html,.htm,.css,.js,.mjs,.json,.svg,.txt,.md,.csv,.xml" hidden>' +
          '</div>' +
          '<textarea id="bp-editor" spellcheck="false" autocapitalize="off" autocomplete="off" aria-label="Code editor"></textarea>' +
        '</div>' +
        '<div class="bp-view" data-view="console" hidden>' +
          '<div id="bp-log"></div>' +
          '<div class="bp-logbar"><button id="bp-logclear">Clear</button><button id="bp-logfix" class="strong">Fix errors with AI</button></div>' +
        '</div>' +
      '</div>';
    $('app').appendChild(panel);

    var sw = document.createElement('div');
    sw.id = 'bp-switch';
    sw.innerHTML = '<button data-s="chat" class="on">Chat</button><button data-s="preview">Preview</button>';
    var top = $('topbar'), anchor = $('mode-select');
    top.insertBefore(sw, anchor);

    ['bpanel', 'bp-frame', 'bp-stage', 'bp-page', 'bp-fixbar', 'bp-fixtext', 'bp-errcount', 'bp-log', 'bp-editor', 'bp-filelist', 'bp-undo', 'bp-redo', 'bp-html', 'bp-zip', 'bp-open', 'bp-upfile', 'bp-tpl', 'bp-quick']
      .forEach(function (id) { el[id] = $(id); });

    panel.querySelectorAll('.bp-tabs button').forEach(function (b) { b.onclick = function () { setTab(b.dataset.tab); }; });
    sw.querySelectorAll('button').forEach(function (b) { b.onclick = function () { showSide(b.dataset.s); }; });
    ['desktop', 'tablet', 'phone'].forEach(function (d) { $('bp-dev-' + d).onclick = function () { setDevice(d); }; });
    $('bp-reload').onclick = function () { refresh(); };
    el['bp-undo'].onclick = function () { step(-1); };
    el['bp-redo'].onclick = function () { step(1); };
    el['bp-open'].onclick = openTab;
    el['bp-html'].onclick = downloadHtml;
    el['bp-zip'].onclick = downloadZip;
    templateList().forEach(function (t) { var o = document.createElement('option'); o.value = t.key; o.textContent = t.name; el['bp-tpl'].appendChild(o); });
    el['bp-tpl'].onchange = function () { var k = el['bp-tpl'].value; el['bp-tpl'].value = ''; if (k) loadTemplate(k); };
    QUICK.forEach(function (q) {
      var b = document.createElement('button'); b.type = 'button'; b.textContent = q.label; b.title = q.prompt;
      b.onclick = function () {
        if (App.isGenerating()) { App.toast('Wait for the current reply to finish'); return; }
        showSide('chat'); App.sendText(q.prompt);
      };
      el['bp-quick'].appendChild(b);
    });
    el['bp-page'].onchange = function () { var p = proj(); if (p) { p.page = el['bp-page'].value; refresh(); App.save(); } };
    $('bp-fix').onclick = fixErrors;
    $('bp-logfix').onclick = fixErrors;
    $('bp-logclear').onclick = function () { st.logs = []; st.errs = 0; renderLog(); };
    $('bp-newfile').onclick = newFile;
    $('bp-rename').onclick = renameFile;
    $('bp-delfile').onclick = deleteFile;
    $('bp-clear').onclick = clearProject;
    $('bp-upload').onclick = function () { el['bp-upfile'].click(); };
    el['bp-upfile'].onchange = function (e) { uploadFiles([].slice.call(e.target.files)); e.target.value = ''; };

    el['bp-editor'].addEventListener('input', onEdit);
    el['bp-editor'].addEventListener('blur', flushDirty);
    el['bp-editor'].addEventListener('keydown', function (e) {
      if (e.key === 'Tab') {
        e.preventDefault();
        var t = e.target, s = t.selectionStart, en = t.selectionEnd;
        t.value = t.value.slice(0, s) + '  ' + t.value.slice(en);
        t.selectionStart = t.selectionEnd = s + 2;
        onEdit();
      }
    });
    window.addEventListener('message', onMessage);
  }

  /* ---------- messages from the preview iframe ---------- */
  function onMessage(e) {
    if (!el['bp-frame'] || e.source !== el['bp-frame'].contentWindow) return;
    var d = e.data, p = proj();
    if (!d || d.__cx !== 1 || !p) return;
    if (d.type === 'log') {
      st.logs.push({ level: d.level, msg: String(d.msg).slice(0, 600) });
      if (st.logs.length > 200) st.logs.shift();
      if (d.level === 'error') st.errs++;
      renderLog();
    } else if (d.type === 'nav') {
      var k = Core.resolveRef(p.files, d.href);
      if (k && /\.html?$/i.test(k)) { p.page = k; refresh(); App.save(); }
      else { st.logs.push({ level: 'warn', msg: 'Link to a page that does not exist: ' + d.href }); renderLog(); }
    } else if (d.type === 'store') {
      try { if (JSON.stringify(d.data).length < 250000) { p.store = d.data; debounce('save', App.save, 400); } } catch (err) {}
    }
  }

  /* ---------- rendering ---------- */
  function pickPage(p) {
    if (p.page && Object.prototype.hasOwnProperty.call(p.files, p.page)) return p.page;
    if (Object.prototype.hasOwnProperty.call(p.files, 'index.html')) return (p.page = 'index.html');
    var h = Core.sortedPaths(p.files).filter(function (f) { return /\.html?$/i.test(f); })[0];
    return h ? (p.page = h) : null;
  }

  function refresh() {
    var p = proj(); if (!p) return;
    st.logs = []; st.errs = 0; renderLog();
    el['bp-frame'].srcdoc = Core.buildPreviewDoc(p.files, pickPage(p), { bridge: true, store: p.store, nonce: 'r' + (++st.nonce) });
    renderPages(p);
  }

  function renderPages(p) {
    var pages = Core.sortedPaths(p.files).filter(function (f) { return /\.html?$/i.test(f); });
    var sel = el['bp-page'];
    sel.hidden = pages.length < 2;
    sel.innerHTML = '';
    pages.forEach(function (f) { var o = document.createElement('option'); o.value = f; o.textContent = f; sel.appendChild(o); });
    sel.value = p.page;
  }

  function renderLog() {
    var box = el['bp-log']; box.innerHTML = '';
    if (!st.logs.length) { var e = document.createElement('div'); e.className = 'bp-empty'; e.textContent = 'No messages. Errors and console.log output from your app show up here.'; box.appendChild(e); }
    st.logs.forEach(function (l) { var d = document.createElement('div'); d.className = 'lg ' + l.level; d.textContent = l.msg; box.appendChild(d); });
    box.scrollTop = box.scrollHeight;
    var badge = el['bp-errcount']; badge.hidden = !st.errs; badge.textContent = st.errs;
    var bar = el['bp-fixbar'];
    bar.hidden = !st.errs;
    el['bp-fixtext'].textContent = st.errs === 1 ? '1 error in the preview' : st.errs + ' errors in the preview';
  }

  function renderFiles() {
    var p = proj(); if (!p) return;
    var paths = Core.sortedPaths(p.files);
    if (paths.indexOf(st.file) < 0) st.file = paths[0] || null;
    var box = el['bp-filelist']; box.innerHTML = '';
    paths.forEach(function (f) {
      var b = document.createElement('button'); b.className = 'bp-file' + (f === st.file ? ' on' : ''); b.textContent = f;
      b.onclick = function () { flushDirty(); st.file = f; renderFiles(); };
      box.appendChild(b);
    });
    var ed = el['bp-editor'];
    ed.disabled = !st.file;
    ed.value = st.file ? p.files[st.file] : '';
    ed.placeholder = st.file ? '' : 'No files yet. Ask Curiox Ai™ to build something, or add a file.';
  }

  function renderToolbar() {
    var p = proj(); if (!p) return;
    el['bp-undo'].disabled = p.idx <= 0;
    el['bp-redo'].disabled = p.idx >= p.history.length - 1;
    var empty = !Object.keys(p.files).length;
    el['bp-zip'].disabled = empty; el['bp-html'].disabled = empty; el['bp-open'].disabled = empty;
    el['bp-quick'].hidden = empty;
    el['bp-undo'].title = p.idx > 0 ? 'Undo: ' + p.history[p.idx].label : 'Nothing to undo';
    el['bp-redo'].title = p.idx < p.history.length - 1 ? 'Redo: ' + p.history[p.idx + 1].label : 'Nothing to redo';
  }

  function renderAll() { renderFiles(); renderToolbar(); }

  function setTab(t) {
    if (t !== 'code') flushDirty();
    st.tab = t;
    el['bpanel'].querySelectorAll('.bp-tabs button').forEach(function (b) { b.classList.toggle('on', b.dataset.tab === t); });
    el['bpanel'].querySelectorAll('.bp-view').forEach(function (v) { v.hidden = v.dataset.view !== t; });
    if (t === 'code') renderFiles();
  }

  function setDevice(d) {
    st.device = d;
    ['desktop', 'tablet', 'phone'].forEach(function (x) { $('bp-dev-' + x).classList.toggle('on', x === d); });
    el['bp-stage'].dataset.device = d;
  }

  function showSide(s) {
    document.body.classList.toggle('bshow-preview', s === 'preview');
    document.querySelectorAll('#bp-switch button').forEach(function (b) { b.classList.toggle('on', b.dataset.s === s); });
    if (s === 'preview') setTab('preview');
  }

  /* ---------- editing ---------- */
  function onEdit() {
    var p = proj(); if (!p || !st.file) return;
    p.files[st.file] = el['bp-editor'].value;
    st.dirty = true;
    debounce('edit', function () { refresh(); renderToolbar(); }, 700);
    debounce('commit', flushDirty, 2500);
  }

  function flushDirty() {
    clearTimeout(st.timers.commit);
    var p = proj(); if (!p || !st.dirty) return;
    st.dirty = false;
    Core.commit(p, 'Edited ' + (st.file || 'file'), p.files);
    renderToolbar(); App.save();
  }

  function promptName(msg, def) {
    var n = window.prompt(msg, def || '');
    if (!n) return null;
    var c = Core.cleanPath(n);
    if (!c) { App.toast('Use letters, numbers, - _ . / and an extension like .html .css .js'); return null; }
    return c;
  }

  function mutate(label, fn) {
    var p = proj(); if (!p) return;
    flushDirty();
    var files = Core.clone(p.files); fn(files);
    Core.commit(p, label, files);
    refresh(); renderAll(); App.save();
  }

  function newFile() {
    var n = promptName('New file name (for example about.html or script.js)', ''); if (!n) return;
    var p = proj(); if (p.files[n] !== undefined) { App.toast(n + ' already exists'); return; }
    mutate('Added ' + n, function (f) { f[n] = ''; }); st.file = n; renderFiles();
  }
  function renameFile() {
    if (!st.file) return;
    var n = promptName('Rename ' + st.file + ' to', st.file); if (!n || n === st.file) return;
    var old = st.file, p = proj();
    if (p.files[n] !== undefined) { App.toast(n + ' already exists'); return; }
    mutate('Renamed ' + old, function (f) { f[n] = f[old]; delete f[old]; });
    if (p.page === old) p.page = n;
    st.file = n; refresh(); renderFiles();
  }
  function deleteFile() {
    if (!st.file || !window.confirm('Delete ' + st.file + '? You can undo this.')) return;
    var old = st.file; mutate('Deleted ' + old, function (f) { delete f[old]; });
  }
  function clearProject() {
    var p = proj(); if (!p || !Object.keys(p.files).length) return;
    if (!window.confirm('Remove all files from this project? You can undo this.')) return;
    mutate('Cleared project', function (f) { Object.keys(f).forEach(function (k) { delete f[k]; }); }); p.store = {};
  }
  function uploadFiles(list) {
    var p = proj(); if (!p || !list.length) return;
    Promise.all(list.map(function (f) {
      return new Promise(function (res) {
        var name = Core.cleanPath(f.name);
        if (!name) { App.toast('Skipped ' + f.name + ' (unsupported type)'); return res(null); }
        if (f.size > 400000) { App.toast(f.name + ' is too large (max 400 KB)'); return res(null); }
        var r = new FileReader(); r.onload = function () { res({ name: name, text: String(r.result) }); }; r.onerror = function () { res(null); }; r.readAsText(f);
      });
    })).then(function (rs) {
      rs = rs.filter(Boolean); if (!rs.length) return;
      mutate('Uploaded ' + rs.length + ' file' + (rs.length > 1 ? 's' : ''), function (f) { rs.forEach(function (x) { f[x.name] = x.text; }); });
      App.toast('Uploaded. Ask Curiox Ai™ to change it, for example "make the header sticky".');
    });
  }

  /* ---------- history ---------- */
  function step(dir) {
    var p = proj(); if (!p) return;
    flushDirty();
    var i = p.idx + dir;
    if (i < 0 || i >= p.history.length) return;
    revertTo(App.cur(), i);
    App.toast((dir < 0 ? 'Undid: ' : 'Redid: ') + p.history[dir < 0 ? i + 1 : i].label);
  }

  function revertTo(c, idx) {
    var p = c && c.project; if (!p) return;
    idx = Math.max(0, Math.min(idx, p.history.length - 1));
    p.idx = idx; p.files = Core.clone(p.history[idx].files);
    App.save();
    if (App.cur() === c) { refresh(); renderAll(); }
  }

  /* ---------- export ---------- */
  function save(name, blob) {
    var a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = name; a.click();
    setTimeout(function () { URL.revokeObjectURL(a.href); }, 800);
  }
  function title() { var c = App.cur(); return Core.slug(c && c.title !== 'New chat' ? c.title : 'my-project'); }
  function downloadZip() {
    var p = proj(); if (!p) return; flushDirty();
    save(title() + '.zip', new Blob([Core.createZip(p.files)], { type: 'application/zip' }));
    App.toast('ZIP downloaded. Unzip it and open index.html.');
  }
  function downloadHtml() {
    var p = proj(); if (!p) return; flushDirty();
    var page = pickPage(p); if (!page) return;
    save(title() + '.html', new Blob([Core.buildStandalone(p.files, page)], { type: 'text/html' }));
  }
  function openTab() {
    var p = proj(); if (!p) return; flushDirty();
    var page = pickPage(p); if (!page) return;
    var url = URL.createObjectURL(new Blob([Core.buildStandalone(p.files, page)], { type: 'text/html' }));
    var w = window.open(url, '_blank');
    if (!w) App.toast('Your browser blocked the new tab. Allow pop-ups, or use Download HTML.');
    setTimeout(function () { URL.revokeObjectURL(url); }, 60000);
  }

  /* ---------- AI hooks (called from app.js) ---------- */
  function fixErrors() {
    if (App.isGenerating()) { App.toast('Wait for the current reply to finish'); return; }
    var errs = st.logs.filter(function (l) { return l.level === 'error'; }).slice(0, 5).map(function (l) { return '- ' + l.msg; }).join('\n');
    if (!errs) { App.toast('No errors to fix'); return; }
    showSide('chat');
    App.sendText('The live preview shows these errors:\n' + errs + '\n\nFind the cause and fix it. Give me the complete updated files.');
  }

  function systemFor(c, small) {
    var p = c.project || Core.newProject();
    return Core.PROMPT + '\n\n' + Core.projectContext(p.files, small ? 4500 : 70000);
  }

  function trimHistory(msgs) {
    var out = msgs.slice(-8).map(function (m) { return m.role === 'assistant' && !m.raw ? { role: 'assistant', content: Core.compact(m.content) } : m; });
    while (out.length && out[0].role !== 'user') out.shift();
    return out;
  }

  function applyReply(c, text) {
    var res = Core.parse(text, { final: true });
    if (!res.files.length && !res.deletes.length) return null;
    var p = c.project || (c.project = Core.newProject());
    if (App.cur() === c) flushDirty();
    var before = p.idx, files = Core.clone(p.files);
    res.files.forEach(function (f) { files[f.path] = f.content; });
    res.deletes.forEach(function (d) { delete files[d]; });
    var lastUser = ''; for (var i = c.messages.length - 1; i >= 0; i--) if (c.messages[i].role === 'user') { lastUser = c.messages[i].content; break; }
    var dropped = Core.commit(p, lastUser || 'AI change', files);
    before = Math.max(0, before - dropped);
    if (p.page && !files[p.page]) p.page = 'index.html';
    App.save();
    if (App.cur() === c) {
      refresh(); renderAll();
      if (narrow()) showSide('preview');
    }
    return { before: before };
  }

  /* ---------- templates and one-click improvements ---------- */
  var QUICK = [
    { label: '✨ Polish design', prompt: 'Polish the visual design: spacing, typography, colours, shadows and hover states. Keep the content and every feature working.' },
    { label: '📱 Make responsive', prompt: 'Make the whole project fully responsive and comfortable on small phones. Fix anything that overflows or is hard to tap.' },
    { label: '🌙 Add dark mode', prompt: 'Add a dark mode toggle that remembers the choice, with a carefully designed dark palette.' },
    { label: '🎬 Add animations', prompt: 'Add subtle, tasteful animations (entrances, hover and press effects) that respect prefers-reduced-motion.' },
    { label: '🐞 Find bugs', prompt: 'Review the code carefully for bugs and broken features, then fix everything you find.' },
    { label: '♿ Accessibility', prompt: 'Improve accessibility: semantic HTML, labels, colour contrast, keyboard use and visible focus.' }
  ];

  function templateList() {
    var T = window.BuilderTemplates || {};
    return Object.keys(T).map(function (k) { return { key: k, name: T[k].name, desc: T[k].desc }; });
  }

  function loadTemplate(key) {
    var T = (window.BuilderTemplates || {})[key]; if (!T) return;
    if (App.isGenerating()) { App.toast('Wait for the current reply to finish'); return; }
    var c = App.cur();
    if (!c || c.mode !== 'builder') c = App.newChat('builder');
    var p = c.project || (c.project = Core.newProject());
    flushDirty();
    var files = {}; Object.keys(T.files).forEach(function (k) { files[k] = T.files[k]; });
    Core.commit(p, 'Template: ' + T.name, files);
    p.page = 'index.html'; p.store = {};
    if (!c.messages.some(function (m) { return !m.local; })) c.title = T.name;
    App.addLocal(null, 'Loaded the **' + T.name + '** template. It already works, so look at the preview first. Then tell me what to change: names, colours, text, sections, or new features. For example: "Rename it to Sharma Sweets and use a green theme."');
    refresh(); renderAll(); App.save();
    if (narrow()) showSide('preview');
  }

  /* ---------- show / hide with the chat mode ---------- */
  function sync() {
    if (!el['bpanel']) return;
    var c = App.cur(), on = !!(c && c.mode === 'builder'), was = document.body.classList.contains('builder-on');
    document.body.classList.toggle('builder-on', on);
    if (!on) { if (was) { el['bp-frame'].srcdoc = ''; st.cid = null; } return; }
    var p = proj();
    if (!was && window.innerWidth > 760) $('sidebar').classList.add('collapsed');
    if (st.cid !== c.id) {
      st.cid = c.id; st.file = null; st.dirty = false;
      refresh(); renderAll(); setTab('preview'); showSide('chat');
    }
    if (!st.warned && App.settings().provider === 'browser') {
      st.warned = true;
      App.toast('Tip: Builder works much better with a stronger model. Settings → pick Groq (free) or Anthropic.');
    }
    renderToolbar();
  }

  function init() {
    App = window.CuriouxApp;
    build(); setDevice('desktop'); sync();
  }

  window.Builder = {
    init: init, sync: sync, applyReply: applyReply, revertTo: revertTo, systemFor: systemFor, trimHistory: trimHistory,
    chatView: Core.chatView, isEmpty: function (c) { return !c.project || !Object.keys(c.project.files || {}).length; }, partialOf: function (t) { var r = Core.parse(t, { final: false }); return r.partial || null; }, SUGGESTIONS: Core.EXAMPLES, templateList: templateList, loadTemplate: loadTemplate, _state: st
  };
})();
