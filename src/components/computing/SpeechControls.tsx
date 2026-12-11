import React, { useEffect, useState } from 'react';
import { RotateCcw, Square, Volume2 } from 'lucide-react';
import { isSpeechSupported, speakPtBr, stopSpeech } from '../../utils/speechPtBr';

interface SpeechControlsProps {
  text: string;
  compact?: boolean;
  uppercase?: boolean;
}

export const SpeechControls: React.FC<SpeechControlsProps> = ({
  text,
  compact = false,
  uppercase = false,
}) => {
  const [speaking, setSpeaking] = useState(false);
  const [statusMessage, setStatusMessage] = useState('');
  const [speechError, setSpeechError] = useState(false);
  const supported = isSpeechSupported();

  useEffect(() => {
    return () => {
      stopSpeech();
    };
  }, [text]);

  if (!supported) {
    return (
      <p
        role="status"
        className="rounded-lg border border-amber-200 bg-amber-50 px-3 py-2 text-xs font-semibold text-amber-950"
      >
        Leitura em voz alta (pt-BR) indisponível neste navegador. Use o leitor de tela do aparelho.
      </p>
    );
  }

  const handlePlay = (isRepeat: boolean) => {
    setSpeechError(false);
    const ok = speakPtBr(text, {
      onStart: () => {
        setSpeaking(true);
        setStatusMessage(isRepeat ? 'Repetindo leitura em português.' : 'Lendo instrução em português.');
      },
      onEnd: () => {
        setSpeaking(false);
        setStatusMessage('Leitura finalizada.');
      },
    });
    if (!ok) {
      setSpeechError(true);
      setStatusMessage('Não foi possível iniciar a leitura em voz alta neste aparelho.');
    }
  };

  const handleStop = () => {
    stopSpeech();
    setSpeaking(false);
    setStatusMessage('Leitura interrompida.');
  };

  return (
    <div className="space-y-2">
      <div className="flex flex-wrap items-center gap-2" role="group" aria-label="Controles de leitura em voz">
        <button
          type="button"
          onClick={() => handlePlay(false)}
          className={`min-h-[44px] inline-flex items-center gap-1.5 rounded-lg border border-blue-700 bg-blue-700 text-white font-semibold hover:bg-blue-800 transition-colors whitespace-nowrap shrink-0 ${
            compact ? 'px-3 py-1.5 text-xs' : 'px-3.5 py-2 text-xs sm:text-sm'
          }`}
        >
          <Volume2 className="w-4 h-4 shrink-0" />
          <span>{uppercase ? 'OUVIR INSTRUÇÃO' : 'Ouvir instrução'}</span>
        </button>

        <button
          type="button"
          onClick={() => handlePlay(true)}
          className={`min-h-[44px] inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white text-slate-800 font-semibold hover:bg-slate-100 transition-colors whitespace-nowrap shrink-0 ${
            compact ? 'px-2.5 py-1.5 text-xs' : 'px-3 py-2 text-xs sm:text-sm'
          }`}
        >
          <RotateCcw className="w-3.5 h-3.5 shrink-0" />
          <span>{uppercase ? 'REPETIR' : 'Repetir'}</span>
        </button>

        <button
          type="button"
          onClick={handleStop}
          disabled={!speaking}
          className={`min-h-[44px] inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white text-slate-800 font-semibold hover:bg-slate-100 disabled:opacity-45 transition-colors whitespace-nowrap shrink-0 ${
            compact ? 'px-2.5 py-1.5 text-xs' : 'px-3 py-2 text-xs sm:text-sm'
          }`}
        >
          <Square className="w-3.5 h-3.5 shrink-0" />
          <span>{uppercase ? 'PARAR' : 'Parar'}</span>
        </button>

        <span className="sr-only" aria-live="polite">
          {statusMessage}
        </span>
      </div>

      {speechError && (
        <p role="alert" className="text-xs font-semibold text-amber-900 bg-amber-50 border border-amber-200 rounded-lg px-3 py-1.5">
          {statusMessage}
        </p>
      )}
    </div>
  );
};
