import { useState, useCallback, useRef } from 'react';
import { getExplanation } from '../services/api';

/**
 * useMiloSession
 *
 * Drives the live Mistral AI lesson flow.
 *
 * Responsibility:
 *  - Maintains conversation history (for multi-turn context).
 *  - Maintains adaptive session state (streaks, hints, etc.).
 *  - Transforms each Mistral step response into the lesson shape
 *    that LessonPlayer expects: { title, steps[], summary }.
 *  - Exposes submitAnswer() so LessonPlayer can report learner actions
 *    back to the AI for the next step.
 *
 * Returns:
 *  { lesson, isLoading, error, startLesson, submitAnswer, resetSession }
 */
export function useMiloSession() {
  const [lesson, setLesson] = useState(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState(null);

  // Conversation history sent to Mistral each turn
  const historyRef = useRef([]);

  // Adaptive session object updated from Mistral's session_update field
  const sessionRef = useRef({
    difficulty: 'easy',
    preferred_objects: 'apples',
    correct_streak: 0,
    mistake_streak: 0,
    hint_level: 0,
    mastered_concepts: [],
    last_mistake: null,
    celebration_history: [],
    interaction_complete: false,
    learner_action: null,
  });

  // The original question — kept for restarts
  const questionRef = useRef('');

  /**
   * Transform a single Mistral step response into one lesson step
   * compatible with LessonPlayer's step schema.
   */
  function mistralStepToLessonStep(data, stepId) {
    // Map Mistral visual types to VisualRegistry keys
    const typeMap = {
      objects:       'addition',   // fallback — actual type set below
      count:         'addition',
      addition:      'addition',
      subtraction:   'subtraction',
      multiplication:'multiplication',
      division:      'division',
      array:         'multiplication',
      number_line:   'numberLine',
      fraction:      'fractionBar',
      place_value:   'addition',   // not yet in registry — falls back gracefully
      clock:         'clock',
      bar_chart:     'addition',
      shapes:        'shapes',
      shape:         'shapes',
      coins:         'coins',
      money:         'coins',
      result:        'addition',
    };

    const rawType = data.visual?.type || 'addition';
    const visualType = typeMap[rawType] || rawType;

    // Build config from Mistral's visual fields
    const visualConfig = buildVisualConfig(rawType, data.visual || {});

    // Map Mistral's expectedAction into InteractionPanel's shape
    const interaction = buildInteraction(data);

    return {
      id: stepId,
      narration: [data.explanation, data.instruction].filter(Boolean).join(' '),
      visual: {
        type: visualType,
        config: visualConfig,
      },
      interaction,
      // Carry feedback text for the UI
      feedbackMessage: data.feedback?.message || null,
      celebration: data.celebration || null,
    };
  }

  /** Extract/normalise visual config from a Mistral visual block */
  function buildVisualConfig(type, visual) {
    const obj = visual.object || visual.objectType || 'apple';
    switch (type) {
      case 'addition':
      case 'objects':
      case 'count': {
        const groups = visual.groups || [];
        return { a: groups[0] || 3, b: groups[1] || 2, objectType: obj };
      }
      case 'subtraction':
        return {
          total: (visual.groups?.[0] || 5),
          remove: visual.remove?.length || 2,
          objectType: obj,
        };
      case 'multiplication':
      case 'array':
        return { groups: visual.rows || 3, perGroup: visual.cols || visual.columns || 4, objectType: obj };
      case 'division':
        return { total: visual.total || 12, divisor: visual.groups?.length || 3, objectType: obj };
      case 'number_line': {
        const nl = visual.number_line || visual;
        return { min: nl.start || 0, max: nl.end || 10, highlight: nl.highlight || [], jump: nl.jumps?.[0] || 0 };
      }
      case 'fraction':
        return { numerator: visual.numerator || visual.shaded || 1, denominator: visual.denominator || visual.total || 4 };
      case 'clock': {
        const c = visual.clock || visual;
        return { hours: c.hour || 3, minutes: c.minute || 0 };
      }
      case 'shapes':
      case 'shape':
        return { shape: visual.shape || 'circle', count: visual.count || 4 };
      case 'coins':
      case 'money': {
        const coins = visual.coins || [];
        return { values: coins.map((c) => c.value || 1), total: coins.reduce((s, c) => s + (c.value || 1) * (c.count || 1), 0) };
      }
      default:
        return visual;
    }
  }

  /** Build InteractionPanel-compatible interaction from Mistral step */
  function buildInteraction(data) {
    const ea = data.expectedAction || {};
    const action = ea.action || 'tap';

    if (action === 'tap') {
      return { type: 'tap', prompt: data.instruction || 'Tap to continue.', expectedAction: 'tap_group_0' };
    }
    if (action === 'count' || action === 'place' || action === 'build') {
      return {
        type: 'number_input',
        prompt: data.instruction || 'Enter your answer.',
        expectedAction: ea.expectedCount ?? 0,
      };
    }
    if (action === 'drag' || action === 'remove') {
      return {
        type: 'number_input',
        prompt: data.instruction || 'Enter your answer.',
        expectedAction: ea.expectedCount ?? 0,
      };
    }
    if (action === 'circle' || action === 'color') {
      return { type: 'tap', prompt: data.instruction || 'Tap your answer.', expectedAction: 'tap_group_0' };
    }
    if (action === 'jump') {
      return {
        type: 'number_input',
        prompt: data.instruction || 'Where do you land?',
        expectedAction: ea.expectedCount ?? 0,
      };
    }
    // Default fallback — multiple choice if options provided, else tap
    if (data.options?.length) {
      return {
        type: 'multiple_choice',
        prompt: data.instruction || 'Choose your answer.',
        options: data.options,
        expectedAction: data.options[0]?.id,
      };
    }
    return { type: 'tap', prompt: data.instruction || 'Tap to continue.', expectedAction: 'tap_group_0' };
  }

  /** Update session state from Mistral's session_update block */
  function applySessionUpdate(update) {
    if (!update) return;
    const s = sessionRef.current;
    sessionRef.current = {
      ...s,
      correct_streak:      update.correct_streak   ?? s.correct_streak,
      mistake_streak:      update.mistake_streak   ?? s.mistake_streak,
      hint_level:          update.hint_level       ?? s.hint_level,
      last_mistake:        update.last_mistake     ?? s.last_mistake,
      celebration_history: update.celebration_used
        ? [...s.celebration_history, update.celebration_used]
        : s.celebration_history,
      interaction_complete: false,
      learner_action:       null,
    };
  }

  /**
   * Start a brand-new lesson for the given question.
   * Calls the AI, builds the first step, sets lesson state.
   */
  const startLesson = useCallback(async (question) => {
    questionRef.current = question;
    historyRef.current = [];
    sessionRef.current = {
      difficulty: 'easy',
      preferred_objects: 'apples',
      correct_streak: 0,
      mistake_streak: 0,
      hint_level: 0,
      mastered_concepts: [],
      last_mistake: null,
      celebration_history: [],
      interaction_complete: false,
      learner_action: null,
    };

    setIsLoading(true);
    setError(null);
    setLesson(null);

    try {
      const data = await getExplanation({
        question,
        history: [],
        session: sessionRef.current,
      });

      applySessionUpdate(data.session_update);

      // Build narration string to push into history
      const narration = [data.explanation, data.instruction].filter(Boolean).join(' ');
      historyRef.current.push({ role: 'user', content: question });
      historyRef.current.push({ role: 'assistant', content: narration });

      const step = mistralStepToLessonStep(data, 'step-1');

      // If it's the final step (celebration + summary), build a summary
      const summary = data.summary
        ? {
            conceptLearned: typeof data.summary === 'string' ? data.summary : data.summary,
            answer: data.answer || null,
            skillsPracticed: [],
          }
        : null;

      setLesson({
        title: question,
        concept: data.concept || 'math',
        steps: [step],
        // summary added when AI sends final step
        summary,
        // Carry full last response so submitAnswer can reference it
        _lastResponse: data,
        _stepCount: data.total_steps || 3,
      });
    } catch (err) {
      console.error('[useMiloSession] startLesson error:', err);
      setError(err.message || 'Failed to start lesson.');
    } finally {
      setIsLoading(false);
    }
  }, []);

  /**
   * Submit the learner's answer for the current step and fetch the next step.
   *
   * @param {string|number} value  — the learner's answer
   * @param {boolean} isCorrect   — whether it matched expectedAction
   */
  const submitAnswer = useCallback(async (value, isCorrect) => {
    const question = questionRef.current;
    if (!question) return;

    // Update session to reflect the learner's action
    const session = {
      ...sessionRef.current,
      interaction_complete: true,
      learner_action: { value, isCorrect },
      correct_streak: isCorrect ? sessionRef.current.correct_streak + 1 : 0,
      mistake_streak: isCorrect ? 0 : sessionRef.current.mistake_streak + 1,
    };
    sessionRef.current = session;

    setIsLoading(true);
    setError(null);

    try {
      const userMessage = isCorrect
        ? `Learner answered correctly: ${value}. Please continue to the next step.`
        : `Learner answered incorrectly: ${value}. Please give a gentle hint and let them try again.`;

      const data = await getExplanation({
        question,
        history: historyRef.current,
        session,
        userMessage,
      });

      applySessionUpdate(data.session_update);

      const narration = [data.explanation, data.instruction].filter(Boolean).join(' ');
      historyRef.current.push({ role: 'user', content: userMessage });
      historyRef.current.push({ role: 'assistant', content: narration });

      const stepId = `step-${historyRef.current.length / 2}`;
      const newStep = mistralStepToLessonStep(data, stepId);

      // Check if this is the final summary step
      const isFinal = !!data.celebration && !!data.answer;

      const summary = isFinal
        ? {
            conceptLearned: typeof data.summary === 'string'
              ? data.summary
              : 'Great work on this lesson!',
            answer: data.answer || '',
            skillsPracticed: data.concept ? [data.concept] : [],
          }
        : null;

      setLesson((prev) => {
        if (!prev) return prev;
        if (isFinal) {
          // Append the final step and attach summary — LessonPlayer will show CompletionCard
          return {
            ...prev,
            steps: [...prev.steps, newStep],
            summary,
            _lastResponse: data,
          };
        }
        return {
          ...prev,
          steps: [...prev.steps, newStep],
          _lastResponse: data,
        };
      });
    } catch (err) {
      console.error('[useMiloSession] submitAnswer error:', err);
      setError(err.message || 'Failed to get next step.');
    } finally {
      setIsLoading(false);
    }
  }, []);

  /** Hard reset — go back to asking a new question */
  const resetSession = useCallback(() => {
    historyRef.current = [];
    sessionRef.current = {
      difficulty: 'easy',
      preferred_objects: 'apples',
      correct_streak: 0,
      mistake_streak: 0,
      hint_level: 0,
      mastered_concepts: [],
      last_mistake: null,
      celebration_history: [],
      interaction_complete: false,
      learner_action: null,
    };
    questionRef.current = '';
    setLesson(null);
    setError(null);
    setIsLoading(false);
  }, []);

  return { lesson, isLoading, error, startLesson, submitAnswer, resetSession };
}
