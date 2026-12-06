export const canSpeak = typeof window !== 'undefined' && 'speechSynthesis' in window

// Reads a sentence aloud in English (India)
export function speak(text) {
  if (!canSpeak || !text) return
  window.speechSynthesis.cancel() // stop anything still being read
  const utterance = new SpeechSynthesisUtterance(text)
  utterance.lang = 'en-IN'
  window.speechSynthesis.speak(utterance)
}

export function stopSpeaking() {
  if (canSpeak) window.speechSynthesis.cancel()
}