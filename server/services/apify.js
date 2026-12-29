// Real Apify Twitter/X scraper integration.
// Works with apidojo/tweet-scraper or any compatible actor configured via APIFY_ACTOR_ID.

export async function runApifyActor(input) {
  const token = process.env.APIFY_API_KEY?.trim();
  if (!token) {
    throw new Error('APIFY_API_KEY is not configured in .env');
  }
  const actorId = (process.env.APIFY_ACTOR_ID || 'apidojo/tweet-scraper').replace('/', '~');
  const url = `https://api.apify.com/v2/acts/${actorId}/run-sync-get-dataset-items?token=${encodeURIComponent(token)}`;

  const res = await fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(input),
  });

  if (!res.ok) {
    const errText = await res.text().catch(() => '');
    throw new Error(`Apify request failed (${res.status}): ${errText.slice(0, 300)}`);
  }

  const items = await res.json();
  return Array.isArray(items) ? items : [];
}

export async function scrapeCreatorProfile(username) {
  const clean = username.replace(/^@/, '').trim();
  const items = await runApifyActor({
    twitterHandles: [clean],
    maxItems: 5,
    sort: 'Latest',
  });

  const author = items[0]?.author || items[0]?.user || {};
  const likesArr = items.map((t) => Number(t.likeCount ?? t.favorite_count ?? 0));
  const avgEngagement = likesArr.length
    ? Math.round(likesArr.reduce((a, b) => a + b, 0) / likesArr.length)
    : 0;

  return {
    username: clean,
    displayName: author.name || clean,
    followers: Number(author.followers ?? author.followersCount ?? 0),
    postsCount: Number(author.statusesCount ?? author.tweetsCount ?? items.length),
    bio: author.description || author.bio || '',
    avgEngagement,
    dataSource: 'apify_live',
    lastScrapedAt: new Date().toISOString(),
  };
}

export async function scrapeCreatorTweets(username, { maxItems = 20, lookbackDays = 30 } = {}) {
  const clean = username.replace(/^@/, '').trim();
  const cutoff = Date.now() - lookbackDays * 24 * 60 * 60 * 1000;
  const items = await runApifyActor({
    twitterHandles: [clean],
    maxItems,
    sort: 'Top',
  });

  return items
    .map((item) => {
      const createdRaw = item.createdAt || item.created_at || null;
      const createdMs = createdRaw ? Date.parse(createdRaw) : Date.now();
      const mediaUrl =
        item.media?.[0]?.media_url_https ||
        item.media?.[0]?.url ||
        item.extendedEntities?.media?.[0]?.media_url_https ||
        null;
      return {
        id: String(item.id || item.id_str || Math.random()),
        username: clean,
        displayName: item.author?.name || clean,
        text: item.text || item.fullText || '',
        createdAt: createdRaw || new Date().toISOString(),
        createdMs,
        views: Number(item.viewCount ?? item.views ?? 0),
        likes: Number(item.likeCount ?? 0),
        reposts: Number(item.retweetCount ?? item.repostCount ?? 0),
        replies: Number(item.replyCount ?? 0),
        bookmarks: Number(item.bookmarkCount ?? 0),
        mediaUrl,
        visualType: mediaUrl ? 'infographic' : 'text',
      };
    })
    .filter((t) => t.text && t.createdMs >= cutoff)
    .sort((a, b) => b.likes + b.reposts * 3 + b.bookmarks * 2 - (a.likes + a.reposts * 3 + a.bookmarks * 2));
}

export async function testApifyConnection() {
  const token = process.env.APIFY_API_KEY?.trim();
  if (!token) return { ok: false, message: 'APIFY_API_KEY not set in .env' };
  const res = await fetch(`https://api.apify.com/v2/users/me?token=${encodeURIComponent(token)}`);
  if (!res.ok) return { ok: false, message: `Apify auth failed (${res.status})` };
  const data = await res.json();
  return { ok: true, message: `Connected as ${data?.data?.username || 'Apify user'}` };
}
