import { AlertCircle, CheckCircle2, ShieldCheck, Upload } from 'lucide-react';
import { useState, type ChangeEvent } from 'react';
import { AUDIENCE_OPTIONS, COUNTRY_CONFIGS } from '../data/countries';
import type { ReferenceInput, SubtitleStyle, VideoPack } from '../types';
import {
  evaluateDialogueBudget,
  sanitizeFlowSafeWording,
} from '../utils/studioLogic';
import { PackOutputView } from './PackOutputView';

interface ReferenceVideoTabProps {
  onGenerateReference: (input: ReferenceInput) => VideoPack;
  activeReferencePack: VideoPack | null;
  onCopy: (text: string, label?: string) => void;
}

export function ReferenceVideoTab({
  onGenerateReference,
  activeReferencePack,
  onCopy,
}: ReferenceVideoTabProps) {
  const [duration, setDuration] = useState<ReferenceInput['duration']>('15s');
  const [audience, setAudience] = useState<ReferenceInput['audience']>('uk-60');
  const [characterDescription, setCharacterDescription] = useState(
    '76-year-old retired postman in an olive waxed jacket and flat cap'
  );
  const [location, setLocation] = useState('outside a busy town post office doorway on wet pavement');
  const [exactDialogue, setExactDialogue] = useState(
    'I popped into Costa then walked to Tesco and spent forty quid for one tiny bag. Nobody asks ordinary folks anymore.'
  );
  const [subtitleStyle, setSubtitleStyle] = useState<SubtitleStyle>('center-one-word');
  const [ending, setEnding] = useState(
    'Are prices completely out of hand? Yes or no? Tell me in the comments!'
  );
  const [refFileName, setRefFileName] = useState<string>('');

  const seconds = parseInt(duration.replace('s', ''), 10) || 15;
  const safePreview = sanitizeFlowSafeWording(`${exactDialogue} ${ending}`);
  const budget = evaluateDialogueBudget(safePreview.cleaned, seconds);

  const handleFileChange = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setRefFileName(file.name);

    if (file.type.startsWith('video/')) {
      const url = URL.createObjectURL(file);
      const vid = document.createElement('video');
      vid.preload = 'metadata';
      vid.onloadedmetadata = () => {
        const d = vid.duration;
        if (d <= 12) setDuration('10s');
        else if (d <= 16) setDuration('15s');
        else if (d <= 18.5) setDuration('17s');
        else setDuration('20s');
        URL.revokeObjectURL(url);
      };
      vid.onerror = () => URL.revokeObjectURL(url);
      vid.src = url;
    }
  };

  return (
    <div className="space-y-8">
      <form
        onSubmit={(e) => {
          e.preventDefault();
          onGenerateReference({
            duration,
            audience,
            characterDescription,
            location,
            exactDialogue,
            subtitleStyle,
            ending,
            referenceFileName: refFileName,
          });
        }}
        className="rounded-2xl border border-[#232B3A] bg-[#131822] p-5 sm:p-6"
      >
        <div className="mb-4">
          <h1 className="font-display text-2xl font-extrabold tracking-tight text-white sm:text-3xl">
            Reference Video Exact Pack
          </h1>
          <p className="mt-1 text-sm text-[#94A3B8]">
            Paste reference details or load a video file to match duration, format, and safe wording.
          </p>
        </div>

        {/* Mandatory rule notice */}
        <div className="mb-5 flex items-start gap-2.5 rounded-xl border border-[#2C374B] bg-[#0B0E14] px-4 py-3 text-xs leading-relaxed text-[#CBD5E1]">
          <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-[#60A5FA]" />
          <span>
            <strong className="text-white">Exact-reference rule:</strong> exact = exact quality, meaning, format, character type, and dialogue type. Original story &amp; artwork only — never copy any watermark, channel name, or brand logo.
          </span>
        </div>

        {/* Optional local file upload for duration detection */}
        <div className="mb-5 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-dashed border-[#334155] bg-[#0F141D] p-4">
          <div className="min-w-0">
            <p className="text-sm font-semibold text-white">
              Optional: Load Reference Clip Metadata
            </p>
            <p className="text-xs text-[#94A3B8]">
              {refFileName
                ? `Loaded: ${refFileName} — matched duration to ${duration}`
                : 'Reads video length locally in browser (never uploaded anywhere).'}
            </p>
          </div>
          <label className="inline-flex min-h-[42px] cursor-pointer items-center gap-2 rounded-lg border border-[#2C374B] bg-[#1A2230] px-4 py-2 text-xs font-semibold text-white hover:bg-[#242F42] whitespace-nowrap">
            <Upload className="h-4 w-4" />
            <span>Choose video</span>
            <input
              type="file"
              accept="video/*"
              onChange={handleFileChange}
              className="sr-only"
            />
          </label>
        </div>

        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
          <div>
            <label
              htmlFor="ref-duration"
              className="mb-1.5 block text-xs font-semibold text-[#CBD5E1]"
            >
              Reference Duration
            </label>
            <select
              id="ref-duration"
              value={duration}
              onChange={(e) => setDuration(e.target.value as ReferenceInput['duration'])}
              className="min-h-[46px] w-full rounded-xl border border-[#2C374B] bg-[#0B0E14] px-3.5 py-2.5 font-mono text-sm text-white focus:border-[#2563EB] focus:outline-none"
            >
              <option value="10s">10 seconds (single clip)</option>
              <option value="15s">15 seconds (single clip)</option>
              <option value="17s">17 seconds (single clip)</option>
              <option value="20s">20 seconds (single clip)</option>
            </select>
          </div>

          <div>
            <label
              htmlFor="ref-substyle"
              className="mb-1.5 block text-xs font-semibold text-[#CBD5E1]"
            >
              Subtitle Style
            </label>
            <select
              id="ref-substyle"
              value={subtitleStyle}
              onChange={(e) => setSubtitleStyle(e.target.value as SubtitleStyle)}
              className="min-h-[46px] w-full rounded-xl border border-[#2C374B] bg-[#0B0E14] px-3.5 py-2.5 text-sm text-white focus:border-[#2563EB] focus:outline-none"
            >
              <option value="green-highlight">White + Green word highlight</option>
              <option value="yellow-highlight">White + Yellow word highlight</option>
              <option value="center-one-word">One word at a time (centre)</option>
            </select>
          </div>

          <div>
            <label
              htmlFor="ref-audience"
              className="mb-1.5 block text-xs font-semibold text-[#CBD5E1]"
            >
              Country / Flag
            </label>
            <select
              id="ref-audience"
              value={audience}
              onChange={(e) => setAudience(e.target.value as ReferenceInput['audience'])}
              className="min-h-[46px] w-full rounded-xl border border-[#2C374B] bg-[#0B0E14] px-3.5 py-2.5 text-sm text-white focus:border-[#2563EB] focus:outline-none"
            >
              {AUDIENCE_OPTIONS.map((opt) => (
                <option key={opt.key} value={opt.key}>
                  {opt.label}
                </option>
              ))}
            </select>
          </div>

          <div className="md:col-span-2 lg:col-span-3">
            <label
              htmlFor="ref-character"
              className="mb-1.5 block text-xs font-semibold text-[#CBD5E1]"
            >
              Character Description
            </label>
            <input
              id="ref-character"
              type="text"
              required
              value={characterDescription}
              onChange={(e) => setCharacterDescription(e.target.value)}
              className="min-h-[46px] w-full rounded-xl border border-[#2C374B] bg-[#0B0E14] px-3.5 py-2.5 text-sm text-white focus:border-[#2563EB] focus:outline-none"
            />
          </div>

          <div className="md:col-span-2 lg:col-span-3">
            <label
              htmlFor="ref-location"
              className="mb-1.5 block text-xs font-semibold text-[#CBD5E1]"
            >
              Location
            </label>
            <input
              id="ref-location"
              type="text"
              required
              value={location}
              onChange={(e) => setLocation(e.target.value)}
              className="min-h-[46px] w-full rounded-xl border border-[#2C374B] bg-[#0B0E14] px-3.5 py-2.5 text-sm text-white focus:border-[#2563EB] focus:outline-none"
            />
          </div>

          <div className="md:col-span-2 lg:col-span-3">
            <label
              htmlFor="ref-dialogue"
              className="mb-1.5 block text-xs font-semibold text-[#CBD5E1]"
            >
              Exact Dialogue (auto-cleaned for Flow-safe words &amp; generic brands)
            </label>
            <textarea
              id="ref-dialogue"
              rows={3}
              required
              value={exactDialogue}
              onChange={(e) => setExactDialogue(e.target.value)}
              className="w-full rounded-xl border border-[#2C374B] bg-[#0B0E14] p-3.5 text-sm text-white focus:border-[#2563EB] focus:outline-none"
            />
          </div>

          <div className="md:col-span-2 lg:col-span-3">
            <label
              htmlFor="ref-ending"
              className="mb-1.5 block text-xs font-semibold text-[#CBD5E1]"
            >
              Ending Line (camera point + yes/no)
            </label>
            <input
              id="ref-ending"
              type="text"
              required
              value={ending}
              onChange={(e) => setEnding(e.target.value)}
              placeholder={COUNTRY_CONFIGS[audience].endingLine}
              className="min-h-[46px] w-full rounded-xl border border-[#2C374B] bg-[#0B0E14] px-3.5 py-2.5 text-sm text-white focus:border-[#2563EB] focus:outline-none"
            />
          </div>
        </div>

        {/* Live word count + safe word preview */}
        <div
          className={`mt-4 flex flex-wrap items-center justify-between gap-2 rounded-xl border px-3.5 py-2.5 text-xs ${
            budget.status === 'OK'
              ? 'border-[#16A34A]/35 bg-[#16A34A]/10 text-[#86EFAC]'
              : 'border-[#DC2626]/45 bg-[#DC2626]/12 text-[#FCA5A5]'
          }`}
        >
          <span className="flex items-center gap-2 font-mono font-semibold tabular-nums">
            {budget.status === 'OK' ? (
              <CheckCircle2 className="h-4 w-4 text-[#22C55E]" />
            ) : (
              <AlertCircle className="h-4 w-4 text-[#EF4444]" />
            )}
            {budget.status} · {budget.message}
          </span>
          <span className="text-[#CBD5E1]">
            {safePreview.changes.length > 0
              ? `${safePreview.changes.length} safe edit${safePreview.changes.length > 1 ? 's' : ''} ready`
              : 'Safe check clean'}
          </span>
        </div>

        <button
          type="submit"
          className="mt-5 inline-flex min-h-[52px] w-full items-center justify-center gap-2 rounded-xl bg-[#DC2626] px-6 py-3 text-base font-bold text-white transition-colors hover:bg-[#B91C1C] sm:w-auto"
        >
          <ShieldCheck className="h-5 w-5" />
          <span>MAKE EXACT PACK</span>
        </button>
      </form>

      {activeReferencePack && (
        <PackOutputView pack={activeReferencePack} onCopy={onCopy} />
      )}
    </div>
  );
}
