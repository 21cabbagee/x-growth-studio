import { useState, useEffect } from 'react';
import { Copy, RefreshCw, Send, Sparkles, Wand2 } from 'lucide-react';
import { api } from '../api';
import type { HookOption, VisualCardData } from '../types';
import { CardPreview } from './CardPreview';

interface HybridStudioTabProps {
  prefillSource?: string;
  prefillHooks?: HookOption[];
  onClearPrefill?: () => void;
  onSaveDraft: (payload: {
    text: string;
    tweets: string[];
    format: string;
    visualTheme: 'light' | 'dark';
    visualCard: VisualCardData | null;
    autoDmKeyword?: string;
  }) => Promise<void>;
  notify: (msg: string) => void;
  hasAnthropic: boolean;
}

const SOURCE_PRESETS = [
  {
    label: 'CodexBLR Meetup Note',
    type: 'voice_note',
    text: '73 builders at Jawaharlal Nehru Planetarium for the final Codex meetup of 2026. Talking to folks shipping real infra (like Terraform for Swiggy): nobody cares about raw chatbot demos anymore. Everyone is obsessed with reusable context packs, small evals, and shipping in one weekend. Next up is AI Builder Summit Jan 8 at BIEC Bengaluru.',
  },
  {
    label: 'Reddit Prompt Insight',
    type: 'reddit',
    text: 'Found a Reddit research prompt that makes AI act like a savage detective scanning niche threads for pain points, exact buyer quotes, and underserved features before you build a SaaS or automation workflow.',
  },
  {
    label: 'Lead Magnet Repo Drop',
    type: 'raw_idea',
    text: 'I built X Growth Studio locally using Vite + Express + 5 editable .md/.json context files. Scrapes viral hooks from 9 competitors via Apify, analyzes infographics with Gemini, remixes with Claude Code, and exports light-mode PNG cards that pop on X dark mode.',
  },
];

export function HybridStudioTab({
  prefillSource,
  prefillHooks,
  onClearPrefill,
  onSaveDraft,
  notify,
  hasAnthropic,
}: HybridStudioTabProps) {
  const [sourceType, setSourceType] = useState('raw_idea');
  const [format, setFormat] = useState<'single' | 'thread' | 'lead_magnet'>('single');
  const [sourceText, setSourceText] = useState(SOURCE_PRESETS[0].text);
  const [keyword, setKeyword] = useState('STACK');
  const [hooks, setHooks] = useState<HookOption[]>([]);
  const [selectedHookIds, setSelectedHookIds] = useState<string[]>([]);
  const [feedback, setFeedback] = useState('');
  const [tweets, setTweets] = useState<string[]>([]);
  const [card, setCard] = useState<VisualCardData | null>(null);
  const [cardTheme, setCardTheme] = useState<'light' | 'dark'>('light');
  const [engineBadge, setEngineBadge] = useState('');
  const [busy, setBusy] = useState<'hooks' | 'expand' | null>(null);

  useEffect(() => {
    if (prefillSource) setSourceText(prefillSource);
    if (prefillHooks?.length) {
      setHooks(prefillHooks);
      setSelectedHookIds([prefillHooks[0].id]);
    }
    if (prefillSource || prefillHooks?.length) onClearPrefill?.();
  }, [prefillSource, prefillHooks, onClearPrefill]);

  const selectedHookObj = hooks.find((h) => selectedHookIds.includes(h.id)) || hooks[0];

  const handleGenerateHooks = async (isIteration = false) => {
    setBusy('hooks');
    try {
      const liked = isIteration
        ? hooks.filter((h) => selectedHookIds.includes(h.id)).map((h) => h.text)
        : [];
      const res = await api.generateHooks({
        sourceText,
        sourceType,
        format,
        feedback: isIteration ? feedback : '',
        likedHooks: liked,
      });
      setHooks(res.hooks);
      setSelectedHookIds(res.hooks[0] ? [res.hooks[0].id] : []);
      setEngineBadge(res.engine);
      if (res.warning) notify(res.warning);
      else notify(isIteration ? 'Regenerated 10 sharper hooks!' : 'Generated 10 curiosity-loop hooks!');
    } catch (err: any) {
      notify(err.message);
    } finally {
      setBusy(null);
    }
  };

  const handleExpand = async () => {
    const hookText = selectedHookObj?.text || sourceText.slice(0, 120);
    setBusy('expand');
    try {
      const res = await api.expandPost({
        hook: hookText,
        sourceText,
        format,
        keyword,
      });
      setTweets(res.tweets);
      setCard(res.card);
      setCardTheme(res.suggestedVisualTheme || 'light');
      setEngineBadge(res.engine);
      if (res.warning) notify(res.warning);
      else notify(`Drafted ${res.tweets.length} tweet(s) + ${res.suggestedVisualTheme}-mode card`);
    } catch (err: any) {
      notify(err.message);
    } finally {
      setBusy(null);
    }
  };

  const toggleHook = (id: string) => {
    setSelectedHookIds((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
    );
  };

  const handleSendToQueue = async () => {
    if (!tweets.length) return;
    await onSaveDraft({
      text: tweets[0],
      tweets,
      format,
      visualTheme: cardTheme,
      visualCard: card,
      autoDmKeyword: format === 'lead_magnet' ? keyword : undefined,
    });
  };

  return (
    <div className="stack" style={{ gap: 18 }}>
      <div className="section-header">
        <div>
          <h2 className="section-title">Hybrid Method Studio</h2>
          <p className="section-desc">
            Paste a raw thought, voice note, Reddit find, or YouTube transcript → generate 10 curiosity-loop hooks → iterate in plain English → expand into tight &le;280-char tweets + a dark/light X card that stops the scroll.
          </p>
        </div>
        <span className={`pill ${hasAnthropic ? 'live' : 'warn'}`}>
          <span className="pill-dot" />
          {engineBadge || (hasAnthropic ? 'Claude Live + Context Vault' : 'Local Template Mode')}
        </span>
      </div>

      <div className="grid-2" style={{ alignItems: 'start' }}>
        {/* Step 1: Source Input & Format */}
        <div className="card stack">
          <div className="row-between">
            <strong className="mono small">1 · SOURCE INPUT & FORMAT</strong>
            <div className="row" style={{ gap: 6 }}>
              {SOURCE_PRESETS.map((p) => (
                <button
                  key={p.label}
                  type="button"
                  className="btn btn-sm"
                  onClick={() => {
                    setSourceType(p.type);
                    setSourceText(p.text);
                  }}
                >
                  {p.label}
                </button>
              ))}
            </div>
          </div>

          <div className="grid-2" style={{ gap: 10 }}>
            <div className="field">
              <label htmlFor="studio-source-type">Source Type</label>
              <select
                id="studio-source-type"
                className="select"
                value={sourceType}
                onChange={(e) => setSourceType(e.target.value)}
              >
                <option value="raw_idea">Raw Idea / Thought</option>
                <option value="voice_note">Voice Note (Whisper transcript)</option>
                <option value="reddit">Reddit Thread / Prompt</option>
                <option value="youtube">YouTube Transcript</option>
                <option value="competitor">Competitor Gap Note</option>
              </select>
            </div>
            <div className="field">
              <label htmlFor="studio-format">Output Format</label>
              <select
                id="studio-format"
                className="select"
                value={format}
                onChange={(e) => setFormat(e.target.value as any)}
              >
                <option value="single">Single Tweet (&le; 280 chars)</option>
                <option value="thread">Thread (each post &le; 280 chars)</option>
                <option value="lead_magnet">Lead Magnet + Auto-DM</option>
              </select>
            </div>
          </div>

          {format === 'lead_magnet' && (
            <div className="field">
              <label htmlFor="studio-keyword">Comment Trigger Keyword (ALL CAPS)</label>
              <input
                id="studio-keyword"
                className="input mono"
                value={keyword}
                onChange={(e) => setKeyword(e.target.value.toUpperCase())}
                placeholder="STACK"
              />
            </div>
          )}

          <div className="field">
            <label htmlFor="studio-source-text">Raw Input</label>
            <textarea
              id="studio-source-text"
              className="textarea"
              rows={6}
              value={sourceText}
              onChange={(e) => setSourceText(e.target.value)}
              placeholder="Dump your messy idea, voice note, Reddit prompt, or video takeaway here..."
            />
          </div>

          <button
            type="button"
            className="btn btn-primary"
            disabled={busy === 'hooks'}
            onClick={() => handleGenerateHooks(false)}
          >
            <Sparkles size={14} /> {busy === 'hooks' ? 'Generating 10 hooks…' : 'Generate 10 Opening Hooks'}
          </button>

          {/* Step 2: Hook Picker + Fast Iteration */}
          {hooks.length > 0 && (
            <>
              <hr className="divider" />
              <div className="row-between">
                <strong className="mono small">2 · PICK & ITERATE HOOKS ({selectedHookIds.length} selected)</strong>
                <button
                  type="button"
                  className="btn btn-sm"
                  disabled={busy === 'hooks'}
                  onClick={() => handleGenerateHooks(true)}
                >
                  <RefreshCw size={12} /> Iterate
                </button>
              </div>
              <div className="stack" style={{ gap: 8, maxHeight: 360, overflowY: 'auto' }}>
                {hooks.map((h) => {
                  const selected = selectedHookIds.includes(h.id);
                  return (
                    <div
                      key={h.id}
                      role="button"
                      tabIndex={0}
                      className={`hook-card ${selected ? 'selected' : ''}`}
                      onClick={() => toggleHook(h.id)}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter' || e.key === ' ') {
                          e.preventDefault();
                          toggleHook(h.id);
                        }
                      }}
                    >
                      <div style={{ fontSize: 13.5, fontWeight: 500 }}>{h.text}</div>
                      <div className="row-between">
                        <span className="mono muted" style={{ fontSize: 10.5 }}>
                          {h.angle} · best for {h.bestFor}
                        </span>
                        <span className={`char-meter ${h.text.length > 280 ? 'over' : 'ok'}`}>
                          {h.text.length} ch
                        </span>
                      </div>
                    </div>
                  );
                })}
              </div>

              <div className="row" style={{ gap: 8 }}>
                <input
                  className="input"
                  style={{ flex: 1 }}
                  value={feedback}
                  onChange={(e) => setFeedback(e.target.value)}
                  placeholder='Feedback e.g. "I like #1 & #4, make line 1 punchier & more savage"'
                />
                <button
                  type="button"
                  className="btn btn-primary"
                  disabled={busy === 'expand'}
                  onClick={handleExpand}
                >
                  <Wand2 size={14} /> {busy === 'expand' ? 'Writing…' : 'Write Post + Card'}
                </button>
              </div>
            </>
          )}
        </div>

        {/* Step 3: Live Draft Editor + Dark/Light Card Builder */}
        <div className="card stack">
          <div className="row-between">
            <strong className="mono small">3 · DRAFT & IMAGE CARD BUILDER</strong>
            {tweets.length > 0 && (
              <div className="row" style={{ gap: 6 }}>
                <button
                  type="button"
                  className="btn btn-sm"
                  onClick={() => {
                    navigator.clipboard.writeText(tweets.join('\n\n---\n\n'));
                    notify('Copied full draft');
                  }}
                >
                  <Copy size={12} /> Copy
                </button>
                <button type="button" className="btn btn-primary btn-sm" onClick={handleSendToQueue}>
                  <Send size={12} /> Save to Queue
                </button>
              </div>
            )}
          </div>

          {!tweets.length ? (
            <div className="card-subtle" style={{ padding: 28, textAlign: 'center' }}>
              <p className="muted" style={{ margin: 0 }}>
                Generate 10 hooks on the left, pick your favorite, and click <strong>Write Post + Card</strong>.
              </p>
              <p className="small muted" style={{ marginTop: 8 }}>
                Every tweet stays under 280 chars so readers never have to hit “Show more”.
              </p>
            </div>
          ) : (
            <div className="stack" style={{ gap: 12 }}>
              {tweets.map((t, idx) => {
                const len = t.length;
                const cls = len > 280 ? 'over' : len > 250 ? 'warn' : 'ok';
                return (
                  <div key={idx} className="field">
                    <div className="row-between">
                      <label>Tweet {idx + 1}{tweets.length > 1 ? ` of ${tweets.length}` : ''}</label>
                      <span className={`char-meter ${cls}`}>{len}/280</span>
                    </div>
                    <textarea
                      className="textarea"
                      rows={4}
                      value={t}
                      onChange={(e) => {
                        const copy = [...tweets];
                        copy[idx] = e.target.value;
                        setTweets(copy);
                      }}
                    />
                  </div>
                );
              })}

              {card && (
                <>
                  <hr className="divider" />
                  <div className="row-between">
                    <strong className="mono small">VISUAL CARD (LIGHT POPS ON X DARK MODE)</strong>
                    <span className="small muted">Edit text below before exporting PNG</span>
                  </div>
                  <div className="grid-2" style={{ gap: 8 }}>
                    <input
                      className="input"
                      value={card.eyebrow || ''}
                      onChange={(e) => setCard({ ...card, eyebrow: e.target.value })}
                      placeholder="Eyebrow label"
                    />
                    <input
                      className="input"
                      value={card.title}
                      onChange={(e) => setCard({ ...card, title: e.target.value })}
                      placeholder="Card title"
                    />
                  </div>
                  <textarea
                    className="textarea mono"
                    rows={4}
                    value={card.body || ''}
                    onChange={(e) => setCard({ ...card, body: e.target.value })}
                  />
                  <CardPreview
                    card={card}
                    theme={cardTheme}
                    onToggleTheme={setCardTheme}
                    fileName={`21ccabbage-studio-${cardTheme}.png`}
                  />
                </>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
