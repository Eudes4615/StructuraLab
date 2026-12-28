interface StructuraLabLogoProps {
  className?: string;
}

/**
 * StructuraLab mark: a simply supported beam under a central load.
 * The triangular supports and downward load arrow make the civil-engineering
 * and structural-mechanics purpose immediately readable for students.
 */
export function StructuraLabLogo({ className = 'h-6 w-6' }: StructuraLabLogoProps) {
  return (
    <svg
      viewBox="0 0 32 32"
      fill="none"
      className={className}
      role="img"
      aria-label="Logo StructuraLab : poutre sur deux appuis avec une charge verticale"
      focusable="false"
    >
      <rect x="1" y="1" width="30" height="30" rx="7" fill="currentColor" opacity="0.16" />
      <path d="M7 12h18" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" />
      <path d="M9 12l-2.2 5.2h4.4L9 12Z" fill="currentColor" />
      <path d="M23 12l-2.2 5.2h4.4L23 12Z" fill="currentColor" />
      <path d="M5.8 19.4h6.4M19.8 19.4h6.4" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
      <path d="M16 5v4.2M13.8 7.2 16 9.4l2.2-2.2" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M10.5 22.5c1.8 1.8 3.7 2.7 5.5 2.7s3.7-.9 5.5-2.7" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" opacity="0.85" />
    </svg>
  );
}
