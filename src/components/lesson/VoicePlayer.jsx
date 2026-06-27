import { useEffect, useImperativeHandle, forwardRef, useRef, useState } from 'react';
import styles from './VoicePlayer.module.css';

/** Lists voices for the user's language, renders a <select> if > 1 available. */
function VoiceSelector({ selectedURI, onSelect, lang }) {
  const [voices, setVoices] = useState([]);

  useEffect(() => {
    function loadVoices() {
      const all = window.speechSynthesis?.getVoices() || [];
      const filtered = lang
        ? all.filter((v) => v.lang.startsWith(lang.split('-')[0]))
        : all;
      setVoices(filtered);
    }

    loadVoices();
    // Chrome fires onvoiceschanged; Firefox populates synchronously
    if (window.speechSynthesis) {
      window.speechSynthesis.onvoiceschanged = loadVoices;
    }
    return () => {
      if (window.speechSynthesis) window.speechSynthesis.onvoiceschanged = null;
    };
  }, [lang]);

  if (voices.length <= 1) return null;

  return (
    <div className={styles.voiceSelector}>
      <label htmlFor="voice-select" className={styles.voiceLabel}>
        Voice
      </label>
      <select
        id="voice-select"
        aria-label="Select voice"
        className={styles.voiceSelect}
        value={selectedURI || ''}
        onChange={(e) => onSelect(e.target.value || null)}
      >
        <option value="">Default</option>
        {voices.map((v) => (
          <option key={v.voiceURI} value={v.voiceURI}>
            {v.name} ({v.lang})
          </option>
        ))}
      </select>
    </div>
  );
}

/**
 * VoicePlayer
 *
 * Headless (renders only the optional VoiceSelector UI).
 *
 * Props:
 *   text       string
 *   rate       0.75 | 1 | 1.25 | 1.5        (default 1)
 *   pitch      0.8–1.2                       (default 1)
 *   volume     0–1                           (default 1)
 *   voiceURI   string | null                 (default null)
 *   onStart    () => void
 *   onEnd      () => void
 *   onError    (msg: string) => void
 *   onBoundary (event: SpeechSynthesisEvent) => void
 *   showVoiceSelector  boolean               (default false)
 *   lang       string                        (e.g. "en-US")
 *
 * Ref API (via useImperativeHandle):
 *   play(), pause(), resume(), replay()
 */
const VoicePlayer = forwardRef(function VoicePlayer(
  {
    text,
    rate = 1,
    pitch = 1,
    volume = 1,
    voiceURI = null,
    onStart,
    onEnd,
    onError,
    onBoundary,
    showVoiceSelector = false,
    lang = 'en',
  },
  ref
) {
  const utteranceRef = useRef(null);
  const [selectedURI, setSelectedURI] = useState(voiceURI);

  // Keep selectedURI in sync if the prop changes
  useEffect(() => {
    setSelectedURI(voiceURI);
  }, [voiceURI]);

  /** Resolve a SpeechSynthesisVoice from a URI string */
  function resolveVoice(uri) {
    if (!uri || !window.speechSynthesis) return null;
    return window.speechSynthesis.getVoices().find((v) => v.voiceURI === uri) || null;
  }

  /** Build and speak an utterance */
  function buildAndSpeak(t) {
    if (!window.speechSynthesis) {
      if (onError) onError('Speech synthesis is not supported in this browser.');
      if (onEnd) onEnd();
      return;
    }

    window.speechSynthesis.cancel();

    const utterance = new SpeechSynthesisUtterance(t);
    utterance.rate   = rate;
    utterance.pitch  = pitch;
    utterance.volume = volume;

    const voice = resolveVoice(selectedURI);
    if (voice) utterance.voice = voice;

    if (onStart)    utterance.onstart    = onStart;
    if (onEnd)      utterance.onend      = onEnd;
    if (onError)    utterance.onerror    = (e) => onError(`Speech error: ${e.error}`);
    if (onBoundary) utterance.onboundary = onBoundary;

    utteranceRef.current = utterance;
    window.speechSynthesis.speak(utterance);
  }

  useImperativeHandle(ref, () => ({
    play:   () => buildAndSpeak(text),
    pause:  () => window.speechSynthesis?.pause(),
    resume: () => window.speechSynthesis?.resume(),
    replay: () => {
      window.speechSynthesis?.cancel();
      if (utteranceRef.current) {
        window.speechSynthesis?.speak(utteranceRef.current);
      }
    },
  }));

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      window.speechSynthesis?.cancel();
    };
  }, []);

  if (!showVoiceSelector) return null;

  return (
    <VoiceSelector
      selectedURI={selectedURI}
      onSelect={setSelectedURI}
      lang={lang}
    />
  );
});

VoicePlayer.displayName = 'VoicePlayer';
export default VoicePlayer;
