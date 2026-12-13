// Optional local server: serves the app and keeps your Anthropic key on the server.
// Run:  ANTHROPIC_API_KEY=sk-ant-... node server.js     (Node 18+, no dependencies)
'use strict';
const http = require('http');
const fs = require('fs');
const path = require('path');

const PORT = process.env.PORT || 3000;
const KEY = process.env.ANTHROPIC_API_KEY || process.env.GROQ_API_KEY || process.env.OPENROUTER_API_KEY || process.env.AI_API_KEY || '';
const ROOT = __dirname;
const TYPES = {
  '.html': 'text/html; charset=utf-8', '.css': 'text/css', '.js': 'text/javascript',
  '.json': 'application/json', '.svg': 'image/svg+xml', '.png': 'image/png', '.webp': 'image/webp', '.ico': 'image/x-icon'
};

const server = http.createServer(async (req, res) => {
  try {
    if (req.url.split('?')[0] === '/api/search') return await require('./api/search.js')(req, res);
    if (req.url.split('?')[0] === '/api/messages') return await require('./api/messages.js')(req, res);

    if (req.method !== 'GET') { res.writeHead(405); return res.end(); }
    let p = decodeURIComponent(req.url.split('?')[0]);
    if (p === '/') p = '/index.html';
    const file = path.normalize(path.join(ROOT, p));
    const allowed = ['index.html', 'styles.css', 'builder.css', 'features.css', 'hljs-theme.css', 'marked.min.js', 'purify.min.js', 'highlight.min.js', 'hub.css', 'hub.js', 'logo.webp', 'icon-192.png', 'icon-512.png', 'builder-core.js', 'builder.js', 'builder-templates.js', 'features.js', 'app.js', 'manifest.json', 'sw.js'];
    if (!file.startsWith(ROOT) || !allowed.includes(path.basename(file)) || path.dirname(file) !== ROOT) { res.writeHead(404); return res.end('Not found'); }
    fs.readFile(file, (err, data) => {
      if (err) { res.writeHead(404); return res.end('Not found'); }
      res.writeHead(200, { 'Content-Type': TYPES[path.extname(file)] || 'application/octet-stream' });
      res.end(data);
    });
  } catch (e) {
    res.writeHead(500, { 'Content-Type': 'application/json' });
    res.end(JSON.stringify({ error: { message: String(e.message || e) } }));
  }
});

server.listen(PORT, () => {
  console.log('Curiox Ai™ running at http://localhost:' + PORT);
  if (!KEY) console.log('Note: no AI key is set (ANTHROPIC_API_KEY, GROQ_API_KEY or OPENROUTER_API_KEY) — the Online mode will not work until you set one.');
});
