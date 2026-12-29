import { useCallback, useEffect, useState } from 'react';
import {
  BookOpen,
  Flame,
  KeyRound,
  MessageSquare,
  Moon,
  Newspaper,
  Play,
  Sun,
  TrendingUp,
  Users,
  Wand2,
} from 'lucide-react';
import { api } from './api';
import type { BootstrapData, CommentGap, FeedItem, HookOption, TabId } from './types';
import { FeedTab } from './components/FeedTab';
import { TechTwitterTab } from './components/TechTwitterTab';
import { HybridStudioTab } from './components/HybridStudioTab';
import { CreatorsTab } from './components/CreatorsTab';
import { PipelineTab } from './components/PipelineTab';
import { ContextVaultTab } from './components/ContextVaultTab';
import { QueueGrowthTab } from './components/QueueGrowthTab';
import { SettingsDialog } from './components/SettingsDialog';
import { ChatCommandDrawer } from './components/ChatCommandDrawer';

export default function App() {
  const [data, setData] = useState<BootstrapData | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [tab, setTab] = useState<TabId>('feed');
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [chatOpen, setChatOpen] = useState(false);
  const [theme, setTheme] = useState<'dark' | 'light'>('dark');
  const [toast, setToast] = useState<string | null>(null);
  const [prefillSource, setPrefillSource] = useState<string | undefined>();
  const [prefillHooks, setPrefillHooks] = useState<HookOption[] | undefined>();

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
  }, [theme]);

  const notify = useCallback((msg: string) => {
    setToast(msg);
    window.setTimeout(() => {
      setToast((prev) => (prev === msg ? null : prev));
    }, 3200);
  }, []);

  const load = useCallback(async () => {
    try {
      const boot = await api.bootstrap();
      setData(boot);
      setError(null);
    } catch (err: any) {
      setError(err.message || 'Could not reach local API server (port 3001).');
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  if (error) {
    return (
      <main className="main-content" style={{ maxWidth: 640, marginTop: 60 }}>
        <div className="card stack">
          <h1 style={{ margin: 0, fontSize: 18 }}>X Growth Studio API not reachable</h1>
          <p className="muted">{error}</p>
          <div className="log-console">npm run dev</div>
          <button type="button" className="btn btn-primary" onClick={load}>Retry</button>
        </div>
      </main>
    );
  }

  if (!data) {
    return (
      <main className="main-content" style={{ textAlign: 'center', marginTop: 80 }}>
        <span className="mono muted">Loading X Growth Studio (@21ccabbage)…</span>
      </main>
    );
  }

  const tabs: { id: TabId; label: string; icon: React.ReactNode; count?: number }[] = [
    { id: 'feed', label: 'Viral Feed', icon: <Flame size={14} />, count: data.feed.length },
    { id: 'radar', label: 'TechTwitter IO', icon: <Newspaper size={14} /> },
    { id: 'studio', label: 'Hybrid Studio', icon: <Wand2 size={14} /> },
    { id: 'creators', label: 'Creators', icon: <Users size={14} />, count: data.creators.length },
    { id: 'pipeline', label: 'Pipeline & Configs', icon: <Play size={14} /> },
    { id: 'context', label: 'Context Vault', icon: <BookOpen size={14} />, count: data.contextFiles.length },
    { id: 'growth', label: 'Queue & Growth', icon: <TrendingUp size={14} />, count: data.drafts.length },
  ];

  const handleOpenGapFromFeed = (item: FeedItem) => {
    setPrefillSource(
      `Competitor (@${item.original.username}): "${item.original.text}"\n\nComment gap: ${item.analysis.commentGap}\n\nDraft start:\n${item.remixed.text}`
    );
    setTab('studio');
    notify('Loaded post + comment gap into Hybrid Studio');
  };

  const handleSendGapToStudio = (gap: CommentGap) => {
    setPrefillSource(
      `Comment gap from @${gap.sourceCreator} on "${gap.topic}".\nUnanswered question: "${gap.unansweredQuestion}"\nAngle: ${gap.opportunityAngle}`
    );
    setTab('studio');
    notify('Loaded comment gap into Hybrid Studio');
  };

  return (
    <div className="app-shell">
      <header className="topbar">
        <div className="topbar-inner">
          <div className="brand-mark">
            <div className="brand-avatar">21c</div>
            <div>
              <h1 className="brand-title">X Growth Studio</h1>
              <div className="brand-sub">
                @{data.meta.ownerHandle} · {data.meta.currentFollowers} followers · Bengaluru
              </div>
            </div>
          </div>

          <div className="topbar-actions">
            <div className="status-pills">
              <span className={`pill ${data.envStatus.apify.configured ? 'live' : 'warn'}`}>
                <span className="pill-dot" /> Apify {data.envStatus.apify.configured ? 'Live' : 'Sample'}
              </span>
              <span className={`pill ${data.envStatus.gemini.configured ? 'live' : ''}`}>
                <span className="pill-dot" /> Gemini {data.envStatus.gemini.configured ? 'Live' : 'Off'}
              </span>
              <span className={`pill ${data.envStatus.anthropic.configured ? 'live' : 'warn'}`}>
                <span className="pill-dot" /> Claude {data.envStatus.anthropic.configured ? 'Live' : 'Local'}
              </span>
            </div>

            <button
              type="button"
              className="btn btn-sm"
              onClick={() => setChatOpen((o) => !o)}
            >
              <MessageSquare size={13} /> Chat
            </button>
            <button
              type="button"
              className="btn btn-sm"
              onClick={() => setSettingsOpen(true)}
            >
              <KeyRound size={13} /> API Setup
            </button>
            <button
              type="button"
              className="btn btn-sm btn-icon"
              aria-label={`Switch to ${theme === 'dark' ? 'light' : 'dark'} mode`}
              onClick={() => setTheme((t) => (t === 'dark' ? 'light' : 'dark'))}
            >
              {theme === 'dark' ? <Sun size={14} /> : <Moon size={14} />}
            </button>
          </div>
        </div>

        <nav className="tablist-wrap" aria-label="Studio sections">
          <div className="tablist" role="tablist">
            {tabs.map((t) => (
              <button
                key={t.id}
                type="button"
                role="tab"
                id={`tab-${t.id}`}
                className="tab-btn"
                aria-selected={tab === t.id}
                onClick={() => setTab(t.id)}
              >
                {t.icon}
                <span>{t.label}</span>
                {t.count !== undefined && <span className="tab-count">{t.count}</span>}
              </button>
            ))}
          </div>
        </nav>
      </header>

      <main className="main-content" role="tabpanel" aria-labelledby={`tab-${tab}`}>
        {tab === 'feed' && (
          <FeedTab
            feed={data.feed}
            notify={notify}
            onRunQuickRemix={() => setTab('pipeline')}
            onOpenGapDraft={handleOpenGapFromFeed}
            onApprove={async (id, status) => {
              const { item } = await api.updateFeedItem(id, { status });
              setData((d) => (d ? { ...d, feed: d.feed.map((f) => (f.id === id ? item : f)) } : d));
              notify(status === 'approved' ? 'Approved post' : 'Moved back to ready');
            }}
            onUpdateText={async (id, text) => {
              const { item } = await api.updateFeedItem(id, { remixedText: text });
              setData((d) => (d ? { ...d, feed: d.feed.map((f) => (f.id === id ? item : f)) } : d));
              notify('Saved edit');
            }}
            onToggleTheme={async (id, nextTheme) => {
              const { item } = await api.updateFeedItem(id, { visualTheme: nextTheme });
              setData((d) => (d ? { ...d, feed: d.feed.map((f) => (f.id === id ? item : f)) } : d));
            }}
            onPromoteToDraft={async (id) => {
              const { draft, item } = await api.promoteToDraft(id);
              setData((d) =>
                d
                  ? {
                      ...d,
                      drafts: [draft, ...d.drafts],
                      feed: d.feed.map((f) => (f.id === id ? item : f)),
                    }
                  : d
              );
              notify('Sent to Queue & Auto-DM!');
            }}
            onDelete={async (id) => {
              await api.deleteFeedItem(id);
              setData((d) => (d ? { ...d, feed: d.feed.filter((f) => f.id !== id) } : d));
              notify('Removed from feed');
            }}
          />
        )}

        {tab === 'radar' && (
          <TechTwitterTab
            notify={notify}
            onRemixStory={(story) => {
              setPrefillSource(
                `Breaking on TechTwitter IO (${story.sectionCode} ${story.sectionName}):\n"${story.headline}"\n\n${story.summary}\n\nSource: ${story.sourceUrl}\n\nAngle for @21ccabbage: react as a Bengaluru AI-native builder — sharp, practical, zero fluff.`
              );
              setTab('studio');
              notify('Loaded story into Hybrid Studio — click Generate 10 Opening Hooks!');
            }}
            onSaveAsGap={async (story) => {
              const { item } = await api.addCommentGap({
                sourceCreator: 'techtwitter.io',
                topic: story.headline.slice(0, 60),
                unansweredQuestion: `What does "${story.headline}" actually mean for builders shipping daily?`,
                opportunityAngle: story.summary.slice(0, 140) || 'Write a sharp builder counter-take.',
              });
              setData((d) => (d ? { ...d, commentGaps: [item, ...d.commentGaps] } : d));
              notify('Saved story to Comment-Gap Bank!');
            }}
          />
        )}

        {tab === 'studio' && (
          <HybridStudioTab
            prefillSource={prefillSource}
            prefillHooks={prefillHooks}
            onClearPrefill={() => {
              setPrefillSource(undefined);
              setPrefillHooks(undefined);
            }}
            hasAnthropic={data.envStatus.anthropic.configured}
            notify={notify}
            onSaveDraft={async (payload) => {
              const { draft } = await api.createDraft({
                ...payload,
                status: 'draft',
                autoDm: payload.autoDmKeyword
                  ? {
                      enabled: true,
                      keyword: payload.autoDmKeyword,
                      followRequired: true,
                      repliesOnly: true,
                      retweetRequired: false,
                      dmMessage: `Hey! Here is the resource I promised: https://github.com/21cabbagee\n\nWhat are you building right now?`,
                      mentionsDmInTweet: /\bdm\b/i.test(payload.text),
                      windowNote: 'Typefully Auto-DM stops after 3 days — reply manually if it keeps climbing.',
                    }
                  : undefined,
              });
              setData((d) => (d ? { ...d, drafts: [draft, ...d.drafts] } : d));
              setTab('growth');
              notify('Saved draft to Queue!');
            }}
          />
        )}

        {tab === 'creators' && (
          <CreatorsTab
            creators={data.creators}
            hasApify={data.envStatus.apify.configured}
            onAdd={async (payload) => {
              try {
                const { creator, warning } = await api.addCreator(payload);
                setData((d) => (d ? { ...d, creators: [creator, ...d.creators] } : d));
                notify(warning || `Added @${creator.username}!`);
              } catch (err: any) {
                notify(err.message);
              }
            }}
            onScrape={async (id) => {
              try {
                const { creator } = await api.scrapeCreator(id);
                setData((d) => (d ? { ...d, creators: d.creators.map((c) => (c.id === id ? creator : c)) } : d));
                notify(`Updated live stats for @${creator.username}`);
              } catch (err: any) {
                notify(err.message);
              }
            }}
            onDelete={async (id) => {
              await api.deleteCreator(id);
              setData((d) => (d ? { ...d, creators: d.creators.filter((c) => c.id !== id) } : d));
              notify('Removed creator');
            }}
          />
        )}

        {tab === 'pipeline' && (
          <PipelineTab
            configs={data.configs}
            pipelineRuns={data.pipelineRuns}
            hasApify={data.envStatus.apify.configured}
            hasGemini={data.envStatus.gemini.configured}
            hasAnthropic={data.envStatus.anthropic.configured}
            notify={notify}
            onSaveConfig={async (id, patch) => {
              const { config } = await api.updateConfig(id, patch);
              setData((d) => (d ? { ...d, configs: d.configs.map((c) => (c.id === id ? config : c)) } : d));
              notify('Saved config!');
            }}
            onCreateConfig={async (payload) => {
              const { config } = await api.createConfig(payload);
              setData((d) => (d ? { ...d, configs: [...d.configs, config] } : d));
              notify('Created new config');
            }}
            onRunPipeline={async (payload) => {
              try {
                const { run, newItems } = await api.runPipeline(payload);
                setData((d) =>
                  d
                    ? {
                        ...d,
                        pipelineRuns: [run, ...d.pipelineRuns],
                        feed: [...newItems, ...d.feed],
                      }
                    : d
                );
                notify(`Pipeline done: ${newItems.length} new remixed post(s)!`);
                setTab('feed');
              } catch (err: any) {
                notify(err.message);
              }
            }}
          />
        )}

        {tab === 'context' && (
          <ContextVaultTab
            files={data.contextFiles}
            notify={notify}
            onSave={async (fileId, content) => {
              try {
                const { file } = await api.saveContextFile(fileId, content);
                setData((d) =>
                  d
                    ? { ...d, contextFiles: d.contextFiles.map((f) => (f.id === fileId ? { ...f, ...file } : f)) }
                    : d
                );
                notify(`Saved ./context/${fileId} to disk`);
              } catch (err: any) {
                notify(`Save failed: ${err.message}`);
              }
            }}
          />
        )}

        {tab === 'growth' && (
          <QueueGrowthTab
            meta={data.meta}
            drafts={data.drafts}
            ownPosts={data.ownPosts}
            ownAnalysis={data.ownAnalysis}
            replyTargets={data.replyTargets}
            commentGaps={data.commentGaps}
            growthLog={data.growthLog}
            notify={notify}
            onUpdateDraft={async (id, patch) => {
              const { draft } = await api.updateDraft(id, patch);
              setData((d) => (d ? { ...d, drafts: d.drafts.map((x) => (x.id === id ? draft : x)) } : d));
            }}
            onDeleteDraft={async (id) => {
              await api.deleteDraft(id);
              setData((d) => (d ? { ...d, drafts: d.drafts.filter((x) => x.id !== id) } : d));
              notify('Deleted draft');
            }}
            onAddOwnPost={async (payload) => {
              const { post } = await api.addOwnPost(payload);
              setData((d) => (d ? { ...d, ownPosts: [post, ...d.ownPosts] } : d));
              notify('Logged post');
            }}
            onDeleteOwnPost={async (id) => {
              await api.deleteOwnPost(id);
              setData((d) => (d ? { ...d, ownPosts: d.ownPosts.filter((p) => p.id !== id) } : d));
            }}
            onAnalyzeOwn={async () => {
              const { analysis } = await api.analyzeOwnPosts();
              setData((d) => (d ? { ...d, ownAnalysis: analysis } : d));
              notify('Analyzed your @21ccabbage posts');
            }}
            onUpdateGrowth={async (patch) => {
              const { growthLog, meta } = await api.updateGrowth(patch);
              setData((d) => (d ? { ...d, growthLog, meta } : d));
            }}
            onAddReplyTarget={async (payload) => {
              const { item } = await api.addReplyTarget(payload);
              setData((d) => (d ? { ...d, replyTargets: [item, ...d.replyTargets] } : d));
              notify(`Added @${item.username} to reply list`);
            }}
            onMarkEngaged={async (id) => {
              const today = new Date().toISOString().slice(0, 10);
              const { item } = await api.updateReplyTarget(id, { lastEngagedAt: today });
              setData((d) =>
                d ? { ...d, replyTargets: d.replyTargets.map((r) => (r.id === id ? item : r)) } : d
              );
              notify('Marked replied today');
            }}
            onDeleteReplyTarget={async (id) => {
              await api.deleteReplyTarget(id);
              setData((d) => (d ? { ...d, replyTargets: d.replyTargets.filter((r) => r.id !== id) } : d));
            }}
            onAddCommentGap={async (payload) => {
              const { item } = await api.addCommentGap(payload);
              setData((d) => (d ? { ...d, commentGaps: [item, ...d.commentGaps] } : d));
              notify('Saved comment gap');
            }}
            onSendGapToStudio={handleSendGapToStudio}
            onDeleteCommentGap={async (id) => {
              await api.deleteCommentGap(id);
              setData((d) => (d ? { ...d, commentGaps: d.commentGaps.filter((g) => g.id !== id) } : d));
            }}
          />
        )}
      </main>

      <SettingsDialog
        open={settingsOpen}
        onClose={() => setSettingsOpen(false)}
        envStatus={data.envStatus}
        onEnvUpdated={(envStatus) => setData((d) => (d ? { ...d, envStatus } : d))}
      />

      <ChatCommandDrawer
        open={chatOpen}
        onClose={() => setChatOpen(false)}
        onRefresh={load}
        onNavigate={setTab}
        onPrefillHooks={(text, hooks) => {
          setPrefillSource(text);
          setPrefillHooks(hooks);
        }}
      />

      {toast && <div className="toast" role="status">{toast}</div>}
    </div>
  );
}
