import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import Logo from '../components/Logo';
import styles from './Home.module.css';

// Floating particle decoration
function FloatingDot({ style }) {
  return <div className={styles.floatingDot} style={style} />;
}

const EXAMPLE_QUESTIONS = [
  'What is 3 + 5?',
  'Explain 4 × 6',
  'What is half of 10?',
  'What is 15 − 7?',
  'Show me 1/4 of a pizza',
];

export default function Home() {
  const [question, setQuestion] = useState('');
  const navigate = useNavigate();

  function handleSubmit() {
    const q = question.trim();
    if (!q) return;
    navigate('/learn', { state: { question: q } });
  }

  function handleKeyDown(e) {
    if (e.key === 'Enter') handleSubmit();
  }

  return (
    <div className={styles.page}>
      {/* Decorative background blobs */}
      <div className={styles.blobBlue} />
      <div className={styles.blobPurple} />
      <div className={styles.blobYellow} />

      {/* Floating particles */}
      {[
        { top: '10%', left: '8%', width: 12, height: 12, background: '#4A7CF7', animationDelay: '0s' },
        { top: '20%', right: '12%', width: 18, height: 18, background: '#7C3AED', animationDelay: '0.6s' },
        { top: '60%', left: '5%', width: 10, height: 10, background: '#22C55E', animationDelay: '1.2s' },
        { bottom: '25%', right: '8%', width: 14, height: 14, background: '#F59E0B', animationDelay: '0.3s' },
        { top: '75%', left: '15%', width: 8, height: 8, background: '#EC4899', animationDelay: '0.9s' },
        { top: '35%', right: '5%', width: 10, height: 10, background: '#06B6D4', animationDelay: '1.5s' },
      ].map((s, i) => <FloatingDot key={i} style={s} />)}

      <div className={styles.container}>
        {/* Hero section */}
        <div className={styles.hero}>
          <div className={styles.logoWrapper}>
            <Logo size={88} />
            <div className={styles.logoGlow} />
          </div>

          <div className={styles.badge}>
            <span>✨</span> Friendly AI Math Tutor
          </div>

          <h1 className={styles.title}>
            Hi, I'm{' '}
            <span className={styles.titleHighlight}>Milo!</span>
            <br />
            Let's learn math together 🎉
          </h1>

          <p className={styles.subtitle}>
            Ask me any math question. I'll guide you step-by-step with
            pictures, stories, and encouragement — never just answers!
          </p>
        </div>

        {/* Input card */}
        <div className={styles.card}>
          <div className={styles.cardLabel}>What would you like to learn today?</div>
          <div className={styles.inputRow}>
            <input
              id="question-input"
              type="text"
              className={styles.input}
              value={question}
              onChange={(e) => setQuestion(e.target.value)}
              onKeyDown={handleKeyDown}
              placeholder="e.g. What is 3 + 4?"
              autoComplete="off"
              spellCheck={false}
              autoFocus
            />
            <button
              id="explain-btn"
              className={styles.submitBtn}
              onClick={handleSubmit}
              disabled={!question.trim()}
            >
              <span>Ask Milo</span>
              <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor">
                <path d="M12 4l-1.41 1.41L16.17 11H4v2h12.17l-5.58 5.59L12 20l8-8z" />
              </svg>
            </button>
          </div>

          {/* Quick example pills */}
          <div className={styles.examplesSection}>
            <span className={styles.examplesLabel}>Try an example:</span>
            <div className={styles.pills}>
              {EXAMPLE_QUESTIONS.map((q) => (
                <button
                  key={q}
                  className={styles.pill}
                  onClick={() => {
                    setQuestion(q);
                    navigate('/learn', { state: { question: q } });
                  }}
                >
                  {q}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Feature cards row */}
        <div className={styles.features}>
          {[
            { emoji: '🎨', title: 'Visual Learning', desc: 'See every step with objects, number lines, and more' },
            { emoji: '🗣️', title: 'Milo Speaks', desc: "I'll narrate everything clearly at your pace" },
            { emoji: '⭐', title: 'Streak Rewards', desc: 'Earn stars for every correct answer you give' },
            { emoji: '🧩', title: 'Any Level', desc: 'Easy, medium, or advanced — Milo adjusts for you' },
          ].map((f) => (
            <div key={f.title} className={styles.featureCard}>
              <span className={styles.featureEmoji}>{f.emoji}</span>
              <h3 className={styles.featureTitle}>{f.title}</h3>
              <p className={styles.featureDesc}>{f.desc}</p>
            </div>
          ))}
        </div>

        <p className={styles.footer}>
          Built for curious minds ages 5–12 · Supports dyscalculia learners
        </p>
      </div>
    </div>
  );
}
