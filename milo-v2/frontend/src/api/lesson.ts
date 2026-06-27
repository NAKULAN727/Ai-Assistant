import type { Lesson } from '../types/lesson';

/**
 * Fetch a structured lesson from the Milo v2 backend.
 *
 * @param question  — raw question string from the user, e.g. "What is 3 + 5?"
 * @returns         — fully typed Lesson object
 * @throws          — Error with a user-friendly message on any failure
 */
export async function fetchLesson(question: string): Promise<Lesson> {
  const response = await fetch('/api/lesson', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ question: question.trim() }),
  });

  if (!response.ok) {
    // Try to extract error message from backend JSON response
    let message = `Request failed (${response.status})`;
    try {
      const body = await response.json() as { error?: string };
      if (body.error) message = body.error;
    } catch {
      // ignore parse error, use status code message
    }
    throw new Error(message);
  }

  const lesson = await response.json() as Lesson;

  // Runtime shape guard — ensures the AI returned what we expect
  if (!lesson.steps || !Array.isArray(lesson.steps) || lesson.steps.length === 0) {
    throw new Error('Invalid lesson structure received from AI.');
  }

  return lesson;
}
