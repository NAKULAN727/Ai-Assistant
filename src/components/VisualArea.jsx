import ObjectIcon from './svg/ObjectIcon';
import Pizza from './svg/Pizza';
import Coin from './svg/Coin';
import Shape from './svg/Shape';
import styles from './VisualArea.module.css';

function ObjectGrid({ object, count, size = 44, maxCols = 6 }) {
  const cols = Math.min(count, maxCols);
  const rows = Math.ceil(count / cols);

  return (
    <div
      className={styles.grid}
      style={{
        gridTemplateColumns: `repeat(${cols}, 1fr)`,
        width: `${cols * (size + 8)}px`,
      }}
    >
      {Array.from({ length: count }).map((_, i) => (
        <div key={i} className={styles.gridItem} style={{ animationDelay: `${i * 0.08}s` }}>
          <ObjectIcon type={object} size={size} />
        </div>
      ))}
    </div>
  );
}

function AdditionVisual({ object, leftCount, rightCount, resultCount }) {
  return (
    <div className={styles.additionLayout}>
      <div className={styles.operatorRow}>
        <ObjectGrid object={object} count={leftCount} />
        <span className={styles.operator}>+</span>
      </div>
      <div className={styles.operatorRow}>
        <ObjectGrid object={object} count={rightCount} />
      </div>
      <div className={styles.equalsRow}>
        <span className={styles.operator}>=</span>
        <ObjectGrid object={object} count={resultCount} />
      </div>
    </div>
  );
}

function SubtractionVisual({ object, startCount, removeCount }) {
  const cols = Math.min(startCount, 6);
  return (
    <div className={styles.subtractionLayout}>
      <div
        className={styles.grid}
        style={{
          gridTemplateColumns: `repeat(${cols}, 1fr)`,
          width: `${cols * 52}px`,
        }}
      >
        {Array.from({ length: startCount }).map((_, i) => (
          <div key={i} className={`${styles.gridItem} ${i >= startCount - removeCount ? styles.removing : ''}`}
               style={{ animationDelay: `${i * 0.08}s` }}
          >
            <div className={i >= startCount - removeCount ? styles.removedItem : undefined}>
              <ObjectIcon type={object} size={i >= startCount - removeCount ? 36 : 44} />
              {i >= startCount - removeCount && <div className={styles.crossOut} />}
            </div>
          </div>
        ))}
      </div>
      <div className={styles.removeLabel}>
        <span className={styles.operator}>−</span>
        <span className={styles.removeCount}>{removeCount}</span>
      </div>
    </div>
  );
}

function MultiplicationVisual({ object, rows, columns }) {
  const total = rows * columns;
  return (
    <div className={styles.multiplicationLayout}>
      <div className={styles.multiplicationLabel}>{rows} × {columns}</div>
      <ObjectGrid object={object} count={total} maxCols={columns} />
    </div>
  );
}

function renderVisual(visual) {
  if (!visual) return null;

  switch (visual.type) {
    case 'count': {
      const object = visual.object || 'apple';
      const count = visual.count || 0;
      if (count === 0) return null;
      return (
        <div className={styles.visualContent}>
          <ObjectGrid object={object} count={count} />
          <div className={styles.groupLabel}>
            {count} {object}{count > 1 ? 's' : ''}
          </div>
        </div>
      );
    }

    case 'addition': {
      const object = visual.object || 'apple';
      return (
        <div className={styles.visualContent}>
          <AdditionVisual
            object={object}
            leftCount={visual.leftCount || 0}
            rightCount={visual.rightCount || 0}
            resultCount={visual.resultCount || 0}
          />
        </div>
      );
    }

    case 'subtraction': {
      const object = visual.object || 'apple';
      return (
        <div className={styles.visualContent}>
          <SubtractionVisual
            object={object}
            startCount={visual.startCount || 0}
            removeCount={visual.removeCount || 0}
            remainingCount={visual.remainingCount || 0}
          />
        </div>
      );
    }

    case 'multiplication': {
      const object = visual.object || 'apple';
      return (
        <div className={styles.visualContent}>
          <MultiplicationVisual
            object={object}
            rows={visual.rows || 1}
            columns={visual.columns || 1}
          />
        </div>
      );
    }

    case 'fraction': {
      const numerator = visual.numerator || 1;
      const denominator = visual.denominator || 4;
      return (
        <div className={styles.visualContent}>
          <div className={styles.groupLabel}>{numerator} / {denominator}</div>
          <Pizza numerator={numerator} denominator={denominator} size={180} />
        </div>
      );
    }

    case 'money': {
      const coins = visual.coins || [];
      return (
        <div className={styles.visualContent}>
          <div className={styles.groupLabel}>Coins</div>
          <div className={styles.coinRow}>
            {coins.map((c, i) =>
              Array.from({ length: c.count || 1 }).map((_, j) => (
                <Coin key={`${i}-${j}`} value={c.value} size={48} />
              ))
            )}
            {coins.length === 0 && <span className={styles.muted}>No coins to show</span>}
          </div>
        </div>
      );
    }

    case 'shape': {
      const shapeType = visual.shape || 'circle';
      const label = visual.label || '';
      return (
        <div className={styles.visualContent}>
          <div className={styles.groupLabel}>{label || shapeType}</div>
          <Shape shape={shapeType} label={label} size={140} />
        </div>
      );
    }

    case 'result':
      return (
        <div className={styles.visualContent}>
          <div className={styles.resultBadge}>
            <span className={styles.checkmark}>✓</span>
          </div>
          <div className={styles.resultText}>Answer found!</div>
        </div>
      );

    default:
      return (
        <div className={styles.visualContent}>
          <div className={styles.groupLabel}>Let's learn!</div>
          <Shape shape="star" size={100} />
        </div>
      );
  }
}

export default function VisualArea({ visual, stepIndex, totalSteps }) {
  return (
    <div className={styles.wrapper}>
      <div className={styles.stepIndicator}>
        Step {stepIndex + 1} of {totalSteps}
      </div>
      <div className={styles.canvas} key={stepIndex}>
        {renderVisual(visual)}
      </div>
    </div>
  );
}
