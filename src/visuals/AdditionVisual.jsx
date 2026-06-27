import styles from './visuals.module.css';
import ObjectIcon from '../components/svg/ObjectIcon';

/**
 * AdditionVisual
 * config: { a: number, b: number, objectType: string }
 * animationState: "idle" | "playing" | "done"
 */
export default function AdditionVisual({ config = {}, animationState = 'idle' }) {
  const { a = 3, b = 2, objectType = 'apple' } = config;
  const total = a + b;
  const isPlaying = animationState === 'playing';

  // Build flat array: first `a` items, then `b` items
  const items = Array.from({ length: total }, (_, i) => ({
    index: i,
    group: i < a ? 0 : 1,
  }));

  const iconSize = total > 8 ? 36 : 44;
  const groupWidth = 200;
  const svgWidth = 500;
  const svgHeight = 180;
  const groupY = 60;

  // Group 0 items centered at x=120, group 1 centered at x=380
  const groupCenters = [130, 370];
  const perRow = 4;

  function itemX(group, posInGroup) {
    const col = posInGroup % perRow;
    const count = group === 0 ? a : b;
    const cols = Math.min(count, perRow);
    const startX = groupCenters[group] - ((cols - 1) * (iconSize + 8)) / 2;
    return startX + col * (iconSize + 8);
  }

  function itemY(posInGroup) {
    const row = Math.floor(posInGroup / perRow);
    return groupY + row * (iconSize + 8);
  }

  return (
    <svg
      viewBox={`0 0 ${svgWidth} ${svgHeight}`}
      width="100%"
      height="auto"
      role="img"
      aria-label={`Addition visual: ${a} ${objectType}s plus ${b} ${objectType}s equals ${total}`}
      className={styles.visualSvg}
    >
      {/* Group labels */}
      <text x={groupCenters[0]} y={groupY - 16} textAnchor="middle" fontSize="14" fontWeight="700" fill="#4A7CF7">
        {a}
      </text>
      <text x={groupCenters[1]} y={groupY - 16} textAnchor="middle" fontSize="14" fontWeight="700" fill="#4A7CF7">
        {b}
      </text>

      {/* Plus sign */}
      <text x={svgWidth / 2} y={groupY + iconSize / 2 + 6} textAnchor="middle" fontSize="28" fontWeight="900" fill="#64748B">
        +
      </text>

      {/* Objects */}
      {items.map(({ index, group }) => {
        const posInGroup = group === 0 ? index : index - a;
        const x = itemX(group, posInGroup);
        const y = itemY(posInGroup);

        return (
          <foreignObject
            key={index}
            x={x - iconSize / 2}
            y={y}
            width={iconSize}
            height={iconSize}
            className={isPlaying ? styles.fadeRise : ''}
            style={isPlaying ? { '--i': index } : { opacity: 1 }}
          >
            <ObjectIcon type={objectType} size={iconSize} />
          </foreignObject>
        );
      })}

      {/* Total label — shown in done state */}
      {animationState === 'done' && (
        <text x={svgWidth / 2} y={svgHeight - 8} textAnchor="middle" fontSize="15" fontWeight="800" fill="#22C55E">
          = {total}
        </text>
      )}
    </svg>
  );
}
