import { useState, useEffect, useRef, useCallback } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { getExplanation } from '../services/api';
import { useSpeech } from '../hooks/useSpeech';
import { isSpeechSupported } from '../utils/helpers';
import VisualArea from '../components/VisualArea';
import SubtitleArea from '../components/SubtitleArea';
import PlaybackControls from '../components/PlaybackControls';
import Button from '../components/Button';
import styles from './Learn.module.css';

export default function Learn() {
  const location = useLocation();
  const navigate = useNavigate();
  const question = location.state?.question || '';

  const [explanation, setExplanation] = useState(null);
  const [currentStep, setCurrentStep] = useState(0);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);
  const [subtitleText, setSubtitleText] = useState('');

  const {
    isPlaying,
    isPaused,
    rate,
    speak,
    pause,
    resume,
    stop,
    changeRate,
    restartCurrent,
  } = useSpeech();

  const autoAdvanceRef = useRef(false);

  useEffect(() => {
    if (!question) {
      navigate('/', { replace: true });
      return;
    }

    let cancelled = false;

    async function fetchExplanation() {
      try {
        setIsLoading(true);
        setError(null);
        const data = await getExplanation(question);
        if (!cancelled) {
          if (data.answer) {
            const numMatch = data.answer.match(/(\d+)/);
            const objMatch = data.answer.match(/\b(apples?|candies?|balls?|stars?|flowers?|pencils?|blocks?)\b/i);
            const answerVisual = numMatch
              ? { type: 'count', object: objMatch ? objMatch[1].toLowerCase().replace(/s$/, '') : 'apple', count: parseInt(numMatch[1], 10) }
              : { type: 'result' };
            data.steps.push({
              speech: data.answer,
              subtitle: data.answer,
              visual: answerVisual,
            });
          }
          setExplanation(data);
          setIsLoading(false);
        }
      } catch (err) {
        if (!cancelled) {
          setError(err.response?.data?.error || err.message || 'Failed to get explanation.');
          setIsLoading(false);
        }
      }
    }

    fetchExplanation();

    return () => {
      cancelled = true;
    };
  }, [question, navigate]);

  const goToStep = useCallback((index) => {
    stop();
    setCurrentStep(index);
  }, [stop]);

  const playStep = useCallback((stepIndex) => {
    if (!explanation) return;

    const step = explanation.steps[stepIndex];
    if (!step) return;

    setSubtitleText(step.subtitle);
    autoAdvanceRef.current = true;

    speak(step.speech, rate, () => {
      if (autoAdvanceRef.current && stepIndex < explanation.steps.length - 1) {
        const next = stepIndex + 1;
        setCurrentStep(next);
      }
    });
  }, [explanation, rate, speak]);

  useEffect(() => {
    if (explanation && !isLoading) {
      const timer = setTimeout(() => {
        playStep(currentStep);
      }, 300);
      return () => clearTimeout(timer);
    }
  }, [currentStep, explanation, isLoading]);

  function handlePlay() {
    if (isPaused) {
      resume();
      return;
    }
    playStep(currentStep);
  }

  function handlePause() {
    pause();
  }

  function handleReplay() {
    playStep(currentStep);
  }

  function handleNext() {
    if (!explanation) return;
    if (currentStep < explanation.steps.length - 1) {
      goToStep(currentStep + 1);
    }
  }

  function handlePrev() {
    if (currentStep > 0) {
      goToStep(currentStep - 1);
    }
  }

  function handleSpeedChange(newSpeed) {
    changeRate(newSpeed);
    if (!isPaused) {
      const step = explanation?.steps[currentStep];
      if (step) {
        restartCurrent(step.speech, newSpeed, () => {
          if (autoAdvanceRef.current && currentStep < explanation.steps.length - 1) {
            setCurrentStep(currentStep + 1);
          }
        });
      }
    }
  }

  function handleBack() {
    stop();
    navigate('/');
  }

  if (!question) {
    return null;
  }

  if (isLoading) {
    return (
      <div className={styles.page}>
        <div className={styles.loading}>
          <div className={styles.spinner} />
          <p>Getting your explanation...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className={styles.page}>
        <div className={styles.errorCard}>
          <h2>Something went wrong</h2>
          <p>{error}</p>
          <Button variant="primary" onClick={handleBack}>
            Try Again
          </Button>
        </div>
      </div>
    );
  }

  if (!explanation) return null;

  const currentVisual = explanation.steps[currentStep]?.visual || null;

  return (
    <div className={styles.page}>
      <div className={styles.topBar}>
        <button className={styles.backBtn} onClick={handleBack} aria-label="Go back">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor">
            <path d="M20 11H7.83l5.59-5.59L12 4l-8 8 8 8 1.41-1.41L7.83 13H20v-2z" />
          </svg>
          Back
        </button>
        <h1 className={styles.questionTitle}>{explanation.title || question}</h1>
        <div className={styles.spacer} />
      </div>

      <div className={styles.studio}>
        <div className={styles.visualSection}>
          <VisualArea
            visual={currentVisual}
            stepIndex={currentStep}
            totalSteps={explanation.steps.length}
          />
        </div>

        <div className={styles.subtitleSection}>
          <SubtitleArea text={subtitleText} visible={!!subtitleText} />
        </div>

        <div className={styles.controlsSection}>
          <PlaybackControls
            isPlaying={isPlaying}
            isPaused={isPaused}
            currentStep={currentStep}
            totalSteps={explanation.steps.length}
            speed={rate}
            onPlay={handlePlay}
            onPause={handlePause}
            onReplay={handleReplay}
            onNext={handleNext}
            onPrev={handlePrev}
            onSpeedChange={handleSpeedChange}
          />
        </div>
      </div>

      {!isSpeechSupported() && (
        <div className={styles.speechWarning}>
          Speech synthesis is not supported in this browser. Please use Chrome or Edge.
        </div>
      )}
    </div>
  );
}
