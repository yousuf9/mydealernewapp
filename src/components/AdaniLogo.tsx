interface AdaniLogoProps {
  size?: 'sm' | 'md' | 'lg';
  showCement?: boolean;
  className?: string;
}

export function AdaniLogo({ size = 'md', showCement = true, className = '' }: AdaniLogoProps) {
  const dimensions =
    size === 'sm'
      ? { width: 96, height: showCement ? 44 : 26 }
      : size === 'lg'
        ? { width: 152, height: showCement ? 72 : 42 }
        : { width: 118, height: showCement ? 54 : 32 };

  return (
    <svg
      width={dimensions.width}
      height={dimensions.height}
      viewBox={showCement ? '0 0 220 102' : '0 0 220 60'}
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-label={showCement ? 'Adani Cement' : 'Adani'}
      role="img"
      className={className}
    >
      <defs>
        <linearGradient id="adani-brand-spectrum" x1="8" y1="30" x2="212" y2="30" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#0076A8" />
          <stop offset="34%" stopColor="#2855A5" />
          <stop offset="68%" stopColor="#722E8C" />
          <stop offset="100%" stopColor="#C72B59" />
        </linearGradient>
      </defs>
      <text
        x="110"
        y="47"
        textAnchor="middle"
        fill="url(#adani-brand-spectrum)"
        fontFamily="'Plus Jakarta Sans', -apple-system, BlinkMacSystemFont, sans-serif"
        fontWeight="700"
        fontSize="54"
        letterSpacing="-1.6"
      >
        adani
      </text>
      {showCement && (
        <>
          <line
            x1="46"
            y1="62"
            x2="174"
            y2="62"
            className="stroke-slate-400/70 dark:stroke-slate-500/70"
            strokeWidth="1.5"
            strokeLinecap="round"
          />
          <text
            x="110"
            y="89"
            textAnchor="middle"
            className="fill-slate-600 dark:fill-slate-300"
            fontFamily="'DM Sans', -apple-system, BlinkMacSystemFont, sans-serif"
            fontWeight="500"
            fontSize="24"
            letterSpacing="0.8"
          >
            Cement
          </text>
        </>
      )}
    </svg>
  );
}
