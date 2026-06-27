import { useState, useEffect } from 'react';
import styles from './PlaybackControls.module.css';

/** Toggle high-contrast mode on <body> */
function useHighContrast() {
  const [active, setActive] = useState(false);
  useEffect(() => {
    if (active) {
      document.body.classList.add('high-contrast');
    } else {
      document.body.classList.remove('high-contrast');
    }
  }, [active]);
  return [active, setActive];
}

export default function PlaybackControls({
  isPlaying,
  onPlay,
  onPause,
  onReplay,
  onPrev,
  onNext,
  canPrev,
  canNext,
  speed,
  onSpeedChange
}) {
  const [highContrast, setHighContrast] = useHighContrast();

  return (
    <div className={styles.controlsBar}>
      <button
        className={styles.iconBtn}
        onClick={onPrev}
        disabled={!canPrev}
        aria-label="Previous step"
      >
        ⏮
      </button>

      {isPlaying ? (
        <button className={styles.playPauseBtn} onClick={onPause} aria-label="Pause">
          ⏸
        </button>
      ) : (
        <button className={styles.playPauseBtn} onClick={onPlay} aria-label="Play">
          ▶
        </button>
      )}

      <button className={styles.iconBtn} onClick={onReplay} aria-label="Replay current step">
        🔄
      </button>

      <button
        className={styles.iconBtn}
        onClick={onNext}
        disabled={!canNext}
        aria-label="Next step"
      >
        ⏭
      </button>

      <div className={styles.speedSelector}>
        <select
          value={speed}
          onChange={(e) => onSpeedChange(Number(e.target.value))}
          aria-label="Playback speed"
        >
          <option value={0.75}>0.75×</option>
          <option value={1}>1×</option>
          <option value={1.25}>1.25×</option>
          <option value={1.5}>1.5×</option>
        </select>
      </div>

      {/* High contrast toggle — ◑ icon */}
      <button
        className={styles.contrastBtn}
        onClick={() => setHighContrast((v) => !v)}
        aria-label={highContrast ? 'Disable high contrast mode' : 'Enable high contrast mode'}
        aria-pressed={highContrast}
        title="Toggle high contrast"
      >
        ◑
      </button>
    </div>
  );
}
