/**
 * NumberLineRenderer
 *
 * Renders an SVG number line from `start` to `end`.
 * A dot marks the current position after `jump` steps.
 * An arc shows the jump path.
 */

import type { NumberLineVisual } from '../types/lesson';

interface Props {
  visual: NumberLineVisual;
}

export function NumberLineRenderer({ visual }: Props) {
  const { start, end, jump } = visual;

  const svgWidth = 480;
  const svgHeight = 110;
  const padX = 32;
  const lineY = 70;
  const range = end - start || 1;

  /** Map a value to an X coordinate */
  const getX = (val: number) =>
    padX + ((val - start) / range) * (svgWidth - padX * 2);

  const dotX = getX(Math.min(start + jump, end));
  const startX = getX(start);

  return (
    <div className="w-full flex justify-center py-4">
      <svg
        viewBox={`0 0 ${svgWidth} ${svgHeight}`}
        width="100%"
        height={svgHeight}
        role="img"
        aria-label={`Number line from ${start} to ${end}, jump of ${jump}`}
      >
        {/* Main line */}
        <line
          x1={padX} y1={lineY}
          x2={svgWidth - padX} y2={lineY}
          stroke="#CBD5E1" strokeWidth={3} strokeLinecap="round"
        />

        {/* Tick marks + labels */}
        {Array.from({ length: end - start + 1 }, (_, i) => {
          const val = start + i;
          const x = getX(val);
          const isHighlight = val === start || val === start + jump;
          return (
            <g key={val}>
              <line
                x1={x} y1={lineY - 7} x2={x} y2={lineY + 7}
                stroke={isHighlight ? '#3B6FE8' : '#94A3B8'}
                strokeWidth={isHighlight ? 2.5 : 1.5}
              />
              <text
                x={x} y={lineY + 22}
                textAnchor="middle"
                fontSize={11}
                fontWeight={isHighlight ? 700 : 400}
                fill={isHighlight ? '#3B6FE8' : '#64748B'}
              >
                {val}
              </text>
            </g>
          );
        })}

        {/* Arc showing the jump */}
        {jump > 0 && (
          <path
            d={`M ${startX} ${lineY} Q ${(startX + dotX) / 2} ${lineY - 38} ${dotX} ${lineY}`}
            fill="none"
            stroke="#3B6FE8"
            strokeWidth={2}
            strokeDasharray="5 3"
          />
        )}

        {/* Jump label above arc */}
        {jump > 0 && (
          <text
            x={(startX + dotX) / 2}
            y={lineY - 42}
            textAnchor="middle"
            fontSize={12}
            fontWeight={700}
            fill="#3B6FE8"
          >
            +{jump}
          </text>
        )}

        {/* Sliding dot at destination */}
        <circle
          cx={dotX} cy={lineY} r={9}
          fill="#3B6FE8" stroke="white" strokeWidth={2.5}
        />
      </svg>
    </div>
  );
}
