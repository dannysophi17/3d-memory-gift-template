/**
 * Tiny chiptune engine built on the Web Audio API.
 *
 * Everything is synthesised at runtime, so the game has music and sound effects
 * without shipping any audio files.
 */

export type Sfx =
  | 'click'
  | 'hover'
  | 'seal'
  | 'launch'
  | 'warp'
  | 'arrive'
  | 'photo'
  | 'close'
  | 'unlock'
  | 'reveal'
  | 'back';

interface Blip {
  freq: number;
  to?: number;
  dur: number;
  wave?: OscillatorType;
  gain?: number;
  delay?: number;
}

const RECIPES: Record<Sfx, Blip[]> = {
  hover: [{ freq: 880, dur: 0.05, wave: 'square', gain: 0.05 }],
  click: [
    { freq: 660, dur: 0.06, wave: 'square', gain: 0.1 },
    { freq: 990, dur: 0.08, wave: 'square', gain: 0.08, delay: 0.05 },
  ],
  seal: [
    { freq: 220, to: 90, dur: 0.22, wave: 'sawtooth', gain: 0.13 },
    { freq: 1320, dur: 0.09, wave: 'triangle', gain: 0.1, delay: 0.06 },
  ],
  launch: [
    { freq: 120, to: 720, dur: 0.7, wave: 'sawtooth', gain: 0.15 },
    { freq: 440, to: 1200, dur: 0.5, wave: 'square', gain: 0.07, delay: 0.12 },
  ],
  warp: [{ freq: 200, to: 1000, dur: 0.45, wave: 'triangle', gain: 0.12 }],
  arrive: [
    { freq: 523, dur: 0.1, wave: 'square', gain: 0.1 },
    { freq: 659, dur: 0.1, wave: 'square', gain: 0.1, delay: 0.09 },
    { freq: 784, dur: 0.16, wave: 'square', gain: 0.1, delay: 0.18 },
  ],
  photo: [
    { freq: 1046, dur: 0.07, wave: 'triangle', gain: 0.1 },
    { freq: 1568, dur: 0.1, wave: 'triangle', gain: 0.07, delay: 0.06 },
  ],
  close: [{ freq: 520, to: 300, dur: 0.12, wave: 'triangle', gain: 0.09 }],
  unlock: [
    { freq: 392, dur: 0.1, wave: 'square', gain: 0.11 },
    { freq: 523, dur: 0.1, wave: 'square', gain: 0.11, delay: 0.1 },
    { freq: 659, dur: 0.1, wave: 'square', gain: 0.11, delay: 0.2 },
    { freq: 1046, dur: 0.22, wave: 'square', gain: 0.11, delay: 0.3 },
  ],
  reveal: [
    { freq: 523, dur: 0.13, wave: 'square', gain: 0.12 },
    { freq: 659, dur: 0.13, wave: 'square', gain: 0.12, delay: 0.12 },
    { freq: 784, dur: 0.13, wave: 'square', gain: 0.12, delay: 0.24 },
    { freq: 1046, dur: 0.32, wave: 'square', gain: 0.14, delay: 0.36 },
    { freq: 1318, dur: 0.4, wave: 'triangle', gain: 0.09, delay: 0.5 },
  ],
  back: [{ freq: 400, to: 240, dur: 0.14, wave: 'square', gain: 0.09 }],
};

/** Bass line and melody as semitone offsets from A. */
const BASS = [0, 0, -5, -5, -3, -3, -7, -7];
const MELODY = [12, 16, 19, 16, 14, 12, 9, 12, 14, 16, 19, 21, 19, 16, 14, 12];

/** Step length in seconds — the sequencer runs off the audio clock, not timers. */
const STEP_SECONDS = 0.26;
/** How far ahead notes get queued. */
const LOOKAHEAD = 0.25;
/** How often the scheduler wakes up to top up the queue. */
const SCHEDULE_TICK_MS = 60;

const A = 220;
const semitone = (n: number) => A * Math.pow(2, n / 12);

class GameAudio {
  private ctx: AudioContext | null = null;
  private master: GainNode | null = null;
  private musicBus: GainNode | null = null;
  private sfxBus: GainNode | null = null;
  private loopTimer: ReturnType<typeof setInterval> | null = null;
  private step = 0;
  private nextNoteTime = 0;
  private musicOn = false;

  private ensure(): AudioContext | null {
    if (typeof window === 'undefined') return null;

    if (!this.ctx) {
      const Ctor =
        window.AudioContext ??
        (window as unknown as { webkitAudioContext?: typeof AudioContext })
          .webkitAudioContext;
      if (!Ctor) return null;

      this.ctx = new Ctor();

      this.master = this.ctx.createGain();
      this.master.gain.value = 0.9;
      this.master.connect(this.ctx.destination);

      // The music sits well under the effects
      this.musicBus = this.ctx.createGain();
      this.musicBus.gain.value = 0.18;
      this.musicBus.connect(this.master);

      this.sfxBus = this.ctx.createGain();
      this.sfxBus.gain.value = 0.85;
      this.sfxBus.connect(this.master);
    }

    if (this.ctx.state === 'suspended') void this.ctx.resume();
    return this.ctx;
  }

  /** True once the audio context exists and is actually running. */
  get ready(): boolean {
    return this.ctx !== null && this.ctx.state === 'running';
  }

  /**
   * Must run from a user gesture before anything can be heard.
   * Returns whether audio is now running, so callers can retry on a later
   * interaction if the browser refused the first attempt.
   */
  unlock(): boolean {
    this.ensure();
    return this.ready;
  }

  /**
   * Turns the soundtrack on, waiting for the context to actually resume first.
   * `resume()` is asynchronous, so checking `ready` straight after creating the
   * context always reported false and the music never began.
   */
  async enable(): Promise<boolean> {
    const ctx = this.ensure();
    if (!ctx) return false;

    if (ctx.state !== 'running') {
      try {
        await ctx.resume();
      } catch {
        return false;
      }
    }

    if (ctx.state !== 'running') return false;

    this.setMuted(false);
    this.startMusic();
    return true;
  }

  private note(blip: Blip, bus: GainNode, startAt: number) {
    const ctx = this.ctx;
    if (!ctx) return;

    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = blip.wave ?? 'square';

    const t = startAt + (blip.delay ?? 0);
    osc.frequency.setValueAtTime(blip.freq, t);
    if (blip.to !== undefined) {
      osc.frequency.exponentialRampToValueAtTime(
        Math.max(20, blip.to),
        t + blip.dur,
      );
    }

    const peak = blip.gain ?? 0.1;
    gain.gain.setValueAtTime(0.0001, t);
    gain.gain.exponentialRampToValueAtTime(peak, t + 0.012);
    gain.gain.exponentialRampToValueAtTime(0.0001, t + blip.dur);

    osc.connect(gain);
    gain.connect(bus);
    osc.start(t);
    osc.stop(t + blip.dur + 0.05);
  }

  play(name: Sfx) {
    const ctx = this.ensure();
    if (!ctx || !this.sfxBus) return;
    const now = ctx.currentTime;
    for (const blip of RECIPES[name]) this.note(blip, this.sfxBus, now);
  }

  /**
   * Look-ahead sequencer. Scheduling notes straight from a timer made the loop
   * drift and stack voices on top of each other; queueing them against absolute
   * audio-clock times keeps it tight.
   */
  startMusic() {
    const ctx = this.ensure();
    if (!ctx || !this.musicBus || this.musicOn) return;

    this.musicOn = true;
    this.step = 0;
    this.nextNoteTime = ctx.currentTime + 0.1;

    const schedule = () => {
      const c = this.ctx;
      const bus = this.musicBus;
      if (!c || !bus || !this.musicOn) return;

      while (this.nextNoteTime < c.currentTime + LOOKAHEAD) {
        const s = this.step;
        const at = this.nextNoteTime;

        this.note(
          {
            freq: semitone(BASS[s % BASS.length] - 12),
            dur: 0.24,
            wave: 'triangle',
            gain: 0.12,
          },
          bus,
          at,
        );

        if (s % 2 === 0) {
          const n = MELODY[((s / 2) | 0) % MELODY.length];
          this.note(
            { freq: semitone(n), dur: 0.19, wave: 'square', gain: 0.05 },
            bus,
            at,
          );
        }

        if (s % 4 === 2) {
          this.note(
            {
              freq: semitone(BASS[s % BASS.length] + 7),
              dur: 0.08,
              wave: 'square',
              gain: 0.02,
            },
            bus,
            at + STEP_SECONDS / 2,
          );
        }

        this.step = (s + 1) % (BASS.length * MELODY.length);
        this.nextNoteTime += STEP_SECONDS;
      }
    };

    schedule();
    this.loopTimer = setInterval(schedule, SCHEDULE_TICK_MS);
  }

  stopMusic() {
    this.musicOn = false;
    if (this.loopTimer) {
      clearInterval(this.loopTimer);
      this.loopTimer = null;
    }
  }

  setMuted(muted: boolean) {
    const ctx = this.ensure();
    if (!ctx || !this.master) return;
    this.master.gain.setTargetAtTime(muted ? 0 : 0.9, ctx.currentTime, 0.05);
  }
}

export const gameAudio = new GameAudio();
