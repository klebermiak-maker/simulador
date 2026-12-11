let audioCtx: AudioContext | null = null;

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

export function playTone(
  type: 'click' | 'step' | 'badge' | 'block' | 'coin' | 'victory' | 'yearComplete',
  muted: boolean
): void {
  if (muted) return;
  const ctx = getAudioContext();
  if (!ctx) return;

  const now = ctx.currentTime;

  if (type === 'click') {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(520, now);
    osc.frequency.exponentialRampToValueAtTime(640, now + 0.06);
    gain.gain.setValueAtTime(0.06, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.07);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.08);
    return;
  }

  if (type === 'coin') {
    // Efeito clássico de moeda / estrela conquistada
    [987.77, 1318.51].forEach((freq, idx) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'square';
      const t = now + idx * 0.075;
      osc.frequency.setValueAtTime(freq, t);
      gain.gain.setValueAtTime(0.055, t);
      gain.gain.exponentialRampToValueAtTime(0.001, t + 0.22);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(t);
      osc.stop(t + 0.23);
    });
    return;
  }

  if (type === 'step') {
    [523.25, 659.25].forEach((freq, idx) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'triangle';
      const t = now + idx * 0.09;
      osc.frequency.setValueAtTime(freq, t);
      gain.gain.setValueAtTime(0.08, t);
      gain.gain.exponentialRampToValueAtTime(0.001, t + 0.16);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(t);
      osc.stop(t + 0.17);
    });
    return;
  }

  if (type === 'badge') {
    [523.25, 659.25, 783.99, 1046.5].forEach((freq, idx) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'triangle';
      const t = now + idx * 0.09;
      osc.frequency.setValueAtTime(freq, t);
      gain.gain.setValueAtTime(0.09, t);
      gain.gain.exponentialRampToValueAtTime(0.001, t + 0.24);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(t);
      osc.stop(t + 0.25);
    });
    return;
  }

  if (type === 'victory') {
    // Fanfarra alegre de conclusão de projeto criativo
    [523.25, 659.25, 783.99, 659.25, 1046.5].forEach((freq, idx) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = idx === 4 ? 'triangle' : 'sine';
      const t = now + idx * 0.095;
      const dur = idx === 4 ? 0.36 : 0.14;
      osc.frequency.setValueAtTime(freq, t);
      gain.gain.setValueAtTime(0.095, t);
      gain.gain.exponentialRampToValueAtTime(0.001, t + dur);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(t);
      osc.stop(t + dur + 0.02);
    });
    return;
  }

  if (type === 'yearComplete') {
    // Fanfarra festiva especial ao desbloquear todas as estrelas de um ano escolar
    const scheduleVoice = (
      freq: number,
      startOffset: number,
      duration: number,
      wave: OscillatorType,
      peakGain: number
    ) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      const t = now + startOffset;
      osc.type = wave;
      osc.frequency.setValueAtTime(freq, t);
      gain.gain.setValueAtTime(0.001, t);
      gain.gain.linearRampToValueAtTime(peakGain, t + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.001, t + duration);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(t);
      osc.stop(t + duration + 0.03);
    };

    // 1) Melodia principal triunfal em Dó maior (C5 -> E5 -> G5 -> C6 -> B5 -> C6 -> E6 -> G6)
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
      scheduleVoice(freq, offset, dur, 'triangle', 0.095);
      // Harmonia suave uma oitava abaixo para dar corpo festivo
      scheduleVoice(freq * 0.5, offset, dur, 'sine', 0.04);
    });

    // 2) Chuva de brilho de estrelas (arpejo agudo estilo sinos mágicos)
    const sparkles = [1046.5, 1318.51, 1567.98, 1975.53, 2093.0];
    sparkles.forEach((freq, idx) => {
      scheduleVoice(freq, 0.92 + idx * 0.065, 0.26, 'sine', 0.05);
    });

    // 3) Acorde final luminoso de conquista completa (C5 + E5 + G5 + C6)
    [523.25, 659.25, 783.99, 1046.5].forEach((freq) => {
      scheduleVoice(freq, 1.24, 0.72, 'triangle', 0.055);
    });
    return;
  }

  if (type === 'block') {
    [340, 260].forEach((freq, idx) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      const t = now + idx * 0.12;
      osc.frequency.setValueAtTime(freq, t);
      gain.gain.setValueAtTime(0.08, t);
      gain.gain.exponentialRampToValueAtTime(0.001, t + 0.18);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(t);
      osc.stop(t + 0.19);
    });
  }
}
