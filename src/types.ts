export type AudienceKey =
  | 'uk-60'
  | 'uk-general'
  | 'usa'
  | 'australia'
  | 'france'
  | 'italy';

export type CountryFlagCode = 'uk' | 'us' | 'au' | 'fr' | 'it' | 'pl';

export type CategoryKey =
  | 'Pride/Remembrance'
  | 'Elderly Respect'
  | 'Energy Bills'
  | 'NHS'
  | 'Bank/Post Office'
  | 'Halal/Food Labels'
  | 'Safety'
  | 'Christmas'
  | 'Cost of Living'
  | 'Custom';

export type EmotionKey = 'angry' | 'proud' | 'sad' | 'frustrated' | 'happy';

export type DurationMode = '30s-split' | '10s' | '15s' | '17s' | '20s';

export type GenderKey = 'woman' | 'man';

export type SubtitleStyle =
  | 'green-highlight'
  | 'yellow-highlight'
  | 'center-one-word';

export interface CountryConfig {
  key: AudienceKey;
  label: string;
  countryName: string;
  flagCode: CountryFlagCode;
  flagEmoji: string;
  accent: string;
  currency: string;
  defaultCity: string;
  backgroundDetail: string;
  language: 'en' | 'fr' | 'it';
  endingLine: string;
  commentCta: string;
  pinnedPrefix: string;
  yesNoLabel: string;
  followLabel: string;
  followingLabel: string;
  defaultHashtags: string[];
  targetViewerNote: string;
}

export interface PackInput {
  topic: string;
  category: CategoryKey;
  age: string;
  gender: GenderKey;
  job: string;
  clothing?: string;
  city: string;
  locationDetail?: string;
  emotion: EmotionKey;
  durationMode: DurationMode;
  audience: AudienceKey;
  subtitleStyle?: SubtitleStyle;
  customQuestion?: string;
  customClip1Answer?: string;
  customClip2Line?: string;
  customYesNo?: string;
  flagOverride?: CountryFlagCode;
}

export interface DialogueBudgetResult {
  words: number;
  maxWords: number;
  durationSeconds: number;
  estimatedSeconds: number;
  status: 'OK' | 'TOO LONG';
  message: string;
}

export interface VideoPack {
  id: string;
  title: string;
  createdAt: string;
  audience: AudienceKey;
  countryFlag: CountryFlagCode;
  category: CategoryKey;
  durationMode: DurationMode;
  totalDurationSeconds: number;
  isExample?: boolean;
  isExactReference?: boolean;
  safeChangesSummary?: string;
  subtitleStyle: SubtitleStyle;
  bannerQuestion: string;
  thumbnailLine1: string;
  thumbnailLine2: string;
  hookQuote: string;
  secondQuote: string;
  yesNoQuestion: string;
  characterSummary: string;
  city: string;
  job: string;
  topic: string;
  emotion: EmotionKey;
  sections: {
    characterPrompt: string;
    thumbnailPrompt: string;
    clip1Prompt: string;
    clip1Seconds: number;
    clip1Spoken: string;
    clip2Prompt: string;
    clip2Seconds: number;
    clip2Spoken: string;
    editInstructions: string;
    uploadCaption: string;
    pinnedComment: string;
  };
  shortExtendPrompt: string;
}

export interface TopicIdea {
  id: string;
  hookTitle: string;
  topic: string;
  category: CategoryKey;
  age: string;
  gender: GenderKey;
  job: string;
  clothing: string;
  city: string;
  locationDetail: string;
  emotion: EmotionKey;
  whyComment: string;
  yesNoQuestion: string;
  seasonalTag?: string;
}

export interface ReferenceInput {
  duration: '10s' | '15s' | '17s' | '20s';
  characterDescription: string;
  location: string;
  exactDialogue: string;
  subtitleStyle: SubtitleStyle;
  ending: string;
  audience: AudienceKey;
  bannerQuestion?: string;
  category?: CategoryKey;
  emotion?: EmotionKey;
  referenceFileName?: string;
}

export interface LastUsedRecord {
  topic: string;
  character: string;
  job: string;
  city: string;
  updatedAt: string;
}

export interface ChecklistItem {
  id: string;
  label: string;
  detail: string;
  checked: boolean;
  isEndingCheck?: boolean;
}

export type TabKey =
  | 'video'
  | 'create'
  | 'topics'
  | 'reference'
  | 'caption'
  | 'packs'
  | 'checklist'
  | 'settings';

export interface StudioSettings {
  imageModel: string;
  videoModel: string;
  textModel: string;
  defaultSubtitleStyle: SubtitleStyle;
  hookCutFirstDefault: boolean;
  includeThumbFrameDefault: boolean;
}

export interface RenderedVideoInfo {
  fileName: string;
  mimeType: string;
  durationSeconds: number;
  width: number;
  height: number;
  sizeBytes: number;
  createdAt: string;
}

