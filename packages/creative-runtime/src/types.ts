export interface IProductResearchInput {
  productName: string;
  productDescription: string;
  productCategory: string;
  shopifyProductId?: string;
  productUrl?: string;
  uploadedAssetIds?: string[];
  targetCountry?: string;
  targetAudience?: string;
  brandVoice?: string;
}

export interface IProductIntelligenceProfile {
  productName: string;
  niche: string;
  painPoints: string[];
  buyingMotivations: string[];
  emotionalTriggers: string[];
  primaryBenefit: string;
}

export interface ICompetitorRecord {
  brand: string;
  productName: string;
  positioning: string;
  offer: string;
  pricePoint: string;
  messagingAngle: string;
  ctaStyle: string;
}

export interface ICreativePattern {
  id: string;
  patternType: 'HOOK' | 'STRUCTURE' | 'PACING' | 'CTA' | 'OFFER';
  name: string;
  description: string;
  effectivenessScore: number;
}

export interface IHookRecord {
  id: string;
  category: 'Curiosity' | 'Problem' | 'Shock' | 'Social Proof' | 'Authority' | 'UGC' | 'Demonstration' | 'Comparison' | 'Before & After' | 'Scarcity';
  headline: string;
  visualDirection: string;
  estimatedCtr: number;
}

export interface ICaptionRecord {
  id: string;
  style: 'PRIMARY' | 'SHORT' | 'LONG' | 'CTA_ENDING';
  text: string;
  emojiStyle: string;
}

export interface ICreativeDNA {
  visualStyle: string;
  tone: string;
  pacing: string;
  energy: string;
  editingStyle: string;
  musicPreference: string;
  captionStyle: string;
  ctaStyle: string;
  audiencePsychology: string;
  conversionAngle: string;
}

export interface ICreativeResearchReport {
  id: string;
  tenantId: string;
  input: IProductResearchInput;
  productProfile: IProductIntelligenceProfile;
  competitors: ICompetitorRecord[];
  patterns: ICreativePattern[];
  hooks: IHookRecord[];
  captions: ICaptionRecord[];
  creativeDna: ICreativeDNA;
  createdAt: string;
  workflowId: string;
}

/* ========================================================================== */
/* MILESTONE 2: VIDEO INTELLIGENCE TYPES                                      */
/* ========================================================================== */

export interface IVideoAnalysisInput {
  assetId: string;
  fileUrl?: string;
  mimeType?: string;
  creativeDnaId?: string;
  researchReportId?: string;
}

export interface IVideoMetadata {
  durationSeconds: number;
  fps: number;
  resolution: { width: number; height: number };
  aspectRatio: '9:16' | '1:1' | '16:9';
  codec: string;
  bitrateKbps: number;
  orientation: 'PORTRAIT' | 'LANDSCAPE' | 'SQUARE';
  fileSizeBytes: number;
}

export interface IVisualAnalysis {
  sceneBoundaries: number[];
  productShotsCount: number;
  facesDetected: number;
  handsDetected: boolean;
  logosDetected: string[];
  textOnScreen: string[];
  cameraMovement: 'ZOOM_IN' | 'PAN' | 'STATIC' | 'DYNAMIC';
  motionIntensityScore: number; // 0.0 to 1.0
  lightingQuality: 'HIGH' | 'MEDIUM' | 'LOW';
  shakinessScore: number;
  colorPalette: string[];
  environment: 'INDOOR' | 'OUTDOOR';
  shotType: 'CLOSE_UP' | 'MEDIUM' | 'WIDE';
}

export interface ISpeechWord {
  word: string;
  start: number;
  end: number;
}

export interface ISpeechAnalysis {
  transcript: string;
  wordTimestamps: ISpeechWord[];
  speakerCount: number;
  silenceIntervals: { start: number; end: number }[];
  wordsPerMinute: number;
  emotionalTone: 'ENTHUSIASTIC' | 'CONFIDENT' | 'CONVERSATIONAL' | 'URGENT';
}

export interface IAudioAnalysis {
  musicDetected: boolean;
  backgroundNoiseLevel: number;
  beatPositionsSeconds: number[];
  bpm: number;
  loudnessDb: number;
  energyCurve: number[];
}

export interface ISceneSegment {
  sceneId: string;
  startTime: number;
  endTime: number;
  duration: number;
  thumbnailUrl: string;
  transcript: string;
  detectedObjects: string[];
  facesDetected: number;
  productPresent: boolean;
  movementScore: number;
  qualityScore: number;
  hookScore: number;
  storyContribution: 'HOOK' | 'PROBLEM' | 'SOLUTION' | 'DEMO' | 'CTA';
}

export interface ICreativeScores {
  hookPotentialScore: number; // 1.0 - 5.0
  productFocusScore: number;
  retentionScore: number;
  ugcProbabilityScore: number;
  visualQualityScore: number;
  conversionPotentialScore: number;
}

export interface IImageAnalysis {
  productPresent: boolean;
  backgroundType: string;
  brandingElements: string[];
  textOnImage: string[];
  dominantColors: string[];
  composition: string;
  qualityScore: number;
  potentialUsage: 'HEADER_BANNER' | 'STORY_OVERLAY' | 'THUMBNAIL';
}

export interface IVideoIntelligenceProfile {
  id: string;
  tenantId: string;
  assetId: string;
  videoMetadata: IVideoMetadata;
  visualAnalysis: IVisualAnalysis;
  speechAnalysis: ISpeechAnalysis;
  audioAnalysis: IAudioAnalysis;
  scenes: ISceneSegment[];
  creativeScores: ICreativeScores;
  createdAt: string;
  workflowId: string;
}

/* ========================================================================== */
/* MILESTONE 3: TIMELINE INTELLIGENCE TYPES                                   */
/* ========================================================================== */

export type StoryStructureType =
  | 'HOOK_PROBLEM_SOLUTION_CTA'
  | 'UGC_TESTIMONIAL'
  | 'PAS'
  | 'DEMO_FIRST'
  | 'BEFORE_AFTER'
  | 'COMPARISON'
  | 'LIFESTYLE'
  | 'CREATOR_STORY';

export interface ITimelineInput {
  researchReportId: string;
  videoAnalysisId: string;
  durationTargetSeconds?: number;
  aspectRatio?: '9:16' | '1:1' | '16:9';
  userGoal?: string;
}

export interface ITimelineClip {
  clipId: string;
  sceneId: string;
  sourceAssetId: string;
  startTime: number;
  endTime: number;
  duration: number;
  playbackSpeed: number; // e.g. 1.0, 1.25, 0.9
  zoom: number; // 1.0 to 1.5
  crop: string;
  transition: 'CUT' | 'DISSOLVE' | 'ZOOM_IN' | 'FADE' | 'SWIPE';
  captionReference?: string;
  musicMarker?: string;
  ctaMarker?: string;
  qualityScore: number;
  storyContribution: 'HOOK' | 'PROBLEM' | 'SOLUTION' | 'DEMO' | 'CTA';
}

export interface ITimelineTrack {
  trackId: string;
  type: 'VIDEO' | 'AUDIO' | 'MUSIC' | 'CAPTION' | 'OVERLAY' | 'TRANSITION';
  clips: ITimelineClip[];
}

export interface ITimelineBlueprint {
  timelineId: string;
  variantId: string;
  variantName: string;
  storyStructure: StoryStructureType;
  durationSeconds: number;
  aspectRatio: '9:16' | '1:1' | '16:9';
  tracks: ITimelineTrack[];
  hookOptimizationScore: number; // 1.0 - 5.0
  overallQualityScore: number;
  createdAt: string;
}

export interface ITimelineEngineResult {
  id: string;
  tenantId: string;
  researchReportId: string;
  videoAnalysisId: string;
  primaryTimeline: ITimelineBlueprint;
  variants: ITimelineBlueprint[];
  totalVariantsCount: number;
  createdAt: string;
  workflowId: string;
}

/* ========================================================================== */
/* MILESTONE 4: AI EDITING ENGINE TYPES                                       */
/* ========================================================================== */

export interface IEditingInput {
  timelineResultId: string;
  timelineId?: string;
  brandColor?: string;
  captionTemplate?: string;
}

export interface ICaptionConfig {
  style: string;
  animation: 'WORD_POP' | 'TYPEWRITER' | 'BOUNCE' | 'FADE_IN';
  fontName: string;
  fontSize: number;
  textColor: string;
  highlightColor: string;
  safeZone: { top: number; bottom: number };
  emojiEnabled: boolean;
}

export interface ITransitionConfig {
  type: 'CUT' | 'FADE' | 'ZOOM' | 'WHIP' | 'SLIDE' | 'BLUR' | 'FLASH' | 'SPEED';
  durationSeconds: number;
}

export interface IMotionConfig {
  zoomScale: number;
  panDirection: string;
  punchInSecond: number;
  motionBlur: boolean;
  shakeIntensity: number;
}

export interface IAudioConfig {
  voiceNormalizationDb: number;
  silenceRemovalThresholdDb: number;
  backgroundMusicDuckingDb: number;
  beatSyncBpm: number;
}

export interface IColorConfig {
  brightness: number;
  contrast: number;
  saturation: number;
  temperature: number;
  lutPreset: string;
  brandLook: string;
}

export interface IMusicConfig {
  musicStartSecond: number;
  dropSecond: number;
  volumeAutomation: { time: number; volume: number }[];
}

export interface IEffectConfig {
  overlayType: 'CALLOUT' | 'PRODUCT_HIGHLIGHT' | 'PRICE_TAG' | 'PROGRESS_BAR' | 'COUNTDOWN' | 'CTA_BANNER';
  startSecond: number;
  endSecond: number;
  label: string;
}

export type IExportProjectAdapterFormat = 'REMOTION' | 'FFMPEG' | 'PREMIERE_XML' | 'DAVINCI_RESOLVE' | 'CAPCUT_EXPORT';

export interface IEditingProject {
  id: string;
  tenantId: string;
  timelineResultId: string;
  timelineBlueprint: ITimelineBlueprint;
  captionConfig: ICaptionConfig;
  transitionConfig: ITransitionConfig;
  motionConfig: IMotionConfig;
  audioConfig: IAudioConfig;
  colorConfig: IColorConfig;
  musicConfig: IMusicConfig;
  effectConfigs: IEffectConfig[];
  exportAdapters: Record<IExportProjectAdapterFormat, Record<string, unknown>>;
  qualityScore: number;
  createdAt: string;
  workflowId: string;
}

/* ========================================================================== */
/* MILESTONE 5: RENDERING & VARIANT GENERATION ENGINE TYPES                   */
/* ========================================================================== */

export interface IRenderInput {
  editingProjectId: string;
  resolution?: '1080x1920' | '1080x1080' | '1920x1080';
  fps?: 30 | 60 | 24;
  format?: 'mp4' | 'webm';
  variantCountTarget?: number;
}

export interface IRenderedVariant {
  variantId: string;
  variantName: string;
  styleTag: string;
  hookType: string;
  aspectRatio: '9:16' | '1:1' | '16:9';
  resolution: string;
  fps: number;
  fileSizeBytes: number;
  storagePath: string;
  downloadUrl: string;
  thumbnailUrl: string;
  gifPreviewUrl: string;
  qualityScores: ICreativeScores;
  createdAt: string;
}

export interface IRenderJobResult {
  id: string;
  tenantId: string;
  editingProjectId: string;
  primaryRender: IRenderedVariant;
  variants: IRenderedVariant[];
  totalVariantsCount: number;
  exportFormats: {
    mp4Url: string;
    webmUrl: string;
    gifPreviewUrl: string;
    thumbnailJpgUrl: string;
    timelineJsonUrl: string;
    premiereXmlUrl: string;
    capcutProjectUrl: string;
  };
  workerLogs: string[];
  status: 'COMPLETED' | 'FAILED';
  createdAt: string;
  workflowId: string;
}

/* ========================================================================== */
/* MILESTONE 6: AUTONOMOUS PUBLISHING, EXPERIMENTATION & LEARNING TYPES        */
/* ========================================================================== */

export interface IPublishInput {
  renderJobResultId: string;
  variantIds?: string[];
  campaignName: string;
  dailyBudget: number;
  adAccountId?: string;
}

export interface IExperimentInput {
  publishId: string;
  testType: 'HOOK' | 'CTA' | 'THUMBNAIL' | 'AUDIENCE' | 'CREATIVE';
  dailyBudgetPerVariant: number;
}

export interface IPerformanceMetrics {
  spend: number;
  roas: number;
  ctr: number;
  cpa: number;
  cpc: number;
  cpm: number;
  frequency: number;
  purchases: number;
  revenue: number;
  aov: number;
  thumbStopRate: number;
  hookRetention: number;
  watchPct25: number;
  watchPct50: number;
  watchPct75: number;
  watchPct100: number;
}

export interface IWinnerRecord {
  winningVariantId: string;
  winningHook: string;
  winningCta: string;
  winningThumbnail: string;
  winningAudience: string;
  confidenceScore: number; // e.g. 0.96 (96%)
  metrics: IPerformanceMetrics;
}

export interface IOptimizationRecommendation {
  action: 'SCALE_BUDGET' | 'PAUSE_CREATIVE' | 'DUPLICATE_CAMPAIGN' | 'REFRESH_CREATIVE';
  targetVariantId: string;
  reason: string;
  budgetAdjustmentPct?: number;
}

export interface IPublishingResult {
  id: string;
  tenantId: string;
  renderJobResultId: string;
  campaignId: string;
  adSetId: string;
  adIds: string[];
  status: 'DRAFT' | 'SCHEDULED' | 'PUBLISHED' | 'PAUSED' | 'CANCELLED';
  createdAt: string;
  workflowId: string;
}

/* ========================================================================== */
/* BUSINESS ORCHESTRATOR & OPERATING SYSTEM TYPES                             */
/* ========================================================================== */

export type BusinessWorkflowStage =
  | 'INIT'
  | 'RESEARCH'
  | 'STRATEGY'
  | 'CREATIVE_GEN'
  | 'SPECIALIST_DEBATE'
  | 'QUALITY_EVAL'
  | 'REGENERATION'
  | 'TIMELINE_GEN'
  | 'EDITING'
  | 'RENDERING'
  | 'PUBLISHING'
  | 'PERFORMANCE_COLLECTION'
  | 'LEARNING'
  | 'MEMORY_EVOLUTION'
  | 'COMPLETED'
  | 'FAILED';

export interface IBusinessEvent {
  eventId: string;
  tenantId: string;
  workflowId: string;
  runId: string;
  eventType:
    | 'WorkflowStarted'
    | 'ResearchCompleted'
    | 'ConceptGenerated'
    | 'SpecialistDebateCompleted'
    | 'QualityGateEvaluated'
    | 'RegenerationTriggered'
    | 'RenderStarted'
    | 'RenderCompleted'
    | 'PublishingStarted'
    | 'PublishingCompleted'
    | 'LearningCompleted';
  stage: BusinessWorkflowStage;
  payload: Record<string, unknown>;
  timestamp: string;
}

export interface ICheckpointState {
  workflowId: string;
  runId: string;
  tenantId: string;
  lastCompletedStage: BusinessWorkflowStage;
  completedStages: BusinessWorkflowStage[];
  stageOutputs: Record<string, unknown>;
  updatedAt: string;
}

export interface IBusinessWorkflowInput {
  workflowName: string;
  tenantId: string;
  productName: string;
  productDescription: string;
  productCategory: string;
  shopifyProductId?: string;
  productUrl?: string;
  uploadedAssetIds?: string[];
  campaignName?: string;
  dailyBudget?: number;
  adAccountId?: string;
  checkpointRunId?: string;
}

export interface IBusinessWorkflowResult {
  runId: string;
  workflowName: string;
  tenantId: string;
  status: 'COMPLETED' | 'FAILED' | 'RESUMED';
  lastCompletedStage: BusinessWorkflowStage;
  researchReport?: ICreativeResearchReport;
  videoProfile?: IVideoIntelligenceProfile;
  timelineBlueprint?: ITimelineBlueprint;
  editingProject?: IEditingProject;
  renderJob?: IRenderJobResult;
  publishingResult?: IPublishingResult;
  eventsEmittedCount: number;
  checkpointSaved: boolean;
  createdAt: string;
}

export interface IBusinessWorkflow {
  name: string;
  description: string;
  execute(input: IBusinessWorkflowInput): Promise<IBusinessWorkflowResult>;
}

export interface IBusinessAgent {
  id: string;
  name: string;
  role: string;
  evaluate(context: Record<string, unknown>): Promise<Record<string, unknown>>;
}

export interface IBusinessTool {
  id: string;
  name: string;
  category: string;
  execute(args: Record<string, unknown>): Promise<Record<string, unknown>>;
}

