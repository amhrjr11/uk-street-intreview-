/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import {
  CheckSquare,
  Clapperboard,
  Film,
  FolderArchive,
  Lightbulb,
  MessageSquareQuote,
  Settings,
  Video,
} from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { CaptionMakerTab } from './components/CaptionMakerTab';
import { CountryFlag } from './components/CountryFlag';
import { CreatePackTab } from './components/CreatePackTab';
import { EditChecklistTab } from './components/EditChecklistTab';
import { FollowButtonDemo } from './components/FollowButtonDemo';
import { MyPacksTab } from './components/MyPacksTab';
import { ReferenceVideoTab } from './components/ReferenceVideoTab';
import { SettingsTab } from './components/SettingsTab';
import { Toast } from './components/Toast';
import { TopicIdeasTab } from './components/TopicIdeasTab';
import { VideoStudioTab } from './components/VideoStudioTab';
import { BUILT_IN_EXAMPLE_PACKS } from './data/examples';
import { TOPIC_POOL } from './data/topics';
import type {
  ChecklistItem,
  LastUsedRecord,
  PackInput,
  ReferenceInput,
  StudioSettings,
  TabKey,
  TopicIdea,
  VideoPack,
} from './types';
import {
  DEFAULT_CHECKLIST_ITEMS,
  loadChecklist,
  loadLastUsed,
  loadSavedPacks,
  loadSeenTopicIds,
  loadSettings,
  saveChecklist,
  saveLastUsed,
  savePacks,
  saveSeenTopicIds,
  saveSettings,
} from './utils/storage';
import {
  generateExactReferencePack,
  generateFullPack,
  rotateTopicIdeas,
} from './utils/studioLogic';

const DEFAULT_FORM: PackInput = {
  topic: 'Local bus service cut in half leaving older residents stranded',
  category: 'Elderly Respect',
  age: '78',
  gender: 'woman',
  job: 'retired nurse',
  city: 'Manchester',
  emotion: 'frustrated',
  durationMode: '30s-split',
  audience: 'uk-60',
};

const NAV_TABS: Array<{ key: TabKey; label: string; shortLabel: string; icon: typeof Clapperboard }> = [
  { key: 'video', label: 'Video Studio', shortLabel: 'Video', icon: Film },
  { key: 'create', label: 'Create Pack', shortLabel: 'Create', icon: Clapperboard },
  { key: 'topics', label: 'Topic Ideas', shortLabel: 'Topics', icon: Lightbulb },
  { key: 'reference', label: 'Reference Video', shortLabel: 'Ref', icon: Video },
  { key: 'caption', label: 'Caption Maker', shortLabel: 'Caption', icon: MessageSquareQuote },
  { key: 'packs', label: 'My Packs', shortLabel: 'Packs', icon: FolderArchive },
  { key: 'checklist', label: 'Edit Checklist', shortLabel: 'Checks', icon: CheckSquare },
  { key: 'settings', label: 'Settings', shortLabel: 'Settings', icon: Settings },
];

export default function App() {
  const [activeTab, setActiveTab] = useState<TabKey>('video');
  const [savedPacks, setSavedPacks] = useState<VideoPack[]>(() => loadSavedPacks());
  const [lastUsed, setLastUsed] = useState<LastUsedRecord | null>(() => loadLastUsed());
  const [checklist, setChecklist] = useState<ChecklistItem[]>(() => loadChecklist());
  const [seenTopicIds, setSeenTopicIds] = useState<string[]>(() => loadSeenTopicIds());
  const [settings, setSettings] = useState<StudioSettings>(() => loadSettings());
  const [form, setForm] = useState<PackInput>(DEFAULT_FORM);
  const [activePack, setActivePack] = useState<VideoPack | null>(() => {
    const packs = loadSavedPacks();
    return packs[0] || BUILT_IN_EXAMPLE_PACKS[0];
  });
  const [activeReferencePack, setActiveReferencePack] = useState<VideoPack | null>(null);
  const [topicIdeas, setTopicIdeas] = useState<TopicIdea[]>(() =>
    rotateTopicIdeas(TOPIC_POOL, loadSeenTopicIds(), loadLastUsed()?.topic, 10)
  );
  const [toast, setToast] = useState<string | null>(null);
  const toastTimerRef = useRef<number | null>(null);

  useEffect(() => {
    savePacks(savedPacks);
  }, [savedPacks]);

  useEffect(() => {
    saveChecklist(checklist);
  }, [checklist]);

  useEffect(() => {
    saveSettings(settings);
  }, [settings]);

  useEffect(() => {
    return () => {
      if (toastTimerRef.current !== null) {
        window.clearTimeout(toastTimerRef.current);
      }
    };
  }, []);

  const showToast = (msg: string) => {
    if (toastTimerRef.current !== null) {
      window.clearTimeout(toastTimerRef.current);
    }
    setToast(msg);
    toastTimerRef.current = window.setTimeout(() => {
      setToast(null);
      toastTimerRef.current = null;
    }, 2000);
  };

  const handleCopy = (text: string, label = 'Copied!') => {
    if (!text) {
      showToast(label);
      return;
    }
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(
        () => showToast(label),
        () => {
          fallbackCopy(text);
          showToast(label);
        }
      );
    } else {
      fallbackCopy(text);
      showToast(label);
    }
  };

  const fallbackCopy = (text: string) => {
    const ta = document.createElement('textarea');
    ta.value = text;
    ta.style.position = 'fixed';
    ta.style.left = '-9999px';
    document.body.appendChild(ta);
    ta.focus();
    ta.select();
    try {
      document.execCommand('copy');
    } catch {
      // Ignore fallback errors in restricted environments
    }
    document.body.removeChild(ta);
  };

  const recordLastUsed = (pack: VideoPack, inputAge?: string, inputGender?: string) => {
    const record: LastUsedRecord = {
      topic: pack.topic,
      job: pack.job,
      city: pack.city,
      character: `${inputAge || ''}yo ${inputGender || ''} ${pack.job}`.trim(),
      updatedAt: new Date().toISOString(),
    };
    setLastUsed(record);
    saveLastUsed(record);
  };

  const handleGeneratePack = () => {
    const generated = generateFullPack(form);
    setActivePack(generated);
    setSavedPacks((prev) => [generated, ...prev]);
    recordLastUsed(generated, form.age, form.gender);
    showToast('Pack generated & saved!');
  };

  const handleGenerateReference = (input: ReferenceInput): VideoPack => {
    const generated = generateExactReferencePack(input);
    setActiveReferencePack(generated);
    setSavedPacks((prev) => [generated, ...prev]);
    showToast('Exact-reference pack saved!');
    return generated;
  };

  const handleRefreshTopics = () => {
    const currentIds = topicIdeas.map((t) => t.id);
    const mergedSeen = Array.from(new Set([...seenTopicIds, ...currentIds]));
    const freshBatch = rotateTopicIdeas(TOPIC_POOL, mergedSeen, lastUsed?.topic, 10);
    // If pool exhausted, reset seen list excluding current batch
    const nextSeen =
      mergedSeen.length >= TOPIC_POOL.length - 4 ? freshBatch.map((t) => t.id) : mergedSeen;
    setTopicIdeas(freshBatch);
    setSeenTopicIds(nextSeen);
    saveSeenTopicIds(nextSeen);
    showToast('10 fresh viral topics ready!');
  };

  const handleUseTopic = (idea: TopicIdea) => {
    setForm({
      topic: idea.topic,
      category: idea.category,
      age: idea.age,
      gender: idea.gender,
      job: idea.job,
      clothing: idea.clothing,
      city: idea.city,
      locationDetail: idea.locationDetail,
      emotion: idea.emotion,
      durationMode: '30s-split',
      audience: 'uk-60',
      customYesNo: idea.yesNoQuestion,
    });
    setActiveTab('create');
    window.scrollTo({ top: 0, behavior: 'smooth' });
    showToast('Topic loaded into Create Pack!');
  };

  const handleOpenSavedPack = (pack: VideoPack) => {
    if (pack.isExactReference) {
      setActiveReferencePack(pack);
      setActiveTab('reference');
    } else {
      setActivePack(pack);
      setActiveTab('create');
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSendToVideoStudio = (pack: VideoPack) => {
    setActivePack(pack);
    setActiveTab('video');
    window.scrollTo({ top: 0, behavior: 'smooth' });
    showToast(`Loaded "${pack.title}" in Video Studio`);
  };

  const handleDeletePack = (id: string) => {
    setSavedPacks((prev) => {
      const next = prev.filter((p) => p.id !== id);
      if (activePack?.id === id) {
        setActivePack(next[0] || null);
      }
      if (activeReferencePack?.id === id) {
        setActiveReferencePack(null);
      }
      return next;
    });
    showToast('Pack deleted');
  };

  const handleRestoreExamples = () => {
    setSavedPacks((prev) => {
      const existingIds = new Set(prev.map((p) => p.id));
      const missing = BUILT_IN_EXAMPLE_PACKS.filter((ex) => !existingIds.has(ex.id));
      if (missing.length === 0) return prev;
      return [...prev, ...missing];
    });
    showToast('Built-in examples restored!');
  };

  const handleToggleChecklist = (id: string) => {
    setChecklist((prev) =>
      prev.map((item) => (item.id === id ? { ...item, checked: !item.checked } : item))
    );
  };

  const handleResetChecklist = () => {
    setChecklist(DEFAULT_CHECKLIST_ITEMS.map((item) => ({ ...item, checked: false })));
    showToast('Checklist reset');
  };

  const activeShortExtend =
    activePack?.shortExtendPrompt ||
    activeReferencePack?.shortExtendPrompt ||
    BUILT_IN_EXAMPLE_PACKS[0].shortExtendPrompt;

  return (
    <div className="min-h-screen bg-[#0B0E14] text-[#F1F5F9]">
      {/* Compact Sticky Top Header */}
      <header className="sticky top-0 z-30 border-b border-[#1E2634] bg-[#0B0E14]/95 backdrop-blur-md">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-3 sm:px-6">
          <div className="flex min-w-0 items-center gap-2.5 sm:gap-3">
            <CountryFlag code="uk" size={28} />
            <span className="font-display text-lg font-extrabold tracking-tight text-white whitespace-nowrap sm:hidden">
              UK Interview Studio
            </span>
            <span className="hidden truncate font-display text-2xl font-extrabold tracking-tight text-white sm:inline">
              UK Viral Street Interview Studio
            </span>
          </div>

          <FollowButtonDemo />
        </div>

        {/* Desktop Tab Bar */}
        <nav
          aria-label="Studio navigation"
          className="hidden border-t border-[#1A2130] md:block"
        >
          <div
            role="tablist"
            className="mx-auto flex max-w-7xl items-center gap-1 overflow-x-auto px-6 py-1.5"
          >
            {NAV_TABS.map((tab) => {
              const Icon = tab.icon;
              const active = activeTab === tab.key;
              return (
                <button
                  key={tab.key}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setActiveTab(tab.key)}
                  className={`inline-flex min-h-[40px] shrink-0 items-center gap-1.5 rounded-lg px-3 py-2 text-sm font-semibold transition-colors whitespace-nowrap ${
                    active
                      ? 'bg-[#1A2230] text-white ring-1 ring-[#334155]'
                      : 'text-[#94A3B8] hover:bg-[#131822] hover:text-white'
                  }`}
                >
                  <Icon className="h-4 w-4" aria-hidden="true" />
                  <span>{tab.label}</span>
                  {tab.key === 'packs' && (
                    <span className="font-mono text-xs text-[#94A3B8] tabular-nums">
                      {savedPacks.length}
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        </nav>
      </header>

      {/* Main Content Workspace */}
      <main className="mx-auto max-w-7xl px-4 pb-24 pt-6 sm:px-6 md:pb-12">
        {activeTab === 'video' && (
          <VideoStudioTab
            activePack={activePack || BUILT_IN_EXAMPLE_PACKS[0]}
            savedPacks={savedPacks}
            settings={settings}
            onSelectPack={(pack) => setActivePack(pack)}
            onCopy={handleCopy}
            onOpenSettings={() => {
              setActiveTab('settings');
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
          />
        )}

        {activeTab === 'create' && (
          <CreatePackTab
            form={form}
            onChangeForm={setForm}
            onGenerate={handleGeneratePack}
            activePack={activePack}
            lastUsed={lastUsed}
            onCopy={handleCopy}
          />
        )}

        {activeTab === 'topics' && (
          <TopicIdeasTab
            ideas={topicIdeas}
            onRefreshIdeas={handleRefreshTopics}
            onUseTopic={handleUseTopic}
          />
        )}

        {activeTab === 'reference' && (
          <ReferenceVideoTab
            onGenerateReference={handleGenerateReference}
            activeReferencePack={activeReferencePack}
            onCopy={handleCopy}
          />
        )}

        {activeTab === 'caption' && <CaptionMakerTab onCopy={handleCopy} />}

        {activeTab === 'packs' && (
          <MyPacksTab
            packs={savedPacks}
            onOpenPack={handleOpenSavedPack}
            onSendToVideoStudio={handleSendToVideoStudio}
            onDeletePack={handleDeletePack}
            onRestoreExamples={handleRestoreExamples}
            onCopy={handleCopy}
          />
        )}

        {activeTab === 'checklist' && (
          <EditChecklistTab
            items={checklist}
            onToggleItem={handleToggleChecklist}
            onReset={handleResetChecklist}
            shortExtendPrompt={activeShortExtend}
            onCopy={handleCopy}
          />
        )}

        {activeTab === 'settings' && (
          <SettingsTab
            settings={settings}
            onChange={(next) => {
              setSettings(next);
              showToast('Settings saved');
            }}
          />
        )}
      </main>

      {/* Mobile Fixed Bottom Thumb Navigation */}
      <nav
        aria-label="Mobile studio navigation"
        className="fixed bottom-0 left-0 right-0 z-40 border-t border-[#1E2634] bg-[#0B0E14]/95 backdrop-blur-md pb-safe md:hidden"
      >
        <div className="flex overflow-x-auto">
          {NAV_TABS.map((tab) => {
            const Icon = tab.icon;
            const active = activeTab === tab.key;
            return (
              <button
                key={tab.key}
                type="button"
                aria-label={tab.label}
                aria-current={active ? 'page' : undefined}
                onClick={() => {
                  setActiveTab(tab.key);
                  window.scrollTo({ top: 0, behavior: 'smooth' });
                }}
                className={`flex min-h-[54px] min-w-[58px] flex-1 shrink-0 flex-col items-center justify-center gap-0.5 px-1.5 text-[10px] font-semibold transition-colors ${
                  active ? 'text-[#60A5FA]' : 'text-[#94A3B8]'
                }`}
              >
                <Icon className="h-4 w-4" aria-hidden="true" />
                <span className="whitespace-nowrap">{tab.shortLabel}</span>
              </button>
            );
          })}
        </div>
      </nav>

      <Toast message={toast} />
    </div>
  );
}
