import ObjectIcon from './svg/ObjectIcon';
import Pizza from './svg/Pizza';
import Coin from './svg/Coin';
import Shape from './svg/Shape';
import styles from './VisualArea.module.css';

// Renders objects with support for groups, highlights, and removal (subtraction)
function ObjectsVisual({ object, groups, highlight = [], remove = [] }) {
  const groupSizes = Array.isArray(groups) ? groups : [groups || 1];
  let globalIndex = 0;

  return (
    <div className={styles.objectsContainer}>
      {groupSizes.map((groupSize, gIdx) => (
        <div key={gIdx} className={styles.groupWrapper}>
          <div className={styles.groupRow}>
            {Array.from({ length: groupSize }).map((_, i) => {
              const idx = globalIndex++;
              const isHighlighted = highlight && highlight.includes(idx);
              const isRemoved = remove && remove.includes(idx);
              return (
                <div
                  key={idx}
                  className={`${styles.gridItem} ${isHighlighted ? styles.highlighted : ''} ${isRemoved ? styles.removing : ''}`}
                  style={{ animationDelay: `${idx * 0.05}s` }}
                >
                  <div className={isRemoved ? styles.removedItem : undefined}>
                    <ObjectIcon type={object} size={48} />
                    {isRemoved && <div className={styles.crossOut} />}
                  </div>
                </div>
              );
            })}
          </div>
          {gIdx < groupSizes.length - 1 && (
            <span className={styles.operator}>+</span>
          )}
        </div>
      ))}
    </div>
  );
}

// Renders array grids for multiplication
function ArrayVisual({ object, rows, cols, highlight = [] }) {
  const total = (rows || 1) * (cols || 1);
  let globalIndex = 0;

  return (
    <div className={styles.multiplicationLayout}>
      <div
        className={styles.grid}
        style={{
          gridTemplateColumns: `repeat(${cols || 1}, 1fr)`,
          gap: '8px',
        }}
      >
        {Array.from({ length: total }).map((_, i) => {
          const idx = globalIndex++;
          const isHighlighted = highlight && highlight.includes(idx);
          return (
            <div
              key={idx}
              className={`${styles.gridItem} ${isHighlighted ? styles.highlighted : ''}`}
              style={{ animationDelay: `${idx * 0.03}s` }}
            >
              <ObjectIcon type={object} size={40} />
            </div>
          );
        })}
      </div>
      <div className={styles.multiplicationLabel}>
        {rows} rows × {cols} columns
      </div>
    </div>
  );
}

// Renders an interactive, beautiful SVG number line
function NumberLineVisual({ start = 0, end = 10, jumps = [] }) {
  const width = 500;
  const height = 120;
  const paddingX = 40;
  const lineY = 70;
  const scaleWidth = width - paddingX * 2;
  const range = end - start || 1;

  // Helper to calculate X coordinate on the line
  const getX = (val) => {
    return paddingX + ((val - start) / range) * scaleWidth;
  };

  // Generate tick marks
  const ticks = [];
  for (let i = start; i <= end; i++) {
    ticks.push(i);
  }

  // Draw arcs for jumps
  let currentVal = start;
  const jumpArcs = (jumps || []).map((jumpVal, idx) => {
    const startVal = currentVal;
    const endVal = currentVal + jumpVal;
    currentVal = endVal;

    const x1 = getX(startVal);
    const x2 = getX(endVal);
    const midX = (x1 + x2) / 2;
    const arcHeight = Math.min(Math.abs(x2 - x1) * 0.4, 45); // Limit height for styling
    const yControl = lineY - arcHeight;

    // Render path: quadratic bezier curve
    const pathD = `M ${x1} ${lineY} Q ${midX} ${yControl} ${x2} ${lineY}`;
    const sign = jumpVal >= 0 ? '+' : '';

    return (
      <g key={idx} className={styles.jumpGroup} style={{ animationDelay: `${idx * 0.4}s` }}>
        <path
          d={pathD}
          fill="none"
          stroke="var(--color-primary)"
          strokeWidth="3"
          strokeDasharray="4,4"
          className={styles.jumpPath}
        />
        {/* Arrow head */}
        <polygon
          points={`${x2},${lineY} ${x2 - (jumpVal >= 0 ? 8 : -8)},${lineY - 6} ${x2 - (jumpVal >= 0 ? 4 : -4)},${lineY} ${x2 - (jumpVal >= 0 ? 8 : -8)},${lineY + 6}`}
          fill="var(--color-primary)"
        />
        {/* Label on the peak of the arc */}
        <text
          x={midX}
          y={yControl - 6}
          textAnchor="middle"
          fontSize="12"
          fontWeight="bold"
          fill="var(--color-primary-dark)"
        >
          {sign}{jumpVal}
        </text>
      </g>
    );
  });

  return (
    <div className={styles.numberLineContainer}>
      <svg width={width} height={height} viewBox={`0 0 ${width} ${height}`} className={styles.numberLineSvg}>
        {/* Main Line */}
        <line
          x1={paddingX}
          y1={lineY}
          x2={width - paddingX}
          y2={lineY}
          stroke="var(--color-text-secondary)"
          strokeWidth="3"
        />

        {/* Ticks and Labels */}
        {ticks.map((val) => {
          const x = getX(val);
          return (
            <g key={val}>
              <line
                x1={x}
                y1={lineY - 6}
                x2={x}
                y2={lineY + 6}
                stroke="var(--color-text-secondary)"
                strokeWidth="2"
              />
              <text
                x={x}
                y={lineY + 22}
                textAnchor="middle"
                fontSize="11"
                fontWeight="500"
                fill="var(--color-text-secondary)"
              >
                {val}
              </text>
            </g>
          );
        })}

        {/* Jump Arcs */}
        {jumpArcs}
      </svg>
    </div>
  );
}

// Renders place value blocks (blue columns for tens, yellow units for ones)
function PlaceValueVisual({ tens = 0, ones = 0 }) {
  return (
    <div className={styles.placeValueLayout}>
      {tens > 0 && (
        <div className={styles.blockContainer}>
          <div className={styles.tensWrapper}>
            {Array.from({ length: tens }).map((_, colIdx) => (
              <div key={colIdx} className={styles.tensColumn} style={{ animationDelay: `${colIdx * 0.08}s` }}>
                {Array.from({ length: 10 }).map((_, cellIdx) => (
                  <div key={cellIdx} className={styles.tensUnit} />
                ))}
              </div>
            ))}
          </div>
          <div className={styles.badgeLabel}>{tens} Tens ({tens * 10})</div>
        </div>
      )}
      {ones > 0 && (
        <div className={styles.blockContainer}>
          <div className={styles.onesGrid}>
            {Array.from({ length: ones }).map((_, idx) => (
              <div
                key={idx}
                className={styles.onesUnit}
                style={{ animationDelay: `${(tens * 10 + idx) * 0.08}s` }}
              />
            ))}
          </div>
          <div className={styles.badgeLabel}>{ones} Ones ({ones})</div>
        </div>
      )}
    </div>
  );
}

// Renders an SVG clock face
function ClockVisual({ hour = 10, minute = 30 }) {
  const cx = 100;
  const cy = 100;
  const r = 80;

  // Calculate hand angles
  const minuteAngle = (minute * 360) / 60;
  const hourAngle = ((hour % 12) * 360) / 12 + (minute * 30) / 60;

  // Render hour marks
  const hourMarks = [];
  for (let h = 1; h <= 12; h++) {
    const angle = (h * 360) / 12 - 90;
    const rad = (angle * Math.PI) / 180;
    const mx1 = cx + (r - 2) * Math.cos(rad);
    const my1 = cy + (r - 2) * Math.sin(rad);
    const mx2 = cx + (r - 10) * Math.cos(rad);
    const my2 = cy + (r - 10) * Math.sin(rad);

    const tx = cx + (r - 20) * Math.cos(rad);
    const ty = cy + (r - 20) * Math.sin(rad) + 4; // slight vertical adjustment

    hourMarks.push(
      <g key={h}>
        <line x1={mx1} y1={my1} x2={mx2} y2={my2} stroke="var(--color-text-secondary)" strokeWidth="2" />
        <text x={tx} y={ty} textAnchor="middle" fontSize="11" fontWeight="bold" fill="var(--color-text-secondary)">
          {h}
        </text>
      </g>
    );
  }

  return (
    <div className={styles.clockContainer}>
      <svg width="200" height="200" viewBox="0 0 200 200">
        <circle cx={cx} cy={cy} r={r} fill="#FFF" stroke="var(--color-primary)" strokeWidth="4" />
        <circle cx={cx} cy={cy} r={r - 4} fill="none" stroke="var(--color-primary-light)" strokeWidth="4" />
        {hourMarks}

        {/* Hour Hand */}
        <line
          x1={cx}
          y1={cy}
          x2={cx + 42 * Math.cos(((hourAngle - 90) * Math.PI) / 180)}
          y2={cy + 42 * Math.sin(((hourAngle - 90) * Math.PI) / 180)}
          stroke="var(--color-primary-dark)"
          strokeWidth="6"
          strokeLinecap="round"
        />

        {/* Minute Hand */}
        <line
          x1={cx}
          y1={cy}
          x2={cx + 62 * Math.cos(((minuteAngle - 90) * Math.PI) / 180)}
          y2={cy + 62 * Math.sin(((minuteAngle - 90) * Math.PI) / 180)}
          stroke="#EF4444"
          strokeWidth="4"
          strokeLinecap="round"
        />

        {/* Center pin */}
        <circle cx={cx} cy={cy} r={6} fill="var(--color-text)" />
        <circle cx={cx} cy={cy} r={2} fill="#FFF" />
      </svg>
      <div className={styles.clockLabel}>
        {String(hour).padStart(2, '0')}:{String(minute).padStart(2, '0')}
      </div>
    </div>
  );
}

// Renders a simple, clean SVG/CSS bar chart
function BarChartVisual({ labels = [], values = [] }) {
  const maxValue = Math.max(...values, 1);
  return (
    <div className={styles.barChartLayout}>
      {values.map((val, idx) => {
        const heightPct = (val / maxValue) * 130;
        return (
          <div key={idx} className={styles.barContainer}>
            <div className={styles.barVal}>{val}</div>
            <div
              className={styles.bar}
              style={{ height: `${heightPct}px`, animationDelay: `${idx * 0.08}s` }}
            />
            <div className={styles.barLabel}>{labels[idx] || `Item ${idx + 1}`}</div>
          </div>
        );
      })}
    </div>
  );
}

export default function VisualArea({ visual, stepIndex, totalSteps }) {
  if (!visual) return null;

  // Render method based on Milo visual types
  const renderVisualContent = () => {
    const type = visual.type || visual.visual_type || 'objects';
    const data = visual.visual_data || visual;

    switch (type) {
      case 'objects':
      case 'count':
      case 'addition':
      case 'subtraction': {
        const object = data.object || 'apple';
        const groups = data.groups || data.count || (data.leftCount ? [data.leftCount, data.rightCount] : [data.startCount || 0]);
        const remove = data.remove || (data.removeCount ? Array.from({ length: data.removeCount }).map((_, i) => (data.startCount || 0) - 1 - i) : []);
        return (
          <ObjectsVisual
            object={object}
            groups={groups}
            highlight={data.highlight || []}
            remove={remove}
          />
        );
      }

      case 'array':
      case 'multiplication': {
        return (
          <ArrayVisual
            object={data.object || 'apple'}
            rows={data.rows || 1}
            cols={data.cols || data.columns || 1}
            highlight={data.highlight || []}
          />
        );
      }

      case 'number_line': {
        const nlData = data.number_line || data;
        return (
          <NumberLineVisual
            start={nlData.start || 0}
            end={nlData.end || 10}
            jumps={nlData.jumps || []}
          />
        );
      }

      case 'fraction': {
        const frac = data.fractions || data;
        const numerator = frac.shaded || frac.numerator || 1;
        const denominator = frac.total || frac.denominator || 4;
        return <Pizza numerator={numerator} denominator={denominator} size={180} />;
      }

      case 'place_value': {
        const pv = data.place_value || data;
        return <PlaceValueVisual tens={pv.tens || 0} ones={pv.ones || 0} />;
      }

      case 'clock': {
        const c = data.clock || data;
        return <ClockVisual hour={c.hour || 10} minute={c.minute || 0} />;
      }

      case 'bar_chart': {
        const chart = data.bar_chart || data;
        return <BarChartVisual labels={chart.labels || []} values={chart.values || []} />;
      }

      case 'shapes':
      case 'shape': {
        const shapeType = data.shape || 'circle';
        const label = data.label || '';
        return <Shape shape={shapeType} label={label} size={140} />;
      }

      case 'coins':
      case 'money': {
        const coins = data.coins || [];
        return (
          <div className={styles.coinRow}>
            {coins.map((c, i) =>
              Array.from({ length: c.count || 1 }).map((_, j) => (
                <Coin key={`${i}-${j}`} value={c.value} size={48} />
              ))
            )}
            {coins.length === 0 && <span className={styles.muted}>No coins to show</span>}
          </div>
        );
      }

      case 'result':
        return (
          <div className={styles.resultBadgeContainer}>
            <div className={styles.resultBadge}>
              <span className={styles.checkmark}>✓</span>
            </div>
            <div className={styles.resultText}>You did it!</div>
          </div>
        );

      default:
        return (
          <div className={styles.visualContent}>
            <Shape shape="star" size={100} />
          </div>
        );
    }
  };

  return (
    <div className={styles.wrapper}>
      {totalSteps > 0 && (
        <div className={styles.stepIndicator}>
          Step {stepIndex + 1} of {totalSteps}
        </div>
      )}
      <div className={styles.canvas} key={stepIndex}>
        <div className={styles.visualContent}>
          {renderVisualContent()}
        </div>
      </div>
    </div>
  );
}
