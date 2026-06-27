import AdditionVisual from './AdditionVisual';
import SubtractionVisual from './SubtractionVisual';
import MultiplicationVisual from './MultiplicationVisual';
import DivisionVisual from './DivisionVisual';
import NumberLine from './NumberLine';
import FractionBar from './FractionBar';
import Coins from './Coins';
import Clock from './Clock';
import Shapes from './Shapes';

// ─── Fallback for unknown visual types ───────────────────────
function VisualFallback({ type }) {
  return (
    <svg
      viewBox="0 0 300 100"
      width="100%"
      height="auto"
      role="img"
      aria-label={`Unknown visual type: ${type}`}
    >
      <rect x="10" y="10" width="280" height="80" rx="10" fill="#F1F5F9" stroke="#CBD5E1" strokeWidth="2" />
      <text x="150" y="56" textAnchor="middle" fontSize="14" fill="#94A3B8" fontWeight="600">
        Visual type "{type}" not available
      </text>
    </svg>
  );
}

// ─── Registry object — no if/else, no switch ─────────────────
const registry = {
  addition:       AdditionVisual,
  subtraction:    SubtractionVisual,
  multiplication: MultiplicationVisual,
  division:       DivisionVisual,
  numberLine:     NumberLine,
  number_line:    NumberLine,   // alias for snake_case JSON keys
  fractionBar:    FractionBar,
  fraction_bar:   FractionBar,  // alias
  coins:          Coins,
  clock:          Clock,
  shapes:         Shapes,
  shape:          Shapes,       // alias
};

/**
 * VisualRegistry
 * Props: { type: string, config: object, animationState: "idle"|"playing"|"done" }
 *
 * Looks up `type` in the registry and renders the matching visual.
 * Falls back to <VisualFallback> for unknown types.
 */
export default function VisualRegistry({ type = '', config = {}, animationState = 'idle' }) {
  const Component = registry[type] || VisualFallback;
  return <Component config={config} animationState={animationState} type={type} />;
}
