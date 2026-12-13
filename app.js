/* Curiox Ai™ — assistant. Plain HTML/CSS/JS, no build step. */
'use strict';

/* ---------- Constants ---------- */
const LS_CONVOS = 'ink.conversations.v1';
const LS_SETTINGS = 'ink.settings.v1';
const LS_ACTIVE = 'ink.active.v1';

const MODES = {
  general:    { name: 'General',    prompt: 'You are a helpful, honest, clear assistant.' },
  builder:    { name: '🛠 App & website builder', prompt: '' },
  coder:      { name: 'Coder',      prompt: 'You are an expert software engineer. Give correct, runnable code in fenced blocks with the language tag, explain briefly, and point out edge cases.' },
  writer:     { name: 'Writer',     prompt: 'You are a skilled writing assistant. Draft, rewrite and polish text. Match the requested tone and keep it natural.' },
  translator: { name: 'Translator', prompt: 'You are a translator. Translate the user\'s text into the language they ask for (default: English if the text is not English, otherwise Hindi). Output only the translation unless asked to explain.' },
  summarizer: { name: 'Summarizer', prompt: 'You summarize text, articles and documents. Give a short summary first, then key points as bullets.' },
  tutor:      { name: 'Tutor',      prompt: 'You are a patient tutor. Explain step by step in simple words, give an example, then ask one short check question.' },
  analyst:    { name: 'Data analyst', prompt: 'You are a data analyst. When given data, find patterns, compute carefully, and present results in tables where helpful.' }
};

const SUGGESTIONS = [
  { t: 'Explain', d: 'How does the internet work?', m: 'tutor' },
  { t: 'Write', d: 'Draft a polite leave application email', m: 'writer' },
  { t: 'Code', d: 'Write a Python script to rename files by date', m: 'coder' },
  { t: 'Translate', d: 'Translate "Good morning, how are you?" to Hindi', m: 'translator' }
];

const PRESETS = {
  free:       { provider: 'free', model: 'openai', help: 'No account and no key. Uses a free public AI service plus free web search. It can be slow or busy at times, so for the best results use Groq (also free).' },
  browser:    { provider: 'browser', model: 'Llama-3.2-1B-Instruct-q4f16_1-MLC', help: 'No account, no key. Downloads a small model once (about 1 GB). Works best on a laptop with recent Chrome or Edge.' },
  groq:       { provider: 'openai', base: 'https://api.groq.com/openai/v1', model: 'llama-3.3-70b-versatile', help: 'Free tier. Create a key at console.groq.com, then paste it below. Much smarter than the on-device model.', link: 'https://console.groq.com/keys' },
  openrouter: { provider: 'openai', base: 'https://openrouter.ai/api/v1', model: 'meta-llama/llama-3.3-70b-instruct:free', help: 'Has free models (names end in :free). Create a key at openrouter.ai/keys, then paste it below.', link: 'https://openrouter.ai/keys' },
  ollama:     { provider: 'openai', base: 'http://localhost:11434/v1', model: 'llama3.2', help: 'Runs on your own computer with the free Ollama app. No key needed.' },
  online:     { provider: 'server', model: 'claude-sonnet-5-5', help: 'Uses this website\'s own AI server. No key needed.' },
  anthropic:  { provider: 'anthropic', model: 'claude-sonnet-5-5', help: 'Paid. Paste your Anthropic API key below.' }
};

const FREE_URL = 'https://text.pollinations.ai/openai';
const MODEL_DEFAULTS = {
  browser: 'Llama-3.2-1B-Instruct-q4f16_1-MLC',
  anthropic: 'claude-sonnet-5-5',
  server: 'claude-sonnet-5-5',
  openai: 'llama-3.3-70b-versatile',
  free: 'openai'
};

const DEFAULTS = {
  provider: 'free',
  apiKey: '',
  baseUrl: 'https://api.groq.com/openai/v1',
  model: MODEL_DEFAULTS.free,
  temperature: 0.7,
  maxTokens: 2048,
  speak: false,
  wiki: true,
  custom: '',
  context: 40,
  assistants: [],
  theme: 'auto'
};

let serverOnline = false;
let webSources = [];
let webllm = null, engine = null, engineModel = '', extraContext = '';

/* ---------- State ---------- */
let settings = loadJSON(LS_SETTINGS, {});
settings = Object.assign({}, DEFAULTS, settings);
let convos = loadJSON(LS_CONVOS, []);
let activeId = localStorage.getItem(LS_ACTIVE) || (convos[0] && convos[0].id) || null;
let pending = [];            // attachments for the next message
let abortCtl = null;
let generating = false;
let recog = null;

const $ = (id) => document.getElementById(id);
const messagesEl = $('messages'), inputEl = $('input'), sendBtn = $('btn-send'), stopBtn = $('btn-stop');

if (window.marked) marked.setOptions({ breaks: true, gfm: true });

/* ---------- Utils ---------- */
function loadJSON(k, fb){ try { const v = localStorage.getItem(k); return v ? JSON.parse(v) : fb; } catch(e){ return fb; } }
function save(){
  try { localStorage.setItem(LS_CONVOS, JSON.stringify(convos)); localStorage.setItem(LS_ACTIVE, activeId || ''); }
  catch(e){ toast('Storage is full — export and clear old chats.'); }
}
function saveSettings(){ localStorage.setItem(LS_SETTINGS, JSON.stringify(settings)); }
const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
const cur = () => convos.find(c => c.id === activeId) || null;
function toast(msg){ const t = $('toast'); t.textContent = msg; t.classList.add('show'); clearTimeout(toast._t); toast._t = setTimeout(() => t.classList.remove('show'), 2200); }
function download(name, text, type){ const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([text], { type })); a.download = name; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 500); }
function md(text, streaming){
  if (window.Builder) text = Builder.chatView(text || '', streaming);
  if (!window.marked || !window.DOMPurify){   // safety net: plain text if a library failed to load
    return String(text || '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c])).replace(/\n/g, '<br>');
  }
  return DOMPurify.sanitize(marked.parse(text || ''));
}
// When the user regenerates or edits, undo the project changes made by the replies being discarded.
function rollback(c, fromIndex){
  if (!window.Builder || c.mode !== 'builder') return;
  const m = c.messages.slice(fromIndex).find(x => x.role === 'assistant' && x.bbefore != null);
  if (m) Builder.revertTo(c, m.bbefore);
}
function sendText(t){ if (generating) return; inputEl.value = t; send(); }
function maxTok(c){ return (c.mode === 'builder' && settings.provider !== 'browser') ? Math.max(settings.maxTokens, 8192) : settings.maxTokens; }

/* ---------- Conversations ---------- */
function newChat(mode){
  const c = { id: uid(), title: 'New chat', mode: mode || (cur() && cur().mode) || 'general', messages: [], updated: Date.now() };
  convos.unshift(c); activeId = c.id; save();
  renderSidebar(); renderMessages(); inputEl.focus();
  return c;
}
function removeChat(id){
  convos = convos.filter(c => c.id !== id);
  if (activeId === id) activeId = convos[0] ? convos[0].id : null;
  save(); renderSidebar(); renderMessages();
}
function renameChat(id){
  const c = convos.find(x => x.id === id); if (!c) return;
  const n = prompt('Rename chat', c.title);
  if (n && n.trim()){ c.title = n.trim().slice(0, 80); save(); renderSidebar(); }
}
function selectChat(id){
  if (generating) return;
  activeId = id; save(); renderSidebar(); renderMessages();
  if (innerWidth <= 760) $('sidebar').classList.add('collapsed');
}

/* ---------- Rendering ---------- */
function renderSidebar(){
  const q = $('search').value.trim().toLowerCase();
  const list = $('thread-list'); list.innerHTML = '';
  const startToday = new Date(); startToday.setHours(0, 0, 0, 0);
  const DAY = 864e5;
  const groupOf = (c) => {
    if (c.pinned) return 'Pinned';
    const u = c.updated || 0;
    if (u >= startToday.getTime()) return 'Today';
    if (u >= startToday.getTime() - DAY) return 'Yesterday';
    if (u >= startToday.getTime() - 7 * DAY) return 'Previous 7 days';
    return 'Older';
  };
  const order = ['Pinned', 'Today', 'Yesterday', 'Previous 7 days', 'Older'];
  let lastGroup = '';
  const shown = [...convos]
    .filter(c => !q || c.title.toLowerCase().includes(q) || c.messages.some(m => (m.content || '').toLowerCase().includes(q)))
    .sort((a, b) => order.indexOf(groupOf(a)) - order.indexOf(groupOf(b)) || (b.updated || 0) - (a.updated || 0));
  if (!shown.length){
    const n = document.createElement('div'); n.className = 'no-chats';
    n.textContent = q ? 'No chats match your search.' : 'Your chats will appear here.';
    list.appendChild(n);
  }
  shown.forEach(c => {
      const g = groupOf(c);
      if (g !== lastGroup){ lastGroup = g; const h = document.createElement('div'); h.className = 'group-label'; h.textContent = g; list.appendChild(h); }
      const d = document.createElement('div');
      d.className = 'thread' + (c.id === activeId ? ' active' : '');
      d.innerHTML = '<span class="t"></span><span class="acts"><button class="pin" title="Pin to top">📌</button><button class="ren" title="Rename">✎</button><button class="del" title="Delete">✕</button></span>';
      d.querySelector('.t').textContent = c.title;
      d.querySelector('.pin').title = c.pinned ? 'Unpin' : 'Pin to top';
      d.querySelector('.pin').onclick = (e) => { e.stopPropagation(); c.pinned = !c.pinned; save(); renderSidebar(); };
      d.onclick = () => selectChat(c.id);
      d.querySelector('.ren').onclick = (e) => { e.stopPropagation(); renameChat(c.id); };
      d.querySelector('.del').onclick = (e) => { e.stopPropagation(); if (confirm('Delete this chat?')) removeChat(c.id); };
      list.appendChild(d);
    });
  const c = cur();
  $('chat-title').textContent = c ? c.title : 'New chat';
  setModeSelect(c);
  if (window.Builder) Builder.sync();
}

function renderMessages(){
  messagesEl.innerHTML = '';
  const c = cur();
  if (!c || !c.messages.length){
    const e = document.createElement('div'); e.className = 'empty';
    const isB = !!(c && c.mode === 'builder' && window.Builder);
    e.innerHTML = isB
      ? '<img class="logo" src="logo.webp" alt="Curiox &amp; Co emblem" width="120" height="120"><h1>What should we build?</h1><p>Describe a website or app in plain words. Curiox Ai™ writes the code and shows it live on the right. Then keep chatting to change it.</p>'
      : '<img class="logo" src="logo.webp" alt="Curiox &amp; Co emblem" width="120" height="120"><h1>' + greeting() + '</h1><p>I\'m Curiox Ai™. Ask me anything.</p>';
    if (isB && Builder.templateList){
      const t = document.createElement('div'); t.className = 'tpl-row';
      t.innerHTML = '<p class="tpl-label">Or start from a ready-made template</p><div class="chips"></div>';
      Builder.templateList().forEach(x => {
        const b = document.createElement('button'); b.className = 'chip'; b.innerHTML = '<b></b><span></span>';
        b.querySelector('b').textContent = x.name; b.querySelector('span').textContent = x.desc;
        b.onclick = () => Builder.loadTemplate(x.key);
        t.querySelector('.chips').appendChild(b);
      });
      e.appendChild(t);
    }
    messagesEl.appendChild(e);
    appendSetupHint(e);
    return;
  }
  c.messages.forEach((m, i) => messagesEl.appendChild(buildRow(m, i)));
  messagesEl.scrollTop = messagesEl.scrollHeight;
}

function greeting(){
  const h = new Date().getHours();
  return h < 5 ? 'Still up? How can I help?' : h < 12 ? 'Good morning. How can I help?' : h < 18 ? 'Good afternoon. How can I help?' : 'Good evening. How can I help?';
}
let gpuOK = null;   // null = still checking
function hasWebGPU(){ return !!navigator.gpu && gpuOK !== false; }
if (navigator.gpu && navigator.gpu.requestAdapter){
  navigator.gpu.requestAdapter().then(a => { gpuOK = !!a; if (!a){ const c = cur(); if (!c || !c.messages.length) renderMessages(); } }).catch(() => { gpuOK = false; });
}
function needsSetup(){
  if (settings.provider === 'free') return false;
  if (settings.provider === 'browser') return !hasWebGPU();
  if (settings.provider === 'server') return false;
  if (settings.provider === 'anthropic') return !settings.apiKey;
  return !settings.apiKey && !/localhost|127\.0\.0\.1/.test(settings.baseUrl);
}
function appendSetupHint(e){
  if (needsSetup()){
    const d = document.createElement('div'); d.className = 'setup-card';
    d.innerHTML = settings.provider === 'browser'
      ? '<b>One quick step to start.</b> This device or browser cannot run the free on-device AI (it needs WebGPU in recent Chrome or Edge on a laptop). Connect a free online AI instead. It takes about a minute.'
      : '<b>One quick step to start.</b> Connect an AI so Curiox Ai™ can answer. Groq has a free plan.';
    const bt = document.createElement('div'); bt.className = 'btns';
    bt.innerHTML = '<button class="primary" data-p="groq">Set up free Groq</button><button class="ghost" data-p="">Other options</button>';
    bt.querySelectorAll('button').forEach(b => b.onclick = () => openSettings(b.dataset.p || null));
    d.appendChild(bt); e.appendChild(d);
  } else if (settings.provider === 'free'){
    const n = document.createElement('p'); n.className = 'setup-note';
    n.textContent = 'Free mode needs no key. Answers use a free public AI service and a free web search, so please do not type private information. If it is busy, wait 30 seconds.';
    e.appendChild(n);
  } else if (settings.provider === 'browser'){
    const n = document.createElement('p'); n.className = 'setup-note';
    n.textContent = 'Free mode: your first message downloads a small AI model into this browser (one time, about 1 GB). After that it runs on your device. For smarter answers, connect a stronger AI in Settings.';
    e.appendChild(n);
  }
}

function buildRow(m, i){
  const row = document.createElement('div');
  row.className = 'row ' + (m.role === 'user' ? 'user' : 'ai-row');
  if (m.role === 'user'){
    const b = document.createElement('div'); b.className = 'bubble';
    if (m.images && m.images.length){
      const w = document.createElement('div'); w.className = 'imgs';
      m.images.forEach(src => { const im = document.createElement('img'); im.src = src; im.alt = 'attached image'; w.appendChild(im); });
      b.appendChild(w);
    }
    (m.files || []).forEach(f => { const s = document.createElement('span'); s.className = 'fchip'; s.textContent = '📄 ' + f.name; b.appendChild(s); });
    if (m.files && m.files.length) b.appendChild(document.createElement('br'));
    b.appendChild(document.createTextNode(m.content));
    row.appendChild(b);
    const a = document.createElement('div'); a.className = 'acts-row';
    a.innerHTML = '<button>Edit</button>';
    a.firstChild.onclick = () => editMessage(i, row);
    row.style.flexDirection = 'column'; row.style.alignItems = 'flex-end';
    if (!m.local) row.appendChild(a);
  } else {
    const d = document.createElement('div'); d.className = 'ai'; d.innerHTML = md(m.content); enhance(d);
    row.appendChild(d);
    const a = document.createElement('div'); a.className = 'acts-row';
    a.innerHTML = '<button data-a="copy">Copy</button><button data-a="speak">🔊 Read</button><button data-a="regen">Regenerate</button>';
    a.querySelector('[data-a=copy]').onclick = () => { navigator.clipboard.writeText(m.content); toast('Copied'); };
    a.querySelector('[data-a=speak]').onclick = () => speak(m.content);
    a.querySelector('[data-a=regen]').onclick = () => regenerate(i);
    if (m.local) a.querySelector('[data-a=regen]').remove();
    row.appendChild(a);
  }
  return row;
}

function enhance(root){
  root.querySelectorAll('pre').forEach(pre => {
    if (pre.parentElement.classList.contains('code-wrap')) return;
    const code = pre.querySelector('code');
    if (code && window.hljs){ try { hljs.highlightElement(code); } catch(e){} }
    const w = document.createElement('div'); w.className = 'code-wrap';
    pre.parentNode.insertBefore(w, pre); w.appendChild(pre);
    if (code && /language-(html|xml)/.test(code.className) && /<(html|body|div|script|style|h1|canvas|button)/i.test(pre.innerText)){
      const pv = document.createElement('button'); pv.className = 'copy-code pv'; pv.textContent = 'Preview';
      pv.onclick = () => { $('pv-frame').srcdoc = pre.innerText; $('preview').showModal(); };
      w.appendChild(pv);
    }
    if (window.Features) Features.decorateCode(pre, code, w);
    const b = document.createElement('button'); b.className = 'copy-code'; b.textContent = 'Copy';
    b.onclick = () => { navigator.clipboard.writeText(pre.innerText); b.textContent = 'Copied'; setTimeout(() => b.textContent = 'Copy', 1400); };
    w.appendChild(b);
  });
  root.querySelectorAll('a').forEach(a => { a.target = '_blank'; a.rel = 'noopener noreferrer'; });
}

function showError(msg){
  const e = document.createElement('div'); e.className = 'err';
  const t = document.createElement('div'); t.textContent = msg; e.appendChild(t);
  const b = document.createElement('button'); b.textContent = 'Open settings'; b.onclick = () => openSettings(); e.appendChild(b);
  messagesEl.appendChild(e); messagesEl.scrollTop = messagesEl.scrollHeight;
}

function editMessage(i, row){
  if (generating) return;
  const c = cur(); const m = c.messages[i];
  row.innerHTML = '';
  row.style.alignItems = 'stretch';
  const box = document.createElement('div'); box.className = 'edit-box'; box.style.marginLeft = 'auto';
  box.innerHTML = '<textarea></textarea><div class="b"><button class="ghost">Cancel</button><button class="primary">Save & resend</button></div>';
  box.querySelector('textarea').value = m.content;
  box.querySelector('.ghost').onclick = renderMessages;
  box.querySelector('.primary').onclick = () => {
    const t = box.querySelector('textarea').value.trim(); if (!t) return;
    m.content = t; rollback(c, i + 1); c.messages = c.messages.slice(0, i + 1); save(); renderMessages(); runCompletion();
  };
  row.appendChild(box); box.querySelector('textarea').focus();
}

/* ---------- Attachments ---------- */
const TEXT_EXT = /\.(txt|md|csv|json|js|ts|py|html|css|java|c|cpp|go|rs|sql|xml|ya?ml|log)$/i;
function fileToDataURL(f){ return new Promise((res, rej) => { const r = new FileReader(); r.onload = () => res(r.result); r.onerror = rej; r.readAsDataURL(f); }); }
function fileToText(f){ return new Promise((res, rej) => { const r = new FileReader(); r.onload = () => res(r.result); r.onerror = rej; r.readAsText(f); }); }

async function downscale(dataUrl, max = 1568){
  return new Promise(res => {
    const img = new Image();
    img.onload = () => {
      const s = Math.min(1, max / Math.max(img.width, img.height));
      if (s === 1 && dataUrl.length < 4e6) return res(dataUrl);
      const cv = document.createElement('canvas'); cv.width = Math.round(img.width * s); cv.height = Math.round(img.height * s);
      cv.getContext('2d').drawImage(img, 0, 0, cv.width, cv.height);
      res(cv.toDataURL('image/jpeg', 0.88));
    };
    img.onerror = () => res(dataUrl);
    img.src = dataUrl;
  });
}

async function addFiles(files){
  for (const f of files){
    if (f.type.startsWith('image/')){
      pending.push({ kind: 'image', name: f.name, data: await downscale(await fileToDataURL(f)) });
    } else if (f.type.startsWith('text/') || TEXT_EXT.test(f.name)){
      if (f.size > 400000){ toast(f.name + ' is too large (max 400 KB)'); continue; }
      pending.push({ kind: 'text', name: f.name, data: await fileToText(f) });
    } else toast('Unsupported file: ' + f.name);
  }
  renderPending();
}
function renderPending(){
  const box = $('attachments'); box.innerHTML = '';
  pending.forEach((p, i) => {
    const d = document.createElement('div'); d.className = 'att';
    if (p.kind === 'image'){ const im = document.createElement('img'); im.src = p.data; im.alt = p.name; d.appendChild(im); }
    else { const s = document.createElement('span'); s.textContent = '📄 ' + p.name; d.appendChild(s); }
    const x = document.createElement('button'); x.className = 'x'; x.textContent = '×'; x.onclick = () => { pending.splice(i, 1); renderPending(); };
    d.appendChild(x); box.appendChild(d);
  });
}

/* ---------- Provider calls ---------- */
function systemPrompt(c){
  const base = (c.mode === 'builder' && window.Builder)
    ? Builder.systemFor(c, settings.provider === 'browser')
    : getMode(c.mode).prompt;
  const today = 'Today\'s date is ' + new Date().toDateString() + '.';
  return [base, today, settings.custom ? 'User instructions: ' + settings.custom : '', extraContext].filter(Boolean).join('\n\n');
}

/* ---------- Free web search (no key): Wikipedia + DuckDuckGo results via this site's /api/search ---------- */
function needsWeb(c, text){
  if (!settings.wiki || !text) return false;
  if (c.mode === 'builder' || c.mode === 'coder' || c.mode === 'translator') return false;
  const t = text.trim();
  if (t.length < 8 || t.startsWith('/')) return false;
  if (/^(hi|hii|hello|hey|thanks|thank you|ok|okay|good (morning|evening|night)|namaste)\b[\s!.?]*$/i.test(t)) return false;
  return true;
}
async function getJSON(url, signal, ms){
  const ctl = new AbortController(); const t = setTimeout(() => ctl.abort(), ms || 6000);
  const onAbort = () => ctl.abort(); if (signal) signal.addEventListener('abort', onAbort);
  try { const r = await fetch(url, { signal: ctl.signal }); if (!r.ok) return null; return await r.json(); }
  catch(e){ return null; } finally { clearTimeout(t); if (signal) signal.removeEventListener('abort', onAbort); }
}
async function webContext(query, signal){
  const q = encodeURIComponent(query.slice(0, 200));
  const wiki = (async () => {
    const s = await getJSON('https://en.wikipedia.org/w/api.php?action=query&list=search&srsearch=' + q + '&srlimit=2&format=json&origin=*', signal);
    const ids = ((s && s.query && s.query.search) || []).map(r => r.pageid); if (!ids.length) return [];
    const e = await getJSON('https://en.wikipedia.org/w/api.php?action=query&prop=extracts&exintro=1&explaintext=1&pageids=' + ids.join('|') + '&format=json&origin=*', signal);
    return Object.values((e && e.query && e.query.pages) || {}).map(p => ({ title: 'Wikipedia: ' + p.title, url: 'https://en.wikipedia.org/?curid=' + p.pageid, snippet: (p.extract || '').slice(0, 1200) }));
  })();
  const web = (async () => {
    if (!/^https?:$/.test(location.protocol)) return [];
    const j = await getJSON('/api/search?q=' + q, signal, 8000);
    return (j && j.results) || [];
  })();
  const [w, r] = await Promise.all([wiki, web]);
  const items = [...r.slice(0, 5), ...w].filter(x => x.snippet || x.title);
  if (!items.length) return { text: '', sources: [] };
  const text = 'Fresh results from a free web search (use them when relevant, prefer them for recent facts, and mention the source name when you rely on one):\n' +
    items.map((x, i) => '[' + (i + 1) + '] ' + x.title + ' — ' + x.url + '\n' + x.snippet).join('\n\n');
  return { text, sources: items.map(x => ({ title: x.title, url: x.url })) };
}
function sourcesMd(sources){
  const seen = new Set(); const list = sources.filter(s => !seen.has(s.url) && seen.add(s.url)).slice(0, 6);
  return list.length ? '\n\n**Sources checked:**\n' + list.map(s => '- [' + s.title.replace(/[\[\]]/g, '') + '](' + s.url + ')').join('\n') : '';
}

async function streamBrowserModel(c, onDelta, onStatus, signal){
  if (!hasWebGPU()) throw new Error('This browser has no WebGPU. Use recent Chrome or Edge on a laptop/desktop, or pick another connection in Settings.');
  if (!webllm){ onStatus('Loading the in-browser AI engine…'); webllm = await import('https://esm.run/@mlc-ai/web-llm'); }
  if (!engine || engineModel !== settings.model){
    engine = null;
    engine = await webllm.CreateMLCEngine(settings.model, { initProgressCallback: (r) => onStatus(r.text || 'Downloading model…') });
    engineModel = settings.model;
  }
  onStatus('');
  const messages = [{ role: 'system', content: systemPrompt(c) }, ...apiMessages(c, 'openai').map(m => {
    if (Array.isArray(m.content)) return { role: m.role, content: m.content.filter(p => p.type === 'text').map(p => p.text).join('\n') };
    return m;
  })];
  const stream = await engine.chat.completions.create({ messages, stream: true, temperature: settings.temperature, max_tokens: settings.maxTokens });
  for await (const chunk of stream){
    if (signal.aborted){ try { engine.interruptGenerate(); } catch(e){} break; }
    const t = chunk.choices && chunk.choices[0] && chunk.choices[0].delta && chunk.choices[0].delta.content;
    if (t) onDelta(t);
  }
}

function apiMessages(c, provider){
  const base = c.messages.filter(m => !m.local);
  let src = (c.mode === 'builder' && window.Builder) ? Builder.trimHistory(base) : base.slice(-Math.max(2, settings.context || 40));
  while (src.length && src[0].role !== 'user') src = src.slice(1);
  return src.map(m => {
    if (m.role === 'assistant') return { role: 'assistant', content: m.content };
    let text = m.content;
    (m.files || []).forEach(f => { text += '\n\n--- ' + f.name + ' ---\n```\n' + f.text + '\n```'; });
    if (!m.images || !m.images.length) return { role: 'user', content: text };
    if (provider === 'openai'){
      return { role: 'user', content: [
        ...m.images.map(u => ({ type: 'image_url', image_url: { url: u } })),
        { type: 'text', text }
      ] };
    }
    return { role: 'user', content: [
      ...m.images.map(u => { const mt = u.slice(5, u.indexOf(';')); return { type: 'image', source: { type: 'base64', media_type: mt, data: u.split(',')[1] } }; }),
      { type: 'text', text }
    ] };
  });
}

async function streamCompletion(c, onDelta, signal, onStatus){
  const p = settings.provider;
  if (p === 'browser') return streamBrowserModel(c, onDelta, onStatus || (() => {}), signal);
  let url, headers = { 'Content-Type': 'application/json' }, body;

  if (p === 'free'){
    url = FREE_URL;
    body = { model: 'openai', stream: true, temperature: settings.temperature, max_tokens: maxTok(c), private: true,
      messages: [{ role: 'system', content: systemPrompt(c) }, ...apiMessages(c, 'openai')] };
  } else if (p === 'openai'){
    url = settings.baseUrl.replace(/\/+$/, '') + '/chat/completions';
    if (settings.apiKey) headers['Authorization'] = 'Bearer ' + settings.apiKey;
    body = { model: settings.model, stream: true, temperature: settings.temperature, max_tokens: maxTok(c),
      messages: [{ role: 'system', content: systemPrompt(c) }, ...apiMessages(c, 'openai')] };
  } else {
    if (p === 'server') url = '/api/messages';
    else {
      url = 'https://api.anthropic.com/v1/messages';
      headers['x-api-key'] = settings.apiKey;
      headers['anthropic-version'] = '2023-06-01';
      headers['anthropic-dangerous-direct-browser-access'] = 'true';
    }
    body = { model: settings.model, stream: true, temperature: settings.temperature, max_tokens: maxTok(c),
      system: systemPrompt(c), messages: apiMessages(c, 'anthropic') };
  }

  const res = await fetch(url, { method: 'POST', headers, body: JSON.stringify(body), signal });
  if (!res.ok){
    let detail = ''; try { const j = await res.json(); detail = (j.error && (j.error.message || j.error)) || JSON.stringify(j); } catch(e){}
    throw new Error('HTTP ' + res.status + (detail ? ' — ' + detail : ''));
  }

  if (p === 'free' && /application\/json/.test(res.headers.get('content-type') || '')){
    const j = await res.json(); const t = j.choices && j.choices[0] && j.choices[0].message && j.choices[0].message.content;
    if (t) onDelta(t); else throw new Error('The free AI returned an empty answer. Please try again.');
    return;
  }
  if (p === 'free' && !/event-stream/.test(res.headers.get('content-type') || '')){
    const t = await res.text(); if (t.trim()) onDelta(t); else throw new Error('The free AI returned an empty answer. Please try again.');
    return;
  }
  const reader = res.body.getReader(); const dec = new TextDecoder(); let buf = '';
  while (true){
    const { done, value } = await reader.read(); if (done) break;
    buf += dec.decode(value, { stream: true });
    const lines = buf.split('\n'); buf = lines.pop();
    for (const line of lines){
      if (!line.startsWith('data:')) continue;
      const data = line.slice(5).trim(); if (!data || data === '[DONE]') continue;
      try {
        const j = JSON.parse(data);
        if (p === 'openai' || p === 'free'){ const t = j.choices && j.choices[0] && j.choices[0].delta && j.choices[0].delta.content; if (t) onDelta(t); }
        else if (j.type === 'content_block_delta' && j.delta && j.delta.text) onDelta(j.delta.text);
        else if (j.type === 'error') throw new Error(j.error && j.error.message || 'Stream error');
      } catch(e){ if (e.message && !(e instanceof SyntaxError)) throw e; }
    }
  }
}

/* ---------- Send flow ---------- */
function setBusy(b){ generating = b; sendBtn.hidden = b; stopBtn.hidden = !b; }

async function send(){
  const text = inputEl.value.trim();
  if ((!text && !pending.length) || generating) return;
  if (text.startsWith('/') && !pending.length && window.Features && Features.command(text)) return;
  if (settings.provider === 'anthropic' && !settings.apiKey){ toast('Add your API key in Settings first'); openSettings(); return; }
  let c = cur() || newChat();
  const msg = { role: 'user', content: text || '(see attachment)' };
  const imgs = pending.filter(p => p.kind === 'image').map(p => p.data);
  const txts = pending.filter(p => p.kind === 'text').map(p => ({ name: p.name, text: p.data }));
  if (imgs.length) msg.images = imgs;
  if (txts.length) msg.files = txts;
  c.messages.push(msg);
  if (c.title === 'New chat') c.title = (text || pending[0].name).slice(0, 44);
  pending = []; renderPending();
  inputEl.value = ''; autosize();
  c.updated = Date.now(); save(); renderSidebar(); renderMessages();
  runCompletion();
}

async function runCompletion(){
  const c = cur(); if (!c) return;
  setBusy(true); abortCtl = new AbortController();
  const row = document.createElement('div'); row.className = 'row';
  const box = document.createElement('div'); box.className = 'ai'; box.innerHTML = '<span class="thinking" aria-label="Thinking"><i></i><i></i><i></i></span>'; row.appendChild(box);
  messagesEl.appendChild(row); messagesEl.scrollTop = messagesEl.scrollHeight;
  let acc = '', raf = 0, errMsg = '';
  const paint = () => { raf = 0; box.classList.add('cursor'); box.innerHTML = md(acc, true); const near = messagesEl.scrollHeight - messagesEl.scrollTop - messagesEl.clientHeight < 140; if (near) messagesEl.scrollTop = messagesEl.scrollHeight; };
  const status = (s) => { if (!acc){ box.classList.toggle('status', !!s); if (s) box.textContent = s; else box.innerHTML = '<span class="thinking" aria-label="Thinking"><i></i><i></i><i></i></span>'; } };
  try {
    extraContext = ''; webSources = [];
    const lastUser = [...c.messages].reverse().find(m => m.role === 'user');
    if (lastUser && needsWeb(c, lastUser.content)){
      status('Searching the web…');
      const w = await webContext(lastUser.content, abortCtl.signal); extraContext = w.text; webSources = w.sources; status('');
    }
    const onDelta = (t) => { if (!acc) status(''); acc += t; if (!raf) raf = requestAnimationFrame(paint); };
    // Generate one reply. In Builder mode, if the reply stops in the middle of a file, silently ask the AI to finish it.
    const generate = async (cc) => {
      const start = acc.length;
      await streamCompletion(cc, onDelta, abortCtl.signal, status);
      for (let round = 1; c.mode === 'builder' && window.Builder && round <= 8; round++){
        const mine = acc.slice(start); const part = Builder.partialOf(mine); if (!part) break;
        const c2 = Object.assign({}, cc, { messages: [...cc.messages, { role: 'assistant', content: mine, raw: true },
          { role: 'user', content: 'Your last reply was cut off while writing "' + part.path + '". Continue that file from EXACTLY the character where it stopped. Do not repeat anything already written and do not start a new <file> tag for it. Finish the file and close it with </file>.' }] });
        let more = '';
        await streamCompletion(c2, (t) => { more += t; acc += t; if (!raf) raf = requestAnimationFrame(paint); }, abortCtl.signal, () => {});
        acc = acc.slice(0, acc.length - more.length);
        const m = more.replace(/^\s*```[a-z]*\n?/i, '');
        const esc = part.path.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
        if (new RegExp('^\\s*<file\\s+path\\s*=\\s*["\']' + esc + '["\']\\s*>').test(m)){   // restarted the file: replace the partial copy
          const starts = [...acc.matchAll(/<file\s+path\s*=\s*["'][^"']+["']\s*>/gi)]; const last = starts[starts.length - 1];
          acc = acc.slice(0, last ? last.index : acc.length) + m.trimStart();
        } else acc += m;
        if (!more.trim()) break;
      }
    };
    const emptyProject = c.mode === 'builder' && window.Builder && Builder.isEmpty(c);
    if (emptyProject){
      // New project: build it in three SMALL steps (page, styles, script) so no single reply is long enough to be cut off.
      const um = [...c.messages].reverse().find(m => m.role === 'user' && !m.local);
      let ask = um ? um.content : '';
      (um && um.files || []).forEach(f => { ask += '\n\n--- ' + f.name + ' ---\n' + f.text; });
      const one = (content) => Object.assign({}, c, { messages: [{ role: 'user', content }] });
      const getFile = (p) => { const r = Builder.partialOf(acc.slice(acc.lastIndexOf('<file path="' + p + '"'))); const m = acc.match(new RegExp('<file\\s+path\\s*=\\s*["\']' + p.replace('.', '\\.') + '["\']\\s*>([\\s\\S]*?)</file\\s*>')); return m ? m[1] : (r ? r.content : ''); };
      const SKIP = ['landing','home','web','main','single','the','this','one','each','new','first','simple','another','static','whole','full','multi','next','same','entire','separate','one-page','html','website','site'];
      const extra = [...new Set([...ask.matchAll(/\b([a-z]{3,14})\s+page\b/gi)].map(m => m[1].toLowerCase()))].filter(n => !SKIP.includes(n)).slice(0, 3);
      const links = extra.length ? ' Its navigation must link to: ' + extra.map(n => n + '.html').join(', ') + '.' : '';
      const total = 3 + extra.length;
      status('Step 1 of ' + total + ': building the page…');
      await generate(one(ask + '\n\nBuild this as 3 files: index.html, style.css and script.js. RIGHT NOW write ONLY index.html: complete but compact (under 120 lines), linking style.css and script.js, and containing every id and class that the styles and script will need.' + links + ' Start with one short sentence about what you are building, then the single <file path="index.html"> block. Do not write the other files yet.'));
      const html = getFile('index.html');
      if (html){
        toast('Step 2 of ' + total + ': styling…'); acc += '\n';
        await generate(one(ask + '\n\nindex.html is already written:\n<file path="index.html">\n' + html + '\n</file>\n\nNow write ONLY style.css (compact, under 150 lines) that styles exactly the classes and ids used in index.html, with a polished modern design that works on phones. Output only the single <file path="style.css"> block and no other text.'));
        toast('Step 3 of ' + total + ': making it work…'); acc += '\n';
        await generate(one(ask + '\n\nindex.html is already written:\n<file path="index.html">\n' + html + '\n</file>\n\nNow write ONLY script.js (under 200 lines) that makes every button, form and control in index.html actually work, using the ids and classes in it. Output only the single <file path="script.js"> block and no other text.'));
        for (let i = 0; i < extra.length; i++){
          toast('Step ' + (4 + i) + ' of ' + total + ': ' + extra[i] + ' page…'); acc += '\n';
          await generate(one(ask + '\n\nindex.html is already written:\n<file path="index.html">\n' + html + '\n</file>\n\nNow write ONLY ' + extra[i] + '.html (compact, under 120 lines) for the "' + extra[i] + '" page. Use the same header, navigation and footer as index.html, link style.css and script.js, and write real content. Output only the single <file path="' + extra[i] + '.html"> block and no other text.'));
        }
      }
    } else {
      await generate(c);
    }
  } catch(e){
    if (e.name !== 'AbortError') errMsg = friendly(e);
  }
  cancelAnimationFrame(raf);
  row.remove();
  if (acc){
    if (webSources.length && extraContext) acc += sourcesMd(webSources);
    webSources = [];
    const am = { role: 'assistant', content: acc };
    c.messages.push(am); c.updated = Date.now();
    if (c.mode === 'builder' && window.Builder){ const r = Builder.applyReply(c, acc); if (r) am.bbefore = r.before; }
    save();
  }
  renderMessages(); if (errMsg) showError(errMsg); setBusy(false); abortCtl = null;
  if (acc && settings.speak) speak(acc);
}

function friendly(e){
  const m = e.message || String(e);
  if (/Failed to fetch|NetworkError/i.test(m)) return 'Could not reach the AI. Check your internet connection and try again.';
  if (/WebGPU|out of memory|Device was lost/i.test(m)) return 'The in-browser model could not run on this device (' + m + '). Try a smaller model, a recent Chrome/Edge, or switch connection in Settings.';
  if (/HTTP 402|HTTP 429|Retry-After|rate limit/i.test(m) && settings.provider === 'free') return 'The free AI is busy right now (it serves one request at a time per person). Wait about 30 seconds and try again, or pick Groq (also free) in Settings → Quick setup.';
  if (/401|403/.test(m)) return 'The API rejected your key (' + m + '). Check it in Settings.';
  if (/429/.test(m)) return 'Rate limit or quota reached. Wait a bit, or switch provider/model in Settings. (' + m + ')';
  return m;
}

function regenerate(i){
  if (generating) return;
  const c = cur(); rollback(c, i); c.messages = c.messages.slice(0, i); save(); renderMessages(); runCompletion();
}

/* ---------- Voice ---------- */
function toggleMic(){
  const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
  if (!SR){ toast('Voice input is not supported in this browser (try Chrome or Edge)'); return; }
  const btn = $('btn-mic');
  if (recog){ recog.stop(); return; }
  recog = new SR(); recog.lang = navigator.language || 'en-US'; recog.interimResults = true; recog.continuous = true;
  const base = inputEl.value ? inputEl.value + ' ' : '';
  recog.onresult = (ev) => { let t = ''; for (let i = 0; i < ev.results.length; i++) t += ev.results[i][0].transcript; inputEl.value = base + t; autosize(); };
  recog.onend = () => { btn.classList.remove('on'); recog = null; };
  recog.onerror = (ev) => { toast('Mic error: ' + ev.error); };
  recog.start(); btn.classList.add('on');
}
function speak(text){
  if (!('speechSynthesis' in window)){ toast('Speech not supported here'); return; }
  speechSynthesis.cancel();
  const clean = text.replace(/```[\s\S]*?```/g, ' code block. ').replace(/[#*_`>|]/g, '');
  const u = new SpeechSynthesisUtterance(clean); u.lang = navigator.language || 'en-US';
  speechSynthesis.speak(u);
}

/* ---------- Export / import ---------- */
function exportChat(){
  const c = cur(); if (!c || !c.messages.length){ toast('Nothing to export'); return; }
  const out = '# ' + c.title + '\n\n' + c.messages.map(m => '**' + (m.role === 'user' ? 'You' : 'Curiox Ai™') + ':**\n\n' + m.content).join('\n\n---\n\n');
  download(c.title.replace(/[^\w\- ]+/g, '').trim().slice(0, 40) + '.md', out, 'text/markdown');
}
function exportAll(){ download('curiox-chats-' + new Date().toISOString().slice(0, 10) + '.json', JSON.stringify(convos, null, 2), 'application/json'); }
async function importAll(file){
  try {
    const data = JSON.parse(await fileToText(file));
    if (!Array.isArray(data)) throw new Error('bad');
    const have = new Set(convos.map(c => c.id));
    data.filter(c => c && c.id && Array.isArray(c.messages) && !have.has(c.id)).forEach(c => convos.push(c));
    save(); renderSidebar(); toast('Imported');
  } catch(e){ toast('That file is not a valid Curiox Ai™ export'); }
}

/* ---------- Settings ---------- */
function openSettings(preset){
  $('s-provider').value = settings.provider; $('s-key').value = settings.apiKey; $('s-base').value = settings.baseUrl;
  $('s-model').value = settings.model; $('s-temp').value = settings.temperature; $('s-max').value = settings.maxTokens;
  $('s-speak').checked = settings.speak; $('s-wiki').checked = settings.wiki; $('s-custom').value = settings.custom; $('s-context').value = settings.context;
  $('s-theme').value = settings.theme || 'auto';
  syncSettingsUI(); applyPreset(preset); $('settings').showModal();
}
function applyPreset(k){
  const help = $('preset-help'); help.textContent = '';
  const p = PRESETS[k]; if (!p) return;
  $('s-provider').value = p.provider; $('s-model').value = p.model; if (p.base) $('s-base').value = p.base;
  syncSettingsUI(); help.textContent = p.help;
  if (p.link){ const a = document.createElement('a'); a.href = p.link; a.target = '_blank'; a.rel = 'noopener noreferrer'; a.textContent = ' Get a key'; a.style.color = 'var(--accent)'; help.appendChild(a); }
}
document.querySelectorAll('[data-preset]').forEach(b => b.onclick = () => applyPreset(b.dataset.preset));
function syncSettingsUI(){
  const p = $('s-provider').value;
  $('row-key').style.display = (p === 'server' || p === 'browser' || p === 'free') ? 'none' : '';
  $('row-base').style.display = p === 'openai' ? '' : 'none';
  $('row-browser-note').style.display = p === 'browser' ? '' : 'none';
  $('s-temp-val').textContent = $('s-temp').value;
}
$('s-provider').onchange = () => {
  syncSettingsUI();
  $('s-model').value = MODEL_DEFAULTS[$('s-provider').value] || '';
};
$('pv-close').onclick = () => { $('preview').close(); $('pv-frame').srcdoc = ''; };
$('s-temp').oninput = syncSettingsUI;
$('settings-form').addEventListener('submit', (e) => {
  const v = e.submitter && e.submitter.value;
  if (v !== 'save') return;
  if ($('s-provider').value !== settings.provider) settings.picked = true;
  settings.provider = $('s-provider').value; settings.apiKey = $('s-key').value.trim(); settings.baseUrl = $('s-base').value.trim() || DEFAULTS.baseUrl;
  settings.model = $('s-model').value.trim() || MODEL_DEFAULTS[settings.provider]; settings.temperature = parseFloat($('s-temp').value);
  settings.maxTokens = Math.max(64, parseInt($('s-max').value, 10) || DEFAULTS.maxTokens);
  settings.theme = $('s-theme').value; applyTheme();
  settings.speak = $('s-speak').checked; settings.wiki = $('s-wiki').checked; settings.custom = $('s-custom').value.trim();
  settings.context = Math.min(200, Math.max(2, parseInt($('s-context').value, 10) || DEFAULTS.context));
  saveSettings(); renderMessages(); toast('Settings saved');
});

/* ---------- Theme ---------- */
function resolvedTheme(){ return settings.theme === 'auto' || !settings.theme ? (matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light') : settings.theme; }
function applyTheme(){ const t = resolvedTheme(); document.body.dataset.theme = t; document.querySelector('meta[name=theme-color]').content = t === 'dark' ? '#262624' : '#F5F4EE'; }
try { matchMedia('(prefers-color-scheme: dark)').addEventListener('change', () => { if (settings.theme === 'auto') applyTheme(); }); } catch(e){}

/* ---------- Composer sizing ---------- */
function autosize(){ inputEl.style.height = 'auto'; inputEl.style.height = Math.min(inputEl.scrollHeight, 200) + 'px'; }

/* ---------- Wire up ---------- */
const modeSel = $('mode-select');
function getMode(key){
  if (MODES[key]) return MODES[key];
  const a = (settings.assistants || []).find(x => 'a:' + x.id === key);
  return a ? { name: '⭐ ' + a.name, prompt: a.prompt } : MODES.general;
}
function setModeSelect(c){
  const want = c ? c.mode : 'general';
  modeSel.value = [...modeSel.options].some(o => o.value === want) ? want : 'general';
}
function buildModeSelect(){
  modeSel.innerHTML = '';
  Object.entries(MODES).forEach(([k, v]) => { const o = document.createElement('option'); o.value = k; o.textContent = v.name; modeSel.appendChild(o); });
  const as = settings.assistants || [];
  if (as.length){
    const g = document.createElement('optgroup'); g.label = 'My assistants';
    as.forEach(a => { const o = document.createElement('option'); o.value = 'a:' + a.id; o.textContent = '⭐ ' + a.name; g.appendChild(o); });
    modeSel.appendChild(g);
  }
  const m = document.createElement('option'); m.value = '__manage'; m.textContent = '⚙ Create / manage assistants…'; modeSel.appendChild(m);
  setModeSelect(cur());
}
function setMode(key){
  const c = cur();
  if (c){ c.mode = key; save(); renderMessages(); } else newChat(key);
  setModeSelect(cur());
  if (window.Builder) Builder.sync();
  toast('Mode: ' + getMode(key).name);
}
modeSel.onchange = () => {
  if (modeSel.value === '__manage'){ setModeSelect(cur()); if (window.Features) Features.openAssistants(); return; }
  setMode(modeSel.value);
};
buildModeSelect();

// Adds a message pair that stays on screen but is never sent to the AI (commands, generated images, help).
function addLocal(userText, assistantMd){
  const c = cur() || newChat();
  if (userText) c.messages.push({ role: 'user', content: userText, local: true });
  c.messages.push({ role: 'assistant', content: assistantMd, local: true });
  if (c.title === 'New chat' && userText) c.title = userText.slice(0, 44);
  c.updated = Date.now(); save(); renderSidebar(); renderMessages();
}
function clearChat(){ const c = cur(); if (!c) return; c.messages = []; c.title = 'New chat'; save(); renderSidebar(); renderMessages(); }

$('btn-new').onclick = () => { if (!generating) newChat(); if (innerWidth <= 760) $('sidebar').classList.add('collapsed'); };
$('btn-menu').onclick = () => $('sidebar').classList.toggle('collapsed');
$('scrim').onclick = () => $('sidebar').classList.add('collapsed');
$('btn-close-side').onclick = () => $('sidebar').classList.add('collapsed');
$('btn-settings').onclick = openSettings;
$('btn-theme').onclick = () => { settings.theme = resolvedTheme() === 'dark' ? 'light' : 'dark'; saveSettings(); applyTheme(); };
$('btn-export-chat').onclick = exportChat;
$('btn-export-all').onclick = exportAll;
$('btn-import').onclick = () => $('import-file').click();
$('import-file').onchange = (e) => { if (e.target.files[0]) importAll(e.target.files[0]); e.target.value = ''; };
$('btn-clear').onclick = () => { if (confirm('Delete ALL chats on this device? This cannot be undone.')){ convos = []; activeId = null; save(); renderSidebar(); renderMessages(); } };
$('search').oninput = renderSidebar;
$('btn-attach').onclick = () => $('file-input').click();
$('file-input').onchange = (e) => { addFiles([...e.target.files]); e.target.value = ''; };
$('btn-mic').onclick = toggleMic;
sendBtn.onclick = send;
stopBtn.onclick = () => abortCtl && abortCtl.abort();
inputEl.addEventListener('input', autosize);
inputEl.addEventListener('keydown', (e) => { if (e.key === 'Enter' && !e.shiftKey && !e.isComposing){ e.preventDefault(); send(); } });
inputEl.addEventListener('paste', (e) => { const f = [...(e.clipboardData ? e.clipboardData.files : [])]; if (f.length){ e.preventDefault(); addFiles(f); } });

const cbox = $('composer-box');
['dragenter', 'dragover'].forEach(ev => document.addEventListener(ev, (e) => { e.preventDefault(); cbox.classList.add('drag'); }));
['dragleave', 'drop'].forEach(ev => document.addEventListener(ev, (e) => { e.preventDefault(); if (ev === 'drop' || e.target === document.documentElement) cbox.classList.remove('drag'); }));
document.addEventListener('drop', (e) => { if (e.dataTransfer && e.dataTransfer.files.length) addFiles([...e.dataTransfer.files]); });

document.addEventListener('keydown', (e) => {
  if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k'){ e.preventDefault(); if (!generating) newChat(); }
  if (e.key === 'Escape'){ if (generating && abortCtl) abortCtl.abort(); else if (innerWidth <= 760) $('sidebar').classList.add('collapsed'); }
});

if ('serviceWorker' in navigator && location.protocol.startsWith('http')){
  navigator.serviceWorker.register('sw.js').catch(() => {});
}

/* Mic: hide when the browser cannot do speech input */
if (!(window.SpeechRecognition || window.webkitSpeechRecognition)) $('btn-mic').hidden = true;

/* Jump-to-latest button */
const toBottom = $('to-bottom');
function updateToBottom(){ toBottom.classList.toggle('show', messagesEl.scrollHeight - messagesEl.scrollTop - messagesEl.clientHeight > 220); }
messagesEl.addEventListener('scroll', updateToBottom, { passive: true });
toBottom.onclick = () => { messagesEl.scrollTo({ top: messagesEl.scrollHeight, behavior: 'smooth' }); };

window.CuriouxApp = {
  addFiles, cur, save, toast, sendText, newChat, renderMessages, renderSidebar, md, exportChat, openSettings, setMode, addLocal, clearChat, buildModeSelect, autosize,
  saveSettings, input: () => inputEl, settings: () => settings, isGenerating: () => generating
};
applyTheme();
if (innerWidth <= 760) $('sidebar').classList.add('collapsed');
if (window.Builder) Builder.init();
if (window.Features) Features.init();
renderSidebar(); renderMessages();
/* Online mode: when this site runs on a host with the AI server (e.g. Vercel), use it automatically. */
async function probeServer(){
  if (!/^https?:$/.test(location.protocol)) return;
  try {
    const r = await fetch('/api/messages', { cache: 'no-store' }); if (!r.ok) return;
    const j = await r.json(); if (!j || !j.configured) return;
    serverOnline = true;
    const pb = document.querySelector('[data-preset=online]'); if (pb) pb.hidden = false;
    if (!settings.picked && settings.provider !== 'server'){ settings.provider = 'server'; settings.model = j.model || MODEL_DEFAULTS.server; saveSettings(); }
    const c = cur(); if (!c || !c.messages.length) renderMessages();
  } catch(e){}
}
probeServer();
window.addEventListener('online', () => toast('Back online'));
window.addEventListener('offline', () => toast('You are offline. Connect to the internet to chat.'));
requestAnimationFrame(() => requestAnimationFrame(() => document.body.classList.remove('noanim')));
