import {
  AlertTriangle,
  Check,
  CheckCircle2,
  Copy,
  Download,
  FileCode2,
  FileText,
  Sparkles,
} from 'lucide-react';
import { useEffect, useState } from 'react';
import { COUNTRY_CONFIGS } from '../data/countries';
import type { VideoPack } from '../types';
import {
  evaluateDialogueBudget,
  formatPackAsJson,
  formatPackAsTxt,
} from '../utils/studioLogic';
import { CountryFlag } from './CountryFlag';
import { FollowButtonDemo } from './FollowButtonDemo';

interface PackOutputViewProps {
  pack: VideoPack;
  onCopy: (text: string, label?: string) => void;
}

function downloadBlob(content: string, filename: string, mime: string) {
  const blob = new Blob([content], { type: mime });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

function slugify(title: string): string {
  return (
    title
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-+|-+$/g, '')
      .slice(0, 48) || 'video-pack'
  );
}

export function PackOutputView({ pack, onCopy }: PackOutputViewProps) {
  const cfg = COUNTRY_CONFIGS[pack.audience];
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [clip1Draft, setClip1Draft] = useState(pack.sections.clip1Spoken);
  const [clip2Draft, setClip2Draft] = useState(pack.sections.clip2Spoken);
  const [showDraftEditor, setShowDraftEditor] = useState(false);

  useEffect(() => {
    setClip1Draft(pack.sections.clip1Spoken);
    setClip2Draft(pack.sections.clip2Spoken);
  }, [pack]);

  const clip1Budget = evaluateDialogueBudget(clip1Draft, pack.sections.clip1Seconds);
  const clip2Budget =
    pack.sections.clip2Seconds > 0
      ? evaluateDialogueBudget(clip2Draft, pack.sections.clip2Seconds)
      : null;

  const handleCardCopy = (key: string, text: string, label: string) => {
    onCopy(text, label);
    setCopiedId(key);
    window.setTimeout(() => setCopiedId((curr) => (curr === key ? null : curr)), 1600);
  };

  const handleDownloadTxt = () => {
    downloadBlob(
      formatPackAsTxt(pack),
      `${slugify(pack.title)}.txt`,
      'text/plain;charset=utf-8'
    );
    onCopy('Downloaded .txt pack!', 'Downloaded .txt');
  };

  const handleDownloadJson = () => {
    downloadBlob(
      formatPackAsJson(pack),
      `${slugify(pack.title)}.json`,
      'application/json;charset=utf-8'
    );
    onCopy('Downloaded .json pack!', 'Downloaded .json');
  };

  const previewSubtitleSample = pack.hookQuote
    .replace(/[.!?,]+$/g, '')
    .split(/\s+/)
    .slice(0, pack.subtitleStyle === 'center-one-word' ? 1 : 3)
    .join(' ');

  const sectionCards = [
    {
      key: 'char',
      number: '1',
      title: 'Character 1st-Frame Image Prompt',
      meta: '9:16 vertical · Eyes lock · Realism lock · No text',
      text: pack.sections.characterPrompt,
    },
    {
      key: 'thumb',
      number: '2',
      title: 'Thumbnail Prompt',
      meta: `White "${pack.thumbnailLine1}" / Yellow "${pack.thumbnailLine2}"`,
      text: pack.sections.thumbnailPrompt,
    },
    {
      key: 'clip1',
      number: '3',
      title: `Clip 1 Prompt for Google Flow (${pack.sections.clip1Seconds}s)`,
      meta: 'Continuous shot · No cuts · No music',
      text: pack.sections.clip1Prompt,
      budget: clip1Budget,
      spokenDraft: clip1Draft,
      onDraftChange: setClip1Draft,
    },
    {
      key: 'clip2',
      number: '4',
      title:
        pack.sections.clip2Seconds > 0
          ? `Clip 2 / Extend Prompt for Google Flow (${pack.sections.clip2Seconds}s)`
          : 'Clip 2 / Backup Short Extend Prompt',
      meta:
        pack.sections.clip2Seconds > 0
          ? 'Direct camera point · Yes/No ending · Final 1s hold'
          : 'Single-clip mode — backup if ending cuts off',
      text: pack.sections.clip2Prompt,
      budget: clip2Budget,
      spokenDraft: clip2Draft,
      onDraftChange: setClip2Draft,
    },
    {
      key: 'edit',
      number: '5',
      title: 'Edit Instructions (Official Style)',
      meta: 'Native quality · Banner · Follow button · -14 LUFS',
      text: pack.sections.editInstructions,
    },
    {
      key: 'caption',
      number: '6',
      title: 'Upload Caption + Pinned Comment',
      meta: `${cfg.label} · 6 hashtags · Separate pinned comment`,
      text: `${pack.sections.uploadCaption}\n\n--- PINNED COMMENT ---\n${pack.sections.pinnedComment}`,
      isCaptionSplit: true,
    },
  ];

  return (
    <section aria-label="Generated video pack output" className="space-y-6">
      {/* Header & Actions */}
      <div className="rounded-2xl border border-[#232B3A] bg-[#131822] p-5 sm:p-6">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
          <div className="min-w-0 space-y-2">
            <div className="flex flex-wrap items-center gap-2 text-xs text-[#94A3B8]">
              <CountryFlag code={pack.countryFlag} size={18} />
              <span>{cfg.label}</span>
              <span aria-hidden="true">·</span>
              <span className="font-mono tabular-nums">{pack.totalDurationSeconds}s</span>
              <span aria-hidden="true">·</span>
              <span>{pack.category}</span>
              <span aria-hidden="true">·</span>
              <span>{pack.emotion}</span>
              {pack.isExample && (
                <>
                  <span aria-hidden="true">·</span>
                  <span className="text-[#CBD5E1]">Built-in example</span>
                </>
              )}
              {pack.isExactReference && (
                <>
                  <span aria-hidden="true">·</span>
                  <span className="text-[#60A5FA]">Exact reference mode</span>
                </>
              )}
            </div>
            <h2
              className="font-display text-3xl font-extrabold tracking-tight text-white sm:text-4xl"
              style={{ textWrap: 'balance' }}
            >
              {pack.title}
            </h2>
            <p className="text-sm text-[#94A3B8]">
              {pack.characterSummary} · {pack.city}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 shrink-0">
            <button
              type="button"
              onClick={() => handleCardCopy('all', formatPackAsTxt(pack), 'Copied full pack!')}
              className="inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-[#2563EB] px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-[#1D4ED8] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#60A5FA] whitespace-nowrap"
            >
              {copiedId === 'all' ? (
                <Check className="h-4 w-4" />
              ) : (
                <Copy className="h-4 w-4" />
              )}
              <span>Copy All</span>
            </button>
            <button
              type="button"
              onClick={handleDownloadTxt}
              className="inline-flex min-h-[44px] items-center gap-2 rounded-xl border border-[#2C374B] bg-[#1A2230] px-4 py-2 text-sm font-semibold text-[#E2E8F0] transition-colors hover:bg-[#232D40] whitespace-nowrap"
            >
              <FileText className="h-4 w-4" />
              <span>Download .txt</span>
            </button>
            <button
              type="button"
              onClick={handleDownloadJson}
              className="inline-flex min-h-[44px] items-center gap-2 rounded-xl border border-[#2C374B] bg-[#1A2230] px-4 py-2 text-sm font-semibold text-[#E2E8F0] transition-colors hover:bg-[#232D40] whitespace-nowrap"
            >
              <FileCode2 className="h-4 w-4" />
              <span>Download .json</span>
            </button>
          </div>
        </div>

        {/* Safe changes one-line notice for Exact Reference mode */}
        {pack.safeChangesSummary && (
          <div className="mt-4 flex items-start gap-2.5 rounded-xl border border-[#2563EB]/30 bg-[#2563EB]/10 px-4 py-3 text-sm text-[#BFDBFE]">
            <Sparkles className="mt-0.5 h-4 w-4 shrink-0 text-[#60A5FA]" />
            <span>{pack.safeChangesSummary}</span>
          </div>
        )}
      </div>

      {/* Main layout: 6 cards + sleek 9:16 edit overlay visual preview */}
      <div className="grid grid-cols-1 gap-5 xl:grid-cols-[minmax(0,1fr)_280px]">
        <div className="space-y-4">
          {sectionCards.map((card) => (
            <article
              key={card.key}
              className="rounded-2xl border border-[#232B3A] bg-[#131822] p-5"
            >
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <h3 className="text-base font-bold text-white sm:text-lg">
                    {card.number}. {card.title}
                  </h3>
                  <p className="mt-0.5 text-xs text-[#94A3B8]">{card.meta}</p>
                </div>
                <button
                  type="button"
                  aria-label={`Copy ${card.title}`}
                  onClick={() => handleCardCopy(card.key, card.text, 'Copied!')}
                  className={`inline-flex min-h-[40px] shrink-0 items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap ${
                    copiedId === card.key
                      ? 'border-[#16A34A]/50 bg-[#16A34A]/20 text-[#86EFAC]'
                      : 'border-[#2C374B] bg-[#1A2230] text-[#E2E8F0] hover:bg-[#242F42]'
                  }`}
                >
                  {copiedId === card.key ? (
                    <>
                      <Check className="h-3.5 w-3.5" />
                      <span>Copied</span>
                    </>
                  ) : (
                    <>
                      <Copy className="h-3.5 w-3.5" />
                      <span>COPY</span>
                    </>
                  )}
                </button>
              </div>

              {card.isCaptionSplit ? (
                <div className="mt-4 space-y-3">
                  <div className="rounded-xl border border-[#1E2634] bg-[#0B0E14] p-4">
                    <div className="mb-2 flex items-center justify-between gap-2">
                      <span className="text-xs font-semibold text-[#94A3B8]">
                        Upload Caption
                      </span>
                      <button
                        type="button"
                        onClick={() =>
                          handleCardCopy(
                            'cap-only',
                            pack.sections.uploadCaption,
                            'Copied upload caption!'
                          )
                        }
                        className="text-xs font-semibold text-[#60A5FA] hover:text-[#93C5FD]"
                      >
                        {copiedId === 'cap-only' ? 'Copied' : 'Copy caption'}
                      </button>
                    </div>
                    <pre className="whitespace-pre-wrap break-words font-sans text-sm leading-relaxed text-[#E2E8F0]">
                      {pack.sections.uploadCaption}
                    </pre>
                  </div>
                  <div className="rounded-xl border border-[#1E2634] bg-[#0B0E14] p-4">
                    <div className="mb-2 flex items-center justify-between gap-2">
                      <span className="text-xs font-semibold text-[#94A3B8]">
                        Pinned Comment
                      </span>
                      <button
                        type="button"
                        onClick={() =>
                          handleCardCopy(
                            'pin-only',
                            pack.sections.pinnedComment,
                            'Copied pinned comment!'
                          )
                        }
                        className="text-xs font-semibold text-[#60A5FA] hover:text-[#93C5FD]"
                      >
                        {copiedId === 'pin-only' ? 'Copied' : 'Copy pinned comment'}
                      </button>
                    </div>
                    <p className="text-sm font-semibold text-white">
                      {pack.sections.pinnedComment}
                    </p>
                  </div>
                </div>
              ) : (
                <pre className="mt-4 whitespace-pre-wrap break-words rounded-xl border border-[#1E2634] bg-[#0B0E14] p-4 font-mono text-[13px] leading-relaxed text-[#E2E8F0]">
                  {card.text}
                </pre>
              )}

              {/* Dialogue word counter right under Clip 1 and Clip 2 */}
              {card.budget && (
                <div className="mt-3 space-y-2">
                  <div
                    className={`flex flex-wrap items-center justify-between gap-2 rounded-xl border px-3.5 py-2.5 text-xs ${
                      card.budget.status === 'OK'
                        ? 'border-[#16A34A]/35 bg-[#16A34A]/10 text-[#86EFAC]'
                        : 'border-[#DC2626]/45 bg-[#DC2626]/12 text-[#FCA5A5]'
                    }`}
                  >
                    <div className="flex items-center gap-2 font-semibold">
                      {card.budget.status === 'OK' ? (
                        <CheckCircle2 className="h-4 w-4 shrink-0 text-[#22C55E]" />
                      ) : (
                        <AlertTriangle className="h-4 w-4 shrink-0 text-[#EF4444]" />
                      )}
                      <span className="font-mono tabular-nums">{card.budget.status}</span>
                      <span className="font-normal text-[#E2E8F0]">
                        {card.budget.message}
                      </span>
                    </div>
                    <button
                      type="button"
                      onClick={() => setShowDraftEditor((prev) => !prev)}
                      className="text-xs font-semibold underline underline-offset-2 opacity-90 hover:opacity-100 whitespace-nowrap"
                    >
                      {showDraftEditor ? 'Hide timer editor' : 'Test word count'}
                    </button>
                  </div>

                  {showDraftEditor && card.onDraftChange && (
                    <div className="rounded-xl border border-[#1E2634] bg-[#0F141D] p-3">
                      <label
                        htmlFor={`draft-${card.key}`}
                        className="mb-1.5 block text-xs font-medium text-[#94A3B8]"
                      >
                        Edit spoken dialogue to test timing against {card.budget.durationSeconds}s
                        (max {card.budget.maxWords} words)
                      </label>
                      <textarea
                        id={`draft-${card.key}`}
                        rows={2}
                        value={card.spokenDraft}
                        onChange={(e) => card.onDraftChange?.(e.target.value)}
                        className="w-full rounded-lg border border-[#2C374B] bg-[#0B0E14] px-3 py-2 text-sm text-white focus:border-[#2563EB] focus:outline-none"
                      />
                    </div>
                  )}
                </div>
              )}
            </article>
          ))}
        </div>

        {/* Sticky 9:16 Edit Style Preview on Desktop */}
        <aside className="xl:sticky xl:top-24 xl:self-start">
          <div className="rounded-2xl border border-[#232B3A] bg-[#131822] p-4">
            <div className="mb-3 flex items-center justify-between">
              <span className="text-xs font-semibold text-[#CBD5E1]">
                9:16 Edit Overlay Guide
              </span>
              <span className="font-mono text-[11px] text-[#94A3B8] tabular-nums">
                {pack.totalDurationSeconds}s
              </span>
            </div>

            {/* Pure CSS/SVG 9:16 preview frame */}
            <div className="relative mx-auto aspect-[9/16] max-w-[230px] overflow-hidden rounded-2xl border border-[#2C374B] bg-gradient-to-b from-[#1B2332] via-[#131926] to-[#0B0E14] p-3">
              {/* Top Follow Button Preview */}
              <div className="flex justify-end">
                <FollowButtonDemo
                  followLabel={cfg.followLabel}
                  followingLabel={cfg.followingLabel}
                  compact
                />
              </div>

              {/* Top Banner white rounded question box */}
              <div className="mt-4 rounded-xl bg-white px-3 py-2 text-center shadow-lg">
                <p className="font-display text-sm font-extrabold leading-tight text-black">
                  {pack.bannerQuestion}
                </p>
              </div>

              {/* Framing silhouette guide (SVG, no external image) */}
              <div className="mt-6 flex flex-col items-center justify-center text-center opacity-70">
                <svg
                  width="92"
                  height="112"
                  viewBox="0 0 92 112"
                  fill="none"
                  aria-hidden="true"
                >
                  <circle cx="46" cy="30" r="18" fill="#2A354A" />
                  <path
                    d="M14 108 C14 76, 78 76, 78 108"
                    fill="#2A354A"
                  />
                  {/* Plain fuzzy microphone from bottom right */}
                  <rect
                    x="62"
                    y="62"
                    width="5"
                    height="36"
                    transform="rotate(28 62 62)"
                    fill="#475569"
                  />
                  <ellipse
                    cx="63"
                    cy="60"
                    rx="8"
                    ry="11"
                    transform="rotate(28 63 60)"
                    fill="#090D16"
                    stroke="#64748B"
                    strokeWidth="1.2"
                  />
                </svg>
                <span className="mt-1 text-[10px] text-[#94A3B8]">
                  Plain mic · Eyes clear · No text in clip
                </span>
              </div>

              {/* Subtitle style preview */}
              <div className="absolute inset-x-3 bottom-14 text-center">
                {pack.subtitleStyle === 'center-one-word' ? (
                  <span className="font-display text-2xl font-extrabold uppercase tracking-wide text-white drop-shadow-[0_2px_2px_rgba(0,0,0,1)]">
                    {previewSubtitleSample}
                  </span>
                ) : (
                  <p className="font-display text-base font-extrabold leading-tight text-white drop-shadow-[0_2px_2px_rgba(0,0,0,1)]">
                    {previewSubtitleSample.split(' ').map((word, idx) => (
                      <span
                        key={`${word}-${idx}`}
                        className={
                          idx === 1
                            ? pack.subtitleStyle === 'yellow-highlight'
                              ? 'text-[#FACC15]'
                              : 'text-[#22C55E]'
                            : 'text-white'
                        }
                      >
                        {word}{' '}
                      </span>
                    ))}
                  </p>
                )}
              </div>

              {/* Circular Flag bottom-right */}
              <div className="absolute bottom-3 right-3">
                <CountryFlag code={pack.countryFlag} size={30} />
              </div>

              {/* Frame indicator */}
              <div className="absolute bottom-3 left-3 text-[10px] font-mono text-[#94A3B8]">
                -14 LUFS
              </div>
            </div>

            <div className="mt-4 space-y-2 border-t border-[#1E2634] pt-3 text-xs text-[#94A3B8]">
              <p>Thumbnail: 1 frame (0.03s) + embedded cover</p>
              <p>Banner: white box, NO page name</p>
              <p>Audio: voices + ambience only</p>
              <button
                type="button"
                onClick={handleDownloadTxt}
                className="mt-2 inline-flex min-h-[40px] w-full items-center justify-center gap-2 rounded-lg border border-[#2C374B] bg-[#1A2230] px-3 py-2 text-xs font-semibold text-white hover:bg-[#242F42]"
              >
                <Download className="h-3.5 w-3.5" />
                <span>Export Pack (.txt)</span>
              </button>
            </div>
          </div>
        </aside>
      </div>
    </section>
  );
}
