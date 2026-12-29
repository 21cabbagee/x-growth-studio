import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { fetchTechTwitterEdition } from '../server/services/techtwitter.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const outPath = path.resolve(__dirname, '../public/techtwitter-latest.json');

async function main() {
  const edition = await fetchTechTwitterEdition({ force: true });
  fs.mkdirSync(path.dirname(outPath), { recursive: true });
  fs.writeFileSync(outPath, JSON.stringify(edition, null, 2) + '\n', 'utf8');
  console.log(`✓ Saved ${edition.storyCount} TechTwitter IO stories (${edition.editionDate}) → public/techtwitter-latest.json`);
}

main().catch((err) => {
  console.error('Failed to fetch TechTwitter IO:', err.message);
  process.exit(1);
});
