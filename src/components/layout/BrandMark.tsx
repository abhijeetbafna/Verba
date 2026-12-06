export function BrandMark({ className = "h-8 w-8" }: { className?: string }) {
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
        rx="10"
        fill="#ffd23f"
        stroke="currentColor"
        strokeWidth="2.5"
      />
      <path
        d="M10 11L18 25L26 11"
        stroke="#d62839"
        strokeWidth="3.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <circle cx="18" cy="10" r="2.5" fill="currentColor" />
    </svg>
  );
}
