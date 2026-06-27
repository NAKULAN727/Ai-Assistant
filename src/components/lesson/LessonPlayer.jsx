import { useState, useRef, useEffect, useCallback } from 'react';
import VoicePlayer from './VoicePlayer';
import SubtitleBar from './SubtitleBar';
import InteractionPanel from './InteractionPanel';
import PlaybackControls from './PlaybackControls';
import ProgressIndicator from './ProgressIndicator';
import CompletionCard from './CompletionCard';
import VisualRegistry from '../../visuals/VisualRegistry';
import { useLessonTimeline } from '../../hooks/useLessonTimeline';
import styles from './LessonPlayer.module.css';

export default function LessonPlayer({ lesson, onRestart, onSubmitAnswer }) {
  const [currentStepIndex, setCurrentStepIndex] = useState(0);
  const [isNarrating, setIsNarrating] = useState(false);
  const [isPlaying, setIsPlaying] = useState(true);
  const [playbackSpeed, setPlaybackSpeed] = useState(1);
  const [validationState, setValidationState] = useState('idle'); // idle | success | error
  const [currentWordIndex, setCurrentWordIndex] = useState(-1);

  const voicePlayerRef = useRef(null);

  // Lesson timeline hook manages animation + interaction lock
  const { animationState, isInteractionLocked, startTimeline, onNarrationEnd, resetTimeline } =
    useLessonTimeline();

  const steps = lesson.steps || [];
  const isComplete = currentStepIndex >= steps.length;
  const currentStep = steps[currentStepIndex];

  // ─── Auto-advance when AI appends the next step ──────────
  // After a correct answer we set validationState='success' and call handleNext.
  // If the step wasn't ready yet, currentStepIndex stays put.
  // When useMiloSession appends the new step, steps.length grows and we advance.
  const prevStepsLengthRef = useRef(steps.length);
  useEffect(() => {
    if (
      steps.length > prevStepsLengthRef.current &&
      validationState === 'success' &&
      currentStepIndex === steps.length - 2
    ) {
      setCurrentStepIndex((prev) => prev + 1);
    }
    prevStepsLengthRef.current = steps.length;
  }, [steps.length]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => {
    if (!isComplete && currentStep) {
      setValidationState('idle');
      setCurrentWordIndex(-1);
      setIsNarrating(true);
      setIsPlaying(true);
      startTimeline();                    // → animationState = "playing"
      setTimeout(() => {
        if (voicePlayerRef.current) {
          voicePlayerRef.current.play();
        }
      }, 100);
    }
  }, [currentStepIndex, isComplete, currentStep]); // eslint-disable-line react-hooks/exhaustive-deps

  // ─── Sync play/pause to VoicePlayer ───────────────────────
  useEffect(() => {
    if (!voicePlayerRef.current) return;
    if (isPlaying) {
      voicePlayerRef.current.resume();
    } else {
      voicePlayerRef.current.pause();
    }
  }, [isPlaying]);

  // ─── Narration ended → freeze animation, unlock interaction ─
  const handleVoiceEnd = useCallback(() => {
    setIsNarrating(false);
    setIsPlaying(false);
    setCurrentWordIndex(-1);
    onNarrationEnd();                     // → animationState = "done"
  }, [onNarrationEnd]);

  const handleVoiceError = useCallback((err) => {
    console.error(err);
    setIsNarrating(false);
    setIsPlaying(false);
    onNarrationEnd();                     // treat error as end so interaction unlocks
  }, [onNarrationEnd]);

  // ─── Word boundary → karaoke highlight ────────────────────
  const handleBoundary = useCallback((event) => {
    if (event.name === 'word') {
      const textUpToChar = currentStep?.narration.substring(0, event.charIndex) || '';
      const wordCount = (textUpToChar.match(/ /g) || []).length;
      setCurrentWordIndex(wordCount);
    }
  }, [currentStep?.narration]);

  // ─── Interaction submit ────────────────────────────────────
  const handleSubmit = (value) => {
    if (!currentStep?.interaction) return;
    const { expectedAction } = currentStep.interaction;
    const isCorrect =
      value === expectedAction ||
      String(value).toLowerCase() === String(expectedAction).toLowerCase();

    if (isCorrect) {
      setValidationState('success');
      // Notify parent (useMiloSession) so it can fetch the next AI step
      if (onSubmitAnswer) onSubmitAnswer(value, true);
      setTimeout(handleNext, 1500);
    } else {
      setValidationState('error');
      // Still notify parent on wrong answers — AI will send a hint step
      if (onSubmitAnswer) onSubmitAnswer(value, false);
    }
  };

  const handleNext = () => {
    // In live AI mode the next step may not be appended yet — only advance
    // when the step exists in the array (useMiloSession appends it async).
    if (currentStepIndex < steps.length - 1) {
      setCurrentStepIndex((prev) => prev + 1);
    } else if (currentStepIndex === steps.length - 1 && lesson.summary) {
      // Final step with summary → mark complete
      setCurrentStepIndex((prev) => prev + 1);
    }
    // If neither, we're waiting for the AI to append the next step —
    // the useEffect below will auto-advance when steps.length grows.
  };

  const handlePrev = () => {
    if (currentStepIndex > 0) {
      setCurrentStepIndex((prev) => prev - 1);
    }
  };

  const handleReplay = () => {
    if (voicePlayerRef.current) {
      setValidationState('idle');
      setCurrentWordIndex(-1);
      setIsNarrating(true);
      setIsPlaying(true);
      resetTimeline();                    // → animationState = "idle"
      // Small delay so the visual resets before re-playing
      setTimeout(() => {
        startTimeline();                  // → animationState = "playing"
        voicePlayerRef.current.replay();
      }, 50);
    }
  };

  const handleFullRestart = () => {
    setCurrentStepIndex(0);
    setIsNarrating(false);
    setIsPlaying(false);
    setValidationState('idle');
    if (onRestart) onRestart();
  };

  // ─── Completion screen ─────────────────────────────────────
  if (isComplete) {
    const summary = lesson.summary || {};
    return (
      <CompletionCard
        lessonTitle={lesson.title}
        totalSteps={steps.length}
        conceptLearned={summary.conceptLearned}
        answer={summary.answer}
        skillsPracticed={summary.skillsPracticed || []}
        onReplay={handleFullRestart}
        onAskAnother={onRestart}
      />
    );
  }

  if (!currentStep) return null;

  const visual = currentStep.visual || {};
  const canNext = currentStepIndex < steps.length - 1 && validationState === 'success';

  return (
    <div className={styles.lessonPlayer}>
      {/* Headless voice player + optional voice selector */}
      <VoicePlayer
        ref={voicePlayerRef}
        text={currentStep.narration}
        rate={playbackSpeed}
        pitch={1}
        volume={1}
        voiceURI={null}
        onStart={() => setIsNarrating(true)}
        onEnd={handleVoiceEnd}
        onError={handleVoiceError}
        onBoundary={handleBoundary}
        showVoiceSelector={false}
      />

      <div className={styles.header}>
        <h1 className={styles.title}>{lesson.title}</h1>
        <ProgressIndicator
          currentStep={currentStepIndex}
          totalSteps={steps.length}
        />
      </div>

      <div className={styles.content}>
        {/* Karaoke subtitle — shown while narrating */}
        {isNarrating && (
          <SubtitleBar
            text={currentStep.narration}
            currentWordIndex={currentWordIndex}
          />
        )}

        {/* SVG Visual — uses new VisualRegistry */}
        <div className={styles.visualWrapper}>
          <VisualRegistry
            type={visual.type}
            config={visual.config || {}}
            animationState={animationState}
          />
        </div>

        <InteractionPanel
          interaction={currentStep.interaction}
          disabled={isNarrating || isInteractionLocked}
          onSubmit={handleSubmit}
          validationState={validationState}
        />
      </div>

      <div className={styles.footer}>
        <PlaybackControls
          isPlaying={isPlaying}
          onPlay={() => setIsPlaying(true)}
          onPause={() => setIsPlaying(false)}
          onReplay={handleReplay}
          onPrev={handlePrev}
          onNext={handleNext}
          canPrev={currentStepIndex > 0}
          canNext={canNext}
          speed={playbackSpeed}
          onSpeedChange={setPlaybackSpeed}
        />
      </div>
    </div>
  );
}
