/**
 * DivisionRenderer
 *
 * Layout (total=12, people=3, object="candy"):
 *   [ Person 1 ]   [ Person 2 ]   [ Person 3 ]
 *   🍬 🍬 🍬 🍬   🍬 🍬 🍬 🍬   🍬 🍬 🍬 🍬
 *        12 ÷ 3 = 4 each
 *
 * Objects are distributed into equal piles below each person icon.
 */

import { getEmoji, MAX_OBJECTS } from '../constants';
import type { SharingVisual } from '../types/lesson';

interface Props {
  visual: SharingVisual;
}

export function DivisionRenderer({ visual }: Props) {
  const { object, total, people } = visual;
  const emoji = getEmoji(object);
  const each = Math.floor(total / people);
  const safePeople = Math.min(people, 8);
  const safeEach = Math.min(each, MAX_OBJECTS);

  return (
    <div
      className="flex flex-col items-center gap-4 py-4"
      aria-label={`${total} ${object}s shared between ${people} people, ${each} each`}
    >
      {/* Person columns */}
      <div className="flex flex-wrap justify-center gap-4">
        {Array.from({ length: safePeople }).map((_, p) => (
          <div key={p} className="flex flex-col items-center gap-2">
            {/* Person icon */}
            <div className="w-12 h-12 rounded-full bg-primary/10 border-2 border-primary/30 flex items-center justify-center text-2xl select-none">
              👤
            </div>

            {/* Pile of objects */}
            <div className="flex flex-wrap justify-center gap-1 bg-green-50 border-2 border-accent/40 rounded-xl p-2 min-w-[56px]">
              {Array.from({ length: safeEach }).map((_, i) => (
                <span key={i} className="text-xl leading-none select-none" aria-hidden="true">
                  {emoji}
                </span>
              ))}
            </div>

            <span className="text-sm font-semibold text-ink">{each}</span>
          </div>
        ))}
      </div>

      {/* Equation label */}
      <p className="text-base font-bold text-ink">
        {total} ÷ {people} = {each} each
      </p>
    </div>
  );
}
