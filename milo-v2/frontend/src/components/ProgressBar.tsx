/**
 * ProgressBar
 *
 * Shows two layers of progress:
 *  1. Overall step progress  (how many steps completed)
 *  2. Within-step progress   (how far through the current step's duration)
 *
 * stepProgress: 0–1, updated by LessonPlayer's step timer
 */

interface Props {
  currentStep: number;  // 0-indexed
  totalSteps: number;
  stepProgress: number; // 0–1
}

export function ProgressBar({ currentStep, totalSteps, stepProgress }: Props) {
  // Overall progress = completed steps + fractional current step
  const overallProgress =
    totalSteps > 0
      ? ((currentStep + stepProgress) / totalSteps) * 100
      : 0;

  return (
    <div className="w-full flex flex-col gap-1" role="progressbar"
      aria-valuenow={currentStep + 1}
      aria-valuemin={1}
      aria-valuemax={totalSteps}
      aria-label={`Step ${currentStep + 1} of ${totalSteps}`}
    >
      {/* Track */}
      <div className="w-full h-2.5 bg-gray-200 rounded-full overflow-hidden">
        <div
          className="h-full bg-primary rounded-full transition-all duration-300 ease-linear"
          style={{ width: `${overallProgress}%` }}
        />
      </div>

      {/* Step counter */}
      <div className="flex justify-between text-xs font-medium text-gray-500 px-0.5">
        <span>Step {currentStep + 1} of {totalSteps}</span>
        <span>{Math.round(overallProgress)}%</span>
      </div>
    </div>
  );
}
