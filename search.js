// Free, keyless web search for Curiox Ai™ (DuckDuckGo's HTML results). Best effort: if DuckDuckGo blocks the request,
// the app quietly falls back to Wikipedia only.
'use strict';
const hits = new Map();
function limited(req) {
  const ip = String((req.headers['x-forwarded-for'] || (req.socket && req.socket.remoteAddress) || 'x')).split(',')[0].trim();
  const now = Date.now(); const a = (hits.get(ip) || []).filter(t => now - t < 60000); a.push(now); hits.set(ip, a);
  if (hits.size > 5000) hits.clear();
  return a.length > 20;
}
const dec = (s) => s.replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&#x27;|&#39;/g, "'").replace(/&nbsp;/g, ' ');
const strip = (s) => dec(s.replace(/<[^>]+>/g, '')).replace(/\s+/g, ' ').trim();

function parse(html) {
  const out = [];
  const blocks = html.split(/(?=<a[^>]+class="[^"]*result__a)/).slice(1);
  for (const blk of blocks) {
    if (out.length >= 6) break;
    const a = blk.match(/^<a[^>]*href="([^"]+)"[^>]*>([\s\S]*?)<\/a>/); if (!a) continue;
    let url = dec(a[1]);
    const u = url.match(/[?&]uddg=([^&]+)/); if (u) { try { url = decodeURIComponent(u[1]); } catch (e) {} }
    if (url.startsWith('//')) url = 'https:' + url;
    if (!/^https?:\/\//i.test(url) || /duckduckgo\.com\/y\.js/.test(url)) continue;
    const sn = blk.match(/class="[^"]*result__snippet[^"]*"[^>]*>([\s\S]*?)<\/(?:a|td|div)>/);
    out.push({ title: strip(a[2]).slice(0, 140), url, snippet: sn ? strip(sn[1]).slice(0, 300) : '' });
  }
  return out;
}

module.exports = async function handler(req, res) {
  res.setHeader('Content-Type', 'application/json'); res.setHeader('Cache-Control', 'no-store');
  try {
    if (limited(req)) { res.statusCode = 429; return res.end(JSON.stringify({ results: [], error: 'rate limited' })); }
    const q = String(new URL(req.url, 'http://x').searchParams.get('q') || '').trim().slice(0, 200);
    if (q.length < 2) { res.statusCode = 400; return res.end(JSON.stringify({ results: [] })); }
    const ctl = new AbortController(); const t = setTimeout(() => ctl.abort(), 6000);
    const r = await fetch('https://html.duckduckgo.com/html/?q=' + encodeURIComponent(q), { signal: ctl.signal, headers: { 'User-Agent': 'Mozilla/5.0 (compatible; CuriouxAi/1.0)', 'Accept-Language': 'en' } });
    clearTimeout(t);
    if (!r.ok) { res.statusCode = 200; return res.end(JSON.stringify({ results: [], error: 'search unavailable' })); }
    res.end(JSON.stringify({ results: parse(await r.text()) }));
  } catch (e) { res.statusCode = 200; res.end(JSON.stringify({ results: [], error: 'search unavailable' })); }
};
module.exports.parse = parse;
