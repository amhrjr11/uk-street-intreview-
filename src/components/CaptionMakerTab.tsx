import { Check, Copy } from 'lucide-react';
import { useState } from 'react';
import { AUDIENCE_OPTIONS } from '../data/countries';
import type { AudienceKey } from '../types';
import { generateCaptionOutput } from '../utils/studioLogic';

interface CaptionMakerTabProps {
  onCopy: (text: string, label?: string) => void;
}

export function CaptionMakerTab({ onCopy }: CaptionMakerTabProps) {
  const [hookQuote, setHookQuote] = useState(
    'Our bank shut last Friday. I want to talk to a real person!'
  );
  const [secondQuote, setSecondQuote] = useState(
    'I worked forty-five years and now I need two buses just to draw cash.'
  );
  const [yesNoQuestion, setYesNoQuestion] = useState(
    'Should every high street keep one real bank?'
  );
  const [audience, setAudience] = useState<AudienceKey>('uk-60');
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  const output = generateCaptionOutput({
    hookQuote,
    secondQuote,
    yesNoQuestion,
    audience,
  });

  const handleCopy = (key: string, text: string, label: string) => {
    onCopy(text, label);
    setCopiedKey(key);
    window.setTimeout(() => setCopiedKey((curr) => (curr === key ? null : curr)), 1600);
  };

  return (
    <div className="space-y-6">
      <section className="rounded-2xl border border-[#232B3A] bg-[#131822] p-5 sm:p-6">
        <h1 className="font-display text-2xl font-extrabold tracking-tight text-white sm:text-3xl">
          Caption Maker
        </h1>
        <p className="mt-1 text-sm text-[#94A3B8]">
          Generates your ready-to-post upload caption with flag emoji, quotes, 6 hashtags, and separate pinned comment.
        </p>

        <div className="mt-5 grid grid-cols-1 gap-4 md:grid-cols-2">
          <div className="md:col-span-2">
            <label
              htmlFor="cap-hook"
              className="mb-1.5 block text-xs font-semibold text-[#CBD5E1]"
            >
              Hook Quote (line 1)
            </label>
            <input
              id="cap-hook"
              type="text"
              value={hookQuote}
              onChange={(e) => setHookQuote(e.target.value)}
              className="min-h-[46px] w-full rounded-xl border border-[#2C374B] bg-[#0B0E14] px-3.5 py-2.5 text-sm text-white focus:border-[#2563EB] focus:outline-none"
            />
          </div>

          <div className="md:col-span-2">
            <label
              htmlFor="cap-second"
              className="mb-1.5 block text-xs font-semibold text-[#CBD5E1]"
            >
              Second Quote
            </label>
            <input
              id="cap-second"
              type="text"
              value={secondQuote}
              onChange={(e) => setSecondQuote(e.target.value)}
              className="min-h-[46px] w-full rounded-xl border border-[#2C374B] bg-[#0B0E14] px-3.5 py-2.5 text-sm text-white focus:border-[#2563EB] focus:outline-none"
            />
          </div>

          <div>
            <label
              htmlFor="cap-question"
              className="mb-1.5 block text-xs font-semibold text-[#CBD5E1]"
            >
              Yes / No Question
            </label>
            <input
              id="cap-question"
              type="text"
              value={yesNoQuestion}
              onChange={(e) => setYesNoQuestion(e.target.value)}
              className="min-h-[46px] w-full rounded-xl border border-[#2C374B] bg-[#0B0E14] px-3.5 py-2.5 text-sm text-white focus:border-[#2563EB] focus:outline-none"
            />
          </div>

          <div>
            <label
              htmlFor="cap-country"
              className="mb-1.5 block text-xs font-semibold text-[#CBD5E1]"
            >
              Country / Flag Language
            </label>
            <select
              id="cap-country"
              value={audience}
              onChange={(e) => setAudience(e.target.value as AudienceKey)}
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
      </section>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        {/* Upload Caption Card */}
        <article className="rounded-2xl border border-[#232B3A] bg-[#131822] p-5">
          <div className="flex items-center justify-between gap-2">
            <h2 className="text-base font-bold text-white">Upload Caption</h2>
            <button
              type="button"
              onClick={() => handleCopy('upload', output.uploadCaption, 'Copied caption!')}
              className="inline-flex min-h-[40px] items-center gap-1.5 rounded-lg border border-[#2C374B] bg-[#1A2230] px-3 py-1.5 text-xs font-semibold text-white hover:bg-[#242F42]"
            >
              {copiedKey === 'upload' ? (
                <>
                  <Check className="h-3.5 w-3.5 text-[#22C55E]" />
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
          <pre className="mt-4 whitespace-pre-wrap break-words rounded-xl border border-[#1E2634] bg-[#0B0E14] p-4 font-sans text-sm leading-relaxed text-[#E2E8F0]">
            {output.uploadCaption}
          </pre>
        </article>

        {/* Pinned Comment Card */}
        <article className="rounded-2xl border border-[#232B3A] bg-[#131822] p-5">
          <div className="flex items-center justify-between gap-2">
            <h2 className="text-base font-bold text-white">Pinned Comment</h2>
            <button
              type="button"
              onClick={() => handleCopy('pinned', output.pinnedComment, 'Copied pinned comment!')}
              className="inline-flex min-h-[40px] items-center gap-1.5 rounded-lg border border-[#2C374B] bg-[#1A2230] px-3 py-1.5 text-xs font-semibold text-white hover:bg-[#242F42]"
            >
              {copiedKey === 'pinned' ? (
                <>
                  <Check className="h-3.5 w-3.5 text-[#22C55E]" />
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
          <div className="mt-4 rounded-xl border border-[#1E2634] bg-[#0B0E14] p-4">
            <p className="text-base font-semibold leading-relaxed text-white">
              {output.pinnedComment}
            </p>
          </div>
          <p className="mt-3 text-xs text-[#94A3B8]">
            Post this immediately as the first comment and pin it to spark rapid YES/NO replies.
          </p>
        </article>
      </div>
    </div>
  );
}
