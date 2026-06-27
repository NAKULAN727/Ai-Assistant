/**
 * AdditionRenderer
 *
 * Layout:
 *   [ 🍎 🍎 🍎 ]  +  [ 🍎 🍎 🍎 🍎 🍎 ]
 *        3                      5
 *
 * If right === 0 (first step), only the left group is shown.
 */

import { getEmoji, MAX_OBJECTS } from '../constants';
import type { AdditionVisual } from '../types/lesson';

interface Props {
  visual: AdditionVisual;
}

/** Renders a grid of emoji objects inside a labelled card */
function ObjectGroup({
  count,
  object,
  label,
}: {
  count: number;
  object: string;
  label: string;
}) {
  const emoji = getEmoji(object);
  const safe = Math.min(count, MAX_OBJECTS);

  return (
    <div className="flex flex-col items-center gap-2">
      {/* Object grid — wraps at 5 per row */}
      <div
        className="flex flex-wrap justify-center gap-1 bg-blue-50 border-2 border-primary/30 rounded-2xl p-3 min-w-[80px]"
        role="img"
        aria-label={`${count} ${object}s`}
      >
        {Array.from({ length: safe }).map((_, i) => (
          <span key={i} className="text-3xl leading-none select-none">
            {emoji}
          </span>
        ))}
      </div>
      {/* Count label */}
      <span className="text-lg font-bold text-ink">{label}</span>
    </div>
  );
}

export function AdditionRenderer({ visual }: Props) {
  const { object, left, right } = visual;
  const showRight = right > 0;

  return (
    <div
      className="flex items-center justify-center gap-6 flex-wrap py-4"
      aria-label={`Addition: ${left} plus ${right}`}
    >
      <ObjectGroup count={left} object={object} label={String(left)} />

      {showRight && (
        <>
          {/* Plus operator */}
          <span className="text-4xl font-black text-primary select-none" aria-hidden="true">
            +
          </span>
          <ObjectGroup count={right} object={object} label={String(right)} />
        </>
      )}
    </div>
  );
}
