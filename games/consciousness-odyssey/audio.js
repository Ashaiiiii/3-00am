/* ==========================================================================
   《意識之途：無盡命運》 — 暗黑奇幻低頻擬音 Web Audio 合成引擎 (v20261229e)
   設計原則：
     - 徹底廢除高頻電子嗶嗶聲與方波提示音
     - 以低頻、柔和、有材質感的羊皮紙摩擦、古木輕叩、幽霧氣流、大提琴低鳴、心跳與暗銅鐘為核心
     - 內建動態壓縮防爆音總線與一鍵靜音持久化
   ========================================================================== */

import { GAME_ID } from "./data-meta.js?v=20261229e";

const LS_MUTE_KEY = `${GAME_ID}_audioMuted`;

class FantasyAudioEngine {
  constructor() {
    this.ctx = null;
    this.master = null;
    this.noiseBuffer = null;
    this.lastHoverAt = 0;
    this.lastHeartbeatAt = 0;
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
    if (this.master && this.ctx) {
      try {
        this.master.gain.setTargetAtTime(this.muted ? 0.0001 : 0.82, this.ctx.currentTime, 0.04);
      } catch (_) {}
    }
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
        const comp = this.ctx.createDynamicsCompressor();
        comp.threshold.value = -16;
        comp.knee.value = 18;
        comp.ratio.value = 4;
        comp.attack.value = 0.015;
        comp.release.value = 0.18;
        const master = this.ctx.createGain();
        master.gain.value = 0.82;
        master.connect(comp);
        comp.connect(this.ctx.destination);
        this.master = master;
      }
      if (this.ctx.state === "suspended") {
        this.ctx.resume().catch(() => {});
      }
      return this.ctx;
    } catch (_) {
      return null;
    }
  }

  _dest(ctx) {
    return this.master || ctx.destination;
  }

  _getNoiseBuffer(ctx) {
    if (this.noiseBuffer && this.noiseBuffer.sampleRate === ctx.sampleRate) {
      return this.noiseBuffer;
    }
    const len = Math.floor(ctx.sampleRate * 1.2);
    const buf = ctx.createBuffer(1, len, ctx.sampleRate);
    const data = buf.getChannelData(0);
    // 柔化粉紅／棕噪聲權重，令摩擦與氣流聲自然唔刺耳
    let b0 = 0;
    let b1 = 0;
    let b2 = 0;
    for (let i = 0; i < len; i++) {
      const white = Math.random() * 2 - 1;
      b0 = 0.997 * b0 + white * 0.029;
      b1 = 0.985 * b1 + white * 0.032;
      b2 = 0.95 * b2 + white * 0.048;
      data[i] = Math.max(-1, Math.min(1, (b0 + b1 + b2 + white * 0.18) * 1.45));
    }
    this.noiseBuffer = buf;
    return buf;
  }

  _filteredNoise(ctx, opts = {}) {
    const {
      startOffset = 0,
      duration = 0.12,
      filterType = "bandpass",
      freqStart = 950,
      freqEnd = 650,
      q = 1.8,
      attack = 0.012,
      peak = 0.05
    } = opts;
    const now = ctx.currentTime + startOffset;
    const src = ctx.createBufferSource();
    src.buffer = this._getNoiseBuffer(ctx);
    const maxStart = Math.max(0, src.buffer.duration - duration - 0.02);
    const offset = Math.random() * maxStart;

    const filter = ctx.createBiquadFilter();
    filter.type = filterType;
    filter.Q.setValueAtTime(q, now);
    filter.frequency.setValueAtTime(Math.max(40, freqStart), now);
    if (freqEnd && freqEnd > 40) {
      filter.frequency.exponentialRampToValueAtTime(freqEnd, now + duration);
    }

    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(peak, now + Math.min(attack, duration * 0.4));
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

    src.connect(filter);
    filter.connect(gain);
    gain.connect(this._dest(ctx));
    src.start(now, offset, duration + 0.03);
    src.stop(now + duration + 0.04);
  }

  _tone(ctx, freq, startOffset, duration, type = "sine", peak = 0.06, endFreq = null, cutoff = 420, attack = 0.025) {
    const safeType = type === "square" ? "triangle" : type;
    const now = ctx.currentTime + startOffset;
    const osc = ctx.createOscillator();
    const filter = ctx.createBiquadFilter();
    const gain = ctx.createGain();

    osc.type = safeType;
    osc.frequency.setValueAtTime(Math.max(28, Math.min(580, freq)), now);
    if (endFreq !== null && endFreq > 20) {
      osc.frequency.exponentialRampToValueAtTime(Math.min(580, endFreq), now + duration);
    }

    filter.type = "lowpass";
    filter.Q.setValueAtTime(0.9, now);
    filter.frequency.setValueAtTime(Math.max(80, cutoff), now);
    if (duration > 0.35) {
      filter.frequency.exponentialRampToValueAtTime(Math.max(90, cutoff * 0.55), now + duration);
    }

    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(peak, now + Math.min(attack, duration * 0.32));
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

    osc.connect(filter);
    filter.connect(gain);
    gain.connect(this._dest(ctx));
    osc.start(now);
    osc.stop(now + duration + 0.04);
  }

  _woodKnock(ctx, startOffset = 0, peak = 0.11, pitch = 118) {
    this._tone(ctx, pitch, startOffset, 0.13, "sine", peak, 46, 220, 0.008);
    this._tone(ctx, pitch * 1.48, startOffset, 0.07, "triangle", peak * 0.32, 68, 280, 0.005);
    this._filteredNoise(ctx, {
      startOffset,
      duration: 0.055,
      filterType: "lowpass",
      freqStart: 480,
      freqEnd: 210,
      q: 1.1,
      attack: 0.004,
      peak: peak * 0.28
    });
  }

  _bronzeBell(ctx, baseFreq = 82.41, startOffset = 0, duration = 2.4, peak = 0.08) {
    const partials = [
      [1.0, 1.0, 1.0],
      [2.0, 0.52, 0.78],
      [2.38, 0.38, 0.65],
      [3.0, 0.25, 0.52],
      [3.96, 0.16, 0.38]
    ];
    // 木槌擊鐘悶響
    this._woodKnock(ctx, startOffset, peak * 1.1, 96);
    partials.forEach(([ratio, amp, decay]) => {
      const f = Math.min(480, baseFreq * ratio);
      const now = ctx.currentTime + startOffset;
      const osc = ctx.createOscillator();
      const filter = ctx.createBiquadFilter();
      const gain = ctx.createGain();
      osc.type = ratio === 1 ? "sine" : "triangle";
      osc.frequency.setValueAtTime(f, now);
      filter.type = "lowpass";
      filter.frequency.setValueAtTime(620, now);
      filter.frequency.exponentialRampToValueAtTime(180, now + duration * decay);
      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.linearRampToValueAtTime(peak * amp, now + 0.018);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + duration * decay);
      osc.connect(filter);
      filter.connect(gain);
      gain.connect(this._dest(ctx));
      osc.start(now);
      osc.stop(now + duration * decay + 0.05);
    });
  }

  _celloChord(ctx, freqs, startOffset = 0, duration = 0.9, peak = 0.036, cutoff = 300) {
    freqs.forEach((f, idx) => {
      this._tone(ctx, f, startOffset + idx * 0.04, duration, "sawtooth", peak * (idx === 0 ? 1 : 0.72), null, cutoff, 0.16);
      this._tone(ctx, f * 0.5, startOffset + idx * 0.04, duration * 1.05, "sine", peak * 0.65, null, 180, 0.18);
    });
  }

  // 選項懸停／切換：極輕羊皮紙摩擦沙沙聲（>= 75ms 節流）
  playHover() {
    if (this.muted) return;
    const nowMs = performance.now();
    if (nowMs - this.lastHoverAt < 75) return;
    this.lastHoverAt = nowMs;
    const ctx = this.unlock();
    if (!ctx) return;
    this._filteredNoise(ctx, {
      duration: 0.048,
      filterType: "bandpass",
      freqStart: 1150,
      freqEnd: 820,
      q: 2.4,
      attack: 0.008,
      peak: 0.032
    });
  }

  // 確認抉擇：厚實古木枱輕拍悶響 + 短促紙張翻動
  playChoice() {
    const ctx = this.unlock();
    if (!ctx) return;
    this._woodKnock(ctx, 0, 0.115, 118);
    this._filteredNoise(ctx, {
      startOffset: 0.015,
      duration: 0.09,
      filterType: "bandpass",
      freqStart: 950,
      freqEnd: 600,
      q: 1.9,
      attack: 0.01,
      peak: 0.042
    });
  }

  // 嵌套子分支展開：羊皮紙展開 + 低沉木拍
  playBranch() {
    const ctx = this.unlock();
    if (!ctx) return;
    this._woodKnock(ctx, 0, 0.085, 92);
    this._filteredNoise(ctx, {
      startOffset: 0.02,
      duration: 0.15,
      filterType: "bandpass",
      freqStart: 780,
      freqEnd: 460,
      q: 1.5,
      attack: 0.02,
      peak: 0.044
    });
  }

  // 翻牌：橡木輕叩 + 雙段紙牌滑動聲
  playCardFlip() {
    const ctx = this.unlock();
    if (!ctx) return;
    this._woodKnock(ctx, 0, 0.09, 108);
    this._filteredNoise(ctx, {
      startOffset: 0.01,
      duration: 0.085,
      filterType: "bandpass",
      freqStart: 1050,
      freqEnd: 640,
      q: 2.0,
      attack: 0.01,
      peak: 0.048
    });
    this._filteredNoise(ctx, {
      startOffset: 0.08,
      duration: 0.075,
      filterType: "bandpass",
      freqStart: 720,
      freqEnd: 480,
      q: 1.8,
      attack: 0.008,
      peak: 0.03
    });
  }

  // 惡魔／深淵事件：低沉大提琴不協和音 + 暗火低風
  playDemon() {
    const ctx = this.unlock();
    if (!ctx) return;
    this._filteredNoise(ctx, {
      duration: 0.72,
      filterType: "lowpass",
      freqStart: 320,
      freqEnd: 110,
      q: 1.2,
      attack: 0.14,
      peak: 0.055
    });
    this._celloChord(ctx, [65.41, 69.3, 98.0], 0, 0.95, 0.042, 230);
  }

  // 永生／史詩覺醒：溫暖深沉大提琴五度長音 + 低沉暗銅餘韻
  playImmortal() {
    const ctx = this.unlock();
    if (!ctx) return;
    this._celloChord(ctx, [110.0, 164.81, 220.0], 0, 1.85, 0.042, 340);
    this._bronzeBell(ctx, 110.0, 0.08, 2.2, 0.048);
  }

  // 稱號解鎖：克制沉穩的古銅單鐘與暖低弦
  playTitleUnlock() {
    const ctx = this.unlock();
    if (!ctx) return;
    this._bronzeBell(ctx, 146.83, 0, 1.45, 0.046);
    this._celloChord(ctx, [146.83, 220.0], 0.06, 0.9, 0.028, 320);
  }

  // 前世宿命收錄：深沉共鳴鐘音 + 低弦鋪底
  playDestinyUnlock() {
    const ctx = this.unlock();
    if (!ctx) return;
    this._bronzeBell(ctx, 130.81, 0, 1.8, 0.056);
    this._celloChord(ctx, [130.81, 196.0], 0.08, 1.4, 0.034, 300);
  }

  // 遠處低沉心跳（>= 1200ms 節流）
  playHeartbeat(intensity = 1) {
    if (this.muted) return;
    const nowMs = performance.now();
    if (nowMs - this.lastHeartbeatAt < 1200) return;
    this.lastHeartbeatAt = nowMs;
    const ctx = this.unlock();
    if (!ctx) return;
    const scale = Math.min(1.45, 0.85 + Number(intensity || 1) * 0.2);
    this._tone(ctx, 62, 0, 0.2, "sine", 0.095 * scale, 30, 110, 0.022);
    this._tone(ctx, 54, 0.22, 0.24, "sine", 0.072 * scale, 28, 105, 0.024);
  }

  playDanger() {
    this.playHeartbeat(1.2);
  }

  // 結局／死亡落幕：深沉悠長的古老暗銅鐘
  playDeath() {
    const ctx = this.unlock();
    if (!ctx) return;
    this._bronzeBell(ctx, 82.41, 0, 2.55, 0.082);
    this._celloChord(ctx, [55.0, 82.41], 0.12, 1.9, 0.034, 190);
  }

  // 行進腳步聲：低沉泥石悶步 + 輕碎礫磨擦
  playFootsteps() {
    const ctx = this.unlock();
    if (!ctx) return;
    [0.06, 0.5, 0.96].forEach((off, idx) => {
      this._tone(ctx, idx % 2 === 0 ? 74 : 68, off, 0.15, "sine", 0.075, 32, 140, 0.016);
      this._filteredNoise(ctx, {
        startOffset: off,
        duration: 0.095,
        filterType: "lowpass",
        freqStart: 420 + idx * 35,
        freqEnd: 160,
        q: 1.0,
        attack: 0.014,
        peak: 0.038
      });
    });
  }

  // 人物／異象登場：廢除提示音，改為極短幽霧氣流呼嘯 + 低頻大提琴共鳴
  playEntityAppear(aura = "silver") {
    const ctx = this.unlock();
    if (!ctx) return;
    this._filteredNoise(ctx, {
      duration: 0.48,
      filterType: "lowpass",
      freqStart: aura === "crimson" ? 310 : 380,
      freqEnd: 150,
      q: 1.15,
      attack: 0.14,
      peak: 0.045
    });
    if (aura === "crimson") {
      this._celloChord(ctx, [65.41, 98.0], 0.04, 0.78, 0.03, 240);
    } else if (aura === "gold") {
      this._celloChord(ctx, [98.0, 146.83], 0.04, 0.8, 0.028, 290);
    } else {
      this._celloChord(ctx, [73.42, 110.0], 0.04, 0.78, 0.028, 260);
    }
  }

  // 底牌逆轉：厚重暗銅與大提琴推弦（零電子高音）
  playTrumpCard(type = "crown") {
    const ctx = this.unlock();
    if (!ctx) return;
    if (type === "blade") {
      this._filteredNoise(ctx, { duration: 0.24, filterType: "bandpass", freqStart: 780, freqEnd: 340, q: 2.2, attack: 0.02, peak: 0.048 });
      this._bronzeBell(ctx, 130.81, 0.04, 1.15, 0.055);
    } else if (type === "dragon") {
      this._filteredNoise(ctx, { duration: 0.56, filterType: "lowpass", freqStart: 300, freqEnd: 100, q: 1.3, attack: 0.08, peak: 0.06 });
      this._celloChord(ctx, [65.41, 98.0], 0.02, 1.1, 0.046, 250);
    } else {
      this._bronzeBell(ctx, 110.0, 0, 1.35, 0.048);
      this._celloChord(ctx, [110.0, 164.81], 0.05, 0.95, 0.032, 280);
    }
  }

  // 偷窺底牌：輕微屏息氣流 + 極低微弱琉璃共鳴
  playFatePeek() {
    const ctx = this.unlock();
    if (!ctx) return;
    this._filteredNoise(ctx, {
      duration: 0.28,
      filterType: "bandpass",
      freqStart: 640,
      freqEnd: 320,
      q: 2.0,
      attack: 0.08,
      peak: 0.03
    });
    this._tone(ctx, 220, 0.03, 0.42, "sine", 0.025, 196, 360, 0.09);
  }

  playFateFlip() {
    this.playCardFlip();
  }

  // 命運揭曉：低頻大提琴／沉木共鳴（<= 450Hz）
  playFateReveal(tier = "mid") {
    const ctx = this.unlock();
    if (!ctx) return;
    if (tier === "great") {
      this._celloChord(ctx, [130.81, 196.0], 0, 1.05, 0.04, 380);
      this._bronzeBell(ctx, 130.81, 0.05, 1.4, 0.042);
    } else if (tier === "peril") {
      this._celloChord(ctx, [65.41, 69.3], 0, 0.9, 0.048, 220);
      this._tone(ctx, 58, 0, 0.55, "sine", 0.085, 32, 120, 0.015);
    } else {
      this._woodKnock(ctx, 0, 0.09, 102);
      this._celloChord(ctx, [98.0, 146.83], 0.04, 0.65, 0.028, 280);
    }
  }

  // 半路突襲警戒：急促低沉重鼓與心跳 + 暗影破空風聲（無刺耳警報方波）
  playAmbushAlert() {
    const ctx = this.unlock();
    if (!ctx) return;
    this._filteredNoise(ctx, {
      duration: 0.34,
      filterType: "lowpass",
      freqStart: 420,
      freqEnd: 120,
      q: 1.4,
      attack: 0.02,
      peak: 0.07
    });
    [0, 0.18, 0.36].forEach((off, i) => {
      this._tone(ctx, 74 - i * 4, off, 0.22, "sine", 0.105, 32, 130, 0.012);
    });
    this._celloChord(ctx, [61.74, 92.5], 0.04, 0.72, 0.044, 240);
  }

  // 逆命燃燒・焚牌改命：羊皮紙撕裂 + 暗火悶燃低噪 + 低頻大提琴共鳴（零高頻電子音）
  playFateBurn() {
    const ctx = this.unlock();
    if (!ctx) return;
    // 撕裂羊皮紙質感
    this._filteredNoise(ctx, {
      startOffset: 0,
      duration: 0.18,
      filterType: "bandpass",
      freqStart: 1280,
      freqEnd: 520,
      q: 1.7,
      attack: 0.008,
      peak: 0.068
    });
    // 火焰瞬間吞沒與餘燼爆裂低鳴
    this._filteredNoise(ctx, {
      startOffset: 0.09,
      duration: 0.62,
      filterType: "lowpass",
      freqStart: 460,
      freqEnd: 120,
      q: 1.15,
      attack: 0.06,
      peak: 0.075
    });
    this._woodKnock(ctx, 0.04, 0.1, 88);
    this._celloChord(ctx, [65.41, 98.0], 0.08, 0.95, 0.042, 240);
  }

  // 逆命燃燒・窺視天機：屏息氣流 + 低溫柔和五度弦音
  playFateInsight() {
    const ctx = this.unlock();
    if (!ctx) return;
    this._filteredNoise(ctx, {
      duration: 0.36,
      filterType: "bandpass",
      freqStart: 700,
      freqEnd: 340,
      q: 2.2,
      attack: 0.09,
      peak: 0.036
    });
    this._celloChord(ctx, [98.0, 146.83], 0.04, 0.88, 0.034, 300);
    this._tone(ctx, 196.0, 0.06, 0.56, "sine", 0.026, 174.61, 340, 0.11);
  }

  // 命運遺物觸發：溫潤低頻共鳴 + 極輕羊皮紙氣流聲
  playRelicPulse(tone = "astral") {
    const ctx = this.unlock();
    if (!ctx) return;
    const baseFreq = tone === "danger" || tone === "crimson" ? 82.41 : 130.81;
    this._tone(ctx, baseFreq, 0, 0.42, "sine", 0.036, null, 280, 0.04);
    this._filteredNoise(ctx, {
      duration: 0.18,
      filterType: "bandpass",
      freqStart: 620,
      freqEnd: 360,
      q: 2.1,
      attack: 0.04,
      peak: 0.024
    });
  }

  // 隱藏遺物共鳴覺醒：儀式感低頻大提琴和弦 + 柔悶暗銅鐘
  playSynergyAwaken(tone = "gold") {
    const ctx = this.unlock();
    if (!ctx) return;
    const isCrimson = tone === "crimson" || tone === "danger";
    const chord = isCrimson ? [73.42, 110.0, 146.83] : [98.0, 146.83, 196.0];
    this._celloChord(ctx, chord, 0, 1.55, 0.038, 310);
    this._bronzeBell(ctx, isCrimson ? 98.0 : 110.0, 0.06, 1.65, 0.048);
  }

  // 輪迴真相碎片收錄：幽深大提琴五度長弓 + 遠方暗銅單響 + 輕微羊皮紙低風
  playTruthFragment() {
    const ctx = this.unlock();
    if (!ctx) return;
    this._filteredNoise(ctx, {
      duration: 0.75,
      filterType: "bandpass",
      freqStart: 540,
      freqEnd: 240,
      q: 1.6,
      attack: 0.16,
      peak: 0.032
    });
    this._celloChord(ctx, [82.41, 123.47, 164.81], 0.02, 2.1, 0.042, 320);
    this._bronzeBell(ctx, 123.47, 0.1, 2.25, 0.052);
  }

  // 終極隱藏真結局（E21 焚毀織機 / E22 執掌星軌）：史詩低頻暗黑擬音
  playTrueEnding(variant = "burn_loom") {
    const ctx = this.unlock();
    if (!ctx) return;
    if (variant === "claim_loom") {
      // 執掌星軌：莊嚴低頻星際共鳴 + 王座雙響暗銅鐘
      this._filteredNoise(ctx, {
        duration: 1.05,
        filterType: "lowpass",
        freqStart: 360,
        freqEnd: 140,
        q: 1.25,
        attack: 0.25,
        peak: 0.038
      });
      this._celloChord(ctx, [73.42, 110.0, 146.83, 220.0], 0, 2.9, 0.042, 330);
      this._bronzeBell(ctx, 98.0, 0.05, 2.8, 0.064);
      this._bronzeBell(ctx, 146.83, 0.72, 2.6, 0.048);
    } else {
      // 焚毀織機：暗火裂帛低噪 + 破籠解放低弦 + 深沉餘燼鐘鳴
      this._filteredNoise(ctx, {
        startOffset: 0,
        duration: 0.28,
        filterType: "bandpass",
        freqStart: 980,
        freqEnd: 380,
        q: 1.5,
        attack: 0.015,
        peak: 0.062
      });
      this._filteredNoise(ctx, {
        startOffset: 0.12,
        duration: 1.0,
        filterType: "lowpass",
        freqStart: 420,
        freqEnd: 110,
        q: 1.1,
        attack: 0.1,
        peak: 0.065
      });
      this._celloChord(ctx, [82.41, 123.47, 196.0], 0.16, 2.6, 0.044, 340);
      this._bronzeBell(ctx, 110.0, 0.2, 2.75, 0.058);
    }
  }
}

export const audio = new FantasyAudioEngine();
