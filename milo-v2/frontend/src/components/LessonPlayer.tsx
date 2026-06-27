/**
 * LessonPlayer
 *
 * Core orchestrator. Manages:
 *   - currentStepIndex
 *   - Auto-advance timer (step.duration / speed)
 *   - stepProgress (0–1) for the progress bar
 *   - isPlaying / paused state
 *   - VoicePlayer integration (narration in sync with steps)
 *   - Speed and volume
 *
 * State machine transitions:
 *   idle → playing      (on mount / replay)
 *   playing → paused    (pause button)
 *   paused → playing    (resume button)
 *   playing → ended     (after final step completes)
 *   ended → playing     (replay button)
 */

import { useState, useEffect, useRef, useCallback } from 'react';
import { VoicePlayer }      from './VoicePlayer';
import { StepRenderer }     from './StepRenderer';
import { ProgressBar }      from './ProgressBar';
import { PlaybackControls } from './PlaybackControls';
import { UI }               from '../constants';
import type { Lesson, SpeedOption, PlayerStatus } from '../types/lesson';
import type { VoicePlayerHandle } from './VoicePlayer';

interface Props {
  lesson:          Lesson;
  onNewQuestion:   () => void;  // called when user wants to ask a new question
}

export function LessonPlayer({ lesson, onNewQuestion }: Props) {
  const { steps } = lesson;

  // ── Player state ────────────────────────────────────────────
  const [status,           setStatus]           = useState<PlayerStatus>('playing');
  const [currentStepIndex, setCurrentStepIndex] = useState(0);
  const [stepProgress,     setStepProgress]     = useState(0);
  const [speed,            setSpeed]            = useState<SpeedOption>(1);
  const [volume,           setVolume]           = useState(0.9);
  const [isNarrating,      setIsNarrating]      = useState(false);

  // stepKey forces VisualRenderer to remount (re-triggers CSS animation)
  const [stepKey, setStepKey] = useState(0);

  const voiceRef    = useRef<VoicePlayerHandle>(null);
  const timerRef    = useRef<ReturnType<typeof setTimeout> | null>(null);
  const rafRef      = useRef<number | null>(null);
  const startTimeRef = useRef<number>(0);
  const elapsedRef   = useRef<number>(0); // ms elapsed before pause

  const currentStep = steps[currentStepIndex];
  const isEnded     = status === 'ended';
  const isPlaying   = status === 'playing';

  // ── Helpers ─────────────────────────────────────────────────

  /** Clear the auto-advance timer and rAF loop */
  function clearTimers() {
    if (timerRef.current) {
      clearTimeout(timerRef.current);
      timerRef.current = null;
    }
    if (rafRef.current) {
      cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }
  }

  /**
   * Start the within-step progress animation.
   * Runs a rAF loop that updates stepProgress from 0→1 over `durationMs`.
   */
  function startProgressLoop(durationMs: number, alreadyElapsed = 0) {
    if (rafRef.current) cancelAnimationFrame(rafRef.current);
    startTimeRef.current = performance.now() - alreadyElapsed;

    function tick() {
      const elapsed = performance.now() - startTimeRef.current;
      const progress = Math.min(elapsed / durationMs, 1);
      setStepProgress(progress);
      if (progress < 1) {
        rafRef.current = requestAnimationFrame(tick);
      }
    }
    rafRef.current = requestAnimationFrame(tick);
  }

  // ── Play a step ─────────────────────────────────────────────

  const playStep = useCallback(
    (index: number, resumeAt = 0) => {
      if (index >= steps.length) {
        setStatus('ended');
        setStepProgress(1);
        return;
      }

      const step = steps[index];
      const adjustedDuration = step.duration / speed;

      // Start narration
      voiceRef.current?.play(step.speech, speed, volume);
      setIsNarrating(true);

      // Start progress bar loop
      startProgressLoop(adjustedDuration, resumeAt);

      // Auto-advance after duration
      timerRef.current = setTimeout(() => {
        setIsNarrating(false);
        const next = index + 1;
        if (next < steps.length) {
          elapsedRef.current = 0;
          setCurrentStepIndex(next);
          setStepKey((k) => k + 1);
        } else {
          setStatus('ended');
          setStepProgress(1);
        }
      }, adjustedDuration - resumeAt);
    },
    [steps, speed, volume]
  );

  // ── Effect: run playStep whenever currentStepIndex changes ──

  useEffect(() => {
    if (status !== 'playing') return;
    clearTimers();
    setStepProgress(0);
    elapsedRef.current = 0;
    playStep(currentStepIndex);

    return () => {
      clearTimers();
      voiceRef.current?.cancel();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [currentStepIndex, status === 'playing']);

  // ── Effect: re-apply speed changes mid-step ─────────────────
  // When speed changes while playing, restart the current step from scratch.
  const prevSpeedRef = useRef(speed);
  useEffect(() => {
    if (prevSpeedRef.current !== speed && status === 'playing') {
      prevSpeedRef.current = speed;
      clearTimers();
      elapsedRef.current = 0;
      setStepProgress(0);
      playStep(currentStepIndex);
    } else {
      prevSpeedRef.current = speed;
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [speed]);

  // ── Controls ────────────────────────────────────────────────

  function handlePause() {
    clearTimers();
    voiceRef.current?.pause();
    setIsNarrating(false);
    // Record how far through the step we were
    elapsedRef.current = Math.round(
      stepProgress * (currentStep.duration / speed)
    );
    setStatus('paused');
  }

  function handlePlay() {
    setStatus('playing');
    voiceRef.current?.resume();
    const remaining = currentStep.duration / speed - elapsedRef.current;
    startProgressLoop(currentStep.duration / speed, elapsedRef.current);
    setIsNarrating(true);

    timerRef.current = setTimeout(() => {
      setIsNarrating(false);
      const next = currentStepIndex + 1;
      if (next < steps.length) {
        elapsedRef.current = 0;
        setCurrentStepIndex(next);
        setStepKey((k) => k + 1);
      } else {
        setStatus('ended');
        setStepProgress(1);
      }
    }, remaining);
  }

  function handlePrev() {
    if (currentStepIndex === 0) return;
    clearTimers();
    voiceRef.current?.cancel();
    elapsedRef.current = 0;
    setCurrentStepIndex((i) => i - 1);
    setStepKey((k) => k + 1);
    if (status !== 'playing') setStatus('playing');
  }

  function handleNext() {
    if (currentStepIndex >= steps.length - 1) return;
    clearTimers();
    voiceRef.current?.cancel();
    elapsedRef.current = 0;
    setCurrentStepIndex((i) => i + 1);
    setStepKey((k) => k + 1);
    if (status !== 'playing') setStatus('playing');
  }

  function handleReplayStep() {
    clearTimers();
    voiceRef.current?.cancel();
    elapsedRef.current = 0;
    setStepProgress(0);
    setStatus('playing');
    // Trigger re-play by bumping stepKey and keeping same index
    setStepKey((k) => k + 1);
    // The useEffect on [currentStepIndex, status==='playing'] won't fire
    // because index didn't change — call playStep directly after a tick
    setTimeout(() => playStep(currentStepIndex), 0);
  }

  function handleReplayLesson() {
    clearTimers();
    voiceRef.current?.cancel();
    elapsedRef.current = 0;
    setCurrentStepIndex(0);
    setStepKey((k) => k + 1);
    setStepProgress(0);
    setStatus('playing');
  }

  // ── Ended screen ────────────────────────────────────────────

  if (isEnded) {
    return (
      <div className="flex flex-col items-center gap-6 py-10 animate-fadeIn">
        <div className="text-6xl">🎉</div>
        <h2 className="text-2xl font-bold text-ink">{UI.LESSON_COMPLETE}</h2>

        <div className="bg-accent/10 border border-accent/30 rounded-2xl px-8 py-5 text-center">
          <p className="text-sm font-semibold text-gray-500 uppercase tracking-wide mb-1">
            Answer
          </p>
          <p className="text-4xl font-black text-accent">{lesson.answer}</p>
        </div>

        <div className="flex gap-3 flex-wrap justify-center">
          <button
            onClick={handleReplayLesson}
            className="px-5 py-2.5 rounded-xl bg-primary text-white font-semibold
                       hover:bg-blue-700 transition-colors duration-150"
          >
            {UI.REPLAY_LABEL}
          </button>
          <button
            onClick={onNewQuestion}
            className="px-5 py-2.5 rounded-xl bg-gray-100 text-ink font-semibold
                       hover:bg-gray-200 transition-colors duration-150"
          >
            {UI.NEW_QUESTION_LABEL}
          </button>
        </div>
      </div>
    );
  }

  // ── Active lesson layout ─────────────────────────────────────

  return (
    <div className="flex flex-col gap-4 w-full">
      {/* Headless voice engine */}
      <VoicePlayer ref={voiceRef} />

      {/* Header: lesson title + step counter */}
      <div className="flex items-center justify-between">
        <h1 className="text-xl font-bold text-ink truncate pr-4">{lesson.title}</h1>
        <span className="text-sm font-semibold text-gray-500 shrink-0">
          {currentStepIndex + 1} / {steps.length}
        </span>
      </div>

      {/* Step visual */}
      <StepRenderer
        step={currentStep}
        isNarrating={isNarrating}
        stepKey={stepKey}
      />

      {/* Progress */}
      <ProgressBar
        currentStep={currentStepIndex}
        totalSteps={steps.length}
        stepProgress={stepProgress}
      />

      {/* Metadata row */}
      <div className="flex gap-4 justify-center text-xs font-medium text-gray-400 flex-wrap">
        <span className="capitalize">{lesson.difficulty}</span>
        <span>·</span>
        <span>{lesson.topic}</span>
        <span>·</span>
        <span>{lesson.estimatedDuration}</span>
      </div>

      {/* Controls */}
      <PlaybackControls
        isPlaying={isPlaying}
        canPrev={currentStepIndex > 0}
        canNext={currentStepIndex < steps.length - 1}
        speed={speed}
        volume={volume}
        onPlay={handlePlay}
        onPause={handlePause}
        onPrev={handlePrev}
        onNext={handleNext}
        onReplayStep={handleReplayStep}
        onReplayLesson={handleReplayLesson}
        onSpeedChange={setSpeed}
        onVolumeChange={setVolume}
      />
    </div>
  );
}
