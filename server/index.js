import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import fs from 'node:fs';
import path from 'node:path';
import {
  ROOT_DIR,
  loadDb,
  saveDb,
  listContextFiles,
  writeContextFile,
  getAllContextBundle,
  getEnvStatus,
} from './store.js';
import { scrapeCreatorProfile, scrapeCreatorTweets, testApifyConnection } from './services/apify.js';
import {
  analyzeVisualWithGemini,
  remixPostWithGemini,
  generateHooksWithGemini,
  expandPostWithGemini,
  analyzeOwnPerformanceWithGemini,
  generateRepliesWithGemini,
  testGeminiConnection,
} from './services/gemini.js';
import {
  remixPostWithClaude,
  generateHooksWithClaude,
  expandPostWithClaude,
  analyzeOwnPerformanceWithClaude,
  testAnthropicConnection,
} from './services/anthropic.js';
import {
  generateHooksLocal,
  expandPostLocal,
  remixPostLocal,
  generateRepliesLocal,
  analyzeOwnPerformanceLocal,
} from './services/localEngine.js';
import { fetchTechTwitterEdition } from './services/techtwitter.js';

const app = express();
const PORT = Number(process.env.PORT || 3001);

app.use(cors());
app.use(express.json({ limit: '4mb' }));

function uid(prefix) {
  return `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`;
}

// 1. Bootstrap everything in one round-trip
app.get('/api/bootstrap', (_req, res) => {
  const db = loadDb();
  res.json({
    ...db,
    contextFiles: listContextFiles(),
    envStatus: getEnvStatus(),
  });
});

app.get('/api/health', (_req, res) => {
  res.json({ ok: true, envStatus: getEnvStatus() });
});

// 2. Settings / connection checks
app.post('/api/settings/test', async (_req, res) => {
  const [apify, gemini, anthropic] = await Promise.all([
    testApifyConnection().catch((e) => ({ ok: false, message: e.message })),
    testGeminiConnection().catch((e) => ({ ok: false, message: e.message })),
    testAnthropicConnection().catch((e) => ({ ok: false, message: e.message })),
  ]);
  res.json({ apify, gemini, anthropic, envStatus: getEnvStatus() });
});

// 3. Creators CRUD + Apify scrape
app.post('/api/creators', async (req, res) => {
  const db = loadDb();
  const rawUser = String(req.body?.username || '').replace(/^@/, '').trim();
  if (!rawUser || !/^[A-Za-z0-9_]{1,30}$/.test(rawUser)) {
    return res.status(400).json({ error: 'Enter a valid X username (letters, numbers, underscores).' });
  }
  const existing = db.creators.find((c) => c.username.toLowerCase() === rawUser.toLowerCase());
  if (existing) {
    return res.status(409).json({ error: `@${rawUser} is already in your creators list.` });
  }

  const category = String(req.body?.category || 'AI Agents & DevTools').trim();
  const notes = String(req.body?.notes || '').trim();
  let scraped = null;
  let warning = null;

  if (process.env.APIFY_API_KEY?.trim()) {
    try {
      scraped = await scrapeCreatorProfile(rawUser);
    } catch (err) {
      warning = `Added locally; Apify scrape failed: ${err.message}`;
    }
  } else {
    warning = 'Added in sample mode. Set APIFY_API_KEY in .env to scrape live followers & posts.';
  }

  const creator = {
    id: uid('cr'),
    username: scraped?.username || rawUser,
    displayName: scraped?.displayName || rawUser,
    category,
    followers: scraped?.followers ?? 0,
    postsCount: scraped?.postsCount ?? 0,
    avgEngagement: scraped?.avgEngagement ?? 0,
    bio: scraped?.bio || 'Add notes or scrape with Apify to load bio & real stats.',
    dataSource: scraped?.dataSource || 'manual',
    lastScrapedAt: scraped?.lastScrapedAt || null,
    notes,
  };

  db.creators.unshift(creator);
  saveDb(db);
  res.status(201).json({ creator, warning });
});

app.post('/api/creators/:id/scrape', async (req, res) => {
  const db = loadDb();
  const creator = db.creators.find((c) => c.id === req.params.id);
  if (!creator) return res.status(404).json({ error: 'Creator not found' });

  if (!process.env.APIFY_API_KEY?.trim()) {
    return res.status(400).json({ error: 'APIFY_API_KEY not configured in .env yet.' });
  }

  try {
    const scraped = await scrapeCreatorProfile(creator.username);
    Object.assign(creator, scraped);
    saveDb(db);
    res.json({ creator });
  } catch (err) {
    res.status(502).json({ error: err.message });
  }
});

app.delete('/api/creators/:id', (req, res) => {
  const db = loadDb();
  db.creators = db.creators.filter((c) => c.id !== req.params.id);
  saveDb(db);
  res.json({ ok: true });
});

// 4. Configs CRUD
app.post('/api/configs', (req, res) => {
  const db = loadDb();
  const cfg = {
    id: uid('cfg'),
    name: String(req.body?.name || 'New Niche Config').trim(),
    category: String(req.body?.category || 'AI Agents & DevTools').trim(),
    brandContext: String(req.body?.brandContext || '').trim(),
    icp: String(req.body?.icp || '').trim(),
    contentPillars: Array.isArray(req.body?.contentPillars)
      ? req.body.contentPillars.filter(Boolean)
      : String(req.body?.contentPillars || '')
        .split('\n')
        .map((s) => s.trim())
        .filter(Boolean),
    analysisInstructions: String(req.body?.analysisInstructions || '').trim(),
    generationInstructions: String(req.body?.generationInstructions || '').trim(),
    ctaTemplates: Array.isArray(req.body?.ctaTemplates)
      ? req.body.ctaTemplates.filter(Boolean)
      : String(req.body?.ctaTemplates || '')
        .split('\n')
        .map((s) => s.trim())
        .filter(Boolean),
    includeCtaRatio: String(req.body?.includeCtaRatio || '1 in 4 posts'),
    updatedAt: new Date().toISOString(),
  };
  db.configs.push(cfg);
  saveDb(db);
  res.status(201).json({ config: cfg });
});

app.put('/api/configs/:id', (req, res) => {
  const db = loadDb();
  const idx = db.configs.findIndex((c) => c.id === req.params.id);
  if (idx === -1) return res.status(404).json({ error: 'Config not found' });
  const prev = db.configs[idx];
  const updated = {
    ...prev,
    ...req.body,
    id: prev.id,
    contentPillars: Array.isArray(req.body?.contentPillars)
      ? req.body.contentPillars.filter(Boolean)
      : prev.contentPillars,
    ctaTemplates: Array.isArray(req.body?.ctaTemplates)
      ? req.body.ctaTemplates.filter(Boolean)
      : prev.ctaTemplates,
    updatedAt: new Date().toISOString(),
  };
  db.configs[idx] = updated;
  saveDb(db);
  res.json({ config: updated });
});

app.delete('/api/configs/:id', (req, res) => {
  const db = loadDb();
  if (db.configs.length <= 1) {
    return res.status(400).json({ error: 'Keep at least one active configuration.' });
  }
  db.configs = db.configs.filter((c) => c.id !== req.params.id);
  saveDb(db);
  res.json({ ok: true });
});

// 5. Run full Competitor Remix Pipeline
app.post('/api/pipeline/run', async (req, res) => {
  const db = loadDb();
  const { configId, postsPerCreator = 20, topN = 3, lookbackDays = 30, maxCreators = 3 } = req.body || {};
  const config = db.configs.find((c) => c.id === configId) || db.configs[0];
  if (!config) return res.status(400).json({ error: 'No config found.' });

  const matchingCreators = db.creators.filter((c) => c.category === config.category);
  const targets = (matchingCreators.length ? matchingCreators : db.creators).slice(0, Math.max(1, Number(maxCreators) || 3));
  const contextBundle = getAllContextBundle();

  const hasApify = Boolean(process.env.APIFY_API_KEY?.trim());
  const hasGemini = Boolean(process.env.GEMINI_API_KEY?.trim());
  const hasAnthropic = Boolean(process.env.ANTHROPIC_API_KEY?.trim());

  const runId = uid('run');
  const startedAt = new Date().toISOString();
  const logs = [
    `Started pipeline "${config.name}" for ${targets.length} creator(s) (fetch ${postsPerCreator}/creator, top ${topN}, past ${lookbackDays}d).`,
    `Engines: Apify=${hasApify ? 'LIVE' : 'sample'} · Gemini=${hasGemini ? 'LIVE' : 'skipped'} · Claude=${hasAnthropic ? 'LIVE' : 'local_template'}`,
  ];

  const newItems = [];

  for (let ci = 0; ci < targets.length; ci += 1) {
    const creator = targets[ci];
    if (hasApify) {
      try {
        logs.push(`Scraping @${creator.username} via Apify…`);
        const tweets = await scrapeCreatorTweets(creator.username, { maxItems: postsPerCreator, lookbackDays });
        const picked = tweets.slice(0, Math.max(1, Math.min(Number(topN) || 3, 5)));
        logs.push(`Picked top ${picked.length} post(s) from ${tweets.length} recent tweets by @${creator.username}.`);

        for (const t of picked) {
          let visualAnalysis = null;
          if (hasGemini && t.mediaUrl) {
            try {
              visualAnalysis = await analyzeVisualWithGemini({ imageUrl: t.mediaUrl, tweetText: t.text });
              logs.push(`Gemini analyzed visual for tweet ${t.id}.`);
            } catch (e) {
              logs.push(`Gemini visual analysis skipped (${e.message}).`);
            }
          }

          if (hasAnthropic || hasGemini) {
            try {
              const out = hasAnthropic
                ? await remixPostWithClaude({ original: t, config, contextBundle, visualAnalysis })
                : await remixPostWithGemini({ original: t, config, contextBundle, visualAnalysis });
              newItems.push({
                id: uid('fd'),
                configId: config.id,
                runId,
                status: 'ready',
                dataSource: 'live',
                createdAt: new Date().toISOString(),
                original: {
                  ...t,
                  visualType: visualAnalysis?.visualType || t.visualType,
                  visualSummary: visualAnalysis?.visualSummary || (t.mediaUrl ? 'Image attached' : 'Text-only post'),
                  commentsSample: [],
                },
                analysis: out.analysis,
                remixed: out.remixed,
              });
              continue;
            } catch (e) {
              logs.push(`Live AI remix failed for @${creator.username}, using local template (${e.message}).`);
            }
          }

          const local = remixPostLocal({ creator, config, index: ci + newItems.length });
          newItems.push({
            id: uid('fd'),
            configId: config.id,
            runId,
            status: 'ready',
            dataSource: 'apify_local_remix',
            createdAt: new Date().toISOString(),
            original: { ...t, visualSummary: visualAnalysis?.visualSummary || 'Live tweet scraped via Apify.', commentsSample: [] },
            analysis: local.analysis,
            remixed: local.remixed,
          });
        }
      } catch (err) {
          logs.push(`Apify error for @${creator.username}: ${err.message} — falling back to sample template.`);
          const local = remixPostLocal({ creator, config, index: ci });
          newItems.push({ id: uid('fd'), configId: config.id, runId, status: 'ready', createdAt: new Date().toISOString(), ...local });
        }
      } else {
        const local = remixPostLocal({ creator, config, index: ci });
        newItems.push({ id: uid('fd'), configId: config.id, runId, status: 'ready', createdAt: new Date().toISOString(), ...local });
        logs.push(`Generated sample remix from @${creator.username} pattern (add APIFY_API_KEY + ANTHROPIC_API_KEY for live scraping & Claude copy).`);
      }
    }

    db.feed.unshift(...newItems);
    const runRecord = {
      id: runId,
      configId: config.id,
      configName: config.name,
      postsPerCreator: Number(postsPerCreator),
      topN: Number(topN),
      lookbackDays: Number(lookbackDays),
      mode: hasApify && hasAnthropic ? 'live' : hasApify ? 'hybrid' : 'local_sample',
      status: 'completed',
      creatorsProcessed: targets.length,
      itemsGenerated: newItems.length,
      logs,
      startedAt,
      finishedAt: new Date().toISOString(),
    };
    db.pipelineRuns.unshift(runRecord);
    saveDb(db);
    res.json({ run: runRecord, newItems });
  });

// 6. Feed item updates & promote to draft
app.patch('/api/feed/:id', (req, res) => {
  const db = loadDb();
  const item = db.feed.find((f) => f.id === req.params.id);
  if (!item) return res.status(404).json({ error: 'Feed item not found' });
  if (req.body.status) item.status = req.body.status;
  if (req.body.remixedText !== undefined) item.remixed.text = String(req.body.remixedText);
  if (req.body.visualTheme) item.remixed.visualTheme = req.body.visualTheme;
  saveDb(db);
  res.json({ item });
});

app.delete('/api/feed/:id', (req, res) => {
  const db = loadDb();
  db.feed = db.feed.filter((f) => f.id !== req.params.id);
  saveDb(db);
  res.json({ ok: true });
});

app.post('/api/feed/:id/to-draft', (req, res) => {
  const db = loadDb();
  const item = db.feed.find((f) => f.id === req.params.id);
  if (!item) return res.status(404).json({ error: 'Feed item not found' });

  const kw = item.remixed.autoDmKeyword || '';
  const draft = {
    id: uid('dr'),
    text: item.remixed.text,
    tweets: [item.remixed.text],
    format: item.remixed.format || 'single',
    status: 'draft',
    scheduledFor: '',
    visualTheme: item.remixed.visualTheme || 'light',
    visualCard: item.remixed.visualCard || null,
    autoDm: {
      enabled: Boolean(kw),
      keyword: kw,
      followRequired: true,
      repliesOnly: true,
      retweetRequired: false,
      dmMessage: kw ? `Hey! Here's the resource I promised: https://github.com/21cabbagee\n\nWhat are you building right now?` : '',
      mentionsDmInTweet: /\bdm\b/i.test(item.remixed.text),
      windowNote: 'Typefully Auto-DM stops after 3 days — reply manually if it keeps climbing.',
    },
    sourceFeedId: item.id,
    createdAt: new Date().toISOString(),
  };

  item.status = 'queued';
  db.drafts.unshift(draft);
  saveDb(db);
  res.status(201).json({ draft, item });
});

// 7. Hybrid Method Studio (Video 2)
app.post('/api/studio/hooks', async (req, res) => {
  const { sourceText = '', sourceType = 'raw_idea', format = 'single', feedback = '', likedHooks = [] } = req.body || {};
  if (!sourceText.trim()) {
    return res.status(400).json({ error: 'Paste a raw thought, voice note, Reddit post, or YouTube transcript first.' });
  }
  const contextBundle = getAllContextBundle();

  if (process.env.ANTHROPIC_API_KEY?.trim()) {
    try {
      const result = await generateHooksWithClaude({ sourceText, sourceType, format, feedback, likedHooks, contextBundle });
      return res.json(result);
    } catch (err) {
      if (!process.env.GEMINI_API_KEY?.trim()) {
        const fallback = generateHooksLocal({ sourceText, sourceType, format, feedback, likedHooks });
        return res.json({ ...fallback, warning: `Claude API failed (${err.message}); used Local Template Engine.` });
      }
    }
  }
  if (process.env.GEMINI_API_KEY?.trim()) {
    try {
      const result = await generateHooksWithGemini({ sourceText, sourceType, format, feedback, likedHooks, contextBundle });
      return res.json(result);
    } catch (err) {
      const fallback = generateHooksLocal({ sourceText, sourceType, format, feedback, likedHooks });
      return res.json({ ...fallback, warning: `Gemini free-tier call failed (${err.message}); used Local Template Engine.` });
    }
  }
  res.json(generateHooksLocal({ sourceText, sourceType, format, feedback, likedHooks }));
});

app.post('/api/studio/expand', async (req, res) => {
  const { hook = '', sourceText = '', format = 'single', keyword = 'STACK' } = req.body || {};
  const contextBundle = getAllContextBundle();

  if (process.env.ANTHROPIC_API_KEY?.trim()) {
    try {
      const result = await expandPostWithClaude({ hook, sourceText, format, keyword, contextBundle });
      return res.json(result);
    } catch (err) {
      if (!process.env.GEMINI_API_KEY?.trim()) {
        const fallback = expandPostLocal({ hook, sourceText, format, keyword });
        return res.json({ ...fallback, warning: `Claude API failed (${err.message}); used Local Template Engine.` });
      }
    }
  }
  if (process.env.GEMINI_API_KEY?.trim()) {
    try {
      const result = await expandPostWithGemini({ hook, sourceText, format, keyword, contextBundle });
      return res.json(result);
    } catch (err) {
      const fallback = expandPostLocal({ hook, sourceText, format, keyword });
      return res.json({ ...fallback, warning: `Gemini free-tier call failed (${err.message}); used Local Template Engine.` });
    }
  }
  res.json(expandPostLocal({ hook, sourceText, format, keyword }));
});

app.post('/api/studio/replies', async (req, res) => {
  const { targetPost = '', targetAuthor = '', goal = 'spark_conversation' } = req.body || {};
  if (!targetPost.trim()) {
    return res.status(400).json({ error: 'Paste the tweet you want to reply to first.' });
  }
  const contextBundle = getAllContextBundle();
  if (process.env.GEMINI_API_KEY?.trim()) {
    try {
      const result = await generateRepliesWithGemini({ targetPost, targetAuthor, goal, contextBundle });
      return res.json(result);
    } catch (err) {
      const fallback = generateRepliesLocal({ targetPost, targetAuthor });
      return res.json({ ...fallback, warning: `Gemini call failed (${err.message}); used local templates.` });
    }
  }
  res.json(generateRepliesLocal({ targetPost, targetAuthor }));
});

// 8. Context Vault (real ./context/*.md & *.json files on disk!)
app.get('/api/context', (_req, res) => {
  res.json({ files: listContextFiles() });
});

app.put('/api/context/:fileId', (req, res) => {
  try {
    const updated = writeContextFile(req.params.fileId, String(req.body?.content ?? ''));
    res.json({ file: updated });
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

// 9. Drafts & Auto-DM Queue
app.post('/api/drafts', (req, res) => {
  const db = loadDb();
  const tweets = Array.isArray(req.body?.tweets) && req.body.tweets.length
    ? req.body.tweets.map((t) => String(t))
    : [String(req.body?.text || '')];
  const primaryText = tweets[0] || '';
  const draft = {
    id: uid('dr'),
    text: primaryText,
    tweets,
    format: req.body?.format || 'single',
    status: req.body?.status || 'draft',
    scheduledFor: req.body?.scheduledFor || '',
    visualTheme: req.body?.visualTheme || 'light',
    visualCard: req.body?.visualCard || null,
    autoDm: {
      enabled: Boolean(req.body?.autoDm?.enabled),
      keyword: String(req.body?.autoDm?.keyword || '').toUpperCase().trim(),
      followRequired: req.body?.autoDm?.followRequired ?? true,
      repliesOnly: req.body?.autoDm?.repliesOnly ?? true,
      retweetRequired: req.body?.autoDm?.retweetRequired ?? false,
      dmMessage: String(req.body?.autoDm?.dmMessage || ''),
      mentionsDmInTweet: /\bdm\b/i.test(primaryText),
      windowNote: 'Typefully Auto-DM stops after 3 days — reply manually if it keeps climbing.',
    },
    createdAt: new Date().toISOString(),
  };
  db.drafts.unshift(draft);
  saveDb(db);
  res.status(201).json({ draft });
});

app.put('/api/drafts/:id', (req, res) => {
  const db = loadDb();
  const idx = db.drafts.findIndex((d) => d.id === req.params.id);
  if (idx === -1) return res.status(404).json({ error: 'Draft not found' });
  const prev = db.drafts[idx];
  const nextTweets = Array.isArray(req.body?.tweets) ? req.body.tweets : prev.tweets;
  const nextText = req.body?.text !== undefined ? String(req.body.text) : nextTweets?.[0] || prev.text;
  db.drafts[idx] = {
    ...prev,
    ...req.body,
    id: prev.id,
    text: nextText,
    tweets: nextTweets,
    autoDm: {
      ...prev.autoDm,
      ...(req.body?.autoDm || {}),
      mentionsDmInTweet: /\bdm\b/i.test(nextText),
    },
  };
  saveDb(db);
  res.json({ draft: db.drafts[idx] });
});

app.delete('/api/drafts/:id', (req, res) => {
  const db = loadDb();
  db.drafts = db.drafts.filter((d) => d.id !== req.params.id);
  saveDb(db);
  res.json({ ok: true });
});

// 10. Own Posts & Historical Performance Analysis
app.post('/api/own-posts', (req, res) => {
  const db = loadDb();
  const post = {
    id: uid('own'),
    text: String(req.body?.text || '').trim(),
    postedAt: req.body?.postedAt || new Date().toISOString().slice(0, 10),
    views: Number(req.body?.views || 0),
    likes: Number(req.body?.likes || 0),
    replies: Number(req.body?.replies || 0),
    reposts: Number(req.body?.reposts || 0),
    bookmarks: Number(req.body?.bookmarks || 0),
    hasMedia: Boolean(req.body?.hasMedia),
    source: 'manual',
    note: String(req.body?.note || ''),
  };
  if (!post.text) return res.status(400).json({ error: 'Post text is required.' });
  db.ownPosts.unshift(post);
  saveDb(db);
  res.status(201).json({ post });
});

app.delete('/api/own-posts/:id', (req, res) => {
  const db = loadDb();
  db.ownPosts = db.ownPosts.filter((p) => p.id !== req.params.id);
  saveDb(db);
  res.json({ ok: true });
});

app.post('/api/own-posts/analyze', async (_req, res) => {
  const db = loadDb();
  const contextBundle = getAllContextBundle();
  let analysis;
  if (process.env.ANTHROPIC_API_KEY?.trim()) {
    try {
      analysis = await analyzeOwnPerformanceWithClaude({ ownPosts: db.ownPosts, contextBundle });
    } catch (err) {
      analysis = { ...analyzeOwnPerformanceLocal(db.ownPosts), warning: err.message };
    }
  } else if (process.env.GEMINI_API_KEY?.trim()) {
    try {
      analysis = await analyzeOwnPerformanceWithGemini({ ownPosts: db.ownPosts, contextBundle });
    } catch (err) {
      analysis = { ...analyzeOwnPerformanceLocal(db.ownPosts), warning: err.message };
    }
  } else {
    analysis = analyzeOwnPerformanceLocal(db.ownPosts);
  }
  db.ownAnalysis = analysis;
  saveDb(db);
  res.json({ analysis });
});

// 11. Growth cadence, milestones, reply targets & comment gaps
app.patch('/api/growth', (req, res) => {
  const db = loadDb();
  db.growthLog = { ...db.growthLog, ...req.body };
  if (req.body?.metaPatch) {
    db.meta = { ...db.meta, ...req.body.metaPatch };
  }
  saveDb(db);
  res.json({ growthLog: db.growthLog, meta: db.meta });
});

app.post('/api/reply-targets', (req, res) => {
  const db = loadDb();
  const item = {
    id: uid('rt'),
    username: String(req.body?.username || '').replace(/^@/, '').trim(),
    tier: String(req.body?.tier || 'Peer Builder'),
    why: String(req.body?.why || ''),
    cadence: String(req.body?.cadence || '3x / week'),
    status: 'active',
    lastEngagedAt: '',
  };
  if (!item.username) return res.status(400).json({ error: 'Username required.' });
  db.replyTargets.unshift(item);
  saveDb(db);
  res.status(201).json({ item });
});

app.patch('/api/reply-targets/:id', (req, res) => {
  const db = loadDb();
  const item = db.replyTargets.find((r) => r.id === req.params.id);
  if (!item) return res.status(404).json({ error: 'Target not found.' });
  Object.assign(item, req.body);
  saveDb(db);
  res.json({ item });
});

app.delete('/api/reply-targets/:id', (req, res) => {
  const db = loadDb();
  db.replyTargets = db.replyTargets.filter((r) => r.id !== req.params.id);
  saveDb(db);
  res.json({ ok: true });
});

app.post('/api/comment-gaps', (req, res) => {
  const db = loadDb();
  const item = {
    id: uid('cg'),
    sourceCreator: String(req.body?.sourceCreator || '').replace(/^@/, '').trim() || 'niche',
    topic: String(req.body?.topic || '').trim() || 'Unanswered question',
    unansweredQuestion: String(req.body?.unansweredQuestion || '').trim(),
    opportunityAngle: String(req.body?.opportunityAngle || '').trim(),
    status: 'open',
  };
  db.commentGaps.unshift(item);
  saveDb(db);
  res.status(201).json({ item });
});

app.patch('/api/comment-gaps/:id', (req, res) => {
  const db = loadDb();
  const item = db.commentGaps.find((g) => g.id === req.params.id);
  if (!item) return res.status(404).json({ error: 'Comment gap not found.' });
  Object.assign(item, req.body);
  saveDb(db);
  res.json({ item });
});

app.delete('/api/comment-gaps/:id', (req, res) => {
  const db = loadDb();
  db.commentGaps = db.commentGaps.filter((g) => g.id !== req.params.id);
  saveDb(db);
  res.json({ ok: true });
});

// 12. Brand website scraper helper (Video 1 improvement #1)
app.post('/api/brand/import-url', async (req, res) => {
  const rawUrl = String(req.body?.url || '').trim();
  if (!/^https?:\/\//i.test(rawUrl)) {
    return res.status(400).json({ error: 'Provide a valid https:// website URL.' });
  }
  try {
    const response = await fetch(rawUrl, { headers: { 'User-Agent': 'XGrowthStudio/1.0' } });
    if (!response.ok) return res.status(502).json({ error: `Website returned ${response.status}` });
    const html = await response.text();
    const title = (html.match(/<title[^>]*>([^<]+)<\/title>/i)?.[1] || '').trim();
    const desc = (html.match(/<meta[^>]+name=["']description["'][^>]+content=["']([^"']+)["']/i)?.[1] || '').trim();
    const textPreview = html
      .replace(/<script[\s\S]*?<\/script>|<style[\s\S]*?<\/style>/gi, ' ')
      .replace(/<[^>]+>/g, ' ')
      .replace(/\s+/g, ' ')
      .trim()
      .slice(0, 600);
    res.json({ url: rawUrl, title, description: desc, preview: textPreview });
  } catch (err) {
    res.status(502).json({ error: `Could not fetch URL: ${err.message}` });
  }
});

// 12b. Live TechTwitter IO daily radar (free signal source!)
app.get('/api/techtwitter', async (req, res) => {
  try {
    const force = req.query.refresh === '1';
    const edition = await fetchTechTwitterEdition({ force });
    res.json(edition);
  } catch (err) {
    // Fall back to static snapshot if live fetch fails
    const snapPath = path.join(ROOT_DIR, 'public', 'techtwitter-latest.json');
    if (fs.existsSync(snapPath)) {
      const snap = JSON.parse(fs.readFileSync(snapPath, 'utf8'));
      return res.json({ ...snap, warning: `Live fetch failed (${err.message}); showing cached snapshot.` });
    }
    res.status(502).json({ error: err.message });
  }
});

// 13. Plain-English Command Drawer (Video 1 promise: interact in plain English!)
app.post('/api/command', async (req, res) => {
  const msg = String(req.body?.message || '').trim();
  if (!msg) return res.status(400).json({ error: 'Type a command.' });

  const db = loadDb();
  const addMatch = msg.match(/add\s+(?:creator|competitor)\s+@?([A-Za-z0-9_]{1,30})/i);
  if (addMatch) {
    const username = addMatch[1];
    if (db.creators.some((c) => c.username.toLowerCase() === username.toLowerCase())) {
      return res.json({ action: 'info', reply: `@${username} is already tracked in your Creators DB.` });
    }
    const creator = {
      id: uid('cr'),
      username,
      displayName: username,
      category: 'AI Agents & DevTools',
      followers: 0,
      postsCount: 0,
      avgEngagement: 0,
      bio: 'Added via plain-English command.',
      dataSource: 'manual',
      lastScrapedAt: null,
      notes: `Added via chat: "${msg}"`,
    };
    db.creators.unshift(creator);
    saveDb(db);
    return res.json({ action: 'refresh', navigateTab: 'creators', reply: `Added @${username} to your Creators DB. Open Creators tab to scrape live stats with Apify.` });
  }

  if (/run\s+(?:the\s+)?pipeline|remix\s+(?:top|viral)|scrape/i.test(msg)) {
    const cfg = db.configs[0];
    const target = db.creators[0];
    const local = remixPostLocal({ creator: target, config: cfg, index: db.feed.length });
    db.feed.unshift({ id: uid('fd'), configId: cfg.id, runId: uid('run'), status: 'ready', createdAt: new Date().toISOString(), ...local });
    saveDb(db);
    return res.json({ action: 'refresh', navigateTab: 'feed', reply: `Remixed a fresh post modeled on @${target.username} into your Viral Remix Feed.` });
  }

  if (/hook|write|idea|draft|tweet|post\s+about/i.test(msg)) {
    const topic = msg.replace(/^(write|generate|create)\s+(10\s+)?(hooks?|a\s+tweet|a\s+post)\s*(about|on|for)?\s*/i, '').trim() || msg;
    const out = generateHooksLocal({ sourceText: topic, sourceType: 'raw_idea', format: 'single' });
    return res.json({
      action: 'hooks',
      navigateTab: 'studio',
      prefillText: topic,
      hooks: out.hooks,
      reply: `Generated 10 hooks for "${topic}". Top pick: "${out.hooks[0].text}"`,
    });
  }

  if (/analy[sz]e.*(my|own|performance|posts)/i.test(msg)) {
    const analysis = analyzeOwnPerformanceLocal(db.ownPosts);
    db.ownAnalysis = analysis;
    saveDb(db);
    return res.json({ action: 'refresh', navigateTab: 'growth', reply: analysis.summary });
  }

  return res.json({
    action: 'help',
    reply:
      'Try commands like:\n• "add creator @rauchg"\n• "run pipeline"\n• "write 10 hooks about Codex meetup BLR"\n• "analyze my posts"',
  });
});

// Serve production static build if available
const distDir = path.join(ROOT_DIR, 'dist');
if (fs.existsSync(distDir)) {
  app.use(express.static(distDir));
  app.use((req, res, next) => {
    if (req.method === 'GET' && !req.path.startsWith('/api')) {
      return res.sendFile(path.join(distDir, 'index.html'));
    }
    return next();
  });
}

app.listen(PORT, () => {
  const status = getEnvStatus();
  console.log(`\n⚡ X Growth Studio API running at http://localhost:${PORT}`);
  console.log(`   Owner: @${process.env.X_HANDLE || '21ccabbage'}`);
  console.log(`   Apify: ${status.apify.configured ? 'LIVE' : 'sample mode'} | Gemini: ${status.gemini.configured ? 'LIVE' : 'optional'} | Anthropic: ${status.anthropic.configured ? 'LIVE' : 'local template engine'}\n`);
});
