import { useState, useRef, useCallback, useEffect } from 'react';

export function useSpeech() {
  const [isPlaying, setIsPlaying] = useState(false);
  const [isPaused, setIsPaused] = useState(false);
  const [rate, setRate] = useState(1);
  const utteranceRef = useRef(null);
  const currentTextRef = useRef('');
  const onEndRef = useRef(null);

  const speak = useCallback((text, speed = 1, onEnd) => {
    window.speechSynthesis.cancel();

    currentTextRef.current = text;
    onEndRef.current = onEnd;

    const utterance = new SpeechSynthesisUtterance(text);
    utterance.rate = speed;
    utterance.pitch = 1;
    utterance.volume = 1;
    utterance.lang = 'en-US';

    utterance.onstart = () => {
      setIsPlaying(true);
      setIsPaused(false);
    };

    utterance.onend = () => {
      setIsPlaying(false);
      setIsPaused(false);
      if (onEndRef.current) {
        const cb = onEndRef.current;
        onEndRef.current = null;
        cb();
      }
    };

    utterance.onerror = (e) => {
      if (e.error !== 'canceled' && e.error !== 'interrupted') {
        setIsPlaying(false);
        setIsPaused(false);
        if (onEndRef.current) {
          const cb = onEndRef.current;
          onEndRef.current = null;
          cb();
        }
      }
    };

    utteranceRef.current = utterance;
    window.speechSynthesis.speak(utterance);
  }, []);

  const pause = useCallback(() => {
    window.speechSynthesis.pause();
    setIsPaused(true);
  }, []);

  const resume = useCallback(() => {
    window.speechSynthesis.resume();
    setIsPaused(false);
  }, []);

  const stop = useCallback(() => {
    window.speechSynthesis.cancel();
    setIsPlaying(false);
    setIsPaused(false);
    onEndRef.current = null;
  }, []);

  const changeRate = useCallback((newRate) => {
    setRate(newRate);
  }, []);

  const restartCurrent = useCallback((text, speed, onEnd) => {
    if (text) {
      speak(text, speed, onEnd);
    }
  }, [speak]);

  useEffect(() => {
    return () => {
      window.speechSynthesis.cancel();
    };
  }, []);

  return {
    isPlaying,
    isPaused,
    rate,
    speak,
    pause,
    resume,
    stop,
    changeRate,
    restartCurrent,
    currentTextRef,
  };
}
