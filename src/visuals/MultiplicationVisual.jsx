import styles from './visuals.module.css';
import ObjectIcon from '../components/svg/ObjectIcon';

/**
 * MultiplicationVisual
 * config: { groups: number, perGroup: number, objectType: string }
 * animationState: "idle" | "playing" | "done"
 */
export default function MultiplicationVisual({ config = {}, animationState = 'idle' }) {
  const { groups = 3, perGroup = 4, objectType = 'star' } = config;
  const total = groups * perGroup;
  const isPlaying = animationState === 'playing';

  const iconSize = 34;
  const groupSpacing = 20;
  const itemSpacing = iconSize + 8;
  const groupWidth = perGroup * itemSpacing - 8;
  const totalWidth = groups * (groupWidth + groupSpacing) - groupSpacing;
  const svgWidth = Math.max(totalWidth + 60, 400);
  const svgHeight = 150;
  const offsetX = (svgWidth - totalWidth) / 2;
  const startY = 36;

  return (
    <svg
      viewBox={`0 0 ${svgWidth} ${svgHeight}`}
      width="100%"
      height="auto"
      role="img"
      aria-label={`Multiplication visual: ${groups} groups of ${perGroup} ${objectType}s equals ${total}`}
      className={styles.visualSvg}
    >
      {/* Equation header */}
      <text x={svgWidth / 2} y={20} textAnchor="middle" fontSize="13" fontWeight="700" fill="#64748B">
        {groups} groups × {perGroup} = {animationState === 'done' ? total : '?'}
      </text>

      {Array.from({ length: groups }, (_, g) => {
        const groupX = offsetX + g * (groupWidth + groupSpacing);

        return (
          <g
            key={g}
            className={isPlaying ? styles.groupFade : ''}
            style={isPlaying ? { '--g': g } : { opacity: 1 }}
          >
            {/* Group background */}
            <rect
              x={groupX - 6}
              y={startY - 6}
              width={groupWidth + 12}
              height={iconSize + 12}
              rx="10"
              fill="#E8F0FE"
              stroke="#4A7CF7"
              strokeWidth="1.5"
            />

            {/* Objects in group */}
            {Array.from({ length: perGroup }, (_, p) => (
              <foreignObject
                key={p}
                x={groupX + p * itemSpacing}
                y={startY}
                width={iconSize}
                height={iconSize}
              >
                <ObjectIcon type={objectType} size={iconSize} />
              </foreignObject>
            ))}

            {/* Group count label */}
            <text
              x={groupX + groupWidth / 2}
              y={startY + iconSize + 22}
              textAnchor="middle"
              fontSize="12"
              fontWeight="700"
              fill="#4A7CF7"
            >
              {perGroup}
            </text>
          </g>
        );
      })}

      {/* Total badge */}
      {animationState === 'done' && (
        <text x={svgWidth / 2} y={svgHeight - 6} textAnchor="middle" fontSize="15" fontWeight="800" fill="#22C55E">
          Total: {total}
        </text>
      )}
    </svg>
  );
}
