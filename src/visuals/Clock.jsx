import styles from './visuals.module.css';

/**
 * Clock
 * config: { hours: number, minutes: number }
 * animationState: "idle" | "playing" | "done"
 */
export default function Clock({ config = {}, animationState = 'idle' }) {
  const { hours = 3, minutes = 0 } = config;
  const isPlaying = animationState === 'playing';

  const cx = 100;
  const cy = 100;
  const r = 80;

  const minuteAngle = (minutes / 60) * 360;
  const hourAngle = ((hours % 12) / 12) * 360 + (minutes / 60) * 30;

  const toRad = (deg) => ((deg - 90) * Math.PI) / 180;

  const hourMarks = Array.from({ length: 12 }, (_, i) => {
    const h = i + 1;
    const angle = (h / 12) * 360;
    const rad = toRad(angle);
    return {
      h,
      x1: cx + (r - 2) * Math.cos(rad),
      y1: cy + (r - 2) * Math.sin(rad),
      x2: cx + (r - 12) * Math.cos(rad),
      y2: cy + (r - 12) * Math.sin(rad),
      tx: cx + (r - 24) * Math.cos(rad),
      ty: cy + (r - 24) * Math.sin(rad) + 4,
    };
  });

  const hRad = toRad(hourAngle);
  const mRad = toRad(minuteAngle);

  const timeLabel = `${String(hours).padStart(2, '0')}:${String(minutes).padStart(2, '0')}`;

  return (
    <svg
      viewBox="0 0 200 220"
      width="100%"
      height="auto"
      role="img"
      aria-label={`Analog clock showing ${timeLabel}`}
      className={styles.visualSvg}
    >
      {/* Clock face */}
      <g
        className={isPlaying ? styles.simpleFade : ''}
        style={isPlaying ? { '--i': 0 } : { opacity: 1 }}
      >
        <circle cx={cx} cy={cy} r={r} fill="white" stroke="#4A7CF7" strokeWidth="4" />
        <circle cx={cx} cy={cy} r={r - 4} fill="none" stroke="#E8F0FE" strokeWidth="3" />

        {/* Hour marks */}
        {hourMarks.map(({ h, x1, y1, x2, y2, tx, ty }) => (
          <g key={h}>
            <line x1={x1} y1={y1} x2={x2} y2={y2} stroke="#94A3B8" strokeWidth="2" />
            <text x={tx} y={ty} textAnchor="middle" fontSize="10" fontWeight="700" fill="#64748B">{h}</text>
          </g>
        ))}

        {/* Hour hand */}
        <line
          x1={cx} y1={cy}
          x2={cx + 44 * Math.cos(hRad)}
          y2={cy + 44 * Math.sin(hRad)}
          stroke="#1E293B" strokeWidth="6" strokeLinecap="round"
        />

        {/* Minute hand */}
        <line
          x1={cx} y1={cy}
          x2={cx + 64 * Math.cos(mRad)}
          y2={cy + 64 * Math.sin(mRad)}
          stroke="#EF4444" strokeWidth="4" strokeLinecap="round"
        />

        {/* Center */}
        <circle cx={cx} cy={cy} r={6} fill="#1E293B" />
        <circle cx={cx} cy={cy} r={2} fill="white" />
      </g>

      {/* Digital label */}
      <text x={cx} y={200} textAnchor="middle" fontSize="16" fontWeight="800" fill="#4A7CF7" fontFamily="monospace">
        {timeLabel}
      </text>
    </svg>
  );
}
