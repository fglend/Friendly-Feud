/**
 * Quiet, original "thinking" music generated live with the Web Audio API (no audio file needed).
 * Plays under the game while a buzzed-in player answers: a low drone, a heartbeat pulse,
 * a soft clock tick and a faint dissonant shimmer. The longer it runs, the faster the
 * heartbeat and the brighter the shimmer get, to build tension. Kept low so it sits
 * behind the game sounds instead of competing with them.
 */

const MASTER_VOLUME = 0.05; // overall loudness, 0..1. About 10 dB under the game sound effects so it stays in the background
const FADE_IN = 1.5; // seconds
const FADE_OUT = 0.8; // seconds
const BUILD_SECONDS = 25; // time to reach full tension

type AudioContextCtor = typeof AudioContext;

class SuspenseMusic {
  private ctx: AudioContext | null = null;
  private master: GainNode | null = null;
  private voices: AudioScheduledSourceNode[] = [];
  private shimmerFilter: BiquadFilterNode | null = null;
  private scheduler: number | null = null;
  private nextBeat = 0;
  private nextTick = 0;
  private startedAt = 0;
  private stopTimer: number | null = null;
  private playing = false;

  /** Create/resume the audio context. Call from a click or key press so browsers allow sound. */
  unlock() {
    const ctx = this.context();
    if (ctx && ctx.state === "suspended") ctx.resume().catch(() => {});
  }

  start() {
    if (this.playing) return;
    const ctx = this.context();
    if (!ctx) return;
    if (ctx.state === "suspended") ctx.resume().catch(() => {});
    if (this.stopTimer) {
      window.clearTimeout(this.stopTimer);
      this.stopTimer = null;
      this.teardown();
    }
    this.playing = true;
    const now = ctx.currentTime;
    this.startedAt = now;

    // Master volume with a gentle fade-in
    const master = ctx.createGain();
    master.gain.setValueAtTime(0, now);
    master.gain.linearRampToValueAtTime(MASTER_VOLUME, now + FADE_IN);
    master.connect(ctx.destination);
    this.master = master;

    // Low drone: two slightly detuned triangles through a low-pass filter (slow beating = unease)
    const droneFilter = ctx.createBiquadFilter();
    droneFilter.type = "lowpass";
    droneFilter.frequency.value = 320;
    const droneGain = ctx.createGain();
    droneGain.gain.value = 0.55;
    droneFilter.connect(droneGain).connect(master);
    for (const freq of [55, 55.6, 82.4]) {
      const osc = ctx.createOscillator();
      osc.type = "triangle";
      osc.frequency.value = freq;
      osc.connect(droneFilter);
      osc.start(now);
      this.voices.push(osc);
    }

    // Shimmer: a quiet minor-second cluster with a slow tremolo, opening up as tension builds
    const shimmerFilter = ctx.createBiquadFilter();
    shimmerFilter.type = "lowpass";
    shimmerFilter.frequency.setValueAtTime(900, now);
    shimmerFilter.frequency.linearRampToValueAtTime(2600, now + BUILD_SECONDS);
    const shimmerGain = ctx.createGain();
    shimmerGain.gain.value = 0.05;
    const tremolo = ctx.createOscillator();
    tremolo.frequency.value = 5.5;
    const tremoloDepth = ctx.createGain();
    tremoloDepth.gain.value = 0.03;
    tremolo.connect(tremoloDepth).connect(shimmerGain.gain);
    tremolo.start(now);
    this.voices.push(tremolo);
    shimmerFilter.connect(shimmerGain).connect(master);
    for (const freq of [440, 466.2, 659.3]) {
      const osc = ctx.createOscillator();
      osc.type = "sine";
      osc.frequency.value = freq;
      osc.connect(shimmerFilter);
      osc.start(now);
      this.voices.push(osc);
    }
    this.shimmerFilter = shimmerFilter;

    // Rhythm: heartbeat and clock tick, scheduled a little ahead of time
    this.nextBeat = now + 0.3;
    this.nextTick = now + 0.3;
    this.scheduler = window.setInterval(() => this.schedule(), 50);
  }

  stop() {
    if (!this.playing || !this.ctx || !this.master) return;
    this.playing = false;
    const now = this.ctx.currentTime;
    this.master.gain.cancelScheduledValues(now);
    this.master.gain.setValueAtTime(this.master.gain.value, now);
    this.master.gain.linearRampToValueAtTime(0, now + FADE_OUT);
    if (this.scheduler) {
      window.clearInterval(this.scheduler);
      this.scheduler = null;
    }
    this.stopTimer = window.setTimeout(
      () => {
        this.stopTimer = null;
        this.teardown();
      },
      FADE_OUT * 1000 + 100
    );
  }

  private teardown() {
    for (const v of this.voices) {
      try {
        v.stop();
      } catch {
        // already stopped
      }
    }
    this.voices = [];
    this.master?.disconnect();
    this.master = null;
    this.shimmerFilter = null;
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

  /** 0 at the start, 1 once fully built up */
  private tension(time: number) {
    return Math.min(1, (time - this.startedAt) / BUILD_SECONDS);
  }

  private schedule() {
    const ctx = this.ctx;
    const master = this.master;
    if (!ctx || !master) return;
    const horizon = ctx.currentTime + 0.2;

    while (this.nextBeat < horizon) {
      const t = this.nextBeat;
      const k = this.tension(t);
      this.thump(t, 1);
      this.thump(t + 0.22, 0.6); // "lub-dub"
      this.nextBeat += 1.0 - k * 0.35; // 60 bpm rising to about 92 bpm
    }
    while (this.nextTick < horizon) {
      this.tick(this.nextTick);
      this.nextTick += 0.5;
    }
  }

  private thump(time: number, strength: number) {
    const ctx = this.ctx!;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = "sine";
    osc.frequency.setValueAtTime(90, time);
    osc.frequency.exponentialRampToValueAtTime(42, time + 0.18);
    gain.gain.setValueAtTime(0.0001, time);
    gain.gain.exponentialRampToValueAtTime(0.9 * strength, time + 0.012);
    gain.gain.exponentialRampToValueAtTime(0.0001, time + 0.25);
    osc.connect(gain).connect(this.master!);
    osc.start(time);
    osc.stop(time + 0.3);
  }

  private tick(time: number) {
    const ctx = this.ctx!;
    const length = Math.floor(ctx.sampleRate * 0.03);
    const buffer = ctx.createBuffer(1, length, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < length; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / length) ** 4;
    const src = ctx.createBufferSource();
    src.buffer = buffer;
    const filter = ctx.createBiquadFilter();
    filter.type = "bandpass";
    filter.frequency.value = 3200;
    filter.Q.value = 6;
    const gain = ctx.createGain();
    gain.gain.value = 0.35;
    src.connect(filter).connect(gain).connect(this.master!);
    src.start(time);
  }
}

// One shared instance per page
export const suspenseMusic = new SuspenseMusic();
