# X Growth Studio — `@21ccabbage`

An end-to-end **\$0-ready** X/Twitter growth system combining:
1. **Automated Competitor Viral Remixing Dashboard** (track competitors → analyze hook/structure/comment gaps → remix side-by-side into your own niche & visual cards).
2. **Hybrid Method Post Studio** (raw idea / voice note / Reddit post / YouTube transcript → 10 curiosity-loop hooks → iterate in plain English → tight `<= 280` char tweets & threads → high-contrast light/dark PNG card exporter → Typefully-ready Auto-DM lead magnet queue).
3. **Claude Project Context Vault (`./context/`)** — real Markdown & JSON files synced directly with the UI so you can work seamlessly in the web dashboard **or** in VS Code with Claude Code.

## Quick Start (\$0 Setup)

```bash
npm install
cp .env.example .env
npm run dev
```

- Web UI: `http://localhost:5173`
- Local API: `http://localhost:3001`

### Live AI for \$0 (Recommended)
1. Get a free key from [Google AI Studio](https://aistudio.google.com/apikey) (`AIza...`).
2. Add **only** `GEMINI_API_KEY=...` in `.env` (uses `gemini-3.5-flash-lite` free tier for hooks, remixing, threads, vision analysis, and own-post audits!).
3. Optional upgrades:
   - `APIFY_API_KEY` ([apify.com](https://apify.com)) — \$5/mo free credit to auto-scrape competitor stats & top tweets.
   - `ANTHROPIC_API_KEY` ([console.anthropic.com](https://console.anthropic.com)) — optional paid override for Claude copywriting.

Restart `npm run dev` and click **API Setup → Test Live Connections** in the top bar to verify.

## Folder Structure

- `context/` — Editable context pack (`brand-dna.md`, `viral-examples.md`, `writing-principles.md`, `copy-principles.json`, `lead-magnet-principles.md`) synced live with the **Context Vault** tab.
- `server/` — Express API, JSON store (`data/studio-db.json`, gitignored), Gemini/Apify/Anthropic clients, and deterministic offline fallback engine.
- `src/` — React + TypeScript dashboard (Viral Feed, Hybrid Studio, Creators DB, Pipeline & Configs, Context Vault, Queue & Growth, PNG Canvas Card Exporter, Studio Command Chat).
- `scripts/smoke-test.mjs` — Automated API smoke test (`npm run smoke`).
