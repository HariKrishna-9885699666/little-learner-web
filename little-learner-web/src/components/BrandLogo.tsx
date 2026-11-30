export function BrandLogo({ showWordmark = true }: { showWordmark?: boolean }) {
  return (
    <span className="brand-logo">
      <svg
        width="40"
        height="40"
        viewBox="0 0 48 48"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
        className="brand-logo__mark"
      >
        <defs>
          <linearGradient id="ll-card" x1="4" y1="4" x2="44" y2="44" gradientUnits="userSpaceOnUse">
            <stop stopColor="#FF8A65" />
            <stop offset="0.55" stopColor="#F0625D" />
            <stop offset="1" stopColor="#5B6BF5" />
          </linearGradient>
          <linearGradient id="ll-sun" x1="24" y1="10" x2="24" y2="26" gradientUnits="userSpaceOnUse">
            <stop stopColor="#FFE082" />
            <stop offset="1" stopColor="#FFB74D" />
          </linearGradient>
        </defs>

        {/* Rounded squircle badge */}
        <rect x="2" y="2" width="44" height="44" rx="14" fill="url(#ll-card)" />

        {/* Rising sun / lightbulb glow behind the open book */}
        <circle cx="24" cy="21" r="8.5" fill="url(#ll-sun)" />
        <path
          d="M24 8.5V10.8M15.2 12.2L16.8 13.8M32.8 12.2L31.2 13.8"
          stroke="#FFF3C4"
          strokeWidth="2.2"
          strokeLinecap="round"
        />

        {/* Friendly open book pages */}
        <path
          d="M10.5 23.5C10.5 22.1 11.6 21 13 21H19.8C22 21 23.6 22.4 24 24.4C24.4 22.4 26 21 28.2 21H35C36.4 21 37.5 22.1 37.5 23.5V34C37.5 35.2 36.5 36.2 35.3 36.2H27.8C26 36.2 24.6 37 24 38.2C23.4 37 22 36.2 20.2 36.2H12.7C11.5 36.2 10.5 35.2 10.5 34V23.5Z"
          fill="#FFFFFF"
        />
        {/* Book center crease */}
        <path d="M24 24.2V37.6" stroke="#D8DFEE" strokeWidth="1.8" strokeLinecap="round" />

        {/* Subtle page lines */}
        <path
          d="M14.5 26H19.5M14.5 29.8H19M28.5 26H33.5M28.5 29.8H33"
          stroke="#5B6BF5"
          strokeOpacity="0.45"
          strokeWidth="1.8"
          strokeLinecap="round"
        />
      </svg>

      {showWordmark ? (
        <span className="brand-logo__text">
          <span className="brand-logo__name">Little Learner</span>
          <span className="brand-logo__tag">Write · Solve · Draw</span>
        </span>
      ) : null}
    </span>
  );
}
