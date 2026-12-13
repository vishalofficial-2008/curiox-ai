# Deploy Curiox Ai™ on Vercel (step by step)

This folder is already Vercel-ready. No build step, no install, no environment variables are required.

## 1. What your GitHub repo must look like

`index.html` and the `api` folder must be at the TOP of the repo (not inside another folder):

```
your-repo/
├─ index.html
├─ app.js  builder.js  builder-core.js  builder-templates.js  features.js  hub.js
├─ styles.css  builder.css  features.css  hub.css  hljs-theme.css
├─ marked.min.js  purify.min.js  highlight.min.js   (bundled libraries, no CDN needed)
├─ logo.webp  icon-192.png  icon-512.png  manifest.json  sw.js
├─ vercel.json  package.json  server.js  README.md  DEPLOY.md
└─ api/
   ├─ messages.js
   └─ search.js
```

## 2. Upload to GitHub (web)

1. Unzip `curiox-ai-deploy.zip`, then OPEN the `curiox-ai` folder.
2. Select EVERYTHING inside it (including the `api` folder) and drag it into your new GitHub repo page
   ("uploading an existing file"), then press **Commit changes**.
3. Check on GitHub that `index.html` and the `api` folder are visible at the repo's first page.
   If you only see one folder (for example `curiox-ai`), you uploaded one level too high. See "Fix A" below.

## 3. Import in Vercel

Add New → Project → pick the repo → Framework Preset **Other** → leave Build Command, Output Directory and
Install Command EMPTY → **Deploy**.

## 4. Check it works

- Open your site: the Curiox Ai™ welcome screen appears.
- Open `https://YOUR-SITE.vercel.app/api/messages` → shows `{"ok":true,"configured":false,...}`.
  That is correct when you use no key: the app then uses the Free online AI.
- Send a message in the chat.

Optional: for faster, smarter answers add ONE variable in Vercel → Settings → Environment Variables:
`GROQ_API_KEY` (free at console.groq.com), then Deployments → Redeploy.

## If you still see `404: NOT_FOUND`

This project's files are fine; NOT_FOUND means Vercel did not find `index.html` where it looked. Check, in order:

1. **GitHub first page**: do you see `index.html` and `api` directly? If you see only a folder (like `curiox-ai`), open
   Vercel → your project → Settings → General → **Root Directory** → type that folder name → Save → Deployments → Redeploy.
2. **Vercel → Settings → General → Root Directory** must be empty (or the exact folder that holds `index.html`).
3. **Deployments tab** → open the latest deployment → "Source" / "Build Logs": the file list must include `index.html`.
4. Open the address shown on that deployment (not an old or deleted deployment link or a mistyped domain).
5. Still stuck? Delete the Vercel project (Settings → Delete) and import the repo again as a new project.

`vercel.json` already forces: no framework, no build command, output folder = repo root.

## Common errors and fixes

| What you see | Cause | Fix |
|---|---|---|
| `404: NOT_FOUND` on the site | `index.html` is not at the repo top (it is inside a folder) | **Fix A**: Vercel → Project → Settings → General → **Root Directory** → type the folder name (e.g. `curiox-ai`) → Save → Redeploy. Or move the files to the repo top. |
| Page loads but chat says "Could not reach the AI" | Free AI service busy or your network blocks it | Wait 30 s and retry, or set up Groq (Settings → Quick setup). |
| `/api/messages` shows 404 | The `api` folder was not uploaded | Upload the `api` folder with both files (`messages.js`, `search.js`), then redeploy. |
| `{"error":{"message":"The AI server is not set up yet..."}}` when chatting | Normal only if you chose "Online" mode with no key | Add `GROQ_API_KEY`, or in the app Settings choose "Free online AI — no key". |
| Old version still shows after redeploy | Browser cached the old app | Hard refresh (Ctrl+Shift+R) or clear site data once. |
| Build fails with a message about `vercel.json` | An edited or broken `vercel.json` | Use the `vercel.json` from this folder unchanged. |

## No GitHub? Deploy straight from your computer

```
npm i -g vercel
cd curiox-ai
vercel --prod
```
