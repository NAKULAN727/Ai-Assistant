import styles from './CompletionCard.module.css';

/** SVG star-burst / confetti decoration */
function CelebrationBurst() {
  const stars = [
    { x: 30,  y: 20, r: 7,  color: '#FCD34D' },
    { x: 240, y: 18, r: 5,  color: '#F87171' },
    { x: 140, y: 10, r: 9,  color: '#34D399' },
    { x: 60,  y: 50, r: 5,  color: '#818CF8' },
    { x: 210, y: 48, r: 6,  color: '#FB923C' },
    { x: 100, y: 30, r: 4,  color: '#38BDF8' },
    { x: 180, y: 28, r: 4,  color: '#E879F9' },
  ];
  return (
    <svg
      viewBox="0 0 270 70"
      width="100%"
      height="60"
      role="img"
      aria-label="Celebration confetti"
      className={styles.burst}
    >
      {stars.map((s, i) => (
        <circle
          key={i}
          cx={s.x}
          cy={s.y}
          r={s.r}
          fill={s.color}
          className={styles.burstDot}
          style={{ '--bi': i }}
        />
      ))}
    </svg>
  );
}

/** Chip for skills practiced */
function Chip({ children }) {
  return <span className={styles.chip}>{children}</span>;
}

/**
 * CompletionCard
 *
 * Props (all optional with fallbacks):
 *   lessonTitle       string
 *   totalSteps        number
 *   conceptLearned    string
 *   answer            string
 *   skillsPracticed   string[]
 *   onReplay          () => void
 *   onAskAnother      () => void
 *   onRestart         () => void   (legacy — kept for back-compat)
 */
export default function CompletionCard({
  lessonTitle = 'this lesson',
  totalSteps,
  conceptLearned,
  answer,
  skillsPracticed = [],
  onReplay,
  onAskAnother,
  onRestart,
}) {
  const replayHandler = onReplay || onRestart;

  return (
    <div className={styles.card} role="region" aria-label="Lesson complete">
      <CelebrationBurst />

      <div className={styles.icon} aria-hidden="true">🎉</div>

      <h2 className={styles.title}>You Did It!</h2>

      {lessonTitle && (
        <p className={styles.lessonTitle}>{lessonTitle}</p>
      )}

      {conceptLearned && (
        <div className={styles.section}>
          <span className={styles.sectionLabel}>You learned:</span>
          <p className={styles.sectionText}>{conceptLearned}</p>
        </div>
      )}

      {answer && (
        <div className={styles.section}>
          <span className={styles.sectionLabel}>Answer:</span>
          <p className={styles.answerText}>{answer}</p>
        </div>
      )}

      {skillsPracticed.length > 0 && (
        <div className={styles.section}>
          <span className={styles.sectionLabel}>Skills practiced:</span>
          <div className={styles.chips}>
            {skillsPracticed.map((s) => (
              <Chip key={s}>{s}</Chip>
            ))}
          </div>
        </div>
      )}

      {/* Legacy: show step count if no structured data */}
      {!conceptLearned && totalSteps && (
        <p className={styles.message}>
          Completed in <strong>{totalSteps}</strong> steps.
        </p>
      )}

      <div className={styles.actions}>
        {replayHandler && (
          <button className={styles.replayBtn} onClick={replayHandler} aria-label="Replay lesson">
            Replay Lesson
          </button>
        )}
        {onAskAnother && (
          <button className={styles.askBtn} onClick={onAskAnother} aria-label="Ask another question">
            Ask Another Question
          </button>
        )}
        {/* Fallback for old onRestart-only usage with no onReplay/onAskAnother */}
        {!replayHandler && !onAskAnother && onRestart && (
          <button className={styles.replayBtn} onClick={onRestart}>
            Restart Lesson
          </button>
        )}
      </div>
    </div>
  );
}
