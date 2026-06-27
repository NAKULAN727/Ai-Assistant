/**
 * VoicePlayer
 *
 * Headless component — renders nothing to the DOM.
 * Wraps the browser SpeechSynthesis API and exposes an imperative ref handle.
 *
 * Ref API:
 *   play(text, speed, volume)  — cancel any ongoing speech then speak
 *   pause()                    — pause current utterance
 *   resume()                   — resume after pause
 *   cancel()                   — stop immediately
 */

import {
  forwardRef,
  useImperativeHandle,
  useRef,
  useEffect,
} from 'react';

export interface VoicePlayerHandle {
  play: (text: string, speed: number, volume: number) => void;
  pause: () => void;
  resume: () => void;
  cancel: () => void;
}

interface Props {
  /** Called when the current utterance finishes naturally */
  onEnd?: () => void;
}

export const VoicePlayer = forwardRef<VoicePlayerHandle, Props>(
  function VoicePlayer({ onEnd }, ref) {
    const utteranceRef = useRef<SpeechSynthesisUtterance | null>(null);

    /** Cancel any running speech and start a new utterance */
    function play(text: string, speed: number, volume: number) {
      if (!window.speechSynthesis) return;
      window.speechSynthesis.cancel();

      const utterance = new SpeechSynthesisUtterance(text);
      utterance.rate   = speed;
      utterance.volume = volume;
      utterance.pitch  = 1;

      utterance.onend = () => {
        onEnd?.();
      };

      utterance.onerror = (e) => {
        // Ignore cancelled/interrupted — those are expected during navigation
        if (e.error !== 'canceled' && e.error !== 'interrupted') {
          console.warn('[VoicePlayer] speech error:', e.error);
          onEnd?.(); // still fire onEnd so the player can advance
        }
      };

      utteranceRef.current = utterance;
      window.speechSynthesis.speak(utterance);
    }

    function pause() {
      window.speechSynthesis?.pause();
    }

    function resume() {
      window.speechSynthesis?.resume();
    }

    function cancel() {
      window.speechSynthesis?.cancel();
    }

    // Cancel speech on unmount to avoid stale narration
    useEffect(() => {
      return () => {
        window.speechSynthesis?.cancel();
      };
    }, []);

    useImperativeHandle(ref, () => ({ play, pause, resume, cancel }));

    return null; // headless
  }
);
