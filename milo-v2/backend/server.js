/**
 * Milo v2 — Backend
 * POST /api/lesson  →  returns structured Lesson JSON (no markdown, no prose)
 *
 * The entire teaching logic lives in the AI prompt. The frontend is 100%
 * data-driven and contains zero hardcoded math knowledge.
 */

import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';

// Load .env from the project root (two levels up from /backend)
dotenv.config({ path: join(dirname(fileURLToPath(import.meta.url)), '..', '..', '.env') });

const app = express();
const PORT = process.env.PORT_V2 || 3002;

app.use(cors());
app.use(express.json());

// ─── Mistral config ────────────────────────────────────────────────────────
const MISTRAL_API_KEY = process.env.MISTRAL_API_KEY;
const MISTRAL_API_URL = 'https://api.mistral.ai/v1/chat/completions';

// ─── System prompt ─────────────────────────────────────────────────────────
const SYSTEM_PROMPT = `You are a patient, warm, and encouraging math teacher for children aged 6–10.
Your job is to generate a structured, auto-playing interactive math lesson in JSON format.

RULES — YOU MUST FOLLOW EVERY ONE:
1. Return ONLY valid JSON. No markdown. No preamble. No explanation. Nothing before or after the JSON object.
2. The lesson must have between 4 and 6 steps.
3. Steps must build progressively: introduce → demonstrate → count/work → reveal answer.
4. Each "speech" must be warm, simple, age-appropriate, max 2 sentences.
5. Each "subtitle" must be ≤ 12 words.
6. Each "duration" is the milliseconds the step auto-plays (3000–7000).
7. "answer" is the final plain-text answer (e.g. "8").
8. Use only these visual types: "addition", "subtraction", "groups", "sharing", "number_line", "blank".
9. Use "blank" for intro and outro steps with no visual.
10. For "addition": include "object" (string), "left" (number), "right" (number).
11. For "subtraction": include "object" (string), "total" (number), "remove" (number).
12. For "groups" (multiplication): include "object" (string), "groups" (number), "items" (number).
13. For "sharing" (division): include "object" (string), "total" (number), "people" (number).
14. For "number_line": include "start" (number), "end" (number), "jump" (number).
15. "animation" must be one of: "fadeIn", "slideUp", "popIn", "none".
16. "difficulty" must be one of: "beginner", "intermediate", "advanced".
17. Object names must be lowercase single words: "apple", "candy", "star", "ball", "book".

OUTPUT FORMAT (follow exactly):
{
  "title": "string",
  "topic": "string",
  "difficulty": "beginner" | "intermediate" | "advanced",
  "estimatedDuration": "string",
  "steps": [
    {
      "id": number,
      "title": "string",
      "speech": "string",
      "subtitle": "string",
      "duration": number,
      "visual": { ... },
      "animation": "fadeIn" | "slideUp" | "popIn" | "none"
    }
  ],
  "answer": "string"
}`;

// ─── Route: POST /api/lesson ───────────────────────────────────────────────
app.post('/api/lesson', async (req, res) => {
  try {
    const { question } = req.body;

    // Input validation
    if (!question || typeof question !== 'string' || question.trim().length === 0) {
      return res.status(400).json({ error: 'question is required.' });
    }

    if (!MISTRAL_API_KEY) {
      return res.status(500).json({ error: 'MISTRAL_API_KEY not configured.' });
    }

    // Call Mistral
    const response = await fetch(MISTRAL_API_URL, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${MISTRAL_API_KEY}`,
      },
      body: JSON.stringify({
        model: 'mistral-small-latest',
        messages: [
          { role: 'system', content: SYSTEM_PROMPT },
          {
            role: 'user',
            content: `Generate a complete lesson for this question: "${question.trim()}"`,
          },
        ],
        temperature: 0.3,
        max_tokens: 2500,
        response_format: { type: 'json_object' }, // force JSON mode on supporting models
      }),
    });

    if (!response.ok) {
      const err = await response.text();
      console.error('Mistral error:', response.status, err);
      return res.status(502).json({ error: 'AI service unavailable.' });
    }

    const data = await response.json();
    const raw = data.choices?.[0]?.message?.content;

    if (!raw) {
      return res.status(502).json({ error: 'Empty response from AI.' });
    }

    // Strip any accidental markdown fences
    const cleaned = raw
      .replace(/^```json\s*/i, '')
      .replace(/^```\s*/i, '')
      .replace(/```\s*$/i, '')
      .trim();

    let lesson;
    try {
      lesson = JSON.parse(cleaned);
    } catch (parseErr) {
      // Attempt to extract the first JSON object in case of extra text
      const match = cleaned.match(/\{[\s\S]*\}/);
      if (!match) {
        console.error('Could not parse AI response:', cleaned);
        return res.status(502).json({ error: 'AI returned malformed JSON.' });
      }
      lesson = JSON.parse(match[0]);
    }

    // Basic shape validation
    if (!lesson.steps || !Array.isArray(lesson.steps) || lesson.steps.length === 0) {
      return res.status(502).json({ error: 'AI returned invalid lesson structure.' });
    }

    res.json(lesson);
  } catch (err) {
    console.error('Server error:', err);
    res.status(500).json({ error: 'Internal server error.' });
  }
});

// ─── Health check ──────────────────────────────────────────────────────────
app.get('/health', (_req, res) => res.json({ status: 'ok', port: PORT }));

app.listen(PORT, () => {
  console.log(`Milo v2 backend running on http://localhost:${PORT}`);
});
