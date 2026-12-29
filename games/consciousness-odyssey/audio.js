/* ==========================================================================
   《意識之途：無盡命運》 — 純 Web Audio API 奇幻音效合成器
   支援選項點擊、嵌套分支展開、惡魔低鳴、永生和弦、稱號解鎖、死亡重音
   ========================================================================== */

import { GAME_ID } from "./data-meta.js?v=20261228b";

const LS_MUTE_KEY = `${GAME_ID}_audioMuted`;

class FantasyAudioEngine {
  constructor() {
    this.ctx = null;
    this.muted = false;
    try {
      this.muted = localStorage.getItem(LS_MUTE_KEY) === "1";
    } catch (_) {}
  }

  isMuted() {
    return this.muted;
  }

  setMuted(flag) {
    this.muted = Boolean(flag);
    try {
      localStorage.setItem(LS_MUTE_KEY, this.muted ? "1" : "0");
    } catch (_) {}
    return this.muted;
  }

  toggleMute() {
    return this.setMuted(!this.muted);
  }

  unlock() {
    if (this.muted) return null;
    try {
      if (!this.ctx) {
        const AudioCtx = window.AudioContext || window.webkitAudioContext;
        if (!AudioCtx) return null;
        this.ctx = new AudioCtx();
      }
      if (this.ctx.state === "suspended") {
        this.ctx.resume().catch(() => {});
      }
      return this.ctx;
    } catch (_) {
      return null;
    }
  }

  _tone(ctx, freq, startOffset, duration, type = "sine", peak = 0.08, endFreq = null) {
    const now = ctx.currentTime + startOffset;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    if (endFreq !== null && endFreq > 0) {
      osc.frequency.exponentialRampToValueAtTime(endFreq, now + duration);
    }
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(peak, now + Math.min(0.025, duration * 0.25));
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + duration + 0.03);
  }

  playChoice() {
    const ctx = this.unlock();
    if (!ctx) return;
    this._tone(ctx, 520, 0, 0.09, "triangle", 0.055, 640);
    this._tone(ctx, 780, 0.025, 0.08, "sine", 0.035, 920);
  }

  playBranch() {
    const ctx = this.unlock();
    if (!ctx) return;
    this._tone(ctx, 392, 0, 0.14, "sine", 0.055, 440);
    this._tone(ctx, 587.33, 0.06, 0.22, "triangle", 0.05, 659.25);
  }

  playCardFlip() {
    const ctx = this.unlock();
    if (!ctx) return;
    this._tone(ctx, 260, 0, 0.08, "sine", 0.04, 480);
    this._tone(ctx, 640, 0.04, 0.12, "triangle", 0.03, 520);
  }

  playDemon() {
    const ctx = this.unlock();
    if (!ctx) return;
    this._tone(ctx, 92.5, 0, 0.65, "sawtooth", 0.055, 61.74);
    this._tone(ctx, 130.81, 0.04, 0.58, "triangle", 0.045, 73.42);
    this._tone(ctx, 55, 0, 0.72, "sine", 0.075, 41.2);
  }

  playImmortal() {
    const ctx = this.unlock();
    if (!ctx) return;
    const notes = [261.63, 329.63, 392.0, 523.25, 659.25, 783.99];
    notes.forEach((f, idx) => {
      this._tone(ctx, f, idx * 0.085, 0.85, "sine", 0.05);
      this._tone(ctx, f * 2, idx * 0.085 + 0.04, 0.6, "triangle", 0.018);
    });
  }

  playTitleUnlock() {
    const ctx = this.unlock();
    if (!ctx) return;
    this._tone(ctx, 587.33, 0, 0.16, "triangle", 0.06);
    this._tone(ctx, 739.99, 0.09, 0.18, "triangle", 0.06);
    this._tone(ctx, 880, 0.18, 0.28, "sine", 0.07);
    this._tone(ctx, 1174.66, 0.26, 0.42, "sine", 0.05);
  }

  playDanger() {
    const ctx = this.unlock();
    if (!ctx) return;
    this._tone(ctx, 196, 0, 0.22, "sawtooth", 0.04, 146.83);
    this._tone(ctx, 185, 0.16, 0.26, "sawtooth", 0.035, 130.81);
  }

  playDeath() {
    const ctx = this.unlock();
    if (!ctx) return;
    this._tone(ctx, 110, 0, 0.9, "sawtooth", 0.06, 55);
    this._tone(ctx, 103.83, 0.05, 0.95, "triangle", 0.05, 48.99);
    this._tone(ctx, 65.41, 0, 1.15, "sine", 0.09, 36.71);
  }

  playFootsteps() {
    const ctx = this.unlock();
    if (!ctx) return;
    const offsets = [0.06, 0.48, 0.92];
    offsets.forEach((off, idx) => {
      const now = ctx.currentTime + off;
      // Low muted sub-thud
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = "sine";
      osc.frequency.setValueAtTime(idx % 2 === 0 ? 78 : 72, now);
      osc.frequency.exponentialRampToValueAtTime(34, now + 0.14);
      g.gain.setValueAtTime(0.0001, now);
      g.gain.linearRampToValueAtTime(0.09, now + 0.018);
      g.gain.exponentialRampToValueAtTime(0.0001, now + 0.16);
      osc.connect(g);
      g.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 0.18);

      // Soft gravel scrape burst
      try {
        const len = Math.floor(ctx.sampleRate * 0.09);
        const buf = ctx.createBuffer(1, len, ctx.sampleRate);
        const data = buf.getChannelData(0);
        for (let i = 0; i < len; i++) {
          data[i] = (Math.random() * 2 - 1) * (1 - i / len);
        }
        const noise = ctx.createBufferSource();
        noise.buffer = buf;
        const filter = ctx.createBiquadFilter();
        filter.type = "lowpass";
        filter.frequency.setValueAtTime(520 + idx * 60, now);
        const ng = ctx.createGain();
        ng.gain.setValueAtTime(0.0001, now);
        ng.gain.linearRampToValueAtTime(0.045, now + 0.015);
        ng.gain.exponentialRampToValueAtTime(0.0001, now + 0.09);
        noise.connect(filter);
        filter.connect(ng);
        ng.connect(ctx.destination);
        noise.start(now);
      } catch (_) {}
    });
  }

  playEntityAppear(aura = "silver") {
    const ctx = this.unlock();
    if (!ctx) return;
    if (aura === "crimson") {
      this._tone(ctx, 82.41, 0, 0.72, "sawtooth", 0.04, 65.41);
      this._tone(ctx, 123.47, 0.05, 0.65, "triangle", 0.032, 92.5);
    } else if (aura === "gold") {
      this._tone(ctx, 293.66, 0, 0.6, "sine", 0.04);
      this._tone(ctx, 440, 0.08, 0.65, "triangle", 0.028);
    } else {
      this._tone(ctx, 110, 0, 0.65, "sine", 0.05, 98);
      this._tone(ctx, 220, 0.06, 0.55, "triangle", 0.025, 196);
    }
  }

  playTrumpCard(type = "crown") {
    const ctx = this.unlock();
    if (!ctx) return;
    if (type === "blade") {
      this._tone(ctx, 440, 0, 0.22, "sawtooth", 0.032, 880);
      this._tone(ctx, 659.25, 0.06, 0.42, "triangle", 0.055, 1318.5);
      this._tone(ctx, 1318.5, 0.14, 0.5, "sine", 0.04);
    } else if (type === "dragon") {
      this._tone(ctx, 110, 0, 0.62, "sawtooth", 0.05, 82.41);
      this._tone(ctx, 329.63, 0.08, 0.55, "triangle", 0.048, 392);
      this._tone(ctx, 659.25, 0.14, 0.58, "sine", 0.045);
    } else if (type === "shadow") {
      this._tone(ctx, 220, 0, 0.36, "triangle", 0.045, 146.83);
      this._tone(ctx, 987.77, 0.1, 0.24, "sine", 0.035, 1174.66);
      this._tone(ctx, 293.66, 0.18, 0.38, "sine", 0.03);
    } else if (type === "time") {
      [587.33, 739.99, 987.77, 1174.66].forEach((f, idx) => {
        this._tone(ctx, f, idx * 0.075, 0.42, "sine", 0.045);
      });
    } else {
      [392, 493.88, 587.33, 783.99, 1174.66].forEach((f, idx) => {
        this._tone(ctx, f, idx * 0.055, 0.52, "triangle", 0.038);
      });
    }
  }

  playDestinyUnlock() {
    const ctx = this.unlock();
    if (!ctx) return;
    [329.63, 440, 523.25, 659.25, 783.99, 1046.5].forEach((f, idx) => {
      this._tone(ctx, f, idx * 0.08, 0.65, "sine", 0.048);
      this._tone(ctx, f * 1.5, idx * 0.08 + 0.03, 0.48, "triangle", 0.016);
    });
  }

  playFatePeek() {
    const ctx = this.unlock();
    if (!ctx) return;
    this._tone(ctx, 740, 0, 0.22, "sine", 0.042, 1110);
    this._tone(ctx, 987.77, 0.06, 0.34, "triangle", 0.025, 1318.5);
  }

  playFateFlip() {
    const ctx = this.unlock();
    if (!ctx) return;
    this._tone(ctx, 190, 0, 0.14, "sine", 0.05, 560);
    this._tone(ctx, 420, 0.05, 0.16, "triangle", 0.035, 780);
  }

  playFateReveal(tier = "mid") {
    const ctx = this.unlock();
    if (!ctx) return;
    if (tier === "great") {
      [523.25, 659.25, 783.99, 1046.5].forEach((f, idx) => {
        this._tone(ctx, f, idx * 0.06, 0.52, "triangle", 0.05);
      });
    } else if (tier === "peril") {
      this._tone(ctx, 146.83, 0, 0.45, "sawtooth", 0.052, 82.41);
      this._tone(ctx, 138.59, 0.05, 0.48, "triangle", 0.048, 73.42);
    } else {
      this._tone(ctx, 392, 0, 0.24, "sine", 0.042);
      this._tone(ctx, 523.25, 0.08, 0.32, "triangle", 0.038);
    }
  }

  playAmbushAlert() {
    const ctx = this.unlock();
    if (!ctx) return;
    [0, 0.16, 0.32].forEach((off) => {
      this._tone(ctx, 220, off, 0.12, "sawtooth", 0.065, 138.59);
      this._tone(ctx, 880, off, 0.09, "square", 0.025, 440);
    });
    this._tone(ctx, 72, 0, 0.58, "sine", 0.1, 44);
  }
}

export const audio = new FantasyAudioEngine();
