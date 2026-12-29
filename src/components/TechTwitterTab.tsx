import { useEffect, useState } from 'react';
import { ExternalLink, Newspaper, RefreshCw, Sparkles, BookmarkPlus } from 'lucide-react';
import { api } from '../api';
import type { TechTwitterEdition, TechTwitterStory } from '../types';

interface TechTwitterTabProps {
  onRemixStory: (story: TechTwitterStory) => void;
  onSaveAsGap: (story: TechTwitterStory) => Promise<void>;
  notify: (msg: string) => void;
}

export function TechTwitterTab({ onRemixStory, onSaveAsGap, notify }: TechTwitterTabProps) {
  const [edition, setEdition] = useState<TechTwitterEdition | null>(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [section, setSection] = useState('All');
  const [query, setQuery] = useState('');
  const [error, setError] = useState<string | null>(null);

  const load = async (force = false) => {
    if (force) setRefreshing(true);
    else setLoading(true);
    try {
      const data = await api.getTechTwitter(force);
      setEdition(data);
      setError(null);
      if (force) notify(`Refreshed TechTwitter IO (${data.storyCount} stories)`);
    } catch (err: any) {
      setError(err.message || 'Could not load TechTwitter IO feed.');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    load(false);
  }, []);

  if (loading) {
    return (
      <div className="card" style={{ textAlign: 'center', padding: 48 }}>
        <span className="mono muted">Fetching today&apos;s TechTwitter IO front page…</span>
      </div>
    );
  }

  if (error || !edition) {
    return (
      <div className="card stack" style={{ maxWidth: 640 }}>
        <strong style={{ fontSize: 16 }}>TechTwitter IO unavailable</strong>
        <p className="muted small">{error}</p>
        <div className="row">
          <button type="button" className="btn btn-primary btn-sm" onClick={() => load(true)}>
            <RefreshCw size={13} /> Retry
          </button>
          <a className="btn btn-sm" href="https://techtwitter.io/" target="_blank" rel="noreferrer">
            Open techtwitter.io <ExternalLink size={12} />
          </a>
        </div>
      </div>
    );
  }

  const q = query.trim().toLowerCase();
  const visible = edition.stories.filter((s) => {
    const matchSec = section === 'All' || s.sectionName === section;
    const matchQ = !q || s.headline.toLowerCase().includes(q) || s.summary.toLowerCase().includes(q);
    return matchSec && matchQ;
  });

  return (
    <div className="stack" style={{ gap: 18 }}>
      <div className="section-header">
        <div>
          <h2 className="section-title">Daily TechTwitter IO Radar</h2>
          <p className="section-desc">
            Free real-time pulse of what tech Twitter is debating today — zero Apify cost. Click <strong>Remix into 10 Hooks</strong> on any story to spin up a timely <code className="mono">@21ccabbage</code> take in Hybrid Studio.
          </p>
        </div>
        <div className="row" style={{ gap: 8 }}>
          <button type="button" className="btn btn-sm" disabled={refreshing} onClick={() => load(true)}>
            <RefreshCw size={13} /> {refreshing ? 'Refreshing…' : 'Refresh'}
          </button>
          <a className="btn btn-primary btn-sm" href="https://techtwitter.io/" target="_blank" rel="noreferrer">
            Open techtwitter.io <ExternalLink size={12} />
          </a>
        </div>
      </div>

      {/* Newspaper Masthead Strip */}
      <div className="card-subtle row-between" style={{ padding: '14px 18px', borderColor: 'color-mix(in srgb, var(--accent) 35%, var(--border))' }}>
        <div className="row" style={{ gap: 12 }}>
          <Newspaper size={20} style={{ color: 'var(--accent)' }} />
          <div>
            <div style={{ fontWeight: 700, fontSize: 14 }}>
              TechTwitter IO · <span className="mono small muted">{edition.editionDate}</span>
            </div>
            <div className="small muted">
              Discourse Forecast: <em>{edition.discourseForecast}</em>
            </div>
          </div>
        </div>
        <div className="row" style={{ gap: 6 }}>
          <span className="pill accent">{edition.storyCount} stories</span>
          <span className="pill live">$0 daily feed</span>
        </div>
      </div>

      {edition.warning && <div className="pill warn">{edition.warning}</div>}

      {/* Section Filters + Search */}
      <div className="row-between" style={{ gap: 10 }}>
        <div className="row" style={{ gap: 6 }}>
          {['All', ...edition.sections].map((sec) => (
            <button
              key={sec}
              type="button"
              className={`btn btn-sm ${section === sec ? 'btn-primary' : ''}`}
              onClick={() => setSection(sec)}
            >
              {sec}
            </button>
          ))}
        </div>
        <input
          className="input"
          style={{ width: 230 }}
          placeholder="Filter headlines…"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
        />
      </div>

      {/* Story Grid */}
      <div className="grid-2">
        {visible.map((story) => (
          <article key={story.id} className="card stack" style={{ gap: 10, justifyContent: 'space-between' }}>
            <div className="stack" style={{ gap: 8 }}>
              <div className="row-between">
                <span className="pill accent">
                  {story.sectionCode} · {story.sectionName}
                </span>
                {story.byline && <span className="small muted">{story.byline}</span>}
              </div>
              <h3 style={{ margin: 0, fontSize: 16, lineHeight: 1.3, letterSpacing: '-0.015em' }}>
                {story.headline}
              </h3>
              {story.summary && (
                <p className="small muted" style={{ margin: 0, lineHeight: 1.5 }}>
                  {story.summary}
                </p>
              )}
            </div>

            <div className="row-between" style={{ paddingTop: 6, borderTop: '1px solid var(--border)' }}>
              <div className="row" style={{ gap: 6 }}>
                <button
                  type="button"
                  className="btn btn-primary btn-sm"
                  onClick={() => onRemixStory(story)}
                >
                  <Sparkles size={12} /> Remix into 10 Hooks
                </button>
                <button
                  type="button"
                  className="btn btn-sm"
                  title="Save to Comment-Gap Bank"
                  onClick={() => onSaveAsGap(story)}
                >
                  <BookmarkPlus size={12} /> Save Idea
                </button>
              </div>
              <a
                className="small row"
                style={{ gap: 4 }}
                href={story.sourceUrl}
                target="_blank"
                rel="noreferrer"
              >
                {story.isExternalSource ? 'Source' : 'Edition'} <ExternalLink size={11} />
              </a>
            </div>
          </article>
        ))}
      </div>
    </div>
  );
}
