import { useState } from 'react';
import {
  Check,
  Copy,
  MessageSquare,
  Send,
  Sparkles,
  Trash2,
  Eye,
  Heart,
  Repeat2,
  Bookmark,
} from 'lucide-react';
import type { FeedItem } from '../types';
import { CardPreview } from './CardPreview';

interface FeedTabProps {
  feed: FeedItem[];
  onApprove: (id: string, status: string) => void;
  onUpdateText: (id: string, text: string) => void;
  onToggleTheme: (id: string, theme: 'light' | 'dark') => void;
  onPromoteToDraft: (id: string) => void;
  onDelete: (id: string) => void;
  onOpenGapDraft: (item: FeedItem) => void;
  onRunQuickRemix: () => void;
  notify: (msg: string) => void;
}

function fmtNum(n: number) {
  if (!n) return '—';
  if (n >= 1_000_000) return `${(n / 1_000_000).toFixed(1)}M`;
  if (n >= 1_000) return `${(n / 1_000).toFixed(1)}K`;
  return String(n);
}

export function FeedTab({
  feed,
  onApprove,
  onUpdateText,
  onToggleTheme,
  onPromoteToDraft,
  onDelete,
  onOpenGapDraft,
  onRunQuickRemix,
  notify,
}: FeedTabProps) {
  const [filter, setFilter] = useState<'all' | 'ready' | 'approved' | 'queued'>('all');
  const [editingId, setEditingId] = useState<string | null>(null);
  const [draftEdit, setDraftEdit] = useState('');

  const visible = feed.filter((item) => (filter === 'all' ? true : item.status === filter));

  const copyText = (text: string) => {
    navigator.clipboard.writeText(text);
    notify('Copied tweet text to clipboard');
  };

  return (
    <div className="stack" style={{ gap: 18 }}>
      <div className="section-header">
        <div>
          <h2 className="section-title">Viral Remix Feed</h2>
          <p className="section-desc">
            Left: proven viral post from a competitor in your niche. Right: your original @21ccabbage remix borrowing the hook, structure, and visual contrast — plus comment-gap insight.
          </p>
        </div>
        <div className="row">
          <div className="row" style={{ gap: 4 }}>
            {(['all', 'ready', 'approved', 'queued'] as const).map((f) => (
              <button
                key={f}
                type="button"
                className={`btn btn-sm ${filter === f ? 'btn-primary' : ''}`}
                onClick={() => setFilter(f)}
              >
                {f[0].toUpperCase() + f.slice(1)}
              </button>
            ))}
          </div>
          <button type="button" className="btn btn-primary btn-sm" onClick={onRunQuickRemix}>
            <Sparkles size={13} /> Open Pipeline
          </button>
        </div>
      </div>

      {!visible.length ? (
        <div className="card" style={{ textAlign: 'center', padding: 40 }}>
          <p className="muted" style={{ marginBottom: 14 }}>No posts match this filter yet.</p>
          <button type="button" className="btn btn-primary" onClick={onRunQuickRemix}>
            Run Remix Pipeline
          </button>
        </div>
      ) : (
        <div className="stack" style={{ gap: 18 }}>
          {visible.map((item) => {
            const charCount = item.remixed.text.length;
            const charClass = charCount > 280 ? 'over' : charCount > 250 ? 'warn' : 'ok';
            const isEditing = editingId === item.id;

            return (
              <article key={item.id} className="feed-pair">
                {/* LEFT: Competitor Viral Post */}
                <div className="feed-col-left">
                  <div className="row-between">
                    <div>
                      <strong style={{ fontSize: 13.5 }}>{item.original.displayName}</strong>{' '}
                      <span className="mono muted small">@{item.original.username}</span>
                    </div>
                    <span className={`pill ${item.dataSource === 'live' ? 'live' : 'warn'}`}>
                      <span className="pill-dot" />
                      {item.dataSource === 'live' ? 'Apify Live' : 'Sample Benchmark'}
                    </span>
                  </div>

                  <div className="tweet-box">{item.original.text}</div>

                  <div className="metrics-strip">
                    <span className="row" style={{ gap: 4 }}><Eye size={13} /> {fmtNum(item.original.views)}</span>
                    <span className="row" style={{ gap: 4 }}><Heart size={13} /> {fmtNum(item.original.likes)}</span>
                    <span className="row" style={{ gap: 4 }}><Repeat2 size={13} /> {fmtNum(item.original.reposts)}</span>
                    <span className="row" style={{ gap: 4 }}><MessageSquare size={13} /> {fmtNum(item.original.replies)}</span>
                    <span className="row" style={{ gap: 4 }}><Bookmark size={13} /> {fmtNum(item.original.bookmarks)}</span>
                  </div>

                  <div className="card-subtle stack" style={{ gap: 6, fontSize: 12 }}>
                    <div>
                      <span className="mono muted">HOOK: </span>
                      <span>{item.analysis.hookFormula}</span>
                    </div>
                    <div>
                      <span className="mono muted">STRUCTURE: </span>
                      <span>{item.analysis.structure}</span>
                    </div>
                    <div>
                      <span className="mono muted">VISUAL: </span>
                      <span>{item.original.visualSummary}</span>
                    </div>
                    <div>
                      <span className="mono" style={{ color: 'var(--warn)' }}>COMMENT GAP: </span>
                      <span>{item.analysis.commentGap}</span>
                    </div>
                  </div>

                  {item.original.commentsSample && item.original.commentsSample.length > 0 && (
                    <div className="stack" style={{ gap: 4 }}>
                      <span className="mono muted" style={{ fontSize: 10.5 }}>SAMPLE COMMENT SIGNALS</span>
                      {item.original.commentsSample.map((c, idx) => (
                        <div key={idx} className="small muted" style={{ paddingLeft: 10, borderLeft: '2px solid var(--border)' }}>
                          “{c}”
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                {/* RIGHT: Our Remixed Post + Visual Card */}
                <div className="feed-col-right">
                  <div className="row-between">
                    <div className="row" style={{ gap: 6 }}>
                      <span className="pill accent">@21ccabbage</span>
                      <span className="pill">{item.remixed.pillar}</span>
                      <span className="pill">{item.remixed.visualType.replace('_', ' ')}</span>
                      {item.remixed.autoDmKeyword && (
                        <span className="pill live">DM: {item.remixed.autoDmKeyword}</span>
                      )}
                    </div>
                    <span className={`char-meter ${charClass}`}>{charCount}/280</span>
                  </div>

                  {isEditing ? (
                    <div className="stack" style={{ gap: 8 }}>
                      <textarea
                        className="textarea"
                        rows={5}
                        value={draftEdit}
                        onChange={(e) => setDraftEdit(e.target.value)}
                      />
                      <div className="row">
                        <button
                          type="button"
                          className="btn btn-primary btn-sm"
                          onClick={() => {
                            onUpdateText(item.id, draftEdit);
                            setEditingId(null);
                          }}
                        >
                          Save Edit
                        </button>
                        <button type="button" className="btn btn-sm" onClick={() => setEditingId(null)}>
                          Cancel
                        </button>
                      </div>
                    </div>
                  ) : (
                    <div
                      className="tweet-box"
                      style={{ cursor: 'text', background: 'var(--bg)' }}
                      title="Click Edit below to tweak"
                    >
                      {item.remixed.text}
                    </div>
                  )}

                  {item.remixed.visualCard && (
                    <CardPreview
                      card={item.remixed.visualCard}
                      theme={item.remixed.visualTheme || 'light'}
                      onToggleTheme={(next) => onToggleTheme(item.id, next)}
                      fileName={`21ccabbage-${item.id}.png`}
                    />
                  )}

                  <div className="small muted">{item.remixed.rationale}</div>

                  <div className="row-between" style={{ marginTop: 'auto', paddingTop: 6 }}>
                    <div className="row" style={{ gap: 6 }}>
                      <button
                        type="button"
                        className={`btn btn-sm ${item.status === 'approved' ? 'btn-primary' : ''}`}
                        onClick={() => onApprove(item.id, item.status === 'approved' ? 'ready' : 'approved')}
                      >
                        <Check size={13} /> {item.status === 'approved' ? 'Approved' : 'Approve'}
                      </button>
                      <button
                        type="button"
                        className="btn btn-sm"
                        onClick={() => {
                          setEditingId(item.id);
                          setDraftEdit(item.remixed.text);
                        }}
                      >
                        Edit
                      </button>
                      <button type="button" className="btn btn-sm" onClick={() => copyText(item.remixed.text)}>
                        <Copy size={13} /> Copy
                      </button>
                      <button type="button" className="btn btn-sm" onClick={() => onOpenGapDraft(item)}>
                        Iterate in Studio
                      </button>
                    </div>
                    <div className="row" style={{ gap: 6 }}>
                      <button
                        type="button"
                        className="btn btn-primary btn-sm"
                        onClick={() => onPromoteToDraft(item.id)}
                      >
                        <Send size={13} /> {item.status === 'queued' ? 'Queued' : 'Send to Queue'}
                      </button>
                      <button
                        type="button"
                        className="btn btn-sm btn-danger"
                        aria-label="Delete feed item"
                        onClick={() => onDelete(item.id)}
                      >
                        <Trash2 size={13} />
                      </button>
                    </div>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
