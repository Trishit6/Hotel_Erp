interface GrandviewCrestProps {
  className?: string;
}

/**
 * Refined architectural arch & diamond crest in deep forest (#1F3D30)
 * and muted brass (#B8925A).
 */
export function GrandviewCrest({ className = 'w-9 h-9' }: GrandviewCrestProps) {
  return (
    <svg
      viewBox="0 0 36 36"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
      className={`shrink-0 ${className}`}
    >
      <rect
        x="1"
        y="1"
        width="34"
        height="34"
        rx="17"
        fill="#1F3D30"
        stroke="#B8925A"
        strokeWidth="1.25"
      />
      <path
        d="M11 25V17C11 13.134 14.134 10 18 10C21.866 10 25 13.134 25 17V25"
        stroke="#F7F5F0"
        strokeWidth="1.35"
        strokeLinecap="round"
      />
      <path
        d="M14.5 25V17.5C14.5 15.567 16.067 14 18 14C19.933 14 21.5 15.567 21.5 17.5V25"
        stroke="#B8925A"
        strokeWidth="1.15"
        strokeLinecap="round"
      />
      <line x1="9.5" y1="25" x2="26.5" y2="25" stroke="#B8925A" strokeWidth="1.15" strokeLinecap="round" />
      <circle cx="18" cy="18.5" r="1.4" fill="#F7F5F0" />
    </svg>
  );
}
