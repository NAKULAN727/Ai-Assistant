import type { SpeedOption, AnimationType } from './types/lesson';

// ─── Object emoji map ──────────────────────────────────────────────────────
// AI specifies the object name; frontend maps it to an emoji.
// Add new objects here without touching any component.

export const OBJECT_EMOJI: Record<string, string> = {
  apple:   '🍎',
  candy:   '🍬',
  star:    '⭐',
  ball:    '🏀',
  book:    '📚',
  cookie:  '🍪',
  flower:  '🌸',
  heart:   '❤️',
  default: '🔵',
};

/** Resolve an object name to its emoji, falling back to default */
export function getEmoji(object: string): string {
  return OBJECT_EMOJI[object.toLowerCase()] ?? OBJECT_EMOJI.default;
}

// ─── Tailwind animation class map ─────────────────────────────────────────
// Maps the AnimationType string from the lesson JSON to a Tailwind class.

export const ANIMATION_CLASS: Record<AnimationType, string> = {
  fadeIn:  'animate-fadeIn',
  slideUp: 'animate-slideUp',
  popIn:   'animate-popIn',
  none:    '',
};

// ─── Speed options ─────────────────────────────────────────────────────────

export const SPEED_OPTIONS: SpeedOption[] = [0.5, 1, 1.5, 2];

// ─── UI strings ────────────────────────────────────────────────────────────

export const UI = {
  LOADING_MESSAGE:      'Creating your lesson…',
  ERROR_MESSAGE:        'Something went wrong. Let\'s try again.',
  ERROR_RETRY_LABEL:    'Try Again',
  PLACEHOLDER:          'e.g. What is 3 + 5?',
  ASK_BTN_LABEL:        'Generate Lesson',
  LESSON_COMPLETE:      '🎉 Lesson Complete!',
  REPLAY_LABEL:         'Replay Lesson',
  NEW_QUESTION_LABEL:   'Ask Another Question',
} as const;

// ─── Max items rendered per visual (safety cap) ───────────────────────────

export const MAX_OBJECTS = 20;
