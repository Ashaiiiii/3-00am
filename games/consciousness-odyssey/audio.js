/* ==========================================================================
   《意識之途：無盡命運》 — 商業級暗黑音檔支援與低頻擬音引擎 (v20261229f)
   架構：
     - 雙軌背景音樂匯流排（bgmMistGain / bgmTensionGain → bgmBusGain → masterGain）
     - 獨立音效匯流排（sfxBusGain → masterGain → DynamicsCompressor → destination）
     - 自動支援 assets/audio/manifest.json（可選 .mp3 / .ogg 實錄音檔）
     - 未放入任何外部音檔時，零報錯靜默降級回內建 Web Audio 暗黑擬音與雙軌氛圍床
     - 嚴守零方波、低頻柔和材質感與一鍵靜音持久化
   ========================================================================== */

import { GAME_ID } from "./data-meta.js?v=20261229f";

const LS_MUTE_KEY = `${GAME_ID}_audioMuted`;
const LS_BGM_VOL_KEY = `${GAME_ID}_bgmVolume`;
const LS_SFX_VOL_KEY = `${GAME_ID}_sfxVolume`;
const AUDIO_MANIFEST_URL = "./assets/audio/manifest.json?v=20261229f";
const DEFAULT_BGM_VOL = 0.45;
const DEFAULT_SFX_VOL = 0.78;
const MASTER_LEVEL = 0.85;

export const AUDIO_SLOTS = [
  "bgm_mist",
  "bgm_tension",
  "sfx_hover",
  "sfx_card_flip",
  "sfx_entity",
  "sfx_burn",
  "sfx_heartbeat",
  "sfx_bell_end"
];

function clampVol(val, fallback = 0.5) {
  const n = Number(val);
  if (!Number.isFinite(n)) return fallback;
  return Math.max(0, Math.min(1, n));
}

function readStoredNumber(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    if (raw === null || raw === "") return fallback;
    return clampVol(raw, fallback);
  } catch (_) {
    return fallback;
  }
}

class FantasyAudioEngine {
  constructor() {
    this.ctx = null;
    this.master = null;
    this.bgmBusGain = null;
    this.sfxBusGain = null;
    this.bgmMistGain = null;
    this.bgmTensionGain = null;
    this.bgmMood = "mist";
    this.bgmStarted = false;
    this.bgmSources = { mist: null, tension: null };
    this.bgmFileActive = { mist: false, tension: false };
    this.noiseBuffer = null;
    this.buffers = {};
    this.slotStatus = Object.fromEntries(AUDIO_SLOTS.map((s) => [s, "synth"]));
    this.assetsInitStarted = false;
    this.lastHoverAt = 0;
    this.lastHeartbeatAt = 0;
    this.muted = false;
    this.bgmVolume = readStoredNumber(LS_BGM_VOL_KEY, DEFAULT_BGM_VOL);
    this.sfxVolume = readStoredNumber(LS_SFX_VOL_KEY, DEFAULT_SFX_VOL);
    try {
      this.muted = localStorage.getItem(LS_MUTE_KEY) === "1";
    } catch (_) {}

    this._bindVisibility();
  }

  _bindVisibility() {
    if (typeof document === "undefined" || typeof document.addEventListener !== "function") return;
    document.addEventListener("visibilitychange", () => {
      if (!this.ctx || !this.master) return;
      const target = document.hidden ? 0.0001 : (this.muted ? 0.0001 : MASTER_LEVEL);
      try {
        if (typeof this.master.gain.setTargetAtTime === "function") {
          this.master.gain.setTargetAtTime(target, this.ctx.currentTime, 0.12);
        } else {
          this.master.gain.value = target;
        }
      } catch (_) {}
    });
  }

  isMuted() {
    return this.muted;
  }

  getBgmVolume() {
    return this.bgmVolume;
  }

  getSfxVolume() {
    return this.sfxVolume;
  }

  getBgmMood() {
    return this.bgmMood;
  }

  getAudioAssetStatus() {
    return { ...this.slotStatus };
  }

  _rampParam(param, target, timeConst = 0.08) {
    if (!param || !this.ctx) return;
    try {
      const now = this.ctx.currentTime;
      if (typeof param.setTargetAtTime === "function") {
        param.setTargetAtTime(target, now, timeConst);
      } else {
        param.value = target;
      }
    } catch (_) {}
  }

  setMuted(flag) {
    this.muted = Boolean(flag);
    try {
      localStorage.setItem(LS_MUTE_KEY, this.muted ? "1" : "0");
    } catch (_) {}
    if (this.master && this.ctx) {
      this._rampParam(this.master.gain, this.muted ? 0.0001 : MASTER_LEVEL, 0.04);
      if (!this.muted && this.bgmVolume > 0) {
        this._ensureBgmRunning(this.ctx);
        this._applyBgmCrossfade(this.bgmMood);
      }
    }
    return this.muted;
  }

  toggleMute() {
    return this.setMuted(!this.muted);
  }

  setBgmVolume(vol) {
    this.bgmVolume = clampVol(vol, DEFAULT_BGM_VOL);
    try {
      localStorage.setItem(LS_BGM_VOL_KEY, String(this.bgmVolume));
    } catch (_) {}
    if (this.bgmBusGain && this.ctx) {
      this._rampParam(this.bgmBusGain.gain, Math.max(0.0001, this.bgmVolume), 0.06);
      if (this.bgmVolume > 0 && !this.muted) {
        this._ensureBgmRunning(this.ctx);
        this._applyBgmCrossfade(this.bgmMood);
      }
    }
    return this.bgmVolume;
  }

  setSfxVolume(vol) {
    this.sfxVolume = clampVol(vol, DEFAULT_SFX_VOL);
    try {
      localStorage.setItem(LS_SFX_VOL_KEY, String(this.sfxVolume));
    } catch (_) {}
    if (this.sfxBusGain && this.ctx) {
      this._rampParam(this.sfxBusGain.gain, Math.max(0.0001, this.sfxVolume), 0.05);
    }
    return this.sfxVolume;
  }

  setBgmMood(mood = "mist") {
    const safeMood = mood === "tension" || mood === "silent" ? mood : "mist";
    this.bgmMood = safeMood;
    if (this.ctx && this.bgmMistGain && this.bgmTensionGain) {
      if (!this.muted && this.bgmVolume > 0 && safeMood !== "silent") {
        this._ensureBgmRunning(this.ctx);
      }
      this._applyBgmCrossfade(safeMood);
    }
    return this.bgmMood;
  }

  _applyBgmCrossfade(mood = this.bgmMood) {
    if (!this.ctx || !this.bgmMistGain || !this.bgmTensionGain) return;
    const targetMist = mood === "mist" ? 1.0 : 0.0001;
    const targetTension = mood === "tension" ? 1.0 : 0.0001;
    const now = this.ctx.currentTime;
    try {
      if (typeof this.bgmMistGain.gain.cancelScheduledValues === "function") {
        this.bgmMistGain.gain.cancelScheduledValues(now);
        this.bgmTensionGain.gain.cancelScheduledValues(now);
      }
      this._rampParam(this.bgmMistGain.gain, targetMist, 0.45);
      this._rampParam(this.bgmTensionGain.gain, targetTension, 0.45);
    } catch (_) {}
  }

  unlock() {
    if (this.muted) return null;
    try {
      if (!this.ctx) {
        const AudioCtx = (typeof window !== "undefined") && (window.AudioContext || window.webkitAudioContext);
        if (!AudioCtx) return null;
        this.ctx = new AudioCtx();
        const comp = this.ctx.createDynamicsCompressor();
        comp.threshold.value = -16;
        comp.knee.value = 18;
        comp.ratio.value = 4;
        comp.attack.value = 0.015;
        comp.release.value = 0.18;

        const master = this.ctx.createGain();
        master.gain.value = this.muted ? 0.0001 : MASTER_LEVEL;

        const bgmBus = this.ctx.createGain();
        bgmBus.gain.value = Math.max(0.0001, this.bgmVolume);
        const bgmMist = this.ctx.createGain();
        bgmMist.gain.value = this.bgmMood === "mist" ? 1.0 : 0.0001;
        const bgmTension = this.ctx.createGain();
        bgmTension.gain.value = this.bgmMood === "tension" ? 1.0 : 0.0001;

        const sfxBus = this.ctx.createGain();
        sfxBus.gain.value = Math.max(0.0001, this.sfxVolume);

        bgmMist.connect(bgmBus);
        bgmTension.connect(bgmBus);
        bgmBus.connect(master);
        sfxBus.connect(master);
        master.connect(comp);
        comp.connect(this.ctx.destination);

        this.master = master;
        this.bgmBusGain = bgmBus;
        this.bgmMistGain = bgmMist;
        this.bgmTensionGain = bgmTension;
        this.sfxBusGain = sfxBus;
      }
      if (this.ctx.state === "suspended" && typeof this.ctx.resume === "function") {
        this.ctx.resume().catch(() => {});
      }
      if (!this.assetsInitStarted) {
        this.assetsInitStarted = true;
        this.loadExternalAudio().catch(() => {});
      }
      if (this.bgmVolume > 0 && this.bgmMood !== "silent") {
        this._ensureBgmRunning(this.ctx);
        this._applyBgmCrossfade(this.bgmMood);
      }
      return this.ctx;
    } catch (_) {
      return null;
    }
  }

  _dest(ctx) {
    return this.sfxBusGain || this.master || ctx.destination;
  }

  _sfxDest(ctx) {
    return this.sfxBusGain || this.master || ctx.destination;
  }

  _stopTrackSource(trackKey) {
    const rec = this.bgmSources[trackKey];
    if (!rec) return;
    if (Array.isArray(rec.nodes)) {
      rec.nodes.forEach((n) => {
        try {
          if (typeof n.stop === "function") n.stop();
        } catch (_) {}
        try {
          if (typeof n.disconnect === "function") n.disconnect();
        } catch (_) {}
      });
    }
    this.bgmSources[trackKey] = null;
  }

  _startBgmFileTrack(ctx, trackKey, buffer) {
    const dest = trackKey === "tension" ? this.bgmTensionGain : this.bgmMistGain;
    if (!dest || !buffer) return;
    this._stopTrackSource(trackKey);
    try {
      const src = ctx.createBufferSource();
      src.buffer = buffer;
      src.loop = true;
      const g = ctx.createGain();
      g.gain.value = 0.72;
      src.connect(g);
      g.connect(dest);
      src.start();
      this.bgmSources[trackKey] = { nodes: [src, g], isFile: true };
      this.bgmFileActive[trackKey] = true;
    } catch (_) {}
  }

  _startBgmSynthTrack(ctx, trackKey) {
    const dest = trackKey === "tension" ? this.bgmTensionGain : this.bgmMistGain;
    if (!dest) return;
    this._stopTrackSource(trackKey);
    const nodes = [];
    try {
      const subGain = ctx.createGain();
      subGain.gain.value = trackKey === "tension" ? 0.14 : 0.13;
      subGain.connect(dest);
      nodes.push(subGain);

      if (trackKey === "mist") {
        // 幽暗迷霧氛圍床：D2 低頻正弦 + A2 低通三角波 + 緩慢呼吸 LFO + 極輕低風噪聲（全低於 240Hz）
        const osc1 = ctx.createOscillator();
        osc1.type = "sine";
        osc1.frequency.value = 73.42;
        const g1 = ctx.createGain();
        g1.gain.value = 0.24;
        osc1.connect(g1);
        g1.connect(subGain);
        osc1.start();

        const osc2 = ctx.createOscillator();
        osc2.type = "triangle";
        osc2.frequency.value = 110.0;
        const lp2 = ctx.createBiquadFilter();
        lp2.type = "lowpass";
        lp2.frequency.value = 210;
        const g2 = ctx.createGain();
        g2.gain.value = 0.11;
        osc2.connect(lp2);
        lp2.connect(g2);
        g2.connect(subGain);
        osc2.start();

        const lfo = ctx.createOscillator();
        lfo.type = "sine";
        lfo.frequency.value = 0.11;
        const lfoGain = ctx.createGain();
        lfoGain.gain.value = 0.055;
        lfo.connect(lfoGain);
        lfoGain.connect(g1.gain);
        lfo.start();

        const wind = ctx.createBufferSource();
        wind.buffer = this._getNoiseBuffer(ctx);
        wind.loop = true;
        const windLp = ctx.createBiquadFilter();
        windLp.type = "lowpass";
        windLp.frequency.value = 190;
        const windG = ctx.createGain();
        windG.gain.value = 0.018 * 8;
        wind.connect(windLp);
        windLp.connect(windG);
        windG.connect(subGain);
        wind.start();

        nodes.push(osc1, g1, osc2, lp2, g2, lfo, lfoGain, wind, windLp, windG);
      } else {
        // 低沉緊繃暗黑弦樂與緩慢壓迫脈衝（全低於 200Hz）
        const osc1 = ctx.createOscillator();
        osc1.type = "sine";
        osc1.frequency.value = 65.41;
        const g1 = ctx.createGain();
        g1.gain.value = 0.28;
        osc1.connect(g1);
        g1.connect(subGain);
        osc1.start();

        const osc2 = ctx.createOscillator();
        osc2.type = "triangle";
        osc2.frequency.value = 69.3;
        const lp2 = ctx.createBiquadFilter();
        lp2.type = "lowpass";
        lp2.frequency.value = 165;
        const g2 = ctx.createGain();
        g2.gain.value = 0.1;
        osc2.connect(lp2);
        lp2.connect(g2);
        g2.connect(subGain);
        osc2.start();

        const osc3 = ctx.createOscillator();
        osc3.type = "sawtooth";
        osc3.frequency.value = 98.0;
        const lp3 = ctx.createBiquadFilter();
        lp3.type = "lowpass";
        lp3.frequency.value = 185;
        const g3 = ctx.createGain();
        g3.gain.value = 0.095;
        osc3.connect(lp3);
        lp3.connect(g3);
        g3.connect(subGain);
        osc3.start();

        const pulseLfo = ctx.createOscillator();
        pulseLfo.type = "sine";
        pulseLfo.frequency.value = 0.62;
        const pulseGain = ctx.createGain();
        pulseGain.gain.value = 0.075;
        pulseLfo.connect(pulseGain);
        pulseGain.connect(g1.gain);
        pulseLfo.start();

        nodes.push(osc1, g1, osc2, lp2, g2, osc3, lp3, g3, pulseLfo, pulseGain);
      }

      this.bgmSources[trackKey] = { nodes, isFile: false };
      this.bgmFileActive[trackKey] = false;
    } catch (_) {}
  }

  _ensureBgmRunning(ctx) {
    if (!ctx || !this.bgmMistGain || !this.bgmTensionGain) return;
    if (this.bgmStarted) return;
    this.bgmStarted = true;
    ["mist", "tension"].forEach((key) => {
      const slot = key === "tension" ? "bgm_tension" : "bgm_mist";
      if (this.buffers[slot]) {
        this._startBgmFileTrack(ctx, key, this.buffers[slot]);
      } else {
        this._startBgmSynthTrack(ctx, key);
      }
    });
  }

  async loadExternalAudio(manifestUrl = AUDIO_MANIFEST_URL) {
    if (typeof fetch !== "function") return this.getAudioAssetStatus();
    let manifest = null;
    try {
      const res = await fetch(manifestUrl);
      if (res && res.ok) {
        manifest = await res.json();
      }
    } catch (_) {
      return this.getAudioAssetStatus();
    }
    if (!manifest || typeof manifest !== "object") {
      return this.getAudioAssetStatus();
    }

    const basePath = String(manifest.basePath || "./assets/audio/").replace(/\/?$/, "/");
    const autoProbe = Boolean(manifest.autoProbe);
    const slotsCfg = manifest.slots && typeof manifest.slots === "object" ? manifest.slots : {};

    await Promise.all(
      AUDIO_SLOTS.map(async (slot) => {
        const entry = slotsCfg[slot];
        let candidates = [];
        if (Array.isArray(entry)) {
          candidates = entry.map((f) => String(f || "").trim()).filter(Boolean).map((f) => (f.includes("/") ? f : `${basePath}${f}`));
        } else if (typeof entry === "string" && entry.trim()) {
          const clean = entry.trim();
          candidates = [clean.includes("/") ? clean : `${basePath}${clean}`];
        } else if (autoProbe) {
          candidates = [`${basePath}${slot}.mp3`, `${basePath}${slot}.ogg`];
        } else {
          this.slotStatus[slot] = "synth";
          return;
        }

        for (const url of candidates) {
          try {
            const resp = await fetch(url);
            if (!resp || !resp.ok) continue;
            if (!this.ctx || typeof this.ctx.decodeAudioData !== "function") continue;
            const buf = await resp.arrayBuffer();
            const decoded = await this.ctx.decodeAudioData(buf);
            if (decoded) {
              this.buffers[slot] = decoded;
              this.slotStatus[slot] = "file";
              if (slot === "bgm_mist" && this.bgmStarted && !this.bgmFileActive.mist) {
                this._startBgmFileTrack(this.ctx, "mist", decoded);
              } else if (slot === "bgm_tension" && this.bgmStarted && !this.bgmFileActive.tension) {
                this._startBgmFileTrack(this.ctx, "tension", decoded);
              }
              return;
            }
          } catch (_) {
            // 靜默降級至下一候選或合成音
          }
        }
        this.slotStatus[slot] = "synth";
      })
    );
    return this.getAudioAssetStatus();
  }

  _playBufferSfx(slot, gainScale = 1.0, playbackRate = 1.0) {
    const buf = this.buffers[slot];
    if (!buf || !this.ctx || this.muted || this.sfxVolume <= 0) return false;
    try {
      const src = this.ctx.createBufferSource();
      src.buffer = buf;
      if (src.playbackRate) {
        src.playbackRate.value = playbackRate;
      }
      const g = this.ctx.createGain();
      g.gain.value = Math.max(0.0001, gainScale);
      src.connect(g);
      g.connect(this._sfxDest(this.ctx));
      src.start();
      return true;
    } catch (_) {
      return false;
    }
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
    gain.connect(this._sfxDest(ctx));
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
    gain.connect(this._sfxDest(ctx));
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
      gain.connect(this._sfxDest(ctx));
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

  // 選項懸停／切換：優先外部 sfx_hover，否則羊皮紙摩擦沙沙聲（>= 75ms 節流）
  playHover() {
    if (this.muted || this.sfxVolume <= 0) return;
    const nowMs = (typeof performance !== "undefined" && performance.now) ? performance.now() : Date.now();
    if (nowMs - this.lastHoverAt < 75) return;
    this.lastHoverAt = nowMs;
    const ctx = this.unlock();
    if (!ctx) return;
    if (this._playBufferSfx("sfx_hover", 0.55)) return;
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

  // 確認抉擇：優先外部 sfx_card_flip，否則厚實古木枱輕拍悶響 + 短促紙張翻動
  playChoice() {
    const ctx = this.unlock();
    if (!ctx || this.sfxVolume <= 0) return;
    if (this._playBufferSfx("sfx_card_flip", 0.85, 0.96)) return;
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
    if (!ctx || this.sfxVolume <= 0) return;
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

  // 翻牌：優先外部 sfx_card_flip，否則橡木輕叩 + 雙段紙牌滑動聲
  playCardFlip() {
    const ctx = this.unlock();
    if (!ctx || this.sfxVolume <= 0) return;
    if (this._playBufferSfx("sfx_card_flip", 0.9, 1.03)) return;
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
    if (!ctx || this.sfxVolume <= 0) return;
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
    if (!ctx || this.sfxVolume <= 0) return;
    this._celloChord(ctx, [110.0, 164.81, 220.0], 0, 1.85, 0.042, 340);
    this._bronzeBell(ctx, 110.0, 0.08, 2.2, 0.048);
  }

  // 稱號解鎖：克制沉穩的古銅單鐘與暖低弦
  playTitleUnlock() {
    const ctx = this.unlock();
    if (!ctx || this.sfxVolume <= 0) return;
    this._bronzeBell(ctx, 146.83, 0, 1.45, 0.046);
    this._celloChord(ctx, [146.83, 220.0], 0.06, 0.9, 0.028, 320);
  }

  // 前世宿命收錄：深沉共鳴鐘音 + 低弦鋪底
  playDestinyUnlock() {
    const ctx = this.unlock();
    if (!ctx || this.sfxVolume <= 0) return;
    this._bronzeBell(ctx, 130.81, 0, 1.8, 0.056);
    this._celloChord(ctx, [130.81, 196.0], 0.08, 1.4, 0.034, 300);
  }

  // 遠處低沉心跳：優先外部 sfx_heartbeat（>= 1200ms 節流）
  playHeartbeat(intensity = 1) {
    if (this.muted || this.sfxVolume <= 0) return;
    const nowMs = (typeof performance !== "undefined" && performance.now) ? performance.now() : Date.now();
    if (nowMs - this.lastHeartbeatAt < 1200) return;
    this.lastHeartbeatAt = nowMs;
    const ctx = this.unlock();
    if (!ctx) return;
    const scale = Math.min(1.45, 0.85 + Number(intensity || 1) * 0.2);
    if (this._playBufferSfx("sfx_heartbeat", Math.min(1.1, 0.72 * scale))) return;
    this._tone(ctx, 62, 0, 0.2, "sine", 0.095 * scale, 30, 110, 0.022);
    this._tone(ctx, 54, 0.22, 0.24, "sine", 0.072 * scale, 28, 105, 0.024);
  }

  playDanger() {
    this.playHeartbeat(1.2);
  }

  // 結局／死亡落幕：優先外部 sfx_bell_end，否則深沉悠長的古老暗銅鐘
  playDeath() {
    const ctx = this.unlock();
    if (!ctx || this.sfxVolume <= 0) return;
    if (this._playBufferSfx("sfx_bell_end", 0.95)) return;
    this._bronzeBell(ctx, 82.41, 0, 2.55, 0.082);
    this._celloChord(ctx, [55.0, 82.41], 0.12, 1.9, 0.034, 190);
  }

  // 行進腳步聲：低沉泥石悶步 + 輕碎礫磨擦
  playFootsteps() {
    const ctx = this.unlock();
    if (!ctx || this.sfxVolume <= 0) return;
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

  // 人物／異象登場：優先外部 sfx_entity，否則極短幽霧氣流呼嘯 + 低頻大提琴共鳴
  playEntityAppear(aura = "silver") {
    const ctx = this.unlock();
    if (!ctx || this.sfxVolume <= 0) return;
    if (this._playBufferSfx("sfx_entity", 0.8)) return;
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
    if (!ctx || this.sfxVolume <= 0) return;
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
    if (!ctx || this.sfxVolume <= 0) return;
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
    if (!ctx || this.sfxVolume <= 0) return;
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
    if (!ctx || this.sfxVolume <= 0) return;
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

  // 逆命燃燒・焚牌改命：優先外部 sfx_burn，否則羊皮紙撕裂 + 暗火悶燃低噪 + 低頻大提琴共鳴
  playFateBurn() {
    const ctx = this.unlock();
    if (!ctx || this.sfxVolume <= 0) return;
    if (this._playBufferSfx("sfx_burn", 0.92)) return;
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
    if (!ctx || this.sfxVolume <= 0) return;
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
    if (!ctx || this.sfxVolume <= 0) return;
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
    if (!ctx || this.sfxVolume <= 0) return;
    const isCrimson = tone === "crimson" || tone === "danger";
    const chord = isCrimson ? [73.42, 110.0, 146.83] : [98.0, 146.83, 196.0];
    this._celloChord(ctx, chord, 0, 1.55, 0.038, 310);
    this._bronzeBell(ctx, isCrimson ? 98.0 : 110.0, 0.06, 1.65, 0.048);
  }

  // 輪迴真相碎片收錄：幽深大提琴五度長弓 + 遠方暗銅單響 + 輕微羊皮紙低風
  playTruthFragment() {
    const ctx = this.unlock();
    if (!ctx || this.sfxVolume <= 0) return;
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
    if (!ctx || this.sfxVolume <= 0) return;
    if (variant === "claim_loom") {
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
export { FantasyAudioEngine };
