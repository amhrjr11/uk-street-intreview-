import { Copy, Download, FileCode2, Film, FolderOpen, RotateCcw, Search, Trash2 } from 'lucide-react';
import { useState } from 'react';
import { COUNTRY_CONFIGS } from '../data/countries';
import type { VideoPack } from '../types';
import { formatPackAsJson, formatPackAsTxt } from '../utils/studioLogic';
import { CountryFlag } from './CountryFlag';

interface MyPacksTabProps {
  packs: VideoPack[];
  onOpenPack: (pack: VideoPack) => void;
  onSendToVideoStudio: (pack: VideoPack) => void;
  onDeletePack: (id: string) => void;
  onRestoreExamples: () => void;
  onCopy: (text: string, label?: string) => void;
}

function downloadFile(content: string, title: string, ext: string, mime: string) {
  const blob = new Blob([content], { type: mime });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  const slug =
    title
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-+|-+$/g, '')
      .slice(0, 48) || 'video-pack';
  a.href = url;
  a.download = `${slug}.${ext}`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

export function MyPacksTab({
  packs,
  onOpenPack,
  onSendToVideoStudio,
  onDeletePack,
  onRestoreExamples,
  onCopy,
}: MyPacksTabProps) {
  const [query, setQuery] = useState('');
  const [filterMode, setFilterMode] = useState<'all' | 'custom' | 'examples'>('all');

  const filtered = packs.filter((pack) => {
    if (filterMode === 'custom' && pack.isExample) return false;
    if (filterMode === 'examples' && !pack.isExample) return false;
    if (!query.trim()) return true;
    const hay = `${pack.title} ${pack.category} ${pack.city} ${pack.characterSummary}`.toLowerCase();
    return hay.includes(query.trim().toLowerCase());
  });

  return (
    <div className="space-y-6">
      <div className="rounded-2xl border border-[#232B3A] bg-[#131822] p-5 sm:p-6">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h1 className="font-display text-2xl font-extrabold tracking-tight text-white sm:text-3xl">
              My Saved Packs
            </h1>
            <p className="mt-1 text-sm text-[#94A3B8]">
              Stored locally in your browser. Includes all 6 built-in example packs plus every pack you generate.
            </p>
          </div>
          <button
            type="button"
            onClick={onRestoreExamples}
            className="inline-flex min-h-[42px] shrink-0 items-center gap-2 rounded-xl border border-[#2C374B] bg-[#1A2230] px-3.5 py-2 text-xs font-semibold text-[#E2E8F0] hover:bg-[#242F42] whitespace-nowrap"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            <span>Restore 6 examples</span>
          </button>
        </div>

        {/* Search + Filter controls */}
        <div className="mt-5 flex flex-col gap-3 sm:flex-row sm:items-center">
          <div className="relative flex-1">
            <Search
              className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#64748B]"
              aria-hidden="true"
            />
            <label htmlFor="packs-search" className="sr-only">
              Search saved packs
            </label>
            <input
              id="packs-search"
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search title, city, category, character..."
              className="min-h-[44px] w-full rounded-xl border border-[#2C374B] bg-[#0B0E14] pl-10 pr-4 text-sm text-white placeholder-[#64748B] focus:border-[#2563EB] focus:outline-none"
            />
          </div>

          <div
            className="inline-flex rounded-xl border border-[#2C374B] bg-[#0B0E14] p-1"
            role="group"
            aria-label="Filter saved packs"
          >
            {(['all', 'custom', 'examples'] as const).map((mode) => (
              <button
                key={mode}
                type="button"
                onClick={() => setFilterMode(mode)}
                className={`min-h-[36px] rounded-lg px-3 text-xs font-semibold capitalize transition-colors whitespace-nowrap ${
                  filterMode === mode
                    ? 'bg-[#2563EB] text-white'
                    : 'text-[#94A3B8] hover:text-white'
                }`}
              >
                {mode === 'all' ? `All (${packs.length})` : mode}
              </button>
            ))}
          </div>
        </div>
      </div>

      {filtered.length === 0 ? (
        <div className="rounded-2xl border border-[#232B3A] bg-[#131822] p-10 text-center">
          <p className="text-base font-semibold text-white">No matching packs found</p>
          <p className="mt-1 text-sm text-[#94A3B8]">
            Try clearing your search or generate a new pack from Tab 1.
          </p>
        </div>
      ) : (
        <div className="space-y-3">
          {filtered.map((pack) => {
            const cfg = COUNTRY_CONFIGS[pack.audience];
            const dateStr = new Date(pack.createdAt).toLocaleDateString(undefined, {
              day: 'numeric',
              month: 'short',
              year: 'numeric',
            });
            return (
              <article
                key={pack.id}
                className="flex flex-col gap-4 rounded-2xl border border-[#232B3A] bg-[#131822] p-5 transition-colors hover:border-[#334155] lg:flex-row lg:items-center lg:justify-between"
              >
                <div className="min-w-0 space-y-1.5">
                  <div className="flex flex-wrap items-center gap-2 text-xs text-[#94A3B8]">
                    <CountryFlag code={pack.countryFlag} size={18} />
                    <span>{cfg.countryName}</span>
                    <span aria-hidden="true">·</span>
                    <span className="font-mono tabular-nums">{pack.totalDurationSeconds}s</span>
                    <span aria-hidden="true">·</span>
                    <span>{dateStr}</span>
                    <span aria-hidden="true">·</span>
                    <span>{pack.category}</span>
                    {pack.isExample && (
                      <>
                        <span aria-hidden="true">·</span>
                        <span className="text-[#CBD5E1]">Example</span>
                      </>
                    )}
                    {pack.isExactReference && (
                      <>
                        <span aria-hidden="true">·</span>
                        <span className="text-[#60A5FA]">Exact Ref</span>
                      </>
                    )}
                  </div>
                  <h2 className="font-display text-2xl font-extrabold tracking-tight text-white">
                    {pack.title}
                  </h2>
                  <p className="truncate text-sm text-[#94A3B8]">
                    {pack.characterSummary} · {pack.city}
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-2 shrink-0">
                  <button
                    type="button"
                    aria-label={`Open ${pack.title}`}
                    onClick={() => onOpenPack(pack)}
                    className="inline-flex min-h-[42px] items-center gap-1.5 rounded-xl bg-[#2563EB] px-3.5 py-2 text-xs font-semibold text-white hover:bg-[#1D4ED8] whitespace-nowrap"
                  >
                    <FolderOpen className="h-3.5 w-3.5" />
                    <span>Open</span>
                  </button>
                  <button
                    type="button"
                    aria-label={`Edit video for ${pack.title}`}
                    onClick={() => onSendToVideoStudio(pack)}
                    className="inline-flex min-h-[42px] items-center gap-1.5 rounded-xl border border-[#2563EB]/40 bg-[#2563EB]/15 px-3 py-2 text-xs font-semibold text-[#93C5FD] hover:bg-[#2563EB]/25 whitespace-nowrap"
                  >
                    <Film className="h-3.5 w-3.5" />
                    <span>Video</span>
                  </button>
                  <button
                    type="button"
                    aria-label={`Copy ${pack.title}`}
                    onClick={() => onCopy(formatPackAsTxt(pack), 'Copied full pack!')}
                    className="inline-flex min-h-[42px] items-center gap-1.5 rounded-xl border border-[#2C374B] bg-[#1A2230] px-3 py-2 text-xs font-semibold text-[#E2E8F0] hover:bg-[#242F42] whitespace-nowrap"
                  >
                    <Copy className="h-3.5 w-3.5" />
                    <span>Copy</span>
                  </button>
                  <button
                    type="button"
                    aria-label={`Download ${pack.title} as TXT`}
                    onClick={() => {
                      downloadFile(
                        formatPackAsTxt(pack),
                        pack.title,
                        'txt',
                        'text/plain;charset=utf-8'
                      );
                      onCopy('', 'Downloaded .txt pack!');
                    }}
                    className="inline-flex min-h-[42px] items-center gap-1.5 rounded-xl border border-[#2C374B] bg-[#1A2230] px-3 py-2 text-xs font-semibold text-[#E2E8F0] hover:bg-[#242F42] whitespace-nowrap"
                  >
                    <Download className="h-3.5 w-3.5" />
                    <span>.txt</span>
                  </button>
                  <button
                    type="button"
                    aria-label={`Download ${pack.title} as JSON`}
                    onClick={() => {
                      downloadFile(
                        formatPackAsJson(pack),
                        pack.title,
                        'json',
                        'application/json;charset=utf-8'
                      );
                      onCopy('', 'Downloaded .json pack!');
                    }}
                    className="inline-flex min-h-[42px] items-center gap-1.5 rounded-xl border border-[#2C374B] bg-[#1A2230] px-3 py-2 text-xs font-semibold text-[#E2E8F0] hover:bg-[#242F42] whitespace-nowrap"
                  >
                    <FileCode2 className="h-3.5 w-3.5" />
                    <span>.json</span>
                  </button>
                  <button
                    type="button"
                    aria-label={`Delete ${pack.title}`}
                    onClick={() => onDeletePack(pack.id)}
                    className="inline-flex min-h-[42px] items-center gap-1.5 rounded-xl border border-[#DC2626]/35 bg-[#DC2626]/10 px-3 py-2 text-xs font-semibold text-[#FCA5A5] hover:bg-[#DC2626]/20 whitespace-nowrap"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                    <span>Delete</span>
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
