// Curiox Ai™ online AI endpoint (Vercel serverless function, also used by server.js locally).
// Keeps your key on the server. Set ONE of these in Vercel → Settings → Environment Variables:
//   GROQ_API_KEY        free tier at console.groq.com (default model llama-3.3-70b-versatile)
//   OPENROUTER_API_KEY  openrouter.ai (set AI_MODEL to a model, e.g. one ending in :free)
//   ANTHROPIC_API_KEY   Claude (default model claude-sonnet-5-5)
// Optional: AI_MODEL, AI_BASE_URL, AI_API_KEY (any OpenAI-compatible provider), MAX_TOKENS_CAP.
'use strict';

const env = process.env;
function config() {
  if (env.ANTHROPIC_API_KEY) return { kind: 'anthropic', key: env.ANTHROPIC_API_KEY, model: env.AI_MODEL || 'claude-sonnet-5-5', name: 'Claude' };
  if (env.GROQ_API_KEY) return { kind: 'openai', key: env.GROQ_API_KEY, base: env.AI_BASE_URL || 'https://api.groq.com/openai/v1', model: env.AI_MODEL || 'llama-3.3-70b-versatile', name: 'Groq' };
  if (env.OPENROUTER_API_KEY) return { kind: 'openai', key: env.OPENROUTER_API_KEY, base: env.AI_BASE_URL || 'https://openrouter.ai/api/v1', model: env.AI_MODEL || 'meta-llama/llama-3.3-70b-instruct:free', name: 'OpenRouter' };
  if (env.AI_API_KEY && env.AI_BASE_URL && env.AI_MODEL) return { kind: 'openai', key: env.AI_API_KEY, base: env.AI_BASE_URL, model: env.AI_MODEL, name: 'AI' };
  return null;
}

// Best-effort abuse brake (per server instance): 30 requests per minute per visitor.
const hits = new Map();
function limited(req) {
  const ip = String((req.headers['x-forwarded-for'] || req.socket && req.socket.remoteAddress || 'x')).split(',')[0].trim();
  const now = Date.now(); const arr = (hits.get(ip) || []).filter(t => now - t < 60000);
  arr.push(now); hits.set(ip, arr);
  if (hits.size > 5000) hits.clear();
  return arr.length > 30;
}

function json(res, code, obj) { res.statusCode = code; res.setHeader('Content-Type', 'application/json'); res.setHeader('Cache-Control', 'no-store'); res.end(JSON.stringify(obj)); }

async function readBody(req) {
  if (req.body && typeof req.body === 'object' && !Buffer.isBuffer(req.body)) return req.body;
  if (typeof req.body === 'string') return JSON.parse(req.body);
  const chunks = []; let size = 0;
  for await (const c of req) { size += c.length; if (size > 20e6) throw Object.assign(new Error('Request too large'), { code: 413 }); chunks.push(c); }
  return JSON.parse(Buffer.concat(chunks).toString('utf8') || '{}');
}

function toOpenAI(body, model, cap) {
  const messages = [];
  if (body.system) messages.push({ role: 'system', content: String(body.system) });
  (body.messages || []).forEach(m => {
    let text = m.content;
    if (Array.isArray(text)) text = text.filter(p => p.type === 'text').map(p => p.text).join('\n') + (text.some(p => p.type === 'image') ? '\n(An image was attached, but this server model cannot see images.)' : '');
    messages.push({ role: m.role, content: String(text || '') });
  });
  return { model, stream: true, messages, temperature: typeof body.temperature === 'number' ? body.temperature : 0.7, max_tokens: Math.min(body.max_tokens || 2048, cap) };
}

module.exports = async function handler(req, res) {
  try {
    const cfg = config();
    if (req.method === 'GET') return json(res, 200, { ok: true, configured: !!cfg, provider: cfg ? cfg.name : null, model: cfg ? cfg.model : null });
    if (req.method !== 'POST') { res.setHeader('Allow', 'GET, POST'); return json(res, 405, { error: { message: 'Method not allowed' } }); }
    if (!cfg) return json(res, 500, { error: { message: 'The AI server is not set up yet. In Vercel open Settings → Environment Variables, add GROQ_API_KEY (free) or ANTHROPIC_API_KEY, then redeploy.' } });
    if (limited(req)) return json(res, 429, { error: { message: 'Too many requests. Please wait a minute and try again.' } });

    const body = await readBody(req);
    const cap = parseInt(env.MAX_TOKENS_CAP, 10) || 8192;
    let upstream;
    if (cfg.kind === 'anthropic') {
      body.model = cfg.model; body.stream = true; body.max_tokens = Math.min(body.max_tokens || 2048, cap);
      upstream = await fetch('https://api.anthropic.com/v1/messages', { method: 'POST', headers: { 'Content-Type': 'application/json', 'x-api-key': cfg.key, 'anthropic-version': '2023-06-01' }, body: JSON.stringify(body) });
    } else {
      upstream = await fetch(cfg.base.replace(/\/+$/, '') + '/chat/completions', { method: 'POST', headers: { 'Content-Type': 'application/json', 'Authorization': 'Bearer ' + cfg.key }, body: JSON.stringify(toOpenAI(body, cfg.model, cap)) });
    }
    if (!upstream.ok) {
      let msg = ''; try { const j = await upstream.json(); msg = (j.error && (j.error.message || j.error)) || JSON.stringify(j); } catch (e) {}
      return json(res, upstream.status, { error: { message: String(msg || 'The AI provider returned an error') } });
    }
    res.statusCode = 200; res.setHeader('Content-Type', 'text/event-stream'); res.setHeader('Cache-Control', 'no-cache, no-transform'); res.setHeader('X-Accel-Buffering', 'no');
    if (cfg.kind === 'anthropic') {
      for await (const chunk of upstream.body) res.write(chunk);
      return res.end();
    }
    // OpenAI-style stream -> Anthropic-style events the app understands
    const dec = new TextDecoder(); let buf = '';
    for await (const chunk of upstream.body) {
      buf += dec.decode(chunk, { stream: true });
      const lines = buf.split('\n'); buf = lines.pop();
      for (const line of lines) {
        if (!line.startsWith('data:')) continue;
        const data = line.slice(5).trim(); if (!data || data === '[DONE]') continue;
        try {
          const j = JSON.parse(data); const t = j.choices && j.choices[0] && j.choices[0].delta && j.choices[0].delta.content;
          if (t) res.write('data: ' + JSON.stringify({ type: 'content_block_delta', delta: { type: 'text_delta', text: t } }) + '\n\n');
        } catch (e) {}
      }
    }
    res.end();
  } catch (e) {
    if (res.headersSent) { try { res.write('data: ' + JSON.stringify({ type: 'error', error: { message: String(e.message || e) } }) + '\n\n'); } catch (x) {} return res.end(); }
    json(res, e.code === 413 ? 413 : 500, { error: { message: String(e.message || e) } });
  }
};
