/**
 * Lightweight Web Speech API helper (zero dependencies, works offline).
 * Used for Spell Bee word dictation and Science diagram labels.
 */

export function isSpeechSupported(): boolean {
  return typeof window !== 'undefined' && 'speechSynthesis' in window;
}

function pickEnglishVoice(voices: SpeechSynthesisVoice[]): SpeechSynthesisVoice | null {
  if (!voices.length) return null;
  return (
    voices.find((v) => /^en-IN$/i.test(v.lang)) ??
    voices.find((v) => /^en-GB$/i.test(v.lang)) ??
    voices.find((v) => /^en-US$/i.test(v.lang)) ??
    voices.find((v) => /^en/i.test(v.lang)) ??
    null
  );
}

export function speakText(text: string, opts?: { rate?: number }): void {
  if (!isSpeechSupported()) return;
  const cleaned = text.trim();
  if (!cleaned) return;

  const synth = window.speechSynthesis;
  synth.cancel();

  const utterance = new SpeechSynthesisUtterance(cleaned);
  utterance.lang = 'en-IN';
  utterance.rate = opts?.rate ?? 0.85;
  utterance.pitch = 1;

  const voice = pickEnglishVoice(synth.getVoices());
  if (voice) {
    utterance.voice = voice;
    utterance.lang = voice.lang;
  }

  synth.speak(utterance);
}

export function stopSpeech(): void {
  if (!isSpeechSupported()) return;
  window.speechSynthesis.cancel();
}
