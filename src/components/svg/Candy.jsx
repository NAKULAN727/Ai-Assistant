export default function Candy({ size = 48, color = '#F59E0B' }) {
  return (
    <svg width={size} height={size} viewBox="0 0 48 48" fill="none">
      <rect x="14" y="8" width="20" height="32" rx="6" fill={color} />
      <rect x="14" y="8" width="20" height="32" rx="6" fill={`${color}CC`} />
      <rect x="10" y="6" width="8" height="8" rx="4" fill={color} />
      <rect x="30" y="34" width="8" height="8" rx="4" fill={color} />
      <line x1="14" y1="16" x2="34" y2="16" stroke="#FFF" strokeWidth="2" opacity="0.4" />
      <line x1="14" y1="24" x2="34" y2="24" stroke="#FFF" strokeWidth="2" opacity="0.4" />
      <line x1="14" y1="32" x2="34" y2="32" stroke="#FFF" strokeWidth="2" opacity="0.4" />
      <rect x="16" y="10" width="4" height="4" rx="2" fill="#FFF" opacity="0.6" />
    </svg>
  );
}
