import { Check, Plus } from 'lucide-react';
import { useEffect, useState } from 'react';

interface FollowButtonDemoProps {
  followLabel?: string;
  followingLabel?: string;
  compact?: boolean;
}

/**
 * Live demo of the official animated Follow button edit overlay:
 * Blue rounded "+ Follow" button alternating with checkmark "Following" every 1 second,
 * with a white hand cursor clicking.
 */
export function FollowButtonDemo({
  followLabel = '+ Follow',
  followingLabel = 'Following',
  compact = false,
}: FollowButtonDemoProps) {
  const [isFollowing, setIsFollowing] = useState(false);

  useEffect(() => {
    const timer = window.setInterval(() => {
      setIsFollowing((prev) => !prev);
    }, 1000);
    return () => window.clearInterval(timer);
  }, []);

  return (
    <div
      className="relative inline-flex select-none items-center shrink-0"
      aria-label="Live Follow button overlay preview alternating every 1 second"
      title="Edit-only Follow button preview (+ Follow / Following every 1s)"
    >
      <div
        className={`flex items-center gap-1 rounded-lg font-semibold text-white transition-colors duration-150 ${
          isFollowing ? 'bg-[#1D4ED8]' : 'bg-[#2563EB]'
        } ${compact ? 'px-2 py-1 text-[10px]' : 'px-3 py-1.5 text-xs'}`}
      >
        {isFollowing ? (
          <>
            <Check className={compact ? 'h-2.5 w-2.5' : 'h-3.5 w-3.5'} strokeWidth={3} />
            <span className="whitespace-nowrap">{followingLabel}</span>
          </>
        ) : (
          <>
            <Plus className={compact ? 'h-2.5 w-2.5' : 'h-3.5 w-3.5'} strokeWidth={3} />
            <span className="whitespace-nowrap">{followLabel.replace(/^\+\s*/, '')}</span>
          </>
        )}
      </div>

      {/* White hand cursor SVG clicking bottom-right corner */}
      <svg
        width={compact ? 14 : 20}
        height={compact ? 14 : 20}
        viewBox="0 0 24 24"
        fill="none"
        aria-hidden="true"
        className={`animate-cursor-tap pointer-events-none absolute drop-shadow-md ${
          compact ? '-right-1.5 -bottom-2' : '-right-2 -bottom-2.5'
        }`}
      >
        <path
          d="M9 11V5.5C9 4.67 9.67 4 10.5 4C11.33 4 12 4.67 12 5.5V10H13.5C14.33 10 15 10.67 15 11.5V11.8C15.4 11.4 16 11.3 16.5 11.6C17.1 11.9 17.5 12.6 17.5 13.3V13.6C18.1 13.4 18.8 13.6 19.2 14.1C19.6 14.6 19.8 15.2 19.7 15.8L19.1 18.8C18.7 20.6 17.1 22 15.2 22H12.2C10.5 22 8.9 21.1 8 19.6L5.4 15.3C4.9 14.5 5.2 13.5 6 13C6.8 12.6 7.8 12.8 8.3 13.6L9 14.8V11Z"
          fill="#FFFFFF"
          stroke="#0F172A"
          strokeWidth="1.4"
          strokeLinejoin="round"
        />
      </svg>
    </div>
  );
}
