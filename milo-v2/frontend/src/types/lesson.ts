// ─── Visual data union ─────────────────────────────────────────────────────

export interface AdditionVisual {
  type: 'addition';
  object: string;
  left: number;
  right: number;
}

export interface SubtractionVisual {
  type: 'subtraction';
  object: string;
  total: number;
  remove: number;
}

export interface GroupsVisual {
  type: 'groups';
  object: string;
  groups: number;
  items: number;
}

export interface SharingVisual {
  type: 'sharing';
  object: string;
  total: number;
  people: number;
}

export interface NumberLineVisual {
  type: 'number_line';
  start: number;
  end: number;
  jump: number;
}

export interface BlankVisual {
  type: 'blank';
}

export type VisualData =
  | AdditionVisual
  | SubtractionVisual
  | GroupsVisual
  | SharingVisual
  | NumberLineVisual
  | BlankVisual;

// ─── Animation types ───────────────────────────────────────────────────────

export type AnimationType = 'fadeIn' | 'slideUp' | 'popIn' | 'none';

// ─── Lesson step ───────────────────────────────────────────────────────────

export interface LessonStep {
  id: number;
  title: string;
  /** Full narration text read aloud by TTS */
  speech: string;
  /** Shorter on-screen caption (≤ 12 words) */
  subtitle: string;
  /** Milliseconds this step displays before auto-advancing */
  duration: number;
  visual: VisualData;
  animation: AnimationType;
}

// ─── Full lesson ───────────────────────────────────────────────────────────

export interface Lesson {
  title: string;
  topic: string;
  difficulty: 'beginner' | 'intermediate' | 'advanced';
  estimatedDuration: string;
  steps: LessonStep[];
  /** Final answer as a plain string, e.g. "8" */
  answer: string;
}

// ─── Player state ──────────────────────────────────────────────────────────

export type SpeedOption = 0.5 | 1 | 1.5 | 2;
export type PlayerStatus = 'idle' | 'loading' | 'playing' | 'paused' | 'ended' | 'error';

export interface PlayerState {
  lesson: Lesson | null;
  status: PlayerStatus;
  currentStepIndex: number;
  speed: SpeedOption;
  volume: number; // 0–1
}
