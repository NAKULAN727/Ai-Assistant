export default function Logo({ size = 64 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 64 64" fill="none" aria-label="ACLC Logo">
      <rect width="64" height="64" rx="16" fill="var(--color-primary)" />
      <text
        x="32"
        y="40"
        fontFamily="Inter, Arial, sans-serif"
        fontSize="26"
        fontWeight="700"
        fill="white"
        textAnchor="middle"
      >
        ∑
      </text>
    </svg>
  );
}
