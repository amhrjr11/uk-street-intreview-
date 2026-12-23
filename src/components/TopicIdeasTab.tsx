import { ArrowRight, RefreshCw } from 'lucide-react';
import type { TopicIdea } from '../types';

interface TopicIdeasTabProps {
  ideas: TopicIdea[];
  onRefreshIdeas: () => void;
  onUseTopic: (idea: TopicIdea) => void;
}

export function TopicIdeasTab({
  ideas,
  onRefreshIdeas,
  onUseTopic,
}: TopicIdeasTabProps) {
  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 rounded-2xl border border-[#232B3A] bg-[#131822] p-5 sm:flex-row sm:items-center sm:justify-between sm:p-6">
        <div>
          <h1 className="font-display text-2xl font-extrabold tracking-tight text-white sm:text-3xl">
            UK 60+ Viral Topic Ideas
          </h1>
          <p className="mt-1 text-sm text-[#94A3B8]">
            Rotates fresh topics and seasonal angles every click so you never repeat the last video.
          </p>
        </div>
        <button
          type="button"
          onClick={onRefreshIdeas}
          className="inline-flex min-h-[48px] shrink-0 items-center justify-center gap-2 rounded-xl bg-[#DC2626] px-5 py-2.5 text-sm font-bold text-white transition-colors hover:bg-[#B91C1C] whitespace-nowrap"
        >
          <RefreshCw className="h-4 w-4" />
          <span>GIVE 10 VIRAL TOPICS</span>
        </button>
      </div>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        {ideas.map((idea, index) => (
          <article
            key={idea.id}
            className="flex h-full flex-col justify-between rounded-2xl border border-[#232B3A] bg-[#131822] p-5 transition-colors hover:border-[#334155]"
          >
            <div>
              <div className="mb-2 flex flex-wrap items-center gap-2 text-xs text-[#94A3B8]">
                <span className="font-mono tabular-nums text-[#CBD5E1]">
                  {String(index + 1).padStart(2, '0')}
                </span>
                <span aria-hidden="true">·</span>
                <span>{idea.category}</span>
                <span aria-hidden="true">·</span>
                <span className="capitalize">{idea.emotion}</span>
                {idea.seasonalTag && (
                  <>
                    <span aria-hidden="true">·</span>
                    <span className="text-[#FDE68A]">{idea.seasonalTag}</span>
                  </>
                )}
              </div>

              <h2 className="font-display text-2xl font-extrabold tracking-tight text-white">
                {idea.hookTitle}
              </h2>

              <p className="mt-2 text-sm text-[#CBD5E1]">
                {idea.age}yo {idea.gender}, {idea.job} · {idea.city}
              </p>

              <p className="mt-3 text-sm leading-relaxed text-[#94A3B8]">
                <span className="font-semibold text-[#E2E8F0]">Why 60+ will comment: </span>
                {idea.whyComment}
              </p>

              <p className="mt-2 text-sm text-[#E2E8F0]">
                <span className="font-semibold text-[#94A3B8]">Yes/No question: </span>
                {idea.yesNoQuestion}
              </p>
            </div>

            <div className="mt-5 pt-3 border-t border-[#1E2634]">
              <button
                type="button"
                onClick={() => onUseTopic(idea)}
                className="inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-xl border border-[#2C374B] bg-[#1A2230] px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-[#2563EB] hover:border-[#2563EB]"
              >
                <span>USE THIS TOPIC</span>
                <ArrowRight className="h-4 w-4" />
              </button>
            </div>
          </article>
        ))}
      </div>
    </div>
  );
}
