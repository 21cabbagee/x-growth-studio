# X Growth Studio — `@21ccabbage`

> **Live App (\$0 Hosted on GitHub Pages):** **[https://21cabbagee.github.io/x-growth-studio/](https://21cabbagee.github.io/x-growth-studio/)**
> Works straight in your browser using `localStorage` — click **API Setup** in the top bar and paste your free [Google AI Studio Gemini key](https://aistudio.google.com/apikey) to unlock live AI right on GitHub Pages (key stays strictly in your own browser and is sent only to Google).

An end-to-end **\$0-ready** X/Twitter growth system combining:
1. **Viral Remix Feed** — Side-by-side competitor viral posts (hook formula, structure, comment gaps) vs your `@21ccabbage` remixed posts with light/dark 1200×675 PNG cards.
2. **Daily TechTwitter IO Radar** — Pulls today's real front-page stories from [techtwitter.io](https://techtwitter.io/) (Front Page, Timeline, Launches, Opinion, Incident Report) at \$0 — live server-side locally, auto-refreshed daily via GitHub Actions on GitHub Pages! One click sends any story straight into Hybrid Studio.
3. **Hybrid Method Post Studio** — Paste any raw thought, voice note, Reddit thread, or YouTube transcript → generate **10 curiosity-loop hooks** → iterate in plain English → expand into `<= 280` char tweets/threads + dark-mode-popping PNG card.
4. **Context Vault (`./context/`)** — Editable Markdown & JSON context pack (`brand-dna.md`, `viral-examples.md`, `writing-principles.md`, `copy-principles.json`, `lead-magnet-principles.md`) synced live with the UI.
5. **Queue & Growth Engine** — Draft queue, lead-magnet Auto-DM checklist, own-post performance analyzer, comment-gap finder, reply-target tracker, and daily cadence milestones.

---

## Auto-Posting Options (Hands-Free at \$0 or Lowest Cost)

| Option | Cost | Fully Auto-Posts? | Notes & 2026 Reality |
| :--- | :--- | :--- | :--- |
| **[Buffer Free Plan](https://buffer.com)** | **\$0/mo** | **Yes** | Up to **3 channels**, **10 queued scheduled posts** per channel at a time (including threads). Once a post fires, a slot opens up! |
| **X Native Web Scheduler** | **\$0/mo** | **Yes** | Built into `x.com` composer — unlimited scheduled posts, zero third-party limits. |
| **GitHub Actions + X API (`scripts/post-to-x.mjs`)** | **~\$0.45–\$1.35/mo** | **Yes** | X discontinued its legacy Free API tier & \$200/mo Basic plan in favor of **pay-per-use credits**: **\$0.015/plain post** (1/day ≈ \$0.45/mo, 3/day ≈ \$1.35/mo), **\$0.20/post WITH a link** (always put links in replies!), **\$0.010/reply**. Workflow included at `.github/workflows/auto-post-x.yml`. |
| **Typefully** | \$0 (10/mo) / \$99/yr | Yes | Creator plan (~ \$8.25/mo billed yearly) adds Auto-DM & deeper X analytics. |
| **Postiz (Self-Hosted)** | Free OSS (server + API) | Yes | Cloud starts at ~\$29/mo; self-hosted still needs a server + X API credits. |

> **Avoid** unofficial cookie/Selenium/Playwright auto-posting bots — they violate X Terms of Service and risk shadowbanning or suspending your account.

---

## Run Locally (Full Mode + Optional Apify Scraping)

```bash
git clone https://github.com/21cabbagee/x-growth-studio.git
cd x-growth-studio
npm install
cp .env.example .env
npm run dev
```

- Web UI: `http://localhost:5173`
- Local API: `http://localhost:3001`

### Environment Variables (`.env`)
- **`GEMINI_API_KEY`** ([aistudio.google.com/apikey](https://aistudio.google.com/apikey)) — **\$0 free tier** (`gemini-3.5-flash-lite`) powers hooks, remixing, threads, vision analysis, and own-post audits.
- **`APIFY_API_KEY`** ([apify.com](https://apify.com)) — Optional (\$5/mo free credit) to auto-scrape live competitor stats & top tweets.
- **`ANTHROPIC_API_KEY`** ([console.anthropic.com](https://console.anthropic.com)) — Optional paid Claude override.

## Optional: Direct Auto-Post via GitHub Actions
1. Create an app in the [X Developer Portal](https://developer.x.com) with prepaid pay-per-use credits (Read & Write permissions).
2. Add 4 repository secrets in **Settings → Secrets and variables → Actions**:
   - `X_CONSUMER_KEY`
   - `X_CONSUMER_SECRET`
   - `X_ACCESS_TOKEN`
   - `X_ACCESS_SECRET`
3. Trigger **Actions → Optional Auto-Post to X** manually (or uncomment the `schedule:` cron block in `.github/workflows/auto-post-x.yml`). Keep posts link-free to pay **\$0.015** instead of **\$0.20** per post!

## Folder Structure

- `context/` — Editable Brand DNA & copywriting context files.
- `server/` — Express API, JSON store (`data/studio-db.json`, gitignored), Gemini/Apify/Anthropic integrations.
- `src/` — React + TypeScript dashboard with automatic **GitHub Pages browser-mode fallback** (`src/staticEngine.ts`).
- `scripts/` — `smoke-test.mjs` (API verification) and `post-to-x.mjs` (zero-dependency OAuth 1.0a X API v2 poster).
- `.github/workflows/` — `deploy.yml` (GitHub Pages auto-deploy) and `auto-post-x.yml` (optional X API poster).
