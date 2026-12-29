import { useState } from 'react';
import { Plus, RefreshCw, Trash2 } from 'lucide-react';
import type { Creator } from '../types';

interface CreatorsTabProps {
  creators: Creator[];
  hasApify: boolean;
  onAdd: (payload: { username: string; category: string; notes?: string }) => Promise<void>;
  onScrape: (id: string) => Promise<void>;
  onDelete: (id: string) => Promise<void>;
}

const CATEGORIES = [
  'AI Agents & DevTools',
  'Build in Public',
  'Automation & Lead Magnets',
  'Bengaluru AI Builders',
];

function fmt(n: number) {
  if (!n) return '—';
  if (n >= 1_000_000) return `${(n / 1_000_000).toFixed(2)}M`;
  if (n >= 1_000) return `${(n / 1_000).toFixed(1)}K`;
  return String(n);
}

export function CreatorsTab({ creators, hasApify, onAdd, onScrape, onDelete }: CreatorsTabProps) {
  const [username, setUsername] = useState('');
  const [category, setCategory] = useState(CATEGORIES[0]);
  const [notes, setNotes] = useState('');
  const [adding, setAdding] = useState(false);
  const [scrapingId, setScrapingId] = useState<string | null>(null);
  const [catFilter, setCatFilter] = useState('All');

  const filtered = creators.filter((c) => (catFilter === 'All' ? true : c.category === catFilter));

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!username.trim()) return;
    setAdding(true);
    try {
      await onAdd({ username, category, notes });
      setUsername('');
      setNotes('');
    } finally {
      setAdding(false);
    }
  };

  return (
    <div className="stack" style={{ gap: 18 }}>
      <div className="section-header">
        <div>
          <h2 className="section-title">Competitor Creators Database</h2>
          <p className="section-desc">
            Track top voices mirroring your ICP. Add any X handle to pull profile stats via Apify and feed their highest-performing posts into the remix pipeline.
          </p>
        </div>
        <span className={`pill ${hasApify ? 'live' : 'warn'}`}>
          <span className="pill-dot" />
          {hasApify ? 'Apify Live Scraping Ready' : 'Sample Stats (add APIFY_API_KEY)'}
        </span>
      </div>

      {/* Add Creator Form */}
      <form className="card" onSubmit={submit}>
        <div className="row" style={{ alignItems: 'flex-end' }}>
          <div className="field" style={{ flex: '1 1 200px' }}>
            <label htmlFor="new-creator-user">X Username</label>
            <input
              id="new-creator-user"
              className="input mono"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              placeholder="@rauchg or username"
              required
            />
          </div>
          <div className="field" style={{ flex: '1 1 220px' }}>
            <label htmlFor="new-creator-cat">Category</label>
            <select
              id="new-creator-cat"
              className="select"
              value={category}
              onChange={(e) => setCategory(e.target.value)}
            >
              {CATEGORIES.map((c) => (
                <option key={c} value={c}>{c}</option>
              ))}
            </select>
          </div>
          <div className="field" style={{ flex: '2 1 260px' }}>
            <label htmlFor="new-creator-notes">What to study (optional)</label>
            <input
              id="new-creator-notes"
              className="input"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="e.g. Short aphorisms, dark-mode comparison cards..."
            />
          </div>
          <button type="submit" className="btn btn-primary" disabled={adding}>
            <Plus size={14} /> {adding ? 'Adding…' : 'Add Creator'}
          </button>
        </div>
      </form>

      {/* Category Filter */}
      <div className="row" style={{ gap: 6 }}>
        {['All', ...CATEGORIES].map((cat) => (
          <button
            key={cat}
            type="button"
            className={`btn btn-sm ${catFilter === cat ? 'btn-primary' : ''}`}
            onClick={() => setCatFilter(cat)}
          >
            {cat}
          </button>
        ))}
      </div>

      {/* Responsive Table */}
      <div tabIndex={0} role="region" aria-label="Tracked competitor creators" className="table-wrapper">
        <table className="data-table">
          <thead>
            <tr>
              <th>Creator</th>
              <th>Category</th>
              <th>Followers</th>
              <th>Posts</th>
              <th>Avg Likes</th>
              <th>Source</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {filtered.map((c) => (
              <tr key={c.id}>
                <th>
                  <div style={{ fontWeight: 600 }}>{c.displayName}</div>
                  <div className="mono muted" style={{ fontSize: 11.5 }}>@{c.username}</div>
                  {c.notes && <div className="small muted" style={{ marginTop: 3, maxWidth: 320 }}>{c.notes}</div>}
                </th>
                <td data-label="Category">
                  <span className="pill">{c.category}</span>
                </td>
                <td data-label="Followers" className="mono">{fmt(c.followers)}</td>
                <td data-label="Posts" className="mono">{fmt(c.postsCount)}</td>
                <td data-label="Avg Likes" className="mono">{fmt(c.avgEngagement)}</td>
                <td data-label="Source">
                  <span className={`pill ${c.dataSource === 'apify_live' ? 'live' : 'warn'}`}>
                    <span className="pill-dot" />
                    {c.dataSource === 'apify_live' ? 'Live' : c.dataSource === 'manual' ? 'Manual' : 'Sample'}
                  </span>
                </td>
                <td data-label="Actions">
                  <div className="row" style={{ gap: 6 }}>
                    <button
                      type="button"
                      className="btn btn-sm"
                      disabled={!hasApify || scrapingId === c.id}
                      title={hasApify ? 'Scrape latest profile stats' : 'Add APIFY_API_KEY in .env'}
                      onClick={async () => {
                        setScrapingId(c.id);
                        try {
                          await onScrape(c.id);
                        } finally {
                          setScrapingId(null);
                        }
                      }}
                    >
                      <RefreshCw size={12} /> {scrapingId === c.id ? '…' : 'Scrape'}
                    </button>
                    <button
                      type="button"
                      className="btn btn-sm btn-danger"
                      aria-label={`Remove @${c.username}`}
                      onClick={() => onDelete(c.id)}
                    >
                      <Trash2 size={12} />
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
