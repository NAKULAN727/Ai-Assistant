export default function Shape({ shape = 'circle', label = '', size = 120 }) {
  const shapes = {
    circle: <circle cx={size / 2} cy={size / 2} r={size / 2 - 10} fill="var(--color-primary-light)" stroke="var(--color-primary)" strokeWidth="3" />,
    square: <rect x="10" y="10" width={size - 20} height={size - 20} rx="4" fill="var(--color-primary-light)" stroke="var(--color-primary)" strokeWidth="3" />,
    triangle: <polygon points={`${size / 2},8 ${size - 10},${size - 10} 10,${size - 10}`} fill="var(--color-primary-light)" stroke="var(--color-primary)" strokeWidth="3" />,
    rectangle: <rect x="10" y={size / 4} width={size - 20} height={size / 2} rx="4" fill="var(--color-primary-light)" stroke="var(--color-primary)" strokeWidth="3" />,
    star: (() => {
      const pts = [];
      const cx = size / 2;
      const cy = size / 2;
      const outer = size / 2 - 10;
      const inner = outer * 0.4;
      for (let i = 0; i < 10; i++) {
        const r = i % 2 === 0 ? outer : inner;
        const angle = (i * Math.PI) / 5 - Math.PI / 2;
        pts.push(`${cx + r * Math.cos(angle)},${cy + r * Math.sin(angle)}`);
      }
      return <polygon points={pts.join(' ')} fill="var(--color-primary-light)" stroke="var(--color-primary)" strokeWidth="3" />;
    })(),
  };

  return (
    <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`}>
      {shapes[shape] || shapes.circle}
      {label && (
        <text
          x={size / 2}
          y={size / 2 + 5}
          textAnchor="middle"
          fontSize="14"
          fill="var(--color-primary-dark)"
          fontWeight="500"
        >
          {label}
        </text>
      )}
    </svg>
  );
}
