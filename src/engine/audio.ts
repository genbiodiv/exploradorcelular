export type AmbientEnvironmentId =
  | 'lobby'
  | 'gene_to_signal'
  | 'nucleus_chromatin'
  | 'ribosome_cytosol'
  | 'er_labyrinth'
  | 'golgi_secretory'
  | 'mitochondria_cristae'
  | 'proteostasis_vault'
  | 'membrane_signaling'
  | 'endosome_trafficking'
  | 'cell_division'
  | 'problems';

export interface AmbientMusicProfile {
  id: AmbientEnvironmentId;
  moodName: string;
  /** Fundamental drone / bass frequency (Hz) */
  droneHz: number;
  /** Chord progression voicings (each chord = array of Hz) */
  chords: number[][];
  /** Melodic shimmer scale notes (Hz) */
  motifNotes: number[];
  /** Low-pass filter base cutoff (Hz) */
  filterCutoffHz: number;
  /** Breathing LFO rate (Hz) */
  lfoRateHz: number;
  /** Step interval between motif notes (ms) */
  stepMs: number;
  /** Primary pad oscillator waveform */
  padWave: OscillatorType;
  /** Accent motif oscillator waveform */
  motifWave: OscillatorType;
}

export const AMBIENT_MUSIC_PROFILES: Record<AmbientEnvironmentId, AmbientMusicProfile> = {
  lobby: {
    id: 'lobby',
    moodName: 'Cytosol Drift (F Lydian)',
    droneHz: 87.31, // F2
    chords: [
      [174.61, 220.0, 261.63, 329.63], // Fmaj7
      [196.0, 246.94, 293.66, 392.0], // G6
      [164.81, 220.0, 261.63, 329.63], // Am7/E
      [174.61, 246.94, 293.66, 349.23], // Fmaj7#11
    ],
    motifNotes: [349.23, 392.0, 440.0, 493.88, 523.25, 659.25],
    filterCutoffHz: 780,
    lfoRateHz: 0.11,
    stepMs: 3200,
    padWave: 'sine',
    motifWave: 'triangle',
  },
  gene_to_signal: {
    id: 'gene_to_signal',
    moodName: 'Odyssey Horizon (C Major 9)',
    droneHz: 65.41, // C2
    chords: [
      [130.81, 196.0, 246.94, 293.66], // Cmaj9
      [174.61, 220.0, 261.63, 329.63], // Fmaj7
      [146.83, 220.0, 261.63, 329.63], // Dm9
      [196.0, 246.94, 293.66, 329.63], // G6
    ],
    motifNotes: [329.63, 392.0, 440.0, 523.25, 587.33, 659.25],
    filterCutoffHz: 860,
    lfoRateHz: 0.1,
    stepMs: 3000,
    padWave: 'triangle',
    motifWave: 'sine',
  },
  nucleus_chromatin: {
    id: 'nucleus_chromatin',
    moodName: 'Archival Vault (D Dorian)',
    droneHz: 73.42, // D2
    chords: [
      [146.83, 174.61, 220.0, 261.63], // Dm7
      [130.81, 164.81, 196.0, 246.94], // Cmaj7
      [116.54, 174.61, 220.0, 261.63], // Bbmaj9
      [146.83, 196.0, 220.0, 293.66], // Dsus4
    ],
    motifNotes: [293.66, 329.63, 349.23, 440.0, 493.88, 587.33],
    filterCutoffHz: 640,
    lfoRateHz: 0.08,
    stepMs: 3600,
    padWave: 'sine',
    motifWave: 'sine',
  },
  ribosome_cytosol: {
    id: 'ribosome_cytosol',
    moodName: 'Codon Pulse (G Pentatonic)',
    droneHz: 98.0, // G2
    chords: [
      [196.0, 246.94, 293.66, 329.63], // G6
      [164.81, 196.0, 246.94, 293.66], // Em7
      [130.81, 196.0, 246.94, 293.66], // Cmaj9
      [146.83, 196.0, 220.0, 293.66], // Dsus4
    ],
    motifNotes: [392.0, 440.0, 493.88, 587.33, 659.25, 783.99],
    filterCutoffHz: 1080,
    lfoRateHz: 0.16,
    stepMs: 2250,
    padWave: 'triangle',
    motifWave: 'triangle',
  },
  er_labyrinth: {
    id: 'er_labyrinth',
    moodName: 'Cisternae Labyrinth (E Dorian)',
    droneHz: 82.41, // E2
    chords: [
      [164.81, 196.0, 246.94, 293.66], // Em7
      [146.83, 185.0, 220.0, 293.66], // Dadd9
      [130.81, 196.0, 246.94, 329.63], // Cmaj7
      [123.47, 185.0, 220.0, 293.66], // Bm7
    ],
    motifNotes: [329.63, 369.99, 392.0, 493.88, 554.37, 659.25],
    filterCutoffHz: 720,
    lfoRateHz: 0.09,
    stepMs: 3100,
    padWave: 'sine',
    motifWave: 'triangle',
  },
  golgi_secretory: {
    id: 'golgi_secretory',
    moodName: 'Secretory Cascades (A Lydian)',
    droneHz: 110.0, // A2
    chords: [
      [220.0, 277.18, 329.63, 415.3], // Amaj7
      [185.0, 220.0, 277.18, 329.63], // F#m7
      [146.83, 220.0, 277.18, 369.99], // Dmaj7
      [164.81, 207.65, 246.94, 329.63], // E6
    ],
    motifNotes: [440.0, 493.88, 554.37, 622.25, 659.25, 830.61],
    filterCutoffHz: 980,
    lfoRateHz: 0.13,
    stepMs: 2600,
    padWave: 'sine',
    motifWave: 'sine',
  },
  mitochondria_cristae: {
    id: 'mitochondria_cristae',
    moodName: 'Bioenergetic Dynamo (D Ionian)',
    droneHz: 73.42, // D2
    chords: [
      [146.83, 220.0, 293.66, 369.99], // Dadd9
      [164.81, 220.0, 277.18, 329.63], // A/E
      [123.47, 185.0, 246.94, 293.66], // Bm7
      [196.0, 246.94, 293.66, 369.99], // Gmaj7
    ],
    motifNotes: [293.66, 369.99, 440.0, 554.37, 587.33, 739.99],
    filterCutoffHz: 920,
    lfoRateHz: 0.18,
    stepMs: 2400,
    padWave: 'triangle',
    motifWave: 'triangle',
  },
  proteostasis_vault: {
    id: 'proteostasis_vault',
    moodName: 'Recycling Crucible (F# Aeolian)',
    droneHz: 92.5, // F#2
    chords: [
      [185.0, 220.0, 277.18, 329.63], // F#m7
      [146.83, 185.0, 220.0, 277.18], // Dmaj7
      [164.81, 207.65, 246.94, 329.63], // E6
      [138.59, 164.81, 207.65, 246.94], // C#m7
    ],
    motifNotes: [369.99, 415.3, 440.0, 493.88, 554.37, 659.25],
    filterCutoffHz: 590,
    lfoRateHz: 0.085,
    stepMs: 3450,
    padWave: 'sine',
    motifWave: 'sine',
  },
  membrane_signaling: {
    id: 'membrane_signaling',
    moodName: 'Bilayer Horizon (Eb Lydian)',
    droneHz: 77.78, // Eb2
    chords: [
      [155.56, 196.0, 233.08, 293.66], // Ebmaj7
      [174.61, 207.65, 261.63, 311.13], // Fm7
      [207.65, 261.63, 311.13, 392.0], // Abmaj7
      [116.54, 174.61, 233.08, 293.66], // Bbadd9
    ],
    motifNotes: [311.13, 349.23, 392.0, 440.0, 466.16, 622.25],
    filterCutoffHz: 1020,
    lfoRateHz: 0.14,
    stepMs: 2700,
    padWave: 'sine',
    motifWave: 'triangle',
  },
  endosome_trafficking: {
    id: 'endosome_trafficking',
    moodName: 'Vesicular Currents (C Minor 9)',
    droneHz: 65.41, // C2
    chords: [
      [130.81, 155.56, 196.0, 233.08], // Cm7
      [103.83, 155.56, 196.0, 261.63], // Abmaj7
      [116.54, 174.61, 233.08, 261.63], // Bbadd9
      [196.0, 233.08, 293.66, 349.23], // Gm7
    ],
    motifNotes: [261.63, 311.13, 349.23, 392.0, 466.16, 523.25],
    filterCutoffHz: 740,
    lfoRateHz: 0.12,
    stepMs: 2900,
    padWave: 'triangle',
    motifWave: 'sine',
  },
  cell_division: {
    id: 'cell_division',
    moodName: 'Mitotic Symphony (Bb Lydian)',
    droneHz: 116.54, // Bb2
    chords: [
      [233.08, 293.66, 349.23, 440.0], // Bbmaj7
      [155.56, 233.08, 293.66, 392.0], // Ebmaj9
      [196.0, 233.08, 293.66, 349.23], // Gm7
      [174.61, 220.0, 261.63, 349.23], // Fadd9
    ],
    motifNotes: [466.16, 523.25, 587.33, 659.25, 698.46, 880.0],
    filterCutoffHz: 1160,
    lfoRateHz: 0.15,
    stepMs: 2450,
    padWave: 'sine',
    motifWave: 'triangle',
  },
  problems: {
    id: 'problems',
    moodName: 'Cellular Crisis (G Minor)',
    droneHz: 98.0, // G2
    chords: [
      [196.0, 233.08, 293.66, 349.23], // Gm7
      [155.56, 196.0, 233.08, 293.66], // Ebmaj7
      [174.61, 233.08, 261.63, 349.23], // Fsus4
      [146.83, 174.61, 220.0, 261.63], // Dm7
    ],
    motifNotes: [392.0, 440.0, 466.16, 523.25, 587.33, 698.46],
    filterCutoffHz: 840,
    lfoRateHz: 0.24,
    stepMs: 1850,
    padWave: 'triangle',
    motifWave: 'sine',
  },
};

export function getAmbientProfile(env: AmbientEnvironmentId): AmbientMusicProfile {
  return AMBIENT_MUSIC_PROFILES[env] ?? AMBIENT_MUSIC_PROFILES.lobby;
}

interface ActiveAmbientBed {
  env: AmbientEnvironmentId;
  bedGain: GainNode;
  filter: BiquadFilterNode;
  droneOsc: OscillatorNode;
  padOscs: OscillatorNode[];
  lfoOsc: OscillatorNode;
  lfoGain: GainNode;
}

class ProceduralBioAudio {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private sfxGain: GainNode | null = null;
  private musicGain: GainNode | null = null;

  private volume = 0.6;
  private muted = false;
  private musicEnabled = true;
  private musicVolume = 0.55;

  private currentEnv: AmbientEnvironmentId = 'lobby';
  private activeBed: ActiveAmbientBed | null = null;
  private motifTimer: number | null = null;
  private stepCount = 0;
  private gestureUnlocked = false;
  private tabHidden = false;

  private ensureContext(allowCreate = true): AudioContext | null {
    if (typeof window === 'undefined') return null;
    try {
      if (!this.ctx) {
        if (!allowCreate) return null;
        const AudioCtx =
          window.AudioContext ||
          (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
        if (!AudioCtx) return null;
        this.ctx = new AudioCtx();

        this.masterGain = this.ctx.createGain();
        this.masterGain.gain.value = this.muted ? 0 : this.volume * 0.36;
        this.masterGain.connect(this.ctx.destination);

        this.sfxGain = this.ctx.createGain();
        this.sfxGain.gain.value = 1.0;
        this.sfxGain.connect(this.masterGain);

        this.musicGain = this.ctx.createGain();
        this.musicGain.gain.value = this.computeTargetMusicGain();
        this.musicGain.connect(this.masterGain);
      }
      if (this.ctx.state === 'suspended' && this.gestureUnlocked) {
        void this.ctx.resume();
      }
      return this.ctx;
    } catch {
      return null;
    }
  }

  private computeTargetMusicGain(): number {
    if (this.muted || !this.musicEnabled || this.tabHidden || this.volume <= 0.001) {
      return 0;
    }
    return Math.max(0, Math.min(1, this.musicVolume)) * 0.42;
  }

  private syncGains(): void {
    if (!this.ctx || !this.masterGain || !this.musicGain) return;
    const now = this.ctx.currentTime;
    this.masterGain.gain.setTargetAtTime(this.muted ? 0 : this.volume * 0.36, now, 0.06);
    this.musicGain.gain.setTargetAtTime(this.computeTargetMusicGain(), now, 0.25);
  }

  /**
   * Call from a user pointer/key gesture to unlock Web Audio and begin ambient music.
   */
  public unlockFromGesture(): void {
    this.gestureUnlocked = true;
    const ctx = this.ensureContext(true);
    if (!ctx) return;
    if (ctx.state === 'suspended') {
      void ctx.resume().then(() => {
        if (this.musicEnabled && !this.muted && !this.activeBed) {
          this.startAmbientBed(this.currentEnv);
        }
      });
    } else if (this.musicEnabled && !this.muted && !this.activeBed) {
      this.startAmbientBed(this.currentEnv);
    }
  }

  public setTabHidden(hidden: boolean): void {
    this.tabHidden = hidden;
    this.syncGains();
  }

  public configure(
    volume: number,
    muted: boolean,
    musicEnabled?: boolean,
    musicVolume?: number
  ): void {
    this.volume = Math.max(0, Math.min(1, volume));
    this.muted = muted;
    if (typeof musicEnabled === 'boolean') {
      this.musicEnabled = musicEnabled;
    }
    if (typeof musicVolume === 'number') {
      this.musicVolume = Math.max(0, Math.min(1, musicVolume));
    }
    this.syncGains();

    if (this.muted || !this.musicEnabled) {
      this.stopAmbientBed(true);
    } else if (this.gestureUnlocked && !this.activeBed) {
      this.startAmbientBed(this.currentEnv);
    }
  }

  public setEnvironment(env: AmbientEnvironmentId): void {
    if (env === this.currentEnv && this.activeBed) return;
    this.currentEnv = env;
    if (!this.gestureUnlocked || this.muted || !this.musicEnabled) return;
    this.startAmbientBed(env);
  }

  public getCurrentEnvironment(): AmbientEnvironmentId {
    return this.currentEnv;
  }

  private stopAmbientBed(fadeOut = true): void {
    if (this.motifTimer !== null && typeof window !== 'undefined') {
      window.clearInterval(this.motifTimer);
      this.motifTimer = null;
    }
    const bed = this.activeBed;
    this.activeBed = null;
    if (!bed || !this.ctx) return;

    const now = this.ctx.currentTime;
    const release = fadeOut ? 0.85 : 0.08;
    try {
      bed.bedGain.gain.cancelScheduledValues(now);
      bed.bedGain.gain.setTargetAtTime(0.0001, now, release * 0.3);
      const stopAt = now + release + 0.15;
      bed.droneOsc.stop(stopAt);
      bed.lfoOsc.stop(stopAt);
      for (const osc of bed.padOscs) {
        osc.stop(stopAt);
      }
    } catch {
      // Ignore already stopped oscillators
    }
  }

  private startAmbientBed(env: AmbientEnvironmentId): void {
    const ctx = this.ensureContext(true);
    if (!ctx || !this.musicGain) return;
    if (this.muted || !this.musicEnabled) return;

    // Crossfade out previous environment bed smoothly
    if (this.activeBed) {
      this.stopAmbientBed(true);
    }

    const profile = getAmbientProfile(env);
    const now = ctx.currentTime;

    const bedGain = ctx.createGain();
    bedGain.gain.setValueAtTime(0.0001, now);
    bedGain.gain.setTargetAtTime(1.0, now, 0.55);
    bedGain.connect(this.musicGain);

    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(profile.filterCutoffHz, now);
    filter.Q.setValueAtTime(1.1, now);
    filter.connect(bedGain);

    // Gentle breathing LFO on filter cutoff so the ambient pad feels alive and organic
    const lfoOsc = ctx.createOscillator();
    const lfoGain = ctx.createGain();
    lfoOsc.type = 'sine';
    lfoOsc.frequency.setValueAtTime(profile.lfoRateHz, now);
    lfoGain.gain.setValueAtTime(profile.filterCutoffHz * 0.24, now);
    lfoOsc.connect(lfoGain);
    lfoGain.connect(filter.frequency);
    lfoOsc.start(now);

    // Warm sub-bass cellular drone
    const droneOsc = ctx.createOscillator();
    const droneGain = ctx.createGain();
    droneOsc.type = 'sine';
    droneOsc.frequency.setValueAtTime(profile.droneHz, now);
    droneGain.gain.setValueAtTime(0.24, now);
    droneOsc.connect(droneGain);
    droneGain.connect(filter);
    droneOsc.start(now);

    // 4-voice lush ambient chord pad
    const initialChord = profile.chords[0];
    const padOscs: OscillatorNode[] = [];
    initialChord.forEach((freq, idx) => {
      const osc = ctx.createOscillator();
      const vGain = ctx.createGain();
      osc.type = idx % 2 === 0 ? profile.padWave : 'sine';
      // Subtle organic detune (+/- 3 cents) for lush spatial width
      const detune = (idx - 1.5) * 2.6;
      osc.frequency.setValueAtTime(freq, now);
      osc.detune.setValueAtTime(detune, now);
      vGain.gain.setValueAtTime(idx === 0 ? 0.14 : 0.1, now);
      osc.connect(vGain);
      vGain.connect(filter);
      osc.start(now);
      padOscs.push(osc);
    });

    this.activeBed = {
      env,
      bedGain,
      filter,
      droneOsc,
      padOscs,
      lfoOsc,
      lfoGain,
    };
    this.stepCount = 0;

    // Schedule evolving harmonic progression + gentle crystalline environment motif notes
    if (typeof window !== 'undefined') {
      this.motifTimer = window.setInterval(() => {
        this.tickAmbientMusic();
      }, profile.stepMs);
    }
  }

  private tickAmbientMusic(): void {
    const bed = this.activeBed;
    const ctx = this.ctx;
    if (!bed || !ctx || !this.musicGain) return;
    if (this.muted || !this.musicEnabled || this.tabHidden || ctx.state !== 'running') return;

    const profile = getAmbientProfile(bed.env);
    const now = ctx.currentTime;
    this.stepCount += 1;

    // Every 2 motif ticks, smoothly glide chord voices to the next chord in the progression
    if (this.stepCount % 2 === 0) {
      const chordIdx = Math.floor(this.stepCount / 2) % profile.chords.length;
      const nextChord = profile.chords[chordIdx];
      bed.padOscs.forEach((osc, i) => {
        const targetHz = nextChord[i % nextChord.length];
        osc.frequency.setTargetAtTime(targetHz, now, 0.55);
      });
    }

    // Play a soft, non-intrusive bell/droplet motif note from the environment's modal scale
    // Deterministic gentle musical contour (not jarring random jumps)
    const pattern = [0, 2, 4, 3, 5, 2, 1, 4];
    const noteIdx = pattern[this.stepCount % pattern.length] % profile.motifNotes.length;
    const freq = profile.motifNotes[noteIdx];

    const osc = ctx.createOscillator();
    const noteGain = ctx.createGain();
    const noteFilter = ctx.createBiquadFilter();

    osc.type = profile.motifWave;
    osc.frequency.setValueAtTime(freq, now);

    noteFilter.type = 'lowpass';
    noteFilter.frequency.setValueAtTime(Math.min(2200, profile.filterCutoffHz * 1.9), now);

    noteGain.gain.setValueAtTime(0.0001, now);
    noteGain.gain.linearRampToValueAtTime(0.11, now + 0.14);
    noteGain.gain.exponentialRampToValueAtTime(0.0001, now + 2.1);

    osc.connect(noteFilter);
    noteFilter.connect(noteGain);
    noteGain.connect(bed.bedGain);

    osc.start(now);
    osc.stop(now + 2.2);

    // Occasional soft harmonic shimmer a fifth or octave above every 4th step
    if (this.stepCount % 4 === 1) {
      const shimmerOsc = ctx.createOscillator();
      const shimmerGain = ctx.createGain();
      shimmerOsc.type = 'sine';
      shimmerOsc.frequency.setValueAtTime(freq * 1.5, now + 0.28);
      shimmerGain.gain.setValueAtTime(0.0001, now + 0.28);
      shimmerGain.gain.linearRampToValueAtTime(0.05, now + 0.44);
      shimmerGain.gain.exponentialRampToValueAtTime(0.0001, now + 2.2);
      shimmerOsc.connect(shimmerGain);
      shimmerGain.connect(bed.bedGain);
      shimmerOsc.start(now + 0.28);
      shimmerOsc.stop(now + 2.3);
    }
  }

  public playScan(): void {
    if (this.muted || this.volume <= 0.001) return;
    this.gestureUnlocked = true;
    const ctx = this.ensureContext(true);
    if (!ctx || !this.sfxGain) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(520, now);
    osc.frequency.exponentialRampToValueAtTime(780, now + 0.14);
    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(0.32, now + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.18);
    osc.connect(gain);
    gain.connect(this.sfxGain);
    osc.start(now);
    osc.stop(now + 0.19);
  }

  public playSuccess(stageIndex = 0): void {
    if (this.muted || this.volume <= 0.001) return;
    this.gestureUnlocked = true;
    const ctx = this.ensureContext(true);
    if (!ctx || !this.sfxGain) return;
    const now = ctx.currentTime;
    const baseFreq = 320 + (stageIndex % 7) * 38;
    const freqs = [baseFreq, baseFreq * 1.25, baseFreq * 1.5];
    freqs.forEach((f, idx) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = idx === 0 ? 'triangle' : 'sine';
      osc.frequency.setValueAtTime(f, now + idx * 0.06);
      gain.gain.setValueAtTime(0.001, now + idx * 0.06);
      gain.gain.linearRampToValueAtTime(0.26, now + idx * 0.06 + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.001, now + idx * 0.06 + 0.32);
      osc.connect(gain);
      gain.connect(this.sfxGain!);
      osc.start(now + idx * 0.06);
      osc.stop(now + idx * 0.06 + 0.34);
    });
  }

  public playError(): void {
    if (this.muted || this.volume <= 0.001) return;
    this.gestureUnlocked = true;
    const ctx = this.ensureContext(true);
    if (!ctx || !this.sfxGain) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(195, now);
    osc.frequency.exponentialRampToValueAtTime(125, now + 0.22);
    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(0.2, now + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.24);
    osc.connect(gain);
    gain.connect(this.sfxGain);
    osc.start(now);
    osc.stop(now + 0.25);
  }

  public playMagnifyWarp(entering: boolean): void {
    if (this.muted || this.volume <= 0.001) return;
    this.gestureUnlocked = true;
    const ctx = this.ensureContext(true);
    if (!ctx || !this.sfxGain) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(entering ? 190 : 540, now);
    osc.frequency.exponentialRampToValueAtTime(entering ? 620 : 180, now + 0.55);
    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(0.28, now + 0.08);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.6);
    osc.connect(gain);
    gain.connect(this.sfxGain);
    osc.start(now);
    osc.stop(now + 0.62);
  }

  public playMissionComplete(): void {
    if (this.muted || this.volume <= 0.001) return;
    this.gestureUnlocked = true;
    const ctx = this.ensureContext(true);
    if (!ctx || !this.sfxGain) return;
    const now = ctx.currentTime;
    const chord = [261.63, 329.63, 392.0, 523.25, 659.25];
    chord.forEach((freq, i) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(freq, now + i * 0.08);
      gain.gain.setValueAtTime(0.001, now + i * 0.08);
      gain.gain.linearRampToValueAtTime(0.24, now + i * 0.08 + 0.04);
      gain.gain.exponentialRampToValueAtTime(0.001, now + i * 0.08 + 0.85);
      osc.connect(gain);
      gain.connect(this.sfxGain!);
      osc.start(now + i * 0.08);
      osc.stop(now + i * 0.08 + 0.9);
    });
  }
}

export const bioAudio = new ProceduralBioAudio();
