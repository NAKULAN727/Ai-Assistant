import Apple from './Apple';
import Candy from './Candy';

function FallbackIcon({ label, size }) {
  const colors = {
    ball: '#3B82F6',
    star: '#F59E0B',
    flower: '#EC4899',
    pencil: '#8B5CF6',
    block: '#EF4444',
  };
  const color = colors[label] || '#6B7280';
  return (
    <svg width={size} height={size} viewBox="0 0 48 48">
      {label === 'ball' && (
        <circle cx="24" cy="24" r="20" fill={color} />
      )}
      {label === 'star' && (
        <polygon points="24,4 30,18 45,20 34,30 37,46 24,38 11,46 14,30 3,20 18,18" fill={color} />
      )}
      {label === 'flower' && (
        <>
          {[0, 60, 120, 180, 240, 300].map((angle) => (
            <ellipse
              key={angle}
              cx={24 + 12 * Math.cos((angle * Math.PI) / 180)}
              cy={24 + 12 * Math.sin((angle * Math.PI) / 180)}
              rx={8} ry={12}
              fill={color}
              transform={`rotate(${angle}, 24, 24)`}
            />
          ))}
          <circle cx="24" cy="24" r="6" fill="#FDE68A" />
        </>
      )}
      {label === 'pencil' && (
        <>
          <rect x="18" y="6" width="12" height="28" rx="2" fill={color} />
          <polygon points="18,34 30,34 24,46" fill="#FDE68A" />
          <rect x="20" y="2" width="8" height="4" rx="1" fill="#9CA3AF" />
        </>
      )}
      {label === 'block' && (
        <>
          <rect x="6" y="14" width="36" height="28" rx="3" fill={color} />
          <rect x="6" y="14" width="36" height="28" rx="3" fill="rgba(0,0,0,0.1)" />
          <rect x="10" y="10" width="30" height="24" rx="2" fill={color} opacity="0.8" />
          <rect x="10" y="10" width="30" height="24" rx="2" fill="rgba(255,255,255,0.1)" />
        </>
      )}
      {!['ball', 'star', 'flower', 'pencil', 'block'].includes(label) && (
        <circle cx="24" cy="24" r="18" fill={color} opacity="0.3" />
      )}
    </svg>
  );
}

const objectComponents = {
  apple: Apple,
  candy: Candy,
};

export default function ObjectIcon({ type = 'apple', size = 48 }) {
  const Component = objectComponents[type];
  if (Component) {
    return <Component size={size} />;
  }
  return <FallbackIcon label={type} size={size} />;
}
