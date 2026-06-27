// Milo the robot mascot — compact version for the logo/header slot
export default function Logo({ size = 64 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 80 80" fill="none" aria-label="Milo Math Tutor Logo">
      {/* Background card */}
      <rect width="80" height="80" rx="22" fill="url(#logoGrad)" />

      {/* Gradient definitions */}
      <defs>
        <linearGradient id="logoGrad" x1="0" y1="0" x2="80" y2="80" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#4A7CF7" />
          <stop offset="100%" stopColor="#7C3AED" />
        </linearGradient>
      </defs>

      {/* Antenna */}
      <line x1="40" y1="16" x2="40" y2="6" stroke="white" strokeWidth="3" strokeLinecap="round" />
      <circle cx="40" cy="5" r="4" fill="#FCD34D" />

      {/* Head */}
      <rect x="18" y="16" width="44" height="36" rx="12" fill="white" fillOpacity="0.18" stroke="white" strokeWidth="2.5" />

      {/* Face screen */}
      <rect x="23" y="22" width="34" height="24" rx="7" fill="#0F172A" />

      {/* Eyes */}
      <circle cx="33" cy="34" r="5" fill="#4A7CF7" />
      <circle cx="47" cy="34" r="5" fill="#4A7CF7" />
      <circle cx="35" cy="32" r="2" fill="white" fillOpacity="0.6" />
      <circle cx="49" cy="32" r="2" fill="white" fillOpacity="0.6" />

      {/* Smile */}
      <path d="M 33 42 Q 40 47 47 42" stroke="#22C55E" strokeWidth="2.5" fill="none" strokeLinecap="round" />

      {/* Body */}
      <rect x="26" y="54" width="28" height="16" rx="8" fill="white" fillOpacity="0.25" stroke="white" strokeWidth="2" />

      {/* Chest button */}
      <circle cx="40" cy="62" r="4" fill="#FCD34D" />
    </svg>
  );
}
