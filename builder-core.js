/* Curiox Ai™ Builder core — pure functions, no DOM. Works in browsers and Node. */
(function (root) {
  'use strict';

  var TEXT_EXT = /\.(html?|css|m?js|json|svg|txt|md|csv|xml)$/i;

  var PROMPT = [
    'You are Curiox Ai™ Builder, an expert front-end developer and designer. You build complete, working websites and web apps from plain-English requests.',
    '',
    'OUTPUT FORMAT (strict):',
    '- Start with one or two short sentences saying what you built or changed.',
    '- Then write every file like this, with nothing else around it:',
    '<file path="index.html">',
    '...complete file contents...',
    '</file>',
    '- Write files in this order: style.css, then script.js, then index.html LAST. Keep every file compact (index.html under about 150 lines; put styles and scripts in their own files, never inline).',
    '- Never use markdown code fences. Never put code outside <file> tags.',
    '- Always write the COMPLETE contents of every file you create or change. Never write "..." or "rest unchanged". Do not include files you did not change.',
    '- To remove a file write: <delete path="old.js"/>',
    '',
    'RULES:',
    '- Plain HTML, CSS and JavaScript only. No build step, no npm, no frameworks that need compiling. The entry file is index.html.',
    '- Link your own files with relative paths (style.css, script.js). For more pages create about.html etc. and link them normally.',
    '- Libraries are allowed only from cdnjs.cloudflare.com or cdn.jsdelivr.net, and only when really needed (for example Chart.js).',
    '- Design it well: responsive on phones, semantic HTML, a consistent colour palette, good typography and spacing, visible focus states, real believable content (no lorem ipsum, no placeholder images that need a network).',
    '- Use inline SVG or CSS for graphics and icons. Use localStorage when the app needs to remember data.',
    '- Do not call APIs that need keys. Make every button, form and control actually work.',
    '- When asked to change something, edit the existing project files shown below and keep everything the user did not ask to change.',
    '- If the request is unclear, make sensible choices instead of asking questions.'
  ].join('\n');

  var EXAMPLES = [
    { t: 'Website', d: 'Build a modern portfolio website for a photographer with a gallery, an about section and a contact form' },
    { t: 'App', d: 'Build a to-do app with categories, due dates, filters and saved tasks' },
    { t: 'Game', d: 'Make a Snake game I can play with arrow keys and touch controls, with a high score' },
    { t: 'Landing page', d: 'Create a landing page for a coffee shop with menu, opening hours and a location section' }
  ];

  /* ---------- paths ---------- */
  function cleanPath(p) {
    p = String(p || '').trim().replace(/\\/g, '/').replace(/^(\.\/)+/, '').replace(/^\/+/, '');
    if (!p || p.length > 80) return null;
    if (/(^|\/)\.\.(\/|$)/.test(p)) return null;
    if (!/^[\w\-. \/]+$/.test(p)) return null;
    if (!TEXT_EXT.test(p)) return null;
    return p;
  }

  function resolveRef(files, ref) {
    if (!ref) return null;
    ref = String(ref).split('#')[0].split('?')[0].trim();
    if (!ref || /^(https?:|data:|blob:|\/\/|mailto:|tel:|javascript:)/i.test(ref)) return null;
    var k = ref.replace(/^(\.\/)+/, '').replace(/^\/+/, '');
    return Object.prototype.hasOwnProperty.call(files, k) ? k : null;
  }

  /* ---------- parsing the model's reply ---------- */
  function tidy(s) {
    s = s.replace(/^\r?\n/, '');
    var t = s.replace(/\s+$/, '');
    var f = /^```[\w+-]*[ \t]*\r?\n([\s\S]*?)(?:\r?\n```)?$/.exec(t);
    if (f) t = f[1];
    return t + '\n';
  }

  function parse(text, opts) {
    text = String(text || ''); opts = opts || {};
    var files = [], deletes = [], partial = null, m, last = 0;
    var re = /<file\s+path\s*=\s*["']([^"']+)["']\s*>([\s\S]*?)<\/file\s*>/gi;
    while ((m = re.exec(text))) {
      var p = cleanPath(m[1]);
      if (p) files.push({ path: p, content: tidy(m[2]) });
      last = re.lastIndex;
    }
    var o = /<file\s+path\s*=\s*["']([^"']+)["']\s*>([\s\S]*)$/i.exec(text.slice(last));
    if (o) {
      var pp = cleanPath(o[1]);
      if (pp) partial = { path: pp, content: tidy(o[2]) };
    }
    var dre = /<delete\s+path\s*=\s*["']([^"']+)["']\s*\/?>/gi;
    while ((m = dre.exec(text))) { var dp = cleanPath(m[1]); if (dp) deletes.push(dp); }

    // Fallback for models that ignore the format and use markdown fences.
    if (!files.length && !partial) {
      var fr = /```([\w+-]*)[ \t]*\r?\n([\s\S]*?)```/g, blocks = [];
      while ((m = fr.exec(text))) blocks.push({ lang: m[1].toLowerCase(), body: m[2] });
      var html = null;
      for (var i = 0; i < blocks.length; i++) {
        var b = blocks[i];
        if ((b.lang === 'html' || b.lang === 'htm' || b.lang === '') && /<!doctype|<html|<body|<main|<section|<div/i.test(b.body)) { html = b; break; }
      }
      if (html) {
        files.push({ path: 'index.html', content: tidy(html.body) });
        var css = blocks.filter(function (x) { return x.lang === 'css'; })[0];
        var cm = /href\s*=\s*["']([\w\-.\/]+\.css)["']/i.exec(html.body);
        if (css && cm && cleanPath(cm[1])) files.push({ path: cleanPath(cm[1]), content: tidy(css.body) });
        var js = blocks.filter(function (x) { return x.lang === 'js' || x.lang === 'javascript'; })[0];
        var sm = /src\s*=\s*["']([\w\-.\/]+\.js)["']/i.exec(html.body);
        if (js && sm && cleanPath(sm[1])) files.push({ path: cleanPath(sm[1]), content: tidy(js.body) });
      }
    }

    var truncated = false;
    if (partial && opts.final) { files.push(partial); truncated = true; partial = null; }
    return { files: files, deletes: deletes, partial: partial, truncated: truncated };
  }

  function lineCount(s) { return String(s).replace(/^\r?\n/, '').replace(/\s+$/, '').split('\n').length; }

  // What the chat window shows instead of raw file contents.
  function chatView(text, streaming) {
    text = String(text || '');
    if (!/<file\s|<delete\s/i.test(text)) return text;
    var out = text.replace(/<file\s+path\s*=\s*["']([^"']+)["']\s*>([\s\S]*?)<\/file\s*>/gi, function (all, p, body) {
      var cp = cleanPath(p);
      var n = lineCount(body);
      return cp ? '\n\n> 📄 **' + cp + '** · ' + n + (n === 1 ? ' line' : ' lines') + '\n\n' : all;
    });
    out = out.replace(/<file\s+path\s*=\s*["']([^"']+)["']\s*>[\s\S]*$/i, function (all, p) {
      var cp = cleanPath(p);
      if (!cp) return '';
      return streaming ? '\n\n> ✍️ Writing **' + cp + '**…' : '\n\n> ⏳ **' + cp + '** is not finished yet. Type “continue”.';
    });
    out = out.replace(/<delete\s+path\s*=\s*["']([^"']+)["']\s*\/?>/gi, function (all, p) {
      var cp = cleanPath(p);
      return cp ? '\n\n> 🗑 Removed **' + cp + '**\n\n' : '';
    });
    return out;
  }

  // Short form of an old assistant turn for the API (the files are sent separately).
  function compact(text) {
    var names = [];
    var out = String(text || '').replace(/<file\s+path\s*=\s*["']([^"']+)["']\s*>[\s\S]*?<\/file\s*>/gi, function (a, p) {
      var cp = cleanPath(p); if (cp) names.push(cp); return '';
    }).replace(/<file\s[\s\S]*$/i, '').replace(/\n{3,}/g, '\n\n').trim();
    if (names.length) out += '\n\n[Files written in this turn: ' + names.join(', ') + '. Their current contents are in the project files in the system prompt.]';
    return out || '(done)';
  }

  /* ---------- project + history ---------- */
  function clone(o) { return JSON.parse(JSON.stringify(o)); }

  function newProject() {
    return { files: {}, page: 'index.html', history: [{ label: 'Start', files: {} }], idx: 0, store: {} };
  }

  // Adds a snapshot. Returns how many old snapshots were dropped from the front.
  function commit(p, label, files) {
    p.history = p.history.slice(0, p.idx + 1);
    p.history.push({ label: String(label || 'Change').slice(0, 60), files: clone(files) });
    p.idx = p.history.length - 1;
    p.files = clone(files);
    var dropped = 0;
    function size() { var n = 0; p.history.forEach(function (h) { for (var k in h.files) n += h.files[k].length; }); return n; }
    while (p.history.length > 2 && (p.history.length > 15 || size() > 1200000)) { p.history.shift(); p.idx--; dropped++; }
    return dropped;
  }

  function sortedPaths(files) {
    return Object.keys(files).sort(function (a, b) {
      if (a === 'index.html') return -1; if (b === 'index.html') return 1; return a < b ? -1 : a > b ? 1 : 0;
    });
  }

  function projectContext(files, cap) {
    var paths = sortedPaths(files);
    if (!paths.length) return 'The project is empty. Create index.html first.';
    var out = 'CURRENT PROJECT FILES:\n', used = 0;
    paths.forEach(function (p) {
      var body = files[p];
      var block = '<file path="' + p + '">\n' + body + '</file>\n';
      if (used + block.length > cap) {
        out += '<file path="' + p + '">(' + lineCount(body) + ' lines, omitted to save space — ask the user if you need it)</file>\n';
      } else { out += block; used += block.length; }
    });
    return out;
  }

  /* ---------- building the preview page ---------- */
  function b64(s) {
    if (typeof btoa === 'function') return btoa(unescape(encodeURIComponent(s)));
    return Buffer.from(s, 'utf8').toString('base64');
  }

  function inlineAssets(html, files) {
    var deferred = [];
    html = html.replace(/<link\b[^>]*>/gi, function (tag) {
      if (!/rel\s*=\s*["']?stylesheet/i.test(tag)) return tag;
      var h = /href\s*=\s*["']([^"']+)["']/i.exec(tag), k = h && resolveRef(files, h[1]);
      return k ? '<style data-file="' + k + '">\n' + files[k] + '\n</style>' : tag;
    });
    html = html.replace(/<script\b([^>]*?)\bsrc\s*=\s*["']([^"']+)["']([^>]*)>\s*<\/script>/gi, function (all, a, src, b) {
      var k = resolveRef(files, src); if (!k) return all;
      var attrs = (a + ' ' + b).replace(/\bdefer\b/gi, '').replace(/\s+/g, ' ').trim();
      var tag = '<script' + (attrs ? ' ' + attrs : '') + ' data-file="' + k + '">\n' + files[k].replace(/<\/script/gi, '<\\/script') + '\n</script>';
      if (/\bdefer\b/i.test(a + b) || /type\s*=\s*["']?module/i.test(a + b)) { deferred.push(tag); return ''; }
      return tag;
    });
    if (deferred.length) {
      var add = deferred.join('\n');
      html = /<\/body>/i.test(html) ? html.replace(/<\/body>/i, function () { return add + '\n</body>'; }) : html + '\n' + add;
    }
    html = html.replace(/(\b(?:src|poster)\s*=\s*)(["'])([^"']+)\2/gi, function (all, pre, q, val) {
      var k = resolveRef(files, val);
      return k && /\.svg$/i.test(k) ? pre + q + 'data:image/svg+xml;base64,' + b64(files[k]) + q : all;
    });
    html = html.replace(/url\(\s*["']?([^"')]+?)["']?\s*\)/gi, function (all, val) {
      var k = resolveRef(files, val);
      return k && /\.svg$/i.test(k) ? 'url("data:image/svg+xml;base64,' + b64(files[k]) + '")' : all;
    });
    return html;
  }

  // This function's source runs INSIDE the preview iframe.
  function bridgeFn(INIT) {
    var P = parent;
    function post(o) { try { o.__cx = 1; P.postMessage(o, '*'); } catch (e) {} }
    function fmt(a) {
      if (a instanceof Error) return a.stack || a.message;
      if (a && typeof a === 'object') { try { return JSON.stringify(a); } catch (e) { return String(a); } }
      return String(a);
    }
    ['log', 'info', 'warn', 'error'].forEach(function (k) {
      var o = console[k];
      console[k] = function () { post({ type: 'log', level: k, msg: Array.prototype.map.call(arguments, fmt).join(' ') }); return o.apply(console, arguments); };
    });
    window.addEventListener('error', function (e) {
      var t = e.target;
      if (t && t !== window && t.getAttribute && (t.getAttribute('src') || t.getAttribute('href'))) {
        post({ type: 'log', level: 'warn', msg: 'Failed to load: ' + (t.getAttribute('src') || t.getAttribute('href')) });
      } else { post({ type: 'log', level: 'error', msg: e.message || 'Script error' }); }
    }, true);
    window.addEventListener('unhandledrejection', function (e) {
      var r = e.reason; post({ type: 'log', level: 'error', msg: 'Unhandled promise rejection: ' + ((r && r.message) || r) });
    });

    // The preview is sandboxed, so real localStorage is blocked. Provide a saved stand-in.
    function make(d, save) {
      var api = {
        getItem: function (k) { return Object.prototype.hasOwnProperty.call(d, k) ? d[k] : null; },
        setItem: function (k, v) { d[k] = String(v); save && save(); },
        removeItem: function (k) { delete d[k]; save && save(); },
        clear: function () { for (var k in d) delete d[k]; save && save(); },
        key: function (i) { return Object.keys(d)[i] || null; }
      };
      return new Proxy(api, {
        get: function (t, k) {
          if (k === 'length') return Object.keys(d).length;
          if (k in t) return t[k];
          return typeof k === 'string' && Object.prototype.hasOwnProperty.call(d, k) ? d[k] : undefined;
        },
        set: function (t, k, v) { d[k] = String(v); save && save(); return true; },
        deleteProperty: function (t, k) { delete d[k]; save && save(); return true; }
      });
    }
    var timer = 0;
    try { window.localStorage.getItem('__cx'); } catch (e) {
      var ls = make(INIT || {}, function () { clearTimeout(timer); timer = setTimeout(function () { post({ type: 'store', data: INIT || {} }); }, 300); });
      var ss = make({}, null);
      try { Object.defineProperty(window, 'localStorage', { configurable: true, get: function () { return ls; } }); } catch (e1) {}
      try { Object.defineProperty(window, 'sessionStorage', { configurable: true, get: function () { return ss; } }); } catch (e2) {}
    }

    document.addEventListener('click', function (e) {
      var a = e.target && e.target.closest && e.target.closest('a[href]');
      if (!a || e.defaultPrevented) return;
      var h = a.getAttribute('href');
      if (!h || /^(mailto:|tel:|javascript:)/i.test(h)) return;
      e.preventDefault();
      if (h.charAt(0) === '#') {
        // In-page link. Never let the browser navigate: the frame's base address is the parent page.
        var id = h.slice(1);
        try { id = decodeURIComponent(id); } catch (x) {}
        if (!id || id === 'top') { window.scrollTo({ top: 0, behavior: 'smooth' }); return; }
        var t = document.getElementById(id) || document.getElementsByName(id)[0];
        if (t) t.scrollIntoView({ behavior: 'smooth', block: 'start' });
        return;
      }
      if (/^(https?:)?\/\//i.test(h)) { window.open(h, '_blank', 'noopener'); return; }
      post({ type: 'nav', href: h });
    }, false);
    document.addEventListener('submit', function (e) { if (!e.defaultPrevented) e.preventDefault(); }, false);
  }

  function bridgeSource(store) {
    var data = JSON.stringify(store || {}).replace(/</g, '\\u003c').replace(/\u2028/g, '\\u2028').replace(/\u2029/g, '\\u2029');
    return '(' + bridgeFn.toString() + ')(' + data + ');';
  }

  var PLACEHOLDER = '<!doctype html><html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">' +
    '<style>body{margin:0;min-height:100vh;display:grid;place-items:center;font-family:system-ui,sans-serif;background:#fafaf7;color:#3a342b;text-align:center}' +
    '@media(prefers-color-scheme:dark){body{background:#12100e;color:#d8cfc0}}p{max-width:30ch;line-height:1.6;margin:0 auto}h1{font-size:20px;font-weight:600;margin:0 0 8px}</style></head>' +
    '<body><div><h1>Nothing built yet</h1><p>Describe the website or app you want in the chat. It will appear here.</p></div></body></html>';

  function wrapFragment(html) {
    if (/<html[\s>]/i.test(html)) return html;
    return '<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"></head><body>' + html + '</body></html>';
  }

  // opts.bridge: add console / storage / link bridge (live preview only).
  function buildPreviewDoc(files, page, opts) {
    opts = opts || {};
    if (!page || !Object.prototype.hasOwnProperty.call(files, page)) return PLACEHOLDER;
    var html = inlineAssets(wrapFragment(files[page]), files);
    if (!/<!doctype/i.test(html)) html = '<!doctype html>\n' + html;
    if (opts.bridge) {
      var tag = '<script>' + bridgeSource(opts.store).replace(/<\/script/gi, '<\\/script') + '</script>';
      if (/<head[^>]*>/i.test(html)) html = html.replace(/<head[^>]*>/i, function (m) { return m + tag; });
      else html = html.replace(/<html[^>]*>/i, function (m) { return m + '<head>' + tag + '</head>'; });
    }
    return html + (opts.nonce ? '<!--' + opts.nonce + '-->' : '');
  }

  function buildStandalone(files, page) { return buildPreviewDoc(files, page, { bridge: false }); }

  /* ---------- ZIP (stored, no compression) ---------- */
  var CRC = null;
  function crc32(buf) {
    if (!CRC) { CRC = new Uint32Array(256); for (var n = 0; n < 256; n++) { var c = n; for (var k = 0; k < 8; k++) c = c & 1 ? 0xEDB88320 ^ (c >>> 1) : c >>> 1; CRC[n] = c >>> 0; } }
    var crc = 0xFFFFFFFF;
    for (var i = 0; i < buf.length; i++) crc = CRC[(crc ^ buf[i]) & 0xFF] ^ (crc >>> 8);
    return (crc ^ 0xFFFFFFFF) >>> 0;
  }

  function createZip(files) {
    var enc = new TextEncoder(), parts = [], central = [], offset = 0;
    var d = new Date();
    var time = (d.getHours() << 11) | (d.getMinutes() << 5) | (d.getSeconds() >> 1);
    var date = ((Math.max(d.getFullYear(), 1980) - 1980) << 9) | ((d.getMonth() + 1) << 5) | d.getDate();
    function u16(v, n) { v.setUint16(n.o, n.v, true); }
    Object.keys(files).forEach(function (path) {
      var name = enc.encode(path), data = enc.encode(files[path]), crc = crc32(data);
      var lh = new DataView(new ArrayBuffer(30));
      lh.setUint32(0, 0x04034b50, true); lh.setUint16(4, 20, true); lh.setUint16(6, 0x0800, true); lh.setUint16(8, 0, true);
      lh.setUint16(10, time, true); lh.setUint16(12, date, true); lh.setUint32(14, crc, true);
      lh.setUint32(18, data.length, true); lh.setUint32(22, data.length, true); lh.setUint16(26, name.length, true); lh.setUint16(28, 0, true);
      parts.push(new Uint8Array(lh.buffer), name, data);
      var ch = new DataView(new ArrayBuffer(46));
      ch.setUint32(0, 0x02014b50, true); ch.setUint16(4, 20, true); ch.setUint16(6, 20, true); ch.setUint16(8, 0x0800, true); ch.setUint16(10, 0, true);
      ch.setUint16(12, time, true); ch.setUint16(14, date, true); ch.setUint32(16, crc, true);
      ch.setUint32(20, data.length, true); ch.setUint32(24, data.length, true); ch.setUint16(28, name.length, true);
      ch.setUint16(30, 0, true); ch.setUint16(32, 0, true); ch.setUint16(34, 0, true); ch.setUint16(36, 0, true); ch.setUint32(38, 0, true); ch.setUint32(42, offset, true);
      central.push(new Uint8Array(ch.buffer), name);
      offset += 30 + name.length + data.length;
    });
    var cdSize = 0; central.forEach(function (c) { cdSize += c.length; });
    var end = new DataView(new ArrayBuffer(22)), count = Object.keys(files).length;
    end.setUint32(0, 0x06054b50, true); end.setUint16(4, 0, true); end.setUint16(6, 0, true);
    end.setUint16(8, count, true); end.setUint16(10, count, true); end.setUint32(12, cdSize, true); end.setUint32(16, offset, true); end.setUint16(20, 0, true);
    var all = parts.concat(central, [new Uint8Array(end.buffer)]), total = 0;
    all.forEach(function (a) { total += a.length; });
    var out = new Uint8Array(total), pos = 0;
    all.forEach(function (a) { out.set(a, pos); pos += a.length; });
    return out;
  }

  function slug(s) { return String(s || 'my-project').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 40) || 'my-project'; }

  root.BuilderCore = {
    PROMPT: PROMPT, EXAMPLES: EXAMPLES, cleanPath: cleanPath, resolveRef: resolveRef, parse: parse, chatView: chatView, compact: compact,
    clone: clone, newProject: newProject, commit: commit, sortedPaths: sortedPaths, projectContext: projectContext,
    buildPreviewDoc: buildPreviewDoc, buildStandalone: buildStandalone, createZip: createZip, slug: slug, crc32: crc32
  };
  if (typeof module !== 'undefined' && module.exports) module.exports = root.BuilderCore;
})(typeof window !== 'undefined' ? window : globalThis);
