import { useState, useCallback } from 'react';

/**
 * useLessonTimeline
 *
 * Manages the animation + interaction lifecycle for a single lesson step.
 *
 * Lifecycle:
 *   startTimeline()   → animationState = "playing", isInteractionLocked = true
 *   onNarrationEnd()  → animationState = "done",    isInteractionLocked = false
 *   resetTimeline()   → animationState = "idle",    isInteractionLocked = true
 */
export function useLessonTimeline() {
  const [animationState, setAnimationState] = useState('idle');
  const [isInteractionLocked, setIsInteractionLocked] = useState(true);

  /**
   * Call when a new step begins (step index changes).
   * Triggers SVG animation and locks interaction until narration ends.
   */
  const startTimeline = useCallback(() => {
    setAnimationState('playing');
    setIsInteractionLocked(true);
  }, []);

  /**
   * Pass as `onEnd` to VoicePlayer.
   * Freezes animation at end-frame and unlocks interaction.
   */
  const onNarrationEnd = useCallback(() => {
    setAnimationState('done');
    setIsInteractionLocked(false);
  }, []);

  /**
   * Call on replay (before VoicePlayer.replay()).
   * Resets animation to idle so the visual starts fresh.
   */
  const resetTimeline = useCallback(() => {
    setAnimationState('idle');
    setIsInteractionLocked(true);
  }, []);

  return {
    animationState,
    isInteractionLocked,
    startTimeline,
    onNarrationEnd,
    resetTimeline,
  };
}
