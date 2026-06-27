/**
 * StepRenderer
 *
 * Renders a single lesson step:
 *   - Step title
 *   - VisualRenderer (with animation)
 *   - SubtitleBar (overlaid at the bottom of the visual card)
 *
 * Does NOT manage playback state — that lives in LessonPlayer.
 */

import { VisualRenderer } from './VisualRenderer';
import { SubtitleBar }    from './SubtitleBar';
import type { LessonStep } from '../types/lesson';

interface Props {
  step:            LessonStep;
  isNarrating:     boolean;  // true while TTS is speaking
  stepKey:         number;   // incremented each step to re-trigger animation
}

export function StepRenderer({ step, isNarrating, stepKey }: Props) {
  return (
    <div className="flex flex-col gap-3 w-full">
      {/* Step title */}
      <h2 className="text-lg font-semibold text-ink text-center">
        {step.title}
      </h2>

      {/* Visual card with subtitle overlay */}
      <div className="relative w-full rounded-2xl bg-card shadow-[0_2px_12px_rgba(0,0,0,0.07)]
                      overflow-hidden min-h-[240px] flex items-center justify-center">
        <VisualRenderer
          visual={step.visual}
          animation={step.animation}
          stepKey={stepKey}
        />

        {/* Subtitle bar — overlaid at the bottom of the card */}
        <SubtitleBar
          text={step.subtitle}
          visible={isNarrating}
        />
      </div>
    </div>
  );
}
