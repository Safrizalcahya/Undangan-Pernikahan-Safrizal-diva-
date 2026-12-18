import { RomanticSongId } from '../types/wedding';

export interface RomanticSongMeta {
  id: RomanticSongId;
  title: string;
  subtitle: string;
  tempoBpm: number;
  lyrics: string[];
}

export const ROMANTIC_SONGS: Record<RomanticSongId, RomanticSongMeta> = {
  nothings_gonna_change: {
    id: 'nothings_gonna_change',
    title: "Nothing's Gonna Change My Love For You",
    subtitle: 'Romantic English Piano & Strings Ballad',
    tempoBpm: 72,
    lyrics: [
      "Nothing's gonna change my love for you, you oughta know by now how much I love you.",
      "One thing you can be sure of, I'll never ask for more than your love.",
      "The world may change my whole life through, but nothing's gonna change my love for you.",
      'If I had to live my life without you near me, the days would all be empty.',
    ],
  },
  forever_begins: {
    id: 'forever_begins',
    title: 'Forever Begins Today',
    subtitle: 'Romantic English Piano & Strings Ballad',
    tempoBpm: 68,
    lyrics: [
      'In the quiet of this morning light, two hearts become one home.',
      'Every road that brought me here led straight into your arms.',
      'Take my hand and stay with me through every changing season.',
      'Forever begins today, my love, with every vow we speak.',
    ],
  },
  always_only_you: {
    id: 'always_only_you',
    title: 'Always & Only You',
    subtitle: 'Tender English Acoustic Wedding Serenade',
    tempoBpm: 72,
    lyrics: [
      'No passing year could fade the gentle promise in your eyes.',
      'You are the calm inside my soul, the song my heart still sings.',
      'Before the world we stand as one, to love and hold always.',
      'Always and only you, today and for a lifetime.',
    ],
  },
  evening_sky: {
    id: 'evening_sky',
    title: 'Under the Evening Sky',
    subtitle: 'Soft English Waltz for Two Hearts',
    tempoBpm: 64,
    lyrics: [
      'When golden twilight meets the night, I find my peace in you.',
      'Hold me close and never let go, our story blooms tonight.',
      'Two lives entwined in quiet grace beneath the evening sky.',
      'Forever yours, my dearest heart, from this day evermore.',
    ],
  },
};

interface NoteStep {
  melody: number | null;
  bass: number | null;
  chord: number[];
  beats: number;
}

function midiToHz(midi: number): number {
  return 440 * Math.pow(2, (midi - 69) / 12);
}

const SONG_ARRANGEMENTS: Record<RomanticSongId, NoteStep[]> = {
  // "Nothing's Gonna Change My Love For You" arrangement in F Major (Chorus + Verse)
  nothings_gonna_change: [
    // "No-thing's gon-na change my love for you"
    { melody: 69, bass: 41, chord: [53, 57, 60, 65], beats: 0.75 }, // F
    { melody: 69, bass: null, chord: [], beats: 0.75 },
    { melody: 69, bass: null, chord: [], beats: 0.5 },
    { melody: 67, bass: 40, chord: [52, 55, 60, 64], beats: 0.75 }, // C/E
    { melody: 65, bass: null, chord: [], beats: 0.75 },
    { melody: 67, bass: null, chord: [], beats: 0.5 },
    { melody: 69, bass: 50, chord: [53, 57, 60, 62], beats: 1.5 }, // Dm7
    { melody: 65, bass: null, chord: [], beats: 1.5 },
    // "You ought-a know by now how much I love you"
    { melody: 65, bass: 46, chord: [53, 58, 62, 65], beats: 0.5 }, // Bbmaj7
    { melody: 67, bass: null, chord: [], beats: 0.5 },
    { melody: 69, bass: null, chord: [], beats: 0.5 },
    { melody: 70, bass: null, chord: [], beats: 0.75 },
    { melody: 69, bass: 45, chord: [52, 55, 57, 60], beats: 0.75 }, // Am7
    { melody: 67, bass: null, chord: [], beats: 0.5 },
    { melody: 65, bass: 43, chord: [53, 55, 58, 62], beats: 1 }, // Gm7
    { melody: 67, bass: 48, chord: [55, 58, 60, 64], beats: 2 }, // C7
    // "One thing you can be sure of, I'll nev-er ask for more than your love"
    { melody: 67, bass: 48, chord: [55, 60, 64, 67], beats: 0.75 },
    { melody: 69, bass: null, chord: [], beats: 0.75 },
    { melody: 70, bass: 46, chord: [53, 58, 62, 65], beats: 0.75 },
    { melody: 69, bass: null, chord: [], beats: 0.75 },
    { melody: 67, bass: 45, chord: [52, 57, 60, 64], beats: 1 },
    { melody: 65, bass: 50, chord: [53, 57, 60, 62], beats: 0.75 },
    { melody: 64, bass: null, chord: [], beats: 0.75 },
    { melody: 65, bass: 43, chord: [53, 55, 58, 62], beats: 0.75 },
    { melody: 67, bass: 48, chord: [55, 58, 60, 64], beats: 1.75 },
    // "No-thing's gon-na change my love for you"
    { melody: 69, bass: 41, chord: [53, 57, 60, 65], beats: 0.75 },
    { melody: 69, bass: null, chord: [], beats: 0.75 },
    { melody: 69, bass: null, chord: [], beats: 0.5 },
    { melody: 67, bass: 40, chord: [52, 55, 60, 64], beats: 0.75 },
    { melody: 65, bass: null, chord: [], beats: 0.75 },
    { melody: 67, bass: null, chord: [], beats: 0.5 },
    { melody: 69, bass: 50, chord: [53, 57, 60, 62], beats: 1.25 },
    { melody: 72, bass: 45, chord: [55, 60, 64, 69], beats: 1.75 },
    // "The world may change my whole life through, but no-thing's gon-na change my love for you"
    { melody: 72, bass: 46, chord: [53, 58, 62, 65], beats: 0.75 },
    { melody: 70, bass: null, chord: [], beats: 0.75 },
    { melody: 69, bass: null, chord: [], beats: 0.75 },
    { melody: 67, bass: 48, chord: [55, 58, 60, 64], beats: 0.75 },
    { melody: 65, bass: 41, chord: [53, 57, 60, 65], beats: 1.25 },
    { melody: 67, bass: 48, chord: [55, 58, 60, 64], beats: 1 },
    { melody: 65, bass: 41, chord: [53, 57, 60, 65], beats: 3 },
  ],
  forever_begins: [
    { melody: 69, bass: 41, chord: [53, 57, 60, 65], beats: 2 },
    { melody: 72, bass: null, chord: [], beats: 1 },
    { melody: 74, bass: null, chord: [], beats: 1 },
    { melody: 72, bass: 48, chord: [55, 60, 64, 67], beats: 2 },
    { melody: 69, bass: null, chord: [], beats: 2 },
    { melody: 67, bass: 50, chord: [57, 62, 65, 69], beats: 2 },
    { melody: 69, bass: null, chord: [], beats: 1 },
    { melody: 70, bass: null, chord: [], beats: 1 },
    { melody: 69, bass: 46, chord: [53, 58, 62, 65], beats: 2 },
    { melody: 65, bass: null, chord: [], beats: 2 },
    { melody: 69, bass: 41, chord: [53, 57, 60, 65], beats: 1.5 },
    { melody: 72, bass: null, chord: [], beats: 0.5 },
    { melody: 77, bass: 45, chord: [57, 60, 64, 69], beats: 2 },
    { melody: 76, bass: 46, chord: [53, 58, 62, 65], beats: 2 },
    { melody: 74, bass: null, chord: [], beats: 2 },
    { melody: 72, bass: 48, chord: [55, 60, 64, 67], beats: 2 },
    { melody: 70, bass: null, chord: [], beats: 1 },
    { melody: 69, bass: null, chord: [], beats: 1 },
    { melody: 65, bass: 41, chord: [53, 57, 60, 65], beats: 4 },
  ],
  always_only_you: [
    { melody: 64, bass: 48, chord: [55, 60, 64, 67], beats: 2 },
    { melody: 67, bass: null, chord: [], beats: 1 },
    { melody: 72, bass: null, chord: [], beats: 1 },
    { melody: 71, bass: 43, chord: [55, 59, 62, 67], beats: 2 },
    { melody: 67, bass: null, chord: [], beats: 2 },
    { melody: 69, bass: 45, chord: [57, 60, 64, 69], beats: 2 },
    { melody: 67, bass: null, chord: [], beats: 1 },
    { melody: 64, bass: null, chord: [], beats: 1 },
    { melody: 65, bass: 41, chord: [53, 57, 60, 65], beats: 2 },
    { melody: 64, bass: null, chord: [], beats: 2 },
    { melody: 62, bass: 50, chord: [53, 57, 60, 62], beats: 2 },
    { melody: 65, bass: null, chord: [], beats: 1 },
    { melody: 69, bass: null, chord: [], beats: 1 },
    { melody: 67, bass: 43, chord: [55, 59, 62, 67], beats: 3 },
    { melody: 62, bass: null, chord: [], beats: 1 },
    { melody: 60, bass: 48, chord: [55, 60, 64, 67], beats: 4 },
  ],
  evening_sky: [
    { melody: 71, bass: 43, chord: [55, 59, 62, 67], beats: 2 },
    { melody: 74, bass: null, chord: [], beats: 1 },
    { melody: 71, bass: 47, chord: [54, 59, 62, 66], beats: 2 },
    { melody: 69, bass: null, chord: [], beats: 1 },
    { melody: 67, bass: 48, chord: [55, 60, 64, 67], beats: 2 },
    { melody: 71, bass: null, chord: [], beats: 1 },
    { melody: 69, bass: 50, chord: [57, 62, 66, 69], beats: 3 },
    { melody: 74, bass: 40, chord: [55, 59, 62, 67], beats: 2 },
    { melody: 76, bass: null, chord: [], beats: 1 },
    { melody: 74, bass: 48, chord: [55, 60, 64, 67], beats: 2 },
    { melody: 71, bass: null, chord: [], beats: 1 },
    { melody: 69, bass: 50, chord: [57, 62, 66, 69], beats: 3 },
    { melody: 67, bass: 43, chord: [55, 59, 62, 67], beats: 3 },
  ],
};

class RomanticAudioEngine {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private reverbNode: ConvolverNode | null = null;
  private playing = false;
  private currentSongId: RomanticSongId = 'nothings_gonna_change';
  private stepIndex = 0;
  private timerId: number | null = null;
  private onStateChange: ((playing: boolean, lyricIndex: number) => void) | null = null;

  private ensureContext(): AudioContext {
    if (!this.ctx) {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      this.ctx = new AudioCtx();

      this.masterGain = this.ctx.createGain();
      this.masterGain.gain.value = 0.001;
      this.masterGain.connect(this.ctx.destination);

      const sampleRate = this.ctx.sampleRate;
      const length = Math.floor(sampleRate * 2.4);
      const impulse = this.ctx.createBuffer(2, length, sampleRate);
      for (let ch = 0; ch < 2; ch++) {
        const channel = impulse.getChannelData(ch);
        for (let i = 0; i < length; i++) {
          channel[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / length, 2.8);
        }
      }
      this.reverbNode = this.ctx.createConvolver();
      this.reverbNode.buffer = impulse;
      const reverbGain = this.ctx.createGain();
      reverbGain.gain.value = 0.34;
      this.reverbNode.connect(reverbGain);
      reverbGain.connect(this.masterGain);
    }
    return this.ctx;
  }

  private playPianoNote(midi: number, startTime: number, durationSec: number, velocity: number) {
    if (!this.ctx || !this.masterGain || !this.reverbNode) return;
    const freq = midiToHz(midi);

    const osc1 = this.ctx.createOscillator();
    const osc2 = this.ctx.createOscillator();
    const filter = this.ctx.createBiquadFilter();
    const gain = this.ctx.createGain();

    osc1.type = 'triangle';
    osc1.frequency.setValueAtTime(freq, startTime);

    osc2.type = 'sine';
    osc2.frequency.setValueAtTime(freq * 2, startTime);

    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(1450, startTime);
    filter.frequency.exponentialRampToValueAtTime(520, startTime + durationSec);

    const osc2Gain = this.ctx.createGain();
    osc2Gain.gain.value = 0.16;

    osc1.connect(filter);
    osc2.connect(osc2Gain);
    osc2Gain.connect(filter);
    filter.connect(gain);

    gain.gain.setValueAtTime(0.0001, startTime);
    gain.gain.linearRampToValueAtTime(velocity, startTime + 0.025);
    gain.gain.exponentialRampToValueAtTime(0.0008, startTime + durationSec);

    gain.connect(this.masterGain);
    gain.connect(this.reverbNode);

    osc1.start(startTime);
    osc2.start(startTime);
    osc1.stop(startTime + durationSec + 0.05);
    osc2.stop(startTime + durationSec + 0.05);
  }

  private playWarmPadNote(midi: number, startTime: number, durationSec: number, velocity: number) {
    if (!this.ctx || !this.masterGain || !this.reverbNode) return;
    const freq = midiToHz(midi);

    const osc = this.ctx.createOscillator();
    const filter = this.ctx.createBiquadFilter();
    const gain = this.ctx.createGain();

    osc.type = 'sine';
    osc.frequency.setValueAtTime(freq, startTime);

    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(700, startTime);

    osc.connect(filter);
    filter.connect(gain);

    gain.gain.setValueAtTime(0.0001, startTime);
    gain.gain.linearRampToValueAtTime(velocity, startTime + Math.min(0.45, durationSec * 0.35));
    gain.gain.exponentialRampToValueAtTime(0.0008, startTime + durationSec);

    gain.connect(this.masterGain);
    gain.connect(this.reverbNode);

    osc.start(startTime);
    osc.stop(startTime + durationSec + 0.08);
  }

  private scheduleNextStep() {
    if (!this.playing || !this.ctx) return;

    const song = ROMANTIC_SONGS[this.currentSongId];
    const sequence = SONG_ARRANGEMENTS[this.currentSongId];
    const step = sequence[this.stepIndex % sequence.length];
    const beatSec = 60 / song.tempoBpm;
    const stepDurSec = step.beats * beatSec;
    const now = this.ctx.currentTime + 0.04;

    if (step.melody !== null) {
      this.playPianoNote(step.melody, now, Math.max(0.55, stepDurSec * 1.45), 0.22);
    }
    if (step.bass !== null) {
      this.playWarmPadNote(step.bass, now, Math.max(1.2, stepDurSec * 2.4), 0.14);
    }
    step.chord.forEach((note, idx) => {
      this.playPianoNote(note, now + idx * 0.05, Math.max(0.9, stepDurSec * 1.8), 0.065);
    });

    const lyricIndex = Math.floor(this.stepIndex / 8) % song.lyrics.length;
    this.onStateChange?.(true, lyricIndex);

    this.stepIndex = (this.stepIndex + 1) % sequence.length;
    this.timerId = window.setTimeout(() => {
      this.scheduleNextStep();
    }, stepDurSec * 1000);
  }

  public async play(songId?: RomanticSongId): Promise<void> {
    if (songId) {
      this.currentSongId = songId;
    }
    const ctx = this.ensureContext();
    if (ctx.state === 'suspended') {
      await ctx.resume();
    }
    if (this.timerId !== null) {
      window.clearTimeout(this.timerId);
      this.timerId = null;
    }
    this.playing = true;
    if (this.masterGain) {
      this.masterGain.gain.cancelScheduledValues(ctx.currentTime);
      this.masterGain.gain.setValueAtTime(
        Math.max(0.001, this.masterGain.gain.value),
        ctx.currentTime
      );
      this.masterGain.gain.linearRampToValueAtTime(0.68, ctx.currentTime + 0.5);
    }
    this.scheduleNextStep();
  }

  public pause(): void {
    this.playing = false;
    if (this.timerId !== null) {
      window.clearTimeout(this.timerId);
      this.timerId = null;
    }
    if (this.ctx && this.masterGain) {
      this.masterGain.gain.cancelScheduledValues(this.ctx.currentTime);
      this.masterGain.gain.setValueAtTime(this.masterGain.gain.value, this.ctx.currentTime);
      this.masterGain.gain.linearRampToValueAtTime(0.0001, this.ctx.currentTime + 0.35);
    }
    const song = ROMANTIC_SONGS[this.currentSongId];
    const lyricIndex = Math.floor(this.stepIndex / 8) % song.lyrics.length;
    this.onStateChange?.(false, lyricIndex);
  }

  public setSong(songId: RomanticSongId): void {
    const wasPlaying = this.playing;
    this.currentSongId = songId;
    this.stepIndex = 0;
    if (wasPlaying) {
      void this.play(songId);
    }
  }

  public subscribe(cb: (playing: boolean, lyricIndex: number) => void): () => void {
    this.onStateChange = cb;
    return () => {
      if (this.onStateChange === cb) {
        this.onStateChange = null;
      }
    };
  }
}

export const romanticAudio = new RomanticAudioEngine();
