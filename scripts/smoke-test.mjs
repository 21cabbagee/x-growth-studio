const BASE = process.env.SMOKE_BASE || 'http://localhost:3001';

async function check(name, url, opts) {
  const res = await fetch(`${BASE}${url}`, opts);
  const text = await res.text();
  let json;
  try {
    json = JSON.parse(text);
  } catch {
    throw new Error(`${name} returned non-JSON (${res.status}): ${text.slice(0, 120)}`);
  }
  if (!res.ok) {
    throw new Error(`${name} failed (${res.status}): ${json.error || text}`);
  }
  console.log(`✓ ${name}`);
  return json;
}

async function run() {
  const boot = await check('GET /api/bootstrap', '/api/bootstrap');
  if (!boot.creators?.length || !boot.feed?.length || !boot.contextFiles?.length) {
    throw new Error('Seed data incomplete');
  }
  console.log(`  creators=${boot.creators.length}, feed=${boot.feed.length}, contextFiles=${boot.contextFiles.length}`);

  const hooks = await check('POST /api/studio/hooks', '/api/studio/hooks', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      sourceText: '73 builders at #CodexBLR taught me coding agents are moving from chat wrappers to automated local loops.',
      sourceType: 'raw_idea',
      format: 'single',
    }),
  });
  if (hooks.hooks?.length !== 10) throw new Error(`Expected 10 hooks, got ${hooks.hooks?.length}`);

  const expanded = await check('POST /api/studio/expand', '/api/studio/expand', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      hook: hooks.hooks[0].text,
      sourceText: '73 builders at #CodexBLR taught me coding agents are moving to local loops.',
      format: 'thread',
    }),
  });
  if (!expanded.tweets?.length) throw new Error('Expand returned no tweets');

  const analysis = await check('POST /api/own-posts/analyze', '/api/own-posts/analyze', { method: 'POST' });
  if (!analysis.analysis?.summary) throw new Error('Analysis missing summary');

  const cmd = await check('POST /api/command', '/api/command', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ message: 'help me' }),
  });
  if (!cmd.reply) throw new Error('Command missing reply');

  console.log('\nAll smoke checks passed!');
}

run().catch((err) => {
  console.error('SMOKE FAILED:', err);
  process.exit(1);
});
