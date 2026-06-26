import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import Logo from '../components/Logo';
import InputBox from '../components/InputBox';
import Button from '../components/Button';
import styles from './Home.module.css';

export default function Home() {
  const [question, setQuestion] = useState('');
  const navigate = useNavigate();

  function handleSubmit() {
    const q = question.trim();
    if (!q) return;
    navigate('/learn', { state: { question: q } });
  }

  function handleKeyDown(e) {
    if (e.key === 'Enter') {
      handleSubmit();
    }
  }

  return (
    <div className={styles.page}>
      <div className={styles.container}>
        <div className={styles.logo}>
          <Logo size={72} />
        </div>

        <h1 className={styles.title}>
          Adaptive Math<br />Learning Assistant
        </h1>

        <p className={styles.subtitle}>
          Ask any basic mathematics question.
        </p>

        <div className={styles.inputRow}>
          <InputBox
            value={question}
            onChange={(e) => setQuestion(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="e.g. Explain 3 × 4"
          />
        </div>

        <Button
          variant="primary"
          size="lg"
          onClick={handleSubmit}
          disabled={!question.trim()}
        >
          Explain
        </Button>
      </div>
    </div>
  );
}
