import styles from './visuals.module.css';
import CoinSvg from '../components/svg/Coin';

/**
 * Coins
 * config: { values: number[], total: number }
 * animationState: "idle" | "playing" | "done"
 */
export default function Coins({ config = {}, animationState = 'idle' }) {
  const { values = [10, 5, 1], total = 16 } = config;
  const isPlaying = animationState === 'playing';

  const coinSize = 52;
  const spacing = 12;
  const totalCoins = values.length;
  const svgWidth = Math.max(totalCoins * (coinSize + spacing) + 40, 300);
  const svgHeight = 130;
  const startX = (svgWidth - (totalCoins * (coinSize + spacing) - spacing)) / 2;
  const coinY = 20;

  return (
    <svg
      viewBox={`0 0 ${svgWidth} ${svgHeight}`}
      width="100%"
      height="auto"
      role="img"
      aria-label={`Coins: ${values.join(', ')} cents. Total: ${total} cents`}
      className={styles.visualSvg}
    >
      {values.map((val, i) => (
        <foreignObject
          key={i}
          x={startX + i * (coinSize + spacing)}
          y={coinY}
          width={coinSize}
          height={coinSize}
          className={isPlaying ? styles.simpleFade : ''}
          style={isPlaying ? { '--i': i } : { opacity: 1 }}
        >
          <CoinSvg value={val} size={coinSize} />
        </foreignObject>
      ))}

      {/* Total label */}
      <text x={svgWidth / 2} y={svgHeight - 6} textAnchor="middle" fontSize="14" fontWeight="800" fill="#4A7CF7">
        Total: {total}¢
      </text>
    </svg>
  );
}
