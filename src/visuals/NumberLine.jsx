import styles from './visuals.module.css';

/**
 * NumberLine
 * config: { min: number, max: number, highlight: number[], jump: number }
 * animationState: "idle" | "playing" | "done"
 */
export default function NumberLine({ config = {}, animationState = 'idle' }) {
  const { min = 0, max = 10, highlight = [], jump = 3 } = config;

  const svgWidth = 480;
  const svgHeight = 110;
  const padX = 36;
  const lineY = 60;
  const range = max - min || 1;

  const getX = (val) => padX + ((val - min) / range) * (svgWidth - padX * 2);

  // Dot starts at min, ends at min + jump
  const startVal = min;
  const endVal = Math.min(min + jump, max);
  const dotEndX = getX(endVal);
  const dotStartX = getX(startVal);
  const isPlaying = animationState === 'playing';

  return (
    <svg
      viewBox={`0 0 ${svgWidth} ${svgHeight}`}
      width="100%"
      height="auto"
      role="img"
      aria-label={`Number line from ${min} to ${max}. Jump of ${jump} highlighted at ${highlight.join(', ')}`}
      className={styles.visualSvg}
    >
      {/* Main line */}
      <line x1={padX} y1={lineY} x2={svgWidth - padX} y2={lineY} stroke="#CBD5E1" strokeWidth="3" strokeLinecap="round" />

      {/* Tick marks and labels */}
      {Array.from({ length: max - min + 1 }, (_, i) => {
        const val = min + i;
        const x = getX(val);
        const isHighlighted = highlight.includes(val);
        return (
          <g key={val}>
            <line
              x1={x} y1={lineY - 7} x2={x} y2={lineY + 7}
              stroke={isHighlighted ? '#4A7CF7' : '#94A3B8'}
              strokeWidth={isHighlighted ? 2.5 : 1.5}
            />
            <text
              x={x} y={lineY + 22}
              textAnchor="middle"
              fontSize="11"
              fontWeight={isHighlighted ? '800' : '500'}
              fill={isHighlighted ? '#4A7CF7' : '#64748B'}
            >
              {val}
            </text>
          </g>
        );
      })}

      {/* Arc showing the jump */}
      {jump > 0 && (
        <path
          d={`M ${getX(startVal)} ${lineY} Q ${(getX(startVal) + dotEndX) / 2} ${lineY - 36} ${dotEndX} ${lineY}`}
          fill="none"
          stroke="#4A7CF7"
          strokeWidth="2"
          strokeDasharray="5,3"
          opacity="0.7"
        />
      )}

      {/* Arrow label on the arc */}
      {jump > 0 && (
        <text
          x={(getX(startVal) + dotEndX) / 2}
          y={lineY - 40}
          textAnchor="middle"
          fontSize="12"
          fontWeight="700"
          fill="#4A7CF7"
        >
          +{jump}
        </text>
      )}

      {/* Sliding dot */}
      <circle
        cx={dotEndX}
        cy={lineY}
        r="8"
        fill="#4A7CF7"
        stroke="white"
        strokeWidth="2"
        className={isPlaying ? styles.slidingDot : ''}
        style={isPlaying ? { '--startX': `${dotStartX - dotEndX}px` } : {}}
      />

      {/* End value label on dot */}
      <text
        x={dotEndX}
        y={lineY - 14}
        textAnchor="middle"
        fontSize="11"
        fontWeight="800"
        fill="#3B6AE0"
      >
        {endVal}
      </text>
    </svg>
  );
}
