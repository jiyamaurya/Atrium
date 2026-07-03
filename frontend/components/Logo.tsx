import React from 'react';

/**
 * Atrium — refined monoline architectural mark.
 * Two converging arches form a stylized "A", suggesting an open atrium.
 * A small accent dot marks the focal point.
 */
export function Logo({ size = 32, withText = true }: { size?: number; withText?: boolean }) {
  const stroke = 1.6;
  return (
    <div className="flex items-center gap-2.5 select-none">
      <div
        className="relative flex items-center justify-center"
        style={{ width: size, height: size }}
      >
        <svg viewBox="0 0 40 40" width={size} height={size} fill="none">
          {/* Outer arch (left) */}
          <path
            d="M6 34 V18 Q6 6 20 6 Q34 6 34 18 V34"
            stroke="currentColor"
            strokeWidth={stroke}
            strokeLinecap="round"
            fill="none"
            style={{ color: 'var(--accent)' }}
          />
          {/* Inner accent line */}
          <line
            x1="14" y1="34" x2="26" y2="34"
            stroke="currentColor"
            strokeWidth={stroke}
            strokeLinecap="round"
            style={{ color: 'var(--accent)' }}
          />
          {/* Single accent dot — the focal point of the atrium */}
          <circle cx="20" cy="20" r="1.8" fill="var(--accent)" />
        </svg>
      </div>
      {withText && (
        <div className="flex flex-col leading-tight">
          <span
            className="font-display font-bold tracking-[0.18em] text-[15px] uppercase"
            style={{ color: 'var(--text-primary)' }}
          >
            Atrium
          </span>
          <span
            className="text-[9px] font-medium tracking-[0.32em] uppercase"
            style={{ color: 'var(--text-muted)' }}
          >
            Campus Suite
          </span>
        </div>
      )}
    </div>
  );
}