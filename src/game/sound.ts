// Lightweight procedural Web Audio synthesizer with per-sound throttling

class SoundEngine {
  private ctx: AudioContext | null = null;
  private enabled = true;
  private lastPlayed = new Map<string, number>();

  public isEnabled(): boolean {
    return this.enabled;
  }

  public setEnabled(on: boolean): void {
    this.enabled = on;
  }

  public unlock(): void {
    if (!this.ctx && typeof window !== 'undefined') {
      const AC = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (AC) {
        this.ctx = new AC();
      }
    }
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
  }

  private canPlay(key: string, minIntervalMs: number): boolean {
    if (!this.enabled) return false;
    if (!this.ctx || this.ctx.state !== 'running') return false;
    const now = performance.now();
    const prev = this.lastPlayed.get(key) ?? 0;
    if (now - prev < minIntervalMs) return false;
    this.lastPlayed.set(key, now);
    return true;
  }

  private playTone(
    freqStart: number,
    freqEnd: number,
    duration: number,
    type: OscillatorType,
    volume: number
  ): void {
    if (!this.ctx) return;
    const t = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freqStart, t);
    if (freqEnd !== freqStart) {
      osc.frequency.exponentialRampToValueAtTime(Math.max(20, freqEnd), t + duration);
    }
    gain.gain.setValueAtTime(volume, t);
    gain.gain.exponentialRampToValueAtTime(0.0001, t + duration);
    osc.connect(gain);
    gain.connect(this.ctx.destination);
    osc.start(t);
    osc.stop(t + duration + 0.02);
  }

  private playNoise(duration: number, volume: number, cutoffFreq = 900): void {
    if (!this.ctx) return;
    const sampleCount = Math.floor(this.ctx.sampleRate * duration);
    const buffer = this.ctx.createBuffer(1, sampleCount, this.ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < sampleCount; i++) {
      data[i] = Math.random() * 2 - 1;
    }
    const source = this.ctx.createBufferSource();
    source.buffer = buffer;

    const filter = this.ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(cutoffFreq, this.ctx.currentTime);
    filter.frequency.exponentialRampToValueAtTime(120, this.ctx.currentTime + duration);

    const gain = this.ctx.createGain();
    gain.gain.setValueAtTime(volume, this.ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.0001, this.ctx.currentTime + duration);

    source.connect(filter);
    filter.connect(gain);
    gain.connect(this.ctx.destination);
    source.start();
  }

  public pop(): void {
    if (!this.canPlay('pop', 45)) return;
    const pitch = 320 + Math.random() * 140;
    this.playTone(pitch, pitch * 1.45, 0.06, 'sine', 0.045);
  }

  public erase(): void {
    if (!this.canPlay('erase', 70)) return;
    this.playTone(260, 140, 0.06, 'triangle', 0.035);
  }

  public shoot(): void {
    if (!this.canPlay('shoot', 75)) return;
    this.playTone(540 + Math.random() * 120, 140, 0.07, 'square', 0.022);
  }

  public sniper(): void {
    if (!this.canPlay('sniper', 140)) return;
    this.playNoise(0.14, 0.09, 2400);
    this.playTone(240, 58, 0.16, 'sawtooth', 0.05);
  }

  public arrow(): void {
    if (!this.canPlay('arrow', 85)) return;
    this.playTone(680 + Math.random() * 120, 260, 0.065, 'triangle', 0.024);
  }

  public melee(): void {
    if (!this.canPlay('melee', 75)) return;
    this.playTone(210 + Math.random() * 70, 95, 0.055, 'sawtooth', 0.022);
  }

  public boom(): void {
    if (!this.canPlay('boom', 110)) return;
    this.playNoise(0.32, 0.14, 700);
    this.playTone(135, 36, 0.28, 'sine', 0.11);
  }

  public slip(): void {
    if (!this.canPlay('slip', 180)) return;
    this.playTone(420, 980, 0.14, 'sine', 0.05);
    setTimeout(() => {
      if (this.ctx && this.enabled && this.ctx.state === 'running') {
        this.playTone(980, 320, 0.14, 'sine', 0.045);
      }
    }, 90);
  }

  public ribbit(): void {
    if (!this.canPlay('ribbit', 160)) return;
    this.playTone(230, 410, 0.09, 'sawtooth', 0.032);
  }

  public magic(): void {
    if (!this.canPlay('magic', 130)) return;
    this.playTone(580 + Math.random() * 180, 1080, 0.12, 'sine', 0.038);
  }

  public fire(): void {
    if (!this.canPlay('fire', 130)) return;
    this.playNoise(0.11, 0.035, 1100);
  }

  public summon(): void {
    if (!this.canPlay('summon', 220)) return;
    this.playTone(290, 520, 0.18, 'triangle', 0.04);
  }

  public horn(): void {
    if (!this.canPlay('horn', 300)) return;
    this.playTone(220, 220, 0.16, 'sawtooth', 0.055);
    setTimeout(() => {
      if (this.ctx && this.enabled && this.ctx.state === 'running') {
        this.playTone(330, 330, 0.28, 'sawtooth', 0.055);
      }
    }, 120);
  }

  public victory(): void {
    if (!this.canPlay('victory', 500)) return;
    const notes = [392, 523.25, 659.25, 783.99];
    notes.forEach((n, idx) => {
      setTimeout(() => {
        if (this.ctx && this.enabled && this.ctx.state === 'running') {
          this.playTone(n, n, 0.24, 'triangle', 0.055);
        }
      }, idx * 95);
    });
  }
}

export const sound = new SoundEngine();
