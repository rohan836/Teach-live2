let audioCtx: AudioContext | null = null;

function getCtx(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  if (!audioCtx) {
    const Ctx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!Ctx) return null;
    audioCtx = new Ctx();
  }
  if (audioCtx.state === 'suspended') {
    audioCtx.resume().catch(() => undefined);
  }
  return audioCtx;
}

function tone(freq: number, duration: number, type: OscillatorType = 'sine', gainVal = 0.05) {
  const ctx = getCtx();
  if (!ctx) return;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, ctx.currentTime);
  gain.gain.setValueAtTime(gainVal, ctx.currentTime);
  gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + duration);
  osc.connect(gain);
  gain.connect(ctx.destination);
  osc.start();
  osc.stop(ctx.currentTime + duration);
}

export const SoundFX = {
  click(enabled: boolean) {
    if (!enabled) return;
    tone(520, 0.045, 'triangle', 0.035);
  },
  success(enabled: boolean) {
    if (!enabled) return;
    tone(523.25, 0.11, 'sine', 0.055);
    setTimeout(() => tone(659.25, 0.13, 'sine', 0.055), 85);
    setTimeout(() => tone(783.99, 0.22, 'sine', 0.05), 175);
  },
  warn(enabled: boolean) {
    if (!enabled) return;
    tone(220, 0.16, 'sawtooth', 0.03);
    setTimeout(() => tone(185, 0.2, 'sawtooth', 0.028), 110);
  },
  tick(enabled: boolean) {
    if (!enabled) return;
    tone(740, 0.03, 'triangle', 0.025);
  },
};
