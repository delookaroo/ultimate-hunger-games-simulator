// Synthesized Web Audio API sound effects engine (zero external audio dependencies)
// Persists mute & volume preferences in localStorage and gracefully handles autoplay restrictions.

export type SoundCue =
  | 'cannon'
  | 'horn'
  | 'event_alarm'
  | 'blood_moon'
  | 'spotlight'
  | 'parachute'
  | 'victory'
  | 'gamemaker'
  | 'tick';

const SOUND_ENABLED_KEY = 'uhg_sound_enabled_v1';
const SOUND_VOLUME_KEY = 'uhg_sound_volume_v1';

class ArenaSoundEngine {
  private ctx: AudioContext | null = null;
  private enabled: boolean;
  private volume: number;

  constructor() {
    let savedEnabled = true;
    let savedVolume = 0.55;
    try {
      const rawEnabled = window.localStorage.getItem(SOUND_ENABLED_KEY);
      if (rawEnabled !== null) savedEnabled = rawEnabled === 'true';
      const rawVol = window.localStorage.getItem(SOUND_VOLUME_KEY);
      if (rawVol !== null) {
        const parsed = parseFloat(rawVol);
        if (!Number.isNaN(parsed)) savedVolume = Math.max(0, Math.min(1, parsed));
      }
    } catch {
      // Ignore storage errors in restricted environments
    }
    this.enabled = savedEnabled;
    this.volume = savedVolume;
  }

  public isEnabled(): boolean {
    return this.enabled;
  }

  public getVolume(): number {
    return this.volume;
  }

  public setEnabled(next: boolean): void {
    this.enabled = next;
    try {
      window.localStorage.setItem(SOUND_ENABLED_KEY, String(next));
    } catch {
      // ignore
    }
  }

  public setVolume(next: number): void {
    this.volume = Math.max(0, Math.min(1, next));
    try {
      window.localStorage.setItem(SOUND_VOLUME_KEY, String(this.volume));
    } catch {
      // ignore
    }
  }

  private getContext(): AudioContext | null {
    if (typeof window === 'undefined') return null;
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return null;
    if (!this.ctx) {
      this.ctx = new AudioCtx();
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  private createNoiseBuffer(ctx: AudioContext, durationSec: number): AudioBuffer {
    const sampleRate = ctx.sampleRate;
    const length = Math.max(1, Math.floor(sampleRate * durationSec));
    const buffer = ctx.createBuffer(1, length, sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < length; i++) {
      data[i] = Math.random() * 2 - 1;
    }
    return buffer;
  }

  public play(cue: SoundCue, count = 1): void {
    if (!this.enabled || this.volume <= 0.001) return;
    const ctx = this.getContext();
    if (!ctx) return;

    const now = ctx.currentTime + 0.01;
    const masterGain = ctx.createGain();
    masterGain.gain.setValueAtTime(this.volume, now);
    masterGain.connect(ctx.destination);

    switch (cue) {
      case 'cannon': {
        const shots = Math.max(1, Math.min(5, count));
        for (let i = 0; i < shots; i++) {
          this.scheduleCannonBoom(ctx, masterGain, now + i * 0.42);
        }
        break;
      }
      case 'horn':
        this.scheduleArenaHorn(ctx, masterGain, now);
        break;
      case 'event_alarm':
        this.scheduleEventAlarm(ctx, masterGain, now);
        break;
      case 'blood_moon':
        this.scheduleBloodMoon(ctx, masterGain, now);
        break;
      case 'spotlight':
      case 'parachute':
        this.scheduleCapitolChime(ctx, masterGain, now, cue === 'spotlight');
        break;
      case 'victory':
        this.scheduleVictoryFanfare(ctx, masterGain, now);
        break;
      case 'gamemaker':
        this.scheduleGamemakerCue(ctx, masterGain, now);
        break;
      case 'tick':
        this.scheduleSoftTick(ctx, masterGain, now);
        break;
    }
  }

  private scheduleCannonBoom(ctx: AudioContext, dest: AudioNode, t: number): void {
    // Low sub-bass punch
    const osc = ctx.createOscillator();
    const oscGain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(105, t);
    osc.frequency.exponentialRampToValueAtTime(28, t + 0.55);
    oscGain.gain.setValueAtTime(0.001, t);
    oscGain.gain.linearRampToValueAtTime(0.85, t + 0.015);
    oscGain.gain.exponentialRampToValueAtTime(0.001, t + 0.85);
    osc.connect(oscGain).connect(dest);
    osc.start(t);
    osc.stop(t + 0.9);

    // Filtered distant thunder/blast noise tail
    const noise = ctx.createBufferSource();
    noise.buffer = this.createNoiseBuffer(ctx, 1.0);
    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(420, t);
    filter.frequency.exponentialRampToValueAtTime(90, t + 0.85);
    const nGain = ctx.createGain();
    nGain.gain.setValueAtTime(0.001, t);
    nGain.gain.linearRampToValueAtTime(0.6, t + 0.02);
    nGain.gain.exponentialRampToValueAtTime(0.001, t + 0.95);
    noise.connect(filter).connect(nGain).connect(dest);
    noise.start(t);
    noise.stop(t + 1.0);
  }

  private scheduleArenaHorn(ctx: AudioContext, dest: AudioNode, t: number): void {
    const freqs = [146.83, 220.0, 293.66]; // D3, A3, D4 brassy chord
    freqs.forEach((f, idx) => {
      const osc = ctx.createOscillator();
      const filter = ctx.createBiquadFilter();
      const gain = ctx.createGain();
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(f * 0.985, t);
      osc.frequency.linearRampToValueAtTime(f, t + 0.14);
      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(900, t);
      filter.frequency.linearRampToValueAtTime(520, t + 1.1);
      const peak = idx === 0 ? 0.28 : 0.18;
      gain.gain.setValueAtTime(0.001, t);
      gain.gain.linearRampToValueAtTime(peak, t + 0.16);
      gain.gain.setValueAtTime(peak * 0.85, t + 0.72);
      gain.gain.exponentialRampToValueAtTime(0.001, t + 1.25);
      osc.connect(filter).connect(gain).connect(dest);
      osc.start(t);
      osc.stop(t + 1.3);
    });
  }

  private scheduleEventAlarm(ctx: AudioContext, dest: AudioNode, t: number): void {
    // Tense two-pulse minor warning horn
    for (let i = 0; i < 2; i++) {
      const start = t + i * 0.28;
      const osc = ctx.createOscillator();
      const filter = ctx.createBiquadFilter();
      const gain = ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(i === 0 ? 311.13 : 277.18, start); // Eb4 -> C#4
      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(1100, start);
      gain.gain.setValueAtTime(0.001, start);
      gain.gain.linearRampToValueAtTime(0.32, start + 0.04);
      gain.gain.exponentialRampToValueAtTime(0.001, start + 0.34);
      osc.connect(filter).connect(gain).connect(dest);
      osc.start(start);
      osc.stop(start + 0.38);
    }
  }

  private scheduleBloodMoon(ctx: AudioContext, dest: AudioNode, t: number): void {
    // Deep eerie dissonant crimson drone + distant wolf-like pitch glide
    const droneFreqs = [82.41, 87.31, 123.47]; // E2, F2, B2 ominous tritone/semitone
    droneFreqs.forEach((f) => {
      const osc = ctx.createOscillator();
      const filter = ctx.createBiquadFilter();
      const gain = ctx.createGain();
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(f, t);
      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(340, t);
      gain.gain.setValueAtTime(0.001, t);
      gain.gain.linearRampToValueAtTime(0.16, t + 0.35);
      gain.gain.exponentialRampToValueAtTime(0.001, t + 1.75);
      osc.connect(filter).connect(gain).connect(dest);
      osc.start(t);
      osc.stop(t + 1.8);
    });

    const howl = ctx.createOscillator();
    const howlGain = ctx.createGain();
    howl.type = 'sine';
    howl.frequency.setValueAtTime(280, t + 0.15);
    howl.frequency.exponentialRampToValueAtTime(440, t + 0.65);
    howl.frequency.exponentialRampToValueAtTime(240, t + 1.45);
    howlGain.gain.setValueAtTime(0.001, t + 0.15);
    howlGain.gain.linearRampToValueAtTime(0.14, t + 0.5);
    howlGain.gain.exponentialRampToValueAtTime(0.001, t + 1.5);
    howl.connect(howlGain).connect(dest);
    howl.start(t + 0.15);
    howl.stop(t + 1.55);
  }

  private scheduleCapitolChime(
    ctx: AudioContext,
    dest: AudioNode,
    t: number,
    bright: boolean
  ): void {
    const notes = bright ? [587.33, 880.0, 1174.66] : [523.25, 659.25, 783.99];
    notes.forEach((f, idx) => {
      const start = t + idx * 0.085;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(f, start);
      gain.gain.setValueAtTime(0.001, start);
      gain.gain.linearRampToValueAtTime(0.16, start + 0.015);
      gain.gain.exponentialRampToValueAtTime(0.001, start + 0.42);
      osc.connect(gain).connect(dest);
      osc.start(start);
      osc.stop(start + 0.45);
    });
  }

  private scheduleVictoryFanfare(ctx: AudioContext, dest: AudioNode, t: number): void {
    // 4-note triumphant brass progression (D4 -> F#4 -> A4 -> D5)
    const seq = [
      { f: 293.66, delay: 0, dur: 0.25 },
      { f: 369.99, delay: 0.2, dur: 0.25 },
      { f: 440.0, delay: 0.4, dur: 0.25 },
      { f: 587.33, delay: 0.62, dur: 0.95 },
    ];
    for (const n of seq) {
      const start = t + n.delay;
      const osc = ctx.createOscillator();
      const filter = ctx.createBiquadFilter();
      const gain = ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(n.f, start);
      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(1600, start);
      gain.gain.setValueAtTime(0.001, start);
      gain.gain.linearRampToValueAtTime(0.24, start + 0.03);
      gain.gain.exponentialRampToValueAtTime(0.001, start + n.dur);
      osc.connect(filter).connect(gain).connect(dest);
      osc.start(start);
      osc.stop(start + n.dur + 0.05);
    }
  }

  private scheduleGamemakerCue(ctx: AudioContext, dest: AudioNode, t: number): void {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(440, t);
    osc.frequency.exponentialRampToValueAtTime(660, t + 0.14);
    gain.gain.setValueAtTime(0.001, t);
    gain.gain.linearRampToValueAtTime(0.18, t + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.001, t + 0.25);
    osc.connect(gain).connect(dest);
    osc.start(t);
    osc.stop(t + 0.28);
  }

  private scheduleSoftTick(ctx: AudioContext, dest: AudioNode, t: number): void {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(520, t);
    osc.frequency.exponentialRampToValueAtTime(360, t + 0.05);
    gain.gain.setValueAtTime(0.001, t);
    gain.gain.linearRampToValueAtTime(0.09, t + 0.006);
    gain.gain.exponentialRampToValueAtTime(0.001, t + 0.06);
    osc.connect(gain).connect(dest);
    osc.start(t);
    osc.stop(t + 0.07);
  }
}

export const soundEngine = new ArenaSoundEngine();
