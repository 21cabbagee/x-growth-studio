// Live parser for https://techtwitter.io/ — daily curated newspaper of what tech Twitter is talking about.
// Caches in memory for 15 minutes to be polite to the origin server.

const TT_URL = 'https://techtwitter.io/';
const CACHE_TTL_MS = 15 * 60 * 1000;

let cache = { at: 0, data: null };

function decodeHtml(str = '') {
  return String(str)
    .replace(/&#x27;/gi, "'")
    .replace(/&#x2019;/gi, '’')
    .replace(/&#x2018;/gi, '‘')
    .replace(/&#x201C;/gi, '“')
    .replace(/&#x201D;/gi, '”')
    .replace(/&#x2014;/gi, '—')
    .replace(/&#x2013;/gi, '–')
    .replace(/&amp;/g, '&')
    .replace(/&quot;/g, '"')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&#(\d+);/g, (_, n) => String.fromCharCode(Number(n)));
}

function cleanText(html = '') {
  return decodeHtml(String(html).replace(/<script[\s\S]*?<\/script>|<style[\s\S]*?<\/style>/gi, ' ').replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim());
}

const SKIP_TITLES = [
  /^techtwitter\s*i\s*o$/i,
  /^bid for this space/i,
  /^vote in the techtwitter/i,
  /^the timeline$/i,
  /^launches$/i,
  /^opinion$/i,
  /^incident report$/i,
  /^page 404$/i,
  /^living$/i,
  /^obituaries$/i,
  /^classifieds$/i,
  /^fun & games$/i,
  /^corrections/i,
  /^also on the timeline$/i,
  /^on the launchpad$/i,
];

function isUsefulHeadline(title) {
  if (!title || title.length < 12 || title.length > 180) return false;
  return !SKIP_TITLES.some((re) => re.test(title.trim()));
}

function extractStoriesFromBlock(htmlBlock, sectionCode, sectionName) {
  const stories = [];
  const articles = [...htmlBlock.matchAll(/<article[^>]*>([\s\S]*?)<\/article>/gi)];

  for (const m of articles) {
    const inner = m[1];
    const headings = [...inner.matchAll(/<h[2-4][^>]*>([\s\S]*?)<\/h[2-4]>/gi)].map((h) => cleanText(h[1])).filter(isUsefulHeadline);
    const headline = headings[0];
    if (!headline) continue;

    const paragraphs = [...inner.matchAll(/<p[^>]*>([\s\S]*?)<\/p>/gi)]
      .map((p) => cleanText(p[1]))
      .filter((t) => t.length > 20 && !/^by\s+[a-z\s.,&]+$/i.test(t) && !/people.s choice/i.test(t));
    const summary = paragraphs.sort((a, b) => b.length - a.length)[0] || '';
    const byline = [...inner.matchAll(/<p[^>]*>([\s\S]*?)<\/p>/gi)]
      .map((p) => cleanText(p[1]))
      .find((t) => /^by\s+/i.test(t)) || '';
    const extLinks = [...inner.matchAll(/href="(https?:\/\/[^"]+)"/gi)]
      .map((l) => l[1])
      .filter((u) => !/techtwitter\.io|posthog|cloudflare|fonts\.g/i.test(u));

    stories.push({
      id: `${sectionCode}-${stories.length + 1}`,
      sectionCode,
      sectionName,
      headline,
      summary: summary.slice(0, 320),
      byline,
      sourceUrl: extLinks[0] || TT_URL,
      isExternalSource: Boolean(extLinks[0]),
    });
  }

  // Fallback for sections that use heading/div cards instead of <article>
  if (stories.length === 0) {
    const hBlocks = [...htmlBlock.matchAll(/<(h[23])[^>]*>([\s\S]*?)<\/\1>([\s\S]{0,650})/gi)];
    for (const hb of hBlocks) {
      const headline = cleanText(hb[2]);
      if (!isUsefulHeadline(headline)) continue;
      const tail = hb[3];
      const pMatch = tail.match(/<p[^>]*>([\s\S]*?)<\/p>/i);
      const summary = pMatch ? cleanText(pMatch[1]).slice(0, 320) : '';
      const linkMatch = tail.match(/href="(https?:\/\/[^"]+)"/i);
      const sourceUrl = linkMatch && !/techtwitter\.io/i.test(linkMatch[1]) ? linkMatch[1] : TT_URL;
      stories.push({
        id: `${sectionCode}-${stories.length + 1}`,
        sectionCode,
        sectionName,
        headline,
        summary,
        byline: '',
        sourceUrl,
        isExternalSource: sourceUrl !== TT_URL,
      });
    }
  }

  return stories;
}

export function parseTechTwitterHtml(html) {
  const dateMatch = html.match(/(Monday|Tuesday|Wednesday|Thursday|Friday|Saturday|Sunday),?\s+[A-Z][a-z]+\s+\d{1,2},?\s+\d{4}/i);
  const forecastRaw = html.match(/Discourse Forecast[\s\S]{0,180}/i);
  const forecast = forecastRaw
    ? cleanText(forecastRaw[0]).replace(/^Discourse Forecast\s*/i, '').split(/TechTwitter/i)[0].trim().slice(0, 120)
    : '';
  const leadMeta = html.match(/<title[^>]*>([^<]+)<\/title>/i);
  const leadHeadline = leadMeta ? cleanText(leadMeta[1]).replace(/^TechTwitter IO\s*[—–-]\s*/i, '').trim() : '';

  const allStories = [];
  const seen = new Set();
  const pushUnique = (st) => {
    const key = st.headline.toLowerCase().replace(/[^a-z0-9]/g, '').slice(0, 48);
    if (!key || seen.has(key)) return;
    seen.add(key);
    allStories.push(st);
  };

  // Lead front-page story (extract paragraph near it + first non-TT link)
  const a2Idx = html.indexOf('id="A2"');
  const frontHtml = a2Idx > 0 ? html.slice(0, a2Idx) : html.slice(0, 60000);
  if (leadHeadline && isUsefulHeadline(leadHeadline)) {
    const hPos = frontHtml.indexOf(leadHeadline.slice(0, 28));
    const leadSlice = hPos > -1 ? frontHtml.slice(hPos, hPos + 1800) : frontHtml.slice(0, 4000);
    const pMatch = [...leadSlice.matchAll(/<p[^>]*>([\s\S]*?)<\/p>/gi)]
      .map((p) => cleanText(p[1]))
      .find((t) => t.length > 35 && !/^by\s+/i.test(t));
    const linkMatch = [...leadSlice.matchAll(/href="(https?:\/\/[^"]+)"/gi)]
      .map((l) => l[1])
      .find((u) => !/techtwitter\.io|posthog|cloudflare/i.test(u));
    pushUnique({
      id: 'A1-lead',
      sectionCode: 'A1',
      sectionName: 'Front Page',
      headline: leadHeadline,
      summary: pMatch ? pMatch.slice(0, 320) : 'Lead front-page story from TechTwitter IO.',
      byline: 'Front Page Lead',
      sourceUrl: linkMatch || TT_URL,
      isExternalSource: Boolean(linkMatch),
    });
  }

  extractStoriesFromBlock(frontHtml, 'A1', 'Front Page').forEach(pushUnique);

  const sectionNames = {
    A2: 'The Timeline',
    C1: 'Launches',
    E1: 'Opinion',
    F1: 'Incident Report',
    G1: 'Page 404',
    H1: 'Living',
    I1: 'Obituaries',
  };

  const sectionMatches = [...html.matchAll(/<section[^>]*id="([A-Z]\d)"[^>]*>([\s\S]*?)<\/section>/gi)];
  for (const s of sectionMatches) {
    const code = s[1].toUpperCase();
    if (!sectionNames[code]) continue;
    extractStoriesFromBlock(s[2], code, sectionNames[code]).forEach(pushUnique);
  }

  // Filter out pure UI artifacts & keep up to 28 high-signal stories
  const stories = allStories.slice(0, 28);

  return {
    sourceUrl: TT_URL,
    editionDate: dateMatch ? dateMatch[0] : new Date().toISOString().slice(0, 10),
    discourseForecast: forecast || 'Live tech Twitter pulse',
    fetchedAt: new Date().toISOString(),
    storyCount: stories.length,
    sections: [...new Set(stories.map((s) => s.sectionName))],
    stories,
  };
}

export async function fetchTechTwitterEdition({ force = false } = {}) {
  if (!force && cache.data && Date.now() - cache.at < CACHE_TTL_MS) {
    return { ...cache.data, cached: true };
  }
  const res = await fetch(TT_URL, {
    headers: {
      'User-Agent': 'XGrowthStudio/1.0 (+https://github.com/21cabbagee/x-growth-studio)',
      Accept: 'text/html',
    },
  });
  if (!res.ok) {
    throw new Error(`TechTwitter IO returned HTTP ${res.status}`);
  }
  const html = await res.text();
  const parsed = parseTechTwitterHtml(html);
  if (!parsed.stories.length) {
    throw new Error('Could not parse stories from TechTwitter IO');
  }
  cache = { at: Date.now(), data: parsed };
  return { ...parsed, cached: false };
}
