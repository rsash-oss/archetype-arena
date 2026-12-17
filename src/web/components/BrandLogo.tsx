interface BrandLogoProps {
  size?: number;
  showWordmark?: boolean;
  subtitle?: string;
}

/**
 * ApexStat — Original geometric sports-analytics emblem.
 * Hexagonal arena crest with split dual-era comparison chevrons.
 */
export function BrandLogo({ size = 34, showWordmark = true, subtitle }: BrandLogoProps) {
  return (
    <span className="brand-lockup">
      <svg
        width={size}
        height={size}
        viewBox="0 0 40 40"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="brand-logo-svg"
        aria-hidden="true"
      >
        <rect width="40" height="40" rx="10" fill="var(--brand-mark-bg)" />
        {/* Outer hexagonal analytics ring */}
        <path
          d="M20 5.5L32.5 12.75V27.25L20 34.5L7.5 27.25V12.75L20 5.5Z"
          stroke="var(--brand-mark-ring)"
          strokeWidth="1.5"
        />
        {/* Left era vector (Warm Coral) */}
        <path
          d="M12.5 26.5L18.4 13.5L21.1 19.6L16.8 26.5H12.5Z"
          fill="var(--accent-a)"
        />
        {/* Right era apex vector (Ocean Teal) */}
        <path
          d="M20.2 11.5L27.8 26.5H23.2L19.9 19.8L18.4 16.5L20.2 11.5Z"
          fill="var(--accent-b)"
        />
        {/* Apex focal node */}
        <circle cx="20" cy="11.2" r="2.2" fill="#FFFFFF" />
      </svg>

      {showWordmark && (
        <span className="brand-text-stack">
          <span className="brand-wordmark">
            Apex<span className="brand-wordmark-accent">Stat</span>
          </span>
          {subtitle && <span className="brand-wordmark-sub">{subtitle}</span>}
        </span>
      )}
    </span>
  );
}
