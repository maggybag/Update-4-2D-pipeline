import { CLIPS } from './storyboard';
import { LofiTrackId, SfxId } from './types';

interface TrackStyle {
  bpm: number;
  chords: number[][];
  bass: number[];
  bassPickups: number[]; // walking chromatic/diatonic lead-in note into next bar
  melodyA: (number | null)[]; // 16-step warm lofi motif A (2 bars of 8th notes)
  melodyB: (number | null)[]; // 16-step variation B
  bellNotes: (number | null)[]; // sparse sparkling rhodes/bell top line
  leadWave: OscillatorType;
  swing: number; // human J Dilla / boom-bap swing ratio on off-beat 8ths
  kickPattern: number[];
  ghostKickSteps: number[];
  snarePattern: number[];
  ghostSnareSteps: number[];
  openHatSteps: number[];
  hatGain: number;
  brightness: number; // base warm low-pass cutoff Hz
  strumMs: number; // staggered human finger roll on Rhodes chords
  vinylLevel: number;
}

export interface MusicEditCue {
  start: number;
  end: number;
  trackId: LofiTrackId;
  energy: number; // 0 = beat drop silence, 0.3 = stripped Rhodes, 0.65 = chill verse, 1.0 = full hook
  filterHz: number; // master music bus low-pass sweep cutoff
  gainMul: number; // scene dynamics multiplier
}

interface ActiveMusicEdit {
  trackId: LofiTrackId;
  energy: number;
  filterHz: number;
  gainMul: number;
}

// 6 LUSH, WARM, STUDIO-VOICED LOFI HIP-HOP / STORYTIME TRACKS
// Real jazz 9th/13th chord voicings, human chord strumming, swung boom-bap pockets, no harsh sawtooth!
const TRACK_PATTERNS: Record<LofiTrackId, TrackStyle> = {
  'morning-haze': {
    // "Neon Boba Dusk" — warm dreamy sunset Rhodes (Fmaj9 → Dm9 → Bbmaj9 → C13sus4)
    bpm: 78,
    chords: [
      [53, 57, 60, 64, 67], // Fmaj9
      [50, 53, 57, 60, 64], // Dm9
      [58, 62, 65, 69, 72], // Bbmaj9
      [55, 58, 62, 65, 69], // Gm9/C13 color
    ],
    bass: [41, 38, 34, 36],
    bassPickups: [39, 36, 35, 40],
    melodyA: [72, null, 74, 76, null, 72, 69, null, 65, null, 69, 72, 74, null, 72, null],
    melodyB: [76, null, 79, 76, 72, null, 74, null, 72, null, 69, 72, 76, null, 74, null],
    bellNotes: [84, null, null, null, 81, null, null, null, 79, null, null, null, 81, null, null, null],
    leadWave: 'sine',
    swing: 0.14,
    kickPattern: [0, 5],
    ghostKickSteps: [3],
    snarePattern: [2, 6],
    ghostSnareSteps: [7],
    openHatSteps: [7],
    hatGain: 0.068,
    brightness: 2650,
    strumMs: 0.016,
    vinylLevel: 0.022,
  },
  'bet-bounce': {
    // "Unbothered Sip" — cool confident jazz-hop pocket (Cm9 → Fm9 → Bb13 → Ebmaj9)
    bpm: 86,
    chords: [
      [60, 63, 67, 70, 74], // Cm9
      [53, 56, 60, 63, 67], // Fm9
      [58, 62, 65, 68, 74], // Bb13
      [51, 55, 58, 62, 65], // Ebmaj9
    ],
    bass: [36, 41, 34, 39],
    bassPickups: [39, 36, 38, 35],
    melodyA: [74, null, 75, 79, null, 74, 70, null, 72, 74, 75, null, 79, 77, 75, null],
    melodyB: [79, null, 77, 75, 74, null, 75, 79, 82, null, 79, 75, 74, null, 70, null],
    bellNotes: [82, null, null, 79, null, null, null, null, 84, null, null, 77, null, null, null, null],
    leadWave: 'triangle',
    swing: 0.15,
    kickPattern: [0, 3, 4],
    ghostKickSteps: [6],
    snarePattern: [2, 6],
    ghostSnareSteps: [5],
    openHatSteps: [3, 7],
    hatGain: 0.082,
    brightness: 3100,
    strumMs: 0.011,
    vinylLevel: 0.019,
  },
  'kitchen-chill': {
    // "Arcade Glow" — silky late-night chill lofi (Am9 → Fmaj9 → Dm9 → G13b9 feel)
    bpm: 82,
    chords: [
      [57, 60, 64, 67, 71], // Am9
      [53, 57, 60, 64, 67], // Fmaj9
      [50, 53, 57, 60, 64], // Dm9
      [55, 59, 62, 64, 69], // G13
    ],
    bass: [33, 41, 38, 31],
    bassPickups: [36, 40, 33, 32],
    melodyA: [76, null, 71, 72, 76, null, 79, null, 74, null, 72, 69, 71, null, 74, null],
    melodyB: [79, null, 76, 74, 72, null, 76, null, 77, 76, 74, 71, 72, null, 69, null],
    bellNotes: [83, null, null, null, 81, null, null, null, 84, null, null, null, 79, null, null, null],
    leadWave: 'sine',
    swing: 0.13,
    kickPattern: [0, 4, 5],
    ghostKickSteps: [7],
    snarePattern: [2, 6],
    ghostSnareSteps: [3],
    openHatSteps: [5],
    hatGain: 0.072,
    brightness: 2850,
    strumMs: 0.015,
    vinylLevel: 0.022,
  },
  'glow-groove': {
    // "Velvet Spotlight" — warm upbeat rehearsal/stage soul lofi (Ebmaj9 → Cm9 → Fm9 → Bb9)
    bpm: 90,
    chords: [
      [51, 55, 58, 62, 65], // Ebmaj9
      [60, 63, 67, 70, 74], // Cm9
      [53, 56, 60, 63, 67], // Fm9
      [58, 62, 65, 68, 72], // Bb9
    ],
    bass: [39, 36, 41, 34],
    bassPickups: [38, 39, 36, 37],
    melodyA: [77, null, 75, 79, 82, null, 79, 75, 77, null, 74, 75, 79, null, 77, null],
    melodyB: [82, null, 79, 77, 75, 77, 79, null, 84, null, 82, 79, 77, 75, 74, null],
    bellNotes: [86, null, null, 82, null, null, 84, null, 82, null, null, 79, null, null, 81, null],
    leadWave: 'triangle',
    swing: 0.11,
    kickPattern: [0, 3, 4],
    ghostKickSteps: [1],
    snarePattern: [2, 6],
    ghostSnareSteps: [7],
    openHatSteps: [3, 7],
    hatGain: 0.088,
    brightness: 3350,
    strumMs: 0.01,
    vinylLevel: 0.018,
  },
  'chaos-comedy': {
    // "Pizza Booth Twist" — cheeky sneaky jazz-lofi tension beat (Gm9 → Ebmaj7#11 → Cm9 → D7alt)
    bpm: 96,
    chords: [
      [55, 58, 62, 65, 69], // Gm9
      [51, 55, 58, 62, 69], // Ebmaj9
      [60, 63, 67, 70, 74], // Cm9
      [50, 54, 57, 60, 66], // D7alt tension color
    ],
    bass: [43, 39, 36, 38],
    bassPickups: [41, 38, 37, 42],
    melodyA: [74, 70, null, 75, 74, null, 70, 67, 72, 67, null, 74, 72, null, 69, null],
    melodyB: [79, 77, 75, null, 74, 70, 72, null, 75, 74, 72, null, 78, 75, 74, null],
    bellNotes: [82, null, null, null, 79, null, null, null, 84, null, null, null, 78, null, null, null],
    leadWave: 'triangle',
    swing: 0.09,
    kickPattern: [0, 2, 4],
    ghostKickSteps: [5, 7],
    snarePattern: [2, 6],
    ghostSnareSteps: [3, 5],
    openHatSteps: [1, 5],
    hatGain: 0.086,
    brightness: 2900,
    strumMs: 0.008,
    vinylLevel: 0.02,
  },
  'day30-triumph': {
    // "Sunset Journal" — warm glowing golden-hour victory lofi (Gmaj9 → Em9 → Cmaj9 → D13)
    bpm: 84,
    chords: [
      [55, 59, 62, 66, 69], // Gmaj9
      [52, 55, 59, 62, 66], // Em9
      [60, 64, 67, 71, 74], // Cmaj9
      [50, 54, 57, 62, 64], // D9add13
    ],
    bass: [43, 40, 36, 38],
    bassPickups: [42, 38, 37, 41],
    melodyA: [78, null, 79, 83, null, 81, 79, null, 76, null, 79, 81, 83, null, 86, null],
    melodyB: [86, null, 83, 81, 79, null, 81, 83, 84, null, 83, 79, 81, null, 83, null],
    bellNotes: [86, null, null, 83, null, null, 81, null, 88, null, null, 83, null, null, 86, null],
    leadWave: 'triangle',
    swing: 0.12,
    kickPattern: [0, 3, 4, 6],
    ghostKickSteps: [1],
    snarePattern: [2, 6],
    ghostSnareSteps: [7],
    openHatSteps: [3, 7],
    hatGain: 0.084,
    brightness: 3500,
    strumMs: 0.013,
    vinylLevel: 0.018,
  },
};

// PRO-EDITED EPISODE 3 MUSIC CUE SHEET
// Switches tracks, drops drums, sweeps low-pass filters, and hits silence beats on exact story moments!
const EPISODE_MUSIC_EDITS: MusicEditCue[][] = [
  // Clip 1 (50.45s): Hook — Boba Café → pressed panini gag → Sister wisdom → Hostile takeover → Crown repo lift
  [
    { start: 0, end: 5.95, trackId: 'morning-haze', energy: 0.45, filterHz: 2100, gainMul: 0.85 },
    { start: 5.95, end: 14.4, trackId: 'chaos-comedy', energy: 0.78, filterHz: 3100, gainMul: 0.96 },
    { start: 14.4, end: 16.0, trackId: 'chaos-comedy', energy: 0.08, filterHz: 1100, gainMul: 0.32 }, // pressed-panini comedic drop!
    { start: 16.0, end: 21.48, trackId: 'chaos-comedy', energy: 0.86, filterHz: 3300, gainMul: 1.0 },
    { start: 21.48, end: 24.1, trackId: 'morning-haze', energy: 0.28, filterHz: 960, gainMul: 0.56 }, // Sister's quiet wisdom!
    { start: 24.1, end: 41.25, trackId: 'chaos-comedy', energy: 0.88, filterHz: 3400, gainMul: 1.02 },
    { start: 41.25, end: 50.45, trackId: 'day30-triumph', energy: 0.96, filterHz: 3800, gainMul: 1.08 },
  ],
  // Clip 2 (44.32s): Trick #1 — Own It (confident cool jazz-hop groove)
  [
    { start: 0, end: 18.66, trackId: 'bet-bounce', energy: 0.82, filterHz: 3200, gainMul: 1.0 },
    { start: 18.66, end: 23.6, trackId: 'bet-bounce', energy: 0.58, filterHz: 2500, gainMul: 0.82 }, // Momo owns it line
    { start: 23.6, end: 42.6, trackId: 'bet-bounce', energy: 0.96, filterHz: 3600, gainMul: 1.06 },
    { start: 42.6, end: 44.32, trackId: 'bet-bounce', energy: 0.35, filterHz: 1500, gainMul: 0.62 },
  ],
  // Clip 3 (61.49s): Trick #2 — The Calm Pause (underwater sweep + dead-air "Are you done?" mic drop!)
  [
    { start: 0, end: 4.58, trackId: 'chaos-comedy', energy: 0.66, filterHz: 2250, gainMul: 0.9 },
    { start: 4.58, end: 33.8, trackId: 'kitchen-chill', energy: 0.84, filterHz: 3150, gainMul: 1.0 },
    { start: 33.8, end: 44.95, trackId: 'kitchen-chill', energy: 0.2, filterHz: 780, gainMul: 0.46 }, // "3 to 5 quiet seconds" tension!
    { start: 44.95, end: 46.25, trackId: 'kitchen-chill', energy: 0.0, filterHz: 600, gainMul: 0.14 }, // "Are you done?" mic drop
    { start: 46.25, end: 61.49, trackId: 'bet-bounce', energy: 0.98, filterHz: 3650, gainMul: 1.08 },
  ],
  // Clip 4 (69.55s): Trick #3 — Real Credit (warm soulful rehearsal build → tense twist ending)
  [
    { start: 0, end: 5.64, trackId: 'chaos-comedy', energy: 0.68, filterHz: 2400, gainMul: 0.92 },
    { start: 5.64, end: 33.95, trackId: 'glow-groove', energy: 0.84, filterHz: 3300, gainMul: 1.0 },
    { start: 33.95, end: 46.5, trackId: 'day30-triumph', energy: 0.56, filterHz: 2450, gainMul: 0.86 }, // genuine credit softens room
    { start: 46.5, end: 64.0, trackId: 'glow-groove', energy: 1.0, filterHz: 3900, gainMul: 1.1 }, // 3-take rehearsal montage!
    { start: 64.0, end: 69.55, trackId: 'chaos-comedy', energy: 0.18, filterHz: 860, gainMul: 0.48 }, // "I spoke way too soon"
  ],
  // Clip 5 (68.24s): Trick #4 — Cut Access (tense booth → silence confrontation → victorious walkout → lonely Kendra)
  [
    { start: 0, end: 8.6, trackId: 'chaos-comedy', energy: 0.72, filterHz: 2350, gainMul: 0.92 },
    { start: 8.6, end: 33.11, trackId: 'chaos-comedy', energy: 0.84, filterHz: 3100, gainMul: 1.0 },
    { start: 33.11, end: 41.3, trackId: 'chaos-comedy', energy: 0.3, filterHz: 1100, gainMul: 0.58 }, // heated argument
    { start: 41.3, end: 56.2, trackId: 'day30-triumph', energy: 0.94, filterHz: 3600, gainMul: 1.08 }, // girls walk out with Momo!
    { start: 56.2, end: 68.24, trackId: 'morning-haze', energy: 0.28, filterHz: 1080, gainMul: 0.52 }, // Kendra sits alone
  ],
  // Clip 6 (63.97s): Trick #5 — Get Curious (curious synth drift → tender question → confident bounce)
  [
    { start: 0, end: 3.36, trackId: 'chaos-comedy', energy: 0.64, filterHz: 2300, gainMul: 0.9 },
    { start: 3.36, end: 17.79, trackId: 'kitchen-chill', energy: 0.82, filterHz: 3050, gainMul: 1.0 },
    { start: 17.79, end: 29.66, trackId: 'morning-haze', energy: 0.42, filterHz: 1550, gainMul: 0.74 }, // genuine curiosity pause
    { start: 29.66, end: 63.97, trackId: 'bet-bounce', energy: 0.96, filterHz: 3700, gainMul: 1.08 }, // "DECLINED" montage!
  ],
  // Clip 7 (52.11s): Trick #6 — Defend Others (tense Paige → warm defense → hushed Janelle → full triumph)
  [
    { start: 0, end: 5.66, trackId: 'chaos-comedy', energy: 0.7, filterHz: 2250, gainMul: 0.92 },
    { start: 5.66, end: 22.9, trackId: 'morning-haze', energy: 0.6, filterHz: 2400, gainMul: 0.88 },
    { start: 22.9, end: 32.96, trackId: 'glow-groove', energy: 0.86, filterHz: 3350, gainMul: 1.02 }, // Momo stands up for Janelle
    { start: 32.96, end: 39.08, trackId: 'morning-haze', energy: 0.3, filterHz: 1180, gainMul: 0.56 }, // Janelle opens up
    { start: 39.08, end: 52.11, trackId: 'day30-triumph', energy: 1.0, filterHz: 3900, gainMul: 1.1 }, // full group respect!
  ],
  // Clip 8 (57.77s): Outro & Recap (warm golden sunset bedroom → full victory → smooth gentle fadeout)
  [
    { start: 0, end: 14.0, trackId: 'morning-haze', energy: 0.64, filterHz: 2850, gainMul: 0.95 },
    { start: 14.0, end: 44.0, trackId: 'day30-triumph', energy: 0.96, filterHz: 3800, gainMul: 1.08 },
    { start: 44.0, end: 55.6, trackId: 'day30-triumph', energy: 1.0, filterHz: 4100, gainMul: 1.1 },
    { start: 55.6, end: 57.77, trackId: 'day30-triumph', energy: 0.45, filterHz: 1900, gainMul: 0.55 },
  ],
];

export function getMusicEditForMoment(clipIndex: number, offsetSec: number): ActiveMusicEdit {
  const cues = EPISODE_MUSIC_EDITS[clipIndex];
  const fallbackTrack = CLIPS[Math.max(0, Math.min(CLIPS.length - 1, clipIndex))]?.trackId ?? 'morning-haze';
  if (!cues || cues.length === 0) {
    return { trackId: fallbackTrack, energy: 0.85, filterHz: 3200, gainMul: 1.0 };
  }
  const t = Math.max(0, offsetSec);
  for (let i = cues.length - 1; i >= 0; i--) {
    if (t >= cues[i].start) {
      return {
        trackId: cues[i].trackId,
        energy: cues[i].energy,
        filterHz: cues[i].filterHz,
        gainMul: cues[i].gainMul,
      };
    }
  }
  return {
    trackId: cues[0].trackId,
    energy: cues[0].energy,
    filterHz: cues[0].filterHz,
    gainMul: cues[0].gainMul,
  };
}

function midiToHz(midi: number): number {
  return 440 * Math.pow(2, (midi - 69) / 12);
}

function parsePcmWav(ctx: AudioContext, ab: ArrayBuffer): AudioBuffer | null {
  try {
    const view = new DataView(ab);
    if (view.byteLength < 44) return null;
    const tag = (off: number) =>
      String.fromCharCode(view.getUint8(off), view.getUint8(off + 1), view.getUint8(off + 2), view.getUint8(off + 3));
    if (tag(0) !== 'RIFF' || tag(8) !== 'WAVE') return null;

    let offset = 12;
    let channels = 1;
    let sampleRate = 24000;
    let bitsPerSample = 16;
    let dataOffset = -1;
    let dataSize = 0;

    while (offset + 8 <= view.byteLength) {
      const id = tag(offset);
      const size = view.getUint32(offset + 4, true);
      if (id === 'fmt ' && size >= 16) {
        if (view.getUint16(offset + 8, true) !== 1) return null;
        channels = view.getUint16(offset + 10, true);
        sampleRate = view.getUint32(offset + 12, true);
        bitsPerSample = view.getUint16(offset + 22, true);
      } else if (id === 'data') {
        dataOffset = offset + 8;
        dataSize = Math.min(size, view.byteLength - dataOffset);
        break;
      }
      offset += 8 + size + (size % 2);
    }

    if (dataOffset < 0 || bitsPerSample !== 16 || channels < 1) return null;
    const frameCount = Math.floor(dataSize / (2 * channels));
    if (frameCount <= 0) return null;

    const buffer = ctx.createBuffer(channels, frameCount, sampleRate);
    for (let ch = 0; ch < channels; ch++) {
      const out = buffer.getChannelData(ch);
      for (let i = 0; i < frameCount; i++) {
        out[i] = view.getInt16(dataOffset + (i * channels + ch) * 2, true) / 32768;
      }
    }
    return buffer;
  } catch {
    return null;
  }
}

// Subtle warm analog vinyl dust + tiny crackle bed (authentic lofi soul!)
function createVinylBuffer(ctx: BaseAudioContext): AudioBuffer {
  const len = Math.floor(ctx.sampleRate * 4.0);
  const buf = ctx.createBuffer(2, len, ctx.sampleRate);
  for (let ch = 0; ch < 2; ch++) {
    const data = buf.getChannelData(ch);
    let hiss = 0;
    for (let i = 0; i < len; i++) {
      const n = Math.random() * 2 - 1;
      // Warm pink-ish floor hiss
      hiss = hiss * 0.92 + n * 0.08;
      let val = hiss * 0.14;
      // Occasional tiny soft vinyl pops
      if (Math.random() < 0.00055) {
        val += (Math.random() * 2 - 1) * (0.28 + Math.random() * 0.42);
      }
      data[i] = val;
    }
  }
  return buf;
}

export class VideoSoundEngine {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private voiceGain: GainNode | null = null;
  private musicGain: GainNode | null = null;
  private musicSweepFilter: BiquadFilterNode | null = null;
  private musicReverbSend: GainNode | null = null;
  private sfxGain: GainNode | null = null;
  private analyser: AnalyserNode | null = null;
  private exportDest: MediaStreamAudioDestinationNode | null = null;
  private freqBuf: Uint8Array<ArrayBuffer> = new Uint8Array(new ArrayBuffer(128));
  private vinylSource: AudioBufferSourceNode | null = null;
  private vinylGain: GainNode | null = null;

  private clipBuffers: Map<number, AudioBuffer> = new Map();
  private loadingPromises: Map<number, Promise<AudioBuffer | null>> = new Map();
  private onLoadState?: (loadedIndices: number[]) => void;

  private activeSource: AudioBufferSourceNode | null = null;
  private isPlayingVoice = false;
  private clipStartCtxTime: number | null = null;
  private clipStartOffset = 0;
  private clipDuration = 0;
  private playbackRate = 1;
  private masterVolume = 0.96;
  private musicLevel = 0.34; // Lush cozy lofi presence tucked gracefully under dialogue!
  private sfxLevel = 1.0; // Crisp, punchy SFX clearly audible above voice & music
  private muted = false;
  private musicEnabled = true;
  private sfxEnabled = true;

  private currentTrack: LofiTrackId = 'morning-haze';
  private activeEdit: ActiveMusicEdit = { trackId: 'morning-haze', energy: 0.78, filterHz: 3000, gainMul: 1.0 };
  private musicTimer: number | null = null;
  private stepIdx = 0;
  private noiseBuffer: AudioBuffer | null = null;
  private giggleBuffer: AudioBuffer | null = null;
  private giggleRawBytes: ArrayBuffer | null = null;
  private giggleLoading: Promise<AudioBuffer | null> | null = null;
  private smoothedAmp = 0;

  setLoadListener(cb: (loaded: number[]) => void) {
    this.onLoadState = cb;
  }

  ensureContext(): AudioContext {
    if (!this.ctx) {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      this.ctx = new AudioCtx();
      this.masterGain = this.ctx.createGain();
      this.voiceGain = this.ctx.createGain();
      this.musicGain = this.ctx.createGain();
      this.sfxGain = this.ctx.createGain();
      this.analyser = this.ctx.createAnalyser();
      this.analyser.fftSize = 256;
      this.analyser.smoothingTimeConstant = 0.55;
      this.freqBuf = new Uint8Array(new ArrayBuffer(this.analyser.frequencyBinCount));
      this.exportDest = this.ctx.createMediaStreamDestination();

      this.voiceGain.gain.value = 1.0;
      this.musicGain.gain.value = this.musicEnabled ? this.musicLevel : 0;
      this.sfxGain.gain.value = this.sfxEnabled ? this.sfxLevel : 0;
      this.masterGain.gain.value = this.muted ? 0 : this.masterVolume;

      // Lightweight studio lofi bus (zero-CPU-lag replacement for heavy real-time ConvolverNode & 2x WaveShaper!)
      this.musicSweepFilter = this.ctx.createBiquadFilter();
      this.musicSweepFilter.type = 'lowpass';
      this.musicSweepFilter.frequency.value = 3000;
      this.musicSweepFilter.Q.value = 0.72;

      const musicDip = this.ctx.createBiquadFilter();
      musicDip.type = 'peaking';
      musicDip.frequency.value = 2150;
      musicDip.Q.value = 1.05;
      musicDip.gain.value = -5.0; // carves crisp pocket for Momo's narration!

      const musicWarm = this.ctx.createBiquadFilter();
      musicWarm.type = 'lowshelf';
      musicWarm.frequency.value = 180;
      musicWarm.gain.value = 2.4;

      // Featherweight warm analog slap-delay space (gives lush Rhodes room width at ~1% CPU cost!)
      const spaceDelay = this.ctx.createDelay(0.5);
      spaceDelay.delayTime.value = 0.175;
      const spaceLp = this.ctx.createBiquadFilter();
      spaceLp.type = 'lowpass';
      spaceLp.frequency.value = 1950;
      const spaceFb = this.ctx.createGain();
      spaceFb.gain.value = 0.24;
      this.musicReverbSend = this.ctx.createGain();
      this.musicReverbSend.gain.value = 0.14;

      this.musicGain.connect(this.musicSweepFilter);
      this.musicGain.connect(this.musicReverbSend);
      this.musicReverbSend.connect(spaceDelay);
      spaceDelay.connect(spaceLp);
      spaceLp.connect(spaceFb);
      spaceFb.connect(spaceDelay);
      spaceLp.connect(this.musicSweepFilter);

      this.musicSweepFilter.connect(musicWarm);
      musicWarm.connect(musicDip);
      musicDip.connect(this.masterGain);

      this.voiceGain.connect(this.analyser);
      this.analyser.connect(this.masterGain);
      this.sfxGain.connect(this.masterGain);

      this.masterGain.connect(this.ctx.destination);
      this.masterGain.connect(this.exportDest);

      this.noiseBuffer = this.createNoiseBuffer(this.ctx);

      // Gentle looping vinyl dust bed routed straight through the music filter bus
      const vinylBuf = createVinylBuffer(this.ctx);
      this.vinylGain = this.ctx.createGain();
      this.vinylGain.gain.value = 0.02;
      this.vinylSource = this.ctx.createBufferSource();
      this.vinylSource.buffer = vinylBuf;
      this.vinylSource.loop = true;
      this.vinylSource.connect(this.vinylGain);
      this.vinylGain.connect(this.musicGain);
      this.vinylSource.start();
      void this.ensureGiggleLoaded(this.ctx);
    }
    if (!this.giggleBuffer && !this.giggleLoading) {
      void this.ensureGiggleLoaded(this.ctx);
    }
    if (this.ctx.state === 'suspended') {
      void this.ctx.resume();
    }
    return this.ctx;
  }

  private createNoiseBuffer(ctx: BaseAudioContext): AudioBuffer {
    const len = Math.floor(ctx.sampleRate * 1.2);
    const buf = ctx.createBuffer(1, len, ctx.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < len; i++) data[i] = Math.random() * 2 - 1;
    return buf;
  }

  getExportAudioTrack(): MediaStreamTrack | null {
    this.ensureContext();
    const tracks = this.exportDest?.stream.getAudioTracks();
    return tracks && tracks.length > 0 ? tracks[0] : null;
  }

  async loadClip(index: number): Promise<AudioBuffer | null> {
    if (index < 0 || index >= CLIPS.length) return null;
    if (this.clipBuffers.has(index)) return this.clipBuffers.get(index)!;
    if (this.loadingPromises.has(index)) return this.loadingPromises.get(index)!;

    const ctx = this.ensureContext();
    const promise = (async () => {
      try {
        const res = await fetch(CLIPS[index].audioUrl);
        if (!res.ok) return null;
        const ab = await res.arrayBuffer();
        let buffer = parsePcmWav(ctx, ab);
        if (!buffer) buffer = await ctx.decodeAudioData(ab.slice(0));
        this.clipBuffers.set(index, buffer);
        this.onLoadState?.(Array.from(this.clipBuffers.keys()));
        return buffer;
      } catch {
        return null;
      } finally {
        this.loadingPromises.delete(index);
      }
    })();

    this.loadingPromises.set(index, promise);
    return promise;
  }

  private async ensureGiggleBytes(): Promise<ArrayBuffer | null> {
    if (this.giggleRawBytes) return this.giggleRawBytes;
    try {
      const res = await fetch('/assets/aistudio/voiceofruthie-giggle-338193_16e5fc33.mp3');
      if (!res.ok) return null;
      this.giggleRawBytes = await res.arrayBuffer();
      return this.giggleRawBytes;
    } catch {
      return null;
    }
  }

  private ensureGiggleLoaded(ctx: BaseAudioContext): Promise<AudioBuffer | null> {
    if (this.giggleBuffer) return Promise.resolve(this.giggleBuffer);
    if (this.giggleLoading) return this.giggleLoading;
    this.giggleLoading = (async () => {
      try {
        const raw = await this.ensureGiggleBytes();
        if (!raw) return null;
        const decoded = await ctx.decodeAudioData(raw.slice(0));
        this.giggleBuffer = decoded;
        return decoded;
      } catch {
        return null;
      } finally {
        this.giggleLoading = null;
      }
    })();
    return this.giggleLoading;
  }

  prefetchAllInBackground() {
    void (async () => {
      await this.ensureGiggleBytes();
      if (this.ctx) void this.ensureGiggleLoaded(this.ctx);
      for (let i = 0; i < CLIPS.length; i++) {
        await this.loadClip(i);
        await new Promise((r) => setTimeout(r, 180));
      }
    })();
  }

  isClipLoaded(index: number): boolean {
    return this.clipBuffers.has(index);
  }

  getClipBuffer(index: number): AudioBuffer | null {
    return this.clipBuffers.get(index) ?? null;
  }

  computeClipVoiceAmplitude(clipIndex: number, offsetSec: number, prevAmp: number): number {
    const buf = this.clipBuffers.get(clipIndex);
    if (!buf) return prevAmp * 0.8;
    const data = buf.getChannelData(0);
    const sr = buf.sampleRate;
    const center = Math.floor(offsetSec * sr);
    const halfWin = Math.floor(sr * 0.014);
    const start = Math.max(0, center - halfWin);
    const end = Math.min(data.length, center + halfWin);
    if (end <= start) return prevAmp * 0.8;
    let sum = 0;
    for (let i = start; i < end; i++) {
      const v = data[i];
      sum += v * v;
    }
    const rms = Math.sqrt(sum / (end - start));
    const norm = Math.min(1, Math.max(0, (rms - 0.014) * 10.5));
    return prevAmp * 0.35 + norm * 0.65;
  }

  setVolume(v: number) {
    this.masterVolume = Math.max(0, Math.min(1, v));
    if (this.masterGain && this.ctx) {
      this.masterGain.gain.setTargetAtTime(this.muted ? 0 : this.masterVolume, this.ctx.currentTime, 0.04);
    }
  }

  setMusicVolume(v: number) {
    this.musicLevel = Math.max(0, Math.min(0.85, v));
    this.applyMusicBusDynamics();
  }

  setMuted(m: boolean) {
    this.muted = m;
    if (this.masterGain && this.ctx) {
      this.masterGain.gain.setTargetAtTime(this.muted ? 0 : this.masterVolume, this.ctx.currentTime, 0.04);
    }
  }

  setMusicEnabled(enabled: boolean) {
    this.musicEnabled = enabled;
    this.applyMusicBusDynamics();
  }

  setSfxEnabled(enabled: boolean) {
    this.sfxEnabled = enabled;
    if (this.sfxGain && this.ctx) {
      this.sfxGain.gain.setTargetAtTime(enabled ? this.sfxLevel : 0, this.ctx.currentTime, 0.05);
    }
  }

  isContextRunning(): boolean {
    return Boolean(this.ctx && this.ctx.state === 'running');
  }

  private getCurrentPlaybackCtxTime(): number | null {
    if (!this.ctx) return null;
    const rawLatency = (this.ctx as AudioContext & { outputLatency?: number }).outputLatency;
    const fallbackLatency =
      typeof rawLatency === 'number' && Number.isFinite(rawLatency) && rawLatency > 0
        ? Math.min(0.25, rawLatency)
        : 0;
    if (typeof this.ctx.getOutputTimestamp === 'function') {
      const ts = this.ctx.getOutputTimestamp();
      if (ts && typeof ts.contextTime === 'number' && Number.isFinite(ts.contextTime) && ts.contextTime > 0) {
        if (this.ctx.currentTime - ts.contextTime >= -0.05 && this.ctx.currentTime - ts.contextTime <= 0.35) {
          return ts.contextTime;
        }
      }
    }
    return Math.max(0, this.ctx.currentTime - fallbackLatency);
  }

  setPlaybackRate(rate: number) {
    if (this.isPlayingVoice && this.ctx && this.clipStartCtxTime !== null) {
      const nowCtx = this.getCurrentPlaybackCtxTime() ?? this.ctx.currentTime;
      const current = this.clipStartOffset + Math.max(0, nowCtx - this.clipStartCtxTime) * this.playbackRate;
      this.clipStartOffset = Math.max(0, Math.min(this.clipDuration, current));
      this.clipStartCtxTime = nowCtx;
    }
    this.playbackRate = rate;
    if (this.activeSource) this.activeSource.playbackRate.value = rate;
  }

  getCurrentClipTime(): number | null {
    if (!this.isPlayingVoice || !this.ctx || this.clipStartCtxTime === null) return null;
    const nowCtx = this.getCurrentPlaybackCtxTime();
    if (nowCtx === null) return null;
    const t = this.clipStartOffset + Math.max(0, nowCtx - this.clipStartCtxTime) * this.playbackRate;
    return Math.max(0, Math.min(this.clipDuration || t, t));
  }

  private applyMusicBusDynamics(timeConst = 0.22) {
    if (!this.ctx || !this.musicGain) return;
    if (!this.musicEnabled) {
      this.musicGain.gain.setTargetAtTime(0, this.ctx.currentTime, 0.08);
      return;
    }
    const voiceDuck = this.isPlayingVoice ? 0.72 : 1.0;
    const targetGain = this.musicLevel * voiceDuck * this.activeEdit.gainMul;
    this.musicGain.gain.setTargetAtTime(targetGain, this.ctx.currentTime, timeConst);
    if (this.musicSweepFilter) {
      this.musicSweepFilter.frequency.setTargetAtTime(this.activeEdit.filterHz, this.ctx.currentTime, 0.26);
    }
    if (this.vinylGain) {
      const prog = TRACK_PATTERNS[this.currentTrack];
      this.vinylGain.gain.setTargetAtTime(
        this.musicEnabled && this.activeEdit.energy > 0.02 ? prog.vinylLevel : prog.vinylLevel * 0.45,
        this.ctx.currentTime,
        0.25
      );
    }
  }

  // Smooth real-time timeline cue updater called from playback loop — swaps tracks, filters & drum intensity cleanly!
  syncMusicEdit(clipIndex: number, offsetSec: number) {
    const next = getMusicEditForMoment(clipIndex, offsetSec);
    const trackChanged = next.trackId !== this.currentTrack;
    const paramChanged =
      Math.abs(next.energy - this.activeEdit.energy) > 0.02 ||
      Math.abs(next.filterHz - this.activeEdit.filterHz) > 40 ||
      Math.abs(next.gainMul - this.activeEdit.gainMul) > 0.02;

    if (!trackChanged && !paramChanged) return;
    this.activeEdit = next;
    if (trackChanged) {
      this.setTrack(next.trackId);
    }
    this.applyMusicBusDynamics(trackChanged ? 0.16 : 0.24);
  }

  private stopVoiceInternal(restoreMusic: boolean) {
    if (this.activeSource) {
      try {
        this.activeSource.onended = null;
        this.activeSource.stop();
        this.activeSource.disconnect();
      } catch {
        // ignore
      }
      this.activeSource = null;
    }
    this.isPlayingVoice = false;
    this.clipStartCtxTime = null;
    if (restoreMusic) this.applyMusicBusDynamics(0.22);
  }

  private startDecodedClip(
    ctx: AudioContext,
    clipIndex: number,
    buf: AudioBuffer,
    offsetSec: number,
    onEnded?: () => void
  ): boolean {
    const src = ctx.createBufferSource();
    src.buffer = buf;
    src.playbackRate.value = this.playbackRate;
    src.connect(this.voiceGain!);

    const safeOffset = Math.max(0, Math.min(buf.duration - 0.05, offsetSec));
    this.isPlayingVoice = true;
    this.activeSource = src;
    this.clipDuration = buf.duration;
    this.clipStartOffset = safeOffset;
    this.clipStartCtxTime = ctx.currentTime;

    src.onended = () => {
      if (this.activeSource === src) {
        this.activeSource = null;
        this.isPlayingVoice = false;
        this.clipStartCtxTime = null;
        onEnded?.();
      }
    };

    src.start(0, safeOffset);
    const edit = getMusicEditForMoment(clipIndex, safeOffset);
    this.activeEdit = edit;
    this.setTrack(edit.trackId);
    this.startMusicLoop();
    this.applyMusicBusDynamics(0.18);
    return true;
  }

  playClipSync(clipIndex: number, offsetSec: number, onEnded?: () => void): boolean {
    const buf = this.clipBuffers.get(clipIndex);
    if (!buf) return false;
    const ctx = this.ensureContext();
    this.stopVoiceInternal(false);
    return this.startDecodedClip(ctx, clipIndex, buf, offsetSec, onEnded);
  }

  async playClipFrom(clipIndex: number, offsetSec: number, onEnded?: () => void): Promise<boolean> {
    const ctx = this.ensureContext();
    if (ctx.state === 'suspended') {
      try {
        await ctx.resume();
      } catch {
        // continue best-effort
      }
    }
    if (this.clipBuffers.has(clipIndex)) {
      return this.playClipSync(clipIndex, offsetSec, onEnded);
    }
    this.stopVoiceInternal(false);
    const buf = await this.loadClip(clipIndex);
    if (!buf) {
      this.applyMusicBusDynamics(0.2);
      return false;
    }
    if (ctx.state === 'suspended') {
      try {
        await ctx.resume();
      } catch {
        // continue best-effort
      }
    }
    return this.startDecodedClip(ctx, clipIndex, buf, offsetSec, onEnded);
  }

  stopVoice() {
    this.stopVoiceInternal(true);
  }

  pauseAll() {
    this.stopVoice();
    this.stopMusicLoop();
  }

  getVoiceAmplitude(): number {
    if (!this.analyser || !this.isPlayingVoice) {
      this.smoothedAmp *= 0.8;
      return this.smoothedAmp;
    }
    this.analyser.getByteTimeDomainData(this.freqBuf);
    let sum = 0;
    for (let i = 0; i < this.freqBuf.length; i++) {
      const v = (this.freqBuf[i] - 128) / 128;
      sum += v * v;
    }
    const rms = Math.sqrt(sum / this.freqBuf.length);
    const norm = Math.min(1, Math.max(0, (rms - 0.014) * 10.5));
    this.smoothedAmp = this.smoothedAmp * 0.35 + norm * 0.65;
    return this.smoothedAmp;
  }

  setTrack(trackId: LofiTrackId) {
    if (this.currentTrack === trackId) return;
    this.currentTrack = trackId;
    this.stepIdx = 0; // adaptive setTimeout loop reads currentTrack on next beat seamlessly without tearing down!
  }

  // Lush studio lofi step scheduler — humanized Rhodes chord rolls, swung boom-bap, warm bass, ghost hats!
  private scheduleMusicStep(
    ctx: BaseAudioContext,
    dest: AudioNode,
    noiseBuffer: AudioBuffer | null,
    trackId: LofiTrackId,
    stepIdx: number,
    now: number,
    energy = 0.85
  ) {
    if (energy <= 0.04) return; // Dramatic beat-drop silence!

    const prog = TRACK_PATTERNS[trackId];
    const stepSec = 60 / prog.bpm / 2; // 8th-note steps
    const phraseStep = stepIdx % 64; // 8-bar A/B musical phrasing with turnaround fills
    const isSectionB = phraseStep >= 32;
    const step = phraseStep % 32;
    const bar = Math.floor(step / 8);
    const beat = step % 8;
    const isOdd = beat % 2 === 1;
    const swingOffset = isOdd ? prog.swing * stepSec : 0;
    const chord = prog.chords[bar % prog.chords.length];
    const isTurnaroundBar = bar === 3;

    // 1. Warm Analog Rhodes Electric Piano Chords (lightweight shared-filter voice = lush warmth, ~80% fewer nodes!)
    const playChord =
      beat === 0 ||
      (energy >= 0.5 && beat === 3) ||
      (isSectionB && energy >= 0.7 && beat === 6);
    if (playChord) {
      const chordVel = beat === 0 ? 0.24 : beat === 3 ? 0.135 : 0.1;
      const chordDur = beat === 0 ? stepSec * 5.2 : stepSec * 2.5;
      const tChord = now + swingOffset * (beat === 3 ? 0.8 : 0);
      const liveNotes = chord.slice(0, 4); // rich 4-note jazz voicing without excess osc churn

      const chordLp = ctx.createBiquadFilter();
      chordLp.type = 'lowpass';
      chordLp.frequency.setValueAtTime(prog.brightness * (energy < 0.45 ? 0.68 : 1.0), tChord);
      chordLp.frequency.exponentialRampToValueAtTime(Math.max(600, prog.brightness * 0.42), tChord + chordDur * 0.85);

      const chordEnv = ctx.createGain();
      chordEnv.gain.setValueAtTime(0.0008, tChord);
      chordEnv.gain.linearRampToValueAtTime(chordVel, tChord + 0.02);
      chordEnv.gain.exponentialRampToValueAtTime(0.0008, tChord + chordDur);

      chordLp.connect(chordEnv);
      chordEnv.connect(dest);

      liveNotes.forEach((m, idx) => {
        const noteStart = tChord + idx * prog.strumMs;
        const osc = ctx.createOscillator();
        osc.type = idx % 2 === 0 ? 'sine' : 'triangle';
        osc.frequency.value = midiToHz(m) * (idx % 2 === 0 ? 0.999 : 1.001);
        osc.connect(chordLp);
        osc.start(noteStart);
        osc.stop(noteStart + chordDur + 0.04);
      });

      // Single crisp top bell tine shimmer on bar downbeat
      if (beat === 0 && liveNotes.length > 0) {
        const tine = ctx.createOscillator();
        const tineEnv = ctx.createGain();
        tine.type = 'sine';
        tine.frequency.value = midiToHz(liveNotes[liveNotes.length - 1] + 12);
        tineEnv.gain.setValueAtTime(0.0008, tChord);
        tineEnv.gain.linearRampToValueAtTime(0.055, tChord + 0.006);
        tineEnv.gain.exponentialRampToValueAtTime(0.0008, tChord + 0.28);
        tine.connect(tineEnv);
        tineEnv.connect(chordLp);
        tine.start(tChord);
        tine.stop(tChord + 0.32);
      }
    }

    // 2. Round Warm Upright/Sub Bassline with Walking Pickup Notes
    if (energy >= 0.36 && (beat === 0 || beat === 4 || (beat === 3 && energy >= 0.6) || (isTurnaroundBar && beat === 7))) {
      const bassRoot = prog.bass[bar % prog.bass.length];
      let note = bassRoot;
      if (beat === 7 && isTurnaroundBar) note = prog.bassPickups[bar % prog.bassPickups.length];
      else if (beat === 3) note = bassRoot + 7;
      else if (beat === 4 && isSectionB) note = bassRoot + (bar % 2 === 0 ? 12 : 0);

      const bassStart = now + swingOffset * 0.7;
      const bassDur = beat === 7 ? stepSec * 1.1 : beat === 3 ? stepSec * 1.0 : stepSec * 3.1;
      const bOsc = ctx.createOscillator();
      const bSub = ctx.createOscillator();
      const bLp = ctx.createBiquadFilter();
      const bGain = ctx.createGain();
      const subGain = ctx.createGain();

      bOsc.type = 'triangle';
      bSub.type = 'sine';
      bOsc.frequency.value = midiToHz(note);
      bSub.frequency.value = midiToHz(note - 12 < 28 ? note : note - 12);
      subGain.gain.value = 0.38;

      bLp.type = 'lowpass';
      bLp.frequency.value = 540;
      const bPeak = (beat === 0 || beat === 4 ? 0.3 : 0.19) * Math.min(1, energy + 0.2);
      bGain.gain.setValueAtTime(0.0008, bassStart);
      bGain.gain.linearRampToValueAtTime(bPeak, bassStart + 0.016);
      bGain.gain.exponentialRampToValueAtTime(0.0008, bassStart + bassDur);

      bOsc.connect(bLp);
      bSub.connect(subGain);
      subGain.connect(bLp);
      bLp.connect(bGain);
      bGain.connect(dest);

      bOsc.start(bassStart);
      bSub.start(bassStart);
      bOsc.stop(bassStart + bassDur + 0.04);
      bSub.stop(bassStart + bassDur + 0.04);
    }

    // 3. Cozy Mellow Rhodes/Pluck Melody Hook (enters softly during verse, shines on full hook!)
    if (energy >= 0.52) {
      const activeMel = isSectionB ? prog.melodyB : prog.melodyA;
      const mNote = activeMel[step % activeMel.length];
      if (mNote !== null) {
        const mStart = now + swingOffset;
        const mDur = stepSec * 2.15;
        const mOsc = ctx.createOscillator();
        const mHarm = ctx.createOscillator();
        const mFilter = ctx.createBiquadFilter();
        const mEnv = ctx.createGain();
        const hGain = ctx.createGain();

        mOsc.type = prog.leadWave;
        mHarm.type = 'sine';
        mOsc.frequency.value = midiToHz(mNote);
        mHarm.frequency.value = midiToHz(mNote + 12);
        hGain.gain.value = 0.18;

        mFilter.type = 'lowpass';
        mFilter.frequency.setValueAtTime(prog.brightness * 0.95, mStart);
        mFilter.frequency.exponentialRampToValueAtTime(950, mStart + mDur);

        const mPeak = (isSectionB ? 0.115 : 0.09) * Math.min(1, energy + 0.12);
        mEnv.gain.setValueAtTime(0.0008, mStart);
        mEnv.gain.linearRampToValueAtTime(mPeak, mStart + 0.012);
        mEnv.gain.exponentialRampToValueAtTime(0.0008, mStart + mDur);

        mOsc.connect(mFilter);
        mHarm.connect(hGain);
        hGain.connect(mFilter);
        mFilter.connect(mEnv);
        mEnv.connect(dest);

        mOsc.start(mStart);
        mHarm.start(mStart);
        mOsc.stop(mStart + mDur + 0.04);
        mHarm.stop(mStart + mDur + 0.04);
      }
    }

    // 4. Sparkling Lofi Bell / Music-Box Counter-Line during high-energy hooks!
    if (energy >= 0.86) {
      const bell = prog.bellNotes[step % prog.bellNotes.length];
      if (bell !== null) {
        const bStart = now + swingOffset;
        const bOsc = ctx.createOscillator();
        const bEnv = ctx.createGain();
        bOsc.type = 'sine';
        bOsc.frequency.value = midiToHz(bell);
        bEnv.gain.setValueAtTime(0.0006, bStart);
        bEnv.gain.linearRampToValueAtTime(0.048, bStart + 0.008);
        bEnv.gain.exponentialRampToValueAtTime(0.0006, bStart + 0.65);
        bOsc.connect(bEnv);
        bEnv.connect(dest);
        bOsc.start(bStart);
        bOsc.stop(bStart + 0.7);
      }
    }

    // 5. Warm Vinyl Boom-Bap Kick Drum (with subtle ghost kicks during full groove!)
    const hitKick =
      energy >= 0.5 &&
      (prog.kickPattern.includes(beat) || (energy >= 0.82 && prog.ghostKickSteps.includes(beat)));
    if (hitKick) {
      const isGhost = !prog.kickPattern.includes(beat);
      const kStart = now + (isOdd ? swingOffset * 0.85 : 0);
      const kick = ctx.createOscillator();
      const kLp = ctx.createBiquadFilter();
      const kg = ctx.createGain();
      kick.type = 'sine';
      kick.frequency.setValueAtTime(isGhost ? 115 : 138, kStart);
      kick.frequency.exponentialRampToValueAtTime(42, kStart + 0.12);
      kLp.type = 'lowpass';
      kLp.frequency.value = 380;
      kg.gain.setValueAtTime(isGhost ? 0.18 : 0.42, kStart);
      kg.gain.exponentialRampToValueAtTime(0.001, kStart + (isGhost ? 0.11 : 0.2));
      kick.connect(kLp);
      kLp.connect(kg);
      kg.connect(dest);
      kick.start(kStart);
      kick.stop(kStart + 0.22);
    }

    // 6. Crisp Woody Lofi Rimshot + Soft Brushed Snare (+ gentle turnaround fill!)
    const isMainSnare = energy >= 0.5 && prog.snarePattern.includes(beat);
    const isGhostSnare =
      energy >= 0.76 &&
      (prog.ghostSnareSteps.includes(beat) || (isTurnaroundBar && beat === 7));
    if ((isMainSnare || isGhostSnare) && noiseBuffer) {
      const sStart = now + swingOffset * 0.6;
      const src = ctx.createBufferSource();
      src.buffer = noiseBuffer;
      const bp = ctx.createBiquadFilter();
      bp.type = 'bandpass';
      bp.frequency.value = isMainSnare ? 1750 : 2100;
      bp.Q.value = 1.15;
      const sg = ctx.createGain();
      sg.gain.setValueAtTime(isMainSnare ? 0.135 : 0.06, sStart);
      sg.gain.exponentialRampToValueAtTime(0.001, sStart + (isMainSnare ? 0.115 : 0.065));
      src.connect(bp);
      bp.connect(sg);
      sg.connect(dest);
      src.start(sStart);
      src.stop(sStart + 0.13);

      // Soft woody rim knock on backbeat
      const rim = ctx.createOscillator();
      const rg = ctx.createGain();
      rim.type = 'triangle';
      rim.frequency.setValueAtTime(isMainSnare ? 510 : 620, sStart);
      rim.frequency.exponentialRampToValueAtTime(220, sStart + 0.028);
      rg.gain.setValueAtTime(isMainSnare ? 0.11 : 0.045, sStart);
      rg.gain.exponentialRampToValueAtTime(0.001, sStart + 0.036);
      rim.connect(rg);
      rg.connect(dest);
      rim.start(sStart);
      rim.stop(sStart + 0.045);
    }

    // 7. Swung Silky Vinyl Hi-Hats (human alternating velocity + soft open shimmer!)
    if (noiseBuffer && energy >= 0.42) {
      const isOpen = energy >= 0.68 && prog.openHatSteps.includes(beat);
      const hStart = now + swingOffset;
      const src = ctx.createBufferSource();
      src.buffer = noiseBuffer;
      const bp = ctx.createBiquadFilter();
      bp.type = 'bandpass';
      bp.frequency.value = isOpen ? 5900 : 7200;
      bp.Q.value = isOpen ? 0.85 : 1.1;
      const hg = ctx.createGain();
      const vel = isOpen ? 1.1 : isOdd ? 0.9 : 0.48;
      hg.gain.setValueAtTime(prog.hatGain * vel * Math.min(1, energy + 0.18), hStart);
      hg.gain.exponentialRampToValueAtTime(0.0008, hStart + (isOpen ? 0.17 : 0.045));
      src.connect(bp);
      bp.connect(hg);
      hg.connect(dest);
      src.start(hStart);
      src.stop(hStart + (isOpen ? 0.19 : 0.055));
    }
  }

  startMusicLoop() {
    if (this.musicTimer !== null) return;
    const ctx = this.ensureContext();

    const tick = () => {
      if (this.musicTimer === null && this.stepIdx > 0) return;
      if (this.musicEnabled && this.musicGain && ctx.state === 'running') {
        this.scheduleMusicStep(
          ctx,
          this.musicGain,
          this.noiseBuffer,
          this.currentTrack,
          this.stepIdx,
          ctx.currentTime + 0.02, // tiny lookahead prevents crackle & frame jitter!
          this.activeEdit.energy
        );
        this.stepIdx++;
      }
      const prog = TRACK_PATTERNS[this.currentTrack];
      const stepMs = 60000 / prog.bpm / 2;
      this.musicTimer = window.setTimeout(tick, stepMs);
    };

    // Set sentinel non-null before first synchronous call so tick() arms cleanly
    this.musicTimer = -1;
    tick();
  }

  stopMusicLoop() {
    if (this.musicTimer !== null) {
      if (this.musicTimer !== -1) window.clearTimeout(this.musicTimer);
      this.musicTimer = null;
    }
  }

  private scheduleSfx(
    ctx: BaseAudioContext,
    dest: AudioNode,
    noiseBuffer: AudioBuffer | null,
    id: SfxId,
    volume: number,
    now: number
  ) {
    // Punchy, crisp SFX scaling so sound effects read clearly over narration & lofi music!
    const vol = Math.max(0.32, Math.min(1.18, volume * 1.48));

    const tone = (
      freqA: number,
      freqB: number,
      dur: number,
      type: OscillatorType = 'sine',
      delay = 0,
      amp = 0.24,
      attack = 0.012
    ) => {
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(freqA, now + delay);
      if (Math.abs(freqB - freqA) > 1) {
        osc.frequency.exponentialRampToValueAtTime(Math.max(40, freqB), now + delay + dur);
      }
      g.gain.setValueAtTime(0.0008, now + delay);
      g.gain.linearRampToValueAtTime(amp * vol, now + delay + attack);
      g.gain.exponentialRampToValueAtTime(0.0008, now + delay + dur);
      osc.connect(g);
      g.connect(dest);
      osc.start(now + delay);
      osc.stop(now + delay + dur + 0.03);
    };

    const airySweep = (dur: number, freqStart: number, freqEnd: number, delay = 0, amp = 0.14) => {
      if (!noiseBuffer) return;
      const src = ctx.createBufferSource();
      src.buffer = noiseBuffer;
      const hp = ctx.createBiquadFilter();
      hp.type = 'highpass';
      hp.frequency.setValueAtTime(freqStart, now + delay);
      hp.frequency.exponentialRampToValueAtTime(Math.max(400, freqEnd), now + delay + dur);
      const lp = ctx.createBiquadFilter();
      lp.type = 'lowpass';
      lp.frequency.value = 6800;
      const g = ctx.createGain();
      g.gain.setValueAtTime(0.0008, now + delay);
      g.gain.linearRampToValueAtTime(amp * vol, now + delay + dur * 0.35);
      g.gain.exponentialRampToValueAtTime(0.0008, now + delay + dur);
      src.connect(hp);
      hp.connect(lp);
      lp.connect(g);
      g.connect(dest);
      src.start(now + delay);
      src.stop(now + delay + dur + 0.03);
    };

    const noise = (dur: number, freq: number, q = 1.6, delay = 0, amp = 0.16) => {
      if (!noiseBuffer) return;
      const src = ctx.createBufferSource();
      src.buffer = noiseBuffer;
      const f = ctx.createBiquadFilter();
      f.type = 'bandpass';
      f.frequency.value = freq;
      f.Q.value = q;
      const g = ctx.createGain();
      g.gain.setValueAtTime(0.0008, now + delay);
      g.gain.linearRampToValueAtTime(amp * vol, now + delay + 0.008);
      g.gain.exponentialRampToValueAtTime(0.0008, now + delay + dur);
      src.connect(f);
      f.connect(g);
      g.connect(dest);
      src.start(now + delay);
      src.stop(now + delay + dur + 0.02);
    };

    switch (id) {
      case 'chime':
        tone(784, 784, 0.36, 'sine', 0, 0.2);
        tone(1175, 1175, 0.48, 'sine', 0.07, 0.22);
        tone(1568, 1568, 0.42, 'sine', 0.13, 0.11);
        break;
      case 'notify':
        tone(1175, 1175, 0.14, 'sine', 0, 0.22, 0.006);
        tone(1760, 1760, 0.26, 'sine', 0.075, 0.24, 0.006);
        break;
      case 'sparkle':
        [1046, 1318, 1568, 1976, 2349, 2637].forEach((f, i) =>
          tone(f, f * 1.01, 0.28, 'sine', i * 0.048, 0.14, 0.008)
        );
        break;
      case 'ding-yes':
        tone(988, 988, 0.2, 'sine', 0, 0.22, 0.006);
        tone(1318, 1318, 0.36, 'sine', 0.065, 0.24, 0.006);
        break;
      case 'giggle': {
        if (this.giggleBuffer) {
          const src = ctx.createBufferSource();
          src.buffer = this.giggleBuffer;
          const g = ctx.createGain();
          g.gain.setValueAtTime(Math.min(1.18, 0.92 * vol), now);
          src.connect(g);
          g.connect(dest);
          src.start(now);
        }
        break;
      }
      case 'victory-chord':
        [523, 659, 784, 1046, 1318].forEach((f, i) =>
          tone(f, f, 0.65, 'sine', i * 0.055, 0.17, 0.01)
        );
        break;
      case 'buzz-no':
        tone(349, 311, 0.16, 'triangle', 0, 0.22, 0.008);
        tone(294, 247, 0.22, 'triangle', 0.11, 0.2, 0.008);
        break;
      case 'pop':
      case 'bubble-pop':
        tone(520, 980, 0.075, 'sine', 0, 0.24, 0.005);
        break;
      case 'boing':
        tone(360, 680, 0.12, 'sine', 0, 0.2, 0.006);
        tone(680, 440, 0.14, 'sine', 0.09, 0.16, 0.006);
        break;
      case 'record-scratch':
        tone(620, 220, 0.16, 'triangle', 0, 0.2, 0.006);
        airySweep(0.11, 3200, 1400, 0, 0.1);
        break;
      case 'door-latch':
        noise(0.05, 1600, 2.0, 0, 0.16);
        tone(320, 180, 0.07, 'triangle', 0.03, 0.16);
        break;
      case 'footstep':
        noise(0.045, 2200, 2.0, 0, 0.1);
        break;
      case 'spoon-clink':
        tone(2640, 2580, 0.22, 'sine', 0, 0.18, 0.005);
        tone(3520, 3490, 0.18, 'sine', 0.06, 0.14, 0.005);
        break;
      case 'freezer-chill':
        airySweep(0.38, 3600, 5400, 0, 0.12);
        tone(1320, 1760, 0.34, 'sine', 0.04, 0.14);
        break;
      case 'tap-desk':
        tone(440, 260, 0.06, 'triangle', 0, 0.18, 0.004);
        break;
      case 'splat-beet':
        tone(480, 180, 0.16, 'triangle', 0, 0.2);
        noise(0.12, 1200, 1.8, 0.02, 0.16);
        break;
      case 'scrub':
        airySweep(0.16, 2600, 3800, 0, 0.12);
        airySweep(0.14, 3000, 4200, 0.2, 0.11);
        break;
      case 'bell-ring':
        tone(1320, 1320, 0.28, 'sine', 0, 0.2);
        tone(1760, 1760, 0.36, 'sine', 0.11, 0.18);
        break;
      case 'school-bell':
        tone(988, 988, 0.22, 'sine', 0, 0.18, 0.01);
        tone(1245, 1245, 0.24, 'sine', 0.16, 0.18, 0.01);
        tone(1480, 1480, 0.38, 'sine', 0.32, 0.16, 0.01);
        break;
      case 'pencil-drop':
        tone(720, 440, 0.06, 'sine', 0, 0.2);
        tone(560, 380, 0.05, 'sine', 0.09, 0.15);
        break;
      case 'camera-shutter':
        noise(0.032, 4200, 1.5, 0, 0.2);
        tone(1480, 880, 0.028, 'sine', 0.005, 0.14, 0.003);
        noise(0.045, 2900, 1.8, 0.055, 0.15);
        break;
      case 'page-flip':
        airySweep(0.18, 2200, 4400, 0, 0.15);
        break;
      case 'whoosh':
        airySweep(0.24, 2400, 5200, 0, 0.16);
        break;
      case 'swoosh-soft':
        airySweep(0.2, 2600, 4800, 0, 0.12);
        break;
    }
  }

  playSfx(id: SfxId, volume = 0.5) {
    if (!this.sfxEnabled) return;
    const ctx = this.ensureContext();
    if (!this.sfxGain) return;
    if (id === 'giggle' && !this.giggleBuffer) {
      const sfxDest = this.sfxGain;
      void this.ensureGiggleLoaded(ctx).then((buf) => {
        if (buf && this.sfxEnabled) {
          this.scheduleSfx(ctx, sfxDest, this.noiseBuffer, 'giggle', volume, ctx.currentTime);
        }
      });
      return;
    }
    this.scheduleSfx(ctx, this.sfxGain, this.noiseBuffer, id, volume, ctx.currentTime);
  }

  // Deterministic, frame-accurate OfflineAudioContext renderer for exported MP4 clips!
  // Uses the EXACT same lush lofi arrangements, room reverb, vinyl warmth, track switches,
  // filter sweeps, beat drops, and dynamic gain automation as live playback.
  async renderClipAudioPcm16(opts: {
    clipIndex: number;
    sampleCount: number;
    sampleRate?: number;
    musicStepStart: number;
    musicTimeOffset: number;
  }): Promise<{ pcm: Uint8Array; nextMusicStep: number; nextMusicTimeOffset: number }> {
    const { clipIndex, sampleCount, sampleRate = 48000, musicStepStart, musicTimeOffset } = opts;
    const clip = CLIPS[clipIndex];
    const clipDurSec = sampleCount / sampleRate;

    const OfflineCtx =
      window.OfflineAudioContext ||
      (window as unknown as { webkitOfflineAudioContext: typeof OfflineAudioContext }).webkitOfflineAudioContext;
    const offCtx = new OfflineCtx(2, Math.max(1, sampleCount), sampleRate);

    const masterGain = offCtx.createGain();
    masterGain.gain.value = this.muted ? 0 : this.masterVolume;
    masterGain.connect(offCtx.destination);

    // Voiceover track (exact decoded buffer)
    const voiceBuf = await this.loadClip(clipIndex);
    if (voiceBuf) {
      const voiceGain = offCtx.createGain();
      voiceGain.gain.value = 1.0;
      const vSrc = offCtx.createBufferSource();
      vSrc.buffer = voiceBuf;
      vSrc.connect(voiceGain);
      voiceGain.connect(masterGain);
      vSrc.start(0);
    }

    const noiseBuf = this.createNoiseBuffer(offCtx);

    // Pro-edited background lofi music bus with exact room reverb, tape warmth, vocal-pocket EQ, and cue automation!
    let nextMusicStep = musicStepStart;
    let nextMusicTimeOffset = 0;
    if (this.musicEnabled && this.musicLevel > 0) {
      const musicGain = offCtx.createGain();
      const baseMusicGain = this.musicLevel * 0.72;
      musicGain.gain.setValueAtTime(baseMusicGain * getMusicEditForMoment(clipIndex, 0).gainMul, 0);

      const sweepFilter = offCtx.createBiquadFilter();
      sweepFilter.type = 'lowpass';
      sweepFilter.Q.value = 0.72;
      sweepFilter.frequency.setValueAtTime(getMusicEditForMoment(clipIndex, 0).filterHz, 0);

      const musicWarm = offCtx.createBiquadFilter();
      musicWarm.type = 'lowshelf';
      musicWarm.frequency.value = 180;
      musicWarm.gain.value = 2.4;

      const musicDip = offCtx.createBiquadFilter();
      musicDip.type = 'peaking';
      musicDip.frequency.value = 2150;
      musicDip.Q.value = 1.05;
      musicDip.gain.value = -5.0;

      const spaceDelay = offCtx.createDelay(0.5);
      spaceDelay.delayTime.value = 0.175;
      const spaceLp = offCtx.createBiquadFilter();
      spaceLp.type = 'lowpass';
      spaceLp.frequency.value = 1950;
      const spaceFb = offCtx.createGain();
      spaceFb.gain.value = 0.24;
      const revSend = offCtx.createGain();
      revSend.gain.value = 0.14;

      musicGain.connect(sweepFilter);
      musicGain.connect(revSend);
      revSend.connect(spaceDelay);
      spaceDelay.connect(spaceLp);
      spaceLp.connect(spaceFb);
      spaceFb.connect(spaceDelay);
      spaceLp.connect(sweepFilter);

      sweepFilter.connect(musicWarm);
      musicWarm.connect(musicDip);
      musicDip.connect(masterGain);

      // Subtle vinyl crackle bed across clip
      const vinylBuf = createVinylBuffer(offCtx);
      const vinylGain = offCtx.createGain();
      vinylGain.gain.value = 0.019;
      const vLoop = offCtx.createBufferSource();
      vLoop.buffer = vinylBuf;
      vLoop.loop = true;
      vLoop.connect(vinylGain);
      vinylGain.connect(musicGain);
      vLoop.start(0);

      // Schedule smooth filter & gain automation for every edit cue in this clip!
      const cues = EPISODE_MUSIC_EDITS[clipIndex] ?? [];
      for (const cue of cues) {
        const at = Math.max(0, Math.min(clipDurSec - 0.01, cue.start));
        musicGain.gain.setTargetAtTime(baseMusicGain * cue.gainMul, at, 0.2);
        sweepFilter.frequency.setTargetAtTime(cue.filterHz, at, 0.24);
      }

      // Schedule every lofi step switching seamlessly across mid-clip track changes!
      let t = Math.max(0, musicTimeOffset);
      let prevTrackId = getMusicEditForMoment(clipIndex, t).trackId;
      while (t < clipDurSec) {
        const edit = getMusicEditForMoment(clipIndex, t);
        if (edit.trackId !== prevTrackId) {
          nextMusicStep = 0; // cleanly start fresh bar on track change!
          prevTrackId = edit.trackId;
        }
        const prog = TRACK_PATTERNS[edit.trackId];
        const stepSec = 60 / prog.bpm / 2;
        this.scheduleMusicStep(offCtx, musicGain, noiseBuf, edit.trackId, nextMusicStep, t, edit.energy);
        nextMusicStep++;
        t += stepSec;
      }
      nextMusicTimeOffset = Math.max(0, t - clipDurSec);
    }

    // Sound effects scheduled at exact shot timestamps
    if (this.sfxEnabled && this.sfxLevel > 0) {
      if (clip.shots.some((s) => s.sfx?.some((c) => c.id === 'giggle'))) {
        await this.ensureGiggleLoaded(offCtx);
      }
      const sfxGain = offCtx.createGain();
      sfxGain.gain.value = this.sfxLevel;
      sfxGain.connect(masterGain);
      for (const shot of clip.shots) {
        if (!shot.sfx) continue;
        for (const cue of shot.sfx) {
          const at = shot.start + cue.at;
          if (at >= 0 && at < clipDurSec) {
            this.scheduleSfx(offCtx, sfxGain, noiseBuf, cue.id, cue.volume ?? 0.5, at);
          }
        }
      }
    }

    const rendered = await offCtx.startRendering();
    const left = rendered.getChannelData(0);
    const right = rendered.numberOfChannels > 1 ? rendered.getChannelData(1) : left;
    const pcm = new Uint8Array(sampleCount * 4);
    const view = new DataView(pcm.buffer);

    for (let i = 0; i < sampleCount; i++) {
      const l = Math.max(-1, Math.min(1, left[i]));
      const r = Math.max(-1, Math.min(1, right[i]));
      view.setInt16(i * 4, l < 0 ? l * 0x8000 : l * 0x7fff, true);
      view.setInt16(i * 4 + 2, r < 0 ? r * 0x8000 : r * 0x7fff, true);
    }

    return { pcm, nextMusicStep, nextMusicTimeOffset };
  }
}

export const soundEngine = new VideoSoundEngine();
