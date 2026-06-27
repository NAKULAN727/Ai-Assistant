import styles from './VisualArea.module.css';

function NumberLine({ config }) {
  const { start, end, jumps } = config;
  return (
    <div className={styles.numberLineContainer}>
      <div className={styles.numberLine}>
        <div className={styles.line}></div>
        <div className={styles.ticks}>
          {Array.from({ length: end - start + 1 }).map((_, i) => (
            <div key={i} className={styles.tick}>
              <span>{start + i}</span>
            </div>
          ))}
        </div>
      </div>
      <div className={styles.jumpsInfo}>
        Jumps: {jumps?.join(', ')}
      </div>
    </div>
  );
}

function FractionBar({ config }) {
  return <div className={styles.placeholder}>Fraction Bar Visual Placeholder</div>;
}

function Counters({ config }) {
  const { objectType, groups } = config;
  const emoji = objectType === 'apple' ? '🍎' : '🔵';
  return (
    <div className={styles.countersContainer}>
      {groups?.map((count, index) => (
        <div key={index} className={styles.counterGroup}>
          {Array.from({ length: count }).map((_, i) => (
            <span key={i} className={styles.counterItem}>{emoji}</span>
          ))}
        </div>
      ))}
    </div>
  );
}

function Blank({ config }) {
  return (
    <div className={styles.blankVisual}>
      {config?.equation && <div className={styles.equation}>{config.equation}</div>}
    </div>
  );
}

function VisualFallback({ type }) {
  return <div className={styles.fallback}>Visual type "{type}" not supported yet.</div>;
}

const visualRegistry = {
  number_line: NumberLine,
  fraction_bar: FractionBar,
  counters: Counters,
  blank: Blank
};

export default function VisualArea({ visual }) {
  if (!visual) return null;

  const VisualComponent = visualRegistry[visual.type];

  return (
    <div className={styles.visualArea}>
      {VisualComponent ? (
        <VisualComponent config={visual.config} />
      ) : (
        <VisualFallback type={visual.type} />
      )}
    </div>
  );
}
