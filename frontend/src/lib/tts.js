// Browser Web Speech API for pronunciation TTS.
export function speak(text, lang = "en-US", rate = 0.95) {
  if (typeof window === "undefined" || !window.speechSynthesis) return;
  try {
    window.speechSynthesis.cancel();
    const u = new SpeechSynthesisUtterance(text);
    u.lang = lang;
    u.rate = rate;
    u.pitch = 1;
    window.speechSynthesis.speak(u);
  } catch (_) { /* noop */ }
}
