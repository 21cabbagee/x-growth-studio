export interface EnvStatus {
  apify: { configured: boolean; actorId: string };
  gemini: { configured: boolean; model: string };
  anthropic: { configured: boolean; model: string };
}

export interface MetaInfo {
  ownerName: string;
  ownerHandle: string;
  ownerUrl: string;
  websiteUrl: string;
  currentFollowers: number;
  currentFollowing: number;
  currentPosts: number;
  isVerified: boolean;
  lastSnapshotAt: string;
}

export interface Creator {
  id: string;
  username: string;
  displayName: string;
  category: string;
  followers: number;
  postsCount: number;
  avgEngagement: number;
  bio: string;
  dataSource: 'sample' | 'manual' | 'apify_live' | string;
  lastScrapedAt: string | null;
  notes?: string;
}

export interface StudioConfig {
  id: string;
  name: string;
  category: string;
  brandContext: string;
  icp: string;
  contentPillars: string[];
  analysisInstructions: string;
  generationInstructions: string;
  ctaTemplates: string[];
  includeCtaRatio: string;
  updatedAt: string;
}

export interface VisualCardData {
  eyebrow?: string;
  title: string;
  leftHeading?: string;
  leftItems?: string[];
  rightHeading?: string;
  rightItems?: string[];
  body?: string;
  footer?: string;
}

export interface FeedItem {
  id: string;
  configId: string;
  runId: string;
  status: 'ready' | 'approved' | 'queued' | 'skipped' | string;
  dataSource: string;
  createdAt: string;
  original: {
    username: string;
    displayName: string;
    text: string;
    views: number;
    likes: number;
    reposts: number;
    replies: number;
    bookmarks: number;
    visualType: string;
    visualSummary: string;
    commentsSample?: string[];
  };
  analysis: {
    hookFormula: string;
    structure: string;
    engagementDriver: string;
    commentGap: string;
  };
  remixed: {
    text: string;
    format: string;
    pillar: string;
    visualType: string;
    visualTheme: 'light' | 'dark';
    visualCard: VisualCardData | null;
    ctaIncluded: boolean;
    autoDmKeyword?: string;
    rationale: string;
  };
}

export interface PipelineRun {
  id: string;
  configId: string;
  configName: string;
  postsPerCreator: number;
  topN: number;
  lookbackDays: number;
  mode: string;
  status: string;
  creatorsProcessed: number;
  itemsGenerated: number;
  logs: string[];
  startedAt: string;
  finishedAt: string;
}

export interface AutoDmConfig {
  enabled: boolean;
  keyword: string;
  followRequired: boolean;
  repliesOnly: boolean;
  retweetRequired: boolean;
  dmMessage: string;
  mentionsDmInTweet: boolean;
  windowNote: string;
}

export interface DraftItem {
  id: string;
  text: string;
  tweets: string[];
  format: 'single' | 'thread' | 'lead_magnet' | string;
  status: 'draft' | 'scheduled' | 'published' | string;
  scheduledFor: string;
  visualTheme: 'light' | 'dark';
  visualCard?: VisualCardData | null;
  autoDm: AutoDmConfig;
  sourceFeedId?: string;
  createdAt: string;
}

export interface ContextFile {
  id: string;
  label: string;
  description: string;
  format: 'markdown' | 'json';
  content: string;
  updatedAt: string | null;
  bytes: number;
}

export interface OwnPost {
  id: string;
  text: string;
  postedAt: string;
  views: number;
  likes: number;
  replies: number;
  reposts: number;
  bookmarks: number;
  hasMedia: boolean;
  source: string;
  note?: string;
}

export interface OwnAnalysis {
  summary: string;
  doubleDownOn: string[];
  dropOrFix: string[];
  next3PostIdeas: string[];
  engine: string;
  analyzedAt: string;
}

export interface ReplyTarget {
  id: string;
  username: string;
  tier: string;
  why: string;
  cadence: string;
  status: string;
  lastEngagedAt: string;
}

export interface CommentGap {
  id: string;
  sourceCreator: string;
  topic: string;
  unansweredQuestion: string;
  opportunityAngle: string;
  status: string;
}

export interface GrowthMilestone {
  id: string;
  label: string;
  target: string;
  done: boolean;
}

export interface GrowthLog {
  dailyTarget: number;
  postsToday: number;
  repliesToday: number;
  weeklyStreakDays: number;
  milestones: GrowthMilestone[];
}

export interface HookOption {
  id: string;
  text: string;
  angle: string;
  length: number;
  bestFor: string;
}

export interface ReplyOption {
  id: string;
  text: string;
  style: string;
  length: number;
  whyItWorks: string;
}

export interface BootstrapData {
  meta: MetaInfo;
  creators: Creator[];
  configs: StudioConfig[];
  feed: FeedItem[];
  pipelineRuns: PipelineRun[];
  drafts: DraftItem[];
  ownPosts: OwnPost[];
  replyTargets: ReplyTarget[];
  commentGaps: CommentGap[];
  growthLog: GrowthLog;
  ownAnalysis: OwnAnalysis | null;
  contextFiles: ContextFile[];
  envStatus: EnvStatus;
}

export interface TechTwitterStory {
  id: string;
  sectionCode: string;
  sectionName: string;
  headline: string;
  summary: string;
  byline?: string;
  sourceUrl: string;
  isExternalSource: boolean;
}

export interface TechTwitterEdition {
  sourceUrl: string;
  editionDate: string;
  discourseForecast: string;
  fetchedAt: string;
  storyCount: number;
  sections: string[];
  stories: TechTwitterStory[];
  cached?: boolean;
  warning?: string;
}

export type TabId = 'feed' | 'radar' | 'studio' | 'creators' | 'pipeline' | 'context' | 'growth';
