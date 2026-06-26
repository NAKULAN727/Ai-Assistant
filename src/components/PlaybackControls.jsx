import styles from './PlaybackControls.module.css';

const SPEEDS = [0.5, 1, 1.5, 2];

export default function PlaybackControls({
  isPlaying,
  isPaused,
  currentStep,
  totalSteps,
  speed,
  onPlay,
  onPause,
  onReplay,
  onNext,
  onPrev,
  onSpeedChange,
}) {
  const isFirst = currentStep === 0;
  const isLast = currentStep === totalSteps - 1;

  return (
    <div className={styles.wrapper}>
      <div className={styles.row}>
        <div className={styles.group}>
          <button
            className={styles.btn}
            onClick={onPrev}
            disabled={isFirst}
            title="Previous step"
            aria-label="Previous step"
          >
            <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor">
              <path d="M15.41 7.41L14 6l-6 6 6 6 1.41-1.41L10.83 12z" />
            </svg>
          </button>

          {isPlaying && !isPaused ? (
            <button
              className={`${styles.btn} ${styles.playBtn}`}
              onClick={onPause}
              title="Pause"
              aria-label="Pause"
            >
              <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor">
                <path d="M6 19h4V5H6v14zm8-14v14h4V5h-4z" />
              </svg>
            </button>
          ) : (
            <button
              className={`${styles.btn} ${styles.playBtn}`}
              onClick={onPlay}
              title="Play"
              aria-label="Play"
            >
              <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor">
                <path d="M8 5v14l11-7z" />
              </svg>
            </button>
          )}

          <button
            className={styles.btn}
            onClick={onReplay}
            title="Replay current step"
            aria-label="Replay current step"
          >
            <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor">
              <path d="M12 5V1L7 6l5 5V7c3.31 0 6 2.69 6 6s-2.69 6-6 6-6-2.69-6-6H4c0 4.42 3.58 8 8 8s8-3.58 8-8-3.58-8-8-8z" />
            </svg>
          </button>

          <button
            className={styles.btn}
            onClick={onNext}
            disabled={isLast}
            title="Next step"
            aria-label="Next step"
          >
            <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor">
              <path d="M10 6L8.59 7.41 13.17 12l-4.58 4.59L10 18l6-6z" />
            </svg>
          </button>
        </div>

        <div className={styles.group}>
          <span className={styles.stepCount}>
            {currentStep + 1} / {totalSteps}
          </span>
        </div>

        <div className={styles.group}>
          {SPEEDS.map((s) => (
            <button
              key={s}
              className={`${styles.speedBtn} ${speed === s ? styles.speedActive : ''}`}
              onClick={() => onSpeedChange(s)}
              title={`Speed ${s}x`}
              aria-label={`Playback speed ${s}x`}
            >
              {s}x
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
