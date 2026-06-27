import styles from './visuals.module.css';

/**
 * Shapes
 * config: { shape: "circle" | "square" | "triangle", count: number }
 * animationState: "idle" | "playing" | "done"
 */

function renderShape(shape, cx, cy, size) {
  const half = size / 2;
  switch (shape) {
    case 'square':
      return <rect x={cx - half} y={cy - half} width={size} height={size} rx="4" fill="#E8F0FE" stroke="#4A7CF7" strokeWidth="2.5" />;
    case 'triangle':
      return (
        <polygon
          points={`${cx},${cy - half} ${cx + half},${cy + half} ${cx - half},${cy + half}`}
          fill="#FEF3C7"
          stroke="#F59E0B"
          strokeWidth="2.5"
        />
      );
    case 'circle':
    default:
      return <circle cx={cx} cy={cy} r={half} fill="#F0FDF4" stroke="#22C55E" strokeWidth="2.5" />;
  }
}

export default function Shapes({ config = {}, animationState = 'idle' }) {
  const { shape = 'circle', count = 4 } = config;
  const isPlaying = animationState === 'playing';

  const shapeSize = 44;
  const spacing = 14;
  const perRow = Math.min(count, 5);
  const rows = Math.ceil(count / perRow);
  const svgWidth = perRow * (shapeSize + spacing) - spacing + 40;
  const svgHeight = rows * (shapeSize + spacing) - spacing + 60;

  return (
    <svg
      viewBox={`0 0 ${svgWidth} ${svgHeight}`}
      width="100%"
      height="auto"
      role="img"
      aria-label={`${count} ${shape}s`}
      className={styles.visualSvg}
    >
      {/* Label */}
      <text x={svgWidth / 2} y={18} textAnchor="middle" fontSize="13" fontWeight="700" fill="#64748B">
        {count} {shape}{count !== 1 ? 's' : ''}
      </text>

      {Array.from({ length: count }, (_, i) => {
        const col = i % perRow;
        const row = Math.floor(i / perRow);
        const cx = 20 + col * (shapeSize + spacing) + shapeSize / 2;
        const cy = 32 + row * (shapeSize + spacing) + shapeSize / 2;

        return (
          <g
            key={i}
            className={isPlaying ? styles.simpleFade : ''}
            style={isPlaying ? { '--i': i } : { opacity: 1 }}
          >
            {renderShape(shape, cx, cy, shapeSize)}
          </g>
        );
      })}
    </svg>
  );
}
