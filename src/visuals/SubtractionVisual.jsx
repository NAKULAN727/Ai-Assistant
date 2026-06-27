import styles from './visuals.module.css';
import ObjectIcon from '../components/svg/ObjectIcon';

/**
 * SubtractionVisual
 * config: { total: number, remove: number, objectType: string }
 * animationState: "idle" | "playing" | "done"
 */
export default function SubtractionVisual({ config = {}, animationState = 'idle' }) {
  const { total = 5, remove = 2, objectType = 'candy' } = config;
  const remaining = total - remove;
  const isPlaying = animationState === 'playing';

  const iconSize = total > 8 ? 36 : 44;
  const perRow = 5;
  const svgWidth = 480;
  const svgHeight = 180;
  const startX = (svgWidth - Math.min(total, perRow) * (iconSize + 10)) / 2 + iconSize / 2;
  const startY = 30;

  return (
    <svg
      viewBox={`0 0 ${svgWidth} ${svgHeight}`}
      width="100%"
      height="auto"
      role="img"
      aria-label={`Subtraction visual: ${total} ${objectType}s, remove ${remove}, ${remaining} left`}
      className={styles.visualSvg}
    >
      {/* Header label */}
      <text x={svgWidth / 2} y={20} textAnchor="middle" fontSize="14" fontWeight="700" fill="#64748B">
        {total} − {remove} = {animationState === 'done' ? remaining : '?'}
      </text>

      {Array.from({ length: total }, (_, i) => {
        const col = i % perRow;
        const row = Math.floor(i / perRow);
        const x = startX + col * (iconSize + 10) - iconSize / 2;
        const y = startY + 14 + row * (iconSize + 10);
        const isRemoved = i >= remaining; // last `remove` items fade out

        return (
          <g key={i}>
            <foreignObject
              x={x}
              y={y}
              width={iconSize}
              height={iconSize}
              className={isPlaying && isRemoved ? styles.fadeOut : ''}
              style={isPlaying && isRemoved ? { '--i': i - remaining } : { opacity: isRemoved && animationState === 'done' ? 0.15 : 1 }}
            >
              <ObjectIcon type={objectType} size={iconSize} />
            </foreignObject>

            {/* Cross-out line for removed items in done state */}
            {animationState === 'done' && isRemoved && (
              <line
                x1={x + 4}
                y1={y + iconSize / 2}
                x2={x + iconSize - 4}
                y2={y + iconSize / 2}
                stroke="#EF4444"
                strokeWidth="3"
                strokeLinecap="round"
              />
            )}
          </g>
        );
      })}

      {/* Remaining count shown when done */}
      {animationState === 'done' && (
        <text x={svgWidth / 2} y={svgHeight - 6} textAnchor="middle" fontSize="15" fontWeight="800" fill="#22C55E">
          {remaining} left
        </text>
      )}
    </svg>
  );
}
