/**
 * 轻量级 WebAudio 环境音乐合成器：Cmaj7 → Am7 → Fmaj7 → G6 柔和和弦循环
 * + 五声音阶随机拨弦点缀 + 低通与延迟空间感。零音频文件、零版权风险。
 */
const CHORDS: number[][] = [
  [130.81, 164.81, 196.0, 246.94],
  [110.0, 130.81, 164.81, 196.0],
  [87.31, 110.0, 130.81, 164.81],
  [98.0, 123.47, 146.83, 164.81],
];
const PENTATONIC = [523.25, 587.33, 659.25, 783.99, 880.0];
const CHORD_SECONDS = 4.2;

export class AmbientSynth {
  private ctx: AudioContext | null = null;
  private master: GainNode | null = null;
  private bus: BiquadFilterNode | null = null;
  private timer: ReturnType<typeof setInterval> | null = null;
  private chordIdx = 0;
  private volume = 0.6;

  private ensureGraph() {
    if (this.ctx) return;
    const Ctor =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext: typeof AudioContext })
        .webkitAudioContext;
    const ctx = new Ctor();
    const master = ctx.createGain();
    master.gain.value = 0;

    const filter = ctx.createBiquadFilter();
    filter.type = "lowpass";
    filter.frequency.value = 1400;
    filter.Q.value = 0.6;

    const delay = ctx.createDelay(1.5);
    delay.delayTime.value = 0.42;
    const feedback = ctx.createGain();
    feedback.gain.value = 0.32;
    const wet = ctx.createGain();
    wet.gain.value = 0.28;

    filter.connect(master);
    filter.connect(delay);
    delay.connect(feedback);
    feedback.connect(delay);
    delay.connect(wet);
    wet.connect(master);
    master.connect(ctx.destination);

    this.ctx = ctx;
    this.master = master;
    this.bus = filter;
  }

  private playChord() {
    const ctx = this.ctx;
    const bus = this.bus;
    if (!ctx || !bus) return;
    const now = ctx.currentTime;
    const notes = CHORDS[this.chordIdx % CHORDS.length];
    this.chordIdx += 1;

    for (const freq of notes) {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "triangle";
      osc.frequency.value = freq;
      osc.detune.value = (Math.random() - 0.5) * 8;
      gain.gain.setValueAtTime(0, now);
      gain.gain.linearRampToValueAtTime(0.11, now + 1.3);
      gain.gain.linearRampToValueAtTime(0.0001, now + CHORD_SECONDS + 0.6);
      osc.connect(gain);
      gain.connect(bus);
      osc.start(now);
      osc.stop(now + CHORD_SECONDS + 0.8);
    }

    // Two soft random pentatonic plucks per chord
    for (let i = 0; i < 2; i++) {
      if (Math.random() < 0.25) continue;
      const t = now + 0.6 + i * 1.8 + Math.random() * 0.4;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "sine";
      osc.frequency.value =
        PENTATONIC[Math.floor(Math.random() * PENTATONIC.length)];
      gain.gain.setValueAtTime(0, t);
      gain.gain.linearRampToValueAtTime(0.06, t + 0.03);
      gain.gain.exponentialRampToValueAtTime(0.0001, t + 1.6);
      osc.connect(gain);
      gain.connect(bus);
      osc.start(t);
      osc.stop(t + 1.7);
    }
  }

  async start(volume: number) {
    this.ensureGraph();
    if (!this.ctx || !this.master) return;
    this.volume = volume;
    await this.ctx.resume();
    const now = this.ctx.currentTime;
    this.master.gain.cancelScheduledValues(now);
    this.master.gain.setValueAtTime(this.master.gain.value, now);
    this.master.gain.linearRampToValueAtTime(volume * 0.9, now + 1.2);
    if (!this.timer) {
      this.playChord();
      this.timer = setInterval(() => this.playChord(), CHORD_SECONDS * 1000);
    }
  }

  stop() {
    if (this.timer) {
      clearInterval(this.timer);
      this.timer = null;
    }
    if (!this.ctx || !this.master) return;
    const now = this.ctx.currentTime;
    this.master.gain.cancelScheduledValues(now);
    this.master.gain.setValueAtTime(this.master.gain.value, now);
    this.master.gain.linearRampToValueAtTime(0, now + 0.6);
  }

  setVolume(volume: number) {
    this.volume = volume;
    if (!this.ctx || !this.master || !this.timer) return;
    this.master.gain.setTargetAtTime(volume * 0.9, this.ctx.currentTime, 0.1);
  }
}
