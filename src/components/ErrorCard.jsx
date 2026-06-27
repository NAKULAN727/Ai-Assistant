import styles from './ErrorCard.module.css';

/** Friendly SVG robot face with a sad/apologetic expression */
function MiloSadFace() {
  return (
    <svg
      width="80"
      height="80"
      viewBox="0 0 80 80"
      role="img"
      aria-label="Milo looking sorry"
      fill="none"
    >
      {/* Card background */}
      <rect width="80" height="80" rx="22" fill="url(#sadGrad)" />
      <defs>
        <linearGradient id="sadGrad" x1="0" y1="0" x2="80" y2="80" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#F59E0B" />
          <stop offset="100%" stopColor="#EF4444" />
        </linearGradient>
      </defs>

      {/* Antenna (drooping) */}
      <line x1="40" y1="16" x2="40" y2="6" stroke="white" strokeWidth="3" strokeLinecap="round" />
      <circle cx="40" cy="5" r="4" fill="#FCD34D" />

      {/* Head */}
      <rect x="18" y="16" width="44" height="36" rx="12" fill="white" fillOpacity="0.18" stroke="white" strokeWidth="2.5" />
      {/* Face screen */}
      <rect x="23" y="22" width="34" height="24" rx="7" fill="#0F172A" />

      {/* Sad eyes — downward-tilted */}
      <circle cx="33" cy="33" r="5" fill="#F59E0B" />
      <circle cx="47" cy="33" r="5" fill="#F59E0B" />
      {/* Worried eyebrows */}
      <line x1="30" y1="27" x2="36" y2="30" stroke="white" strokeWidth="2" strokeLinecap="round" />
      <line x1="50" y1="27" x2="44" y2="30" stroke="white" strokeWidth="2" strokeLinecap="round" />

      {/* Sad mouth */}
      <path d="M 33 42 Q 40 38 47 42" stroke="#EF4444" strokeWidth="2.5" fill="none" strokeLinecap="round" />

      {/* Body */}
      <rect x="26" y="54" width="28" height="16" rx="8" fill="white" fillOpacity="0.25" stroke="white" strokeWidth="2" />
      <circle cx="40" cy="62" r="4" fill="#FCD34D" />
    </svg>
  );
}

/**
 * ErrorCard
 * Props: { onRetry: () => void, onHome: () => void }
 */
export default function ErrorCard({ onRetry, onHome }) {
  return (
    <div className={styles.card} role="alert">
      <div className={styles.avatar}>
        <MiloSadFace />
      </div>

      <h2 className={styles.heading}>Oops! I couldn't prepare your lesson.</h2>
      <p className={styles.body}>Let's give it another try.</p>

      <div className={styles.actions}>
        <button className={styles.retryBtn} onClick={onRetry}>
          Try Again
        </button>
        <button className={styles.homeBtn} onClick={onHome}>
          Go Home
        </button>
      </div>
    </div>
  );
}
