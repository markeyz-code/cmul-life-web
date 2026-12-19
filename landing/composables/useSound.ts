export type SoundEvent = 'click' | 'step' | 'eat' | 'buzz' | 'quest' | 'tick';

let context: AudioContext | null = null;
let master: GainNode | null = null;
let noteTimer: ReturnType<typeof setInterval> | null = null;
let chirpTimer: ReturnType<typeof setInterval> | null = null;
let hornTimer: ReturnType<typeof setInterval> | null = null;
let lastStepAt = 0;

function ensureContext(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  if (context) {
    if (context.state === 'suspended') void context.resume();
    return context;
  }
  const Ctor = window.AudioContext || (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
  if (!Ctor) return null;
  context = new Ctor();
  master = context.createGain();
  master.gain.value = 0.72;
  master.connect(context.destination);
  return context;
}

function tone(frequency: number, duration: number, type: OscillatorType = 'sine', gain = 0.04, delay = 0): void {
  const ctx = ensureContext();
  if (!ctx || !master) return;
  const osc = ctx.createOscillator();
  const envelope = ctx.createGain();
  osc.type = type;
  osc.frequency.value = frequency;
  osc.connect(envelope);
  envelope.connect(master);
  const start = ctx.currentTime + delay;
  envelope.gain.setValueAtTime(0.0001, start);
  envelope.gain.linearRampToValueAtTime(gain, start + 0.012);
  envelope.gain.exponentialRampToValueAtTime(0.0001, start + duration);
  osc.start(start);
  osc.stop(start + duration + 0.03);
}

function stopAmbient(): void {
  if (noteTimer) clearInterval(noteTimer);
  if (chirpTimer) clearInterval(chirpTimer);
  if (hornTimer) clearInterval(hornTimer);
  noteTimer = null;
  chirpTimer = null;
  hornTimer = null;
}

function startAmbient(): void {
  stopAmbient();
  const notes = [261.63, 293.66, 329.63, 392.0, 440.0];
  noteTimer = setInterval(() => {
    const note = notes[Math.floor(Math.random() * notes.length)];
    tone(note, 0.65, 'sine', 0.022);
    if (Math.random() > 0.55) tone(note * 2, 0.3, 'sine', 0.008, 0.1);
  }, 750);

  chirpTimer = setInterval(() => {
    const base = 1550 + Math.random() * 500;
    tone(base, 0.08, 'sine', 0.018);
    tone(base * 1.22, 0.07, 'sine', 0.014, 0.11);
    tone(base * 0.94, 0.06, 'sine', 0.011, 0.21);
  }, 4000);

  hornTimer = setInterval(() => {
    tone(164, 0.32, 'sawtooth', 0.022);
    tone(208, 0.28, 'sawtooth', 0.017, 0.1);
  }, 16000);
}

export function useSound() {
  const enabled = useState<boolean>('cmul-life-sound-enabled', () => false);

  function toggleSound(): void {
    if (enabled.value) {
      enabled.value = false;
      stopAmbient();
      return;
    }
    const ctx = ensureContext();
    if (!ctx) return;
    enabled.value = true;
    void ctx.resume();
    startAmbient();
    tone(523.25, 0.12, 'sine', 0.03);
  }

  function play(event: SoundEvent): void {
    if (!enabled.value) return;
    const ctx = ensureContext();
    if (!ctx) return;
    if (event === 'step') {
      const now = performance.now();
      if (now - lastStepAt < 120) return;
      lastStepAt = now;
      tone(118, 0.035, 'triangle', 0.018);
      return;
    }
    if (event === 'click') {
      tone(760, 0.055, 'sine', 0.05);
      return;
    }
    if (event === 'buzz') {
      tone(128, 0.22, 'sawtooth', 0.05);
      tone(102, 0.22, 'sawtooth', 0.035, 0.03);
      return;
    }
    if (event === 'eat') {
      tone(240, 0.06, 'triangle', 0.04);
      tone(360, 0.08, 'triangle', 0.035, 0.07);
      return;
    }
    if (event === 'quest') {
      [523.25, 659.25, 783.99, 1046.5].forEach((note, index) => tone(note, 0.2, 'sine', 0.045, index * 0.09));
      return;
    }
    tone(1240, 0.02, 'sine', 0.025);
  }

  return { enabled, toggleSound, play };
}
