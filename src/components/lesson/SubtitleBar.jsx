import { useState, useEffect, useRef } from 'react';
import styles from './SubtitleBar.module.css';

/**
 * SubtitleBar — karaoke word highlighting.
 *
 * Props:
 *   text            string   — the narration text
 *   currentWordIndex number  — index of the word currently being spoken (-1 = none)
 *
 * Behaviour:
 *   - Splits text into word tokens on mount/change.
 *   - Current word → accent colour + font-weight 600.
 *   - Past words    → opacity 0.4.
 *   - Future words  → opacity 1, normal weight.
 *   - If onboundary never fires (currentWordIndex stays -1 for > 500ms after
 *     text is set), falls back to showing the full text statically.
 */
export default function SubtitleBar({ text, currentWordIndex = -1 }) {
  const [words, setWords] = useState([]);
  const [useFallback, setUseFallback] = useState(false);
  const fallbackTimerRef = useRef(null);

  // Split text into words and arm the fallback timer
  useEffect(() => {
    if (!text) {
      setWords([]);
      setUseFallback(false);
      return;
    }

    // Tokenise, preserving punctuation attached to words
    setWords(text.trim().split(/\s+/));
    setUseFallback(false);

    // If no boundary event fires within 500 ms, show static text
    if (fallbackTimerRef.current) clearTimeout(fallbackTimerRef.current);
    fallbackTimerRef.current = setTimeout(() => {
      setUseFallback(true);
    }, 500);

    return () => {
      if (fallbackTimerRef.current) clearTimeout(fallbackTimerRef.current);
    };
  }, [text]);

  // Cancel the fallback timer as soon as the first boundary event arrives
  useEffect(() => {
    if (currentWordIndex >= 0) {
      setUseFallback(false);
      if (fallbackTimerRef.current) {
        clearTimeout(fallbackTimerRef.current);
        fallbackTimerRef.current = null;
      }
    }
  }, [currentWordIndex]);

  if (!text) return null;

  return (
    <div
      className={styles.subtitleBar}
      role="status"
      aria-live="polite"
      aria-label={text}
    >
      {useFallback ? (
        // Static fallback: show full text without highlighting
        <span className={styles.staticText}>{text}</span>
      ) : (
        words.map((word, index) => {
          let cls = styles.word;
          if (index === currentWordIndex) cls = styles.wordCurrent;
          else if (currentWordIndex > 0 && index < currentWordIndex) cls = styles.wordPast;
          return (
            <span key={index} className={cls}>
              {word}
            </span>
          );
        })
      )}
    </div>
  );
}
