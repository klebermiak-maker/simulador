let lastSpokenText = '';

export function isSpeechSupported(): boolean {
  return (
    typeof window !== 'undefined' &&
    'speechSynthesis' in window &&
    typeof SpeechSynthesisUtterance !== 'undefined'
  );
}

function selectPtBrVoice(): SpeechSynthesisVoice | null {
  if (!isSpeechSupported()) return null;
  const voices = window.speechSynthesis.getVoices();
  if (!voices.length) return null;
  return (
    voices.find((v) => v.lang.toLowerCase() === 'pt-br') ||
    voices.find((v) => v.lang.toLowerCase().startsWith('pt')) ||
    null
  );
}

export function stopSpeech(): void {
  if (!isSpeechSupported()) return;
  try {
    window.speechSynthesis.cancel();
  } catch {
    // Ignora erros de síntese em ambientes sem driver de áudio
  }
}

export function speakPtBr(
  text: string,
  options?: { onStart?: () => void; onEnd?: () => void; rate?: number }
): boolean {
  const clean = text.trim();
  if (!clean || !isSpeechSupported()) {
    options?.onEnd?.();
    return false;
  }

  lastSpokenText = clean;

  try {
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(clean);
    utterance.lang = 'pt-BR';
    utterance.rate = options?.rate ?? 0.96;
    utterance.pitch = 1.02;

    const ptVoice = selectPtBrVoice();
    if (ptVoice) {
      utterance.voice = ptVoice;
    }

    utterance.onstart = () => options?.onStart?.();
    utterance.onend = () => options?.onEnd?.();
    utterance.onerror = () => options?.onEnd?.();

    window.speechSynthesis.speak(utterance);
    return true;
  } catch {
    options?.onEnd?.();
    return false;
  }
}

export function repeatLastSpeech(options?: {
  fallbackText?: string;
  onStart?: () => void;
  onEnd?: () => void;
}): boolean {
  const target = lastSpokenText || options?.fallbackText || '';
  if (!target) return false;
  return speakPtBr(target, options);
}
