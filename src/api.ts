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
  StudioConfig,
  VisualCardData,
} from './types';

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
  bootstrap: () => request<BootstrapData>('/api/bootstrap'),

  testSettings: () =>
    request<{
      apify: { ok: boolean; message: string };
      gemini: { ok: boolean; message: string };
      anthropic: { ok: boolean; message: string };
      envStatus: BootstrapData['envStatus'];
    }>('/api/settings/test', { method: 'POST' }),

  addCreator: (payload: { username: string; category: string; notes?: string }) =>
    request<{ creator: Creator; warning?: string | null }>('/api/creators', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),

  scrapeCreator: (id: string) =>
    request<{ creator: Creator }>(`/api/creators/${id}/scrape`, { method: 'POST' }),

  deleteCreator: (id: string) => request<{ ok: boolean }>(`/api/creators/${id}`, { method: 'DELETE' }),

  createConfig: (payload: Partial<StudioConfig>) =>
    request<{ config: StudioConfig }>('/api/configs', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),

  updateConfig: (id: string, payload: Partial<StudioConfig>) =>
    request<{ config: StudioConfig }>(`/api/configs/${id}`, {
      method: 'PUT',
      body: JSON.stringify(payload),
    }),

  runPipeline: (payload: {
    configId: string;
    postsPerCreator: number;
    topN: number;
    lookbackDays: number;
    maxCreators: number;
  }) =>
    request<{ run: PipelineRun; newItems: FeedItem[] }>('/api/pipeline/run', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),

  updateFeedItem: (id: string, payload: { status?: string; remixedText?: string; visualTheme?: 'light' | 'dark' }) =>
    request<{ item: FeedItem }>(`/api/feed/${id}`, {
      method: 'PATCH',
      body: JSON.stringify(payload),
    }),

  deleteFeedItem: (id: string) => request<{ ok: boolean }>(`/api/feed/${id}`, { method: 'DELETE' }),

  promoteToDraft: (id: string) =>
    request<{ draft: DraftItem; item: FeedItem }>(`/api/feed/${id}/to-draft`, { method: 'POST' }),

  generateHooks: (payload: {
    sourceText: string;
    sourceType: string;
    format: string;
    feedback?: string;
    likedHooks?: string[];
  }) =>
    request<{ hooks: HookOption[]; engine: string; warning?: string }>('/api/studio/hooks', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),

  expandPost: (payload: { hook: string; sourceText: string; format: string; keyword?: string }) =>
    request<{
      tweets: string[];
      suggestedVisualTheme: 'light' | 'dark';
      card: VisualCardData;
      engine: string;
      warning?: string;
    }>('/api/studio/expand', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),

  saveContextFile: (fileId: string, content: string) =>
    request<{ file: ContextFile }>(`/api/context/${encodeURIComponent(fileId)}`, {
      method: 'PUT',
      body: JSON.stringify({ content }),
    }),

  createDraft: (payload: Partial<DraftItem>) =>
    request<{ draft: DraftItem }>('/api/drafts', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),

  updateDraft: (id: string, payload: Partial<DraftItem>) =>
    request<{ draft: DraftItem }>(`/api/drafts/${id}`, {
      method: 'PUT',
      body: JSON.stringify(payload),
    }),

  deleteDraft: (id: string) => request<{ ok: boolean }>(`/api/drafts/${id}`, { method: 'DELETE' }),

  addOwnPost: (payload: Partial<OwnPost>) =>
    request<{ post: OwnPost }>('/api/own-posts', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),

  deleteOwnPost: (id: string) => request<{ ok: boolean }>(`/api/own-posts/${id}`, { method: 'DELETE' }),

  analyzeOwnPosts: () =>
    request<{ analysis: OwnAnalysis }>('/api/own-posts/analyze', { method: 'POST' }),

  updateGrowth: (payload: Partial<GrowthLog> & { metaPatch?: Partial<BootstrapData['meta']> }) =>
    request<{ growthLog: GrowthLog; meta: BootstrapData['meta'] }>('/api/growth', {
      method: 'PATCH',
      body: JSON.stringify(payload),
    }),

  addReplyTarget: (payload: { username: string; tier: string; why: string; cadence: string }) =>
    request<{ item: BootstrapData['replyTargets'][number] }>('/api/reply-targets', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),

  updateReplyTarget: (id: string, payload: Partial<BootstrapData['replyTargets'][number]>) =>
    request<{ item: BootstrapData['replyTargets'][number] }>(`/api/reply-targets/${id}`, {
      method: 'PATCH',
      body: JSON.stringify(payload),
    }),

  deleteReplyTarget: (id: string) => request<{ ok: boolean }>(`/api/reply-targets/${id}`, { method: 'DELETE' }),

  addCommentGap: (payload: {
    sourceCreator: string;
    topic: string;
    unansweredQuestion: string;
    opportunityAngle: string;
  }) =>
    request<{ item: BootstrapData['commentGaps'][number] }>('/api/comment-gaps', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),

  updateCommentGap: (id: string, payload: Partial<BootstrapData['commentGaps'][number]>) =>
    request<{ item: BootstrapData['commentGaps'][number] }>(`/api/comment-gaps/${id}`, {
      method: 'PATCH',
      body: JSON.stringify(payload),
    }),

  deleteCommentGap: (id: string) => request<{ ok: boolean }>(`/api/comment-gaps/${id}`, { method: 'DELETE' }),

  importBrandUrl: (url: string) =>
    request<{ url: string; title: string; description: string; preview: string }>('/api/brand/import-url', {
      method: 'POST',
      body: JSON.stringify({ url }),
    }),

  sendCommand: (message: string) =>
    request<{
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
