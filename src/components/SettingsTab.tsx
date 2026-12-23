import { AlertTriangle, CheckCircle2, Info } from 'lucide-react';
import type { StudioSettings, SubtitleStyle } from '../types';

interface SettingsTabProps {
  settings: StudioSettings;
  onChange: (next: StudioSettings) => void;
}

export function SettingsTab({ settings, onChange }: SettingsTabProps) {
  const update = <K extends keyof StudioSettings>(key: K, val: StudioSettings[K]) => {
    onChange({ ...settings, [key]: val });
  };

  return (
    <div className="space-y-6">
      {/* Server Key Status (No API key input box!) */}
      <section className="rounded-2xl border border-[#232B3A] bg-[#131822] p-5 sm:p-6">
        <h1 className="font-display text-2xl font-extrabold tracking-tight text-white sm:text-3xl">
          Studio Settings
        </h1>
        <p className="mt-1 text-sm text-[#94A3B8]">
          Choose default model names, edit preferences, and check video generation status. Saved locally in your browser.
        </p>

        <div className="mt-5 rounded-xl border border-[#F59E0B]/40 bg-[#F59E0B]/10 p-4">
          <div className="flex items-start gap-3">
            <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-[#F59E0B]" />
            <div className="space-y-1 text-sm text-[#FDE68A]">
              <p className="font-bold">AI Video Generation Status: Paid key not selected</p>
              <p className="text-xs leading-relaxed text-[#FDE68A]/90">
                API keys are managed securely inside Google AI Studio’s <strong>Settings &gt; Secrets</strong> panel rather than pasted into this page. Right now, <strong>Upload My Own Clips + Official Auto-Editor</strong> and all <strong>Prompt Pack Tabs</strong> work completely free with no key needed.
              </p>
            </div>
          </div>
        </div>

        <div className="mt-4 flex items-center gap-2 text-xs text-[#86EFAC]">
          <CheckCircle2 className="h-4 w-4" />
          <span>Browser Auto-Editor, Word Counter, Topic Generator, Caption Maker, My Packs &amp; Edit Checklist: Active</span>
        </div>
      </section>

      {/* Model Selectors */}
      <section className="rounded-2xl border border-[#232B3A] bg-[#131822] p-5 sm:p-6">
        <h2 className="text-base font-bold text-white">Default Model Targets</h2>
        <p className="mt-1 text-xs text-[#94A3B8]">
          Model names change over time — pick your preferred default IDs for step-by-step prompt tags and future generation.
        </p>

        <div className="mt-4 grid grid-cols-1 gap-4 md:grid-cols-3">
          <div>
            <label
              htmlFor="set-image-model"
              className="mb-1.5 block text-xs font-semibold text-[#CBD5E1]"
            >
              Image Model
            </label>
            <select
              id="set-image-model"
              value={settings.imageModel}
              onChange={(e) => update('imageModel', e.target.value)}
              className="min-h-[44px] w-full rounded-xl border border-[#2C374B] bg-[#0B0E14] px-3 py-2 font-mono text-xs text-white focus:border-[#2563EB] focus:outline-none"
            >
              <option value="gemini-3.1-flash-lite-image">gemini-3.1-flash-lite-image (Default)</option>
              <option value="gemini-nano-banana-3">gemini-nano-banana-3 (High quality)</option>
              <option value="gemini-3-pro-image">gemini-3-pro-image</option>
            </select>
          </div>

          <div>
            <label
              htmlFor="set-video-model"
              className="mb-1.5 block text-xs font-semibold text-[#CBD5E1]"
            >
              Video Model (Veo / Omni Flash)
            </label>
            <select
              id="set-video-model"
              value={settings.videoModel}
              onChange={(e) => update('videoModel', e.target.value)}
              className="min-h-[44px] w-full rounded-xl border border-[#2C374B] bg-[#0B0E14] px-3 py-2 font-mono text-xs text-white focus:border-[#2563EB] focus:outline-none"
            >
              <option value="gemini-omni-1.2-flash">gemini-omni-1.2-flash (Default)</option>
            </select>
          </div>

          <div>
            <label
              htmlFor="set-text-model"
              className="mb-1.5 block text-xs font-semibold text-[#CBD5E1]"
            >
              Text Model
            </label>
            <select
              id="set-text-model"
              value={settings.textModel}
              onChange={(e) => update('textModel', e.target.value)}
              className="min-h-[44px] w-full rounded-xl border border-[#2C374B] bg-[#0B0E14] px-3 py-2 font-mono text-xs text-white focus:border-[#2563EB] focus:outline-none"
            >
              <option value="gemini-helium">gemini-helium (Default)</option>
              <option value="gemini-3.5-flash-lite">gemini-3.5-flash-lite</option>
              <option value="gemini-4-neon">gemini-4-neon</option>
            </select>
          </div>
        </div>
      </section>

      {/* Default Official Edit Preferences */}
      <section className="rounded-2xl border border-[#232B3A] bg-[#131822] p-5 sm:p-6">
        <h2 className="text-base font-bold text-white">Default Official Edit Settings</h2>

        <div className="mt-4 grid grid-cols-1 gap-4 md:grid-cols-2">
          <div>
            <label
              htmlFor="set-substyle"
              className="mb-1.5 block text-xs font-semibold text-[#CBD5E1]"
            >
              Default Subtitle Style
            </label>
            <select
              id="set-substyle"
              value={settings.defaultSubtitleStyle}
              onChange={(e) =>
                update('defaultSubtitleStyle', e.target.value as SubtitleStyle)
              }
              className="min-h-[44px] w-full rounded-xl border border-[#2C374B] bg-[#0B0E14] px-3 py-2 text-sm text-white focus:border-[#2563EB] focus:outline-none"
            >
              <option value="green-highlight">White + Green word highlight (Official)</option>
              <option value="yellow-highlight">White + Yellow word highlight</option>
              <option value="center-one-word">One word at a time (centre)</option>
            </select>
          </div>

          <div className="flex flex-col justify-center gap-3 pt-2 text-sm text-[#E2E8F0]">
            <label className="inline-flex cursor-pointer items-center gap-2.5">
              <input
                type="checkbox"
                checked={settings.includeThumbFrameDefault}
                onChange={(e) => update('includeThumbFrameDefault', e.target.checked)}
                className="h-4 w-4 accent-[#2563EB]"
              />
              <span>Include thumbnail start frame by default</span>
            </label>
            <label className="inline-flex cursor-pointer items-center gap-2.5">
              <input
                type="checkbox"
                checked={settings.hookCutFirstDefault}
                onChange={(e) => update('hookCutFirstDefault', e.target.checked)}
                className="h-4 w-4 accent-[#2563EB]"
              />
              <span>Enable Hook Cut First (2s opening teaser) by default</span>
            </label>
          </div>
        </div>
      </section>

      {/* Plain-English Cost & Quota Note */}
      <section className="rounded-2xl border border-[#232B3A] bg-[#131822] p-5 sm:p-6">
        <div className="flex items-start gap-3">
          <Info className="mt-0.5 h-5 w-5 shrink-0 text-[#60A5FA]" />
          <div className="space-y-2 text-sm text-[#CBD5E1]">
            <h2 className="font-bold text-white">Cost &amp; Quota Note (Plain English)</h2>
            <p className="leading-relaxed">
              Generating full AI vertical videos inside Google AI Studio uses a paid Gemini API key and takes roughly 1–3 minutes per 15-second clip. Image and video calls count against your billing quota, so Clip 1 and Clip 2 always run one after the other instead of at the same time.
            </p>
            <p className="leading-relaxed text-[#94A3B8]">
              Right now everything in this app — prompt packs, dialogue word checks, rotating topic ideas, exact reference cleaning, captions, saved library, edit checklist, Upload My Own Clips video editing, and ZIP bundling — works free in your browser with no API key required.
            </p>
          </div>
        </div>
      </section>
    </div>
  );
}
