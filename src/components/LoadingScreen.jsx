import { useState, useEffect } from 'react';
import Logo from './Logo';
import styles from './LoadingScreen.module.css';

const DEFAULT_MESSAGES = [
  '🤖 Milo is preparing your lesson...',
  '🧠 Understanding your question...',
  '🎨 Creating your visuals...',
  '🎙️ Preparing narration...',
  '📚 Building your lesson...',
];

/**
 * LoadingScreen
 * Props: { messages?: string[] }
 * Rotates through messages every 1.8 s with a CSS fade transition.
 */
export default function LoadingScreen({ messages = DEFAULT_MESSAGES }) {
  const [index, setIndex] = useState(0);
  const [visible, setVisible] = useState(true);

  useEffect(() => {
    const interval = setInterval(() => {
      // Fade out, swap text, fade in
      setVisible(false);
      setTimeout(() => {
        setIndex((prev) => (prev + 1) % messages.length);
        setVisible(true);
      }, 300);
    }, 1800);

    return () => clearInterval(interval);
  }, [messages.length]);

  return (
    <div className={styles.backdrop} role="status" aria-live="polite" aria-label="Loading lesson">
      <div className={styles.card}>
        <div className={styles.logoWrapper}>
          <Logo size={72} />
        </div>

        <p className={`${styles.message} ${visible ? styles.visible : styles.hidden}`}>
          {messages[index]}
        </p>

        <div className={styles.dots} aria-hidden="true">
          <span className={styles.dot} style={{ '--d': '0s' }} />
          <span className={styles.dot} style={{ '--d': '0.2s' }} />
          <span className={styles.dot} style={{ '--d': '0.4s' }} />
        </div>
      </div>
    </div>
  );
}
