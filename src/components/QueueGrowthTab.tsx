import { useState } from 'react';
import {
  AlertTriangle,
  BarChart3,
  CheckCircle2,
  Copy,
  Plus,
  Sparkles,
  Trash2,
} from 'lucide-react';
import type {
  CommentGap,
  DraftItem,
  GrowthLog,
  MetaInfo,
  OwnAnalysis,
  OwnPost,
  ReplyTarget,
} from '../types';

interface QueueGrowthTabProps {
  meta: MetaInfo;
  drafts: DraftItem[];
  ownPosts: OwnPost[];
  ownAnalysis: OwnAnalysis | null;
  replyTargets: ReplyTarget[];
  commentGaps: CommentGap[];
  growthLog: GrowthLog;
  onUpdateDraft: (id: string, patch: Partial<DraftItem>) => Promise<void>;
  onDeleteDraft: (id: string) => Promise<void>;
  onAddOwnPost: (payload: Partial<OwnPost>) => Promise<void>;
  onDeleteOwnPost: (id: string) => Promise<void>;
  onAnalyzeOwn: () => Promise<void>;
  onUpdateGrowth: (patch: Partial<GrowthLog> & { metaPatch?: Partial<MetaInfo> }) => Promise<void>;
  onAddReplyTarget: (payload: { username: string; tier: string; why: string; cadence: string }) => Promise<void>;
  onMarkEngaged: (id: string) => Promise<void>;
  onDeleteReplyTarget: (id: string) => Promise<void>;
  onAddCommentGap: (payload: {
    sourceCreator: string;
    topic: string;
    unansweredQuestion: string;
    opportunityAngle: string;
  }) => Promise<void>;
  onSendGapToStudio: (gap: CommentGap) => void;
  onDeleteCommentGap: (id: string) => Promise<void>;
  notify: (msg: string) => void;
}

export function QueueGrowthTab({
  meta,
  drafts,
  ownPosts,
  ownAnalysis,
  replyTargets,
  commentGaps,
  growthLog,
  onUpdateDraft,
  onDeleteDraft,
  onAddOwnPost,
  onDeleteOwnPost,
  onAnalyzeOwn,
  onUpdateGrowth,
  onAddReplyTarget,
  onMarkEngaged,
  onDeleteReplyTarget,
  onAddCommentGap,
  onSendGapToStudio,
  onDeleteCommentGap,
  notify,
}: QueueGrowthTabProps) {
  const [newOwnText, setNewOwnText] = useState('');
  const [newOwnViews, setNewOwnViews] = useState('');
  const [newOwnLikes, setNewOwnLikes] = useState('');
  const [analyzing, setAnalyzing] = useState(false);

  const [rtUser, setRtUser] = useState('');
  const [rtWhy, setRtWhy] = useState('');

  const [cgCreator, setCgCreator] = useState('');
  const [cgTopic, setCgTopic] = useState('');
  const [cgQ, setCgQ] = useState('');
  const [cgAngle, setCgAngle] = useState('');

  const toggleMilestone = (id: string) => {
    const next = growthLog.milestones.map((m) => (m.id === id ? { ...m, done: !m.done } : m));
    onUpdateGrowth({ milestones: next });
  };

  return (
    <div className="stack" style={{ gap: 22 }}>
      <div className="section-header">
        <div>
          <h2 className="section-title">Queue, Auto-DM &amp; Growth Engine</h2>
          <p className="section-desc">
            Manage scheduled drafts &amp; Typefully-ready Auto-DM lead magnets, track your cold-start growth from {meta.currentFollowers} followers → 500 verified → 5M impressions, mine comment gaps, and analyze your own @21ccabbage posts.
          </p>
        </div>
      </div>

      {/* Cold-Start Growth Strip */}
      <div className="grid-4">
        <div className="stat-tile">
          <div className="stat-label">@21ccabbage Snapshot</div>
          <div className="stat-value">{meta.currentFollowers} <span className="small muted">followers</span></div>
          <div className="stat-sub">{meta.currentFollowing} following · {meta.currentPosts} posts · {meta.isVerified ? 'Verified' : 'Unverified'}</div>
        </div>
        <div className="stat-tile">
          <div className="stat-label">Posts Today</div>
          <div className="stat-value">{growthLog.postsToday} / {growthLog.dailyTarget}</div>
          <div className="row" style={{ marginTop: 8, gap: 6 }}>
            <button
              type="button"
              className="btn btn-sm"
              onClick={() => onUpdateGrowth({ postsToday: growthLog.postsToday + 1 })}
            >
              +1 Post
            </button>
            <button
              type="button"
              className="btn btn-sm"
              onClick={() => onUpdateGrowth({ postsToday: 0 })}
            >
              Reset
            </button>
          </div>
        </div>
        <div className="stat-tile">
          <div className="stat-label">Early Replies Today</div>
          <div className="stat-value">{growthLog.repliesToday} / 5</div>
          <div className="row" style={{ marginTop: 8, gap: 6 }}>
            <button
              type="button"
              className="btn btn-sm"
              onClick={() => onUpdateGrowth({ repliesToday: growthLog.repliesToday + 1 })}
            >
              +1 Reply
            </button>
            <button
              type="button"
              className="btn btn-sm"
              onClick={() => onUpdateGrowth({ repliesToday: 0 })}
            >
              Reset
            </button>
          </div>
        </div>
        <div className="stat-tile">
          <div className="stat-label">Queue Ready</div>
          <div className="stat-value">{drafts.length}</div>
          <div className="stat-sub">{drafts.filter((d) => d.autoDm?.enabled).length} with Auto-DM configured</div>
        </div>
      </div>

      {/* Drafts & Typefully-style Auto-DM Builder */}
      <div className="card stack">
        <strong className="mono small">DRAFT QUEUE &amp; LEAD MAGNET AUTO-DM (TYPEFULLY-READY)</strong>
        {drafts.length === 0 ? (
          <p className="muted small">Queue is empty. Send a post from Viral Feed or Hybrid Studio.</p>
        ) : (
          <div className="stack" style={{ gap: 14 }}>
            {drafts.map((d) => {
              const dm = d.autoDm;
              const missingDisclosure = dm?.enabled && !/\bdm\b/i.test(d.text);
              return (
                <div key={d.id} className="card-subtle stack" style={{ gap: 10 }}>
                  <div className="row-between">
                    <div className="row" style={{ gap: 6 }}>
                      <span className={`pill ${d.status === 'scheduled' ? 'live' : 'accent'}`}>{d.status}</span>
                      <span className="pill">{d.format.replace('_', ' ')}</span>
                      {d.tweets.length > 1 && <span className="pill">{d.tweets.length} tweets</span>}
                    </div>
                    <div className="row" style={{ gap: 6 }}>
                      <input
                        type="datetime-local"
                        className="input mono"
                        style={{ width: 195, padding: '4px 8px', fontSize: 11.5 }}
                        value={d.scheduledFor || ''}
                        onChange={(e) =>
                          onUpdateDraft(d.id, {
                            scheduledFor: e.target.value,
                            status: e.target.value ? 'scheduled' : 'draft',
                          })
                        }
                      />
                      <button
                        type="button"
                        className="btn btn-sm"
                        onClick={() => {
                          navigator.clipboard.writeText(d.tweets.join('\n\n---\n\n'));
                          notify('Copied draft for X / Typefully');
                        }}
                      >
                        <Copy size={12} /> Copy
                      </button>
                      <button
                        type="button"
                        className="btn btn-sm btn-danger"
                        onClick={() => onDeleteDraft(d.id)}
                      >
                        <Trash2 size={12} />
                      </button>
                    </div>
                  </div>

                  <div className="tweet-box" style={{ background: 'var(--surface)' }}>{d.text}</div>

                  {/* Auto-DM Controls */}
                  <div className="row-between" style={{ gap: 10 }}>
                    <label className="row small" style={{ gap: 6, cursor: 'pointer' }}>
                      <input
                        type="checkbox"
                        checked={Boolean(dm?.enabled)}
                        onChange={(e) =>
                          onUpdateDraft(d.id, {
                            autoDm: { ...dm, enabled: e.target.checked },
                          })
                        }
                      />
                      Enable Lead Magnet Auto-DM
                    </label>
                    {missingDisclosure && (
                      <span className="pill warn">
                        <AlertTriangle size={12} /> Mention “DM” in tweet text (Typefully requirement)
                      </span>
                    )}
                  </div>

                  {dm?.enabled && (
                    <div className="grid-2" style={{ gap: 10, paddingTop: 4 }}>
                      <div className="field">
                        <label>Trigger Keyword (replies only)</label>
                        <input
                          className="input mono"
                          value={dm.keyword}
                          onChange={(e) =>
                            onUpdateDraft(d.id, {
                              autoDm: { ...dm, keyword: e.target.value.toUpperCase() },
                            })
                          }
                          placeholder="STACK"
                        />
                        <label className="row small muted" style={{ marginTop: 4, gap: 6 }}>
                          <input
                            type="checkbox"
                            checked={dm.followRequired}
                            onChange={(e) =>
                              onUpdateDraft(d.id, {
                                autoDm: { ...dm, followRequired: e.target.checked },
                              })
                            }
                          />
                          Follow required (recommended)
                        </label>
                      </div>
                      <div className="field">
                        <label>Auto-DM Resource Message</label>
                        <textarea
                          className="textarea"
                          rows={2}
                          value={dm.dmMessage}
                          onChange={(e) =>
                            onUpdateDraft(d.id, {
                              autoDm: { ...dm, dmMessage: e.target.value },
                            })
                          }
                          placeholder="Hey! Here's the link: ..."
                        />
                        <span className="small muted">{dm.windowNote}</span>
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Two-Column: Own Historical Performance + Milestones */}
      <div className="grid-2" style={{ alignItems: 'start' }}>
        <div className="card stack">
          <div className="row-between">
            <strong className="mono small">OWN PERFORMANCE ANALYZER (@21CCABBAGE)</strong>
            <button
              type="button"
              className="btn btn-primary btn-sm"
              disabled={analyzing}
              onClick={async () => {
                setAnalyzing(true);
                try {
                  await onAnalyzeOwn();
                } finally {
                  setAnalyzing(false);
                }
              }}
            >
              <BarChart3 size={13} /> {analyzing ? 'Analyzing…' : 'Analyze My Posts'}
            </button>
          </div>

          <div className="stack" style={{ gap: 8 }}>
            {ownPosts.map((p) => (
              <div key={p.id} className="card-subtle stack" style={{ gap: 6 }}>
                <div className="row-between">
                  <span className="mono muted" style={{ fontSize: 11 }}>{p.postedAt} · {p.source}</span>
                  <div className="row" style={{ gap: 8 }}>
                    <span className="mono small muted">{p.views} views · {p.likes} likes</span>
                    <button type="button" className="btn btn-sm btn-danger" onClick={() => onDeleteOwnPost(p.id)}>
                      <Trash2 size={11} />
                    </button>
                  </div>
                </div>
                <div style={{ fontSize: 12.5, whiteSpace: 'pre-wrap' }}>{p.text}</div>
              </div>
            ))}
          </div>

          <div className="stack" style={{ gap: 8 }}>
            <textarea
              className="textarea"
              rows={2}
              value={newOwnText}
              onChange={(e) => setNewOwnText(e.target.value)}
              placeholder="Log a published @21ccabbage tweet to track what hits..."
            />
            <div className="row" style={{ gap: 8 }}>
              <input
                className="input mono"
                style={{ width: 110 }}
                placeholder="Views"
                value={newOwnViews}
                onChange={(e) => setNewOwnViews(e.target.value)}
              />
              <input
                className="input mono"
                style={{ width: 110 }}
                placeholder="Likes"
                value={newOwnLikes}
                onChange={(e) => setNewOwnLikes(e.target.value)}
              />
              <button
                type="button"
                className="btn btn-sm"
                onClick={async () => {
                  if (!newOwnText.trim()) return;
                  await onAddOwnPost({
                    text: newOwnText,
                    views: Number(newOwnViews || 0),
                    likes: Number(newOwnLikes || 0),
                    hasMedia: false,
                  });
                  setNewOwnText('');
                  setNewOwnViews('');
                  setNewOwnLikes('');
                }}
              >
                <Plus size={12} /> Log Post
              </button>
            </div>
          </div>

          {ownAnalysis && (
            <div className="card-subtle stack" style={{ gap: 8, borderColor: 'color-mix(in srgb, var(--accent) 40%, var(--border))' }}>
              <div className="mono small" style={{ color: 'var(--accent)' }}>INSIGHTS ({ownAnalysis.engine})</div>
              <div className="small">{ownAnalysis.summary}</div>
              <div>
                <strong className="small">Double down on:</strong>
                <ul className="small muted" style={{ margin: '4px 0 0', paddingLeft: 18 }}>
                  {ownAnalysis.doubleDownOn.map((x, i) => <li key={i}>{x}</li>)}
                </ul>
              </div>
              <div>
                <strong className="small">Next 3 post ideas:</strong>
                <ul className="small muted" style={{ margin: '4px 0 0', paddingLeft: 18 }}>
                  {ownAnalysis.next3PostIdeas.map((x, i) => <li key={i}>{x}</li>)}
                </ul>
              </div>
            </div>
          )}
        </div>

        {/* Milestones + Reply Targets */}
        <div className="stack" style={{ gap: 16 }}>
          <div className="card stack">
            <strong className="mono small">MONETIZATION &amp; GROWTH ROADMAP</strong>
            <div className="stack" style={{ gap: 8 }}>
              {growthLog.milestones.map((m) => (
                <label
                  key={m.id}
                  className="card-subtle row-between"
                  style={{ cursor: 'pointer', opacity: m.done ? 0.65 : 1 }}
                >
                  <span className="row" style={{ gap: 8 }}>
                    <input type="checkbox" checked={m.done} onChange={() => toggleMilestone(m.id)} />
                    <span style={{ textDecoration: m.done ? 'line-through' : 'none', fontSize: 13 }}>{m.label}</span>
                  </span>
                  <span className="pill">{m.target}</span>
                </label>
              ))}
            </div>
          </div>

          <div className="card stack">
            <strong className="mono small">2026 PLAYBOOK · NICHE LOCK &amp; AI SEO (GROK)</strong>
            <div className="stack" style={{ gap: 6, fontSize: 12.5 }}>
              <div><strong>1. Own 1 niche first:</strong> Stick to <em>AI-native coding, coding agents &amp; automation from Bengaluru</em> until established — don&apos;t dilute into random off-niche posts.</div>
              <div><strong>2. Reply-maxing (&gt; posting alone):</strong> Use <strong>Hybrid Studio → Reply-Maxing</strong> for 5 sharp, intellectual replies/day — zero &ldquo;W post&rdquo; spam.</div>
              <div><strong>3. Reply to every comment on your own posts:</strong> Replies are the #1 X distribution signal and spark threads that pull new followers.</div>
              <div><strong>4. AI SEO for Grok &amp; LLMs:</strong> Repeat clear search terms naturally (<em>&ldquo;AI-native coding workflows&rdquo;, &ldquo;multi-agent automation&rdquo;, &ldquo;#CodexBLR&rdquo;</em>) so LLMs cite <code className="mono">@21ccabbage</code>.</div>
            </div>
          </div>

          <div className="card stack">
            <strong className="mono small">EARLY BOOST / REPLY-TARGET LIST</strong>
            <div className="stack" style={{ gap: 8 }}>
              {replyTargets.map((rt) => (
                <div key={rt.id} className="card-subtle row-between">
                  <div>
                    <strong className="mono">@{rt.username}</strong>{' '}
                    <span className="pill" style={{ marginLeft: 4 }}>{rt.tier}</span>
                    <div className="small muted" style={{ marginTop: 2 }}>{rt.why}</div>
                  </div>
                  <div className="row" style={{ gap: 6 }}>
                    <button type="button" className="btn btn-sm" onClick={() => onMarkEngaged(rt.id)}>
                      <CheckCircle2 size={12} /> {rt.lastEngagedAt || 'Mark Replied'}
                    </button>
                    <button type="button" className="btn btn-sm btn-danger" onClick={() => onDeleteReplyTarget(rt.id)}>
                      <Trash2 size={12} />
                    </button>
                  </div>
                </div>
              ))}
            </div>
            <div className="row" style={{ gap: 6 }}>
              <input
                className="input mono"
                style={{ width: 140 }}
                placeholder="@handle"
                value={rtUser}
                onChange={(e) => setRtUser(e.target.value)}
              />
              <input
                className="input"
                style={{ flex: 1 }}
                placeholder="Why reply early to them?"
                value={rtWhy}
                onChange={(e) => setRtWhy(e.target.value)}
              />
              <button
                type="button"
                className="btn btn-sm"
                onClick={async () => {
                  if (!rtUser.trim()) return;
                  await onAddReplyTarget({ username: rtUser, tier: 'Target', why: rtWhy, cadence: '3x / week' });
                  setRtUser('');
                  setRtWhy('');
                }}
              >
                <Plus size={12} /> Add
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Comment-Gap Bank (Video 1 Improvement #3) */}
      <div className="card stack">
        <strong className="mono small">COMPETITOR COMMENT-GAP OPPORTUNITIES</strong>
        <div className="grid-3">
          {commentGaps.map((g) => (
            <div key={g.id} className="card-subtle stack" style={{ gap: 8 }}>
              <div className="row-between">
                <span className="mono small" style={{ color: 'var(--warn)' }}>@{g.sourceCreator}</span>
                <button type="button" className="btn btn-sm btn-danger" onClick={() => onDeleteCommentGap(g.id)}>
                  <Trash2 size={11} />
                </button>
              </div>
              <strong style={{ fontSize: 13 }}>{g.topic}</strong>
              <div className="small muted">Q: “{g.unansweredQuestion}”</div>
              <div className="small"><strong>Angle:</strong> {g.opportunityAngle}</div>
              <button type="button" className="btn btn-primary btn-sm" onClick={() => onSendGapToStudio(g)}>
                <Sparkles size={12} /> Write Post in Studio
              </button>
            </div>
          ))}
        </div>
        <div className="row" style={{ gap: 8 }}>
          <input className="input mono" style={{ width: 130 }} placeholder="@creator" value={cgCreator} onChange={(e) => setCgCreator(e.target.value)} />
          <input className="input" style={{ flex: 1 }} placeholder="Topic" value={cgTopic} onChange={(e) => setCgTopic(e.target.value)} />
          <input className="input" style={{ flex: 1.4 }} placeholder="Unanswered question from comments" value={cgQ} onChange={(e) => setCgQ(e.target.value)} />
          <input className="input" style={{ flex: 1.4 }} placeholder="Your counter-angle" value={cgAngle} onChange={(e) => setCgAngle(e.target.value)} />
          <button
            type="button"
            className="btn btn-sm"
            onClick={async () => {
              if (!cgQ.trim()) return;
              await onAddCommentGap({
                sourceCreator: cgCreator || 'niche',
                topic: cgTopic || 'Comment gap',
                unansweredQuestion: cgQ,
                opportunityAngle: cgAngle || 'Write a focused post answering this directly.',
              });
              setCgCreator('');
              setCgTopic('');
              setCgQ('');
              setCgAngle('');
            }}
          >
            <Plus size={12} /> Add Gap
          </button>
        </div>
      </div>
    </div>
  );
}
