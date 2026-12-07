import { useId } from 'react';

interface BrandLogoProps {
  size?: 'sm' | 'lg';
  showWordmark?: boolean;
}

export function BrandLogo({ size = 'sm', showWordmark = true }: BrandLogoProps) {
  const uid = useId().replace(/:/g, '');
  const navyId = `navyGrad-${uid}`;
  const roseId = `roseGoldGrad-${uid}`;
  const shadowId = `softShadow-${uid}`;

  const iconSize = size === 'lg' ? 'h-14 w-auto' : 'h-9 w-auto';

  return (
    <div
      className={`inline-flex items-center ${
        size === 'lg' ? 'gap-3.5' : 'gap-2.5'
      }`}
    >
      <svg
        xmlns="http://www.w3.org/2000/svg"
        viewBox="0 0 320 220"
        className={`${iconSize} shrink-0`}
        aria-hidden="true"
      >
        <defs>
          <linearGradient id={navyId} x1="0%" y1="100%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#0F2043" />
            <stop offset="50%" stopColor="#1D3B72" />
            <stop offset="100%" stopColor="#3662A8" />
          </linearGradient>

          <linearGradient id={roseId} x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#E2B49A" />
            <stop offset="50%" stopColor="#C98E72" />
            <stop offset="100%" stopColor="#9A614A" />
          </linearGradient>

          <filter id={shadowId} x="-15%" y="-15%" width="130%" height="140%">
            <feDropShadow
              dx="0"
              dy="8"
              stdDeviation="6"
              floodColor="#0F2043"
              floodOpacity="0.14"
            />
          </filter>
        </defs>

        <g filter={`url(#${shadowId})`} transform="translate(28, 18)">
          <path
            d="M 32 55 C 32 135, 78 135, 98 85 L 112 52 C 118 38, 134 38, 138 52 L 155 112 C 162 135, 184 132, 198 112 L 234 58"
            fill="none"
            stroke={`url(#${roseId})`}
            strokeWidth="20"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <path
            d="M 24 45 L 24 98 C 24 148, 86 148, 108 98 L 124 62"
            fill="none"
            stroke={`url(#${navyId})`}
            strokeWidth="22"
            strokeLinecap="round"
          />
          <path
            d="M 122 65 L 146 122 C 156 144, 180 144, 194 122 L 238 54"
            fill="none"
            stroke={`url(#${navyId})`}
            strokeWidth="22"
            strokeLinecap="round"
          />
          <polygon points="212,42 264,22 254,76 238,56" fill={`url(#${navyId})`} />
          <polygon
            points="212,42 264,22 238,56"
            fill={`url(#${roseId})`}
            opacity="0.45"
          />
        </g>
      </svg>

      {showWordmark && (
        <div className="text-left leading-none">
          <span
            className={`block font-extrabold tracking-[0.08em] text-[#142952] dark:text-slate-100 ${
              size === 'lg' ? 'text-2xl' : 'text-base'
            }`}
          >
            UPWISE
          </span>
          <span
            className={`mt-1 block font-semibold tracking-[0.22em] text-[#2B4675] dark:text-slate-400 ${
              size === 'lg' ? 'text-[10px]' : 'text-[8px]'
            }`}
          >
            ROADMAP TRACKER
          </span>
        </div>
      )}
    </div>
  );
}
