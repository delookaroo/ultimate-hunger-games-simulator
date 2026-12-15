// Synthesized Web Audio API sound effects + faint biome/weather ambient loop engine
// Zero external audio dependencies; persists mute, ambient, and volume settings in localStorage.

import { ArenaThemeId, PageKind, PageWeatherState } from './types';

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

export interface AmbientContext {
  pageKind: PageKind;
  arenaThemeId?: ArenaThemeId;
  activeWeather?: PageWeatherState;
}

const SOUND_ENABLED_KEY = 'uhg_sound_enabled_v1';
const AMBIENT_ENABLED_KEY = 'uhg_ambient_enabled_v1';
const SOUND_VOLUME_KEY = 'uhg_sound_volume_v1';

interface AmbientNodes {
  masterGain: GainNode;
  sources: (AudioScheduledSourceNode | OscillatorNode)[];
  intervalId: number | null;
}

class ArenaSoundEngine {
  private ctx: AudioContext | null = null;
  private enabled: boolean;
  private ambientEnabled: boolean;
  private volume: number;
  private ambientNodes: AmbientNodes | null = null;
  private lastAmbientKey: string | null = null;
  private lastAmbientContext: AmbientContext | null = null;

  constructor() {
    let savedEnabled = true;
    let savedAmbient = true;
    let savedVolume = 0.55;
    try {
      const rawEnabled = window.localStorage.getItem(SOUND_ENABLED_KEY);
      if (rawEnabled !== null) savedEnabled = rawEnabled === 'true';
      const rawAmb = window.localStorage.getItem(AMBIENT_ENABLED_KEY);
      if (rawAmb !== null) savedAmbient = rawAmb === 'true';
      const rawVol = window.localStorage.getItem(SOUND_VOLUME_KEY);
      if (rawVol !== null) {
        const parsed = parseFloat(rawVol);
        if (!Number.isNaN(parsed)) savedVolume = Math.max(0, Math.min(1, parsed));
      }
    } catch {
      // Ignore storage errors in restricted environments
    }
    this.enabled = savedEnabled;
    this.ambientEnabled = savedAmbient;
    this.volume = savedVolume;
  }

  public isEnabled(): boolean {
    return this.enabled;
  }

  public isAmbientEnabled(): boolean {
    return this.ambientEnabled;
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
    if (!next) {
      this.stopAmbient();
    } else if (this.ambientEnabled && this.lastAmbientContext) {
      this.setAmbientContext(this.lastAmbientContext, true);
    }
  }

  public setAmbientEnabled(next: boolean): void {
    this.ambientEnabled = next;
    try {
      window.localStorage.setItem(AMBIENT_ENABLED_KEY, String(next));
    } catch {
      // ignore
    }
    if (!next) {
      this.stopAmbient();
    } else if (this.enabled && this.lastAmbientContext) {
      this.setAmbientContext(this.lastAmbientContext, true);
    }
  }

  public setVolume(next: number): void {
    this.volume = Math.max(0, Math.min(1, next));
    try {
      window.localStorage.setItem(SOUND_VOLUME_KEY, String(this.volume));
    } catch {
      // ignore
    }
    if (this.ambientNodes && this.ctx) {
      this.ambientNodes.masterGain.gain.setTargetAtTime(
        this.volume * 0.14,
        this.ctx.currentTime,
        0.15
      );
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

  private createNoiseBuffer(
    ctx: AudioContext,
    durationSec: number,
    pinkish = false
  ): AudioBuffer {
    const sampleRate = ctx.sampleRate;
    const length = Math.max(1, Math.floor(sampleRate * durationSec));
    const buffer = ctx.createBuffer(1, length, sampleRate);
    const data = buffer.getChannelData(0);
    if (!pinkish) {
      for (let i = 0; i < length; i++) {
        data[i] = Math.random() * 2 - 1;
      }
      return buffer;
    }
    // Soft Paul Kellet pink noise approximation for gentle organic wind/rain/water
    let b0 = 0,
      b1 = 0,
      b2 = 0,
      b3 = 0,
      b4 = 0,
      b5 = 0,
      b6 = 0;
    for (let i = 0; i < length; i++) {
      const white = Math.random() * 2 - 1;
      b0 = 0.99886 * b0 + white * 0.0555179;
      b1 = 0.99332 * b1 + white * 0.0750759;
      b2 = 0.969 * b2 + white * 0.153852;
      b3 = 0.8665 * b3 + white * 0.3104856;
      b4 = 0.55 * b4 + white * 0.5329522;
      b5 = -0.7616 * b5 - white * 0.016898;
      data[i] = (b0 + b1 + b2 + b3 + b4 + b5 + b6 + white * 0.5362) * 0.11;
      b6 = white * 0.115926;
    }
    return buffer;
  }

  // ==================== FAINT AMBIENT LOOPS ====================

  public stopAmbient(): void {
    const nodes = this.ambientNodes;
    this.ambientNodes = null;
    this.lastAmbientKey = null;
    if (!nodes) return;
    if (nodes.intervalId !== null && typeof window !== 'undefined') {
      window.clearInterval(nodes.intervalId);
    }
    if (this.ctx) {
      const now = this.ctx.currentTime;
      try {
        nodes.masterGain.gain.cancelScheduledValues(now);
        nodes.masterGain.gain.setValueAtTime(nodes.masterGain.gain.value, now);
        nodes.masterGain.gain.linearRampToValueAtTime(0.0001, now + 0.35);
      } catch {
        // ignore
      }
      window.setTimeout(() => {
        for (const s of nodes.sources) {
          try {
            s.stop();
          } catch {
            // ignore already stopped
          }
        }
        try {
          nodes.masterGain.disconnect();
        } catch {
          // ignore
        }
      }, 420);
    } else {
      for (const s of nodes.sources) {
        try {
          s.stop();
        } catch {
          // ignore
        }
      }
    }
  }

  public setAmbientContext(ambient: AmbientContext | null, forceRestart = false): void {
    this.lastAmbientContext = ambient;
    if (!ambient || ambient.pageKind === 'results' || ambient.pageKind === 'training') {
      this.stopAmbient();
      return;
    }
    if (!this.enabled || !this.ambientEnabled || this.volume <= 0.001) {
      this.stopAmbient();
      return;
    }

    const theme = ambient.arenaThemeId ?? 'classic';
    const w = ambient.activeWeather;
    const key = [
      ambient.pageKind,
      theme,
      w?.isBloodMoon ? 'bm' : '',
      w?.isThunderstorm ? 'ts' : w?.isRaining ? 'rn' : '',
      w?.isFoggy ? 'fg' : '',
      w?.isHeatwave ? 'hw' : '',
      w?.isFreezingNight ? 'fr' : '',
      w?.hazardEventId ?? w?.hazardName ?? '',
    ].join('|');

    if (!forceRestart && key === this.lastAmbientKey && this.ambientNodes) {
      return;
    }

    const ctx = this.getContext();
    if (!ctx) return;

    this.stopAmbient();
    this.lastAmbientKey = key;

    const now = ctx.currentTime + 0.02;
    const masterGain = ctx.createGain();
    const targetLevel = this.volume * 0.14; // Deliberately faint atmospheric bed
    masterGain.gain.setValueAtTime(0.0001, now);
    masterGain.gain.linearRampToValueAtTime(targetLevel, now + 0.65);
    masterGain.connect(ctx.destination);

    const sources: (AudioScheduledSourceNode | OscillatorNode)[] = [];
    let intervalId: number | null = null;

    const addFilteredNoise = (
      freq: number,
      q: number,
      filterType: BiquadFilterType,
      gainVal: number,
      lfoRate = 0.12,
      lfoDepth = 0
    ) => {
      const src = ctx.createBufferSource();
      src.buffer = this.createNoiseBuffer(ctx, 4.0, true);
      src.loop = true;

      const filter = ctx.createBiquadFilter();
      filter.type = filterType;
      filter.frequency.setValueAtTime(freq, now);
      filter.Q.setValueAtTime(q, now);

      const g = ctx.createGain();
      g.gain.setValueAtTime(gainVal, now);

      if (lfoDepth > 0) {
        const lfo = ctx.createOscillator();
        const lfoGain = ctx.createGain();
        lfo.type = 'sine';
        lfo.frequency.setValueAtTime(lfoRate, now);
        lfoGain.gain.setValueAtTime(lfoDepth, now);
        lfo.connect(lfoGain).connect(filter.frequency);
        lfo.start(now);
        sources.push(lfo);
      }

      src.connect(filter).connect(g).connect(masterGain);
      src.start(now);
      sources.push(src);
    };

    const addSoftDrone = (
      freq: number,
      gainVal: number,
      type: OscillatorType = 'sine',
      filterFreq = 400
    ) => {
      const osc = ctx.createOscillator();
      const filter = ctx.createBiquadFilter();
      const g = ctx.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(freq, now);
      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(filterFreq, now);
      g.gain.setValueAtTime(gainVal, now);
      osc.connect(filter).connect(g).connect(masterGain);
      osc.start(now);
      sources.push(osc);
    };

    const isNight = ambient.pageKind === 'night';
    const isFallen = ambient.pageKind === 'fallen';
    const hazardLower = `${w?.hazardEventId ?? ''} ${w?.hazardName ?? ''}`.toLowerCase();

    if (isFallen) {
      // Somber hushed memorial air
      addSoftDrone(110, 0.14, 'sine', 260);
      addSoftDrone(164.81, 0.08, 'sine', 300);
      addFilteredNoise(240, 0.7, 'lowpass', 0.2);
    } else {
      // 1. Unique Biome Base Layer (Day vs Night)
      if (theme === 'desert') {
        // Arid canyon wind sweep
        addFilteredNoise(isNight ? 260 : 410, 2.2, 'bandpass', 0.45, 0.11, 140);
        addSoftDrone(isNight ? 98 : 130.8, 0.06, 'sine', 240);
      } else if (theme === 'tundra') {
        // High whistling glacial wind + icy crystalline shimmer
        addFilteredNoise(isNight ? 620 : 780, 3.0, 'bandpass', 0.42, 0.18, 220);
        addSoftDrone(isNight ? 220 : 293.66, 0.04, 'triangle', 520);
      } else if (theme === 'jungle') {
        // Thick humid canopy wash + living jungle pulse
        addFilteredNoise(isNight ? 520 : 720, 0.7, 'lowpass', 0.4, 0.15, 110);
        if (typeof window !== 'undefined') {
          intervalId = window.setInterval(() => {
            if (!this.ctx || !this.ambientNodes) return;
            const t = this.ctx.currentTime + 0.02;
            const osc = this.ctx.createOscillator();
            const g = this.ctx.createGain();
            osc.type = 'sine';
            if (isNight) {
              // Soft tropical cricket/frog pulse
              const base = 1650 + Math.random() * 450;
              osc.frequency.setValueAtTime(base, t);
              osc.frequency.exponentialRampToValueAtTime(base * 0.86, t + 0.12);
              g.gain.setValueAtTime(0.0001, t);
              g.gain.linearRampToValueAtTime(0.05, t + 0.02);
              g.gain.exponentialRampToValueAtTime(0.0001, t + 0.14);
            } else {
              // Distant rainforest bird call
              const base = 920 + Math.random() * 520;
              osc.frequency.setValueAtTime(base, t);
              osc.frequency.exponentialRampToValueAtTime(base * 1.28, t + 0.09);
              osc.frequency.exponentialRampToValueAtTime(base * 0.95, t + 0.22);
              g.gain.setValueAtTime(0.0001, t);
              g.gain.linearRampToValueAtTime(0.045, t + 0.04);
              g.gain.exponentialRampToValueAtTime(0.0001, t + 0.24);
            }
            osc.connect(g).connect(masterGain);
            osc.start(t);
            osc.stop(t + 0.28);
          }, isNight ? 1800 : 3200);
        }
      } else if (theme === 'ruins') {
        // Hollow echoing wind through concrete towers
        addFilteredNoise(isNight ? 210 : 310, 3.4, 'bandpass', 0.42, 0.09, 95);
        addSoftDrone(82.41, 0.08, 'triangle', 190);
        addSoftDrone(164.81, 0.04, 'sine', 280);
      } else {
        // Classic Temperate Arena: warm pine breeze (Day) / quiet crickets & night air (Night)
        addFilteredNoise(isNight ? 280 : 440, 1.1, 'bandpass', 0.36, 0.1, 80);
        if (typeof window !== 'undefined') {
          intervalId = window.setInterval(() => {
            if (!this.ctx || !this.ambientNodes) return;
            const t = this.ctx.currentTime + 0.02;
            const osc = this.ctx.createOscillator();
            const g = this.ctx.createGain();
            osc.type = 'sine';
            if (isNight) {
              const base = 2400 + Math.random() * 250;
              osc.frequency.setValueAtTime(base, t);
              g.gain.setValueAtTime(0.0001, t);
              g.gain.linearRampToValueAtTime(0.035, t + 0.015);
              g.gain.exponentialRampToValueAtTime(0.0001, t + 0.09);
            } else {
              const base = 1150 + Math.random() * 450;
              osc.frequency.setValueAtTime(base, t);
              osc.frequency.exponentialRampToValueAtTime(base * 1.16, t + 0.11);
              g.gain.setValueAtTime(0.0001, t);
              g.gain.linearRampToValueAtTime(0.035, t + 0.025);
              g.gain.exponentialRampToValueAtTime(0.0001, t + 0.15);
            }
            osc.connect(g).connect(masterGain);
            osc.start(t);
            osc.stop(t + 0.18);
          }, isNight ? 2200 : 3800);
        }
      }

      // 2. Weather & Event Ambient Overlays
      if (w?.isThunderstorm) {
        addFilteredNoise(1500, 0.6, 'bandpass', 0.55, 0.25, 220); // Heavy rain wash
        addFilteredNoise(95, 1.0, 'lowpass', 0.45, 0.14, 30); // Distant storm rumble
      } else if (w?.isRaining) {
        addFilteredNoise(1350, 0.65, 'bandpass', 0.42, 0.16, 120); // Steady rain patter
      }

      if (w?.isBloodMoon) {
        addSoftDrone(73.42, 0.16, 'sawtooth', 190); // D2 ominous crimson hum
        addSoftDrone(110.0, 0.1, 'sine', 240);
      }

      if (w?.isHeatwave) {
        addSoftDrone(146.83, 0.07, 'sine', 260);
      }

      if (w?.isFreezingNight || hazardLower.includes('blizzard') || hazardLower.includes('whiteout') || hazardLower.includes('cryo')) {
        addFilteredNoise(880, 3.8, 'bandpass', 0.48, 0.26, 300);
      }

      if (
        hazardLower.includes('fire') ||
        hazardLower.includes('solar') ||
        hazardLower.includes('inferno')
      ) {
        addFilteredNoise(220, 0.9, 'lowpass', 0.55, 0.35, 80);
      }

      if (
        hazardLower.includes('tidal') ||
        hazardLower.includes('flood') ||
        hazardLower.includes('monsoon') ||
        hazardLower.includes('geyser') ||
        hazardLower.includes('dam') ||
        hazardLower.includes('ice shelf')
      ) {
        addFilteredNoise(480, 0.8, 'bandpass', 0.52, 0.22, 160);
      }

      if (
        hazardLower.includes('tornado') ||
        hazardLower.includes('cyclone') ||
        hazardLower.includes('wind') ||
        hazardLower.includes('dust') ||
        hazardLower.includes('sandstorm') ||
        hazardLower.includes('avalanche') ||
        hazardLower.includes('collapse')
      ) {
        addFilteredNoise(360, 2.6, 'bandpass', 0.58, 0.3, 180);
      }

      if (hazardLower.includes('dome') || hazardLower.includes('emp')) {
        addSoftDrone(120, 0.14, 'sawtooth', 320);
        addSoftDrone(240, 0.06, 'sine', 480);
      }

      if (
        hazardLower.includes('mutt') ||
        hazardLower.includes('swarm') ||
        hazardLower.includes('bird') ||
        hazardLower.includes('scorpion')
      ) {
        addFilteredNoise(640, 1.5, 'bandpass', 0.35, 0.55, 220);
        addSoftDrone(65.41, 0.14, 'triangle', 180);
      }
    }

    this.ambientNodes = { masterGain, sources, intervalId };
  }

  // ==================== ONE-SHOT SOUND CUES ====================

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
    const freqs = [146.83, 220.0, 293.66];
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
    for (let i = 0; i < 2; i++) {
      const start = t + i * 0.28;
      const osc = ctx.createOscillator();
      const filter = ctx.createBiquadFilter();
      const gain = ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(i === 0 ? 311.13 : 277.18, start);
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
    const droneFreqs = [82.41, 87.31, 123.47];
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
