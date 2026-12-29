// Optional direct X API v2 pay-per-use poster (no external dependencies — uses built-in Node crypto!).
// 2026 X API pricing: ~$0.015/post (no link) | ~$0.20/post (with link).
// Usage: set X_CONSUMER_KEY, X_CONSUMER_SECRET, X_ACCESS_TOKEN, X_ACCESS_SECRET, and TWEET_TEXT (or pass text as argv[2]).

import crypto from 'node:crypto';

function pct(str) {
  return encodeURIComponent(str).replace(/[!'()*]/g, (c) => `%${c.charCodeAt(0).toString(16).toUpperCase()}`);
}

function buildOAuthHeader({ url, method, consumerKey, consumerSecret, token, tokenSecret }) {
  const oauthParams = {
    oauth_consumer_key: consumerKey,
    oauth_nonce: crypto.randomBytes(16).toString('hex'),
    oauth_signature_method: 'HMAC-SHA1',
    oauth_timestamp: String(Math.floor(Date.now() / 1000)),
    oauth_token: token,
    oauth_version: '1.0',
  };
  const paramString = Object.keys(oauthParams)
    .sort()
    .map((k) => `${pct(k)}=${pct(oauthParams[k])}`)
    .join('&');
  const baseString = `${method.toUpperCase()}&${pct(url)}&${pct(paramString)}`;
  const signingKey = `${pct(consumerSecret)}&${pct(tokenSecret)}`;
  oauthParams.oauth_signature = crypto.createHmac('sha1', signingKey).update(baseString).digest('base64');

  const header = Object.keys(oauthParams)
    .sort()
    .map((k) => `${pct(k)}="${pct(oauthParams[k])}"`)
    .join(', ');
  return `OAuth ${header}`;
}

async function main() {
  const consumerKey = process.env.X_CONSUMER_KEY?.trim();
  const consumerSecret = process.env.X_CONSUMER_SECRET?.trim();
  const token = process.env.X_ACCESS_TOKEN?.trim();
  const tokenSecret = process.env.X_ACCESS_SECRET?.trim();
  const text = (process.env.TWEET_TEXT || process.argv.slice(2).join(' ')).trim();

  if (!consumerKey || !consumerSecret || !token || !tokenSecret) {
    throw new Error('Missing X_CONSUMER_KEY / X_CONSUMER_SECRET / X_ACCESS_TOKEN / X_ACCESS_SECRET env vars.');
  }
  if (!text) {
    throw new Error('Provide TWEET_TEXT env var or tweet text argument.');
  }
  if (/https?:\/\//i.test(text)) {
    console.warn('Heads-up: X API charges ~$0.20 for posts WITH a URL vs ~$0.015 without a URL. Consider moving links to a reply!');
  }

  const url = 'https://api.x.com/2/tweets';
  const auth = buildOAuthHeader({ url, method: 'POST', consumerKey, consumerSecret, token, tokenSecret });
  const res = await fetch(url, {
    method: 'POST',
    headers: {
      Authorization: auth,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ text }),
  });

  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(`X API failed (${res.status}): ${JSON.stringify(data)}`);
  }
  console.log('Posted to X!', data);
}

main().catch((err) => {
  console.error(err.message);
  process.exit(1);
});
