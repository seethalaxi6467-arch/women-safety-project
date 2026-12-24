interface BrandMarkProps {
  className?: string;
}

export function BrandMark({ className = "h-7 w-7" }: BrandMarkProps) {
  return (
    <svg
      viewBox="0 0 36 36"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      <rect
        x="2"
        y="2"
        width="32"
        height="32"
        rx="8"
        stroke="url(#mmGold)"
        strokeWidth="1.2"
        strokeOpacity="0.65"
      />
      <path
        d="M9.5 24.5V12.5L18 20L26.5 12.5V24.5"
        stroke="url(#mmGold)"
        strokeWidth="1.9"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <circle cx="18" cy="11.2" r="1.8" fill="#E7CCA0" />
      <defs>
        <linearGradient id="mmGold" x1="2" y1="2" x2="34" y2="34" gradientUnits="userSpaceOnUse">
          <stop stopColor="#F2DFC0" />
          <stop offset="0.5" stopColor="#D4AF6A" />
          <stop offset="1" stopColor="#9C7A3C" />
        </linearGradient>
      </defs>
    </svg>
  );
}
