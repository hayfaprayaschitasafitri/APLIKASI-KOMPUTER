import React from 'react';

/**
 * Quiet editorial section divider with a minimal 3-node communication arc.
 */
export const EditorialSectionDivider: React.FC<{ className?: string }> = ({
  className = '',
}) => {
  return (
    <div
      aria-hidden="true"
      className={`flex items-center gap-3 ${className}`}
    >
      <div className="h-px flex-1 bg-[#D6E7F5]" />
      <svg
        width="44"
        height="12"
        viewBox="0 0 44 12"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="shrink-0"
      >
        <path
          d="M4 6 Q22 1 40 6"
          stroke="#A7C7E7"
          strokeWidth="1"
        />
        <circle cx="4" cy="6" r="2" fill="#D6E7F5" />
        <circle cx="22" cy="3.5" r="2.2" fill="#142D4E" opacity="0.48" />
        <circle cx="40" cy="6" r="2" fill="#A7C7E7" />
      </svg>
      <div className="h-px flex-1 bg-[#D6E7F5]" />
    </div>
  );
};

/**
 * Thin geometric connection-line background pattern for the top application header.
 * Uses consistent soft blue (#A7C7E7 / #D6E7F5 / #EEF5FB) at low opacity so
 * header typography and controls remain crisp and unobstructed.
 */
export const HeaderConnectionPattern: React.FC<{ className?: string }> = ({
  className = '',
}) => {
  const uid = React.useId().replace(/:/g, '');
  const patternId = `seek-header-conn-${uid}`;
  const maskId = `seek-header-mask-${uid}`;
  const gradId = `seek-header-grad-${uid}`;

  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
      className={className}
    >
      <defs>
        <pattern
          id={patternId}
          width="240"
          height="60"
          patternUnits="userSpaceOnUse"
        >
          {/* Thin geometric communication connection lines */}
          <path
            d="M0 42 L56 18 L124 38 L184 14 L240 42"
            stroke="#A7C7E7"
            strokeWidth="0.85"
            strokeOpacity="0.4"
            fill="none"
          />
          <path
            d="M56 18 L92 50 L184 14"
            stroke="#D6E7F5"
            strokeWidth="0.8"
            strokeOpacity="0.65"
            fill="none"
          />
          <line
            x1="16"
            y1="14"
            x2="224"
            y2="14"
            stroke="#EEF5FB"
            strokeWidth="0.75"
            strokeDasharray="3 5"
            strokeOpacity="0.95"
          />

          {/* Subtle connection nodes */}
          <circle cx="56" cy="18" r="2" fill="#FFFFFF" stroke="#A7C7E7" strokeWidth="0.9" strokeOpacity="0.75" />
          <circle cx="92" cy="50" r="1.5" fill="#D6E7F5" fillOpacity="0.85" />
          <circle cx="124" cy="38" r="2" fill="#EEF5FB" stroke="#A7C7E7" strokeWidth="0.85" strokeOpacity="0.7" />
          <circle cx="184" cy="14" r="2.2" fill="#FFFFFF" stroke="#365C7D" strokeWidth="0.9" strokeOpacity="0.45" />
          <circle cx="184" cy="14" r="0.9" fill="#142D4E" fillOpacity="0.5" />
        </pattern>

        <linearGradient id={gradId} x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stopColor="white" stopOpacity="0.24" />
          <stop offset="50%" stopColor="white" stopOpacity="0.82" />
          <stop offset="100%" stopColor="white" stopOpacity="0.38" />
        </linearGradient>

        <mask id={maskId}>
          <rect width="100%" height="100%" fill={`url(#${gradId})`} />
        </mask>
      </defs>

      <rect
        width="100%"
        height="100%"
        fill={`url(#${patternId})`}
        mask={`url(#${maskId})`}
      />
    </svg>
  );
};
