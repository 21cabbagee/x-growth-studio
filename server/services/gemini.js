// Real Gemini API integration for visual analysis of competitor images/infographics.
// Real Gemini API integration (free tier via Google AI Studio).
// Handles BOTH visual analysis of competitor images AND $0 text/hook/remix generation when ANTHROPIC_API_KEY isn't set.

function parseJsonSafe(raw, fallback) {
  const trimmed = String(raw || '').replace(/^```json\s*/i, '').replace(/```\s*$/i, '').trim();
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

async function callGeminiJson({ system, user, modelOverride }) {
  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (!apiKey) {
    throw new Error('GEMINI_API_KEY is not configured in .env');
  }
  const model = modelOverride || process.env.GEMINI_MODEL || 'gemini-3.5-flash-lite';
  const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent?key=${encodeURIComponent(apiKey)}`;

  const res = await fetch(endpoint, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      system_instruction: system ? { parts: [{ text: system }] } : undefined,
      contents: [{ role: 'user', parts: [{ text: user }] }],
      generationConfig: { responseMimeType: 'application/json' },
    }),
  });

  if (!res.ok) {
    const errText = await res.text().catch(() => '');
    throw new Error(`Gemini request failed (${res.status}): ${errText.slice(0, 250)}`);
  }

  const data = await res.json();
  const rawText = data?.candidates?.[0]?.content?.parts?.[0]?.text || '{}';
  return { data: parseJsonSafe(rawText, null), rawText, model };
}

export async function remixPostWithGemini({ original, config, contextBundle, visualAnalysis }) {
  const system = `You are the ghostwriter and growth strategist for @21ccabbage.
Follow these context files strictly:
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

Return JSON:
{
  "analysis": { "hookFormula": "...", "structure": "...", "engagementDriver": "...", "commentGap": "..." },
  "remixed": {
    "text": "...",
    "format": "single",
    "pillar": "...",
    "visualType": "infographic",
    "visualTheme": "light",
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
    "ctaIncluded": false,
    "autoDmKeyword": "",
    "rationale": "..."
  }
}`;

  const { data, model } = await callGeminiJson({ system, user });
  if (!data?.remixed?.text) throw new Error('Gemini returned invalid JSON for remix');
  return { ...data, engine: `gemini:${model}` };
}

export async function generateHooksWithGemini({ sourceText, sourceType, format, feedback, likedHooks, contextBundle }) {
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
Raw input:
"""
${sourceText}
"""
${likedHooks?.length ? `Hooks liked so far:\n${likedHooks.map((h, i) => `${i + 1}. ${h}`).join('\n')}` : ''}
${feedback ? `Iteration feedback: "${feedback}"` : ''}

Generate 10 distinct curiosity-loop opening hooks tailored to @21ccabbage. Avoid AI slop words. Keep each hook <= 280 chars (target <= 120 chars).
Return JSON: { "hooks": [ { "id": "h1", "text": "...", "angle": "...", "length": 82, "bestFor": "..." } ] }`;

  const { data, model } = await callGeminiJson({ system, user });
  if (!data?.hooks?.length) throw new Error('Gemini returned invalid hooks JSON');
  return { hooks: data.hooks.map((h, i) => ({ ...h, id: h.id || `h${i + 1}`, length: String(h.text || '').length })), engine: `gemini:${model}` };
}

export async function expandPostWithGemini({ hook, sourceText, format, keyword, contextBundle }) {
  const system = `You are the Hybrid Method X post partner for @21ccabbage.
--- BRAND DNA ---
${contextBundle['brand-dna.md']}
--- WRITING PRINCIPLES ---
${contextBundle['writing-principles.md']}
--- LEAD MAGNET PRINCIPLES ---
${contextBundle['lead-magnet-principles.md']}
Respond ONLY with valid JSON.`;

  const user = `Write the full ${format} post starting from:
HOOK: "${hook}"
SOURCE:
"""
${sourceText}
"""
${format === 'lead_magnet' ? `Trigger keyword: ${keyword || 'STACK'}. Explicitly mention commenters will receive a DM and must follow so X lets you DM.` : ''}
STRICT RULE: Every tweet in "tweets" must be <= 280 characters.
Return JSON:
{
  "tweets": ["..."],
  "suggestedVisualTheme": "light",
  "card": { "eyebrow": "...", "title": "...", "body": "...", "footer": "@21ccabbage" }
}`;

  const { data, model } = await callGeminiJson({ system, user });
  if (!data?.tweets?.length) throw new Error('Gemini returned invalid post JSON');
  return { ...data, engine: `gemini:${model}` };
}

export async function analyzeOwnPerformanceWithGemini({ ownPosts, contextBundle }) {
  const system = `You are an X growth analyst auditing @21ccabbage's posts. Context:\n${contextBundle['brand-dna.md']}\nRespond ONLY with valid JSON.`;
  const user = `Analyze these posts:\n${JSON.stringify(ownPosts, null, 2)}\nReturn JSON: { "summary": "...", "doubleDownOn": ["..."], "dropOrFix": ["..."], "next3PostIdeas": ["...", "...", "..."] }`;
  const { data, model } = await callGeminiJson({ system, user });
  if (!data?.summary) throw new Error('Gemini returned invalid analytics JSON');
  return { ...data, engine: `gemini:${model}`, analyzedAt: new Date().toISOString() };
}

export async function generateRepliesWithGemini({ targetPost, targetAuthor = '', goal = 'spark_conversation', contextBundle }) {
  const system = `You write high-signal, non-spammy X replies for @21ccabbage.
--- BRAND DNA ---
${contextBundle['brand-dna.md']}
--- WRITING PRINCIPLES ---
${contextBundle['writing-principles.md']}
HARD BANS: Never write "W post", "banger", "GGs", "100%", "so true", or generic sycophantic praise.
Every reply must add genuine engineering insight, a sharp counter-angle, or a real question that invites the OP or other readers to reply back.
Keep every reply <= 260 characters. Respond ONLY with valid JSON.`;

  const user = `Target author: ${targetAuthor || 'peer/larger builder'}
Target tweet:
"""
${targetPost}
"""
Goal: ${goal}

Write 5 distinct thoughtful replies using these styles:
1. Concrete experience / builder insight
2. Respectful contrarian nuance
3. Specific tactical add-on
4. Smart thread-starting question
5. Trend-to-niche bridge (subtle tie to AI-native workflows/agents)

Return JSON: { "replies": [ { "id": "r1", "text": "...", "style": "...", "length": 120, "whyItWorks": "..." } ] }`;

  const { data, model } = await callGeminiJson({ system, user });
  if (!data?.replies?.length) throw new Error('Gemini returned invalid replies JSON');
  return {
    replies: data.replies.map((r, i) => ({
      ...r,
      id: r.id || `r${i + 1}`,
      length: String(r.text || '').length,
    })),
    engine: `gemini:${model}`,
  };
}

export async function analyzeVisualWithGemini({ imageUrl, tweetText }) {
  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (!apiKey) {
    throw new Error('GEMINI_API_KEY is not configured in .env');
  }
  const model = process.env.GEMINI_MODEL || 'gemini-3.5-flash-lite';
  const parts = [
    {
      text: `Analyze the visual design and purpose of this viral X/Twitter post image so we can recreate a stronger niche-adapted visual.\nTweet text: "${tweetText}"\nReturn a concise JSON object with keys: visualType ("infographic"|"prompt_card"|"personal"|"screenshot"), visualSummary, layoutStructure, contrastStrategy ("light"|"dark"), whyItStopsScroll.`,
    },
  ];

  if (imageUrl) {
    try {
      const imgRes = await fetch(imageUrl);
      if (imgRes.ok) {
        const buf = Buffer.from(await imgRes.arrayBuffer());
        const mimeType = imgRes.headers.get('content-type')?.split(';')[0] || 'image/jpeg';
        parts.push({
          inline_data: {
            mime_type: mimeType,
            data: buf.toString('base64'),
          },
        });
      }
    } catch {
      // Proceed with text-only analysis if image fetch fails
    }
  }

  const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent?key=${encodeURIComponent(apiKey)}`;
  const res = await fetch(endpoint, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      contents: [{ parts }],
      generationConfig: { responseMimeType: 'application/json' },
    }),
  });

  if (!res.ok) {
    const errText = await res.text().catch(() => '');
    throw new Error(`Gemini request failed (${res.status}): ${errText.slice(0, 250)}`);
  }

  const data = await res.json();
  const rawText = data?.candidates?.[0]?.content?.parts?.[0]?.text || '{}';
  try {
    return JSON.parse(rawText);
  } catch {
    return { visualType: 'infographic', visualSummary: rawText.slice(0, 200), contrastStrategy: 'light' };
  }
}

export async function testGeminiConnection() {
  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (!apiKey) return { ok: false, message: 'GEMINI_API_KEY not set in .env' };
  const model = process.env.GEMINI_MODEL || 'gemini-3.5-flash-lite';
  const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}?key=${encodeURIComponent(apiKey)}`;
  const res = await fetch(endpoint);
  if (!res.ok) return { ok: false, message: `Gemini check failed (${res.status})` };
  return { ok: true, message: `Connected (${model})` };
}
