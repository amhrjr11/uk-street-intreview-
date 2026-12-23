import {
  AlertTriangle,
  CheckCircle2,
  Copy,
  Download,
  Film,
  FolderArchive,
  Image as ImageIcon,
  Layers,
  Play,
  SlidersHorizontal,
  Sparkles,
  Upload,
  XCircle,
} from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { COUNTRY_CONFIGS } from '../data/countries';
import type { StudioSettings, SubtitleStyle, VideoPack } from '../types';
import { evaluateDialogueBudget } from '../utils/studioLogic';
import {
  buildPackZipBlob,
  renderOfficialEditedVideo,
  type RenderResult,
} from '../utils/videoEditor';
import { CountryFlag } from './CountryFlag';

interface VideoStudioTabProps {
  activePack: VideoPack;
  savedPacks: VideoPack[];
  settings: StudioSettings;
  onSelectPack: (pack: VideoPack) => void;
  onCopy: (text: string, label?: string) => void;
  onOpenSettings: () => void;
}

function downloadBlob(blob: Blob, filename: string) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

export function VideoStudioTab({
  activePack,
  savedPacks,
  settings,
  onSelectPack,
  onCopy,
  onOpenSettings,
}: VideoStudioTabProps) {
  const [studioMode, setStudioMode] = useState<'upload' | 'ai-flow'>('upload');
  const [clip1File, setClip1File] = useState<File | null>(null);
  const [clip2File, setClip2File] = useState<File | null>(null);
  const [thumbnailFile, setThumbnailFile] = useState<File | null>(null);
  const [thumbPreviewUrl, setThumbPreviewUrl] = useState<string | null>(null);

  const [bannerQuestion, setBannerQuestion] = useState(activePack.bannerQuestion);
  const [subtitleStyle, setSubtitleStyle] = useState<SubtitleStyle>(
    settings.defaultSubtitleStyle || activePack.subtitleStyle
  );
  const [clip1Dialogue, setClip1Dialogue] = useState(activePack.sections.clip1Spoken);
  const [clip2Dialogue, setClip2Dialogue] = useState(activePack.sections.clip2Spoken);
  const [hookCutFirst, setHookCutFirst] = useState(settings.hookCutFirstDefault);
  const [includeThumbFrame, setIncludeThumbFrame] = useState(
    settings.includeThumbFrameDefault
  );
  const [normalizeLoudness, setNormalizeLoudness] = useState(true);

  const [isRendering, setIsRendering] = useState(false);
  const [progress, setProgress] = useState({ percent: 0, status: '', elapsedSec: 0 });
  const [renderError, setRenderError] = useState<string | null>(null);
  const [renderResult, setRenderResult] = useState<RenderResult | null>(null);
  const [isZipping, setIsZipping] = useState(false);
  const abortRef = useRef<AbortController | null>(null);

  useEffect(() => {
    setBannerQuestion(activePack.bannerQuestion);
    setSubtitleStyle(activePack.subtitleStyle);
    setClip1Dialogue(activePack.sections.clip1Spoken);
    setClip2Dialogue(activePack.sections.clip2Spoken);
  }, [activePack]);

  useEffect(() => {
    if (!thumbnailFile) {
      setThumbPreviewUrl(null);
      return;
    }
    const url = URL.createObjectURL(thumbnailFile);
    setThumbPreviewUrl(url);
    return () => URL.revokeObjectURL(url);
  }, [thumbnailFile]);

  useEffect(() => {
    return () => {
      abortRef.current?.abort();
      if (renderResult?.url) {
        URL.revokeObjectURL(renderResult.url);
      }
    };
  }, [renderResult?.url]);

  const cfg = COUNTRY_CONFIGS[activePack.audience];
  const c1Budget = evaluateDialogueBudget(clip1Dialogue, 15);
  const c2Budget = clip2File ? evaluateDialogueBudget(clip2Dialogue, 15) : null;

  const handleRenderFinal = async () => {
    if (!clip1File) {
      setRenderError('Please upload Clip 1 (.mp4 or .webm) first.');
      return;
    }
    setRenderError(null);
    if (renderResult?.url) {
      URL.revokeObjectURL(renderResult.url);
      setRenderResult(null);
    }

    const controller = new AbortController();
    abortRef.current = controller;
    setIsRendering(true);
    setProgress({ percent: 1, status: 'Preparing editor...', elapsedSec: 0 });

    try {
      const result = await renderOfficialEditedVideo({
        clip1File,
        clip2File,
        thumbnailFile,
        bannerQuestion,
        countryFlag: activePack.countryFlag,
        followLabel: cfg.followLabel,
        followingLabel: cfg.followingLabel,
        subtitleStyle,
        clip1Dialogue,
        clip2Dialogue,
        includeThumbFrame,
        hookCutFirst,
        normalizeLoudness,
        signal: controller.signal,
        onProgress: setProgress,
      });
      setRenderResult(result);
      onCopy('', 'Final edited video ready to preview & download!');
    } catch (err) {
      const message =
        err instanceof Error ? err.message : 'Something went wrong while editing the video.';
      setRenderError(message);
    } finally {
      setIsRendering(false);
      abortRef.current = null;
    }
  };

  const handleCancelRender = () => {
    abortRef.current?.abort();
  };

  const handleDownloadFinal = () => {
    if (!renderResult) return;
    const slug =
      activePack.title
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/^-+|-+$/g, '')
        .slice(0, 40) || 'final-interview';
    downloadBlob(renderResult.blob, `${slug}.${renderResult.extension}`);
    onCopy('', `Downloaded final .${renderResult.extension}!`);
  };

  const handleDownloadZip = async () => {
    setIsZipping(true);
    try {
      const zipBlob = await buildPackZipBlob({
        pack: activePack,
        finalVideoBlob: renderResult?.blob || null,
        finalVideoExt: renderResult?.extension,
        thumbnailFile,
      });
      const slug =
        activePack.title
          .toLowerCase()
          .replace(/[^a-z0-9]+/g, '-')
          .replace(/^-+|-+$/g, '')
          .slice(0, 40) || 'interview-pack';
      downloadBlob(zipBlob, `${slug}-bundle.zip`);
      onCopy('', 'Downloaded full .zip bundle!');
    } catch {
      setRenderError('Could not build ZIP bundle. Please try downloading the video directly.');
    } finally {
      setIsZipping(false);
    }
  };

  const pipelineSteps = [
    {
      num: '1',
      title: 'Character 1st-Frame Image (1080×1920 vertical)',
      model: settings.imageModel,
      prompt: activePack.sections.characterPrompt,
      note: 'Use in Google Flow / Imagen to lock face, dress, plain microphone, and Eyes Lock.',
    },
    {
      num: '2',
      title: 'Thumbnail Image (same face + white/yellow hook text)',
      model: settings.imageModel,
      prompt: activePack.sections.thumbnailPrompt,
      note: `Two lines: "${activePack.thumbnailLine1}" / "${activePack.thumbnailLine2}"`,
    },
    {
      num: '3',
      title: `Clip 1 Video (${activePack.sections.clip1Seconds}s, 9:16)`,
      model: settings.videoModel,
      prompt: activePack.sections.clip1Prompt,
      note: 'Start from Character 1st-Frame image. Voices + street ambience only, no text inside clip.',
    },
    {
      num: '4',
      title: `Clip 2 / Extend Video (${activePack.sections.clip2Seconds || 15}s, 9:16)`,
      model: settings.videoModel,
      prompt: activePack.sections.clip2Prompt,
      note: 'Continue from last frame of Clip 1. Ends pointing directly at camera.',
    },
  ];

  return (
    <div className="space-y-6">
      {/* Header & Mode Switch */}
      <section className="rounded-2xl border border-[#232B3A] bg-[#131822] p-5 sm:p-6">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <h1 className="font-display text-2xl font-extrabold tracking-tight text-white sm:text-3xl">
              Video Studio &amp; Official Auto-Editor
            </h1>
            <p className="mt-1 text-sm text-[#94A3B8]">
              Join Clip 1 + Clip 2, apply the official banner, animated Follow button, green subtitles, circular flag, and audio leveling — then export final video + ZIP.
            </p>
          </div>

          <div
            role="group"
            aria-label="Video studio mode"
            className="grid w-full grid-cols-2 rounded-xl border border-[#2C374B] bg-[#0B0E14] p-1 sm:inline-flex sm:w-auto sm:shrink-0"
          >
            <button
              type="button"
              onClick={() => setStudioMode('upload')}
              className={`inline-flex min-h-[42px] items-center justify-center gap-1.5 rounded-lg px-2.5 text-xs font-semibold transition-colors whitespace-nowrap sm:px-3.5 ${
                studioMode === 'upload'
                  ? 'bg-[#2563EB] text-white'
                  : 'text-[#94A3B8] hover:text-white'
              }`}
            >
              <Upload className="h-3.5 w-3.5 shrink-0" />
              <span className="truncate">Upload Clips</span>
            </button>
            <button
              type="button"
              onClick={() => setStudioMode('ai-flow')}
              className={`inline-flex min-h-[42px] items-center justify-center gap-1.5 rounded-lg px-2.5 text-xs font-semibold transition-colors whitespace-nowrap sm:px-3.5 ${
                studioMode === 'ai-flow'
                  ? 'bg-[#2563EB] text-white'
                  : 'text-[#94A3B8] hover:text-white'
              }`}
            >
              <Sparkles className="h-3.5 w-3.5 shrink-0" />
              <span className="truncate">AI Steps</span>
            </button>
          </div>
        </div>

        {/* Active Project Selector */}
        <div className="mt-5 flex flex-col gap-3 rounded-xl border border-[#1E2634] bg-[#0B0E14] p-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex min-w-0 items-center gap-3">
            <CountryFlag code={activePack.countryFlag} size={24} />
            <div className="min-w-0">
              <p className="truncate text-sm font-bold text-white">{activePack.title}</p>
              <p className="truncate text-xs text-[#94A3B8]">
                {cfg.label} · {activePack.totalDurationSeconds}s · {activePack.category}
              </p>
            </div>
          </div>

          <div className="flex min-w-0 items-center gap-2 sm:shrink-0">
            <label htmlFor="video-active-pack" className="shrink-0 text-xs font-semibold text-[#94A3B8]">
              Project:
            </label>
            <select
              id="video-active-pack"
              value={activePack.id}
              onChange={(e) => {
                const found = savedPacks.find((p) => p.id === e.target.value);
                if (found) onSelectPack(found);
              }}
              className="min-h-[40px] min-w-0 flex-1 rounded-lg border border-[#2C374B] bg-[#131822] px-3 py-1.5 text-xs font-semibold text-white focus:border-[#2563EB] focus:outline-none sm:w-[240px] sm:flex-none"
            >
              {savedPacks.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.title}
                </option>
              ))}
            </select>
          </div>
        </div>
      </section>

      {studioMode === 'ai-flow' ? (
        <div className="space-y-4">
          {/* Honest status banner: Paid key declined */}
          <div className="rounded-2xl border border-[#F59E0B]/40 bg-[#F59E0B]/10 p-5">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
              <div className="flex items-start gap-3">
                <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-[#F59E0B]" />
                <div>
                  <h2 className="text-base font-bold text-[#FDE68A]">
                    In-app AI image/video generation is paused (no paid API key selected)
                  </h2>
                  <p className="mt-1 text-sm leading-relaxed text-[#FDE68A]/90">
                    Because you declined the paid API key setup, this app will <strong className="text-white">never fake a video</strong> or show a still-image zoom as video. Instead, copy each locked prompt below into Google Flow / Imagen, then switch to <strong className="text-white">Upload My Own Clips</strong> — our browser editor joins them and applies the full Official Edit Style + ZIP export with no key needed.
                  </p>
                </div>
              </div>
              <div className="flex flex-wrap gap-2 shrink-0">
                <button
                  type="button"
                  onClick={() => setStudioMode('upload')}
                  className="inline-flex min-h-[42px] items-center gap-2 rounded-xl bg-[#2563EB] px-4 py-2 text-xs font-semibold text-white hover:bg-[#1D4ED8] whitespace-nowrap"
                >
                  <Upload className="h-3.5 w-3.5" />
                  <span>Go to Upload Clips</span>
                </button>
                <button
                  type="button"
                  onClick={onOpenSettings}
                  className="inline-flex min-h-[42px] items-center gap-2 rounded-xl border border-[#F59E0B]/40 bg-[#0B0E14]/70 px-3.5 py-2 text-xs font-semibold text-[#FDE68A] hover:bg-[#0B0E14] whitespace-nowrap"
                >
                  <SlidersHorizontal className="h-3.5 w-3.5" />
                  <span>View Settings</span>
                </button>
              </div>
            </div>
          </div>

          {/* Step-by-step exact locked prompts ready for Google Flow */}
          <div className="space-y-4">
            {pipelineSteps.map((step) => (
              <article
                key={step.num}
                className="rounded-2xl border border-[#232B3A] bg-[#131822] p-5"
              >
                <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                  <div>
                    <h3 className="text-base font-bold text-white">
                      Step {step.num}: {step.title}
                    </h3>
                    <p className="mt-0.5 text-xs text-[#94A3B8]">
                      Model target: <span className="font-mono text-[#CBD5E1]">{step.model}</span> · {step.note}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => onCopy(step.prompt, `Copied Step ${step.num} prompt!`)}
                    className="inline-flex min-h-[40px] shrink-0 items-center gap-1.5 rounded-lg border border-[#2C374B] bg-[#1A2230] px-3 py-1.5 text-xs font-semibold text-white hover:bg-[#242F42] whitespace-nowrap"
                  >
                    <Copy className="h-3.5 w-3.5" />
                    <span>Copy for Flow</span>
                  </button>
                </div>
                <pre className="mt-3 whitespace-pre-wrap break-words rounded-xl border border-[#1E2634] bg-[#0B0E14] p-3.5 font-mono text-xs leading-relaxed text-[#E2E8F0]">
                  {step.prompt}
                </pre>
              </article>
            ))}
          </div>
        </div>
      ) : (
        /* Upload My Own Clips — 100% Working Browser Auto-Editor (No API Key Needed!) */
        <div className="grid grid-cols-1 gap-6 xl:grid-cols-[minmax(0,1fr)_360px]">
          <div className="space-y-5">
            {/* Step 1: Upload Files */}
            <section className="rounded-2xl border border-[#232B3A] bg-[#131822] p-5 sm:p-6">
              <div className="mb-4 flex flex-col gap-1 sm:flex-row sm:items-center sm:justify-between sm:gap-2">
                <h2 className="text-base font-bold text-white sm:text-lg">
                  1. Upload Your Clips &amp; Thumbnail
                </h2>
                <span className="text-xs font-semibold text-[#86EFAC]">
                  Works offline · No API key needed
                </span>
              </div>

              <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
                {/* Clip 1 */}
                <label className="flex min-h-[120px] cursor-pointer flex-col items-center justify-center gap-2 rounded-xl border border-dashed border-[#334155] bg-[#0B0E14] p-4 text-center transition-colors hover:border-[#2563EB]">
                  <Film className="h-6 w-6 text-[#60A5FA]" />
                  <span className="text-xs font-bold text-white">
                    {clip1File ? clip1File.name : 'Upload Clip 1 (Required)'}
                  </span>
                  <span className="text-[11px] text-[#94A3B8]">
                    {clip1File
                      ? `${(clip1File.size / (1024 * 1024)).toFixed(1)} MB`
                      : 'MP4 or WebM (vertical 9:16)'}
                  </span>
                  <input
                    type="file"
                    accept="video/*"
                    className="sr-only"
                    onChange={(e) => setClip1File(e.target.files?.[0] || null)}
                  />
                </label>

                {/* Clip 2 */}
                <label className="flex min-h-[120px] cursor-pointer flex-col items-center justify-center gap-2 rounded-xl border border-dashed border-[#334155] bg-[#0B0E14] p-4 text-center transition-colors hover:border-[#2563EB]">
                  <Layers className="h-6 w-6 text-[#94A3B8]" />
                  <span className="text-xs font-bold text-white">
                    {clip2File ? clip2File.name : 'Upload Clip 2 (Optional)'}
                  </span>
                  <span className="text-[11px] text-[#94A3B8]">
                    {clip2File
                      ? `${(clip2File.size / (1024 * 1024)).toFixed(1)} MB`
                      : 'For 30s (Clip 1 + Clip 2)'}
                  </span>
                  <input
                    type="file"
                    accept="video/*"
                    className="sr-only"
                    onChange={(e) => setClip2File(e.target.files?.[0] || null)}
                  />
                </label>

                {/* Thumbnail */}
                <label className="flex min-h-[120px] cursor-pointer flex-col items-center justify-center gap-2 overflow-hidden rounded-xl border border-dashed border-[#334155] bg-[#0B0E14] p-4 text-center transition-colors hover:border-[#2563EB]">
                  {thumbPreviewUrl ? (
                    <img
                      src={thumbPreviewUrl}
                      alt="Uploaded thumbnail preview"
                      className="h-14 w-10 rounded object-cover"
                    />
                  ) : (
                    <ImageIcon className="h-6 w-6 text-[#94A3B8]" />
                  )}
                  <span className="max-w-full truncate text-xs font-bold text-white">
                    {thumbnailFile ? thumbnailFile.name : 'Thumbnail (Optional)'}
                  </span>
                  <span className="text-[11px] text-[#94A3B8]">
                    JPG or PNG (0.03s start frame)
                  </span>
                  <input
                    type="file"
                    accept="image/*"
                    className="sr-only"
                    onChange={(e) => setThumbnailFile(e.target.files?.[0] || null)}
                  />
                </label>
              </div>
            </section>

            {/* Step 2: Official Edit Settings & Script */}
            <section className="rounded-2xl border border-[#232B3A] bg-[#131822] p-5 sm:p-6">
              <h2 className="mb-4 text-base font-bold text-white sm:text-lg">
                2. Official Edit Overlay &amp; Subtitle Script
              </h2>

              <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                <div className="md:col-span-2">
                  <label
                    htmlFor="editor-banner"
                    className="mb-1.5 block text-xs font-semibold text-[#CBD5E1]"
                  >
                    Top White Question Banner (NO page name)
                  </label>
                  <input
                    id="editor-banner"
                    type="text"
                    value={bannerQuestion}
                    onChange={(e) => setBannerQuestion(e.target.value)}
                    className="min-h-[44px] w-full rounded-xl border border-[#2C374B] bg-[#0B0E14] px-3.5 py-2 text-sm font-semibold uppercase text-white focus:border-[#2563EB] focus:outline-none"
                  />
                </div>

                <div>
                  <label
                    htmlFor="editor-substyle"
                    className="mb-1.5 block text-xs font-semibold text-[#CBD5E1]"
                  >
                    Subtitle Style
                  </label>
                  <select
                    id="editor-substyle"
                    value={subtitleStyle}
                    onChange={(e) => setSubtitleStyle(e.target.value as SubtitleStyle)}
                    className="min-h-[44px] w-full rounded-xl border border-[#2C374B] bg-[#0B0E14] px-3.5 py-2 text-sm text-white focus:border-[#2563EB] focus:outline-none"
                  >
                    <option value="green-highlight">White + Green word highlight</option>
                    <option value="yellow-highlight">White + Yellow word highlight</option>
                    <option value="center-one-word">One word at a time (centre)</option>
                  </select>
                </div>

                <div className="flex flex-wrap items-center gap-x-5 gap-y-2.5 pt-1 text-xs text-[#E2E8F0] md:col-span-2">
                  <label className="inline-flex cursor-pointer items-center gap-2">
                    <input
                      type="checkbox"
                      checked={includeThumbFrame}
                      onChange={(e) => setIncludeThumbFrame(e.target.checked)}
                      className="h-4 w-4 accent-[#2563EB]"
                    />
                    <span>Thumbnail start frame</span>
                  </label>
                  <label className="inline-flex cursor-pointer items-center gap-2">
                    <input
                      type="checkbox"
                      checked={hookCutFirst}
                      onChange={(e) => setHookCutFirst(e.target.checked)}
                      className="h-4 w-4 accent-[#2563EB]"
                    />
                    <span>Hook cut first (2s)</span>
                  </label>
                  <label className="inline-flex cursor-pointer items-center gap-2">
                    <input
                      type="checkbox"
                      checked={normalizeLoudness}
                      onChange={(e) => setNormalizeLoudness(e.target.checked)}
                      className="h-4 w-4 accent-[#2563EB]"
                    />
                    <span>Normalize loudness</span>
                  </label>
                </div>

                <div>
                  <label
                    htmlFor="editor-c1-script"
                    className="mb-1.5 flex items-center justify-between text-xs font-semibold text-[#CBD5E1]"
                  >
                    <span>Clip 1 Spoken Subtitles</span>
                    <span
                      className={`font-mono tabular-nums ${
                        c1Budget.status === 'OK' ? 'text-[#86EFAC]' : 'text-[#FCA5A5]'
                      }`}
                    >
                      {c1Budget.words}/{c1Budget.maxWords} ({c1Budget.status})
                    </span>
                  </label>
                  <textarea
                    id="editor-c1-script"
                    rows={3}
                    value={clip1Dialogue}
                    onChange={(e) => setClip1Dialogue(e.target.value)}
                    className="w-full rounded-xl border border-[#2C374B] bg-[#0B0E14] p-3 text-sm text-white focus:border-[#2563EB] focus:outline-none"
                  />
                </div>

                <div>
                  <label
                    htmlFor="editor-c2-script"
                    className="mb-1.5 flex items-center justify-between text-xs font-semibold text-[#CBD5E1]"
                  >
                    <span>Clip 2 Spoken Subtitles</span>
                    {c2Budget && (
                      <span
                        className={`font-mono tabular-nums ${
                          c2Budget.status === 'OK' ? 'text-[#86EFAC]' : 'text-[#FCA5A5]'
                        }`}
                      >
                        {c2Budget.words}/{c2Budget.maxWords} ({c2Budget.status})
                      </span>
                    )}
                  </label>
                  <textarea
                    id="editor-c2-script"
                    rows={3}
                    value={clip2Dialogue}
                    onChange={(e) => setClip2Dialogue(e.target.value)}
                    className="w-full rounded-xl border border-[#2C374B] bg-[#0B0E14] p-3 text-sm text-white focus:border-[#2563EB] focus:outline-none"
                  />
                </div>
              </div>

              {renderError && (
                <div
                  role="alert"
                  className="mt-4 flex items-center gap-2 rounded-xl border border-[#DC2626]/45 bg-[#DC2626]/12 px-4 py-3 text-sm text-[#FCA5A5]"
                >
                  <XCircle className="h-4 w-4 shrink-0 text-[#EF4444]" />
                  <span>{renderError}</span>
                </div>
              )}

              {/* Render Action + Progress */}
              <div className="mt-5 flex flex-wrap items-center gap-3">
                <button
                  type="button"
                  disabled={isRendering}
                  onClick={handleRenderFinal}
                  className="inline-flex min-h-[50px] items-center justify-center gap-2 rounded-xl bg-[#DC2626] px-6 py-3 text-sm font-bold text-white transition-colors hover:bg-[#B91C1C] disabled:opacity-60"
                >
                  <Play className="h-4 w-4" />
                  <span>
                    {isRendering
                      ? `Rendering (${progress.percent}%)...`
                      : 'JOIN & APPLY OFFICIAL EDIT'}
                  </span>
                </button>

                {isRendering && (
                  <button
                    type="button"
                    onClick={handleCancelRender}
                    className="inline-flex min-h-[50px] items-center rounded-xl border border-[#2C374B] bg-[#1A2230] px-4 py-2 text-xs font-semibold text-[#E2E8F0] hover:bg-[#242F42]"
                  >
                    Cancel
                  </button>
                )}

                <span className="text-xs text-[#94A3B8]">
                  Runs in real time inside your browser — keep this tab open while encoding.
                </span>
              </div>

              {isRendering && (
                <div className="mt-4 rounded-xl border border-[#2563EB]/30 bg-[#0B0E14] p-4">
                  <div className="mb-2 flex items-center justify-between text-xs">
                    <span className="font-semibold text-[#BFDBFE]">{progress.status}</span>
                    <span className="font-mono text-white tabular-nums">
                      {progress.percent}% · {progress.elapsedSec}s elapsed
                    </span>
                  </div>
                  <div
                    role="progressbar"
                    aria-valuenow={progress.percent}
                    aria-valuemin={0}
                    aria-valuemax={100}
                    className="h-2.5 w-full overflow-hidden rounded-full bg-[#1A2230]"
                  >
                    <div
                      className="h-full rounded-full bg-[#2563EB] transition-all duration-150"
                      style={{ width: `${progress.percent}%` }}
                    />
                  </div>
                </div>
              )}
            </section>
          </div>

          {/* Final Preview & Download Column */}
          <aside className="space-y-4">
            <section className="rounded-2xl border border-[#232B3A] bg-[#131822] p-5">
              <div className="mb-3 flex items-center justify-between">
                <h2 className="text-base font-bold text-white">Final Edited Preview</h2>
                {renderResult && (
                  <span className="flex items-center gap-1 text-xs font-semibold text-[#86EFAC]">
                    <CheckCircle2 className="h-3.5 w-3.5" />
                    <span>.{renderResult.extension.toUpperCase()}</span>
                  </span>
                )}
              </div>

              {renderResult ? (
                <div className="space-y-3">
                  <video
                    src={renderResult.url}
                    controls
                    playsInline
                    className="mx-auto aspect-[9/16] max-h-[420px] w-full rounded-xl border border-[#2C374B] bg-black object-contain"
                  />
                  <p className="text-center font-mono text-xs text-[#94A3B8] tabular-nums">
                    {renderResult.width}×{renderResult.height} · {renderResult.durationSeconds}s ·{' '}
                    {(renderResult.blob.size / (1024 * 1024)).toFixed(2)} MB
                  </p>
                </div>
              ) : (
                <div className="flex aspect-[9/16] max-h-[360px] w-full flex-col items-center justify-center rounded-xl border border-dashed border-[#2C374B] bg-[#0B0E14] px-6 text-center">
                  <Film className="mb-3 h-8 w-8 text-[#475569]" />
                  <p className="text-sm font-semibold text-[#CBD5E1]">No rendered video yet</p>
                  <p className="mt-1 text-xs leading-relaxed text-[#94A3B8]">
                    Upload Clip 1 (and optional Clip 2 + thumbnail) then click{' '}
                    <strong className="text-white">JOIN &amp; APPLY OFFICIAL EDIT</strong> to preview and download.
                  </p>
                </div>
              )}

              <div className="mt-4 space-y-2.5">
                <button
                  type="button"
                  disabled={!renderResult}
                  onClick={handleDownloadFinal}
                  className="inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-xl bg-[#2563EB] px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-[#1D4ED8] disabled:cursor-not-allowed disabled:opacity-45"
                >
                  <Download className="h-4 w-4" />
                  <span>
                    {renderResult
                      ? `DOWNLOAD FINAL .${renderResult.extension.toUpperCase()}`
                      : 'DOWNLOAD FINAL VIDEO'}
                  </span>
                </button>

                <button
                  type="button"
                  disabled={isZipping}
                  onClick={handleDownloadZip}
                  className="inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-xl border border-[#2C374B] bg-[#1A2230] px-4 py-2 text-sm font-semibold text-[#E2E8F0] transition-colors hover:bg-[#242F42] disabled:opacity-60"
                >
                  <FolderArchive className="h-4 w-4" />
                  <span>
                    {isZipping
                      ? 'Building ZIP...'
                      : renderResult
                      ? 'DOWNLOAD ZIP (VIDEO + PACK)'
                      : 'DOWNLOAD ZIP (PACK + THUMBNAIL)'}
                  </span>
                </button>

                <div className="grid grid-cols-2 gap-2 pt-1">
                  <button
                    type="button"
                    onClick={() =>
                      onCopy(activePack.sections.uploadCaption, 'Copied caption!')
                    }
                    className="inline-flex min-h-[40px] items-center justify-center gap-1.5 rounded-lg border border-[#2C374B] bg-[#0B0E14] px-3 py-1.5 text-xs font-semibold text-[#E2E8F0] hover:bg-[#1A2230]"
                  >
                    <Copy className="h-3.5 w-3.5" />
                    <span>COPY CAPTION</span>
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      onCopy(activePack.sections.pinnedComment, 'Copied pinned comment!')
                    }
                    className="inline-flex min-h-[40px] items-center justify-center gap-1.5 rounded-lg border border-[#2C374B] bg-[#0B0E14] px-3 py-1.5 text-xs font-semibold text-[#E2E8F0] hover:bg-[#1A2230]"
                  >
                    <Copy className="h-3.5 w-3.5" />
                    <span>PINNED</span>
                  </button>
                </div>
              </div>
            </section>
          </aside>
        </div>
      )}
    </div>
  );
}
