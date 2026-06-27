/**
 * MultiplicationRenderer
 *
 * Layout (groups=3, items=4, object="apple"):
 *   Row 1: 🍎 🍎 🍎 🍎
 *   Row 2: 🍎 🍎 🍎 🍎
 *   Row 3: 🍎 🍎 🍎 🍎
 *   3 groups of 4
 *
 * Each row is a separate coloured card so the grouping is visually clear.
 */

import { getEmoji, MAX_OBJECTS } from '../constants';
import type { GroupsVisual } from '../types/lesson';

interface Props {
  visual: GroupsVisual;
}

export function MultiplicationRenderer({ visual }: Props) {
  const { object, groups, items } = visual;
  const emoji = getEmoji(object);
  const safeGroups = Math.min(groups, 10);
  const safeItems = Math.min(items, MAX_OBJECTS);

  return (
    <div
      className="flex flex-col items-center gap-3 py-4"
      aria-label={`${groups} groups of ${items} ${object}s`}
    >
      {/* One row card per group */}
      {Array.from({ length: safeGroups }).map((_, g) => (
        <div
          key={g}
          className="flex items-center gap-1 bg-purple-50 border-2 border-purple-200 rounded-xl px-4 py-2"
        >
          {Array.from({ length: safeItems }).map((_, i) => (
            <span key={i} className="text-2xl leading-none select-none" aria-hidden="true">
              {emoji}
            </span>
          ))}
        </div>
      ))}

      {/* Summary */}
      <p className="text-base font-semibold text-ink mt-1">
        {groups} groups of {items}
      </p>
    </div>
  );
}
