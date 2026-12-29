import brandDnaRaw from '../context/brand-dna.md?raw';
import viralExamplesRaw from '../context/viral-examples.md?raw';
import writingPrinciplesRaw from '../context/writing-principles.md?raw';
import copyPrinciplesRaw from '../context/copy-principles.json?raw';
import leadMagnetRaw from '../context/lead-magnet-principles.md?raw';
import type {
  BootstrapData,
  ContextFile,
  Creator,
  DraftItem,
  FeedItem,
  GrowthLog,
  HookOption,
  OwnAnalysis,
  OwnPost,
  PipelineRun,
  ReplyOption,
  StudioConfig,
  TechTwitterEdition,
  VisualCardData,
} from './types';

const STORAGE_KEY = 'x-growth-studio-db-v1';
const CONTEXT_KEY = 'x-growth-studio-ctx-v1';
const GEMINI_KEY_STORAGE = 'x-growth-studio-gemini-key';
const GEMINI_MODEL_DEFAULT = 'gemini-3.5-flash-lite';

function uid(prefix: string) {
  return `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`;
}

export function getBrowserGeminiKey(): string {
  try {
    return localStorage.getItem(GEMINI_KEY_STORAGE) || '';
  } catch {
    return '';
  }
}

export function setBrowserGeminiKey(key: string) {
  try {
    if (key.trim()) localStorage.setItem(GEMINI_KEY_STORAGE, key.trim());
    else localStorage.removeItem(GEMINI_KEY_STORAGE);
  } catch {
    // ignore storage errors
  }
}

function defaultContextFiles(): ContextFile[] {
  const now = new Date().toISOString();
  return [
    {
      id: 'brand-dna.md',
      label: 'Brand DNA',
      description: 'Positioning, proof points, ICP, pillars, voice & CTAs for @21ccabbage.',
      format: 'markdown',
      content: brandDnaRaw,
      updatedAt: now,
      bytes: brandDnaRaw.length,
    },
    {
      id: 'viral-examples.md',
      label: 'Viral Tweet Bank',
      description: 'Annotated 50k–2M+ view tweet archetypes & hook structures.',
      format: 'markdown',
      content: viralExamplesRaw,
      updatedAt: now,
      bytes: viralExamplesRaw.length,
    },
    {
      id: 'writing-principles.md',
      label: 'Writing Principles',
      description: 'Copywriting rules, line pacing, dark-mode image contrast & anti-slop bans.',
      format: 'markdown',
      content: writingPrinciplesRaw,
      updatedAt: now,
      bytes: writingPrinciplesRaw.length,
    },
    {
      id: 'copy-principles.json',
      label: 'Copy Principles JSON',
      description: 'Structured hook techniques, character limits, media mix & tone constraints.',
      format: 'json',
      content: copyPrinciplesRaw,
      updatedAt: now,
      bytes: copyPrinciplesRaw.length,
    },
    {
      id: 'lead-magnet-principles.md',
      label: 'Lead Magnet & Auto-DM',
      description: 'Comment-keyword giveaways, Typefully Auto-DM timing & compliance rules.',
      format: 'markdown',
      content: leadMagnetRaw,
      updatedAt: now,
      bytes: leadMagnetRaw.length,
    },
  ];
}

function seedState(): Omit<BootstrapData, 'contextFiles' | 'envStatus'> {
  const now = new Date().toISOString();
  return {
    meta: {
      ownerName: 'Saurabh Pandey',
      ownerHandle: '21ccabbage',
      ownerUrl: 'https://x.com/21ccabbage',
      websiteUrl: 'https://21cabbagee.github.io',
      currentFollowers: 10,
      currentFollowing: 80,
      currentPosts: 131,
      isVerified: false,
      lastSnapshotAt: now,
    },
    creators: [
      { id: 'cr-1', username: 'simonw', displayName: 'Simon Willison', category: 'AI Agents & DevTools', followers: 158000, postsCount: 19400, avgEngagement: 420, bio: 'Creator of Datasette & LLM CLI.', dataSource: 'sample', lastScrapedAt: null, notes: 'Turns tiny CLI/code experiments into high-bookmark posts.' },
      { id: 'cr-2', username: 'mckaywrigley', displayName: 'Mckay Wrigley', category: 'AI Agents & DevTools', followers: 242000, postsCount: 8300, avgEngagement: 690, bio: 'Building Takeoff & AI-native coding workflows.', dataSource: 'sample', lastScrapedAt: null, notes: 'Coding-agent demos & bold hook lines.' },
      { id: 'cr-3', username: 'swyx', displayName: 'swyx', category: 'AI Agents & DevTools', followers: 195000, postsCount: 31200, avgEngagement: 510, bio: 'Latent Space & AI Engineer.', dataSource: 'sample', lastScrapedAt: null, notes: 'Single-phrase frameworks & meetup recaps.' },
      { id: 'cr-4', username: 'levelsio', displayName: 'Pieter Levels', category: 'Build in Public', followers: 610000, postsCount: 44000, avgEngagement: 1450, bio: 'Indie maker shipping fast.', dataSource: 'sample', lastScrapedAt: null, notes: 'Short takes & clean screenshots.' },
      { id: 'cr-5', username: 'karpathy', displayName: 'Andrej Karpathy', category: 'AI Agents & DevTools', followers: 1120000, postsCount: 6100, avgEngagement: 4800, bio: 'Deep learning educator & builder.', dataSource: 'sample', lastScrapedAt: null, notes: 'Crisp analogies that spark quote-tweets.' },
      { id: 'cr-6', username: 'rauchg', displayName: 'Guillermo Rauch', category: 'Build in Public', followers: 425000, postsCount: 16200, avgEngagement: 980, bio: 'CEO at Vercel.', dataSource: 'sample', lastScrapedAt: null, notes: 'Ultra-short "X is your moat" aphorisms.' },
      { id: 'cr-7', username: 'mattshumer_', displayName: 'Matt Shumer', category: 'Automation & Lead Magnets', followers: 280000, postsCount: 5400, avgEngagement: 820, bio: 'AI founder sharing prompts & lead magnets.', dataSource: 'sample', lastScrapedAt: null, notes: 'Comment-keyword prompts & light-mode cards.' },
      { id: 'cr-8', username: 'GregIsenberg', displayName: 'Greg Isenberg', category: 'Automation & Lead Magnets', followers: 470000, postsCount: 14800, avgEngagement: 910, bio: 'Startup ideas & AI workflows.', dataSource: 'sample', lastScrapedAt: null, notes: 'Numbered diagnostic breakdowns.' },
      { id: 'cr-9', username: 'tushaarmehtaa', displayName: 'Tushaar Mehta', category: 'Bengaluru AI Builders', followers: 1800, postsCount: 420, avgEngagement: 35, bio: 'Peer builder from #CodexBLR.', dataSource: 'sample', lastScrapedAt: null, notes: 'Warm peer connection for early replies.' },
    ],
    configs: [
      {
        id: 'cfg-main',
        name: 'AI Builder & Coding Agents (Primary)',
        category: 'AI Agents & DevTools',
        brandContext: 'Saurabh Pandey (@21ccabbage) — AI-native builder in Bengaluru shipping multi-agent systems, automation pipelines, and full-stack software. B.Tech CSE (9.52 CGPA, May 2026), GSoC \'24 JBoss, Samsung R&D Certificate of Excellence, IITM Pravartak AI research, FOSS Hack & Intel AI PC Hackstorm winner. Portfolio: https://21cabbagee.github.io',
        icp: 'AI builders, indie hackers, SWE students/junior devs going AI-native, and startup founders.',
        contentPillars: [
          'AI-native coding workflows (Claude Code, Codex, Antigravity, Cursor)',
          'Automation pipelines & multi-agent teardowns',
          'Build-in-public proof logs (what broke, exact fixes, #CodexBLR)',
          'Free .md/.json context packs & repos (lead magnets)',
        ],
        analysisInstructions: 'Extract hook formula, structure, engagement driver, visual role, and comment gap.',
        generationInstructions: 'Rewrite for @21ccabbage with real coding-agent & Bengaluru builder specifics. Keep <= 280 chars. Ban corporate fluff.',
        ctaTemplates: [
          'Reply STACK and I\'ll DM you the repo + .md context files (follow so X lets me DM).',
          'Building AI agents? Code & trail in reply (keeps main tweet link-free!).',
        ],
        includeCtaRatio: '1 in 4 posts',
        updatedAt: now,
      },
      {
        id: 'cfg-lead',
        name: 'Lead Magnets & Comment-Gap Growth',
        category: 'Automation & Lead Magnets',
        brandContext: 'Cold-start growth config (10 -> 500 followers) for @21ccabbage focused on free repos, prompt cards, and unanswered comment gaps.',
        icp: 'Developers & founders wanting ready-to-clone automation tools.',
        contentPillars: ['Comment-keyword giveaways', 'Light-mode prompt cards', 'Comment-gap counter-takes'],
        analysisInstructions: 'Identify value exchange, visual zoom trigger, and CTA friction.',
        generationInstructions: 'Lead with time/cost contrast, 3 crisp bullets, 1 ALL-CAPS trigger keyword, clear DM disclosure.',
        ctaTemplates: ['Comment STACK and I\'ll DM the repo (follow so X allows the DM).'],
        includeCtaRatio: '2 in 5 posts',
        updatedAt: now,
      },
    ],
    feed: [
      {
        id: 'fd-1',
        configId: 'cfg-main',
        runId: 'run-seed-1',
        status: 'ready',
        dataSource: 'sample',
        createdAt: now,
        original: {
          username: 'karpathy',
          displayName: 'Andrej Karpathy',
          text: 'Software engineering is about clear specification first and writing syntax second.',
          views: 1240000,
          likes: 18400,
          reposts: 3100,
          replies: 840,
          bookmarks: 9200,
          visualType: 'text',
          visualSummary: 'Text-only aphorism relying on stark 2-part contrast.',
          commentsSample: ['How do you actually write specs agents don\'t hallucinate around?', 'Context files > clever prompts.'],
        },
        analysis: {
          hookFormula: 'Contrarian Re-Frame ("[Domain] is about [real lever] first and [obvious tactic] second.")',
          structure: '1 crisp sentence (<= 90 chars). Zero fluff.',
          engagementDriver: 'Bookmarks + quote-tweets.',
          commentGap: 'Readers ask for concrete repo/context file examples.',
        },
        remixed: {
          text: 'AI-native coding is about context files first and clever prompts second.\n\nMost agents fail because your repo never explained its rules.',
          format: 'single',
          pillar: 'AI-native coding workflows',
          visualType: 'infographic',
          visualTheme: 'light',
          visualCard: {
            eyebrow: '@21CCABBAGE · AI-NATIVE STACK',
            title: 'Where builders waste time vs where shipping actually happens',
            leftHeading: 'STOP DOING THIS',
            leftItems: ['Re-pasting long prompts every session', 'Switching 5 AI tools with no memory', 'Accepting vague diffs'],
            rightHeading: 'DO THIS INSTEAD',
            rightItems: ['5 crisp .md / .json context files', 'Reusable repo rules & examples', 'Tiny automated checks before ship'],
            footer: '21cabbagee.github.io',
          },
          ctaIncluded: false,
          rationale: 'Mirrors the 2-part aphorism structure and answers the exact comment gap.',
        },
      },
      {
        id: 'fd-2',
        configId: 'cfg-lead',
        runId: 'run-seed-1',
        status: 'approved',
        dataSource: 'sample',
        createdAt: now,
        original: {
          username: 'mattshumer_',
          displayName: 'Matt Shumer',
          text: 'I replaced a $2,000/mo workflow with 4 markdown files and Claude.\n\nComment "SYSTEM" and I\'ll DM you the exact files (must follow so X lets me send).',
          views: 310000,
          likes: 3400,
          reposts: 480,
          replies: 2150,
          bookmarks: 5800,
          visualType: 'prompt_card',
          visualSummary: 'High-contrast light-background screenshot — pops sharply on X dark mode.',
          commentsSample: ['SYSTEM', 'Does this work with Gemini free tier?'],
        },
        analysis: {
          hookFormula: 'Cost/Time Compression + Lead Magnet Trigger',
          structure: 'Outcome hook → 1-line mechanism → keyword + DM disclosure.',
          engagementDriver: 'Reply spike boosts X distribution.',
          commentGap: 'Builders want a $0 Gemini version.',
        },
        remixed: {
          text: 'I built a $0 X growth studio using Gemini free tier + 5 context files.\n\n• Generates 10 sharp hooks per idea\n• Exports light-mode PNG cards\n• Hosted free on GitHub Pages\n\nReply STACK and I\'ll DM the repo (follow so X lets me DM).',
          format: 'lead_magnet',
          pillar: 'Free .md/.json context packs & repos',
          visualType: 'prompt_card',
          visualTheme: 'light',
          visualCard: {
            eyebrow: 'copy-principles.json · LIGHT MODE CARD',
            title: 'Turn raw ideas into 10 sharp X hooks ($0)',
            body: '{\n  "engine": "gemini-3.5-flash-lite ($0)",\n  "hook": "<= 85 chars curiosity loop",\n  "length": "<= 280 chars (no Show More)",\n  "banned": ["delve", "game-changer", "unlock"],\n  "output": "10 hooks + dark-mode-popping PNG"\n}',
            footer: 'Reply STACK → DM with repo · @21ccabbage',
          },
          ctaIncluded: true,
          autoDmKeyword: 'STACK',
          rationale: 'Light card pops on X dark mode + promotes your live public GitHub repo.',
        },
      },
      {
        id: 'fd-3',
        configId: 'cfg-main',
        runId: 'run-seed-1',
        status: 'ready',
        dataSource: 'sample',
        createdAt: now,
        original: {
          username: 'GregIsenberg',
          displayName: 'Greg Isenberg',
          text: 'Why 90% of AI automation projects die after week 2:\n\n1. Automated chaos\n2. Zero evals\n3. Too complex to edit in plain English',
          views: 215000,
          likes: 3100,
          reposts: 620,
          replies: 185,
          bookmarks: 4300,
          visualType: 'infographic',
          visualSummary: '3-row diagnostic breakdown.',
          commentsSample: ['Point #2 hits hard.'],
        },
        analysis: {
          hookFormula: 'Diagnostic Failure Breakdown',
          structure: 'Loss-aversion hook → 3 root causes → punchline.',
          engagementDriver: 'Bookmarks + builder empathy.',
          commentGap: 'Show a simple plain-English config folder.',
        },
        remixed: {
          text: 'Why most student AI agent repos never get a real user:\n\n1. Built for a demo, not a daily loop\n2. Prompts buried inside 12 files\n3. Silent failures when APIs rate-limit\n\nFix: plain .md context files + graceful offline fallback.',
          format: 'single',
          pillar: 'Automation pipelines & multi-agent teardowns',
          visualType: 'infographic',
          visualTheme: 'dark',
          visualCard: {
            eyebrow: 'DIAGNOSTIC BREAKDOWN · @21CCABBAGE',
            title: 'Why AI agent repos die after the hackathon',
            leftHeading: 'WHY IT FAILS',
            leftItems: ['Demo day only, no daily loop', 'Prompts hardcoded in 12 files', 'Silent API failures'],
            rightHeading: 'HOW TO FIX IT',
            rightItems: ['1 real daily bottleneck', 'Editable .md context folder', 'Offline fallback + clear logs'],
            footer: '21cabbagee.github.io',
          },
          ctaIncluded: false,
          rationale: 'Authentic hackathon/GSoC/agent-builder framing.',
        },
      },
    ],
    pipelineRuns: [],
    drafts: [
      {
        id: 'dr-1',
        text: 'I built a $0 X growth studio using Gemini free tier + 5 context files.\n\n• Generates 10 sharp hooks per idea\n• Exports light-mode PNG cards\n• Hosted free on GitHub Pages\n\nReply STACK and I\'ll DM the repo (follow so X lets me DM).',
        tweets: ['I built a $0 X growth studio using Gemini free tier + 5 context files.\n\n• Generates 10 sharp hooks per idea\n• Exports light-mode PNG cards\n• Hosted free on GitHub Pages\n\nReply STACK and I\'ll DM the repo (follow so X lets me DM).'],
        format: 'lead_magnet',
        status: 'draft',
        scheduledFor: '',
        visualTheme: 'light',
        autoDm: {
          enabled: true,
          keyword: 'STACK',
          followRequired: true,
          repliesOnly: true,
          retweetRequired: false,
          dmMessage: 'Hey! Here is the $0 X Growth Studio repo: https://github.com/21cabbagee/x-growth-studio\n\nWhat are you building on X right now?',
          mentionsDmInTweet: true,
          windowNote: 'At 10–500 followers, reply & DM manually at $0 (turns readers into real collabs!).',
        },
        createdAt: now,
      },
    ],
    ownPosts: [
      {
        id: 'own-1',
        text: '73 builders at Jawaharlal Nehru Planetarium yesterday for the final Codex meetup of 2026 🚀\nTerraform for Swiggy <3\nShoutout to @tushaarmehtaa & Yashraj Nayak. Next up: AI Builder Summit, Jan 8 at BIEC Bengaluru (OpenAI title sponsor).\nSee you in 2027! #CodexBLR',
        postedAt: '2026-12-28',
        views: 0,
        likes: 0,
        replies: 0,
        reposts: 0,
        bookmarks: 0,
        hasMedia: true,
        source: 'screenshot_seed',
      },
    ],
    replyTargets: [
      { id: 'rt-1', username: 'tushaarmehtaa', tier: 'Peer (#CodexBLR)', why: 'Warm connection — easy mutual quote/reply.', cadence: 'Every post', status: 'warm', lastEngagedAt: '2026-12-28' },
      { id: 'rt-2', username: 'simonw', tier: 'Mid-Large (AI Eng)', why: 'Share real test results / benchmarks early.', cadence: '3x / week', status: 'active', lastEngagedAt: '' },
      { id: 'rt-3', username: 'mckaywrigley', tier: 'Large (AI-native)', why: 'Reply with working agent UI screenshots within 30 min.', cadence: '3x / week', status: 'active', lastEngagedAt: '' },
      { id: 'rt-4', username: 'swyx', tier: 'Large (AI Engineer)', why: 'Crisp mental models & meetup recaps.', cadence: '2x / week', status: 'queued', lastEngagedAt: '' },
    ],
    commentGaps: [
      { id: 'cg-1', sourceCreator: 'karpathy', topic: 'Context files vs prompts', unansweredQuestion: 'What does a real repo context folder look like?', opportunityAngle: 'Post a light-mode screenshot of ./context/ with 1-line purpose per file.', status: 'open' },
      { id: 'cg-2', sourceCreator: 'mattshumer_', topic: '$0 AI growth tools', unansweredQuestion: 'Can you run viral remixing without paid SaaS?', opportunityAngle: 'Share your live GitHub Pages app + Gemini free tier.', status: 'open' },
    ],
    growthLog: {
      dailyTarget: 3,
      postsToday: 0,
      repliesToday: 0,
      weeklyStreakDays: 1,
      milestones: [
        { id: 'ms-1', label: 'Ship first lead-magnet post (this repo!)', target: 'Day 1', done: false },
        { id: 'ms-2', label: '10 → 100 engaged builder followers', target: '100', done: false },
        { id: 'ms-3', label: 'Connect Buffer Free (10 auto-posted slots, $0)', target: '$0 auto', done: false },
        { id: 'ms-4', label: '500 verified followers (monetization gate)', target: '500', done: false },
        { id: 'ms-5', label: '5M impressions in 3 months (payout gate)', target: '5M views', done: false },
      ],
    },
    ownAnalysis: null,
  };
}

function loadState(): Omit<BootstrapData, 'contextFiles' | 'envStatus'> {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) return JSON.parse(raw);
  } catch {
    // ignore
  }
  const s = seedState();
  saveState(s);
  return s;
}

function saveState(s: Omit<BootstrapData, 'contextFiles' | 'envStatus'>) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(s));
  } catch {
    // ignore
  }
  return s;
}

function loadContext(): ContextFile[] {
  try {
    const raw = localStorage.getItem(CONTEXT_KEY);
    if (raw) return JSON.parse(raw);
  } catch {
    // ignore
  }
  const files = defaultContextFiles();
  try {
    localStorage.setItem(CONTEXT_KEY, JSON.stringify(files));
  } catch {
    // ignore
  }
  return files;
}

function saveContext(files: ContextFile[]) {
  try {
    localStorage.setItem(CONTEXT_KEY, JSON.stringify(files));
  } catch {
    // ignore
  }
}

function getEnvStatus(): BootstrapData['envStatus'] {
  return {
    apify: { configured: false, actorId: 'apidojo/tweet-scraper' },
    gemini: { configured: Boolean(getBrowserGeminiKey()), model: GEMINI_MODEL_DEFAULT },
    anthropic: { configured: false, model: 'claude-sonnet-4-20250514' },
  };
}

function parseJsonSafe<T>(raw: string): T | null {
  const cleaned = raw.replace(/^```json\s*/i, '').replace(/```\s*$/i, '').trim();
  try {
    return JSON.parse(cleaned) as T;
  } catch {
    const m = cleaned.match(/\{[\s\S]*\}|\[[\s\S]*\]/);
    if (m) {
      try {
        return JSON.parse(m[0]) as T;
      } catch {
        return null;
      }
    }
    return null;
  }
}

async function callBrowserGemini<T>(system: string, user: string): Promise<T> {
  const key = getBrowserGeminiKey();
  if (!key) throw new Error('No Gemini API key set in browser');
  const url = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(GEMINI_MODEL_DEFAULT)}:generateContent?key=${encodeURIComponent(key)}`;
  const res = await fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      system_instruction: { parts: [{ text: system }] },
      contents: [{ role: 'user', parts: [{ text: user }] }],
      generationConfig: { responseMimeType: 'application/json' },
    }),
  });
  if (!res.ok) throw new Error(`Gemini error (${res.status})`);
  const data = await res.json();
  const txt = data?.candidates?.[0]?.content?.parts?.[0]?.text || '{}';
  const parsed = parseJsonSafe<T>(txt);
  if (!parsed) throw new Error('Gemini returned invalid JSON');
  return parsed;
}

function trimTweet(t: string, max = 280) {
  return t.length <= max ? t : `${t.slice(0, max - 1).trimEnd()}…`;
}

function localHooks(sourceText: string, format: string, feedback = ''): HookOption[] {
  const topic = sourceText.replace(/\s+/g, ' ').trim().split(/[.!?\n]/)[0].split(' ').slice(0, 8).join(' ') || 'AI-native workflows';
  const punch = /short|sharp|punch|savage/i.test(feedback) ? 'brutal' : 'simple';
  return [
    { id: 'h1', text: trimTweet(`This ${punch} workflow fixes ${topic} in 10 minutes. Save this:`), angle: 'Curiosity Loop', bestFor: 'bookmarks', length: 0 },
    { id: 'h2', text: trimTweet(`${topic} is about context files first and clever prompts second.`), angle: 'Contrarian Re-Frame', bestFor: 'quote-tweets', length: 0 },
    { id: 'h3', text: trimTweet(`I stopped guessing about ${topic}. Here's the exact loop I run now:`), angle: 'Habit Shift', bestFor: 'replies', length: 0 },
    { id: 'h4', text: trimTweet(`Why most builders get ${topic} backwards (and the 3-step fix):`), angle: 'Diagnostic Failure', bestFor: 'threads', length: 0 },
    { id: 'h5', text: trimTweet(`My ${topic} setup broke 3 times before it worked. Steal the fix:`), angle: 'Failure → Fix', bestFor: 'trust', length: 0 },
    { id: 'h6', text: trimTweet(`Everyone talks about tools for ${topic}. Nobody mentions the loop.`), angle: 'Comment-Gap', bestFor: 'differentiation', length: 0 },
    { id: 'h7', text: trimTweet(`From messy notes to a working ${topic} tool in one evening ($0):`), angle: 'Compression Proof', bestFor: 'impressions', length: 0 },
    { id: 'h8', text: trimTweet(`At 10 followers, you don't need hype. You need systems for ${topic}.`), angle: 'Cold-Start Honesty', bestFor: 'relatability', length: 0 },
    { id: 'h9', text: trimTweet(format === 'lead_magnet' ? `I packaged my ${topic} stack into 1 repo. Reply STACK and I'll DM it (follow first).` : `Save this 1-screen ${topic} card before building your next workflow:`), angle: format === 'lead_magnet' ? 'Lead Magnet' : 'Card Hook', bestFor: format === 'lead_magnet' ? 'replies' : 'dwell time', length: 0 },
    { id: 'h10', text: trimTweet(`Iteration velocity beats perfection on ${topic}. Can't stop thinking about this.`), angle: 'Moat Aphorism', bestFor: 'shares', length: 0 },
  ].map((h) => ({ ...h, length: h.text.length }));
}

export const staticApi = {
  async bootstrap(): Promise<BootstrapData> {
    return { ...loadState(), contextFiles: loadContext(), envStatus: getEnvStatus() };
  },

  async testSettings() {
    const key = getBrowserGeminiKey();
    let gemini = { ok: false, message: 'Paste a free Gemini API key above (stored in this browser only).' };
    if (key) {
      try {
        const r = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(GEMINI_MODEL_DEFAULT)}?key=${encodeURIComponent(key)}`);
        gemini = r.ok ? { ok: true, message: `Connected (${GEMINI_MODEL_DEFAULT})` } : { ok: false, message: `Gemini check failed (${r.status})` };
      } catch (e: any) {
        gemini = { ok: false, message: e.message };
      }
    }
    return {
      apify: { ok: false, message: 'Run locally with npm run dev for Apify scraping.' },
      gemini,
      anthropic: { ok: false, message: 'Run locally with .env for server-side Anthropic API.' },
      envStatus: getEnvStatus(),
    };
  },

  async addCreator(payload: { username: string; category: string; notes?: string }) {
    const s = loadState();
    const clean = payload.username.replace(/^@/, '').trim();
    const creator: Creator = {
      id: uid('cr'),
      username: clean,
      displayName: clean,
      category: payload.category,
      followers: 0,
      postsCount: 0,
      avgEngagement: 0,
      bio: 'Added in browser mode.',
      dataSource: 'manual',
      lastScrapedAt: null,
      notes: payload.notes || '',
    };
    s.creators.unshift(creator);
    saveState(s);
    return { creator, warning: 'Saved in browser storage. Run locally with APIFY_API_KEY for live follower scraping.' };
  },

  async scrapeCreator(_id: string): Promise<{ creator: Creator }> {
    throw new Error('Live Apify scraping requires running locally (npm run dev with APIFY_API_KEY).');
  },

  async deleteCreator(id: string) {
    const s = loadState();
    s.creators = s.creators.filter((c) => c.id !== id);
    saveState(s);
    return { ok: true };
  },

  async createConfig(payload: Partial<StudioConfig>) {
    const s = loadState();
    const config: StudioConfig = {
      id: uid('cfg'),
      name: payload.name || 'New Config',
      category: payload.category || 'AI Agents & DevTools',
      brandContext: payload.brandContext || '',
      icp: payload.icp || '',
      contentPillars: payload.contentPillars || [],
      analysisInstructions: payload.analysisInstructions || '',
      generationInstructions: payload.generationInstructions || '',
      ctaTemplates: payload.ctaTemplates || [],
      includeCtaRatio: payload.includeCtaRatio || '1 in 4 posts',
      updatedAt: new Date().toISOString(),
    };
    s.configs.push(config);
    saveState(s);
    return { config };
  },

  async updateConfig(id: string, payload: Partial<StudioConfig>) {
    const s = loadState();
    const idx = s.configs.findIndex((c) => c.id === id);
    if (idx === -1) throw new Error('Config not found');
    s.configs[idx] = { ...s.configs[idx], ...payload, id, updatedAt: new Date().toISOString() };
    saveState(s);
    return { config: s.configs[idx] };
  },

  async runPipeline(payload: { configId: string; postsPerCreator: number; topN: number; lookbackDays: number; maxCreators: number }) {
    const s = loadState();
    const cfg = s.configs.find((c) => c.id === payload.configId) || s.configs[0];
    const target = s.creators[0];
    const now = new Date().toISOString();
    const item: FeedItem = {
      id: uid('fd'),
      configId: cfg.id,
      runId: uid('run'),
      status: 'ready',
      dataSource: getBrowserGeminiKey() ? 'gemini_browser' : 'sample',
      createdAt: now,
      original: {
        username: target.username,
        displayName: target.displayName,
        text: `The biggest mistake in ${target.category} is optimizing tactics before fixing the feedback loop.`,
        views: Math.max(24000, target.avgEngagement * 180),
        likes: Math.max(420, target.avgEngagement * 2),
        reposts: 90,
        replies: 42,
        bookmarks: 510,
        visualType: 'infographic',
        visualSummary: `Sample benchmark pattern modeled on @${target.username}.`,
        commentsSample: ['What does a simple daily feedback loop actually look like?'],
      },
      analysis: {
        hookFormula: 'Diagnostic Re-Frame',
        structure: '1-line premise + 2-column contrast',
        engagementDriver: 'Bookmarks & quote-tweets',
        commentGap: 'Show a concrete $0 daily loop.',
      },
      remixed: {
        text: 'Most builders chase shiny tools before fixing their feedback loop.\n\nIf you can\'t see what worked yesterday, tomorrow is guesswork.',
        format: 'single',
        pillar: cfg.contentPillars[0] || 'AI-native coding workflows',
        visualType: 'infographic',
        visualTheme: 'light',
        visualCard: {
          eyebrow: `@21CCABBAGE · FROM @${target.username.toUpperCase()}`,
          title: 'Guessing vs Compounding on X',
          leftHeading: 'GUESSING',
          leftItems: ['Post random thoughts', 'Hope one hits', 'No context files'],
          rightHeading: 'COMPOUNDING',
          rightItems: ['Study proven hooks', 'Adapt to your ICP', 'Review analytics weekly'],
          footer: '21cabbagee.github.io',
        },
        ctaIncluded: false,
        rationale: 'Generated directly in browser mode.',
      },
    };
    const run: PipelineRun = {
      id: item.runId,
      configId: cfg.id,
      configName: cfg.name,
      postsPerCreator: payload.postsPerCreator,
      topN: payload.topN,
      lookbackDays: payload.lookbackDays,
      mode: 'browser_static',
      status: 'completed',
      creatorsProcessed: 1,
      itemsGenerated: 1,
      logs: [
        'Running on GitHub Pages (browser-only static mode).',
        `Loaded context pack for @21ccabbage and sampled @${target.username}.`,
        'Generated 1 side-by-side remix + PNG card.',
      ],
      startedAt: now,
      finishedAt: now,
    };
    s.feed.unshift(item);
    s.pipelineRuns.unshift(run);
    saveState(s);
    return { run, newItems: [item] };
  },

  async updateFeedItem(id: string, payload: { status?: string; remixedText?: string; visualTheme?: 'light' | 'dark' }) {
    const s = loadState();
    const item = s.feed.find((f) => f.id === id);
    if (!item) throw new Error('Feed item not found');
    if (payload.status) item.status = payload.status;
    if (payload.remixedText !== undefined) item.remixed.text = payload.remixedText;
    if (payload.visualTheme) item.remixed.visualTheme = payload.visualTheme;
    saveState(s);
    return { item };
  },

  async deleteFeedItem(id: string) {
    const s = loadState();
    s.feed = s.feed.filter((f) => f.id !== id);
    saveState(s);
    return { ok: true };
  },

  async promoteToDraft(id: string) {
    const s = loadState();
    const item = s.feed.find((f) => f.id === id);
    if (!item) throw new Error('Feed item not found');
    const kw = item.remixed.autoDmKeyword || '';
    const draft: DraftItem = {
      id: uid('dr'),
      text: item.remixed.text,
      tweets: [item.remixed.text],
      format: item.remixed.format,
      status: 'draft',
      scheduledFor: '',
      visualTheme: item.remixed.visualTheme,
      visualCard: item.remixed.visualCard,
      autoDm: {
        enabled: Boolean(kw),
        keyword: kw,
        followRequired: true,
        repliesOnly: true,
        retweetRequired: false,
        dmMessage: kw ? 'Hey! Here is the repo: https://github.com/21cabbagee/x-growth-studio' : '',
        mentionsDmInTweet: /\bdm\b/i.test(item.remixed.text),
        windowNote: 'At 10–500 followers, DM manually at $0.',
      },
      sourceFeedId: item.id,
      createdAt: new Date().toISOString(),
    };
    item.status = 'queued';
    s.drafts.unshift(draft);
    saveState(s);
    return { draft, item };
  },

  async generateHooks(payload: { sourceText: string; sourceType: string; format: string; feedback?: string; likedHooks?: string[] }) {
    if (getBrowserGeminiKey()) {
      try {
        const ctx = loadContext();
        const bundle = ctx.map((f) => `--- ${f.id} ---\n${f.content}`).join('\n');
        const out = await callBrowserGemini<{ hooks: HookOption[] }>(
          `You are the X post partner for @21ccabbage. Follow:\n${bundle}\nRespond ONLY with valid JSON.`,
          `Source (${payload.sourceType}, format ${payload.format}):\n"""${payload.sourceText}"""\n${payload.feedback ? `Feedback: ${payload.feedback}` : ''}\nReturn JSON: { "hooks": [ { "id": "h1", "text": "...", "angle": "...", "length": 80, "bestFor": "..." } ] } with 10 punchy hooks (<=280 chars).`
        );
        if (out.hooks?.length) {
          return {
            hooks: out.hooks.map((h, i) => ({ ...h, id: h.id || `h${i + 1}`, length: String(h.text).length })),
            engine: `gemini:${GEMINI_MODEL_DEFAULT} (browser)`,
          };
        }
      } catch (e: any) {
        return { hooks: localHooks(payload.sourceText, payload.format, payload.feedback), engine: 'local_template', warning: `Gemini browser call failed (${e.message}); used local templates.` };
      }
    }
    return { hooks: localHooks(payload.sourceText, payload.format, payload.feedback), engine: 'local_template (add free Gemini key in API Setup)' };
  },

  async expandPost(payload: { hook: string; sourceText: string; format: string; keyword?: string }) {
    if (getBrowserGeminiKey()) {
      try {
        const ctx = loadContext();
        const bundle = ctx.map((f) => `--- ${f.id} ---\n${f.content}`).join('\n');
        const out = await callBrowserGemini<{ tweets: string[]; suggestedVisualTheme: 'light' | 'dark'; card: VisualCardData }>(
          `You are the X post partner for @21ccabbage.\n${bundle}\nRespond ONLY with valid JSON.`,
          `Write a ${payload.format} post starting from hook: "${payload.hook}". Source: "${payload.sourceText}". ${payload.format === 'lead_magnet' ? `Keyword: ${payload.keyword || 'STACK'}. Explicitly say commenters will receive a DM & must follow.` : ''} Every tweet <=280 chars. Return JSON: { "tweets": ["..."], "suggestedVisualTheme": "light", "card": { "eyebrow": "...", "title": "...", "body": "...", "footer": "@21ccabbage" } }`
        );
        if (out.tweets?.length) return { ...out, engine: `gemini:${GEMINI_MODEL_DEFAULT} (browser)` };
      } catch (e: any) {
        return {
          tweets: [trimTweet(`${payload.hook}\n\n${payload.sourceText.slice(0, 140)}`)],
          suggestedVisualTheme: 'light' as const,
          card: { eyebrow: '@21CCABBAGE', title: payload.hook.slice(0, 60), body: payload.sourceText.slice(0, 260), footer: '21cabbagee.github.io' },
          engine: 'local_template',
          warning: `Gemini error (${e.message})`,
        };
      }
    }
    const kw = (payload.keyword || 'STACK').toUpperCase();
    const tweets =
      payload.format === 'thread'
        ? [
            trimTweet(`${payload.hook}\n\nQuick breakdown (no "Show more"):`),
            trimTweet(`1/ ${payload.sourceText.slice(0, 220)}`),
            trimTweet(`2/ Keep your rules in editable .md files and pair with a light-mode PNG card.`),
          ]
        : [
            trimTweet(
              payload.format === 'lead_magnet'
                ? `${payload.hook}\n\nReply ${kw} and I'll DM you the repo + setup files (follow so X lets me DM).`
                : `${payload.hook}\n\n• ${payload.sourceText.slice(0, 90)}\n• Put links in reply to stay algorithm-friendly.`
            ),
          ];
    return {
      tweets,
      suggestedVisualTheme: 'light' as const,
      card: {
        eyebrow: '@21CCABBAGE · CARD PREVIEW',
        title: payload.hook.slice(0, 64),
        body: payload.sourceText.slice(0, 260),
        footer: payload.format === 'lead_magnet' ? `Reply ${kw} → DM sent` : '21cabbagee.github.io',
      },
      engine: 'local_template',
    };
  },

  async saveContextFile(fileId: string, content: string) {
    const files = loadContext();
    const idx = files.findIndex((f) => f.id === fileId);
    if (idx === -1) throw new Error('File not found');
    if (files[idx].format === 'json') JSON.parse(content);
    files[idx] = { ...files[idx], content, updatedAt: new Date().toISOString(), bytes: content.length };
    saveContext(files);
    return { file: files[idx] };
  },

  async createDraft(payload: Partial<DraftItem>) {
    const s = loadState();
    const tweets = payload.tweets?.length ? payload.tweets : [payload.text || ''];
    const draft: DraftItem = {
      id: uid('dr'),
      text: tweets[0] || '',
      tweets,
      format: payload.format || 'single',
      status: payload.status || 'draft',
      scheduledFor: payload.scheduledFor || '',
      visualTheme: payload.visualTheme || 'light',
      visualCard: payload.visualCard || null,
      autoDm: payload.autoDm || {
        enabled: false,
        keyword: '',
        followRequired: true,
        repliesOnly: true,
        retweetRequired: false,
        dmMessage: '',
        mentionsDmInTweet: false,
        windowNote: 'Manual DMs at $0 (best at 10–500 followers).',
      },
      createdAt: new Date().toISOString(),
    };
    s.drafts.unshift(draft);
    saveState(s);
    return { draft };
  },

  async updateDraft(id: string, payload: Partial<DraftItem>) {
    const s = loadState();
    const idx = s.drafts.findIndex((d) => d.id === id);
    if (idx === -1) throw new Error('Draft not found');
    s.drafts[idx] = { ...s.drafts[idx], ...payload, id };
    saveState(s);
    return { draft: s.drafts[idx] };
  },

  async deleteDraft(id: string) {
    const s = loadState();
    s.drafts = s.drafts.filter((d) => d.id !== id);
    saveState(s);
    return { ok: true };
  },

  async addOwnPost(payload: Partial<OwnPost>) {
    const s = loadState();
    const post: OwnPost = {
      id: uid('own'),
      text: payload.text || '',
      postedAt: payload.postedAt || new Date().toISOString().slice(0, 10),
      views: Number(payload.views || 0),
      likes: Number(payload.likes || 0),
      replies: Number(payload.replies || 0),
      reposts: Number(payload.reposts || 0),
      bookmarks: Number(payload.bookmarks || 0),
      hasMedia: Boolean(payload.hasMedia),
      source: 'manual',
    };
    s.ownPosts.unshift(post);
    saveState(s);
    return { post };
  },

  async deleteOwnPost(id: string) {
    const s = loadState();
    s.ownPosts = s.ownPosts.filter((p) => p.id !== id);
    saveState(s);
    return { ok: true };
  },

  async analyzeOwnPosts() {
    const s = loadState();
    const analysis: OwnAnalysis = {
      summary: `Audited ${s.ownPosts.length} post(s) in browser mode. Real-room builder posts (#CodexBLR) + free artifact giveaways drive highest cold-start conversion.`,
      doubleDownOn: ['Specific builder counts & locations (#CodexBLR)', 'Light-mode prompt/comparison PNG cards', 'Lead magnets with manual DMs at $0'],
      dropOrFix: ['Avoid external links in the main tweet (reply link instead!)', 'Keep tweets <= 280 chars'],
      next3PostIdeas: ['Post your live GitHub Pages X Growth Studio as a STACK giveaway.', 'Write a 1-screen lesson from AI Builder Summit (Jan 8).', 'Share a real "broke on try #1 → fix" log.'],
      engine: getBrowserGeminiKey() ? `gemini:${GEMINI_MODEL_DEFAULT}` : 'local_template',
      analyzedAt: new Date().toISOString(),
    };
    s.ownAnalysis = analysis;
    saveState(s);
    return { analysis };
  },

  async updateGrowth(patch: Partial<GrowthLog> & { metaPatch?: Partial<BootstrapData['meta']> }) {
    const s = loadState();
    s.growthLog = { ...s.growthLog, ...patch };
    if (patch.metaPatch) s.meta = { ...s.meta, ...patch.metaPatch };
    saveState(s);
    return { growthLog: s.growthLog, meta: s.meta };
  },

  async addReplyTarget(payload: { username: string; tier: string; why: string; cadence: string }) {
    const s = loadState();
    const item = { id: uid('rt'), username: payload.username.replace(/^@/, ''), tier: payload.tier, why: payload.why, cadence: payload.cadence, status: 'active', lastEngagedAt: '' };
    s.replyTargets.unshift(item);
    saveState(s);
    return { item };
  },

  async updateReplyTarget(id: string, payload: Partial<BootstrapData['replyTargets'][number]>) {
    const s = loadState();
    const item = s.replyTargets.find((r) => r.id === id);
    if (!item) throw new Error('Target not found');
    Object.assign(item, payload);
    saveState(s);
    return { item };
  },

  async deleteReplyTarget(id: string) {
    const s = loadState();
    s.replyTargets = s.replyTargets.filter((r) => r.id !== id);
    saveState(s);
    return { ok: true };
  },

  async addCommentGap(payload: { sourceCreator: string; topic: string; unansweredQuestion: string; opportunityAngle: string }) {
    const s = loadState();
    const item = { id: uid('cg'), ...payload, status: 'open' };
    s.commentGaps.unshift(item);
    saveState(s);
    return { item };
  },

  async updateCommentGap(id: string, payload: Partial<BootstrapData['commentGaps'][number]>) {
    const s = loadState();
    const item = s.commentGaps.find((g) => g.id === id);
    if (!item) throw new Error('Gap not found');
    Object.assign(item, payload);
    saveState(s);
    return { item };
  },

  async deleteCommentGap(id: string) {
    const s = loadState();
    s.commentGaps = s.commentGaps.filter((g) => g.id !== id);
    saveState(s);
    return { ok: true };
  },

  async importBrandUrl(url: string) {
    return { url, title: 'Imported URL (browser mode)', description: 'Paste your bio/highlights directly when running on GitHub Pages.', preview: url };
  },

  async generateReplies(payload: { targetPost: string; targetAuthor?: string; goal?: string }) {
    const topic = payload.targetPost.replace(/\s+/g, ' ').trim().split(/[.!?\n]/)[0].split(' ').slice(0, 7).join(' ') || 'this';
    const local = (): ReplyOption[] =>
      [
        { id: 'r1', style: 'Builder Experience', text: trimTweet(`Ran into this exact thing with ${topic} — keeping rules in plain .md context files stopped the drift for us.`, 260), whyItWorks: 'Adds real builder proof.', length: 0 },
        { id: 'r2', style: 'Respectful Nuance', text: trimTweet(`Mostly agree, though ${topic} tends to fail more from missing feedback loops than from the tool itself.`, 260), whyItWorks: 'Invites genuine debate.', length: 0 },
        { id: 'r3', style: 'Tactical Add-On', text: trimTweet(`Tiny fix that helped us here: log failure cases into 1 JSON file before rewriting the whole workflow.`, 260), whyItWorks: 'Save-worthy tactical note.', length: 0 },
        { id: 'r4', style: 'Thread Question', text: trimTweet(`Curious how you evaluate ${topic} once it's live — manual checks or an automated eval loop?`, 260), whyItWorks: 'Sparks replies & thread reach.', length: 0 },
        { id: 'r5', style: 'Trend → Niche Bridge', text: trimTweet(`Seeing the exact same shift toward AI-native local workflows across builders in Bengaluru (#CodexBLR).`, 260), whyItWorks: 'Reinforces niche + AI SEO terms.', length: 0 },
      ].map((r) => ({ ...r, length: r.text.length }));

    if (getBrowserGeminiKey()) {
      try {
        const ctx = loadContext();
        const bundle = ctx.map((f) => `--- ${f.id} ---\n${f.content}`).join('\n');
        const out = await callBrowserGemini<{ replies: ReplyOption[] }>(
          `Write high-signal non-spam X replies for @21ccabbage. Ban "W post", "banger", "GGs". Every reply <=260 chars.\n${bundle}\nRespond ONLY with valid JSON.`,
          `Target author: ${payload.targetAuthor || 'builder'}\nTarget tweet:\n"""${payload.targetPost}"""\nGoal: ${payload.goal || 'spark_conversation'}\nReturn JSON: { "replies": [ { "id": "r1", "text": "...", "style": "...", "length": 120, "whyItWorks": "..." } ] } with 5 distinct replies.`
        );
        if (out.replies?.length) {
          return {
            replies: out.replies.map((r, i) => ({ ...r, id: r.id || `r${i + 1}`, length: String(r.text).length })),
            engine: `gemini:${GEMINI_MODEL_DEFAULT} (browser)`,
          };
        }
      } catch (e: any) {
        return { replies: local(), engine: 'local_template', warning: `Gemini error (${e.message})` };
      }
    }
    return { replies: local(), engine: 'local_template (add free Gemini key in API Setup)' };
  },

  async getTechTwitter(): Promise<TechTwitterEdition> {
    const base = import.meta.env.BASE_URL || '/';
    const res = await fetch(`${base}techtwitter-latest.json?t=${Date.now()}`);
    if (!res.ok) throw new Error('Could not load daily TechTwitter IO snapshot.');
    return (await res.json()) as TechTwitterEdition;
  },

  async sendCommand(message: string) {
    if (/hook|write|tweet|post/i.test(message)) {
      const hooks = localHooks(message, 'single');
      return { action: 'hooks', navigateTab: 'studio', prefillText: message, hooks, reply: `Generated 10 hooks for "${message}".` };
    }
    return { action: 'help', reply: 'Try: "write 10 hooks about Codex meetup BLR" or use the tabs above.' };
  },
};
