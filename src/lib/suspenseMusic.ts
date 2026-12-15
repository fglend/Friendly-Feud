/**
 * Original "answer the question" tension music, generated live with the Web Audio API (no audio file needed).
 * Plays under the game while a buzzed-in player answers:
 *  - a pulsing staccato string ostinato (the "clock is running" figure)
 *  - a heartbeat thump on every beat
 *  - a soft clock tick on the off-beats
 *  - a quiet, slightly dissonant high pad that swells in
 * The tempo speeds up and the strings get brighter the longer the player takes.
 *
 * Everything that carries the music sits between roughly 150 Hz and 3 kHz, so it is audible on
 * TV and laptop speakers, which cannot play deep bass. It is mixed under the game sound effects.
 */

const MASTER_VOLUME = 1.1; // overall loudness. Measured about 10 dB under the game sound effects on laptop/TV speakers
const FADE_IN = 0.6; // seconds
const FADE_OUT = 0.8; // seconds
const BUILD_SECONDS = 20; // time to reach full tension
const START_BPM = 100;
const END_BPM = 136;

// Ostinato, one note per eighth: A3 A3 Bb3 A3 | A3 A3 Bb3 C4
const OSTINATO = [220, 220, 233.08, 220, 220, 220, 233.08, 261.63];

type AudioContextCtor = typeof AudioContext;

/** One run of the music on an audio context (live or offline). */
class Performance {
  private master: GainNode;
  private stringFilter: BiquadFilterNode;
  private voices: AudioScheduledSourceNode[] = [];
  private noise: AudioBuffer;
  private startedAt: number;
  private nextStep: number;
  private step = 0;

  constructor(
    private ctx: BaseAudioContext,
    destination: AudioNode,
    volume: number
  ) {
    const now = ctx.currentTime;
    this.startedAt = now;
    this.nextStep = now + 0.05;

    this.master = ctx.createGain();
    this.master.gain.setValueAtTime(0, now);
    this.master.gain.linearRampToValueAtTime(volume, now + FADE_IN);
    // Soft limiter so the heartbeat never clips
    const limiter = ctx.createDynamicsCompressor();
    limiter.threshold.value = -6;
    limiter.knee.value = 4;
    limiter.ratio.value = 12;
    limiter.attack.value = 0.002;
    limiter.release.value = 0.1;
    this.master.connect(limiter).connect(destination);

    // Shared filter for the ostinato: opens up as tension builds
    this.stringFilter = ctx.createBiquadFilter();
    this.stringFilter.type = "lowpass";
    this.stringFilter.Q.value = 2;
    this.stringFilter.frequency.setValueAtTime(1100, now);
    this.stringFilter.frequency.linearRampToValueAtTime(2600, now + BUILD_SECONDS);
    this.stringFilter.connect(this.master);

    // High pad: E5 + F5 (a rubbing minor second) swelling in slowly, with a nervous tremolo
    const padFilter = ctx.createBiquadFilter();
    padFilter.type = "lowpass";
    padFilter.frequency.value = 1800;
    const padGain = ctx.createGain();
    padGain.gain.setValueAtTime(0, now);
    padGain.gain.linearRampToValueAtTime(0.035, now + 6);
    padGain.gain.linearRampToValueAtTime(0.06, now + BUILD_SECONDS);
    const tremolo = ctx.createOscillator();
    tremolo.frequency.value = 6;
    const tremoloDepth = ctx.createGain();
    tremoloDepth.gain.value = 0.015;
    tremolo.connect(tremoloDepth).connect(padGain.gain);
    tremolo.start(now);
    this.voices.push(tremolo);
    padFilter.connect(padGain).connect(this.master);
    for (const freq of [659.26, 698.46]) {
      const osc = ctx.createOscillator();
      osc.type = "sawtooth";
      osc.frequency.value = freq;
      osc.connect(padFilter);
      osc.start(now);
      this.voices.push(osc);
    }

    // Low drone an octave under the ostinato, for body on bigger speakers
    const droneGain = ctx.createGain();
    droneGain.gain.value = 0.08;
    droneGain.connect(this.master);
    for (const freq of [110, 110.7]) {
      const osc = ctx.createOscillator();
      osc.type = "triangle";
      osc.frequency.value = freq;
      osc.connect(droneGain);
      osc.start(now);
      this.voices.push(osc);
    }

    // Short noise burst reused for every tick
    const length = Math.floor(ctx.sampleRate * 0.03);
    this.noise = ctx.createBuffer(1, length, ctx.sampleRate);
    const data = this.noise.getChannelData(0);
    for (let i = 0; i < length; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / length) ** 4;
  }

  /** Schedule every note that starts before `horizon` (seconds on the context clock) */
  schedule(horizon: number) {
    while (this.nextStep < horizon) {
      const t = this.nextStep;
      const k = Math.min(1, (t - this.startedAt) / BUILD_SECONDS);
      const eighth = 30 / (START_BPM + (END_BPM - START_BPM) * k);
      const beat = this.step % 8;

      this.pluck(t, OSTINATO[beat], beat % 2 === 0 ? 1 : 0.7, eighth);
      if (beat % 2 === 0) {
        this.thump(t, 1);
        this.thump(t + eighth * 0.55, 0.55); // "lub-dub"
      } else {
        this.tick(t);
      }

      this.step += 1;
      this.nextStep += eighth;
    }
  }

  fadeOut(seconds: number) {
    const now = this.ctx.currentTime;
    this.master.gain.cancelScheduledValues(now);
    this.master.gain.setValueAtTime(this.master.gain.value, now);
    this.master.gain.linearRampToValueAtTime(0, now + seconds);
  }

  teardown() {
    for (const v of this.voices) {
      try {
        v.stop();
      } catch {
        // already stopped
      }
    }
    this.voices = [];
    this.master.disconnect();
  }

  private pluck(time: number, freq: number, accent: number, length: number) {
    const ctx = this.ctx;
    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.0001, time);
    gain.gain.exponentialRampToValueAtTime(0.16 * accent, time + 0.006);
    gain.gain.exponentialRampToValueAtTime(0.0001, time + length * 0.8);
    gain.connect(this.stringFilter);
    // Two slightly detuned saws per note, like a small string section playing short notes
    for (const detune of [-6, 6]) {
      const osc = ctx.createOscillator();
      osc.type = "sawtooth";
      osc.frequency.value = freq;
      osc.detune.value = detune;
      osc.connect(gain);
      osc.start(time);
      osc.stop(time + length);
    }
  }

  private thump(time: number, strength: number) {
    const ctx = this.ctx;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = "triangle";
    osc.frequency.setValueAtTime(160, time);
    osc.frequency.exponentialRampToValueAtTime(60, time + 0.12);
    gain.gain.setValueAtTime(0.0001, time);
    gain.gain.exponentialRampToValueAtTime(0.3 * strength, time + 0.008);
    gain.gain.exponentialRampToValueAtTime(0.0001, time + 0.18);
    osc.connect(gain).connect(this.master);
    osc.start(time);
    osc.stop(time + 0.2);
  }

  private tick(time: number) {
    const ctx = this.ctx;
    const src = ctx.createBufferSource();
    src.buffer = this.noise;
    const filter = ctx.createBiquadFilter();
    filter.type = "bandpass";
    filter.frequency.value = 2400;
    filter.Q.value = 3;
    const gain = ctx.createGain();
    gain.gain.value = 0.5;
    src.connect(filter).connect(gain).connect(this.master);
    src.start(time);
  }
}

class SuspenseMusic {
  private ctx: AudioContext | null = null;
  private current: Performance | null = null;
  private scheduler: number | null = null;

  /** Create/resume the audio context. Call from a click or key press so browsers allow sound. */
  unlock() {
    const ctx = this.context();
    if (ctx && ctx.state === "suspended") ctx.resume().catch(() => {});
  }

  /**
   * Whether the browser is still blocking sound on this page (nobody has clicked it yet).
   * `onChange` is called once sound is allowed. Returns a function that stops listening.
   */
  watchBlocked(onChange: (blocked: boolean) => void): () => void {
    const ctx = this.context();
    if (!ctx) return () => {};
    const update = () => onChange(ctx.state !== "running");
    update();
    ctx.addEventListener("statechange", update);
    return () => ctx.removeEventListener("statechange", update);
  }

  get playing() {
    return this.current !== null;
  }

  start() {
    if (this.current) return;
    const ctx = this.context();
    if (!ctx) return;
    if (ctx.state !== "running") {
      ctx.resume().catch(() => console.warn("Suspense music is blocked until the game window is clicked once"));
    }
    const perf = new Performance(ctx, ctx.destination, MASTER_VOLUME);
    this.current = perf;
    const tick = () => perf.schedule(ctx.currentTime + 0.25);
    tick();
    this.scheduler = window.setInterval(tick, 50);
  }

  stop() {
    const perf = this.current;
    if (!perf) return;
    this.current = null;
    if (this.scheduler) {
      window.clearInterval(this.scheduler);
      this.scheduler = null;
    }
    perf.fadeOut(FADE_OUT);
    window.setTimeout(() => perf.teardown(), FADE_OUT * 1000 + 150);
  }

  /** Render `seconds` of the music without playing it (used to check its loudness) */
  render(seconds: number, sampleRate = 44100): Promise<AudioBuffer> {
    const ctx = new OfflineAudioContext(1, Math.ceil(seconds * sampleRate), sampleRate);
    new Performance(ctx, ctx.destination, MASTER_VOLUME).schedule(seconds);
    return ctx.startRendering();
  }

  private context(): AudioContext | null {
    if (this.ctx) return this.ctx;
    if (typeof window === "undefined") return null;
    const Ctor: AudioContextCtor | undefined =
      window.AudioContext ?? (window as unknown as { webkitAudioContext?: AudioContextCtor }).webkitAudioContext;
    if (!Ctor) return null;
    this.ctx = new Ctor();
    return this.ctx;
  }
}

// One shared instance per page
export const suspenseMusic = new SuspenseMusic();
