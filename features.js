/* Curiox Ai™ — extra chat features: slash commands, run JavaScript, my assistants, export/print, /image. */
(function () {
  'use strict';
  var App = null;
  var $ = function (id) { return document.getElementById(id); };
  function esc(s) { return String(s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function slug(s) { return String(s || 'chat').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 40) || 'chat'; }
  function save(name, text, type) {
    var a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([text], { type: type })); a.download = name; a.click();
    setTimeout(function () { URL.revokeObjectURL(a.href); }, 800);
  }

  /* ================= slash commands ================= */
  var COMMANDS = [
    { c: '/build', d: 'Build a website or app (live preview)', mode: 'builder' },
    { c: '/code', d: 'Coding help', mode: 'coder' },
    { c: '/write', d: 'Writing help', mode: 'writer' },
    { c: '/translate', d: 'Translate text', mode: 'translator' },
    { c: '/summarize', d: 'Summarize text', mode: 'summarizer' },
    { c: '/teach', d: 'Learn something step by step', mode: 'tutor' },
    { c: '/data', d: 'Analyze data', mode: 'analyst' },
    { c: '/general', d: 'Back to normal chat', mode: 'general' },
    { c: '/image', d: 'Make a picture: /image a red fox in the snow', args: true },
    { c: '/new', d: 'Start a new chat' },
    { c: '/clear', d: 'Clear this chat' },
    { c: '/export', d: 'Save this chat as a web page' },
    { c: '/assistants', d: 'Create or manage your own assistants' },
    { c: '/settings', d: 'Open settings' },
    { c: '/help', d: 'Show all commands' }
  ];

  function helpText() {
    return '**Commands** (type `/` to see them as you type)\n\n' + COMMANDS.map(function (x) { return '- `' + x.c + '` — ' + x.d; }).join('\n') +
      '\n\nYou can add text after a mode command, for example `/build a to-do app` or `/translate good morning to Hindi`.';
  }

  function imageUrl(prompt) {
    return 'https://image.pollinations.ai/prompt/' + encodeURIComponent(prompt) + '?width=768&height=768&nologo=true&seed=' + Math.floor(Math.random() * 1e6);
  }

  // Returns true when the text was a command and has been handled.
  function command(text) {
    var m = /^\/(\w+)\s*([\s\S]*)$/.exec(text.trim());
    if (!m) return false;
    var name = '/' + m[1].toLowerCase(), rest = m[2].trim();
    var cmd = COMMANDS.filter(function (x) { return x.c === name; })[0];
    if (!cmd) return false;
    var inp = App.input();
    function done() { inp.value = ''; App.autosize(); hideMenu(); }

    if (cmd.mode) {
      done(); App.setMode(cmd.mode);
      if (rest) App.sendText(rest);
      return true;
    }
    switch (cmd.c) {
      case '/image':
        if (!rest) { inp.value = '/image '; App.toast('Add a description, for example /image a lighthouse at sunset'); hideMenu(); return true; }
        done();
        App.addLocal(text.trim(), '![' + rest.replace(/[\[\]()]/g, ' ').slice(0, 120) + '](' + imageUrl(rest.slice(0, 400)) + ')\n\n*Made with the free Pollinations image service. Your description was sent to it. It can take a few seconds to appear. Right-click the picture to save it.*');
        return true;
      case '/new': done(); App.newChat(); return true;
      case '/clear': done(); if (window.confirm('Clear all messages in this chat?')) App.clearChat(); return true;
      case '/export': done(); exportHtml(); return true;
      case '/assistants': done(); openAssistants(); return true;
      case '/settings': done(); App.openSettings(); return true;
      case '/help': done(); App.addLocal('/help', helpText()); return true;
    }
    return false;
  }

  var menu, sel = 0, shown = [];
  function buildSlash() {
    menu = document.createElement('div'); menu.id = 'slash-menu'; menu.hidden = true; menu.setAttribute('role', 'listbox');
    $('composer').appendChild(menu);
    var inp = App.input();
    inp.addEventListener('input', function () {
      var v = inp.value;
      if (/^\/\w*$/.test(v)) showMenu(v.toLowerCase()); else hideMenu();
    });
    inp.addEventListener('keydown', function (e) {
      if (menu.hidden) return;
      if (e.key === 'ArrowDown') { e.preventDefault(); e.stopImmediatePropagation(); sel = (sel + 1) % shown.length; renderMenu(); }
      else if (e.key === 'ArrowUp') { e.preventDefault(); e.stopImmediatePropagation(); sel = (sel - 1 + shown.length) % shown.length; renderMenu(); }
      else if (e.key === 'Enter' || e.key === 'Tab') { e.preventDefault(); e.stopImmediatePropagation(); choose(shown[sel]); }
      else if (e.key === 'Escape') { e.preventDefault(); e.stopImmediatePropagation(); hideMenu(); }
    }, true);
    inp.addEventListener('blur', function () { setTimeout(hideMenu, 150); });
  }
  function showMenu(prefix) {
    shown = COMMANDS.filter(function (x) { return x.c.indexOf(prefix) === 0; });
    if (!shown.length) return hideMenu();
    sel = 0; renderMenu(); menu.hidden = false;
  }
  function hideMenu() { if (menu) menu.hidden = true; }
  function renderMenu() {
    menu.innerHTML = '';
    shown.forEach(function (x, i) {
      var b = document.createElement('button'); b.type = 'button'; b.className = 'sl' + (i === sel ? ' on' : ''); b.setAttribute('role', 'option');
      b.innerHTML = '<b></b><span></span>'; b.firstChild.textContent = x.c; b.lastChild.textContent = x.d;
      b.onmousedown = function (e) { e.preventDefault(); choose(x); };
      menu.appendChild(b);
    });
  }
  function choose(x) {
    var inp = App.input();
    if (x.args || x.mode) { inp.value = x.c + ' '; hideMenu(); inp.focus(); if (x.mode) { /* wait for text or Enter */ } return; }
    inp.value = x.c; command(x.c);
  }

  /* ================= run JavaScript from code blocks ================= */
  var RUN_MS = 5000, runId = 0;
  function workerSource() {
    return '(' + function () {
      function fmt(a) {
        if (a instanceof Error) return a.stack || a.message;
        if (typeof a === 'string') return a;
        if (typeof a === 'function') return String(a);
        try { return JSON.stringify(a, null, 2); } catch (e) { return String(a); }
      }
      ['log', 'info', 'warn', 'error'].forEach(function (k) {
        console[k] = function () { postMessage({ t: k, m: [].map.call(arguments, fmt).join(' ') }); };
      });
      self.onmessage = function (e) {
        try { var r = (0, eval)(e.data); if (r !== undefined) postMessage({ t: 'ret', m: fmt(r) }); }
        catch (err) { postMessage({ t: 'error', m: String((err && err.stack) || err) }); }
        postMessage({ t: 'done' });
      };
    }.toString() + ')();';
  }

  function harness(token, code) {
    var data = JSON.stringify({ token: token, code: code, src: workerSource() }).replace(/</g, '\\u003c').replace(/[\u2028\u2029]/g, function (ch) { return ch === '\u2028' ? '\\u2028' : '\\u2029'; });
    return '<!doctype html><meta charset="utf-8"><script>(function(D){' +
      'function up(o){o.__run=D.token;parent.postMessage(o,"*");}' +
      'try{var w=new Worker(URL.createObjectURL(new Blob([D.src],{type:"text/javascript"})));' +
      'w.onmessage=function(e){up(e.data);};' +
      'w.onerror=function(e){up({t:"error",m:e.message||"Script error"});up({t:"done"});};' +
      'w.postMessage(D.code);}catch(e){up({t:"error",m:"Cannot run code here: "+e.message});up({t:"done"});}' +
      '})(' + data + ');<\/script>';
  }

  function runJs(code, wrap) {
    var old = wrap.querySelector('.run-out'); if (old) { if (old._stop) old._stop(); old.remove(); }
    var out = document.createElement('div'); out.className = 'run-out';
    out.innerHTML = '<div class="run-head"><span>Output</span><em>running…</em></div><pre class="run-body"></pre>';
    wrap.appendChild(out);
    var body = out.querySelector('.run-body'), status = out.querySelector('em');
    var token = 'r' + (++runId) + '-' + Math.random().toString(36).slice(2), finished = false;
    var frame = document.createElement('iframe'); frame.setAttribute('sandbox', 'allow-scripts'); frame.hidden = true; frame.title = 'code runner';

    function add(cls, text) { var d = document.createElement('div'); d.className = 'ln ' + cls; d.textContent = text; body.appendChild(d); }
    function listener(e) {
      var d = e.data;
      if (e.source !== frame.contentWindow || !d || d.__run !== token) return;
      if (d.t === 'done') { finished = true; status.textContent = 'done'; return; }
      if (d.t === 'ret') add('ret', '→ ' + d.m); else add(d.t, String(d.m).slice(0, 4000));
      if (body.childNodes.length > 300) body.removeChild(body.firstChild);
    }
    function stop() { clearTimeout(timer); window.removeEventListener('message', listener); frame.remove(); }
    var timer = setTimeout(function () {
      if (!finished) { add('error', '⏱ Stopped: the code ran for more than ' + RUN_MS / 1000 + ' seconds.'); status.textContent = 'stopped'; }
      stop();
    }, RUN_MS);
    out._stop = stop;
    window.addEventListener('message', listener);
    frame.srcdoc = harness(token, code);
    out.appendChild(frame);
  }

  function decorateCode(pre, code, wrap) {
    if (!code || !/language-(js|javascript|mjs|node)\b/.test(code.className)) return;
    var b = document.createElement('button'); b.className = 'copy-code pv run'; b.textContent = '▶ Run';
    b.onclick = function () { runJs(pre.innerText, wrap); };
    wrap.appendChild(b);
  }

  /* ================= my assistants ================= */
  var editing = null;
  function openAssistants() {
    editing = null; $('as-name').value = ''; $('as-prompt').value = ''; renderAssistants();
    $('assistants').showModal(); $('as-name').focus();
  }
  function renderAssistants() {
    var box = $('as-list'), list = App.settings().assistants || [];
    box.innerHTML = '';
    if (!list.length) { var p = document.createElement('div'); p.className = 'as-empty'; p.textContent = 'No assistants yet. Fill in the form below to make your first one.'; box.appendChild(p); }
    list.forEach(function (a) {
      var b = document.createElement('button'); b.type = 'button'; b.className = 'as-item' + (a.id === editing ? ' on' : ''); b.textContent = '⭐ ' + a.name;
      b.onclick = function () { editing = a.id; $('as-name').value = a.name; $('as-prompt').value = a.prompt; renderAssistants(); };
      box.appendChild(b);
    });
  }
  function wireAssistants() {
    $('as-new').onclick = function () { editing = null; $('as-name').value = ''; $('as-prompt').value = ''; renderAssistants(); $('as-name').focus(); };
    $('as-save').onclick = function () {
      var name = $('as-name').value.trim().slice(0, 40), prompt = $('as-prompt').value.trim().slice(0, 4000);
      if (!name || !prompt) { App.toast('Give it a name and some instructions'); return; }
      var s = App.settings(); s.assistants = s.assistants || [];
      var a = s.assistants.filter(function (x) { return x.id === editing; })[0];
      if (a) { a.name = name; a.prompt = prompt; } else { a = { id: Date.now().toString(36) + Math.random().toString(36).slice(2, 5), name: name, prompt: prompt }; s.assistants.push(a); }
      App.saveSettings(); App.buildModeSelect(); App.setMode('a:' + a.id); $('assistants').close();
    };
    $('as-delete').onclick = function () {
      if (!editing) { App.toast('Pick an assistant from the list first'); return; }
      if (!window.confirm('Delete this assistant?')) return;
      var s = App.settings(); s.assistants = (s.assistants || []).filter(function (x) { return x.id !== editing; });
      App.saveSettings(); App.buildModeSelect(); editing = null; $('as-name').value = ''; $('as-prompt').value = ''; renderAssistants(); App.renderSidebar();
    };
  }

  /* ================= export / print ================= */
  function exportHtml() {
    var c = App.cur();
    if (!c || !c.messages.length) { App.toast('Nothing to export'); return; }
    var body = c.messages.map(function (m) {
      var inner = m.role === 'user' ? '<p>' + esc(m.content).replace(/\n/g, '<br>') + '</p>' : App.md(m.content);
      return '<section class="m ' + m.role + '"><h3>' + (m.role === 'user' ? 'You' : 'Curiox Ai™') + '</h3><div>' + inner + '</div></section>';
    }).join('\n');
    var doc = '<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>' + esc(c.title) + '</title><style>' +
      ':root{color-scheme:light dark}body{font:16px/1.65 system-ui,sans-serif;max-width:780px;margin:0 auto;padding:28px 18px;background:#fff;color:#222}' +
      '@media(prefers-color-scheme:dark){body{background:#15130f;color:#eee}pre,code{background:#242018!important}}' +
      'h1{font-size:24px;margin:0 0 4px}.sub{color:#888;font-size:13px;margin:0 0 24px}.m{margin:0 0 22px}.m h3{font-size:12px;letter-spacing:.04em;text-transform:uppercase;color:#a0711f;margin:0 0 4px}' +
      '.m.user div{background:rgba(232,163,61,.14);padding:2px 14px;border-radius:12px}pre{background:#f3f0ea;padding:12px;border-radius:8px;overflow:auto}code{background:#f3f0ea;padding:1px 5px;border-radius:4px}pre code{padding:0}' +
      'table{border-collapse:collapse}td,th{border:1px solid #bbb;padding:5px 9px}blockquote{margin:0 0 10px;padding-left:12px;border-left:3px solid #d9b27a}img{max-width:100%}' +
      '</style></head><body><h1>' + esc(c.title) + '</h1><p class="sub">Saved from Curiox Ai™ on ' + new Date().toLocaleDateString() + '</p>' + body + '<p class="sub" style="margin-top:32px">© 2026 Curiox Ai™. All rights reserved.</p></body></html>';
    save(slug(c.title) + '.html', doc, 'text/html');
  }
  function wireExport() {
    var btn = $('btn-export-chat'), box = $('export-menu');
    btn.title = 'Save or print this chat';
    btn.onclick = function (e) {
      e.stopPropagation();
      if (!box.hidden) { box.hidden = true; return; }
      var r = btn.getBoundingClientRect();
      box.style.top = (r.bottom + 6) + 'px'; box.style.left = Math.max(8, Math.min(r.left, window.innerWidth - 220)) + 'px';
      box.hidden = false;
    };
    box.addEventListener('click', function (e) {
      var x = e.target.getAttribute && e.target.getAttribute('data-x'); if (!x) return;
      box.hidden = true;
      if (!App.cur() || !App.cur().messages.length) { App.toast('Nothing to export'); return; }
      if (x === 'md') App.exportChat(); else if (x === 'html') exportHtml(); else window.print();
    });
    document.addEventListener('click', function () { box.hidden = true; });
  }

  function init() { App = window.CuriouxApp; buildSlash(); wireAssistants(); wireExport(); }

  window.Features = { init: init, command: command, decorateCode: decorateCode, openAssistants: openAssistants, COMMANDS: COMMANDS };
})();
