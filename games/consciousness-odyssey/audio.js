/* ==========================================================================
   《意識之途：無盡命運》 — 純 Web Audio API 奇幻音效合成器
   支援選項點擊、嵌套分支展開、惡魔低鳴、永生和弦、稱號解鎖、死亡重音
   ========================================================================== */

import { GAME_ID } from "./data-meta.js?v=20261227";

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
}

export const audio = new FantasyAudioEngine();
