export default function Apple({ size = 48 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 48 48" fill="none">
      <ellipse cx="24" cy="28" rx="14" ry="16" fill="#EF4444" />
      <ellipse cx="24" cy="28" rx="14" ry="16" fill="url(#appleGrad)" />
      <path d="M24 12C24 12 20 6 16 4" stroke="#4A7CF7" strokeWidth="2.5" strokeLinecap="round" />
      <ellipse cx="24" cy="12" rx="6" ry="4" fill="#22C55E" />
      <ellipse cx="22" cy="24" rx="2" ry="3" fill="rgba(255,255,255,0.2)" />
      <defs>
        <radialGradient id="appleGrad" cx="0.4" cy="0.3" r="0.6">
          <stop offset="0%" stopColor="#FF6B6B" />
          <stop offset="100%" stopColor="#DC2626" />
        </radialGradient>
      </defs>
    </svg>
  );
}
