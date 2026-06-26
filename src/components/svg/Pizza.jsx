export default function Pizza({ numerator = 1, denominator = 4, size = 200 }) {
  const cx = 100;
  const cy = 100;
  const r = 80;
  const slices = [];
  const fraction = numerator / denominator;

  for (let i = 0; i < denominator; i++) {
    const startAngle = (i * 2 * Math.PI) / denominator - Math.PI / 2;
    const endAngle = ((i + 1) * 2 * Math.PI) / denominator - Math.PI / 2;
    const x1 = cx + r * Math.cos(startAngle);
    const y1 = cy + r * Math.sin(startAngle);
    const x2 = cx + r * Math.cos(endAngle);
    const y2 = cy + r * Math.sin(endAngle);
    const largeArc = 1;

    const filled = i < numerator;

    slices.push(
      <path
        key={i}
        d={`M ${cx} ${cy} L ${x1} ${y1} A ${r} ${r} 0 ${largeArc} 1 ${x2} ${y2} Z`}
        fill={filled ? '#F59E0B' : '#FEF3C7'}
        stroke="#FFF"
        strokeWidth="2"
      />
    );
  }

  return (
    <svg width={size} height={size} viewBox="0 0 200 200">
      <circle cx={cx} cy={cy} r={r} fill="#FEF3C7" stroke="#E2E8F0" strokeWidth="2" />
      {slices}
      <circle cx={cx} cy={cy} r={12} fill="#E2E8F0" />
      <text
        x={cx}
        y={cy + 4}
        textAnchor="middle"
        fontSize="10"
        fill="var(--color-text-secondary)"
      >
        {numerator}/{denominator}
      </text>
      {numerator < denominator && (
        <text
          x={cx + r * 0.55}
          y={cy - r * 0.55}
          textAnchor="middle"
          fontSize="14"
          fill="#F59E0B"
          fontWeight="bold"
        >
          {numerator}/{denominator}
        </text>
      )}
    </svg>
  );
}
