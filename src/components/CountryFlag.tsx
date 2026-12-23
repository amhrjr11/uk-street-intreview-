import type { CountryFlagCode } from '../types';

interface CountryFlagProps {
  code: CountryFlagCode;
  size?: number;
  className?: string;
  label?: string;
}

/** Crisp inline SVG circular flag — zero external image dependencies */
export function CountryFlag({ code, size = 28, className = '', label }: CountryFlagProps) {
  const title =
    label ||
    (code === 'uk'
      ? 'United Kingdom flag'
      : code === 'us'
      ? 'United States flag'
      : code === 'au'
      ? 'Australia flag'
      : code === 'fr'
      ? 'France flag'
      : code === 'it'
      ? 'Italy flag'
      : 'Poland flag');

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 36 36"
      role="img"
      aria-label={title}
      className={`shrink-0 rounded-full ring-1 ring-white/20 ${className}`}
    >
      <defs>
        <clipPath id={`flag-clip-${code}-${size}`}>
          <circle cx="18" cy="18" r="18" />
        </clipPath>
      </defs>
      <g clipPath={`url(#flag-clip-${code}-${size})`}>
        {code === 'uk' && (
          <>
            <rect width="36" height="36" fill="#012169" />
            <path d="M0 0 L36 36 M36 0 L0 36" stroke="#FFFFFF" strokeWidth="7" />
            <path d="M0 0 L36 36 M36 0 L0 36" stroke="#C8102E" strokeWidth="3.2" />
            <path d="M18 0 V36 M0 18 H36" stroke="#FFFFFF" strokeWidth="10" />
            <path d="M18 0 V36 M0 18 H36" stroke="#C8102E" strokeWidth="5.6" />
          </>
        )}
        {code === 'us' && (
          <>
            <rect width="36" height="36" fill="#FFFFFF" />
            <rect y="0" width="36" height="3" fill="#B22234" />
            <rect y="6" width="36" height="3" fill="#B22234" />
            <rect y="12" width="36" height="3" fill="#B22234" />
            <rect y="18" width="36" height="3" fill="#B22234" />
            <rect y="24" width="36" height="3" fill="#B22234" />
            <rect y="30" width="36" height="3" fill="#B22234" />
            <rect width="18" height="19" fill="#3C3B6E" />
            <circle cx="5" cy="5" r="1.2" fill="#FFFFFF" />
            <circle cx="10" cy="5" r="1.2" fill="#FFFFFF" />
            <circle cx="15" cy="5" r="1.2" fill="#FFFFFF" />
            <circle cx="7.5" cy="9.5" r="1.2" fill="#FFFFFF" />
            <circle cx="12.5" cy="9.5" r="1.2" fill="#FFFFFF" />
            <circle cx="5" cy="14" r="1.2" fill="#FFFFFF" />
            <circle cx="10" cy="14" r="1.2" fill="#FFFFFF" />
            <circle cx="15" cy="14" r="1.2" fill="#FFFFFF" />
          </>
        )}
        {code === 'au' && (
          <>
            <rect width="36" height="36" fill="#012169" />
            <rect width="18" height="18" fill="#012169" />
            <path d="M0 0 L18 18 M18 0 L0 18" stroke="#FFFFFF" strokeWidth="3.2" />
            <path d="M0 0 L18 18 M18 0 L0 18" stroke="#C8102E" strokeWidth="1.4" />
            <path d="M9 0 V18 M0 9 H18" stroke="#FFFFFF" strokeWidth="4.6" />
            <path d="M9 0 V18 M0 9 H18" stroke="#C8102E" strokeWidth="2.5" />
            <circle cx="9" cy="27" r="2.6" fill="#FFFFFF" />
            <circle cx="27" cy="12" r="1.6" fill="#FFFFFF" />
            <circle cx="24" cy="20" r="1.6" fill="#FFFFFF" />
            <circle cx="30" cy="18" r="1.6" fill="#FFFFFF" />
            <circle cx="27" cy="27" r="1.8" fill="#FFFFFF" />
          </>
        )}
        {code === 'fr' && (
          <>
            <rect x="0" width="12" height="36" fill="#002395" />
            <rect x="12" width="12" height="36" fill="#FFFFFF" />
            <rect x="24" width="12" height="36" fill="#ED2939" />
          </>
        )}
        {code === 'it' && (
          <>
            <rect x="0" width="12" height="36" fill="#009246" />
            <rect x="12" width="12" height="36" fill="#FFFFFF" />
            <rect x="24" width="12" height="36" fill="#CE2B37" />
          </>
        )}
        {code === 'pl' && (
          <>
            <rect width="36" height="18" fill="#FFFFFF" />
            <rect y="18" width="36" height="18" fill="#DC143C" />
          </>
        )}
      </g>
    </svg>
  );
}
