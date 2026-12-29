// Real Anthropic Claude API integration for analysis, remixing, and Hybrid Method writing.

async function callClaude({ system, user, maxTokens = 1600 }) {
  const apiKey = process.env.ANTHROPIC_API_KEY?.trim();
  if (!apiKey) {
    throw new Error('ANTHROPIC_API_KEY is not configured in .env');
  }
  const model = process.env.ANTHROPIC_MODEL || 'claude-sonnet-4-20250514';

  const res = await fetch('https://api.anthropic.com/v1/messages', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'x-api-key': apiKey,
      'anthropic-version': '2023-06-01',
    },
    body: JSON.stringify({
      model,
      max_tokens: maxTokens,
      system,
      messages: [{ role: 'user', content: user }],
    }),
  });

  if (!res.ok) {
    const errText = await res.text().catch(() => '');
    throw new Error(`Anthropic request failed (${res.status}): ${errText.slice(0, 300)}`);
  }

  const data = await res.json();
  const text = (data.content || [])
    .filter((c) => c.type === 'text')
    .map((c) => c.text)
    .join('\n')
    .trim();
  return { text, model };
}

function parseJsonSafe(raw, fallback) {
  const trimmed = raw.replace(/^```json\s*/i, '').replace(/```\s*$/i, '').trim();
  try {
    return JSON.parse(trimmed);
  } catch {
    const match = trimmed.match(/\{[\s\S]*\}|\[[\s\S]*\]/);
    if (match) {
      try {
        return JSON.parse(match[0]);
      } catch {
        return fallback;
      }
    }
    return fallback;
  }
}

export async function remixPostWithClaude({ original, config, contextBundle, visualAnalysis }) {
  const system = `You are the ghostwriter and growth strategist for @21ccabbage.
Strictly follow these context files:
--- BRAND DNA ---
${contextBundle['brand-dna.md']}
--- WRITING PRINCIPLES ---
${contextBundle['writing-principles.md']}
--- COPY PRINCIPLES JSON ---
${contextBundle['copy-principles.json']}
--- LEAD MAGNET PRINCIPLES ---
${contextBundle['lead-magnet-principles.md']}
Respond ONLY with valid JSON.`;

  const user = `Analyze this viral competitor tweet and create an original niche-adapted remix.

COMPETITOR: @${original.username}
TWEET: ${original.text}
VISUAL ANALYSIS: ${JSON.stringify(visualAnalysis || {})}
CONFIG ANALYSIS INSTRUCTIONS: ${config.analysisInstructions}
CONFIG GENERATION INSTRUCTIONS: ${config.generationInstructions}
CTAs: ${(config.ctaTemplates || []).join(' | ')}

Return JSON with shape:
{
  "analysis": {
    "hookFormula": "...",
    "structure": "...",
    "engagementDriver": "...",
    "commentGap": "..."
  },
  "remixed": {
    "text": "...",
    "format": "single" | "lead_magnet",
    "pillar": "...",
    "visualType": "infographic" | "prompt_card" | "personal" | "text",
    "visualTheme": "light" | "dark",
    "visualCard": {
      "eyebrow": "...",
      "title": "...",
      "leftHeading": "...",
      "leftItems": ["...", "...", "..."],
      "rightHeading": "...",
      "rightItems": ["...", "...", "..."],
      "body": "...",
      "footer": "@21ccabbage · 21cabbagee.github.io"
    },
    "ctaIncluded": boolean,
    "autoDmKeyword": "",
    "rationale": "..."
  }
}`;

  const { text, model } = await callClaude({ system, user, maxTokens: 1500 });
  const parsed = parseJsonSafe(text, null);
  if (!parsed || !parsed.remixed?.text) {
    throw new Error('Claude returned invalid JSON for remix');
  }
  return { ...parsed, engine: `anthropic:${model}` };
}

export async function generateHooksWithClaude({ sourceText, sourceType, format, feedback, likedHooks, contextBundle }) {
  const system = `You are the Hybrid Method X post partner for @21ccabbage.
--- BRAND DNA ---
${contextBundle['brand-dna.md']}
--- VIRAL EXAMPLES ---
${contextBundle['viral-examples.md']}
--- WRITING PRINCIPLES ---
${contextBundle['writing-principles.md']}
--- COPY PRINCIPLES JSON ---
${contextBundle['copy-principles.json']}
Respond ONLY with valid JSON.`;

  const user = `Source type: ${sourceType}
Desired format: ${format}
Raw input/idea:
"""
${sourceText}
"""
${likedHooks?.length ? `Hooks user liked so far:\n${likedHooks.map((h, i) => `${i + 1}. ${h}`).join('\n')}` : ''}
${feedback ? `User iteration feedback:\n"${feedback}"` : ''}

Generate 10 distinct curiosity-loop opening hooks tailored to @21ccabbage.
Every hook must be punchy, avoid AI slop words, and fit comfortably inside 280 chars (target <= 120 chars for opening lines).
Return JSON: { "hooks": [ { "id": "h1", "text": "...", "angle": "...", "length": 82, "bestFor": "..." } ] }`;

  const { text, model } = await callClaude({ system, user, maxTokens: 1400 });
  const parsed = parseJsonSafe(text, null);
  if (!parsed?.hooks?.length) throw new Error('Claude returned invalid hooks JSON');
  return { hooks: parsed.hooks, engine: `anthropic:${model}` };
}

export async function expandPostWithClaude({ hook, sourceText, format, keyword, contextBundle }) {
  const system = `You are the Hybrid Method X post partner for @21ccabbage.
--- BRAND DNA ---
${contextBundle['brand-dna.md']}
--- WRITING PRINCIPLES ---
${contextBundle['writing-principles.md']}
--- LEAD MAGNET PRINCIPLES ---
${contextBundle['lead-magnet-principles.md']}
Respond ONLY with valid JSON.`;

  const user = `Write the full ${format} post starting from this chosen hook:
HOOK: "${hook}"
RAW SOURCE CONTEXT:
"""
${sourceText}
"""
${format === 'lead_magnet' ? `Lead magnet trigger keyword: ${keyword || 'STACK'}. Explicitly disclose that commenters will receive a DM and must follow so X allows the DM.` : ''}
STRICT RULE: Every tweet in the "tweets" array must be <= 280 characters so readers never click "Show more".
Also suggest a matching light-mode or dark-mode visual card snippet.
Return JSON:
{
  "tweets": ["..."],
  "suggestedVisualTheme": "light" | "dark",
  "card": {
    "eyebrow": "...",
    "title": "...",
    "body": "...",
    "footer": "@21ccabbage"
  }
}`;

  const { text, model } = await callClaude({ system, user, maxTokens: 1400 });
  const parsed = parseJsonSafe(text, null);
  if (!parsed?.tweets?.length) throw new Error('Claude returned invalid post JSON');
  return { ...parsed, engine: `anthropic:${model}` };
}

export async function analyzeOwnPerformanceWithClaude({ ownPosts, contextBundle }) {
  const system = `You are an X growth analyst auditing @21ccabbage's recent posts.
Context: ${contextBundle['brand-dna.md']}
Respond ONLY with valid JSON.`;

  const user = `Analyze these recent posts from @21ccabbage and return practical takeaways:
${JSON.stringify(ownPosts, null, 2)}

Return JSON:
{
  "summary": "...",
  "doubleDownOn": ["...", "..."],
  "dropOrFix": ["...", "..."],
  "next3PostIdeas": ["...", "...", "..."]
}`;

  const { text, model } = await callClaude({ system, user, maxTokens: 1000 });
  const parsed = parseJsonSafe(text, null);
  if (!parsed?.summary) throw new Error('Claude returned invalid analytics JSON');
  return { ...parsed, engine: `anthropic:${model}`, analyzedAt: new Date().toISOString() };
}

export async function testAnthropicConnection() {
  const apiKey = process.env.ANTHROPIC_API_KEY?.trim();
  if (!apiKey) return { ok: false, message: 'ANTHROPIC_API_KEY not set in .env' };
  try {
    const { model } = await callClaude({
      system: 'Reply with OK',
      user: 'Ping',
      maxTokens: 10,
    });
    return { ok: true, message: `Connected (${model})` };
  } catch (err) {
    return { ok: false, message: err.message };
  }
}
