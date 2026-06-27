# Milo — Architecture

## How to add a new visual type
1. Create `src/visuals/MyVisual.jsx` — accept `{ config, animationState }` props; use CSS classes from `visuals.module.css` (e.g. `styles.fadeRise`) keyed by `style={{ '--i': index }}` for staggered delays; export a pure SVG with `viewBox`, `role="img"`, and `aria-label`.
2. Import your component and add it to the `registry` object in `src/visuals/VisualRegistry.jsx` — e.g. `myVisual: MyVisual`. No other file needs touching.
3. In your lesson JSON step, set `"visual": { "type": "myVisual", "config": { ...fields your component reads } }` — unknown fields are safely ignored.

---

## How to add a new interaction type
* Create a new React sub-component inside `src/components/lesson/InteractionPanel.jsx` (e.g. `function MyInteraction({ prompt, onSubmit, disabled }) { ... }`).
* Add a case to the `switch (interaction.type)` block inside `renderInteraction()`, passing `...interaction`, `onSubmit`, and `disabled`.

---

## Step lifecycle (with useLessonTimeline)
1. **Trigger:** `currentStepIndex` changes → `startTimeline()` called → `animationState = "playing"`.
2. **Narration:** `VoicePlayer.play()` fires. `SubtitleBar` highlights words via `onboundary`. `InteractionPanel` is locked (`isInteractionLocked = true`).
3. **Unlock:** `VoicePlayer.onEnd` fires → `onNarrationEnd()` → `animationState = "done"`, `isInteractionLocked = false`.
4. **Validation:** User submits answer. `LessonPlayer` compares value to `expectedAction` (case-insensitive).
5. **Result:** Correct → `validationState = "success"`, advance after 1.5 s. Incorrect → `validationState = "error"`, user retries.
6. **Completion:** `currentStepIndex >= steps.length` → render `CompletionCard` with `lesson.summary` data.

---

## Project structure (src/)
```
src/
  visuals/            ← SVG visual engine (Feature 1 & 2)
    VisualRegistry.jsx
    AdditionVisual.jsx
    SubtractionVisual.jsx
    MultiplicationVisual.jsx
    DivisionVisual.jsx
    NumberLine.jsx
    FractionBar.jsx
    Coins.jsx
    Clock.jsx
    Shapes.jsx
    visuals.module.css
  hooks/
    useLessonTimeline.js  ← step animation lifecycle (Feature 3)
    useSpeech.js
  components/
    LoadingScreen.jsx     ← rotating messages loading UI (Feature 6)
    ErrorCard.jsx         ← friendly error UI (Feature 7)
    lesson/
      LessonPlayer.jsx    ← main orchestrator
      VoicePlayer.jsx     ← Web Speech API wrapper (Feature 5)
      SubtitleBar.jsx     ← karaoke highlighting (Feature 4)
      CompletionCard.jsx  ← lesson summary card (Feature 8)
      PlaybackControls.jsx← with high-contrast toggle (Feature 10)
      ProgressIndicator.jsx
      InteractionPanel.jsx
      VisualArea.jsx      ← legacy mock visual renderer (kept)
  pages/
    Home.jsx
    Learn.jsx             ← LoadingScreen + ErrorCard integrated
  mocks/
    lesson.json           ← includes summary field
```
