// Synthesized Web Audio API sound effects + subtle biome/nature & distinct event ambient engine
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
  | 'announcement'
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
  intervalIds: number[];
  levelMultiplier: number;
}

class ArenaSoundEngine {
  private ctx: AudioContext | null = null;
  private enabled: boolean;
  private ambientEnabled: boolean;
  private volume: number;
  private ambientNodes: AmbientNodes | null = null;
  private lastAmbientKey: string | null = null;
  private lastAmbientContext: AmbientContext | null = null;
  private cannonTimeoutIds: number[] = [];
  private activeCannonHandles: { gain: GainNode; nodes: AudioScheduledSourceNode[] }[] = [];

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
      this.stopCannons();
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
        this.volume * this.ambientNodes.levelMultiplier,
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
    color: 'white' | 'pink' | 'brown' = 'pink',
    seamlessLoop = false
  ): AudioBuffer {
    const sampleRate = ctx.sampleRate;
    const length = Math.max(1, Math.floor(sampleRate * durationSec));
    const fadeSamples = seamlessLoop
      ? Math.min(Math.floor(sampleRate * 1.25), Math.floor(length / 4))
      : 0;
    const rawLength = length + fadeSamples;
    const raw = new Float32Array(rawLength);

    if (color === 'white') {
      for (let i = 0; i < rawLength; i++) {
        raw[i] = Math.random() * 2 - 1;
      }
    } else if (color === 'brown') {
      // Deep, warm, natural Brownian noise (wind rush, distant thunder, ocean/river flow, fire roar)
      let lastOut = 0;
      for (let i = 0; i < rawLength; i++) {
        const white = Math.random() * 2 - 1;
        lastOut = (lastOut + 0.02 * white) / 1.02;
        raw[i] = lastOut * 3.1;
      }
    } else {
      // Soft Paul Kellet pink noise for organic foliage rustle, rain, sand, and natural air
      let b0 = 0,
        b1 = 0,
        b2 = 0,
        b3 = 0,
        b4 = 0,
        b5 = 0,
        b6 = 0;
      for (let i = 0; i < rawLength; i++) {
        const white = Math.random() * 2 - 1;
        b0 = 0.99886 * b0 + white * 0.0555179;
        b1 = 0.99332 * b1 + white * 0.0750759;
        b2 = 0.969 * b2 + white * 0.153852;
        b3 = 0.8665 * b3 + white * 0.3104856;
        b4 = 0.55 * b4 + white * 0.5329522;
        b5 = -0.7616 * b5 - white * 0.016898;
        raw[i] = (b0 + b1 + b2 + b3 + b4 + b5 + b6 + white * 0.5362) * 0.11;
        b6 = white * 0.115926;
      }
    }

    const buffer = ctx.createBuffer(1, length, sampleRate);
    const data = buffer.getChannelData(0);

    if (seamlessLoop && fadeSamples > 0) {
      // Equal-power circular overlap-add crossfade: constant RMS energy across the loop seam (zero cutoff or click)
      for (let i = 0; i < length; i++) {
        data[i] = raw[i];
      }
      for (let i = 0; i < fadeSamples; i++) {
        const t = i / fadeSamples;
        const fadeIn = Math.sin(t * Math.PI * 0.5);
        const fadeOut = Math.cos(t * Math.PI * 0.5);
        data[i] = raw[i] * fadeIn + raw[length + i] * fadeOut;
      }
    } else {
      for (let i = 0; i < length; i++) {
        data[i] = raw[i];
      }
      // Gentle envelope at edges for non-looping one-shot noise swells
      const edgeSamples = Math.min(Math.floor(sampleRate * 0.015), Math.floor(length / 10));
      for (let i = 0; i < edgeSamples; i++) {
        const t = i / edgeSamples;
        data[i] *= t;
        data[length - 1 - i] *= t;
      }
    }

    return buffer;
  }

  // ==================== AMBIENT NATURE & EVENT SOUNDSCAPES ====================

  public stopAmbient(): void {
    const nodes = this.ambientNodes;
    this.ambientNodes = null;
    this.lastAmbientKey = null;
    if (!nodes) return;
    if (typeof window !== 'undefined') {
      for (const id of nodes.intervalIds) {
        window.clearInterval(id);
      }
    }
    if (this.ctx) {
      const now = this.ctx.currentTime;
      try {
        nodes.masterGain.gain.cancelScheduledValues(now);
        nodes.masterGain.gain.setValueAtTime(nodes.masterGain.gain.value, now);
        nodes.masterGain.gain.linearRampToValueAtTime(0.0001, now + 0.4);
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
      }, 460);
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

    const isNight = ambient.pageKind === 'night';
    const isFallen = ambient.pageKind === 'fallen';
    const isEventPage =
      ambient.pageKind === 'event' || ambient.pageKind === 'final_event';
    const hazardLower = `${w?.hazardEventId ?? ''} ${w?.hazardName ?? ''}`.toLowerCase();
    const hasMajorHazard = isEventPage || Boolean(w?.hazardEventId || w?.hazardName);
    const hasWeather = Boolean(
      w?.isThunderstorm || w?.isRaining || w?.isFoggy || w?.isHeatwave || w?.isFreezingNight
    );

    const isIntenseElementalEvent =
      hasMajorHazard &&
      (hazardLower.includes('fire') ||
        hazardLower.includes('wildfire') ||
        hazardLower.includes('inferno') ||
        hazardLower.includes('gas main') ||
        hazardLower.includes('avalanche') ||
        hazardLower.includes('collapse') ||
        hazardLower.includes('demolition') ||
        hazardLower.includes('tidal') ||
        hazardLower.includes('flood') ||
        hazardLower.includes('monsoon') ||
        hazardLower.includes('deluge') ||
        hazardLower.includes('dam') ||
        hazardLower.includes('blizzard') ||
        hazardLower.includes('whiteout') ||
        hazardLower.includes('sandstorm') ||
        hazardLower.includes('haboob') ||
        hazardLower.includes('dust') ||
        hazardLower.includes('tornado') ||
        hazardLower.includes('cyclone'));

    // Calibrated volume tiers: ultra-subtle on calm phases, moderate on elemental storms, restrained on tense/non-storm events
    const levelMultiplier = isFallen
      ? 0.044
      : isIntenseElementalEvent
      ? 0.112
      : hasMajorHazard
      ? 0.068
      : w?.isBloodMoon
      ? 0.105
      : hasWeather
      ? 0.078
      : 0.042;

    const now = ctx.currentTime + 0.02;
    const masterGain = ctx.createGain();
    const targetLevel = this.volume * levelMultiplier;
    masterGain.gain.setValueAtTime(0.0001, now);
    masterGain.gain.linearRampToValueAtTime(targetLevel, now + 0.9);
    masterGain.connect(ctx.destination);

    const sources: (AudioScheduledSourceNode | OscillatorNode)[] = [];
    const intervalIds: number[] = [];

    // Smooth, seamless long-loop organic noise layer with optional slow filter breathing & amplitude swell
    const addOrganicNoise = (opts: {
      color?: 'white' | 'pink' | 'brown';
      filterType: BiquadFilterType;
      freq: number;
      q?: number;
      gain: number;
      freqLfoRate?: number;
      freqLfoDepth?: number;
      ampLfoRate?: number;
      ampLfoDepth?: number;
      duration?: number;
    }) => {
      const src = ctx.createBufferSource();
      src.buffer = this.createNoiseBuffer(
        ctx,
        opts.duration ?? 16.5,
        opts.color ?? 'pink',
        true
      );
      src.loop = true;

      const filter = ctx.createBiquadFilter();
      filter.type = opts.filterType;
      filter.frequency.setValueAtTime(opts.freq, now);
      filter.Q.setValueAtTime(opts.q ?? 0.85, now);

      const g = ctx.createGain();
      g.gain.setValueAtTime(opts.gain, now);

      if (opts.freqLfoDepth && opts.freqLfoDepth > 0) {
        const lfo = ctx.createOscillator();
        const lfoGain = ctx.createGain();
        lfo.type = 'sine';
        lfo.frequency.setValueAtTime(opts.freqLfoRate ?? 0.09, now);
        lfoGain.gain.setValueAtTime(opts.freqLfoDepth, now);
        lfo.connect(lfoGain).connect(filter.frequency);
        lfo.start(now);
        sources.push(lfo);
      }

      if (opts.ampLfoDepth && opts.ampLfoDepth > 0) {
        const ampLfo = ctx.createOscillator();
        const ampGain = ctx.createGain();
        ampLfo.type = 'sine';
        ampLfo.frequency.setValueAtTime(opts.ampLfoRate ?? 0.07, now);
        ampGain.gain.setValueAtTime(opts.ampLfoDepth, now);
        ampLfo.connect(ampGain).connect(g.gain);
        ampLfo.start(now);
        sources.push(ampLfo);
      }

      src.connect(filter).connect(g).connect(masterGain);
      src.start(now);
      sources.push(src);
    };

    // Very soft low-frequency atmospheric pad (strictly lowpass filtered, never harsh or beepy)
    const addDeepAtmosphere = (
      freq: number,
      gainVal: number,
      cutoff = 190,
      breathRate = 0.08
    ) => {
      const osc = ctx.createOscillator();
      const filter = ctx.createBiquadFilter();
      const g = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, now);
      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(cutoff, now);
      g.gain.setValueAtTime(gainVal, now);

      if (breathRate > 0) {
        const lfo = ctx.createOscillator();
        const lfoG = ctx.createGain();
        lfo.type = 'sine';
        lfo.frequency.setValueAtTime(breathRate, now);
        lfoG.gain.setValueAtTime(gainVal * 0.32, now);
        lfo.connect(lfoG).connect(g.gain);
        lfo.start(now);
        sources.push(lfo);
      }

      osc.connect(filter).connect(g).connect(masterGain);
      osc.start(now);
      sources.push(osc);
    };

    const addInterval = (fn: () => void, ms: number) => {
      if (typeof window === 'undefined') return;
      const id = window.setInterval(() => {
        if (!this.ctx || !this.ambientNodes) return;
        fn();
      }, ms);
      intervalIds.push(id);
    };

    // Smooth, organic swelling noise event (wind gust, distant thunder roll, wave crash, boulder rumble, rustle)
    const playNaturalSwell = (opts: {
      color?: 'white' | 'pink' | 'brown';
      filterType: BiquadFilterType;
      startFreq: number;
      endFreq?: number;
      q?: number;
      attackSec: number;
      decaySec: number;
      peakGain: number;
    }) => {
      if (!this.ctx) return;
      const t = this.ctx.currentTime + 0.02;
      const totalDur = opts.attackSec + opts.decaySec;
      const src = this.ctx.createBufferSource();
      src.buffer = this.createNoiseBuffer(this.ctx, Math.max(0.25, totalDur + 0.15), opts.color ?? 'brown');
      const filter = this.ctx.createBiquadFilter();
      filter.type = opts.filterType;
      filter.frequency.setValueAtTime(opts.startFreq, t);
      if (opts.endFreq && opts.endFreq !== opts.startFreq) {
        filter.frequency.exponentialRampToValueAtTime(Math.max(30, opts.endFreq), t + totalDur);
      }
      filter.Q.setValueAtTime(opts.q ?? 0.9, t);

      const g = this.ctx.createGain();
      g.gain.setValueAtTime(0.0001, t);
      g.gain.linearRampToValueAtTime(opts.peakGain, t + opts.attackSec);
      g.gain.exponentialRampToValueAtTime(0.0001, t + totalDur);

      src.connect(filter).connect(g).connect(masterGain);
      src.start(t);
      src.stop(t + totalDur + 0.08);
    };

    // Soft organic crackle / ember / raindrop texture (heavily shaped, never a raw click)
    const playSoftEmberCrackle = (peakGain: number, centerFreq = 2100) => {
      if (!this.ctx) return;
      const t = this.ctx.currentTime + 0.01;
      const dur = 0.035 + Math.random() * 0.045;
      const src = this.ctx.createBufferSource();
      src.buffer = this.createNoiseBuffer(this.ctx, 0.14, 'pink');
      const bp = this.ctx.createBiquadFilter();
      bp.type = 'bandpass';
      bp.frequency.setValueAtTime(centerFreq + (Math.random() - 0.5) * 900, t);
      bp.Q.setValueAtTime(1.6, t);
      const lp = this.ctx.createBiquadFilter();
      lp.type = 'lowpass';
      lp.frequency.setValueAtTime(3400, t);

      const g = this.ctx.createGain();
      g.gain.setValueAtTime(0.0001, t);
      g.gain.linearRampToValueAtTime(peakGain, t + 0.008);
      g.gain.exponentialRampToValueAtTime(0.0001, t + dur);

      src.connect(bp).connect(lp).connect(g).connect(masterGain);
      src.start(t);
      src.stop(t + dur + 0.03);
    };

    if (isFallen) {
      // Quiet, hushed evening air + warm somber sub-pad
      addOrganicNoise({
        color: 'brown',
        filterType: 'lowpass',
        freq: 220,
        gain: 0.28,
        freqLfoRate: 0.06,
        freqLfoDepth: 45,
      });
      addDeepAtmosphere(98.0, 0.1, 180, 0.05);
      addDeepAtmosphere(146.83, 0.055, 220, 0.04);
    } else if (hasMajorHazard) {
      // ==================== VARIED, RESTRAINED ORGANIC EVENT SOUNDSCAPES ====================
      if (
        hazardLower.includes('feast') ||
        hazardLower.includes('restock') ||
        hazardLower.includes('bloodbath')
      ) {
        // Hushed, still Capitol anticipation (no wind — calm resonant warmth)
        addDeepAtmosphere(98.0, 0.14, 175, 0.06);
        addDeepAtmosphere(146.83, 0.075, 220, 0.04);
      } else if (
        hazardLower.includes('fire') ||
        hazardLower.includes('wildfire') ||
        hazardLower.includes('solar') ||
        hazardLower.includes('inferno') ||
        hazardLower.includes('gas main') ||
        hazardLower.includes('mirror')
      ) {
        const isSolar = hazardLower.includes('solar') || hazardLower.includes('mirror');
        if (isSolar) {
          // Radiant shimmering desert heat hum — no roaring storm wind
          addDeepAtmosphere(110.0, 0.14, 190, 0.09);
          addOrganicNoise({
            color: 'brown',
            filterType: 'lowpass',
            freq: 190,
            gain: 0.24,
            freqLfoRate: 0.07,
            freqLfoDepth: 40,
            duration: 18.0,
          });
        } else {
          // Roaring convection blaze + natural irregular campfire/wildfire crackle
          addOrganicNoise({
            color: 'brown',
            filterType: 'lowpass',
            freq: 225,
            gain: 0.56,
            freqLfoRate: 0.2,
            freqLfoDepth: 85,
            ampLfoRate: 0.25,
            ampLfoDepth: 0.12,
            duration: 17.5,
          });
          addOrganicNoise({
            color: 'pink',
            filterType: 'bandpass',
            freq: 560,
            q: 0.9,
            gain: 0.22,
            freqLfoRate: 0.16,
            freqLfoDepth: 140,
            duration: 14.5,
          });
          addInterval(() => {
            if (Math.random() < 0.72) {
              playSoftEmberCrackle(0.12 + Math.random() * 0.1, 1800);
            }
            if (Math.random() < 0.28) {
              playNaturalSwell({
                color: 'brown',
                filterType: 'bandpass',
                startFreq: 175,
                endFreq: 380,
                q: 0.8,
                attackSec: 0.32,
                decaySec: 0.85,
                peakGain: 0.22,
              });
            }
          }, 520);
        }
      } else if (
        hazardLower.includes('avalanche') ||
        hazardLower.includes('collapse') ||
        hazardLower.includes('demolition') ||
        hazardLower.includes('cave') ||
        hazardLower.includes('sinkhole') ||
        hazardLower.includes('sandworm') ||
        hazardLower.includes('canyon') ||
        hazardLower.includes('vortex')
      ) {
        // Rolling sub-earth rumble / sliding rock & sand / structural collapse
        addOrganicNoise({
          color: 'brown',
          filterType: 'lowpass',
          freq: 148,
          gain: 0.62,
          freqLfoRate: 0.16,
          freqLfoDepth: 55,
          ampLfoRate: 0.19,
          ampLfoDepth: 0.14,
          duration: 18.0,
        });
        addOrganicNoise({
          color: 'pink',
          filterType: 'bandpass',
          freq: 390,
          q: 0.75,
          gain: 0.2,
          freqLfoRate: 0.12,
          freqLfoDepth: 95,
          duration: 14.0,
        });
        addInterval(() => {
          if (Math.random() < 0.58) {
            playNaturalSwell({
              color: 'brown',
              filterType: 'lowpass',
              startFreq: 195 + Math.random() * 90,
              endFreq: 68,
              q: 0.7,
              attackSec: 0.18,
              decaySec: 1.05,
              peakGain: 0.3,
            });
          }
        }, 1500);
      } else if (
        hazardLower.includes('crevasse') ||
        hazardLower.includes('ice shelf') ||
        hazardLower.includes('iceberg') ||
        hazardLower.includes('ice_crack')
      ) {
        // Deep hollow glacial pressure groan (no roaring wind)
        addDeepAtmosphere(73.42, 0.16, 150, 0.08);
        addOrganicNoise({
          color: 'brown',
          filterType: 'lowpass',
          freq: 145,
          gain: 0.28,
          freqLfoRate: 0.08,
          freqLfoDepth: 40,
          duration: 19.0,
        });
        addInterval(() => {
          if (Math.random() < 0.45) {
            playNaturalSwell({
              color: 'pink',
              filterType: 'bandpass',
              startFreq: 760,
              endFreq: 190,
              q: 1.4,
              attackSec: 0.08,
              decaySec: 0.95,
              peakGain: 0.2,
            });
          }
        }, 2100);
      } else if (hazardLower.includes('geyser') || hazardLower.includes('alkali')) {
        // Gentle pressurized steam vent + warm geothermal rumble
        addOrganicNoise({
          color: 'pink',
          filterType: 'bandpass',
          freq: 1280,
          q: 0.9,
          gain: 0.28,
          freqLfoRate: 0.18,
          freqLfoDepth: 240,
          ampLfoRate: 0.22,
          ampLfoDepth: 0.1,
          duration: 16.5,
        });
        addOrganicNoise({
          color: 'brown',
          filterType: 'lowpass',
          freq: 195,
          gain: 0.38,
          freqLfoRate: 0.12,
          freqLfoDepth: 55,
          duration: 19.5,
        });
        addInterval(() => {
          if (Math.random() < 0.48) {
            playNaturalSwell({
              color: 'pink',
              filterType: 'bandpass',
              startFreq: 1550,
              endFreq: 850,
              q: 1.0,
              attackSec: 0.25,
              decaySec: 0.95,
              peakGain: 0.18,
            });
          }
        }, 1900);
      } else if (
        hazardLower.includes('tidal') ||
        hazardLower.includes('flood') ||
        hazardLower.includes('piranha') ||
        hazardLower.includes('monsoon') ||
        hazardLower.includes('deluge') ||
        hazardLower.includes('dam')
      ) {
        // Crashing deluge & surging water swells (long seamless loops)
        addOrganicNoise({
          color: 'brown',
          filterType: 'lowpass',
          freq: 340,
          gain: 0.56,
          freqLfoRate: 0.12,
          freqLfoDepth: 120,
          ampLfoRate: 0.14,
          ampLfoDepth: 0.16,
          duration: 18.5,
        });
        addOrganicNoise({
          color: 'pink',
          filterType: 'bandpass',
          freq: 1080,
          q: 0.65,
          gain: 0.26,
          freqLfoRate: 0.1,
          freqLfoDepth: 220,
          duration: 15.0,
        });
        addInterval(() => {
          if (Math.random() < 0.55) {
            playNaturalSwell({
              color: 'brown',
              filterType: 'bandpass',
              startFreq: 480,
              endFreq: 170,
              q: 0.7,
              attackSec: 0.6,
              decaySec: 1.5,
              peakGain: 0.28,
            });
          }
        }, 2700);
      } else if (
        hazardLower.includes('aurora') ||
        hazardLower.includes('magnetic')
      ) {
        // Ethereal low geomagnetic hum + gentle shimmering atmospheric resonance
        addDeepAtmosphere(73.42, 0.16, 160, 0.08);
        addDeepAtmosphere(146.83, 0.07, 260, 0.13);
        addDeepAtmosphere(220.0, 0.03, 320, 0.06);
      } else if (
        hazardLower.includes('arc') ||
        hazardLower.includes('grid') ||
        hazardLower.includes('emp') ||
        hazardLower.includes('dome') ||
        hazardLower.includes('security')
      ) {
        // Smooth, steady low transformer hum — zero clicking, zero wind
        addDeepAtmosphere(60.0, 0.16, 130, 0.11);
        addDeepAtmosphere(120.0, 0.06, 200, 0.17);
        addDeepAtmosphere(180.0, 0.025, 240, 0.09);
      } else if (
        hazardLower.includes('blizzard') ||
        hazardLower.includes('whiteout') ||
        hazardLower.includes('polar') ||
        hazardLower.includes('cryo')
      ) {
        // Long seamless howling arctic gale across snowdrifts
        addOrganicNoise({
          color: 'brown',
          filterType: 'lowpass',
          freq: 250,
          gain: 0.48,
          freqLfoRate: 0.11,
          freqLfoDepth: 75,
          duration: 20.0,
        });
        addOrganicNoise({
          color: 'pink',
          filterType: 'bandpass',
          freq: 660,
          q: 2.3,
          gain: 0.36,
          freqLfoRate: 0.16,
          freqLfoDepth: 210,
          ampLfoRate: 0.14,
          ampLfoDepth: 0.12,
          duration: 16.0,
        });
      } else if (
        hazardLower.includes('sandstorm') ||
        hazardLower.includes('haboob') ||
        hazardLower.includes('dust') ||
        hazardLower.includes('ash') ||
        hazardLower.includes('glass') ||
        hazardLower.includes('downdraft') ||
        hazardLower.includes('tempest') ||
        hazardLower.includes('shrapnel') ||
        hazardLower.includes('tornado') ||
        hazardLower.includes('cyclone') ||
        hazardLower.includes('wind')
      ) {
        // Long seamless desert/ruins gale + swirling low vortex rush
        addOrganicNoise({
          color: 'brown',
          filterType: 'lowpass',
          freq: 225,
          gain: 0.52,
          freqLfoRate: 0.18,
          freqLfoDepth: 90,
          duration: 21.0,
        });
        addOrganicNoise({
          color: 'pink',
          filterType: 'bandpass',
          freq: 840,
          q: 1.15,
          gain: 0.32,
          freqLfoRate: 0.14,
          freqLfoDepth: 250,
          duration: 16.5,
        });
      } else if (
        hazardLower.includes('spore') ||
        hazardLower.includes('miasma') ||
        hazardLower.includes('mirage') ||
        hazardLower.includes('poison') ||
        hazardLower.includes('acid') ||
        hazardLower.includes('chemical') ||
        hazardLower.includes('chlorine') ||
        hazardLower.includes('smog')
      ) {
        // Eerie still air + faint chemical mist whisper (no gusty wind)
        addDeepAtmosphere(82.41, 0.13, 155, 0.1);
        addOrganicNoise({
          color: 'pink',
          filterType: 'bandpass',
          freq: 1220,
          q: 1.3,
          gain: 0.14,
          freqLfoRate: 0.08,
          freqLfoDepth: 150,
          duration: 17.5,
        });
      } else if (
        hazardLower.includes('vine') ||
        hazardLower.includes('stampede') ||
        hazardLower.includes('mutt') ||
        hazardLower.includes('hound') ||
        hazardLower.includes('stalker') ||
        hazardLower.includes('panther') ||
        hazardLower.includes('scorpion') ||
        hazardLower.includes('ant') ||
        hazardLower.includes('swarm') ||
        hazardLower.includes('bird') ||
        hazardLower.includes('vulture') ||
        hazardLower.includes('owl') ||
        hazardLower.includes('drone') ||
        hazardLower.includes('peacekeeper')
      ) {
        // Tense stalking atmosphere — NO continuous wind bed!
        // Subtle low tension sub-drone + occasional soft foliage/wing/turbine swells
        addDeepAtmosphere(69.3, 0.15, 145, 0.12);
        addDeepAtmosphere(103.83, 0.06, 185, 0.08);
        const isAerial =
          hazardLower.includes('bird') ||
          hazardLower.includes('vulture') ||
          hazardLower.includes('owl') ||
          hazardLower.includes('drone') ||
          hazardLower.includes('peacekeeper');
        addInterval(() => {
          if (Math.random() < 0.5) {
            playNaturalSwell({
              color: isAerial ? 'pink' : 'brown',
              filterType: 'bandpass',
              startFreq: isAerial ? 540 + Math.random() * 280 : 210 + Math.random() * 110,
              endFreq: isAerial ? 310 : 120,
              q: 1.1,
              attackSec: 0.18,
              decaySec: 0.55,
              peakGain: 0.18,
            });
          }
        }, 1850);
      } else {
        // Quiet atmospheric tension fallback (no strong wind)
        addDeepAtmosphere(87.31, 0.12, 165, 0.1);
        addOrganicNoise({
          color: 'brown',
          filterType: 'lowpass',
          freq: 185,
          gain: 0.2,
          freqLfoRate: 0.08,
          freqLfoDepth: 45,
          duration: 18.0,
        });
      }
    } else {
      // ==================== ULTRA-NATURAL SUBTLE BIOME NATURE BEDS ====================
      // Strictly filtered organic wind, foliage rustle, canyon air, glacial gusts, rainforest water, and ruins drafts.
      // Zero synthetic oscillator chirps, zero sharp click-clack pulses.
      if (theme === 'desert') {
        // Dry open canyon air + occasional sweeping warm sand gust
        addOrganicNoise({
          color: 'brown',
          filterType: 'lowpass',
          freq: isNight ? 185 : 260,
          gain: 0.46,
          freqLfoRate: 0.06,
          freqLfoDepth: 55,
        });
        addOrganicNoise({
          color: 'pink',
          filterType: 'bandpass',
          freq: isNight ? 420 : 620,
          q: 1.6,
          gain: 0.18,
          freqLfoRate: 0.08,
          freqLfoDepth: 140,
        });
        addInterval(() => {
          if (Math.random() < 0.48) {
            playNaturalSwell({
              color: 'pink',
              filterType: 'bandpass',
              startFreq: 520,
              endFreq: 980,
              q: 1.4,
              attackSec: 0.9,
              decaySec: 1.8,
              peakGain: 0.16,
            });
          }
        }, 5400);
      } else if (theme === 'tundra') {
        // Crisp subzero wind sliding across snowfields & pine needles
        addOrganicNoise({
          color: 'brown',
          filterType: 'lowpass',
          freq: isNight ? 210 : 280,
          gain: 0.42,
          freqLfoRate: 0.09,
          freqLfoDepth: 75,
        });
        addOrganicNoise({
          color: 'pink',
          filterType: 'bandpass',
          freq: isNight ? 540 : 680,
          q: 2.3,
          gain: 0.22,
          freqLfoRate: 0.11,
          freqLfoDepth: 190,
          ampLfoRate: 0.08,
          ampLfoDepth: 0.08,
        });
        addInterval(() => {
          if (Math.random() < 0.45) {
            playNaturalSwell({
              color: 'pink',
              filterType: 'bandpass',
              startFreq: 480,
              endFreq: 860,
              q: 2.5,
              attackSec: 1.1,
              decaySec: 2.1,
              peakGain: 0.18,
            });
          }
        }, 5800);
      } else if (theme === 'jungle') {
        // Humid rainforest breeze + distant rushing river canopy texture
        addOrganicNoise({
          color: 'brown',
          filterType: 'lowpass',
          freq: isNight ? 240 : 340,
          gain: 0.42,
          freqLfoRate: 0.08,
          freqLfoDepth: 65,
        });
        addOrganicNoise({
          color: 'pink',
          filterType: 'bandpass',
          freq: isNight ? 880 : 1080,
          q: 0.7,
          gain: 0.24,
          freqLfoRate: 0.11,
          freqLfoDepth: 190,
        });
        addInterval(() => {
          if (Math.random() < 0.55) {
            // Soft broad palm-frond rustle in warm rain-forest air
            playNaturalSwell({
              color: 'pink',
              filterType: 'bandpass',
              startFreq: 760,
              endFreq: 1220,
              q: 0.9,
              attackSec: 0.55,
              decaySec: 1.25,
              peakGain: 0.15,
            });
          }
        }, 4200);
      } else if (theme === 'ruins') {
        // Hollow draft drifting through broken concrete towers & flooded alleys
        addOrganicNoise({
          color: 'brown',
          filterType: 'lowpass',
          freq: isNight ? 165 : 225,
          gain: 0.48,
          freqLfoRate: 0.06,
          freqLfoDepth: 48,
        });
        addOrganicNoise({
          color: 'pink',
          filterType: 'bandpass',
          freq: isNight ? 280 : 360,
          q: 2.8,
          gain: 0.2,
          freqLfoRate: 0.07,
          freqLfoDepth: 95,
        });
        addInterval(() => {
          if (Math.random() < 0.44) {
            playNaturalSwell({
              color: 'brown',
              filterType: 'bandpass',
              startFreq: 260,
              endFreq: 420,
              q: 2.2,
              attackSec: 1.0,
              decaySec: 1.9,
              peakGain: 0.17,
            });
          }
        }, 5600);
      } else if (theme === 'volcano') {
        // Deep subterranean caldera rumble + dry sulfur vent hiss & occasional soft ember crackle
        addOrganicNoise({
          color: 'brown',
          filterType: 'lowpass',
          freq: isNight ? 135 : 175,
          gain: 0.52,
          freqLfoRate: 0.08,
          freqLfoDepth: 45,
        });
        addDeepAtmosphere(62.0, 0.14, 130, 0.07);
        addInterval(() => {
          if (Math.random() < 0.46) {
            playSoftEmberCrackle(0.08 + Math.random() * 0.06, 1650);
          }
        }, 1600);
      } else if (theme === 'archipelago') {
        // Rolling reef surf swells + warm tropical tradewind across mangroves
        addOrganicNoise({
          color: 'brown',
          filterType: 'lowpass',
          freq: isNight ? 250 : 320,
          gain: 0.44,
          freqLfoRate: 0.11,
          freqLfoDepth: 90,
          ampLfoRate: 0.13,
          ampLfoDepth: 0.15,
        });
        addOrganicNoise({
          color: 'pink',
          filterType: 'bandpass',
          freq: 860,
          q: 0.75,
          gain: 0.2,
          freqLfoRate: 0.09,
          freqLfoDepth: 180,
        });
        addInterval(() => {
          if (Math.random() < 0.54) {
            playNaturalSwell({
              color: 'brown',
              filterType: 'bandpass',
              startFreq: 420,
              endFreq: 180,
              q: 0.8,
              attackSec: 0.85,
              decaySec: 1.9,
              peakGain: 0.19,
            });
          }
        }, 4600);
      } else if (theme === 'bayou') {
        // Still humid swamp air + faint lapping blackwater reeds
        addOrganicNoise({
          color: 'brown',
          filterType: 'lowpass',
          freq: isNight ? 170 : 210,
          gain: 0.4,
          freqLfoRate: 0.05,
          freqLfoDepth: 35,
        });
        addOrganicNoise({
          color: 'pink',
          filterType: 'bandpass',
          freq: isNight ? 960 : 780,
          q: 1.4,
          gain: 0.16,
          freqLfoRate: 0.09,
          freqLfoDepth: 120,
        });
      } else if (theme === 'cavern') {
        // Resonant underground chamber air + distant echoing subterranean river rush
        addDeepAtmosphere(73.42, 0.13, 145, 0.05);
        addOrganicNoise({
          color: 'brown',
          filterType: 'bandpass',
          freq: 195,
          q: 2.2,
          gain: 0.36,
          freqLfoRate: 0.06,
          freqLfoDepth: 50,
        });
        addInterval(() => {
          if (Math.random() < 0.4) {
            playSoftEmberCrackle(0.06, 2350);
          }
        }, 2800);
      } else if (theme === 'alpine') {
        // Thin whistling high-altitude ridge gusts across granite peaks
        addOrganicNoise({
          color: 'brown',
          filterType: 'lowpass',
          freq: isNight ? 200 : 270,
          gain: 0.4,
          freqLfoRate: 0.1,
          freqLfoDepth: 80,
        });
        addOrganicNoise({
          color: 'pink',
          filterType: 'bandpass',
          freq: isNight ? 620 : 760,
          q: 2.6,
          gain: 0.24,
          freqLfoRate: 0.13,
          freqLfoDepth: 230,
          ampLfoRate: 0.09,
          ampLfoDepth: 0.09,
        });
      } else if (theme === 'biodome') {
        // Pressurized glass-dome air recyclers + deep oceanic hull resonance
        addDeepAtmosphere(65.41, 0.14, 140, 0.09);
        addDeepAtmosphere(130.81, 0.045, 210, 0.12);
        addOrganicNoise({
          color: 'brown',
          filterType: 'lowpass',
          freq: 215,
          gain: 0.32,
          freqLfoRate: 0.07,
          freqLfoDepth: 45,
        });
      } else if (theme === 'moor') {
        // Haunting desolate moor wind drifting through fog & barrow stones
        addDeepAtmosphere(82.41, 0.11, 155, 0.06);
        addOrganicNoise({
          color: 'brown',
          filterType: 'lowpass',
          freq: isNight ? 180 : 230,
          gain: 0.44,
          freqLfoRate: 0.07,
          freqLfoDepth: 65,
        });
        addOrganicNoise({
          color: 'pink',
          filterType: 'bandpass',
          freq: 460,
          q: 2.4,
          gain: 0.2,
          freqLfoRate: 0.1,
          freqLfoDepth: 150,
        });
      } else if (theme === 'savanna') {
        // Warm dry tallgrass wind sweeping across open acacia plains
        addOrganicNoise({
          color: 'brown',
          filterType: 'lowpass',
          freq: isNight ? 195 : 275,
          gain: 0.42,
          freqLfoRate: 0.07,
          freqLfoDepth: 60,
        });
        addOrganicNoise({
          color: 'pink',
          filterType: 'bandpass',
          freq: isNight ? 720 : 940,
          q: 0.9,
          gain: 0.21,
          freqLfoRate: 0.1,
          freqLfoDepth: 185,
        });
      } else {
        // Classic Temperate Arena: gentle woodland breeze through pines + soft meadow air
        addOrganicNoise({
          color: 'brown',
          filterType: 'lowpass',
          freq: isNight ? 200 : 285,
          gain: 0.42,
          freqLfoRate: 0.07,
          freqLfoDepth: 55,
        });
        addOrganicNoise({
          color: 'pink',
          filterType: 'bandpass',
          freq: isNight ? 580 : 820,
          q: 0.95,
          gain: 0.2,
          freqLfoRate: 0.09,
          freqLfoDepth: 160,
        });
        addInterval(() => {
          if (Math.random() < 0.5) {
            // Soft pine-needle & birch-leaf breeze swell
            playNaturalSwell({
              color: 'pink',
              filterType: 'bandpass',
              startFreq: 680,
              endFreq: 1040,
              q: 1.0,
              attackSec: 0.75,
              decaySec: 1.65,
              peakGain: 0.14,
            });
          }
        }, 4900);
      }

      // Subtle Natural Weather Layers (organic rain/thunder or Tundra snow/hail)
      if (w?.isThunderstorm) {
        if (theme === 'tundra' || theme === 'alpine') {
          // Tundra Hailstorm: crisp driving ice sleet + cold wintry wind (no thunder boom)
          addOrganicNoise({
            color: 'pink',
            filterType: 'bandpass',
            freq: 1650,
            q: 0.85,
            gain: 0.36,
            freqLfoRate: 0.14,
            freqLfoDepth: 220,
            duration: 16.5,
          });
          addOrganicNoise({
            color: 'brown',
            filterType: 'lowpass',
            freq: 210,
            gain: 0.36,
            freqLfoRate: 0.12,
            freqLfoDepth: 65,
            duration: 19.5,
          });
        } else {
          addOrganicNoise({
            color: 'pink',
            filterType: 'bandpass',
            freq: 1280,
            q: 0.55,
            gain: 0.44,
            freqLfoRate: 0.14,
            freqLfoDepth: 200,
            duration: 17.0,
          });
          addOrganicNoise({
            color: 'brown',
            filterType: 'lowpass',
            freq: 120,
            gain: 0.38,
            freqLfoRate: 0.09,
            freqLfoDepth: 32,
            duration: 20.5,
          });
          addInterval(() => {
            if (Math.random() < 0.42) {
              // Natural rolling distant thunder (lowpass Brownian noise swell)
              playNaturalSwell({
                color: 'brown',
                filterType: 'lowpass',
                startFreq: 135,
                endFreq: 55,
                q: 0.7,
                attackSec: 0.35,
                decaySec: 2.1,
                peakGain: 0.38,
              });
            }
          }, 6400);
        }
      } else if (w?.isRaining) {
        if (theme === 'tundra' || theme === 'alpine') {
          // Tundra Snowfall: hushed, soft muffled winter air (no rain patter)
          addOrganicNoise({
            color: 'pink',
            filterType: 'bandpass',
            freq: 480,
            q: 1.5,
            gain: 0.22,
            freqLfoRate: 0.07,
            freqLfoDepth: 110,
            duration: 18.5,
          });
        } else {
          addOrganicNoise({
            color: 'pink',
            filterType: 'bandpass',
            freq: 1350,
            q: 0.6,
            gain: 0.36,
            freqLfoRate: 0.1,
            freqLfoDepth: 120,
            duration: 17.5,
          });
        }
      }

      if (w?.isFoggy) {
        addOrganicNoise({
          color: 'brown',
          filterType: 'lowpass',
          freq: 150,
          gain: 0.32,
          freqLfoRate: 0.05,
          freqLfoDepth: 30,
        });
      }

      if (w?.isHeatwave) {
        addOrganicNoise({
          color: 'pink',
          filterType: 'bandpass',
          freq: 460,
          q: 1.2,
          gain: 0.24,
          freqLfoRate: 0.08,
          freqLfoDepth: 85,
        });
      }

      if (w?.isFreezingNight) {
        addOrganicNoise({
          color: 'pink',
          filterType: 'bandpass',
          freq: 780,
          q: 2.8,
          gain: 0.36,
          freqLfoRate: 0.17,
          freqLfoDepth: 240,
        });
      }

      if (w?.isBloodMoon) {
        // Ominous low crimson night wind + deep distant sub-rumble (zero synthetic beep-howl)
        addDeepAtmosphere(65.41, 0.18, 145, 0.14);
        addDeepAtmosphere(98.0, 0.09, 195, 0.09);
        addOrganicNoise({
          color: 'brown',
          filterType: 'bandpass',
          freq: 290,
          q: 1.9,
          gain: 0.38,
          freqLfoRate: 0.14,
          freqLfoDepth: 110,
        });
        addInterval(() => {
          if (Math.random() < 0.5) {
            playNaturalSwell({
              color: 'brown',
              filterType: 'bandpass',
              startFreq: 240,
              endFreq: 420,
              q: 2.4,
              attackSec: 0.9,
              decaySec: 1.9,
              peakGain: 0.26,
            });
          }
        }, 5400);
      }
    }

    this.ambientNodes = { masterGain, sources, intervalIds, levelMultiplier };
  }

  // ==================== ONE-SHOT SOUND CUES ====================

  public stopCannons(): void {
    if (typeof window !== 'undefined') {
      for (const id of this.cannonTimeoutIds) {
        window.clearTimeout(id);
      }
    }
    this.cannonTimeoutIds = [];

    const handles = this.activeCannonHandles;
    this.activeCannonHandles = [];
    if (handles.length === 0) return;

    const now = this.ctx?.currentTime ?? 0;
    for (const h of handles) {
      try {
        h.gain.gain.cancelScheduledValues(now);
        h.gain.gain.setValueAtTime(h.gain.gain.value, now);
        h.gain.gain.linearRampToValueAtTime(0.0001, now + 0.06);
      } catch {
        // ignore
      }
      for (const n of h.nodes) {
        try {
          n.stop(now + 0.07);
        } catch {
          // ignore
        }
      }
    }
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
        this.stopCannons();
        const shots = Math.max(1, Math.floor(count));
        const fireShot = () => {
          if (!this.enabled || this.volume <= 0.001) return;
          const liveCtx = this.getContext();
          if (!liveCtx) return;
          const shotGain = liveCtx.createGain();
          shotGain.gain.setValueAtTime(this.volume, liveCtx.currentTime + 0.01);
          shotGain.connect(liveCtx.destination);
          const nodes = this.scheduleCannonBoom(liveCtx, shotGain, liveCtx.currentTime + 0.01);
          const handle = { gain: shotGain, nodes };
          this.activeCannonHandles.push(handle);
          if (typeof window !== 'undefined') {
            window.setTimeout(() => {
              const idx = this.activeCannonHandles.indexOf(handle);
              if (idx >= 0) this.activeCannonHandles.splice(idx, 1);
            }, 1150);
          }
        };
        // Schedule one cannon boom per fallen tribute; timers are cancelled immediately if user navigates away
        const spacingMs = shots > 12 ? 420 : 520;
        for (let i = 0; i < shots; i++) {
          if (i === 0) {
            fireShot();
          } else if (typeof window !== 'undefined') {
            const tid = window.setTimeout(fireShot, i * spacingMs);
            this.cannonTimeoutIds.push(tid);
          }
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
      case 'announcement':
        this.scheduleGamemakerAnnouncement(ctx, masterGain, now);
        break;
      case 'tick':
        this.scheduleSoftTick(ctx, masterGain, now);
        break;
    }
  }

  private scheduleCannonBoom(
    ctx: AudioContext,
    dest: AudioNode,
    t: number
  ): AudioScheduledSourceNode[] {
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

    return [osc, noise];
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

  private scheduleGamemakerAnnouncement(ctx: AudioContext, dest: AudioNode, t: number): void {
    // Regal 4-note Capitol sky-speaker broadcast chime (G4 -> D5 -> E5 -> B4) with warm brass undertone
    const notes = [
      { f: 392.0, delay: 0.0, dur: 0.26 },
      { f: 587.33, delay: 0.17, dur: 0.26 },
      { f: 659.25, delay: 0.34, dur: 0.28 },
      { f: 493.88, delay: 0.52, dur: 0.72 },
    ];
    for (const n of notes) {
      const start = t + n.delay;
      const bell = ctx.createOscillator();
      const harm = ctx.createOscillator();
      const filter = ctx.createBiquadFilter();
      const gain = ctx.createGain();

      bell.type = 'triangle';
      bell.frequency.setValueAtTime(n.f, start);
      harm.type = 'sine';
      harm.frequency.setValueAtTime(n.f * 2, start);

      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(1900, start);
      filter.frequency.exponentialRampToValueAtTime(900, start + n.dur);

      gain.gain.setValueAtTime(0.001, start);
      gain.gain.linearRampToValueAtTime(0.24, start + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.001, start + n.dur);

      const harmGain = ctx.createGain();
      harmGain.gain.setValueAtTime(0.22, start);

      bell.connect(filter);
      harm.connect(harmGain).connect(filter);
      filter.connect(gain).connect(dest);

      bell.start(start);
      harm.start(start);
      bell.stop(start + n.dur + 0.04);
      harm.stop(start + n.dur + 0.04);
    }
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
