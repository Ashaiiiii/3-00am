/* ==========================================================================
   《街頭爆破：炸彈人》 — 純 Web Audio API 程式化合成音效系統
   window.BombermanAudio（免外部音檔，支援 iOS/iPadOS Safari 自動解鎖）
   ========================================================================== */
(function () {
  "use strict";

  const MUTE_KEY = "bomberman_audioMuted";

  let ctx = null;
  let compressor = null;
  let masterGain = null;
  let noiseBuffer = null;
  let muted = false;
  let unlocked = false;
  let lastFuseTickMs = 0;

  try {
    muted = localStorage.getItem(MUTE_KEY) === "1";
  } catch (_) {
    muted = false;
  }

  function ensureContext() {
    if (ctx) return ctx;
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return null;
    try {
      ctx = new AudioCtx();
      compressor = ctx.createDynamicsCompressor();
      compressor.threshold.setValueAtTime(-16, ctx.currentTime);
      compressor.knee.setValueAtTime(18, ctx.currentTime);
      compressor.ratio.setValueAtTime(6, ctx.currentTime);
      compressor.attack.setValueAtTime(0.004, ctx.currentTime);
      compressor.release.setValueAtTime(0.14, ctx.currentTime);

      masterGain = ctx.createGain();
      masterGain.gain.setValueAtTime(muted ? 0 : 0.85, ctx.currentTime);

      compressor.connect(masterGain);
      masterGain.connect(ctx.destination);
    } catch (_) {
      ctx = null;
      return null;
    }
    return ctx;
  }

  function getOutputNode(ac) {
    return compressor || ac.destination;
  }

  function getNoiseBuffer(ac) {
    if (noiseBuffer) return noiseBuffer;
    const length = Math.floor(ac.sampleRate * 1.6);
    const buffer = ac.createBuffer(1, length, ac.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < length; i++) {
      data[i] = Math.random() * 2 - 1;
    }
    noiseBuffer = buffer;
    return buffer;
  }

  function unlock() {
    const ac = ensureContext();
    if (!ac) return;
    if (ac.state === "suspended") {
      ac.resume().catch(() => {});
    }
    if (!unlocked) {
      try {
        const silent = ac.createBuffer(1, 1, 22050);
        const src = ac.createBufferSource();
        src.buffer = silent;
        src.connect(ac.destination);
        src.start(0);
        unlocked = true;
      } catch (_) {}
    }
  }

  ["pointerdown", "touchstart", "click", "keydown"].forEach((ev) => {
    window.addEventListener(ev, unlock, { passive: true });
  });

  function canPlay() {
    if (muted) return null;
    const ac = ensureContext();
    if (!ac) return null;
    if (ac.state === "suspended") {
      ac.resume().catch(() => {});
    }
    return ac;
  }

  function tone(ac, opts) {
    const now = ac.currentTime + (opts.delay || 0);
    const dur = Math.max(0.02, opts.dur || 0.14);
    const osc = ac.createOscillator();
    const gain = ac.createGain();

    osc.type = opts.type || "sine";
    osc.frequency.setValueAtTime(Math.max(20, opts.freq || 440), now);
    if (opts.endFreq) {
      osc.frequency.exponentialRampToValueAtTime(Math.max(20, opts.endFreq), now + dur);
    }

    const attack = Math.min(opts.attack || 0.005, dur * 0.4);
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(opts.gain || 0.18, now + attack);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + dur);

    osc.connect(gain);
    gain.connect(getOutputNode(ac));
    osc.start(now);
    osc.stop(now + dur + 0.02);
  }

  function noiseBurst(ac, opts) {
    const now = ac.currentTime + (opts.delay || 0);
    const dur = Math.max(0.02, opts.dur || 0.16);
    const src = ac.createBufferSource();
    src.buffer = getNoiseBuffer(ac);

    const filter = ac.createBiquadFilter();
    filter.type = opts.filterType || "bandpass";
    filter.frequency.setValueAtTime(Math.max(40, opts.freq || 900), now);
    if (opts.endFreq) {
      filter.frequency.exponentialRampToValueAtTime(Math.max(40, opts.endFreq), now + dur);
    }
    filter.Q.setValueAtTime(opts.q || 1.0, now);

    const gain = ac.createGain();
    const attack = Math.min(opts.attack || 0.006, dur * 0.4);
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(opts.gain || 0.22, now + attack);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + dur);

    src.connect(filter);
    filter.connect(gain);
    gain.connect(getOutputNode(ac));
    src.start(now, Math.random() * 0.4);
    src.stop(now + dur + 0.03);
  }

  function setMuted(val) {
    muted = !!val;
    try {
      localStorage.setItem(MUTE_KEY, muted ? "1" : "0");
    } catch (_) {}
    if (masterGain && ctx) {
      masterGain.gain.setValueAtTime(muted ? 0 : 0.85, ctx.currentTime);
    }
  }

  function toggleMute() {
    setMuted(!muted);
    if (!muted) {
      unlock();
      playUiClick();
    }
    return muted;
  }

  function playUiClick() {
    const ac = canPlay();
    if (!ac) return;
    tone(ac, { type: "triangle", freq: 620, endFreq: 380, dur: 0.055, gain: 0.12 });
    noiseBurst(ac, { filterType: "highpass", freq: 2400, dur: 0.025, gain: 0.05, q: 1.5 });
  }

  function playPlaceBomb() {
    const ac = canPlay();
    if (!ac) return;
    // Low membrane "poof" + crisp latch click
    tone(ac, { type: "sine", freq: 175, endFreq: 62, dur: 0.13, gain: 0.34, attack: 0.004 });
    tone(ac, { type: "triangle", freq: 310, endFreq: 120, dur: 0.06, gain: 0.12, attack: 0.002 });
    noiseBurst(ac, { filterType: "bandpass", freq: 1400, endFreq: 600, dur: 0.05, gain: 0.1, q: 2.0 });
  }

  function playFuseTick(urgent) {
    const nowMs = performance.now();
    if (nowMs - lastFuseTickMs < (urgent ? 110 : 180)) return;
    lastFuseTickMs = nowMs;
    const ac = canPlay();
    if (!ac) return;
    noiseBurst(ac, {
      filterType: "highpass",
      freq: urgent ? 3800 : 2800,
      endFreq: urgent ? 2000 : 1400,
      dur: urgent ? 0.055 : 0.04,
      gain: urgent ? 0.075 : 0.04,
      q: 1.6
    });
    if (urgent) {
      tone(ac, { type: "square", freq: 1120, endFreq: 960, dur: 0.035, gain: 0.035, attack: 0.002 });
    }
  }

  function playExplosion(chainLevel, power) {
    const ac = canPlay();
    if (!ac) return;
    const chain = Math.min(Math.max(chainLevel || 0, 0), 6);
    const pwr = Math.min(Math.max(power || 2, 1), 8);
    const pitchBoost = 1 + chain * 0.085;
    const durScale = 0.42 + pwr * 0.045;

    // 1. Sub-bass punch
    tone(ac, {
      type: "sine",
      freq: 115 * pitchBoost,
      endFreq: 28,
      dur: 0.36 + pwr * 0.025,
      gain: 0.48,
      attack: 0.003
    });

    // 2. Mid-range crunch harmonic
    tone(ac, {
      type: "sawtooth",
      freq: 145 * pitchBoost,
      endFreq: 42,
      dur: 0.18,
      gain: 0.14,
      attack: 0.004
    });

    // 3. Initial fiery transient snap
    noiseBurst(ac, {
      filterType: "bandpass",
      freq: 1850 * pitchBoost,
      endFreq: 320,
      dur: 0.14,
      gain: 0.34,
      q: 0.7
    });

    // 4. Deep low-pass roar tail
    noiseBurst(ac, {
      filterType: "lowpass",
      freq: 760 + pwr * 70,
      endFreq: 130,
      dur: durScale,
      gain: 0.38,
      q: 0.9,
      delay: 0.012
    });
  }

  function playBrickBreak() {
    const ac = canPlay();
    if (!ac) return;
    // Masonry crack
    noiseBurst(ac, { filterType: "bandpass", freq: 1450, endFreq: 480, dur: 0.09, gain: 0.18, q: 1.4 });
    tone(ac, { type: "triangle", freq: 290, endFreq: 110, dur: 0.075, gain: 0.14 });
    // Micro rubble clicks
    for (let i = 0; i < 3; i++) {
      const delay = 0.045 + i * 0.042 + Math.random() * 0.02;
      noiseBurst(ac, {
        filterType: "bandpass",
        freq: 1900 + Math.random() * 900,
        dur: 0.032,
        gain: 0.08 - i * 0.015,
        q: 2.5,
        delay
      });
    }
  }

  function playKick() {
    const ac = canPlay();
    if (!ac) return;
    tone(ac, { type: "sine", freq: 210, endFreq: 75, dur: 0.1, gain: 0.28, attack: 0.003 });
    noiseBurst(ac, { filterType: "bandpass", freq: 520, endFreq: 2100, dur: 0.14, gain: 0.18, q: 1.8, delay: 0.01 });
  }

  function playBombStop() {
    const ac = canPlay();
    if (!ac) return;
    tone(ac, { type: "triangle", freq: 130, endFreq: 52, dur: 0.09, gain: 0.18, attack: 0.003 });
    noiseBurst(ac, { filterType: "lowpass", freq: 460, dur: 0.06, gain: 0.1 });
  }

  function playItemPickup(itemType) {
    const ac = canPlay();
    if (!ac) return;
    const patterns = {
      bomb: [440, 587.3, 880],
      power: [523.3, 659.3, 987.8],
      speed: [587.3, 784, 1174.7],
      heal: [523.3, 659.3, 784, 1046.5],
      kick: [392, 523.3, 784],
      shield: [659.3, 880, 1318.5]
    };
    const notes = patterns[itemType] || patterns.bomb;
    notes.forEach((f, idx) => {
      tone(ac, {
        type: itemType === "shield" ? "sine" : "triangle",
        freq: f,
        endFreq: f * 1.03,
        dur: 0.11,
        gain: 0.15,
        delay: idx * 0.048
      });
    });
  }

  function playShieldBreak() {
    const ac = canPlay();
    if (!ac) return;
    [1320, 990, 660, 440].forEach((f, i) => {
      tone(ac, {
        type: "triangle",
        freq: f,
        endFreq: f * 0.65,
        dur: 0.16,
        gain: 0.16,
        delay: i * 0.025
      });
    });
    noiseBurst(ac, { filterType: "highpass", freq: 2600, endFreq: 900, dur: 0.24, gain: 0.18, q: 1.5 });
  }

  function playPlayerHit() {
    const ac = canPlay();
    if (!ac) return;
    tone(ac, { type: "sawtooth", freq: 260, endFreq: 85, dur: 0.22, gain: 0.22, attack: 0.004 });
    tone(ac, { type: "sine", freq: 140, endFreq: 48, dur: 0.24, gain: 0.3, attack: 0.003 });
    noiseBurst(ac, { filterType: "lowpass", freq: 900, endFreq: 200, dur: 0.16, gain: 0.22 });
  }

  function playSuddenDeathAlarm() {
    const ac = canPlay();
    if (!ac) return;
    for (let i = 0; i < 2; i++) {
      const baseDelay = i * 0.34;
      tone(ac, { type: "sawtooth", freq: 560, endFreq: 780, dur: 0.16, gain: 0.11, delay: baseDelay });
      tone(ac, { type: "sawtooth", freq: 780, endFreq: 560, dur: 0.15, gain: 0.11, delay: baseDelay + 0.16 });
      tone(ac, { type: "square", freq: 280, endFreq: 390, dur: 0.16, gain: 0.06, delay: baseDelay });
    }
  }

  function playIronDrop() {
    const ac = canPlay();
    if (!ac) return;
    tone(ac, { type: "sine", freq: 95, endFreq: 32, dur: 0.22, gain: 0.38, attack: 0.002 });
    tone(ac, { type: "square", freq: 340, endFreq: 190, dur: 0.11, gain: 0.09, attack: 0.002 });
    tone(ac, { type: "triangle", freq: 620, endFreq: 390, dur: 0.12, gain: 0.1, attack: 0.002 });
    noiseBurst(ac, { filterType: "lowpass", freq: 640, endFreq: 140, dur: 0.16, gain: 0.2 });
  }

  function playCountdown(isGo) {
    const ac = canPlay();
    if (!ac) return;
    if (isGo) {
      tone(ac, { type: "triangle", freq: 587.3, dur: 0.24, gain: 0.2 });
      tone(ac, { type: "triangle", freq: 880, dur: 0.28, gain: 0.2, delay: 0.04 });
      tone(ac, { type: "sine", freq: 1174.7, dur: 0.32, gain: 0.15, delay: 0.06 });
    } else {
      tone(ac, { type: "triangle", freq: 440, endFreq: 410, dur: 0.12, gain: 0.16 });
    }
  }

  function playVictory() {
    const ac = canPlay();
    if (!ac) return;
    const seq = [
      { f: 523.3, d: 0.11, t: 0 },
      { f: 659.3, d: 0.11, t: 0.1 },
      { f: 784.0, d: 0.11, t: 0.2 },
      { f: 1046.5, d: 0.38, t: 0.32 },
      { f: 784.0, d: 0.38, t: 0.32 }
    ];
    seq.forEach((n) => {
      tone(ac, { type: "triangle", freq: n.f, dur: n.d, gain: 0.17, delay: n.t });
    });
  }

  function playDraw() {
    const ac = canPlay();
    if (!ac) return;
    tone(ac, { type: "sawtooth", freq: 311.1, endFreq: 277.2, dur: 0.2, gain: 0.11, delay: 0 });
    tone(ac, { type: "sawtooth", freq: 277.2, endFreq: 207.7, dur: 0.34, gain: 0.12, delay: 0.22 });
  }

  window.BombermanAudio = {
    isMuted: () => muted,
    setMuted,
    toggleMute,
    unlock,
    playUiClick,
    playPlaceBomb,
    playFuseTick,
    playExplosion,
    playBrickBreak,
    playKick,
    playBombStop,
    playItemPickup,
    playShieldBreak,
    playPlayerHit,
    playSuddenDeathAlarm,
    playIronDrop,
    playCountdown,
    playVictory,
    playDraw
  };
})();
