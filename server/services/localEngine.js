// Deterministic local synthesis engine used when paid API keys aren't added yet.
// Reads the real @21ccabbage Brand DNA & copy principles so every workflow is genuinely interactive out of the box.

function extractTopic(rawText = '') {
  const clean = rawText
    .replace(/https?:\/\/\S+/g, '')
    .replace(/\s+/g, ' ')
    .trim();
  if (!clean) return 'AI-native coding workflows';
  const firstSentence = clean.split(/[.!?\n]/)[0].trim();
  const words = firstSentence.split(/\s+/).slice(0, 8).join(' ');
  return words.length > 52 ? `${words.slice(0, 52).trim()}…` : words;
}

function extractKeyPoints(rawText = '') {
  const lines = rawText
    .split(/\n+/)
    .map((l) => l.replace(/^[-*•\d.)]+\s*/, '').trim())
    .filter((l) => l.length > 12 && l.length < 180);
  if (lines.length >= 3) return lines.slice(0, 3);
  const sentences = rawText
    .split(/(?<=[.!?])\s+/)
    .map((s) => s.trim())
    .filter((s) => s.length > 12);
  if (sentences.length >= 2) return sentences.slice(0, 3);
  return [
    'Start with 1 real daily bottleneck instead of a flashy demo.',
    'Put your voice, rules, and examples in editable .md files.',
    'Ship fast, check what breaks, and tighten the loop daily.',
  ];
}

function trimTweet(text, limit = 280) {
  if (text.length <= limit) return text;
  return `${text.slice(0, limit - 1).trimEnd()}…`;
}

export function generateHooksLocal({ sourceText, sourceType = 'raw_idea', format = 'single', feedback = '', likedHooks = [] }) {
  const topic = extractTopic(sourceText);
  const punchNote = feedback ? ` (${feedback.slice(0, 28).trim()})` : '';
  const verbBoost = /savage|brutal|sharp|punch|short/i.test(feedback) ? 'brutal' : 'simple';

  const hooks = [
    {
      id: 'h1',
      text: trimTweet(`This ${verbBoost} workflow fixes ${topic} in under 10 minutes. Save this:`),
      angle: 'Curiosity Loop + Artifact',
      bestFor: 'bookmarks & image zoom',
    },
    {
      id: 'h2',
      text: trimTweet(`${topic} is about clear context first and clever prompts second.`),
      angle: 'Contrarian Re-Frame',
      bestFor: 'quote-tweets',
    },
    {
      id: 'h3',
      text: trimTweet(`I stopped guessing about ${topic}. Here's the exact loop I run now:`),
      angle: 'Habit Shift',
      bestFor: 'trust & replies',
    },
    {
      id: 'h4',
      text: trimTweet(`Why most builders get ${topic} backwards (and the 3-step fix):`),
      angle: 'Diagnostic Failure',
      bestFor: 'threads & saves',
    },
    {
      id: 'h5',
      text: trimTweet(`From ${sourceType === 'reddit' ? 'a buried Reddit thread' : sourceType === 'youtube' ? 'a 20-min video' : 'a messy note'} to a working system on ${topic}:`),
      angle: 'Compression Proof',
      bestFor: 'impressions',
    },
    {
      id: 'h6',
      text: trimTweet(`Everyone talks about tools for ${topic}. Nobody in the replies talks about the feedback loop.`),
      angle: 'Comment-Gap Counter-Take',
      bestFor: 'differentiation',
    },
    {
      id: 'h7',
      text: trimTweet(`My ${topic} setup broke 3 times before it worked. Steal the 10-line fix:`),
      angle: 'Failure → Fix Story',
      bestFor: 'authenticity & saves',
    },
    {
      id: 'h8',
      text: trimTweet(`At 10 followers, you don't need hype. You need repeatable systems for ${topic}.`),
      angle: 'Stage-Honest Manifesto',
      bestFor: 'cold-start relatability',
    },
    {
      id: 'h9',
      text: trimTweet(
        format === 'lead_magnet'
          ? `I packaged my full ${topic} setup into 1 local folder. Reply STACK and I'll DM it (follow first).`
          : `Steal this 1-screen ${topic} card before you build your next workflow:`
      ),
      angle: format === 'lead_magnet' ? 'Lead Magnet Giveaway' : 'High-Contrast Card Hook',
      bestFor: format === 'lead_magnet' ? 'reply spike & DMs' : 'mobile dwell time',
    },
    {
      id: 'h10',
      text: trimTweet(`Testing velocity beats perfection on ${topic}. Can't stop thinking about this.`),
      angle: 'Moat Aphorism',
      bestFor: 'shares & replies',
    },
  ].map((h, i) => ({
    ...h,
    text: likedHooks.length && i < 2 ? trimTweet(h.text.replace(/\.$/, '') + punchNote + '.') : h.text,
    length: h.text.length,
  }));

  return { hooks, engine: 'local_template' };
}

export function expandPostLocal({ hook, sourceText, format = 'single', keyword = 'STACK' }) {
  const points = extractKeyPoints(sourceText);
  const topic = extractTopic(sourceText);
  const cleanHook = (hook || `${topic} is about systems first and luck second.`).trim();
  const safeKeyword = (keyword || 'STACK').toUpperCase().replace(/[^A-Z0-9_]/g, '') || 'STACK';

  let tweets = [];
  if (format === 'lead_magnet') {
    const t = `${cleanHook}\n\nInside:\n• ${points[0].slice(0, 48)}\n• Editable .md + JSON rules\n• Local dashboard\n\nReply ${safeKeyword} and I'll DM the link (follow so X lets me send it).`;
    tweets = [trimTweet(t, 280)];
  } else if (format === 'thread') {
    tweets = [
      trimTweet(`${cleanHook}\n\nQuick 4-post breakdown (each fits cleanly without "Show more"):`, 280),
      trimTweet(`1/ The mistake:\n\n${points[0]}`, 280),
      trimTweet(`2/ What changed:\n\n${points[1] || 'Put your examples, voice rules, and constraints inside plain context files.'}`, 280),
      trimTweet(`3/ The playbook:\n\n${points[2] || 'Test 10 hooks, keep the sharpest 2, ship daily with a high-contrast visual card.'}\n\nMore builds: 21cabbagee.github.io`, 280),
    ];
  } else {
    tweets = [trimTweet(`${cleanHook}\n\n• ${points[0].slice(0, 68)}\n• ${(points[1] || 'Edit rules in plain .md files').slice(0, 68)}\n\nFull trail: 21cabbagee.github.io`, 280)];
  }

  return {
    tweets,
    suggestedVisualTheme: format === 'lead_magnet' ? 'light' : 'light',
    card: {
      eyebrow: `${format === 'lead_magnet' ? safeKeyword + ' · ' : ''}@21CCABBAGE · PROMPT / FRAMEWORK`,
      title: topic.charAt(0).toUpperCase() + topic.slice(1),
      body: points.map((p, idx) => `${idx + 1}. ${p}`).join('\n\n'),
      footer:
        format === 'lead_magnet'
          ? `Reply ${safeKeyword} → DM sent · follow required`
          : '21cabbagee.github.io · Save this card',
    },
    engine: 'local_template',
  };
}

export function remixPostLocal({ creator, config, index = 0 }) {
  const templates = [
    {
      originalText: `The biggest mistake in ${creator.category} is optimizing tactics before fixing the feedback loop.`,
      hookFormula: 'Diagnostic Re-Frame',
      structure: 'Bold 1-line premise + 2 concrete contrasts + takeaway.',
      engagementDriver: 'Bookmarks & quote-tweets from practitioners.',
      commentGap: 'Readers ask what a lightweight daily feedback loop actually looks like.',
      remixedText: `Most builders chase shiny AI tools before fixing their feedback loop.\n\nIf you can't see what worked yesterday, tomorrow is guesswork.\n\n(Built a local dashboard for @21ccabbage to track this weekly.)`,
      visualType: 'infographic',
      visualTheme: 'light',
      visualCard: {
        eyebrow: `@21CCABBAGE · REMIXED FROM @${creator.username.toUpperCase()}`,
        title: 'Guessing vs Compounding on X',
        leftHeading: 'GUESSING',
        leftItems: ['Post random thoughts', 'Hope one goes viral', 'No context files'],
        rightHeading: 'COMPOUNDING',
        rightItems: ['Track proven competitor hooks', 'Remix for your own ICP', 'Review analytics weekly'],
        footer: '21cabbagee.github.io',
      },
    },
    {
      originalText: `If you want faster growth in ${creator.category}, document 3 real lessons every week instead of writing generic advice.`,
      hookFormula: 'Proof-First Habit',
      structure: 'Simple directive + contrast ("instead of").',
      engagementDriver: 'Relatable & immediately actionable.',
      commentGap: 'Devs ask how to capture raw lessons quickly before forgetting them.',
      remixedText: `3 raw logs beat 10 polished AI-written threads.\n\nKeep a scratchpad of:\n• 1 bug that wrecked your evening\n• 1 prompt/file that actually worked\n• 1 lesson from another builder\n\nPaste → 10 hooks → ship.`,
      visualType: 'prompt_card',
      visualTheme: 'light',
      visualCard: {
        eyebrow: 'WEEKLY CAPTURE NOTE · LIGHT CARD',
        title: 'The 3-line @21ccabbage content loop',
        body: `1. What broke on try #1?\n   → exact error + 10-line fix\n\n2. What tool/config saved an hour?\n   → screenshot the actual .md / .json\n\n3. What question kept popping in replies?\n   → write tomorrow's post about it`,
        footer: 'High-contrast card pops on X dark mode',
      },
    },
    {
      originalText: `People underestimate how fast a small ${creator.category} niche rewards consistency + one sharp CTA.`,
      hookFormula: 'Underestimated Lever',
      structure: 'Short observation + quiet CTA reminder.',
      engagementDriver: 'High replies from fellow small creators.',
      commentGap: 'Builders struggle to write CTAs that don\'t feel salesy.',
      remixedText: `Helpful content gets views.\nHelpful content + 1 clear CTA builds leverage.\n\nAt 10–500 followers, your CTA doesn't need to be a pitch.\n\nJust offer a real repo, checklist, or `.concat('`context/` folder people actually want.'),
      visualType: 'text',
      visualTheme: 'dark',
      visualCard: null,
    },
  ];

  const tpl = templates[index % templates.length];
  return {
    dataSource: 'sample_remix',
    original: {
      username: creator.username,
      displayName: creator.displayName,
      text: tpl.originalText,
      views: Math.max(24000, creator.avgEngagement * 180),
      likes: Math.max(420, creator.avgEngagement * 2),
      reposts: Math.max(65, Math.round(creator.avgEngagement * 0.4)),
      replies: Math.max(38, Math.round(creator.avgEngagement * 0.25)),
      bookmarks: Math.max(510, creator.avgEngagement * 3),
      visualType: tpl.visualType,
      visualSummary: `Sample pattern modeled on @${creator.username} (${creator.category}). Connect APIFY_API_KEY for live tweets.`,
      commentsSample: [
        tpl.commentGap,
        'Can you share the exact template?',
      ],
    },
    analysis: {
      hookFormula: tpl.hookFormula,
      structure: tpl.structure,
      engagementDriver: tpl.engagementDriver,
      commentGap: tpl.commentGap,
    },
    remixed: {
      text: trimTweet(tpl.remixedText, 280),
      format: 'single',
      pillar: config?.contentPillars?.[index % (config?.contentPillars?.length || 1)] || 'AI-native coding workflows',
      visualType: tpl.visualType,
      visualTheme: tpl.visualTheme,
      visualCard: tpl.visualCard,
      ctaIncluded: index % 3 === 2,
      rationale: `Remixed with Local Template Engine for ${config?.name || 'primary config'}. Add ANTHROPIC_API_KEY for live Claude copywriting.`,
    },
  };
}

export function generateRepliesLocal({ targetPost = '', targetAuthor = '' }) {
  const topic = extractTopic(targetPost);
  const who = targetAuthor ? `@${targetAuthor.replace(/^@/, '')}` : 'builders';
  const replies = [
    {
      id: 'r1',
      style: 'Builder Experience',
      text: trimTweet(`Saw this exact pattern with ${topic} — most setups look clean on day 1 until context drifts. Moving rules into editable .md files fixed it for us.`, 260),
      whyItWorks: 'Adds real first-hand proof instead of empty agreement.',
    },
    {
      id: 'r2',
      style: 'Respectful Nuance',
      text: trimTweet(`Mostly agree, though for small teams ${topic} breaks less from bad prompts and more from zero feedback loops after shipping.`, 260),
      whyItWorks: 'Sparks a thoughtful back-and-forth without being combative.',
    },
    {
      id: 'r3',
      style: 'Tactical Add-On',
      text: trimTweet(`One tiny tweak that helped with ${topic}: log every failure case straight into a single JSON file before tweaking the model or prompt.`, 260),
      whyItWorks: 'Gives other readers in the thread a save-worthy tip.',
    },
    {
      id: 'r4',
      style: 'Thread-Starting Question',
      text: trimTweet(`Curious how you're measuring this in practice — are you checking ${topic} manually each week or automating the eval loop?`, 260),
      whyItWorks: `Invites ${who} or fellow commenters to reply (algorithm boost).`,
    },
    {
      id: 'r5',
      style: 'Trend → Niche Bridge',
      text: trimTweet(`This is why the shift toward AI-native local workflows feels real right now — saw the same conversation with 70+ builders at #CodexBLR.`, 260),
      whyItWorks: 'Bridges the thread directly to @21ccabbage\'s core niche + AI SEO terms.',
    },
  ].map((r) => ({ ...r, length: r.text.length }));
  return { replies, engine: 'local_template' };
}

export function analyzeOwnPerformanceLocal(ownPosts = []) {
  const totalViews = ownPosts.reduce((s, p) => s + Number(p.views || 0), 0);
  const withMedia = ownPosts.filter((p) => p.hasMedia).length;
  return {
    summary:
      totalViews > 0
        ? `Analyzed ${ownPosts.length} post(s) totaling ${totalViews.toLocaleString()} views (${withMedia} with visuals). Specific builder stories & local room proof (#CodexBLR) outperform generic statements.`
        : `Loaded ${ownPosts.length} post(s) including your Dec 28 #CodexBLR meetup recap. Add view/like counts or connect APIFY_API_KEY to rank real engagement drivers.`,
    doubleDownOn: [
      'Real-room proof posts (number of builders + location + tagged peers like @tushaarmehtaa).',
      'Concrete artifact giveaways (`.md` context packs & GitHub repos with comment-keyword DMs).',
      'Light-background prompt/comparison cards that stand out on X dark mode.',
    ],
    dropOrFix: [
      'Avoid vague announcements without a curiosity hook in line 1.',
      'Keep every standalone post & thread tweet <= 280 chars so readers never hit "Show more".',
      'Pair every original post with 3–5 early replies on larger accounts in your reply-target list.',
    ],
    next3PostIdeas: [
      'Post a light-mode screenshot card of your `./context/` folder tree + "Reply STACK" Auto-DM lead magnet.',
      'Write a sharp breakdown of 1 thing you learned at AI Builder Summit (Jan 8, BIEC Bengaluru).',
      'Share a real "broke on try #1 → 10-line fix" story from GSoC/Samsung/weekend agent building.',
    ],
    engine: 'local_template',
    analyzedAt: new Date().toISOString(),
  };
}
