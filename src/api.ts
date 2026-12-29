import type {
  BootstrapData,
  ContextFile,
  Creator,
  DraftItem,
  FeedItem,
  GrowthLog,
  HookOption,
  OwnAnalysis,
  OwnPost,
  PipelineRun,
  ReplyOption,
  StudioConfig,
  TechTwitterEdition,
  VisualCardData,
} from './types';
import { staticApi } from './staticEngine';

let staticMode: boolean | null = null;

export function isStaticMode() {
  return Boolean(staticMode);
}

async function detectMode(): Promise<boolean> {
  if (staticMode !== null) return staticMode;
  if (typeof window !== 'undefined' && /\.github\.io$/i.test(window.location.hostname)) {
    staticMode = true;
    return true;
  }
  try {
    const res = await fetch('/api/health', { signal: AbortSignal.timeout(1200) });
    staticMode = !res.ok;
  } catch {
    staticMode = true;
  }
  return staticMode;
}

async function request<T>(url: string, options?: RequestInit): Promise<T> {
  const res = await fetch(url, {
    headers: { 'Content-Type': 'application/json', ...(options?.headers || {}) },
    ...options,
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(data.error || `Request failed (${res.status})`);
  }
  return data as T;
}

export const api = {
  bootstrap: async () => ((await detectMode()) ? staticApi.bootstrap() : request<BootstrapData>('/api/bootstrap')),

  testSettings: async () =>
    (await detectMode())
      ? staticApi.testSettings()
      : request<{
          apify: { ok: boolean; message: string };
          gemini: { ok: boolean; message: string };
          anthropic: { ok: boolean; message: string };
          envStatus: BootstrapData['envStatus'];
        }>('/api/settings/test', { method: 'POST' }),

  addCreator: async (payload: { username: string; category: string; notes?: string }) =>
    (await detectMode())
      ? staticApi.addCreator(payload)
      : request<{ creator: Creator; warning?: string | null }>('/api/creators', {
          method: 'POST',
          body: JSON.stringify(payload),
        }),

  scrapeCreator: async (id: string) =>
    (await detectMode())
      ? staticApi.scrapeCreator(id)
      : request<{ creator: Creator }>(`/api/creators/${id}/scrape`, { method: 'POST' }),

  deleteCreator: async (id: string) =>
    (await detectMode())
      ? staticApi.deleteCreator(id)
      : request<{ ok: boolean }>(`/api/creators/${id}`, { method: 'DELETE' }),

  createConfig: async (payload: Partial<StudioConfig>) =>
    (await detectMode())
      ? staticApi.createConfig(payload)
      : request<{ config: StudioConfig }>('/api/configs', {
          method: 'POST',
          body: JSON.stringify(payload),
        }),

  updateConfig: async (id: string, payload: Partial<StudioConfig>) =>
    (await detectMode())
      ? staticApi.updateConfig(id, payload)
      : request<{ config: StudioConfig }>(`/api/configs/${id}`, {
          method: 'PUT',
          body: JSON.stringify(payload),
        }),

  runPipeline: async (payload: {
    configId: string;
    postsPerCreator: number;
    topN: number;
    lookbackDays: number;
    maxCreators: number;
  }) =>
    (await detectMode())
      ? staticApi.runPipeline(payload)
      : request<{ run: PipelineRun; newItems: FeedItem[] }>('/api/pipeline/run', {
          method: 'POST',
          body: JSON.stringify(payload),
        }),

  updateFeedItem: async (id: string, payload: { status?: string; remixedText?: string; visualTheme?: 'light' | 'dark' }) =>
    (await detectMode())
      ? staticApi.updateFeedItem(id, payload)
      : request<{ item: FeedItem }>(`/api/feed/${id}`, {
          method: 'PATCH',
          body: JSON.stringify(payload),
        }),

  deleteFeedItem: async (id: string) =>
    (await detectMode())
      ? staticApi.deleteFeedItem(id)
      : request<{ ok: boolean }>(`/api/feed/${id}`, { method: 'DELETE' }),

  promoteToDraft: async (id: string) =>
    (await detectMode())
      ? staticApi.promoteToDraft(id)
      : request<{ draft: DraftItem; item: FeedItem }>(`/api/feed/${id}/to-draft`, { method: 'POST' }),

  generateHooks: async (payload: {
    sourceText: string;
    sourceType: string;
    format: string;
    feedback?: string;
    likedHooks?: string[];
  }) =>
    (await detectMode())
      ? staticApi.generateHooks(payload)
      : request<{ hooks: HookOption[]; engine: string; warning?: string }>('/api/studio/hooks', {
          method: 'POST',
          body: JSON.stringify(payload),
        }),

  expandPost: async (payload: { hook: string; sourceText: string; format: string; keyword?: string }) =>
    (await detectMode())
      ? staticApi.expandPost(payload)
      : request<{
          tweets: string[];
          suggestedVisualTheme: 'light' | 'dark';
          card: VisualCardData;
          engine: string;
          warning?: string;
        }>('/api/studio/expand', {
          method: 'POST',
          body: JSON.stringify(payload),
        }),

  saveContextFile: async (fileId: string, content: string) =>
    (await detectMode())
      ? staticApi.saveContextFile(fileId, content)
      : request<{ file: ContextFile }>(`/api/context/${encodeURIComponent(fileId)}`, {
          method: 'PUT',
          body: JSON.stringify({ content }),
        }),

  createDraft: async (payload: Partial<DraftItem>) =>
    (await detectMode())
      ? staticApi.createDraft(payload)
      : request<{ draft: DraftItem }>('/api/drafts', {
          method: 'POST',
          body: JSON.stringify(payload),
        }),

  updateDraft: async (id: string, payload: Partial<DraftItem>) =>
    (await detectMode())
      ? staticApi.updateDraft(id, payload)
      : request<{ draft: DraftItem }>(`/api/drafts/${id}`, {
          method: 'PUT',
          body: JSON.stringify(payload),
        }),

  deleteDraft: async (id: string) =>
    (await detectMode())
      ? staticApi.deleteDraft(id)
      : request<{ ok: boolean }>(`/api/drafts/${id}`, { method: 'DELETE' }),

  addOwnPost: async (payload: Partial<OwnPost>) =>
    (await detectMode())
      ? staticApi.addOwnPost(payload)
      : request<{ post: OwnPost }>('/api/own-posts', {
          method: 'POST',
          body: JSON.stringify(payload),
        }),

  deleteOwnPost: async (id: string) =>
    (await detectMode())
      ? staticApi.deleteOwnPost(id)
      : request<{ ok: boolean }>(`/api/own-posts/${id}`, { method: 'DELETE' }),

  analyzeOwnPosts: async () =>
    (await detectMode())
      ? staticApi.analyzeOwnPosts()
      : request<{ analysis: OwnAnalysis }>('/api/own-posts/analyze', { method: 'POST' }),

  updateGrowth: async (payload: Partial<GrowthLog> & { metaPatch?: Partial<BootstrapData['meta']> }) =>
    (await detectMode())
      ? staticApi.updateGrowth(payload)
      : request<{ growthLog: GrowthLog; meta: BootstrapData['meta'] }>('/api/growth', {
          method: 'PATCH',
          body: JSON.stringify(payload),
        }),

  addReplyTarget: async (payload: { username: string; tier: string; why: string; cadence: string }) =>
    (await detectMode())
      ? staticApi.addReplyTarget(payload)
      : request<{ item: BootstrapData['replyTargets'][number] }>('/api/reply-targets', {
          method: 'POST',
          body: JSON.stringify(payload),
        }),

  updateReplyTarget: async (id: string, payload: Partial<BootstrapData['replyTargets'][number]>) =>
    (await detectMode())
      ? staticApi.updateReplyTarget(id, payload)
      : request<{ item: BootstrapData['replyTargets'][number] }>(`/api/reply-targets/${id}`, {
          method: 'PATCH',
          body: JSON.stringify(payload),
        }),

  deleteReplyTarget: async (id: string) =>
    (await detectMode())
      ? staticApi.deleteReplyTarget(id)
      : request<{ ok: boolean }>(`/api/reply-targets/${id}`, { method: 'DELETE' }),

  addCommentGap: async (payload: {
    sourceCreator: string;
    topic: string;
    unansweredQuestion: string;
    opportunityAngle: string;
  }) =>
    (await detectMode())
      ? staticApi.addCommentGap(payload)
      : request<{ item: BootstrapData['commentGaps'][number] }>('/api/comment-gaps', {
          method: 'POST',
          body: JSON.stringify(payload),
        }),

  updateCommentGap: async (id: string, payload: Partial<BootstrapData['commentGaps'][number]>) =>
    (await detectMode())
      ? staticApi.updateCommentGap(id, payload)
      : request<{ item: BootstrapData['commentGaps'][number] }>(`/api/comment-gaps/${id}`, {
          method: 'PATCH',
          body: JSON.stringify(payload),
        }),

  deleteCommentGap: async (id: string) =>
    (await detectMode())
      ? staticApi.deleteCommentGap(id)
      : request<{ ok: boolean }>(`/api/comment-gaps/${id}`, { method: 'DELETE' }),

  importBrandUrl: async (url: string) =>
    (await detectMode())
      ? staticApi.importBrandUrl(url)
      : request<{ url: string; title: string; description: string; preview: string }>('/api/brand/import-url', {
          method: 'POST',
          body: JSON.stringify({ url }),
        }),

  generateReplies: async (payload: { targetPost: string; targetAuthor?: string; goal?: string }) =>
    (await detectMode())
      ? staticApi.generateReplies(payload)
      : request<{ replies: ReplyOption[]; engine: string; warning?: string }>('/api/studio/replies', {
          method: 'POST',
          body: JSON.stringify(payload),
        }),

  getTechTwitter: async (refresh = false) =>
    (await detectMode())
      ? staticApi.getTechTwitter()
      : request<TechTwitterEdition>(`/api/techtwitter${refresh ? '?refresh=1' : ''}`),

  sendCommand: async (message: string) =>
    (await detectMode())
      ? staticApi.sendCommand(message)
      : request<{
          action: string;
          reply: string;
          navigateTab?: string;
          prefillText?: string;
          hooks?: HookOption[];
        }>('/api/command', {
          method: 'POST',
          body: JSON.stringify({ message }),
        }),
};
