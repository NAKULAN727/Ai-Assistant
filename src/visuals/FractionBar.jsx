import styles from './visuals.module.css';

/**
 * FractionBar
 * config: { numerator: number, denominator: number }
 * animationState: "idle" | "playing" | "done"
 */
export default function FractionBar({ config = {}, animationState = 'idle' }) {
  const { numerator = 1, denominator = 4 } = config;
  const isPlaying = animationState === 'playing';

  const svgWidth = 400;
  const svgHeight = 120;
  const barX = 40;
  const barY = 30;
  const barWidth = svgWidth - 80;
  const barHeight = 50;
  const sliceWidth = barWidth / denominator;

  return (
    <svg
      viewBox={`0 0 ${svgWidth} ${svgHeight}`}
      width="100%"
      height="auto"
      role="img"
      aria-label={`Fraction bar: ${numerator} out of ${denominator} parts shaded`}
      className={styles.visualSvg}
    >
      {/* Background bar */}
      <rect x={barX} y={barY} width={barWidth} height={barHeight} rx="6" fill="#E2E8F0" />

      {/* Individual slices */}
      {Array.from({ length: denominator }, (_, i) => {
        const isFilled = i < numerator;
        const sliceX = barX + i * sliceWidth;

        return (
          <rect
            key={i}
            x={sliceX + 1}
            y={barY + 1}
            width={sliceWidth - 2}
            height={barHeight - 2}
            rx={i === 0 ? 5 : i === denominator - 1 ? 5 : 0}
            fill={isFilled ? '#4A7CF7' : 'transparent'}
            className={isPlaying && isFilled ? styles.fractionSliceAnim : ''}
            style={isPlaying && isFilled ? { '--i': i } : {}}
          />
        );
      })}

      {/* Dividing lines */}
      {Array.from({ length: denominator - 1 }, (_, i) => (
        <line
          key={i}
          x1={barX + (i + 1) * sliceWidth}
          y1={barY}
          x2={barX + (i + 1) * sliceWidth}
          y2={barY + barHeight}
          stroke="white"
          strokeWidth="2"
        />
      ))}

      {/* Border */}
      <rect x={barX} y={barY} width={barWidth} height={barHeight} rx="6" fill="none" stroke="#CBD5E1" strokeWidth="2" />

      {/* Fraction label */}
      <text x={svgWidth / 2} y={barY + barHeight + 24} textAnchor="middle" fontSize="15" fontWeight="800" fill="#4A7CF7">
        {numerator}/{denominator}
      </text>

      {/* Labels above each segment */}
      {Array.from({ length: denominator }, (_, i) => (
        <text
          key={i}
          x={barX + i * sliceWidth + sliceWidth / 2}
          y={barY - 8}
          textAnchor="middle"
          fontSize="10"
          fontWeight="600"
          fill={i < numerator ? '#4A7CF7' : '#94A3B8'}
        >
          {i + 1}
        </text>
      ))}
    </svg>
  );
}
