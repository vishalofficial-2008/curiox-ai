# Curiox Ai™

A complete AI assistant in plain HTML, CSS and JavaScript, with a built-in website and app builder. No build step.

## No key needed: free AI + free web search

Out of the box Curiox Ai™ uses **"Free online AI — no key"**: a free public AI service (Pollinations) answers, and before
answering the app runs a free web search (Wikipedia, plus DuckDuckGo results when the site runs with its `/api` server,
for example on Vercel or `node server.js`). The answer ends with **Sources checked** links.

Be aware: this free service is "best effort": it can be slow or busy (it serves one request at a time per person; wait 30
seconds), it may change or stop, and your messages go to that third party, so do not type private information. The
DuckDuckGo part can be blocked by DuckDuckGo from cloud servers; then you still get Wikipedia. For faster, smarter
answers add a free Groq key (Settings → Quick setup). You can turn web search off in Settings.

## What's new in this version

- Claude-style look: warm light theme, dark theme, or "match my device" (Settings → Appearance)
- Works on phone and laptop: slide-in menu with a tap-to-close backdrop, large tap targets, no zoom on typing
- Welcome screen with starter ideas, a friendly setup card if your device cannot run the free on-device AI
- One-tap **Quick setup** buttons in Settings (on-device, Groq, OpenRouter, Ollama, Claude)
- Chats grouped by Today / Yesterday / Previous 7 days; thinking dots while waiting; jump-to-latest button

## Put it online (Vercel) — always connected, no offline model

1. Upload this whole folder to a GitHub repo (keep the `api` folder) and import it in Vercel (Framework: Other, no build command).
2. In Vercel open **Settings → Environment Variables** and add ONE key:
   - `GROQ_API_KEY` — free key from console.groq.com (model `llama-3.3-70b-versatile`), or
   - `ANTHROPIC_API_KEY` — Claude, or `OPENROUTER_API_KEY` — OpenRouter.
   Optional: `AI_MODEL` to pick a different model.
3. Click **Redeploy**. (No key at all? Skip step 2: visitors use the Free online AI with free web search.) Visitors are connected to your server automatically. No key is needed in their browser and
   nothing downloads to their device. Your key stays on the server.

Notes: the server allows about 30 messages per minute per visitor, and a public site spends YOUR provider quota, so
check your provider's limits. The server model cannot see images (Claude can). Open `/api/messages` on your site:
it should show `"configured": true`.

## Run it

**Easiest:** double-click `index.html`, open ⚙ Settings, add your API key, and chat.

**Better (installable app, offline shell, key stays hidden):**

```bash
ANTHROPIC_API_KEY=sk-ant-... node server.js     # Node 18+, no npm install needed
# open http://localhost:3000
```

In Settings choose **Anthropic — via local server**. In Chrome/Edge you can then use *Install app* in the address bar.

## 100% free — no key, no server, no bill

The default connection is **"100% free — runs in your browser"**. It uses WebLLM to download a small open model
(about 1 GB, one time) and run it on your own device with WebGPU. After the first download it also works offline.

- Needs a recent Chrome or Edge on a laptop/desktop with a few GB of free memory (phones are hit and miss).
- Small models are weaker than Claude. Expect simpler answers, and double-check facts. Turn on
  **Look up Wikipedia** in Settings to improve factual answers.
- Image attachments are ignored in this mode (text only).
- To try a bigger or smaller model, change the Model name in Settings. Names come from the WebLLM model list
  (e.g. `Qwen2.5-1.5B-Instruct-q4f16_1-MLC`) and can change over time.

## Other free (and paid) connections

Anthropic's own API is billed and needs a key. Free alternatives that are stronger than an in-browser model:

| Provider | Settings → Connection | Base URL | Model example |
|---|---|---|---|
| Groq (free tier) | OpenAI-compatible | `https://api.groq.com/openai/v1` | `llama-3.3-70b-versatile` |
| OpenRouter (free models) | OpenAI-compatible | `https://openrouter.ai/api/v1` | any model ending in `:free` |
| Ollama (fully local, free) | OpenAI-compatible | `http://localhost:11434/v1` | `llama3.2` (no key) |

Free-tier limits and model names change; check each provider's site.

## Builder — make websites and apps by describing them (vibe coding)

Pick **🛠 App & website builder** in the mode menu at the top. The screen splits in two: chat on the left, your
live project on the right.

1. Describe what you want: *"a portfolio website for a photographer with a gallery and contact form"*.
2. Curiox Ai™ writes the files (`index.html`, `style.css`, `script.js`, more pages…) and the **Preview** updates by itself.
3. Keep chatting to change it: *"make the header sticky"*, *"add a dark mode button"*, *"add a pricing page"*.
4. Download it: **⭳ ZIP** (all files), **HTML** (one self-contained file), or **↗** (open in a new tab).
   Upload the ZIP's contents to any free static host (Netlify, GitHub Pages, Cloudflare Pages) to publish it.

What the Builder gives you:

- **Live preview** that runs the real page, with its own saved storage so to-do lists and counters keep their data
- **Multi-file projects and multi-page sites** (links between your pages work inside the preview)
- **Code tab**: edit any file by hand, add, rename, delete, or upload your own files and ask Curiox Ai™ to improve them
- **Console tab**: shows errors and `console.log` from your app, plus a **Fix with AI** button that sends the errors back
- **Undo / redo** for every change (AI or manual); regenerating a reply also rolls the project back first
- **Desktop / tablet / phone** preview widths, and a Chat ⇄ Preview switch on small screens
- Projects are saved with the chat in your browser

### Ready-made templates and one-click upgrades

You do not have to start from a blank page. The **Templates…** menu (or the cards on the empty Builder screen) loads a
working, good-looking starting point instantly, even before the AI answers: **Portfolio website**, **Business landing
page** (menu, basket, FAQ, newsletter), **To-do app**, **Calculator** and **Snake game**. Then ask the AI to change it
("rename it to Sharma Sweets and use a green theme"). This is the best way to get good results from a small model,
because it edits a finished project instead of writing everything from scratch.

Under the preview, one-click buttons ask the AI to **Polish the design**, **Make it responsive**, **Add dark mode**,
**Add animations**, **Find bugs** or **Improve accessibility**.

Limits (be aware):

- Front-end only: HTML, CSS and JavaScript. No servers, databases, logins, or phone-app builds.
- Quality depends on the model. **For real websites use a strong model** (Anthropic, or Groq/OpenRouter free tiers).
  The small in-browser model only manages simple pages and its short memory (about 4,000 tokens) cuts off larger ones.
- Preview-only sandbox: the page cannot reach your Curiox data. `localStorage` inside the preview is a saved stand-in;
  the downloaded site uses the browser's real one.
- If a reply is cut off by the length limit you will see a notice; say "finish the file" or raise **Max tokens** in Settings.

## Chat features

- **Slash commands**: type `/` to see them. `/build`, `/code`, `/write`, `/translate`, `/summarize`, `/teach`, `/data`
  switch mode (add text after them, e.g. `/build a quiz app`), plus `/image`, `/new`, `/clear`, `/export`,
  `/assistants`, `/settings`, `/help`
- **My assistants**: create your own assistants with their own instructions from the mode menu (⚙ Create / manage
  assistants). They show up with a ⭐ and are saved in your browser
- **Run JavaScript** from a code block with the ▶ Run button. It runs in an isolated sandbox with no access to the page,
  your chats or your key, prints `console.log` output and the last value, and is stopped after 5 seconds. It is for plain
  JavaScript (calculations, algorithms), not for web pages — use the Builder for those
- **Pin chats** to the top of the list (📌)
- **Context length** setting: send only the last N messages, which is faster and helps small models
- **Save a chat** as a web page, Markdown, or print / save as PDF (⭳ button)
- **`/image`** makes a picture from a description using the free Pollinations service. Your description is sent to
  that service, and the service can be slow or unavailable. Nothing else is sent

## Features

- Streaming replies with a Stop button (Esc also stops)
- Multiple chats, search, rename, delete, auto-titles
- 8 built-in modes (plus your own assistants): General, **App & website builder**, Coder, Writer, Translator, Summarizer, Tutor, Data analyst
- Your own custom instructions applied to every chat
- Attach images (vision) and text/code files; paste or drag-and-drop
- Voice input (microphone) and read-aloud (text-to-speech)
- Markdown, tables, syntax-highlighted code with copy buttons
- Edit a message and resend, regenerate a reply
- Export a chat to Markdown; export/import all chats as JSON
- Runs fully free in the browser (WebLLM), with optional Wikipedia lookup for facts
- **Preview** button on HTML code the AI writes (runs in a sandboxed window)
- Light and dark themes, mobile-friendly, installable (PWA)
- Shortcuts: `Ctrl/Cmd+K` new chat, `Enter` send, `Shift+Enter` new line

## Files

| File | Purpose |
|---|---|
| `index.html` | Page structure and settings dialog |
| `styles.css` | Look and layout |
| `app.js` | All app logic and API calls |
| `builder-core.js` | Builder engine: file parsing, preview builder, ZIP maker, undo history (no DOM) |
| `builder.js`, `builder.css` | Builder panel: preview, code editor, console, toolbar |
| `builder-templates.js` | The five ready-made templates |
| `features.js`, `features.css` | Slash commands, run code, my assistants, export and print |
| `server.js` | Optional proxy that keeps your key server-side |
| `manifest.json`, `sw.js`, `icon.svg` | Installable app + offline shell |

## Privacy and security

Chats and settings live in your browser's local storage. If you paste an API key in Settings, anyone with access to
that browser profile can read it — use the local server mode on shared machines. Never publish a deployed copy that
contains your key. A public site should use a server that holds the key and limits usage.

## Not included (needs a real backend)

User accounts, cross-device sync, and web search. Chats stay on the device they were made on; use Export to move them.

## Third-party libraries (bundled, unchanged)

marked 12.0.2 (MIT), DOMPurify 3.1.5 (Apache-2.0 / MPL-2.0), highlight.js 11.9.0 (BSD-3-Clause). Files: `marked.min.js`, `purify.min.js`, `highlight.min.js`, `hljs-theme.css`.
