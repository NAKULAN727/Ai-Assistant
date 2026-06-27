export default function Coin({ value = 1, size = 48 }) {
  const color = value >= 100 ? '#F59E0B' : value >= 25 ? '#A0A0A0' : '#CD7F32';
  return (
    <svg width={size} height={size} viewBox="0 0 48 48" fill="none">
      <circle cx="24" cy="24" r="20" fill={color} />
      <circle cx="24" cy="24" r="20" fill={`${color}CC`} />
      <circle cx="24" cy="24" r="16" fill="none" stroke="#FFF" strokeWidth="1.5" opacity="0.5" />
      <text
        x="24"
        y="28"
        textAnchor="middle"
        fontSize="14"
        fontWeight="bold"
        fill="#FFF"
      >
        {value}
      </text>
      <circle cx="24" cy="24" r="22" fill="none" stroke="#FFF" strokeWidth="1" opacity="0.3" />
      <ellipse cx="24" cy="24" rx="22" ry="6" fill="none" stroke="#FFF" strokeWidth="1" opacity="0.15" />
    </svg>
  );
}
