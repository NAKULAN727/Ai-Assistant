/**
 * SubtitleBar
 *
 * Fixed inside the visual area at the bottom.
 * Fades in/out when the text changes.
 */

import { useState, useEffect } from 'react';

interface Props {
  text: string;
  visible: boolean;
}

export function SubtitleBar({ text, visible }: Props) {
  // Track the displayed text separately so we keep showing the old text
  // during the fade-out rather than snapping to empty.
  const [displayed, setDisplayed] = useState(text);
  const [opacity, setOpacity] = useState(visible ? 1 : 0);

  useEffect(() => {
    if (visible) {
      setDisplayed(text);
      // Tiny rAF delay so the browser registers the opacity change
      requestAnimationFrame(() => setOpacity(1));
    } else {
      setOpacity(0);
      // Clear text after fade-out finishes (400 ms matches Tailwind transition)
      const t = setTimeout(() => setDisplayed(''), 400);
      return () => clearTimeout(t);
    }
  }, [text, visible]);

  return (
    <div
      className="absolute bottom-0 left-0 right-0 px-4 py-3 text-center pointer-events-none"
      style={{ transition: 'opacity 400ms ease', opacity }}
      role="status"
      aria-live="polite"
      aria-label={displayed}
    >
      <span
        className="inline-block bg-black/75 text-white text-xl font-medium
                   px-4 py-2 rounded-xl leading-snug max-w-[90%]"
      >
        {displayed}
      </span>
    </div>
  );
}
