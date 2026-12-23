import { AlertTriangle, Clock, Sparkles } from 'lucide-react';
import { useState } from 'react';
import {
  AUDIENCE_OPTIONS,
  CATEGORY_OPTIONS,
  COUNTRY_CONFIGS,
  DURATION_OPTIONS,
  EMOTION_OPTIONS,
} from '../data/countries';
import type { LastUsedRecord, PackInput, VideoPack } from '../types';
import {
  checkRepeatWarning,
  evaluateDialogueBudget,
} from '../utils/studioLogic';
import { CountryFlag } from './CountryFlag';
import { PackOutputView } from './PackOutputView';

interface CreatePackTabProps {
  form: PackInput;
  onChangeForm: (next: PackInput) => void;
  onGenerate: () => void;
  activePack: VideoPack | null;
  lastUsed: LastUsedRecord | null;
  onCopy: (text: string, label?: string) => void;
}

export function CreatePackTab({
  form,
  onChangeForm,
  onGenerate,
  activePack,
  lastUsed,
  onCopy,
}: CreatePackTabProps) {
  const [timerText, setTimerText] = useState(
    'Why are you upset today? Our bank shut last Friday and I want to talk to a real person.'
  );
  const [timerSeconds, setTimerSeconds] = useState<number>(15);
  const [showAdvanced, setShowAdvanced] = useState(false);

  const cfg = COUNTRY_CONFIGS[form.audience];
  const repeatWarnings = checkRepeatWarning(form, lastUsed);
  const quickBudget = evaluateDialogueBudget(timerText, timerSeconds);

  const update = <K extends keyof PackInput>(key: K, value: PackInput[K]) => {
    onChangeForm({ ...form, [key]: value });
  };

  const handleAudienceChange = (nextAudience: PackInput['audience']) => {
    const nextCfg = COUNTRY_CONFIGS[nextAudience];
    onChangeForm({
      ...form,
      audience: nextAudience,
      city: form.city === cfg.defaultCity ? nextCfg.defaultCity : form.city,
    });
  };

  return (
    <div className="space-y-8">
      {/* Input Studio Panel */}
      <form
        onSubmit={(e) => {
          e.preventDefault();
          onGenerate();
        }}
        className="rounded-2xl border border-[#232B3A] bg-[#131822] p-5 sm:p-6"
      >
        <div className="mb-5 flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <h1 className="font-display text-2xl font-extrabold tracking-tight text-white sm:text-3xl">
              Create Locked-Format Video Pack
            </h1>
            <p className="mt-1 text-sm text-[#94A3B8]">
              Generates all 6 sections with Eyes Lock, Realism Lock, Flow-safe wording, and live word budget checks.
            </p>
          </div>
          <div className="flex items-center gap-2 text-xs text-[#CBD5E1] shrink-0">
            <CountryFlag code={cfg.flagCode} size={20} />
            <span>
              {cfg.countryName} · {cfg.currency} · {cfg.language.toUpperCase()}
            </span>
          </div>
        </div>

        {/* Repeat Warning Alert */}
        {repeatWarnings.length > 0 && (
          <div
            role="alert"
            className="mb-5 flex items-start gap-3 rounded-xl border border-[#F59E0B]/40 bg-[#F59E0B]/10 p-3.5 text-sm text-[#FDE68A]"
          >
            <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-[#F59E0B]" />
            <div>
              <p className="font-semibold">Repeat warning — never repeat two in a row</p>
              <p className="mt-0.5 text-xs text-[#FDE68A]/90">
                {repeatWarnings.join(' · ')}. Change character, city, or topic before generating.
              </p>
            </div>
          </div>
        )}

        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
          {/* Topic */}
          <div className="md:col-span-2 lg:col-span-2">
            <label
              htmlFor="create-topic"
              className="mb-1.5 block text-xs font-semibold text-[#CBD5E1]"
            >
              Topic
            </label>
            <textarea
              id="create-topic"
              rows={2}
              required
              value={form.topic}
              onChange={(e) => update('topic', e.target.value)}
              placeholder="e.g. Local bank closing leaving older residents with no cash counter"
              className="w-full resize-y rounded-xl border border-[#2C374B] bg-[#0B0E14] px-3.5 py-2.5 text-sm leading-snug text-white placeholder-[#64748B] focus:border-[#2563EB] focus:outline-none"
            />
          </div>

          {/* Category */}
          <div>
            <label
              htmlFor="create-category"
              className="mb-1.5 block text-xs font-semibold text-[#CBD5E1]"
            >
              Category
            </label>
            <select
              id="create-category"
              value={form.category}
              onChange={(e) => update('category', e.target.value as PackInput['category'])}
              className="min-h-[46px] w-full rounded-xl border border-[#2C374B] bg-[#0B0E14] px-3.5 py-2.5 text-sm text-white focus:border-[#2563EB] focus:outline-none"
            >
              {CATEGORY_OPTIONS.map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </select>
          </div>

          {/* Age + Gender */}
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label
                htmlFor="create-age"
                className="mb-1.5 block text-xs font-semibold text-[#CBD5E1]"
              >
                Age
              </label>
              <input
                id="create-age"
                type="number"
                min={18}
                max={99}
                required
                value={form.age}
                onChange={(e) => update('age', e.target.value)}
                className="min-h-[46px] w-full rounded-xl border border-[#2C374B] bg-[#0B0E14] px-3.5 py-2.5 font-mono text-sm text-white tabular-nums focus:border-[#2563EB] focus:outline-none"
              />
            </div>
            <div>
              <label
                htmlFor="create-gender"
                className="mb-1.5 block text-xs font-semibold text-[#CBD5E1]"
              >
                Gender
              </label>
              <select
                id="create-gender"
                value={form.gender}
                onChange={(e) => update('gender', e.target.value as PackInput['gender'])}
                className="min-h-[46px] w-full rounded-xl border border-[#2C374B] bg-[#0B0E14] px-3.5 py-2.5 text-sm text-white focus:border-[#2563EB] focus:outline-none"
              >
                <option value="woman">Woman</option>
                <option value="man">Man</option>
              </select>
            </div>
          </div>

          {/* Job */}
          <div>
            <label
              htmlFor="create-job"
              className="mb-1.5 block text-xs font-semibold text-[#CBD5E1]"
            >
              Job / Background
            </label>
            <input
              id="create-job"
              type="text"
              required
              value={form.job}
              onChange={(e) => update('job', e.target.value)}
              placeholder="e.g. retired nurse"
              className="min-h-[46px] w-full rounded-xl border border-[#2C374B] bg-[#0B0E14] px-3.5 py-2.5 text-sm text-white placeholder-[#64748B] focus:border-[#2563EB] focus:outline-none"
            />
          </div>

          {/* City / Location */}
          <div>
            <label
              htmlFor="create-city"
              className="mb-1.5 block text-xs font-semibold text-[#CBD5E1]"
            >
              City / Location
            </label>
            <input
              id="create-city"
              type="text"
              required
              value={form.city}
              onChange={(e) => update('city', e.target.value)}
              placeholder={cfg.defaultCity}
              className="min-h-[46px] w-full rounded-xl border border-[#2C374B] bg-[#0B0E14] px-3.5 py-2.5 text-sm text-white placeholder-[#64748B] focus:border-[#2563EB] focus:outline-none"
            />
          </div>

          {/* Emotion */}
          <div>
            <label
              htmlFor="create-emotion"
              className="mb-1.5 block text-xs font-semibold text-[#CBD5E1]"
            >
              Emotion
            </label>
            <select
              id="create-emotion"
              value={form.emotion}
              onChange={(e) => update('emotion', e.target.value as PackInput['emotion'])}
              className="min-h-[46px] w-full rounded-xl border border-[#2C374B] bg-[#0B0E14] px-3.5 py-2.5 text-sm text-white capitalize focus:border-[#2563EB] focus:outline-none"
            >
              {EMOTION_OPTIONS.map((em) => (
                <option key={em} value={em}>
                  {em.charAt(0).toUpperCase() + em.slice(1)}
                </option>
              ))}
            </select>
          </div>

          {/* Duration Mode */}
          <div>
            <label
              htmlFor="create-duration"
              className="mb-1.5 block text-xs font-semibold text-[#CBD5E1]"
            >
              Duration Mode
            </label>
            <select
              id="create-duration"
              value={form.durationMode}
              onChange={(e) =>
                update('durationMode', e.target.value as PackInput['durationMode'])
              }
              className="min-h-[46px] w-full rounded-xl border border-[#2C374B] bg-[#0B0E14] px-3.5 py-2.5 text-sm text-white focus:border-[#2563EB] focus:outline-none"
            >
              {DURATION_OPTIONS.map((opt) => (
                <option key={opt.value} value={opt.value}>
                  {opt.label}
                </option>
              ))}
            </select>
          </div>

          {/* Audience / Country */}
          <div>
            <label
              htmlFor="create-audience"
              className="mb-1.5 block text-xs font-semibold text-[#CBD5E1]"
            >
              Audience / Country
            </label>
            <select
              id="create-audience"
              value={form.audience}
              onChange={(e) =>
                handleAudienceChange(e.target.value as PackInput['audience'])
              }
              className="min-h-[46px] w-full rounded-xl border border-[#2C374B] bg-[#0B0E14] px-3.5 py-2.5 text-sm text-white focus:border-[#2563EB] focus:outline-none"
            >
              {AUDIENCE_OPTIONS.map((opt) => (
                <option key={opt.key} value={opt.key}>
                  {opt.label}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Country behaviour summary */}
        <p className="mt-3 text-xs text-[#94A3B8]">
          Active preset: <span className="text-[#E2E8F0]">{cfg.accent} accent</span> · ending{' '}
          <span className="text-[#E2E8F0]">“{cfg.endingLine}”</span> · {cfg.targetViewerNote}
        </p>

        {/* Optional clothing / custom lines disclosure */}
        <div className="mt-4">
          <button
            type="button"
            aria-expanded={showAdvanced}
            onClick={() => setShowAdvanced((prev) => !prev)}
            className="text-xs font-semibold text-[#60A5FA] hover:text-[#93C5FD]"
          >
            {showAdvanced ? 'Hide optional clothing & custom lines' : 'Add optional clothing & custom lines'}
          </button>

          {showAdvanced && (
            <div className="mt-3 grid grid-cols-1 gap-4 rounded-xl border border-[#1E2634] bg-[#0B0E14] p-4 md:grid-cols-2">
              <div>
                <label
                  htmlFor="create-clothing"
                  className="mb-1 block text-xs font-semibold text-[#CBD5E1]"
                >
                  Clothing (dress continuity)
                </label>
                <input
                  id="create-clothing"
                  type="text"
                  value={form.clothing || ''}
                  onChange={(e) => update('clothing', e.target.value)}
                  placeholder="e.g. purple quilted jacket and knitted scarf"
                  className="min-h-[42px] w-full rounded-lg border border-[#2C374B] bg-[#131822] px-3 py-2 text-sm text-white placeholder-[#64748B] focus:border-[#2563EB] focus:outline-none"
                />
              </div>
              <div>
                <label
                  htmlFor="create-location-detail"
                  className="mb-1 block text-xs font-semibold text-[#CBD5E1]"
                >
                  Exact Street Spot
                </label>
                <input
                  id="create-location-detail"
                  type="text"
                  value={form.locationDetail || ''}
                  onChange={(e) => update('locationDetail', e.target.value)}
                  placeholder="e.g. outside a shuttered high street bank"
                  className="min-h-[42px] w-full rounded-lg border border-[#2C374B] bg-[#131822] px-3 py-2 text-sm text-white placeholder-[#64748B] focus:border-[#2563EB] focus:outline-none"
                />
              </div>
              <div>
                <label
                  htmlFor="create-subtitle-style"
                  className="mb-1 block text-xs font-semibold text-[#CBD5E1]"
                >
                  Subtitle Style (for Edit Instructions)
                </label>
                <select
                  id="create-subtitle-style"
                  value={form.subtitleStyle || 'green-highlight'}
                  onChange={(e) =>
                    update('subtitleStyle', e.target.value as PackInput['subtitleStyle'])
                  }
                  className="min-h-[42px] w-full rounded-lg border border-[#2C374B] bg-[#131822] px-3 py-2 text-sm text-white focus:border-[#2563EB] focus:outline-none"
                >
                  <option value="green-highlight">White + Green word highlight (Official)</option>
                  <option value="yellow-highlight">White + Yellow word highlight</option>
                  <option value="center-one-word">One word at a time (centre)</option>
                </select>
              </div>
              <div>
                <label
                  htmlFor="create-custom-q"
                  className="mb-1 block text-xs font-semibold text-[#CBD5E1]"
                >
                  Custom Interviewer Question (optional)
                </label>
                <input
                  id="create-custom-q"
                  type="text"
                  value={form.customQuestion || ''}
                  onChange={(e) => update('customQuestion', e.target.value)}
                  placeholder="Leave blank to auto-write"
                  className="min-h-[42px] w-full rounded-lg border border-[#2C374B] bg-[#131822] px-3 py-2 text-sm text-white placeholder-[#64748B] focus:border-[#2563EB] focus:outline-none"
                />
              </div>
              <div>
                <label
                  htmlFor="create-custom-c1"
                  className="mb-1 block text-xs font-semibold text-[#CBD5E1]"
                >
                  Custom Clip 1 Answer (optional)
                </label>
                <input
                  id="create-custom-c1"
                  type="text"
                  value={form.customClip1Answer || ''}
                  onChange={(e) => update('customClip1Answer', e.target.value)}
                  placeholder="Leave blank to auto-write"
                  className="min-h-[42px] w-full rounded-lg border border-[#2C374B] bg-[#131822] px-3 py-2 text-sm text-white placeholder-[#64748B] focus:border-[#2563EB] focus:outline-none"
                />
              </div>
              <div>
                <label
                  htmlFor="create-custom-c2"
                  className="mb-1 block text-xs font-semibold text-[#CBD5E1]"
                >
                  Custom Clip 2 Strong Line (optional)
                </label>
                <input
                  id="create-custom-c2"
                  type="text"
                  value={form.customClip2Line || ''}
                  onChange={(e) => update('customClip2Line', e.target.value)}
                  placeholder="Leave blank to auto-write"
                  className="min-h-[42px] w-full rounded-lg border border-[#2C374B] bg-[#131822] px-3 py-2 text-sm text-white placeholder-[#64748B] focus:border-[#2563EB] focus:outline-none"
                />
              </div>
              <div className="md:col-span-2">
                <label
                  htmlFor="create-custom-yn"
                  className="mb-1 block text-xs font-semibold text-[#CBD5E1]"
                >
                  Custom Yes/No Ending Question (optional)
                </label>
                <input
                  id="create-custom-yn"
                  type="text"
                  value={form.customYesNo || ''}
                  onChange={(e) => update('customYesNo', e.target.value)}
                  placeholder="Leave blank to auto-write"
                  className="min-h-[42px] w-full rounded-lg border border-[#2C374B] bg-[#131822] px-3 py-2 text-sm text-white placeholder-[#64748B] focus:border-[#2563EB] focus:outline-none"
                />
              </div>
            </div>
          )}
        </div>

        {/* Big Primary Generate CTA */}
        <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <button
            type="submit"
            className="inline-flex min-h-[52px] w-full items-center justify-center gap-2 rounded-xl bg-[#DC2626] px-6 py-3 text-base font-bold tracking-wide text-white transition-colors hover:bg-[#B91C1C] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#F87171] sm:w-auto"
          >
            <Sparkles className="h-5 w-5" />
            <span>GENERATE FULL PACK</span>
          </button>
          <span className="text-xs text-[#94A3B8]">
            Auto-saves to My Packs in browser storage.
          </span>
        </div>
      </form>

      {/* Active Generated / Opened Pack */}
      {activePack && <PackOutputView pack={activePack} onCopy={onCopy} />}

      {/* Quick Standalone Dialogue Timer Checker */}
      <section
        aria-label="Dialogue timer checker"
        className="rounded-2xl border border-[#232B3A] bg-[#131822] p-5 sm:p-6"
      >
        <div className="mb-3 flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-2">
            <Clock className="h-4 w-4 text-[#60A5FA]" />
            <h2 className="text-base font-bold text-white">Dialogue Timer Checker</h2>
          </div>
          <div className="flex items-center gap-2">
            <label htmlFor="timer-sec" className="text-xs text-[#94A3B8]">
              Clip length
            </label>
            <select
              id="timer-sec"
              value={timerSeconds}
              onChange={(e) => setTimerSeconds(Number(e.target.value))}
              className="rounded-lg border border-[#2C374B] bg-[#0B0E14] px-2.5 py-1.5 font-mono text-xs text-white focus:border-[#2563EB] focus:outline-none"
            >
              <option value={10}>10s (max 23 words)</option>
              <option value={15}>15s (max 35 words)</option>
              <option value={17}>17s (max 40 words)</option>
              <option value={20}>20s (max 47 words)</option>
            </select>
          </div>
        </div>
        <label htmlFor="timer-text" className="sr-only">
          Paste dialogue to check spoken word count
        </label>
        <textarea
          id="timer-text"
          rows={3}
          value={timerText}
          onChange={(e) => setTimerText(e.target.value)}
          placeholder="Paste spoken lines including interviewer question and yes/no ending..."
          className="w-full rounded-xl border border-[#2C374B] bg-[#0B0E14] p-3 text-sm text-white placeholder-[#64748B] focus:border-[#2563EB] focus:outline-none"
        />
        <div
          className={`mt-3 flex items-center justify-between gap-2 rounded-xl border px-3.5 py-2.5 text-sm font-semibold ${
            quickBudget.status === 'OK'
              ? 'border-[#16A34A]/35 bg-[#16A34A]/10 text-[#86EFAC]'
              : 'border-[#DC2626]/45 bg-[#DC2626]/12 text-[#FCA5A5]'
          }`}
        >
          <span className="font-mono tabular-nums">{quickBudget.status}</span>
          <span className="text-xs font-normal text-[#E2E8F0] sm:text-sm">
            {quickBudget.message}
          </span>
        </div>
      </section>
    </div>
  );
}
