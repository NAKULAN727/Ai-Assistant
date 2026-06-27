import styles from './visuals.module.css';
import ObjectIcon from '../components/svg/ObjectIcon';

/**
 * DivisionVisual
 * config: { total: number, divisor: number, objectType: string }
 * animationState: "idle" | "playing" | "done"
 */
export default function DivisionVisual({ config = {}, animationState = 'idle' }) {
  const { total = 12, divisor = 3, objectType = 'coin' } = config;
  const perGroup = Math.floor(total / divisor);
  const isPlaying = animationState === 'playing';

  const iconSize = 32;
  const svgWidth = 480;
  const svgHeight = 200;

  // Basket positions
  const basketY = 110;
  const basketWidth = 70;
  const basketSpacing = (svgWidth - divisor * basketWidth) / (divisor + 1);

  // Flat list of items → assigned to group in round-robin
  const items = Array.from({ length: total }, (_, i) => ({
    index: i,
    group: i % divisor,
    posInGroup: Math.floor(i / divisor),
  }));

  return (
    <svg
      viewBox={`0 0 ${svgWidth} ${svgHeight}`}
      width="100%"
      height="auto"
      role="img"
      aria-label={`Division visual: ${total} ${objectType}s shared into ${divisor} groups, ${perGroup} each`}
      className={styles.visualSvg}
    >
      {/* Header */}
      <text x={svgWidth / 2} y={18} textAnchor="middle" fontSize="13" fontWeight="700" fill="#64748B">
        {total} ÷ {divisor} = {animationState === 'done' ? perGroup : '?'}
      </text>

      {/* Baskets */}
      {Array.from({ length: divisor }, (_, g) => {
        const bx = basketSpacing + g * (basketWidth + basketSpacing);
        return (
          <g key={g}>
            <rect
              x={bx}
              y={basketY}
              width={basketWidth}
              height={50}
              rx="10"
              fill="#FEF3C7"
              stroke="#F59E0B"
              strokeWidth="2"
            />
            <text x={bx + basketWidth / 2} y={basketY + 30} textAnchor="middle" fontSize="12" fontWeight="600" fill="#92400E">
              Group {g + 1}
            </text>
          </g>
        );
      })}

      {/* Items sliding into groups */}
      {items.map(({ index, group, posInGroup }) => {
        const bx = basketSpacing + group * (basketWidth + basketSpacing);
        const destX = bx + 4 + (posInGroup % 2) * (iconSize + 4);
        const destY = basketY - iconSize - 8;

        return (
          <foreignObject
            key={index}
            x={destX}
            y={destY}
            width={iconSize}
            height={iconSize}
            className={isPlaying ? styles.slideIn : ''}
            style={isPlaying ? { '--i': index } : { opacity: 1 }}
          >
            <ObjectIcon type={objectType} size={iconSize} />
          </foreignObject>
        );
      })}

      {/* Per-group count shown when done */}
      {animationState === 'done' &&
        Array.from({ length: divisor }, (_, g) => {
          const bx = basketSpacing + g * (basketWidth + basketSpacing);
          return (
            <text key={g} x={bx + basketWidth / 2} y={basketY + 48} textAnchor="middle" fontSize="13" fontWeight="800" fill="#22C55E">
              {perGroup}
            </text>
          );
        })}
    </svg>
  );
}
