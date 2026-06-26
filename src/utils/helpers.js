export function classNames(...args) {
  return args.filter(Boolean).join(' ');
}

export function formatQuestion(question) {
  return question.trim().replace(/\s+/g, ' ');
}

export function isSpeechSupported() {
  return 'speechSynthesis' in window;
}
