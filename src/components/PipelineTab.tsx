import { useState, useEffect } from 'react';
import { Globe, Play, Plus, Save } from 'lucide-react';
import { api } from '../api';
import type { PipelineRun, StudioConfig } from '../types';

interface PipelineTabProps {
  configs: StudioConfig[];
  pipelineRuns: PipelineRun[];
  hasApify: boolean;
  hasGemini: boolean;
  hasAnthropic: boolean;
  onSaveConfig: (id: string, patch: Partial<StudioConfig>) => Promise<void>;
  onCreateConfig: (payload: Partial<StudioConfig>) => Promise<void>;
  onRunPipeline: (payload: {
    configId: string;
    postsPerCreator: number;
    topN: number;
    lookbackDays: number;
    maxCreators: number;
  }) => Promise<void>;
  notify: (msg: string) => void;
}

export function PipelineTab({
  configs,
  pipelineRuns,
  hasApify,
  hasGemini,
  hasAnthropic,
  onSaveConfig,
  onCreateConfig,
  onRunPipeline,
  notify,
}: PipelineTabProps) {
  const [selectedId, setSelectedId] = useState(configs[0]?.id || '');
  const active = configs.find((c) => c.id === selectedId) || configs[0];

  const [form, setForm] = useState<StudioConfig | null>(active || null);
  const [pillarsText, setPillarsText] = useState('');
  const [ctaText, setCtaText] = useState('');

  // Run settings (Video 1 defaults: 20 posts/creator, top 3, past 30 days)
  const [postsPerCreator, setPostsPerCreator] = useState(20);
  const [topN, setTopN] = useState(3);
  const [lookbackDays, setLookbackDays] = useState(30);
  const [maxCreators, setMaxCreators] = useState(3);
  const [running, setRunning] = useState(false);

  // Brand URL importer (Video 1 growth tip #1)
  const [brandUrl, setBrandUrl] = useState('https://21cabbagee.github.io');
  const [importing, setImporting] = useState(false);

  useEffect(() => {
    if (active) {
      setForm(active);
      setPillarsText((active.contentPillars || []).join('\n'));
      setCtaText((active.ctaTemplates || []).join('\n'));
    }
  }, [active?.id]);

  const handleSave = async () => {
    if (!form) return;
    await onSaveConfig(form.id, {
      ...form,
      contentPillars: pillarsText.split('\n').map((s) => s.trim()).filter(Boolean),
      ctaTemplates: ctaText.split('\n').map((s) => s.trim()).filter(Boolean),
    });
  };

  const handleImportUrl = async () => {
    setImporting(true);
    try {
      const info = await api.importBrandUrl(brandUrl);
      if (form) {
        setForm({
          ...form,
          brandContext: `${form.brandContext}\n\n[Imported from ${info.url}] ${info.title} — ${info.description || info.preview.slice(0, 220)}`.trim(),
        });
      }
      notify('Imported brand context from URL — click Save Config to keep it.');
    } catch (err: any) {
      notify(err.message);
    } finally {
      setImporting(false);
    }
  };

  const handleRun = async () => {
    if (!active) return;
    setRunning(true);
    try {
      await onRunPipeline({
        configId: active.id,
        postsPerCreator,
        topN,
        lookbackDays,
        maxCreators,
      });
    } finally {
      setRunning(false);
    }
  };

  return (
    <div className="stack" style={{ gap: 18 }}>
      <div className="section-header">
        <div>
          <h2 className="section-title">Configs &amp; Remix Pipeline</h2>
          <p className="section-desc">
            Define your brand DNA, ICP, analysis criteria, generation rules, and CTAs — then scrape top-performing competitor posts and remix them into your feed.
          </p>
        </div>
        <div className="row" style={{ gap: 6 }}>
          <span className={`pill ${hasApify ? 'live' : 'warn'}`}>Apify: {hasApify ? 'LIVE' : 'sample'}</span>
          <span className={`pill ${hasGemini ? 'live' : ''}`}>Gemini: {hasGemini ? 'LIVE' : 'optional'}</span>
          <span className={`pill ${hasAnthropic ? 'live' : 'warn'}`}>Claude: {hasAnthropic ? 'LIVE' : 'local'}</span>
        </div>
      </div>

      {/* Run Pipeline Control Panel */}
      <div className="card stack" style={{ borderColor: 'color-mix(in srgb, var(--accent) 40%, var(--border))' }}>
        <div className="row-between">
          <div>
            <strong className="mono small">RUN PIPELINE</strong>
            <div className="small muted">Scrapes top-tier viral posts only — skips average noise.</div>
          </div>
          <button type="button" className="btn btn-primary" disabled={running} onClick={handleRun}>
            <Play size={14} /> {running ? 'Running Pipeline…' : 'Run Pipeline Now'}
          </button>
        </div>
        <div className="grid-4">
          <div className="field">
            <label htmlFor="run-cfg">Active Config</label>
            <select
              id="run-cfg"
              className="select"
              value={active?.id || ''}
              onChange={(e) => setSelectedId(e.target.value)}
            >
              {configs.map((c) => (
                <option key={c.id} value={c.id}>{c.name}</option>
              ))}
            </select>
          </div>
          <div className="field">
            <label htmlFor="run-posts">Posts / Creator: <span className="mono">{postsPerCreator}</span></label>
            <input
              id="run-posts"
              type="range"
              min={5}
              max={50}
              step={5}
              value={postsPerCreator}
              onChange={(e) => setPostsPerCreator(Number(e.target.value))}
            />
          </div>
          <div className="field">
            <label htmlFor="run-top">Top N Winners: <span className="mono">{topN}</span></label>
            <input
              id="run-top"
              type="range"
              min={1}
              max={5}
              value={topN}
              onChange={(e) => setTopN(Number(e.target.value))}
            />
          </div>
          <div className="field">
            <label htmlFor="run-days">Lookback Window: <span className="mono">{lookbackDays}d</span></label>
            <input
              id="run-days"
              type="range"
              min={7}
              max={90}
              step={1}
              value={lookbackDays}
              onChange={(e) => setLookbackDays(Number(e.target.value))}
            />
          </div>
        </div>
        <div className="row">
          <label className="small muted" htmlFor="run-max-creators">Max creators per batch:</label>
          <input
            id="run-max-creators"
            className="input mono"
            style={{ width: 80 }}
            type="number"
            min={1}
            max={15}
            value={maxCreators}
            onChange={(e) => setMaxCreators(Number(e.target.value))}
          />
          <span className="small muted">Tip: run weekly for steady compounding without burning Apify/Anthropic credits.</span>
        </div>
      </div>

      <div className="grid-2" style={{ alignItems: 'start' }}>
        {/* Config Editor */}
        {form && (
          <div className="card stack">
            <div className="row-between">
              <strong className="mono small">BRAND DNA &amp; PROMPT CONFIG</strong>
              <div className="row" style={{ gap: 6 }}>
                <button
                  type="button"
                  className="btn btn-sm"
                  onClick={() =>
                    onCreateConfig({
                      name: 'New Niche Config',
                      category: 'AI Agents & DevTools',
                      brandContext: form.brandContext,
                      icp: form.icp,
                      contentPillars: form.contentPillars,
                      analysisInstructions: form.analysisInstructions,
                      generationInstructions: form.generationInstructions,
                      ctaTemplates: form.ctaTemplates,
                    })
                  }
                >
                  <Plus size={12} /> Duplicate
                </button>
                <button type="button" className="btn btn-primary btn-sm" onClick={handleSave}>
                  <Save size={12} /> Save Config
                </button>
              </div>
            </div>

            <div className="grid-2" style={{ gap: 10 }}>
              <div className="field">
                <label>Config Name</label>
                <input
                  className="input"
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                />
              </div>
              <div className="field">
                <label>Creator Category</label>
                <select
                  className="select"
                  value={form.category}
                  onChange={(e) => setForm({ ...form, category: e.target.value })}
                >
                  <option>AI Agents &amp; DevTools</option>
                  <option>Build in Public</option>
                  <option>Automation &amp; Lead Magnets</option>
                  <option>Bengaluru AI Builders</option>
                </select>
              </div>
            </div>

            {/* Brand URL Enrichment */}
            <div className="row" style={{ alignItems: 'flex-end' }}>
              <div className="field" style={{ flex: 1 }}>
                <label>Scrape Website for Brand DNA</label>
                <input
                  className="input mono"
                  value={brandUrl}
                  onChange={(e) => setBrandUrl(e.target.value)}
                  placeholder="https://21cabbagee.github.io"
                />
              </div>
              <button type="button" className="btn" disabled={importing} onClick={handleImportUrl}>
                <Globe size={13} /> {importing ? 'Fetching…' : 'Import Info'}
              </button>
            </div>

            <div className="field">
              <label>Brand Context &amp; Proof Points</label>
              <textarea
                className="textarea"
                rows={4}
                value={form.brandContext}
                onChange={(e) => setForm({ ...form, brandContext: e.target.value })}
              />
            </div>
            <div className="field">
              <label>Ideal Customer Profile (ICP)</label>
              <textarea
                className="textarea"
                rows={2}
                value={form.icp}
                onChange={(e) => setForm({ ...form, icp: e.target.value })}
              />
            </div>
            <div className="field">
              <label>Content Pillars (1 per line)</label>
              <textarea
                className="textarea"
                rows={3}
                value={pillarsText}
                onChange={(e) => setPillarsText(e.target.value)}
              />
            </div>
            <div className="field">
              <label>Analysis Instructions (hook, structure, drivers, comment gaps)</label>
              <textarea
                className="textarea"
                rows={3}
                value={form.analysisInstructions}
                onChange={(e) => setForm({ ...form, analysisInstructions: e.target.value })}
              />
            </div>
            <div className="field">
              <label>Generation Instructions (how to adapt to @21ccabbage)</label>
              <textarea
                className="textarea"
                rows={3}
                value={form.generationInstructions}
                onChange={(e) => setForm({ ...form, generationInstructions: e.target.value })}
              />
            </div>
            <div className="field">
              <label>CTA Templates (1 per line · ratio: {form.includeCtaRatio})</label>
              <textarea
                className="textarea"
                rows={3}
                value={ctaText}
                onChange={(e) => setCtaText(e.target.value)}
              />
            </div>
          </div>
        )}

        {/* Run History & Live Logs */}
        <div className="card stack">
          <strong className="mono small">PIPELINE RUN HISTORY &amp; LOGS</strong>
          {pipelineRuns.length === 0 ? (
            <p className="muted small">No runs yet. Hit Run Pipeline Now above.</p>
          ) : (
            <div className="stack" style={{ gap: 12 }}>
              {pipelineRuns.map((run) => (
                <div key={run.id} className="card-subtle stack" style={{ gap: 8 }}>
                  <div className="row-between">
                    <div>
                      <strong style={{ fontSize: 13 }}>{run.configName}</strong>
                      <div className="mono muted" style={{ fontSize: 11 }}>
                        {run.creatorsProcessed} creators · {run.itemsGenerated} remixed · top {run.topN} of {run.postsPerCreator} ({run.lookbackDays}d)
                      </div>
                    </div>
                    <span className={`pill ${run.mode === 'live' ? 'live' : 'warn'}`}>{run.mode}</span>
                  </div>
                  <div className="log-console">
                    {run.logs.map((line, i) => (
                      <div key={i}>&gt; {line}</div>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
