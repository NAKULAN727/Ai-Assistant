import { useEffect, useRef } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import LessonPlayer from '../components/lesson/LessonPlayer';
import LoadingScreen from '../components/LoadingScreen';
import ErrorCard from '../components/ErrorCard';
import { useMiloSession } from '../hooks/useMiloSession';
import styles from './Learn.module.css';

/**
 * Learn page
 *
 * If the user navigated here from Home with a question (location.state.question),
 * we start a live Mistral AI session via useMiloSession.
 *
 * If there is no question in state (direct URL), we redirect to Home.
 */
export default function Learn() {
  const navigate = useNavigate();
  const location = useLocation();

  // Question passed from Home page via router state
  const question = location.state?.question || '';

  const { lesson, isLoading, error, startLesson, submitAnswer, resetSession } = useMiloSession();

  // Flag to prevent double-firing in React StrictMode
  const hasStartedRef = useRef(false);

  useEffect(() => {
    // If no question was passed, send the user back to Home
    if (!question) {
      navigate('/', { replace: true });
      return;
    }

    // Start the lesson only once per mount
    if (!hasStartedRef.current) {
      hasStartedRef.current = true;
      startLesson(question);
    }
  }, [question, navigate, startLesson]);

  // ─── Loading ───────────────────────────────────────────────
  if (isLoading && !lesson) {
    return (
      <div className={styles.page}>
        <LoadingScreen />
      </div>
    );
  }

  // ─── Error ─────────────────────────────────────────────────
  if (error && !lesson) {
    return (
      <div className={styles.page}>
        <div className={styles.centerContainer}>
          <ErrorCard
            onRetry={() => {
              hasStartedRef.current = false;
              startLesson(question);
            }}
            onHome={() => navigate('/')}
          />
        </div>
      </div>
    );
  }

  // ─── No lesson yet (edge case) ─────────────────────────────
  if (!lesson) {
    return (
      <div className={styles.page}>
        <LoadingScreen />
      </div>
    );
  }

  // ─── Lesson ready ──────────────────────────────────────────
  return (
    <div className={styles.page}>
      {/* Accessibility: skip-to-content */}
      <a href="#lesson-content" className={styles.skipLink}>
        Skip to lesson content
      </a>

      <div className={styles.topBar}>
        <button
          className={styles.backBtn}
          onClick={() => {
            resetSession();
            navigate('/');
          }}
          aria-label="Exit lesson and go back home"
        >
          <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
            <path d="M20 11H7.83l5.59-5.59L12 4l-8 8 8 8 1.41-1.41L7.83 13H20v-2z" />
          </svg>
          Exit Lesson
        </button>

        {/* Show a subtle "loading next step" indicator while fetching */}
        {isLoading && lesson && (
          <span className={styles.fetchingBadge} role="status" aria-live="polite">
            ⏳ Milo is thinking...
          </span>
        )}
      </div>

      <main id="lesson-content" className={styles.lessonContainer}>
        <LessonPlayer
          lesson={lesson}
          onSubmitAnswer={submitAnswer}
          onRestart={() => {
            resetSession();
            navigate('/');
          }}
        />
      </main>
    </div>
  );
}
