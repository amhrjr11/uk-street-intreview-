import { BUILT_IN_EXAMPLE_PACKS } from '../data/examples';
import type {
  ChecklistItem,
  LastUsedRecord,
  StudioSettings,
  VideoPack,
} from '../types';

const KEYS = {
  packs: 'uk_studio_saved_packs_v1',
  lastUsed: 'uk_studio_last_used_v1',
  checklist: 'uk_studio_checklist_v1',
  seenTopics: 'uk_studio_seen_topics_v1',
  settings: 'uk_studio_settings_v1',
};

export const DEFAULT_SETTINGS: StudioSettings = {
  imageModel: 'gemini-3.1-flash-lite-image',
  videoModel: 'gemini-omni-1.2-flash',
  textModel: 'gemini-helium',
  defaultSubtitleStyle: 'green-highlight',
  hookCutFirstDefault: false,
  includeThumbFrameDefault: true,
};

export const DEFAULT_CHECKLIST_ITEMS: ChecklistItem[] = [
  {
    id: 'chk-transcribe',
    label: 'Transcribe clips',
    detail: 'Transcribe Clip 1 and Clip 2 audio word-for-word before cutting.',
    checked: false,
  },
  {
    id: 'chk-order',
    label: 'Verify order',
    detail: 'Confirm Clip 1 plays first and Clip 2 Extend continues seamlessly.',
    checked: false,
  },
  {
    id: 'chk-hook',
    label: 'Hook cut first',
    detail: 'Place the most important hook line in the first second, then full story.',
    checked: false,
  },
  {
    id: 'chk-thumb',
    label: 'Thumbnail 1 frame (0.03s) + embedded cover',
    detail: 'Drop thumbnail as 1 frame at 0.03s at the start and embed as video cover.',
    checked: false,
  },
  {
    id: 'chk-banner',
    label: 'Top banner — NO page name',
    detail: 'White rounded box, bold black ALL-CAPS question, zero page names or handles.',
    checked: false,
  },
  {
    id: 'chk-follow',
    label: 'Follow button top-right alternating 1s',
    detail: 'Blue rounded "+ Follow" / checkmark "Following" with hand cursor clicking every 1s.',
    checked: false,
  },
  {
    id: 'chk-subs',
    label: 'Subtitles timed to speech (both speakers)',
    detail: 'Bold white words below middle, word-by-word green/yellow highlight or one-word centre, black outline.',
    checked: false,
  },
  {
    id: 'chk-flag',
    label: 'Circular country flag bottom-right',
    detail: 'Correct country flag (UK/USA/AU/FR/IT), circular, medium-big, clean edges.',
    checked: false,
  },
  {
    id: 'chk-dress',
    label: 'Dress & face continuity check',
    detail: 'Same face, same jacket/clothing, same microphone, same street across thumbnail, Clip 1, and Clip 2.',
    checked: false,
  },
  {
    id: 'chk-lufs',
    label: 'Voice pitch + loudness matched (-14 LUFS)',
    detail: 'Match voice pitch and loudness across both clips at ~-14 LUFS each. No background music.',
    checked: false,
  },
  {
    id: 'chk-eyes',
    label: 'Eyes NO red frame-check (start / middle / end)',
    detail: 'Inspect start, middle, and end frames: bright white sclera, NO red eyes, NO pink eyelids, NO tears.',
    checked: false,
  },
  {
    id: 'chk-ending',
    label: 'Ending complete (pointing + yes/no question)',
    detail: 'If dialogue cuts off before "Yes or no? Tell me in the comments!", HOLD for posting and run Short Extend prompt.',
    checked: false,
    isEndingCheck: true,
  },
  {
    id: 'chk-deliver',
    label: 'MP4 + zip delivered (native quality)',
    detail: 'Native resolution, NO brightness/effects/colour changes. Export MP4 + zip ready to post.',
    checked: false,
  },
];

function safeParse<T>(raw: string | null, fallback: T): T {
  if (!raw) return fallback;
  try {
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

export function loadSavedPacks(): VideoPack[] {
  if (typeof window === 'undefined') return BUILT_IN_EXAMPLE_PACKS;
  const raw = window.localStorage.getItem(KEYS.packs);
  if (!raw) {
    window.localStorage.setItem(KEYS.packs, JSON.stringify(BUILT_IN_EXAMPLE_PACKS));
    return BUILT_IN_EXAMPLE_PACKS;
  }
  const parsed = safeParse<VideoPack[]>(raw, BUILT_IN_EXAMPLE_PACKS);
  return Array.isArray(parsed) && parsed.length > 0 ? parsed : BUILT_IN_EXAMPLE_PACKS;
}

export function savePacks(packs: VideoPack[]): void {
  if (typeof window === 'undefined') return;
  window.localStorage.setItem(KEYS.packs, JSON.stringify(packs));
}

export function loadLastUsed(): LastUsedRecord | null {
  if (typeof window === 'undefined') return null;
  return safeParse<LastUsedRecord | null>(window.localStorage.getItem(KEYS.lastUsed), null);
}

export function saveLastUsed(record: LastUsedRecord): void {
  if (typeof window === 'undefined') return;
  window.localStorage.setItem(KEYS.lastUsed, JSON.stringify(record));
}

export function loadChecklist(): ChecklistItem[] {
  if (typeof window === 'undefined') return DEFAULT_CHECKLIST_ITEMS;
  const parsed = safeParse<ChecklistItem[] | null>(
    window.localStorage.getItem(KEYS.checklist),
    null
  );
  if (!parsed || !Array.isArray(parsed) || parsed.length !== DEFAULT_CHECKLIST_ITEMS.length) {
    return DEFAULT_CHECKLIST_ITEMS;
  }
  return parsed;
}

export function saveChecklist(items: ChecklistItem[]): void {
  if (typeof window === 'undefined') return;
  window.localStorage.setItem(KEYS.checklist, JSON.stringify(items));
}

export function loadSeenTopicIds(): string[] {
  if (typeof window === 'undefined') return [];
  const parsed = safeParse<string[]>(window.localStorage.getItem(KEYS.seenTopics), []);
  return Array.isArray(parsed) ? parsed : [];
}

export function saveSeenTopicIds(ids: string[]): void {
  if (typeof window === 'undefined') return;
  window.localStorage.setItem(KEYS.seenTopics, JSON.stringify(ids));
}

export function loadSettings(): StudioSettings {
  if (typeof window === 'undefined') return DEFAULT_SETTINGS;
  const parsed = safeParse<Partial<StudioSettings>>(
    window.localStorage.getItem(KEYS.settings),
    {}
  );
  return { ...DEFAULT_SETTINGS, ...parsed };
}

export function saveSettings(settings: StudioSettings): void {
  if (typeof window === 'undefined') return;
  window.localStorage.setItem(KEYS.settings, JSON.stringify(settings));
}
