/**
 * VisualRenderer
 *
 * Reads visual.type and delegates to the correct sub-renderer.
 * Applies a Tailwind animation class based on the `animation` prop.
 * Adding a new visual type only requires a new renderer + one line here.
 */

import { ANIMATION_CLASS } from '../constants';
import {
  BlankRenderer,
  AdditionRenderer,
  SubtractionRenderer,
  MultiplicationRenderer,
  DivisionRenderer,
  NumberLineRenderer,
} from '../renderers';
import type { VisualData, AnimationType } from '../types/lesson';

interface Props {
  visual:    VisualData;
  animation: AnimationType;
  /** Increment this key to re-trigger the entry animation */
  stepKey:   number;
}

export function VisualRenderer({ visual, animation, stepKey }: Props) {
  const animClass = ANIMATION_CLASS[animation] ?? '';

  /** Render the correct sub-renderer based on visual.type */
  function renderVisual() {
    switch (visual.type) {
      case 'addition':
        return <AdditionRenderer visual={visual} />;
      case 'subtraction':
        return <SubtractionRenderer visual={visual} />;
      case 'groups':
        return <MultiplicationRenderer visual={visual} />;
      case 'sharing':
        return <DivisionRenderer visual={visual} />;
      case 'number_line':
        return <NumberLineRenderer visual={visual} />;
      case 'blank':
      default:
        return <BlankRenderer />;
    }
  }

  return (
    /*
     * key={stepKey} forces React to unmount+remount the wrapper on every
     * new step, which re-triggers the CSS animation reliably.
     */
    <div
      key={stepKey}
      className={`w-full flex items-center justify-center min-h-[200px] ${animClass}`}
      aria-live="polite"
    >
      {renderVisual()}
    </div>
  );
}
