/**
 * LearningStudio
 *
 * Top-level page component.
 *
 * State machine:
 *   idle    → user sees question input
 *   loading → spinner shown, no stale lesson visible
 *   playing → LessonPlayer shown
 *   error   → error card with retry button
 *
 * All API calls live in src/api/lesson.ts — this component only calls
 * fetchLesson() and handles the result.
 */

import { useState, useCallback } from 'react';
import { fetchLesson }  from '../api/lesson';
import { LessonPlayer } from './LessonPlayer';
import { UI }           from '../constants';
import type { Lesson }  from '../types/lesson';

type PageStatus = 'idle' | 'loading' | 'playing' | 'error';

export function LearningStudio() {
  const [pageStatus, setPageStatus]   = useState<PageStatus>('idle');
  const [question,   setQuestion]     = useState('');
  const [lesson,     setLesson]       = useState<Lesson | null>(null);
  const [errorMsg,   setErrorMsg]     = useState('');

  /** Submit the question — fetch lesson from backend */
  const handleSubmit = useCallback(async (q: string) => {
    const trimmed = q.trim();
    if (!trimmed) return;

    setPageStatus('loading');
    setLesson(null);   // clear stale lesson immediately

    try {
      const result = await fetchLesson(trimmed);
      setLesson(result);
      setPageStatus('playing');
    } catch (err) {
      const message = err instanceof Error ? err.message : String(err);
      setErrorMsg(message);
      setPageStatus('error');
    }
  }, []);

  /** Retry with the same question */
  const handleRetry = useCallback(() => {
    handleSubmit(question);
  }, [question, handleSubmit]);

  /** Return to the question input */
  function handleNewQuestion() {
    setPageStatus('idle');
    setLesson(null);
    setQuestion('');
  }

  // ── Loading ────────────────────────────────────────────────
  if (pageStatus === 'loading') {
    return (
      <Screen>
        <div className="flex flex-col items-center gap-6 animate-fadeIn">
          {/* Spinning ring */}
          <div
            className="w-16 h-16 rounded-full border-4 border-primary/20 border-t-primary"
            style={{ animation: 'spin 0.9s linear infinite' }}
            aria-hidden="true"
          />
          <p className="text-lg font-semibold text-gray-600">{UI.LOADING_MESSAGE}</p>
        </div>
      </Screen>
    );
  }

  // ── Error ──────────────────────────────────────────────────
  if (pageStatus === 'error') {
    return (
      <Screen>
        <div className="bg-card rounded-2xl shadow-[0_2px_12px_rgba(0,0,0,0.07)]
                        p-8 flex flex-col items-center gap-5 max-w-sm w-full animate-fadeIn">
          <span className="text-5xl" role="img" aria-label="Error">😟</span>
          <h2 className="text-xl font-bold text-ink text-center">{UI.ERROR_MESSAGE}</h2>
          {errorMsg && (
            <p className="text-sm text-gray-500 text-center">{errorMsg}</p>
          )}
          <button
            onClick={handleRetry}
            className="px-6 py-2.5 bg-primary text-white font-semibold rounded-xl
                       hover:bg-blue-700 transition-colors duration-150"
          >
            {UI.ERROR_RETRY_LABEL}
          </button>
          <button
            onClick={handleNewQuestion}
            className="text-sm text-gray-400 hover:text-gray-600 underline"
          >
            Ask a different question
          </button>
        </div>
      </Screen>
    );
  }

  // ── Playing ────────────────────────────────────────────────
  if (pageStatus === 'playing' && lesson) {
    return (
      <Screen>
        <div className="bg-card rounded-2xl shadow-[0_2px_12px_rgba(0,0,0,0.07)]
                        p-6 w-full max-w-xl animate-fadeIn">
          <LessonPlayer lesson={lesson} onNewQuestion={handleNewQuestion} />
        </div>
      </Screen>
    );
  }

  // ── Idle (question input) ──────────────────────────────────
  return (
    <Screen>
      <div className="flex flex-col items-center gap-8 w-full max-w-lg animate-fadeIn">
        {/* Hero */}
        <div className="text-center flex flex-col gap-2">
          <div className="text-6xl" role="img" aria-label="Milo robot">🤖</div>
          <h1 className="text-3xl font-bold text-ink">Milo</h1>
          <p className="text-gray-500 font-medium">
            Ask me any math question — I'll build you a lesson!
          </p>
        </div>

        {/* Input card */}
        <div className="bg-card rounded-2xl shadow-[0_2px_12px_rgba(0,0,0,0.07)]
                        p-6 w-full flex flex-col gap-4">
          <label htmlFor="question-input" className="text-sm font-semibold text-gray-600">
            What would you like to learn?
          </label>

          <input
            id="question-input"
            type="text"
            value={question}
            onChange={(e) => setQuestion(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && handleSubmit(question)}
            placeholder={UI.PLACEHOLDER}
            autoFocus
            className="w-full px-4 py-3 rounded-xl border-2 border-gray-200
                       text-ink placeholder-gray-400 font-medium
                       focus:outline-none focus:border-primary
                       transition-colors duration-150"
          />

          <button
            onClick={() => handleSubmit(question)}
            disabled={!question.trim()}
            className="w-full py-3 rounded-xl bg-primary text-white font-bold text-base
                       hover:bg-blue-700 active:bg-blue-800
                       disabled:opacity-40 disabled:cursor-not-allowed
                       transition-colors duration-150"
          >
            {UI.ASK_BTN_LABEL}
          </button>
        </div>

        {/* Example questions */}
        <div className="flex flex-col items-center gap-3 w-full">
          <p className="text-xs font-semibold text-gray-400 uppercase tracking-wide">
            Try an example
          </p>
          <div className="flex flex-wrap justify-center gap-2">
            {EXAMPLES.map((ex) => (
              <button
                key={ex}
                onClick={() => handleSubmit(ex)}
                className="px-4 py-1.5 rounded-full bg-gray-100 text-gray-600 text-sm font-medium
                           hover:bg-primary/10 hover:text-primary transition-colors duration-150"
              >
                {ex}
              </button>
            ))}
          </div>
        </div>
      </div>
    </Screen>
  );
}

// ─── Example questions ────────────────────────────────────────────────────

const EXAMPLES = [
  'What is 3 + 5?',
  'What is 9 − 4?',
  'What is 3 × 4?',
  'Share 12 cookies with 3 friends',
  'What is 7 + 6?',
];

// ─── Shared full-screen wrapper ───────────────────────────────────────────

function Screen({ children }: { children: React.ReactNode }) {
  return (
    <div
      className="min-h-screen bg-background flex items-center justify-center
                 px-4 py-8"
    >
      {children}
    </div>
  );
}
