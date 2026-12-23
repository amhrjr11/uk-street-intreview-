import { AlertTriangle, Check, Copy, RotateCcw } from 'lucide-react';
import type { ChecklistItem } from '../types';

interface EditChecklistTabProps {
  items: ChecklistItem[];
  onToggleItem: (id: string) => void;
  onReset: () => void;
  shortExtendPrompt: string;
  onCopy: (text: string, label?: string) => void;
}

export function EditChecklistTab({
  items,
  onToggleItem,
  onReset,
  shortExtendPrompt,
  onCopy,
}: EditChecklistTabProps) {
  const checkedCount = items.filter((item) => item.checked).length;
  const total = items.length;
  const percent = total > 0 ? Math.round((checkedCount / total) * 100) : 0;
  const endingItem = items.find((i) => i.isEndingCheck);
  const endingComplete = endingItem ? endingItem.checked : false;

  return (
    <div className="space-y-6">
      <section className="rounded-2xl border border-[#232B3A] bg-[#131822] p-5 sm:p-6">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h1 className="font-display text-2xl font-extrabold tracking-tight text-white sm:text-3xl">
              Edit &amp; Frame-Check Checklist
            </h1>
            <p className="mt-1 text-sm text-[#94A3B8]">
              Verify every official rule before delivering MP4 + zip or posting to Reels, Shorts, and TikTok.
            </p>
          </div>
          <button
            type="button"
            onClick={onReset}
            className="inline-flex min-h-[42px] shrink-0 items-center gap-2 rounded-xl border border-[#2C374B] bg-[#1A2230] px-4 py-2 text-xs font-semibold text-[#E2E8F0] hover:bg-[#242F42] whitespace-nowrap"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            <span>Reset Checklist</span>
          </button>
        </div>

        {/* Progress Bar */}
        <div className="mt-5">
          <div className="mb-2 flex items-center justify-between text-xs font-semibold">
            <span className="text-[#CBD5E1]">
              {checkedCount} of {total} checks completed
            </span>
            <span className="font-mono text-sm text-white tabular-nums">
              {percent}%
            </span>
          </div>
          <div
            role="progressbar"
            aria-valuenow={percent}
            aria-valuemin={0}
            aria-valuemax={100}
            aria-label="Edit checklist completion percentage"
            className="h-3 w-full overflow-hidden rounded-full bg-[#0B0E14]"
          >
            <div
              className={`h-full rounded-full transition-all duration-200 ${
                percent === 100 ? 'bg-[#16A34A]' : 'bg-[#2563EB]'
              }`}
              style={{ width: `${percent}%` }}
            />
          </div>
        </div>
      </section>

      {/* Incomplete ending hold-for-posting reminder + short Extend prompt */}
      {!endingComplete && (
        <section className="rounded-2xl border border-[#F59E0B]/40 bg-[#F59E0B]/10 p-5">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
            <div className="flex items-start gap-3">
              <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-[#F59E0B]" />
              <div>
                <h2 className="text-sm font-bold text-[#FDE68A]">
                  If dialogue or ending is cut off — HOLD for posting
                </h2>
                <p className="mt-1 text-xs leading-relaxed text-[#FDE68A]/90">
                  Do not publish a clip missing the pointing yes/no ending. Run this short Extend prompt on Google Flow to finish the final line cleanly:
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => onCopy(shortExtendPrompt, 'Copied Short Extend prompt!')}
              className="inline-flex min-h-[40px] shrink-0 items-center gap-1.5 rounded-lg border border-[#F59E0B]/40 bg-[#0B0E14]/70 px-3 py-1.5 text-xs font-semibold text-[#FDE68A] hover:bg-[#0B0E14] whitespace-nowrap"
            >
              <Copy className="h-3.5 w-3.5" />
              <span>Copy Extend</span>
            </button>
          </div>
          <pre className="mt-3 whitespace-pre-wrap break-words rounded-xl border border-[#F59E0B]/25 bg-[#0B0E14] p-3 font-mono text-xs leading-relaxed text-[#F1F5F9]">
            {shortExtendPrompt}
          </pre>
        </section>
      )}

      {/* Checkbox List */}
      <div className="divide-y divide-[#1E2634] overflow-hidden rounded-2xl border border-[#232B3A] bg-[#131822]">
        {items.map((item) => (
          <label
            key={item.id}
            className="flex min-h-[60px] cursor-pointer items-start gap-4 px-5 py-4 transition-colors hover:bg-[#19202D]"
          >
            <span className="relative mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center">
              <input
                type="checkbox"
                checked={item.checked}
                onChange={() => onToggleItem(item.id)}
                className="peer h-6 w-6 appearance-none rounded-md border border-[#475569] bg-[#0B0E14] checked:border-[#16A34A] checked:bg-[#16A34A] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#60A5FA]"
              />
              {item.checked && (
                <Check
                  className="pointer-events-none absolute h-4 w-4 text-white"
                  strokeWidth={3}
                  aria-hidden="true"
                />
              )}
            </span>
            <span className="min-w-0 flex-1">
              <span
                className={`block text-sm font-semibold sm:text-base ${
                  item.checked ? 'text-[#86EFAC] line-through opacity-85' : 'text-white'
                }`}
              >
                {item.label}
              </span>
              <span className="mt-0.5 block text-xs leading-relaxed text-[#94A3B8]">
                {item.detail}
              </span>
            </span>
          </label>
        ))}
      </div>
    </div>
  );
}
