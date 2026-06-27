/**
 * SubtractionRenderer
 *
 * Layout:
 *   🍬 🍬 🍬 ~~🍬~~ ~~🍬~~
 *   5 total — 2 removed → 3 left
 *
 * Items being removed are shown with a red strikethrough overlay.
 */

import { getEmoji, MAX_OBJECTS } from '../constants';
import type { SubtractionVisual } from '../types/lesson';

interface Props {
  visual: SubtractionVisual;
}

export function SubtractionRenderer({ visual }: Props) {
  const { object, total, remove } = visual;
  const emoji = getEmoji(object);
  const safe = Math.min(total, MAX_OBJECTS);
  const remaining = safe - remove;

  return (
    <div
      className="flex flex-col items-center gap-4 py-4"
      aria-label={`${total} ${object}s, removing ${remove}, ${remaining} left`}
    >
      {/* Object row */}
      <div className="flex flex-wrap justify-center gap-2 bg-red-50 border-2 border-red-200 rounded-2xl p-4">
        {Array.from({ length: safe }).map((_, i) => {
          const isRemoved = i >= remaining;
          return (
            <span
              key={i}
              className="relative text-3xl leading-none select-none"
              aria-hidden="true"
            >
              {/* Strikethrough bar for removed items */}
              {isRemoved && (
                <span className="absolute inset-0 flex items-center justify-center pointer-events-none">
                  <span
                    className="block w-full h-0.5 bg-red-500 rounded"
                    style={{ transform: 'rotate(-15deg)' }}
                  />
                </span>
              )}
              <span className={isRemoved ? 'opacity-30' : 'opacity-100'}>
                {emoji}
              </span>
            </span>
          );
        })}
      </div>

      {/* Summary row */}
      <div className="flex gap-6 text-base font-semibold text-ink">
        <span className="text-accent">{remaining} left</span>
        <span className="text-red-500">{remove} removed</span>
      </div>
    </div>
  );
}
