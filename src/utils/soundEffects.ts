export type SoundPackId = 'classico' | 'arcade' | 'espacial' | 'natureza';

export type SoundToneType =
  | 'click'
  | 'pop'
  | 'step'
  | 'success'
  | 'hint'
  | 'magic'
  | 'badge'
  | 'block'
  | 'coin'
  | 'victory'
  | 'yearComplete';

export interface SoundPackInfo {
  id: SoundPackId;
  label: string;
  shortLabel: string;
  description: string;
}

export const SOUND_PACK_STORAGE_KEY = 'chrome_kids_sound_pack_v1';

export const SOUND_PACKS: SoundPackInfo[] = [
  {
    id: 'classico',
    label: 'Clássico Escolar',
    shortLabel: 'Clássico',
    description: 'Notas alegres de marimba e moedas educativas.',
  },
  {
    id: 'arcade',
    label: 'Arcade Retrô 8-bit',
    shortLabel: 'Arcade',
    description: 'Efeitos divertidos de videogame clássico para acertos.',
  },
  {
    id: 'espacial',
    label: 'Espacial Mágico',
    shortLabel: 'Espacial',
    description: 'Sinos cristalinos e brilhos cósmicos nas missões.',
  },
  {
    id: 'natureza',
    label: 'Xilofone Suave',
    shortLabel: 'Suave',
    description: 'Tons calmos e delicados, ideais para foco e leitura.',
  },
];

let audioCtx: AudioContext | null = null;
let activeSoundPack: SoundPackId = loadSavedSoundPack();
let globalMuted = false;

export function isValidSoundPack(value: unknown): value is SoundPackId {
  return (
    value === 'classico' ||
    value === 'arcade' ||
    value === 'espacial' ||
    value === 'natureza'
  );
}

export function loadSavedSoundPack(): SoundPackId {
  if (typeof window === 'undefined') return 'classico';
  try {
    const raw = window.localStorage.getItem(SOUND_PACK_STORAGE_KEY);
    if (isValidSoundPack(raw)) return raw;
  } catch {
    // Ignora falhas de acesso ao localStorage
  }
  return 'classico';
}

export function saveSoundPack(pack: SoundPackId): void {
  activeSoundPack = pack;
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(SOUND_PACK_STORAGE_KEY, pack);
  } catch {
    // Ignora falhas de quota
  }
}

export function setActiveSoundPack(pack: SoundPackId): void {
  activeSoundPack = pack;
}

export function getActiveSoundPack(): SoundPackId {
  return activeSoundPack;
}

export function setGlobalMuted(muted: boolean): void {
  globalMuted = muted;
}

function getAudioContext(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  if (!audioCtx) {
    const AudioContextClass =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (AudioContextClass) {
      audioCtx = new AudioContextClass();
    }
  }
  if (audioCtx && audioCtx.state === 'suspended') {
    audioCtx.resume().catch(() => {});
  }
  return audioCtx;
}

interface PackVoiceProfile {
  leadWave: OscillatorType;
  accentWave: OscillatorType;
  softWave: OscillatorType;
  pitchMult: number;
  volumeMult: number;
}

const PACK_PROFILES: Record<SoundPackId, PackVoiceProfile> = {
  classico: {
    leadWave: 'triangle',
    accentWave: 'sine',
    softWave: 'sine',
    pitchMult: 1,
    volumeMult: 1,
  },
  arcade: {
    leadWave: 'square',
    accentWave: 'triangle',
    softWave: 'square',
    pitchMult: 1.06,
    volumeMult: 0.72,
  },
  espacial: {
    leadWave: 'sine',
    accentWave: 'triangle',
    softWave: 'sine',
    pitchMult: 1.18,
    volumeMult: 0.92,
  },
  natureza: {
    leadWave: 'sine',
    accentWave: 'sine',
    softWave: 'sine',
    pitchMult: 0.92,
    volumeMult: 0.8,
  },
};

export function playTone(
  type: SoundToneType,
  muted?: boolean,
  packOverride?: SoundPackId
): void {
  const isMuted = muted ?? globalMuted;
  if (isMuted) return;
  const ctx = getAudioContext();
  if (!ctx) return;

  const pack = packOverride ?? activeSoundPack;
  const profile = PACK_PROFILES[pack];
  const now = ctx.currentTime;

  const scheduleVoice = (
    freq: number,
    startOffset: number,
    duration: number,
    wave: OscillatorType,
    peakGain: number,
    endFreq?: number
  ) => {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    const t = now + startOffset;
    const adjustedFreq = Math.max(80, freq * profile.pitchMult);
    const adjustedGain = Math.min(0.14, peakGain * profile.volumeMult);

    osc.type = wave;
    osc.frequency.setValueAtTime(adjustedFreq, t);
    if (endFreq !== undefined) {
      osc.frequency.exponentialRampToValueAtTime(
        Math.max(80, endFreq * profile.pitchMult),
        t + duration
      );
    }

    gain.gain.setValueAtTime(0.001, t);
    gain.gain.linearRampToValueAtTime(adjustedGain, t + Math.min(0.018, duration * 0.25));
    gain.gain.exponentialRampToValueAtTime(0.001, t + duration);

    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(t);
    osc.stop(t + duration + 0.025);
  };

  if (type === 'click') {
    scheduleVoice(520, 0, 0.065, profile.softWave, 0.055, 640);
    return;
  }

  if (type === 'pop') {
    // Som tátil alegre ao encaixar blocos, pintar camadas ou abrir itens
    scheduleVoice(420, 0, 0.075, profile.accentWave, 0.07, 740);
    if (pack === 'espacial') {
      scheduleVoice(1180, 0.03, 0.09, 'sine', 0.035);
    }
    return;
  }

  if (type === 'coin') {
    // Efeito clássico de moeda / estrela conquistada
    const wave = pack === 'natureza' ? 'sine' : pack === 'arcade' ? 'square' : 'triangle';
    scheduleVoice(987.77, 0, 0.12, wave, 0.065);
    scheduleVoice(1318.51, 0.075, 0.24, wave, 0.07);
    if (pack === 'espacial') {
      scheduleVoice(1975.53, 0.13, 0.22, 'sine', 0.035);
    }
    return;
  }

  if (type === 'step') {
    [523.25, 659.25].forEach((freq, idx) => {
      scheduleVoice(freq, idx * 0.085, 0.16, profile.leadWave, 0.08);
    });
    return;
  }

  if (type === 'success') {
    // Acerto brilhante em atividades interativas e quizzes
    const notes =
      pack === 'arcade'
        ? [523.25, 659.25, 783.99, 1046.5]
        : pack === 'natureza'
          ? [523.25, 587.33, 783.99]
          : [587.33, 739.99, 880, 1174.66];
    notes.forEach((freq, idx) => {
      scheduleVoice(
        freq,
        idx * 0.075,
        idx === notes.length - 1 ? 0.28 : 0.14,
        profile.leadWave,
        0.085
      );
    });
    if (pack === 'espacial') {
      scheduleVoice(1760, 0.2, 0.26, 'sine', 0.04);
    }
    return;
  }

  if (type === 'magic') {
    // Arpejo mágico para gerar animações no Cine Kids e cenas no Estúdio SVG
    const arpeggio =
      pack === 'arcade'
        ? [523.25, 659.25, 783.99, 1046.5, 1318.51]
        : [523.25, 659.25, 783.99, 987.77, 1318.51, 1567.98];
    arpeggio.forEach((freq, idx) => {
      scheduleVoice(freq, idx * 0.055, 0.2, profile.accentWave, 0.065);
    });
    return;
  }

  if (type === 'hint') {
    // Aviso gentil e acolhedor quando a criança precisa tentar novamente
    scheduleVoice(440, 0, 0.11, profile.softWave, 0.065, 392);
    scheduleVoice(370, 0.11, 0.16, profile.softWave, 0.06, 330);
    return;
  }

  if (type === 'badge') {
    [523.25, 659.25, 783.99, 1046.5].forEach((freq, idx) => {
      scheduleVoice(freq, idx * 0.09, 0.24, profile.leadWave, 0.09);
      if (idx === 3) {
        scheduleVoice(659.25, idx * 0.09, 0.26, profile.softWave, 0.045);
      }
    });
    return;
  }

  if (type === 'victory') {
    // Fanfarra alegre de conclusão de projeto criativo
    [523.25, 659.25, 783.99, 659.25, 1046.5].forEach((freq, idx) => {
      const dur = idx === 4 ? 0.36 : 0.14;
      scheduleVoice(
        freq,
        idx * 0.095,
        dur,
        idx === 4 ? profile.leadWave : profile.accentWave,
        0.095
      );
    });
    return;
  }

  if (type === 'yearComplete') {
    // Fanfarra festiva especial ao desbloquear todas as estrelas de um ano escolar
    const melody: [number, number, number][] = [
      [523.25, 0.0, 0.14],
      [659.25, 0.11, 0.14],
      [783.99, 0.22, 0.16],
      [1046.5, 0.34, 0.22],
      [987.77, 0.52, 0.12],
      [1046.5, 0.63, 0.16],
      [1318.51, 0.78, 0.2],
      [1567.98, 0.96, 0.48],
    ];
    melody.forEach(([freq, offset, dur]) => {
      scheduleVoice(freq, offset, dur, profile.leadWave, 0.095);
      scheduleVoice(freq * 0.5, offset, dur, profile.softWave, 0.04);
    });

    const sparkles = [1046.5, 1318.51, 1567.98, 1975.53, 2093.0];
    sparkles.forEach((freq, idx) => {
      scheduleVoice(freq, 0.92 + idx * 0.065, 0.26, 'sine', 0.05);
    });

    [523.25, 659.25, 783.99, 1046.5].forEach((freq) => {
      scheduleVoice(freq, 1.24, 0.72, profile.leadWave, 0.055);
    });
    return;
  }

  if (type === 'block') {
    [340, 260].forEach((freq, idx) => {
      scheduleVoice(freq, idx * 0.12, 0.18, 'sine', 0.08);
    });
  }
}
