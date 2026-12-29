import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildSeedData } from './seed.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
export const ROOT_DIR = path.resolve(__dirname, '..');
export const DATA_DIR = path.join(ROOT_DIR, 'data');
export const DB_PATH = path.join(DATA_DIR, 'studio-db.json');
export const CONTEXT_DIR = path.join(ROOT_DIR, 'context');

export const CONTEXT_FILES = [
  {
    id: 'brand-dna.md',
    label: 'Brand DNA',
    description: 'Positioning, proof points, ICP, pillars, voice & CTAs for @21ccabbage.',
    format: 'markdown',
  },
  {
    id: 'viral-examples.md',
    label: 'Viral Tweet Bank',
    description: 'Annotated 50k–2M+ view tweet archetypes & hook structures.',
    format: 'markdown',
  },
  {
    id: 'writing-principles.md',
    label: 'Writing Principles',
    description: 'Copywriting rules, line pacing, dark-mode image contrast & anti-slop bans.',
    format: 'markdown',
  },
  {
    id: 'copy-principles.json',
    label: 'Copy Principles JSON',
    description: 'Structured hook techniques, character limits, media mix & tone constraints.',
    format: 'json',
  },
  {
    id: 'lead-magnet-principles.md',
    label: 'Lead Magnet & Auto-DM',
    description: 'Comment-keyword giveaways, Typefully Auto-DM timing & compliance rules.',
    format: 'markdown',
  },
];

export function ensureDirs() {
  if (!fs.existsSync(DATA_DIR)) fs.mkdirSync(DATA_DIR, { recursive: true });
  if (!fs.existsSync(CONTEXT_DIR)) fs.mkdirSync(CONTEXT_DIR, { recursive: true });
}

export function loadDb() {
  ensureDirs();
  if (!fs.existsSync(DB_PATH)) {
    const seed = buildSeedData();
    saveDb(seed);
    return seed;
  }
  try {
    const raw = fs.readFileSync(DB_PATH, 'utf8');
    return JSON.parse(raw);
  } catch (err) {
    console.error('Failed to read studio-db.json, re-seeding:', err.message);
    const seed = buildSeedData();
    saveDb(seed);
    return seed;
  }
}

export function saveDb(data) {
  ensureDirs();
  const tmpPath = `${DB_PATH}.tmp`;
  fs.writeFileSync(tmpPath, JSON.stringify(data, null, 2), 'utf8');
  fs.renameSync(tmpPath, DB_PATH);
  return data;
}

export function listContextFiles() {
  ensureDirs();
  return CONTEXT_FILES.map((meta) => {
    const filePath = path.join(CONTEXT_DIR, meta.id);
    const exists = fs.existsSync(filePath);
    const content = exists ? fs.readFileSync(filePath, 'utf8') : '';
    const stat = exists ? fs.statSync(filePath) : null;
    return {
      ...meta,
      content,
      updatedAt: stat ? stat.mtime.toISOString() : null,
      bytes: Buffer.byteLength(content, 'utf8'),
    };
  });
}

export function readContextFile(fileId) {
  const allowed = CONTEXT_FILES.find((f) => f.id === fileId);
  if (!allowed) throw new Error(`Unknown context file: ${fileId}`);
  const filePath = path.join(CONTEXT_DIR, allowed.id);
  const content = fs.existsSync(filePath) ? fs.readFileSync(filePath, 'utf8') : '';
  return { ...allowed, content };
}

export function writeContextFile(fileId, content) {
  const allowed = CONTEXT_FILES.find((f) => f.id === fileId);
  if (!allowed) throw new Error(`Unknown context file: ${fileId}`);
  if (allowed.format === 'json') {
    JSON.parse(content);
  }
  const filePath = path.join(CONTEXT_DIR, allowed.id);
  fs.writeFileSync(filePath, content, 'utf8');
  return { ...allowed, content, updatedAt: new Date().toISOString() };
}

export function getAllContextBundle() {
  const files = listContextFiles();
  return Object.fromEntries(files.map((f) => [f.id, f.content]));
}

export function getEnvStatus() {
  return {
    apify: {
      configured: Boolean(process.env.APIFY_API_KEY?.trim()),
      actorId: process.env.APIFY_ACTOR_ID || 'apidojo/tweet-scraper',
    },
    gemini: {
      configured: Boolean(process.env.GEMINI_API_KEY?.trim()),
      model: process.env.GEMINI_MODEL || 'gemini-3.5-flash-lite',
    },
    anthropic: {
      configured: Boolean(process.env.ANTHROPIC_API_KEY?.trim()),
      model: process.env.ANTHROPIC_MODEL || 'claude-sonnet-4-20250514',
    },
  };
}
