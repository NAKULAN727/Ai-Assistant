import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';

dotenv.config({ path: join(dirname(fileURLToPath(import.meta.url)), '..', '.env') });

const app = express();
const PORT = process.env.PORT || 3001;

app.use(cors());
app.use(express.json());

const MISTRAL_API_KEY = process.env.MISTRAL_API_KEY;
const MISTRAL_API_URL = 'https://api.mistral.ai/v1/chat/completions';

function buildPrompt(question) {
  return [
    {
      role: 'system',
      content: `You generate structured JSON for a math learning app designed for children and learners with dyscalculia.

Your primary goal is to make every quantity visible.

GENERAL RULES
- Never represent multiple objects with a single icon.
- Every counted item must appear individually.
- If the answer is 5 apples, the UI must display five separate apples.
- Never ask the student to imagine objects.
- Never compress objects into symbolic groups.
- The frontend will draw one object for every count you return.

SUPPORTED VISUAL TYPES

COUNTING
Return: { "type": "count", "object": "apple", "count": 5 }
The frontend renders: 🍎 🍎 🍎 🍎 🍎 (not one apple labeled "5")

ADDITION
Return: { "type": "addition", "object": "apple", "leftCount": 2, "rightCount": 3, "resultCount": 5 }
The frontend renders three rows: left apples, then +, then right apples, then =, then result apples.

SUBTRACTION
Return: { "type": "subtraction", "object": "apple", "startCount": 5, "removeCount": 2, "remainingCount": 3 }
The frontend shows all objects, then crosses out the removed ones.

MULTIPLICATION
Return: { "type": "multiplication", "object": "apple", "rows": 3, "columns": 4 }
The frontend renders 3 rows containing 4 individual apples each.

RESULT
Return: { "type": "result" }
Shows a celebration animation.

FRACTION
Return: { "type": "fraction", "numerator": 1, "denominator": 4 }
Shows a pizza with the fraction filled in.

MONEY
Return: { "type": "money", "coins": [{ "value": 1, "count": 3 }, { "value": 5, "count": 1 }] }
Shows individual coins.

SHAPE
Return: { "type": "shape", "shape": "circle", "label": "Circle" }

OBJECTS you can use: apples, candies, balls, stars, flowers, pencils, blocks

JSON FORMAT:
{
  "title": "Short descriptive title",
  "steps": [
    {
      "speech": "Text to narrate aloud (complete sentences)",
      "subtitle": "Shorter text shown on screen",
      "visual": { "type": "count", "object": "apple", "count": 5 }
    }
  ],
  "answer": "Final answer as a sentence (e.g. 'There is 1 apple remaining.')"
}

RULES:
- Every step must build on the previous.
- Use age-appropriate language.
- speech must be complete sentences for text-to-speech.
- subtitle can be shorter, highlighting key words.
- First step introduces the concept.
- For addition: first step shows leftCount, second shows rightCount, third shows combined.
- For subtraction: first step shows startCount, second shows removed items crossed out, third shows remainingCount.
- For multiplication: show the rows x columns grid.
- The LAST step must contain the final answer as a visual with the actual object count. For example, if the answer is "1 apple", the last step's visual should be {"type":"count","object":"apple","count":1}. Do NOT rely on the "answer" field alone — the final answer must also be a step.
- Return ONLY valid JSON. No markdown, no code fences, no extra text.`,
    },
    {
      role: 'user',
      content: `Explain this beginner math question step by step: ${question}`,
    },
  ];
}

app.post('/api/explain', async (req, res) => {
  try {
    const { question } = req.body;

    if (!question || typeof question !== 'string' || question.trim().length === 0) {
      return res.status(400).json({ error: 'Question is required.' });
    }

    if (!MISTRAL_API_KEY) {
      return res.status(500).json({ error: 'Mistral API key not configured. Set MISTRAL_API_KEY in .env' });
    }

    const response = await fetch(MISTRAL_API_URL, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${MISTRAL_API_KEY}`,
      },
      body: JSON.stringify({
        model: 'mistral-small-latest',
        messages: buildPrompt(question.trim()),
        temperature: 0.3,
        max_tokens: 2000,
      }),
    });

    if (!response.ok) {
      const errorText = await response.text();
      console.error('Mistral API error:', response.status, errorText);
      return res.status(502).json({ error: 'Failed to get explanation from AI.' });
    }

    const data = await response.json();
    const content = data.choices?.[0]?.message?.content;

    if (!content) {
      return res.status(502).json({ error: 'Empty response from AI.' });
    }

    const cleaned = content.replace(/```json\s*/gi, '').replace(/```\s*/g, '').trim();

    let parsed;
    try {
      parsed = JSON.parse(cleaned);
    } catch {
      console.error('Failed to parse AI response:', content);
      return res.status(502).json({ error: 'AI returned invalid JSON.' });
    }

    if (!parsed.title || !Array.isArray(parsed.steps) || parsed.steps.length === 0) {
      return res.status(502).json({ error: 'AI response missing required fields.' });
    }

    res.json(parsed);
  } catch (err) {
    console.error('Server error:', err);
    res.status(500).json({ error: 'Internal server error.' });
  }
});

app.listen(PORT, () => {
  console.log(`ACLC backend running on http://localhost:${PORT}`);
});
