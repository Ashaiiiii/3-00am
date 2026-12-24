/* ==========================================================================
   《拳擊手大對決》 — 純 Web Audio API 程式化合成音效系統
   window.BoxingAudio（免外部音檔，支援 iOS/iPadOS Safari 自動解鎖）
   ========================================================================== */
(function () {
  "use strict";

  const MUTE_KEY = "boxing-duel_audioMuted";

  let ctx = null;
  let noiseBuffer = null;
  let muted = false;
  let unlocked = false;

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
    } catch (_) {
      return null;
    }
    return ctx;
  }

  function getNoiseBuffer(ac) {
    if (noiseBuffer) return noiseBuffer;
    const length = ac.sampleRate * 1.5;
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

  // Bind one-time Safari/mobile unlock gestures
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
    const dur = opts.dur || 0.15;
    const osc = ac.createOscillator();
    const gain = ac.createGain();
    osc.type = opts.type || "sine";
    osc.frequency.setValueAtTime(opts.freq || 440, now);
    if (opts.endFreq) {
      osc.frequency.exponentialRampToValueAtTime(Math.max(20, opts.endFreq), now + dur);
    }
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(opts.gain || 0.18, now + (opts.attack || 0.006));
    gain.gain.exponentialRampToValueAtTime(0.0001, now + dur);
    osc.connect(gain);
    gain.connect(ac.destination);
    osc.start(now);
    osc.stop(now + dur + 0.02);
  }

  function noiseBurst(ac, opts) {
    const now = ac.currentTime + (opts.delay || 0);
    const dur = opts.dur || 0.15;
    const src = ac.createBufferSource();
    src.buffer = getNoiseBuffer(ac);
    const filter = ac.createBiquadFilter();
    filter.type = opts.filterType || "bandpass";
    filter.frequency.setValueAtTime(opts.freq || 1000, now);
    if (opts.endFreq) {
      filter.frequency.exponentialRampToValueAtTime(Math.max(60, opts.endFreq), now + dur);
    }
    filter.Q.setValueAtTime(opts.q || 1.2, now);
    const gain = ac.createGain();
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(opts.gain || 0.2, now + (opts.attack || 0.008));
    gain.gain.exponentialRampToValueAtTime(0.0001, now + dur);
    src.connect(filter);
    filter.connect(gain);
    gain.connect(ac.destination);
    src.start(now);
    src.stop(now + dur + 0.03);
  }

  function playBell(rings = 2) {
    const ac = canPlay();
    if (!ac) return;
    const partials = [
      { f: 840, g: 0.18, d: 0.75 },
      { f: 1265, g: 0.1, d: 0.62 },
      { f: 1980, g: 0.06, d: 0.45 },
      { f: 2610, g: 0.035, d: 0.35 }
    ];
    for (let r = 0; r < rings; r++) {
      const delay = r * 0.22;
      partials.forEach((p) => {
        tone(ac, { type: "sine", freq: p.f, dur: p.d, gain: p.g, delay, attack: 0.003 });
      });
    }
  }

  function playClick() {
    const ac = canPlay();
    if (!ac) return;
    tone(ac, { type: "triangle", freq: 620, endFreq: 380, dur: 0.05, gain: 0.08 });
  }

  function playLock() {
    const ac = canPlay();
    if (!ac) return;
    tone(ac, { type: "sine", freq: 520, dur: 0.06, gain: 0.1 });
    tone(ac, { type: "sine", freq: 780, dur: 0.09, gain: 0.1, delay: 0.055 });
  }

  function playError() {
    const ac = canPlay();
    if (!ac) return;
    tone(ac, { type: "sawtooth", freq: 185, endFreq: 130, dur: 0.12, gain: 0.09 });
    tone(ac, { type: "square", freq: 145, endFreq: 110, dur: 0.12, gain: 0.05, delay: 0.07 });
  }

  function playCharge(level = 1) {
    const ac = canPlay();
    if (!ac) return;
    const now = ac.currentTime;
    const boost = Math.min(5, Math.max(1, level));
    const startF = 66 + boost * 10;
    const endF = 148 + boost * 28;

    // 龍珠風格低沉「嗡嗡嗡」震動蓄力音（帶 LFO 抖動拉高音調）
    const osc = ac.createOscillator();
    const lfo = ac.createOscillator();
    const lfoGain = ac.createGain();
    const gain = ac.createGain();
    osc.type = "sawtooth";
    osc.frequency.setValueAtTime(startF, now);
    osc.frequency.exponentialRampToValueAtTime(endF, now + 0.56);

    const filter = ac.createBiquadFilter();
    filter.type = "lowpass";
    filter.frequency.setValueAtTime(360, now);
    filter.frequency.exponentialRampToValueAtTime(1450, now + 0.56);

    lfo.type = "sine";
    lfo.frequency.setValueAtTime(18, now);
    lfo.frequency.linearRampToValueAtTime(34, now + 0.56);
    lfoGain.gain.setValueAtTime(0.055, now);

    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(0.15, now + 0.05);
    gain.gain.setValueAtTime(0.14, now + 0.42);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.62);

    lfo.connect(lfoGain);
    lfoGain.connect(gain.gain);
    osc.connect(filter);
    filter.connect(gain);
    gain.connect(ac.destination);
    osc.start(now);
    lfo.start(now);
    osc.stop(now + 0.64);
    lfo.stop(now + 0.64);

    // 竄升烈焰氣流聲
    tone(ac, { type: "triangle", freq: 180 + boost * 35, endFreq: 480 + boost * 75, dur: 0.52, gain: 0.09, attack: 0.04 });
    noiseBurst(ac, { filterType: "bandpass", freq: 320, endFreq: 2400, q: 1.8, dur: 0.52, gain: 0.12, attack: 0.04 });
  }

  function playJab() {
    const ac = canPlay();
    if (!ac) return;
    // 清脆短促「啪！」（快、直、俐落）
    noiseBurst(ac, { filterType: "highpass", freq: 1700, endFreq: 950, q: 1.2, dur: 0.06, gain: 0.25, attack: 0.002 });
    tone(ac, { type: "triangle", freq: 340, endFreq: 130, dur: 0.065, gain: 0.22, attack: 0.002 });
  }

  function playHeavy() {
    const ac = canPlay();
    if (!ac) return;
    // 厚重揮拳破風＋低沉破壞「砰！！」
    noiseBurst(ac, { filterType: "bandpass", freq: 420, endFreq: 1100, q: 1.5, dur: 0.16, gain: 0.18, attack: 0.02 });
    tone(ac, { type: "sine", freq: 135, endFreq: 28, dur: 0.42, gain: 0.46, delay: 0.04 });
    tone(ac, { type: "triangle", freq: 210, endFreq: 48, dur: 0.24, gain: 0.26, delay: 0.04 });
    noiseBurst(ac, { filterType: "lowpass", freq: 1400, endFreq: 180, q: 0.7, dur: 0.3, gain: 0.38, delay: 0.04 });
    noiseBurst(ac, { filterType: "highpass", freq: 2600, dur: 0.07, gain: 0.16, delay: 0.04 });
  }

  function playUppercut() {
    const ac = canPlay();
    if (!ac) return;
    // Rising whoosh + booming impact
    noiseBurst(ac, { filterType: "bandpass", freq: 380, endFreq: 2100, q: 1.8, dur: 0.16, gain: 0.18 });
    tone(ac, { type: "sine", freq: 190, endFreq: 38, dur: 0.34, gain: 0.38, delay: 0.07 });
    tone(ac, { type: "sawtooth", freq: 320, endFreq: 95, dur: 0.16, gain: 0.14, delay: 0.07 });
    noiseBurst(ac, { filterType: "lowpass", freq: 1800, endFreq: 260, dur: 0.22, gain: 0.28, delay: 0.07 });
  }

  function playGuard(streak = 1) {
    const ac = canPlay();
    if (!ac) return;
    tone(ac, { type: "triangle", freq: streak >= 2 ? 290 : 180, endFreq: 95, dur: 0.14, gain: 0.24 });
    noiseBurst(ac, { filterType: "lowpass", freq: 700, dur: 0.1, gain: 0.18 });
    if (streak >= 2) {
      // Subtle crack hint
      noiseBurst(ac, { filterType: "bandpass", freq: 2800, endFreq: 1400, q: 3, dur: 0.11, gain: 0.16, delay: 0.03 });
    }
  }

  function playGuardBreak() {
    const ac = canPlay();
    if (!ac) return;
    noiseBurst(ac, { filterType: "highpass", freq: 1600, endFreq: 600, dur: 0.26, gain: 0.28 });
    tone(ac, { type: "sawtooth", freq: 420, endFreq: 75, dur: 0.3, gain: 0.2 });
    tone(ac, { type: "square", freq: 180, endFreq: 55, dur: 0.24, gain: 0.15, delay: 0.04 });
    playCrowd("gasp", 0.9);
  }

  function playClash() {
    const ac = canPlay();
    if (!ac) return;
    tone(ac, { type: "triangle", freq: 1120, endFreq: 680, dur: 0.22, gain: 0.2 });
    tone(ac, { type: "sine", freq: 1740, endFreq: 1420, dur: 0.18, gain: 0.12 });
    noiseBurst(ac, { filterType: "bandpass", freq: 2600, q: 2.2, dur: 0.15, gain: 0.22 });
  }

  function playDodge() {
    const ac = canPlay();
    if (!ac) return;
    noiseBurst(ac, { filterType: "bandpass", freq: 950, endFreq: 260, q: 2.2, dur: 0.18, gain: 0.18 });
    tone(ac, { type: "sine", freq: 420, endFreq: 190, dur: 0.12, gain: 0.08 });
  }

  function playScissorsLaunch() {
    const ac = canPlay();
    if (!ac) return;
    tone(ac, { type: "sawtooth", freq: 180, endFreq: 680, dur: 0.32, gain: 0.14, attack: 0.03 });
    noiseBurst(ac, { filterType: "bandpass", freq: 450, endFreq: 2800, q: 2.5, dur: 0.34, gain: 0.2 });
  }

  function playScissorsClamp() {
    const ac = canPlay();
    if (!ac) return;
    // 雙腳夾頭 Hitstop 鎖定聲
    noiseBurst(ac, { filterType: "bandpass", freq: 2400, q: 3.2, dur: 0.08, gain: 0.28, attack: 0.002 });
    tone(ac, { type: "triangle", freq: 980, endFreq: 1420, dur: 0.12, gain: 0.18 });
    tone(ac, { type: "sine", freq: 280, endFreq: 160, dur: 0.18, gain: 0.22 });
  }

  function playScissorsSlam() {
    const ac = canPlay();
    if (!ac) return;
    // 倒插重摔爆地重低音
    tone(ac, { type: "sine", freq: 118, endFreq: 22, dur: 0.68, gain: 0.52, attack: 0.003 });
    tone(ac, { type: "sawtooth", freq: 260, endFreq: 38, dur: 0.45, gain: 0.24 });
    noiseBurst(ac, { filterType: "lowpass", freq: 2200, endFreq: 140, q: 0.7, dur: 0.58, gain: 0.44 });
    noiseBurst(ac, { filterType: "highpass", freq: 1800, dur: 0.18, gain: 0.2 });
  }

  function playScissorsHit() {
    const ac = canPlay();
    if (!ac) return;
    playScissorsSlam();
    playCrowd("cheer", 1.3);
  }

  function playPillarBonk() {
    const ac = canPlay();
    if (!ac) return;
    // Slide whistle miss
    tone(ac, { type: "sine", freq: 1180, endFreq: 280, dur: 0.34, gain: 0.14 });
    // Metallic corner-post DOINK
    tone(ac, { type: "triangle", freq: 310, endFreq: 140, dur: 0.28, gain: 0.3, delay: 0.32 });
    tone(ac, { type: "sine", freq: 690, endFreq: 650, dur: 0.35, gain: 0.16, delay: 0.32 });
    noiseBurst(ac, { filterType: "bandpass", freq: 1500, q: 4, dur: 0.09, gain: 0.2, delay: 0.32 });
    // Comic chirp
    tone(ac, { type: "sine", freq: 1650, endFreq: 1980, dur: 0.07, gain: 0.07, delay: 0.55 });
    tone(ac, { type: "sine", freq: 1880, endFreq: 1480, dur: 0.07, gain: 0.07, delay: 0.65 });
    playCrowd("laugh", 1.0);
  }

  function playPinwheel() {
    const ac = canPlay();
    if (!ac) return;
    for (let i = 0; i < 4; i++) {
      const d = i * 0.12;
      noiseBurst(ac, { filterType: "bandpass", freq: 700 + i * 250, endFreq: 2200, q: 3, dur: 0.11, gain: 0.14, delay: d });
      tone(ac, { type: "triangle", freq: 520 + (i % 2) * 340, endFreq: 980, dur: 0.09, gain: 0.12, delay: d });
    }
    // Spring boing finish
    tone(ac, { type: "sine", freq: 240, endFreq: 660, dur: 0.14, gain: 0.16, delay: 0.5 });
    tone(ac, { type: "sine", freq: 660, endFreq: 290, dur: 0.18, gain: 0.14, delay: 0.64 });
    playCrowd("laugh", 1.15);
  }

  function playWhiteTowel() {
    const ac = canPlay();
    if (!ac) return;
    noiseBurst(ac, { filterType: "bandpass", freq: 900, endFreq: 420, q: 1.5, dur: 0.22, gain: 0.14 });
    tone(ac, { type: "triangle", freq: 440, endFreq: 220, dur: 0.35, gain: 0.12, delay: 0.12 });
  }

  function playCountdownTick(isFinal) {
    const ac = canPlay();
    if (!ac) return;
    if (isFinal) {
      tone(ac, { type: "square", freq: 880, dur: 0.14, gain: 0.08 });
    } else {
      tone(ac, { type: "sine", freq: 660, dur: 0.06, gain: 0.06 });
    }
  }

  function playCrowd(mood = "cheer", intensity = 1) {
    const ac = canPlay();
    if (!ac) return;
    const now = ac.currentTime;
    const amp = Math.min(0.24, 0.09 * intensity);

    if (mood === "gasp") {
      noiseBurst(ac, { filterType: "bandpass", freq: 1100, endFreq: 650, q: 1.1, dur: 0.45, gain: amp * 1.1, attack: 0.04 });
      return;
    }

    if (mood === "laugh") {
      // Rhythmic short chuckle bursts + room swell
      for (let i = 0; i < 4; i++) {
        noiseBurst(ac, {
          filterType: "bandpass",
          freq: 780 + (i % 2) * 260,
          q: 1.4,
          dur: 0.13,
          gain: amp * 0.85,
          delay: 0.1 + i * 0.13,
          attack: 0.02
        });
      }
      return;
    }

    // Cheer swell
    const src = ac.createBufferSource();
    src.buffer = getNoiseBuffer(ac);
    const filter = ac.createBiquadFilter();
    filter.type = "bandpass";
    filter.frequency.setValueAtTime(820, now);
    filter.frequency.exponentialRampToValueAtTime(1450, now + 0.35);
    filter.frequency.exponentialRampToValueAtTime(720, now + 0.95);
    filter.Q.setValueAtTime(0.75, now);

    const gain = ac.createGain();
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(amp, now + 0.18);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 1.0);

    src.connect(filter);
    filter.connect(gain);
    gain.connect(ac.destination);
    src.start(now);
    src.stop(now + 1.05);
  }

  function playKO() {
    playBell(3);
    playCrowd("cheer", 1.4);
  }

  function isMuted() {
    return muted;
  }

  function setMuted(next) {
    muted = Boolean(next);
    try {
      localStorage.setItem(MUTE_KEY, muted ? "1" : "0");
    } catch (_) {}
    if (!muted) unlock();
    return muted;
  }

  function toggleMute() {
    return setMuted(!muted);
  }

  window.BoxingAudio = {
    unlock,
    isMuted,
    setMuted,
    toggleMute,
    playBell,
    playClick,
    playLock,
    playError,
    playCharge,
    playJab,
    playHeavy,
    playUppercut,
    playGuard,
    playGuardBreak,
    playClash,
    playDodge,
    playScissorsLaunch,
    playScissorsClamp,
    playScissorsSlam,
    playScissorsHit,
    playPillarBonk,
    playPinwheel,
    playWhiteTowel,
    playCountdownTick,
    playCrowd,
    playKO
  };
})();
