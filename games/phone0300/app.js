/* ==========================================================================
   《凌晨三點的手機（03:00 AM — THE OTHER TIMELINE）》
   核心遊戲引擎 app.js
   串接 index.html、style.css 與 window.STORY_DATA
   ========================================================================== */

(function () {
  "use strict";

  const DATA = window.STORY_DATA;
  if (!DATA) {
    console.error("找不到 window.STORY_DATA，請確認 storyData.js 與 index.html 位於同一資料夾。");
    return;
  }

  const LS_META_KEY = "phone0300_meta";
  const LS_SAVE_KEY = "phone0300_run";
  const LEGACY_META_KEY = "phone0300_meta_v1";
  const LEGACY_SAVE_KEY = "phone0300_save_v1";
  const SS_ACTIVE_0300_KEY = "phone0300_active_0300_v1";
  // Firebase Realtime Database URL（結尾不需加斜線）
  // 雲端存檔路徑獨立寫入 /phone0300_saves/{code}.json，不干擾同資料庫其他遊戲
  const FIREBASE_DB_URL = "https://github-games-9adf9-default-rtdb.asia-southeast1.firebasedatabase.app";
  // itch.io 試玩版開關：預設 false（完整 7 日版）；改為 true 則於 Day 2 凌晨懸念處收尾並彈出推廣頁
  const DEMO_MODE = false;
  // 完整版連結（發行時改為你的正式 itch.io / Steam 頁面網址）
  const DEMO_FULL_GAME_URL = "https://itch.io";
  const SUPPORTED_LANGUAGES = ["zh-TW", "zh-HK", "en"];
  const CLOUD_SAVE_PREFIX = "0300-";
  const CLOUD_SAVE_CHARSET = "23456789ABCDEFGHJKMNPQRSTUVWXYZ";
  const CLOUD_FETCH_TIMEOUT_MS = 8000;
  const ORIGINAL_TITLE = "凌晨三點的手機 — 03:00 AM";
  const ALL_NPC_IDS = ["lin_zhixia", "sister_nian", "zhou_yuan", "xu_jiayan", "dr_gu", "reporter_song"];
  const ALL_IDENTITY_IDS = ["future_self", "alt_lover", "imposter", "desperate_shifter", "guilty_insider"];

  const INCIDENT_1209_FRAGMENTS = [
    "[檔案碎片 01/04] 2023/12/09 03:00，全市基站發生未通報之 180 秒訊號靜默，北岸舊防波堤側門送出首名無外傷呼吸驟停患者至聖安醫院。",
    "[檔案碎片 02/04] 聖安醫院值班主治顧沉在院方壓力下簽署急診封存同意書；同日，許嘉言所屬部門被要求移交北區舊檔案並簽署保密協議。",
    "[檔案碎片 03/04] 獨立記者宋清霧曾取得 1209 現場錄音帶與急救車出車時間表，卻在發稿前遭撤稿並被迫離職；三年間基站每逢 12/09 前夕皆出現微弱殘影封包。",
    "[檔案碎片 04/04] 2026/12/09 為 1209 靜默事故三年週期重疊點：不同時間線的求救者、取代者、絕望家屬與贖罪共犯，皆透過 03:00 殘留後門同時尋找頻率吻合的終端持有者。"
  ];

  /* ========================================================================
     1. 工具函式與跨周目 Meta 管理
     ======================================================================== */
  const $ = (id) => document.getElementById(id);
  const clamp = (val, min, max) => Math.max(min, Math.min(max, val));
  const pickRandom = (arr) => arr[Math.floor(Math.random() * arr.length)];

  function createDefaultCodex() {
    return {
      future_self: "locked",
      alt_lover: "locked",
      imposter: "locked",
      desperate_shifter: "locked",
      guilty_insider: "locked",
      origin_00: "locked"
    };
  }

  function isOfficialEndingId(eid) {
    return Boolean(eid && Array.isArray(DATA.endings) && DATA.endings.some((e) => e.id === eid));
  }

  function refreshOriginUnlockFlag(meta) {
    if (!meta) return;
    const codex = meta.contactCodex || {};
    const fullCount = ALL_IDENTITY_IDS.filter((id) => codex[id] === "full").length;
    const officialList = Array.isArray(meta.completedEndings)
      ? meta.completedEndings.filter(isOfficialEndingId)
      : [];
    if ((fullCount >= 3 || officialList.length >= 4) && !meta.originRouteCompleted) {
      meta.originRouteReady = true;
    }
  }

  function normalizeMetaObject(parsed) {
    const src = (parsed && typeof parsed === "object") ? parsed : {};
    const rawCompleted = Array.isArray(src.completedEndings) ? src.completedEndings : [];
    const rawUnlocked = Array.isArray(src.unlockedEndings) ? src.unlockedEndings : [];
    const allSeen = Array.from(new Set([...rawCompleted, ...rawUnlocked]));
    const officialCompleted = Array.from(new Set(allSeen.filter(isOfficialEndingId)));
    const codex = { ...createDefaultCodex(), ...(src.contactCodex || {}) };
    const meta = {
      attemptCount: typeof src.attemptCount === "number" ? src.attemptCount : DATA.meta.baseAttemptCount,
      lastEnding: src.lastEndingId || src.lastEnding || null,
      lastEndingId: src.lastEndingId || src.lastEnding || null,
      lastStoryArc: src.lastStoryArc || null,
      recentArcs: Array.isArray(src.recentArcs) ? src.recentArcs.slice(-3) : (src.lastStoryArc ? [src.lastStoryArc] : []),
      lastIdentity: src.lastIdentity || null,
      seenIdentities: Array.isArray(src.seenIdentities) ? src.seenIdentities : [],
      seenSubplots: Array.isArray(src.seenSubplots) ? src.seenSubplots : [],
      completedEndings: officialCompleted,
      unlockedEndings: allSeen,
      contactCodex: codex,
      originRouteReady: Boolean(src.originRouteReady),
      originRouteCompleted: Boolean(src.originRouteCompleted),
      forceOriginNextRun: Boolean(src.forceOriginNextRun),
      day6RetryCount: typeof src.day6RetryCount === "number" ? src.day6RetryCount : 0,
      day6RetryMap: (src.day6RetryMap && typeof src.day6RetryMap === "object") ? src.day6RetryMap : {},
      day6FailedSeeds: (src.day6FailedSeeds && typeof src.day6FailedSeeds === "object") ? src.day6FailedSeeds : {},
      discoveredShards: Array.isArray(src.discoveredShards) ? src.discoveredShards : [],
      unlockedStoryLocks: {
        lockA: Boolean(src.unlockedStoryLocks && src.unlockedStoryLocks.lockA),
        lockB: Boolean(src.unlockedStoryLocks && src.unlockedStoryLocks.lockB)
      },
      revelationMode: Boolean(src.revelationMode),
      fastDailyPace: Boolean(src.fastDailyPace),
      discoveredSins: (src.discoveredSins && typeof src.discoveredSins === "object") ? src.discoveredSins : {},
      flowchartNodes: (src.flowchartNodes && typeof src.flowchartNodes === "object") ? src.flowchartNodes : {},
      flowchartSnapshots: Array.isArray(src.flowchartSnapshots) ? src.flowchartSnapshots.slice(-20) : [],
      cloudSaveCode: typeof src.cloudSaveCode === "string" && src.cloudSaveCode.trim() ? src.cloudSaveCode.trim() : null,
      cloudLastSyncedAt: typeof src.cloudLastSyncedAt === "number" && Number.isFinite(src.cloudLastSyncedAt) ? src.cloudLastSyncedAt : null,
      language: SUPPORTED_LANGUAGES.includes(src.language) ? src.language : "zh-TW",
      uiDisplayMode: src.uiDisplayMode === "transparent" ? "transparent" : "immersive"
    };
    if (meta.originRouteCompleted) meta.originRouteReady = false;
    refreshOriginUnlockFlag(meta);
    return meta;
  }

  function mergeMetaWithDefaults(rawMeta, overrides = {}) {
    const base = normalizeMetaObject(null);
    const src = (rawMeta && typeof rawMeta === "object") ? rawMeta : {};
    return normalizeMetaObject({
      ...base,
      ...src,
      ...overrides,
      contactCodex: {
        ...createDefaultCodex(),
        ...(src.contactCodex && typeof src.contactCodex === "object" ? src.contactCodex : {}),
        ...(overrides.contactCodex && typeof overrides.contactCodex === "object" ? overrides.contactCodex : {})
      },
      unlockedStoryLocks: {
        lockA: Boolean((src.unlockedStoryLocks && src.unlockedStoryLocks.lockA) || (overrides.unlockedStoryLocks && overrides.unlockedStoryLocks.lockA)),
        lockB: Boolean((src.unlockedStoryLocks && src.unlockedStoryLocks.lockB) || (overrides.unlockedStoryLocks && overrides.unlockedStoryLocks.lockB))
      }
    });
  }

  function getLoopTier(meta) {
    const m = meta || metaState || {};
    const base = (DATA.meta && DATA.meta.baseAttemptCount) || 19;
    const attemptDelta = Math.max(0, (typeof m.attemptCount === "number" ? m.attemptCount : base) - base);
    const completedLen = Array.isArray(m.completedEndings) ? m.completedEndings.filter(isOfficialEndingId).length : 0;
    const unlockedLen = Array.isArray(m.unlockedEndings) ? m.unlockedEndings.length : 0;
    const progress = Math.max(attemptDelta, completedLen, unlockedLen);
    if (progress >= 3) return 4;
    if (progress === 2) return 3;
    if (progress === 1) return 2;
    return 1;
  }

  function loadMeta() {
    try {
      const raw = localStorage.getItem(LS_META_KEY) || localStorage.getItem(LEGACY_META_KEY);
      if (raw) {
        return normalizeMetaObject(JSON.parse(raw));
      }
    } catch (_) {}
    return normalizeMetaObject(null);
  }

  function saveMeta(meta) {
    if (!meta) return;
    for (let attempt = 0; attempt < 25; attempt++) {
      try {
        localStorage.setItem(LS_META_KEY, JSON.stringify(meta));
        return;
      } catch (err) {
        const isQuota = err && (err.name === "QuotaExceededError" || err.code === 22 || err.code === 1014);
        if (isQuota && Array.isArray(meta.flowchartSnapshots) && meta.flowchartSnapshots.length > 0) {
          meta.flowchartSnapshots.shift();
          continue;
        }
        return;
      }
    }
  }

  let metaState = loadMeta();
  let gameState = null;
  let currentChatId = null;
  let currentGalleryFilter = "all";
  let currentLightboxPhotoId = null;
  let _preLightboxAmbient = null;
  let hasShownDrawerHint = false;
  let waveformRAF = null;
  let cinemaTimer = null;
  let cinemaCallback = null;
  let activeRetractTimers = [];
  let activeRetractCancelers = [];
  let activeCallTimers = [];
  let activeGhostDraftTimers = [];
  let activeHijackTimers = [];
  let activeTemporalTimers = [];
  let activeCollapseTimers = [];
  let activeRevelationTimers = [];
  let originRitualInterval = null;
  let activeArchiveTab = "codex";
  let isIncomingCallActive = false;
  let anomalyInterval = null;
  let titleRestoreTimer = null;
  let hotspotSearchActive = false;
  let hotspotMissCount = 0;
  let currentPasscodeMemoId = null;
  let currentPasscodeDigits = "";
  let passcodeLockedInput = false;
  let passcodeErrorTimer = null;
  let termAudioPlaying = false;
  let termAudioRate = 1.0;
  let termAudioHoldMs = 0;
  let termAudioRAF = null;
  let termAudioLastTs = 0;
  let termAudioTypeTimers = [];
  let termAudioDecoding = false;
  let activeVoiceMsgId = null;
  let expandedVoiceIds = new Set();

  /* 統一單局計時器註冊表（重啟輪迴／讀檔／匯入／雲端同步／切換玩家時一次清空） */
  let runSessionId = 0;
  const activeRunTimeouts = new Set();
  const activeRunIntervals = new Set();
  let chatRuntimeState = {};

  function scheduleRunTimer(fn, ms) {
    const sid = runSessionId;
    const id = setTimeout(() => {
      activeRunTimeouts.delete(id);
      if (sid !== runSessionId) return;
      fn();
    }, ms);
    activeRunTimeouts.add(id);
    return id;
  }

  function scheduleRunInterval(fn, ms) {
    const sid = runSessionId;
    const id = setInterval(() => {
      if (sid !== runSessionId) {
        clearInterval(id);
        activeRunIntervals.delete(id);
        return;
      }
      fn();
    }, ms);
    activeRunIntervals.add(id);
    return id;
  }

  function cancelRunTimer(id) {
    if (id === null || id === undefined) return;
    if (activeRunTimeouts.has(id)) {
      clearTimeout(id);
      activeRunTimeouts.delete(id);
    }
    if (activeRunIntervals.has(id)) {
      clearInterval(id);
      activeRunIntervals.delete(id);
    }
    clearTimeout(id);
    clearInterval(id);
  }

  function resetAllChatRuntime() {
    chatRuntimeState = {};
    const indicator = $("chat-typing-indicator");
    if (indicator) indicator.classList.add("hidden");
  }

  function clearAllRetractTimers() {
    activeRetractTimers.forEach((t) => cancelRunTimer(t));
    activeRetractTimers = [];
    const cancelers = activeRetractCancelers.slice();
    activeRetractCancelers = [];
    cancelers.forEach((fn) => {
      try { fn(); } catch (_) {}
    });
    // 若閃現秘話已顯示但尚未撤回就切換視窗，立刻補完成撤回，避免洩露永久停留在對話裡
    if (gameState && gameState.chats) {
      let mutated = false;
      Object.values(gameState.chats).forEach((chat) => {
        (chat.messages || []).forEach((m) => {
          if (m.flashSecret && !m.retracted) {
            m.text = "對方已撤回一則訊息";
            m.flashSecret = false;
            m.retracted = true;
            mutated = true;
          }
        });
      });
      if (mutated) saveGame();
    }
  }

  function clearAllCallTimers() {
    activeCallTimers.forEach((t) => cancelRunTimer(t));
    activeCallTimers = [];
  }

  function clearAllRunTimers() {
    runSessionId += 1;
    activeRunTimeouts.forEach((id) => clearTimeout(id));
    activeRunTimeouts.clear();
    activeRunIntervals.forEach((id) => clearInterval(id));
    activeRunIntervals.clear();
    clearAllRetractTimers();
    clearAllCallTimers();
    clearAllPhaseTimers({ keepRitual: false });
    if (typeof stopTerminalCorruptAudio === "function") stopTerminalCorruptAudio();
    if (typeof stopChatVoicePlayback === "function") stopChatVoicePlayback();
    if (typeof closeMemoPasscodeModal === "function") closeMemoPasscodeModal();
    if (cinemaTimer) {
      cancelRunTimer(cinemaTimer);
      cinemaTimer = null;
    }
    cinemaCallback = null;
    if (titleRestoreTimer) {
      clearTimeout(titleRestoreTimer);
      titleRestoreTimer = null;
    }
    resetAllChatRuntime();
    const cinemaOv = $("cinema-overlay");
    if (cinemaOv) cinemaOv.classList.add("hidden");
    const toastBox = $("toast-container");
    if (toastBox) toastBox.innerHTML = "";
    const screen = $("phone-screen");
    if (screen) screen.classList.remove("glitch-burst");
    const inpTerm = $("input-term-code");
    if (inpTerm) inpTerm.disabled = false;
    const btnTerm = $("btn-submit-term-code");
    if (btnTerm) btnTerm.disabled = false;
  }

  /* ========================================================================
     2. 統一遊戲時鐘管理系統（嚴格同步狀態列、對話時間與 03:00 倒數）
     ======================================================================== */
  function parseTimeToMinutes(timeStr) {
    if (!timeStr || typeof timeStr !== "string") return null;
    const match = timeStr.trim().match(/^(\d{1,2}):(\d{2})$/);
    if (!match) return null;
    const h = parseInt(match[1], 10);
    const m = parseInt(match[2], 10);
    if (h < 0 || h > 23 || m < 0 || m > 59) return null;
    return h * 60 + m;
  }

  function formatMinutesToTime(totalMins) {
    const wrapped = ((totalMins % 1440) + 1440) % 1440;
    const h = Math.floor(wrapped / 60);
    const m = wrapped % 60;
    return `${String(h).padStart(2, "0")}:${String(m).padStart(2, "0")}`;
  }

  function addMinutes(timeStr, delta) {
    const base = parseTimeToMinutes(timeStr);
    if (base === null) return timeStr || "03:00";
    return formatMinutesToTime(base + delta);
  }

  function isNightPhase(st) {
    const s = st || gameState;
    return Boolean(s && (s.phase === "night" || s.phase === "0300"));
  }

  function getCountdownTo0300Text() {
    if (!gameState) return "";
    if (gameState.isEnded || gameState.phase === "ending") return t("home.countdownEnded");
    if (gameState.day >= 7 && !gameState.isEnded) return t("home.countdownFrozen");
    if (isNightPhase(gameState)) return t("home.countdownActive");
    const curMins = parseTimeToMinutes(gameState.currentTime || "08:30");
    if (curMins === null) return t("home.countdownCalc");
    // 下一次 03:00（180 分鐘）：若目前 >= 03:00 則為隔日 03:00（1620 分鐘）
    const targetMins = curMins >= 180 ? 1620 : 180;
    const diff = targetMins - curMins;
    const hrs = Math.floor(diff / 60);
    const mins = diff % 60;
    return t("home.countdownNext", { hrs, mins });
  }

  /**
   * 統一時間管理函式 syncGameClock(timeStr, options)
   * - force: true 時強制重置為新時段起始時間（如早晨 08:30 / 09:00 或凌晨 03:00）
   * - force: false 時嚴格往前推進，絕不倒退，確保狀態列與最新對話時間 100% 同步
   */
  function syncGameClock(timeStr, { force = false } = {}) {
    if (!gameState) return "03:00";
    if (!gameState.currentTime) {
      gameState.currentTime = isNightPhase(gameState) ? "03:00" : "08:30";
    }

    if (timeStr) {
      const incomingMins = parseTimeToMinutes(timeStr);
      const currentMins = parseTimeToMinutes(gameState.currentTime);
      if (incomingMins !== null) {
        if (force || currentMins === null) {
          gameState.currentTime = formatMinutesToTime(incomingMins);
        } else if (gameState.phase === "night") {
          // 凌晨 03:00 階段允許於 03:00–03:59 間微幅遞增
          if (incomingMins >= currentMins && incomingMins < 240) {
            gameState.currentTime = formatMinutesToTime(incomingMins);
          }
        } else {
          // 白天階段嚴格保持時間單調遞增，不出現早於已送達訊息的時間
          if (incomingMins > currentMins) {
            gameState.currentTime = formatMinutesToTime(incomingMins);
          }
        }
      }
    }

    if (gameState.day >= 7 && !gameState.isEnded) {
      gameState.phase = "0300";
      gameState.currentTime = "03:00";
    }

    const statusTimeEl = $("status-time");
    if (statusTimeEl) statusTimeEl.textContent = gameState.currentTime;

    const countdownEl = $("home-next-0300");
    if (countdownEl) countdownEl.textContent = getCountdownTo0300Text();

    return gameState.currentTime;
  }

  /* ========================================================================
     3. Web Audio API 程式化恐怖音效引擎（零外部音檔・file:// 與 iPad 100% 穩定發聲）
     ======================================================================== */
  const SoundEngine = {
    ctx: null,
    masterGain: null,
    enabled: true,
    unlocked: false,

    // 環境底噪節點（55Hz 電流低頻 + 夜靜白噪音 / 細雨聲）
    ambientMode: "off",
    ambientGain: null,
    humOsc1: null,
    humOsc2: null,
    humFilter: null,
    humGain: null,
    noiseSource: null,
    noiseFilter: null,
    noiseGain: null,

    // 心跳循環計時器
    heartbeatTimer: null,
    heartbeatIntensity: 0,

    _ensureContext() {
      if (!this.ctx) {
        const AudioCtx = window.AudioContext || window.webkitAudioContext;
        if (!AudioCtx) return false;
        this.ctx = new AudioCtx();
        this.masterGain = this.ctx.createGain();
        this.masterGain.gain.setValueAtTime(this.enabled ? 0.85 : 0.0001, this.ctx.currentTime);
        this.masterGain.connect(this.ctx.destination);
      }
      return true;
    },

    _resumeIfNeeded() {
      if (!this.ctx) return Promise.resolve(false);
      if (this.ctx.state === "running") return Promise.resolve(true);
      try {
        return this.ctx.resume()
          .then(() => Boolean(this.ctx && this.ctx.state === "running"))
          .catch(() => false);
      } catch (_) {
        return Promise.resolve(false);
      }
    },

    unlock() {
      if (!this._ensureContext()) return;
      const resumePromise = this._resumeIfNeeded();
      if (!this.unlocked) {
        // 播放 1 sample 靜音緩衝，確保 iOS / iPadOS Safari 與 Chrome 立刻解除靜音鎖
        try {
          const silentBuf = this.ctx.createBuffer(1, 1, 22050);
          const src = this.ctx.createBufferSource();
          src.buffer = silentBuf;
          src.connect(this.masterGain);
          src.start(0);
          this.unlocked = true;
        } catch (_) {}
      }
      if (this.ambientMode !== "off" && this.enabled) {
        if (!this._ambientFileActive) {
          this._tryStartAmbientFile(this.ambientMode);
        }
        if (this.ctx.state === "running") {
          this._applyAmbientState(this.ambientMode, gameState ? gameState.anomalyLevel : 25);
        } else {
          resumePromise.then((ok) => {
            if (ok && this.ambientMode !== "off" && this.enabled) {
              this._applyAmbientState(this.ambientMode, gameState ? gameState.anomalyLevel : 25);
            }
          });
        }
      }
    },

    bindGlobalUnlock() {
      // 輕量常駐恢復監聽：避免 iOS Safari 切換分頁或鎖屏後進入 "interrupted" 無法恢復
      const handler = () => {
        if (!this.ctx || this.ctx.state !== "running" || !this.unlocked || (this.enabled && this.ambientMode !== "off" && !this._ambientFileActive)) {
          this.unlock();
        }
      };
      ["pointerdown", "click", "touchstart", "keydown"].forEach((ev) => {
        document.addEventListener(ev, handler, { capture: true, passive: true });
      });
      document.addEventListener("visibilitychange", () => {
        if (!document.hidden && this.enabled && this.ctx && this.ctx.state !== "running") {
          this._resumeIfNeeded().then((ok) => {
            if (ok && this.ambientMode !== "off" && this.enabled) {
              this._applyAmbientState(this.ambientMode, gameState ? gameState.anomalyLevel : 25);
            }
          });
        }
      });
    },

    setEnabled(flag, playConfirm = false) {
      this.enabled = Boolean(flag);
      this.unlock();
      if (this.ctx && this.masterGain) {
        const now = this.ctx.currentTime;
        this.masterGain.gain.cancelScheduledValues(now);
        this.masterGain.gain.linearRampToValueAtTime(this.enabled ? 0.85 : 0.0001, now + 0.12);
      }
      if (!this.enabled) {
        this.stopHeartbeat();
        this.stopRingtone();
        this.stopCallStatic();
        this.stopCorruptAudio();
        this.stopVoicePlayback();
        this._stopAllSfxAudio();
        this._stopAmbientFile();
        this._stopHospitalPulse();
      } else {
        if (playConfirm) this.playConfirmPing();
        if (gameState && (gameState.phase === "night" || document.body.classList.contains("theme-corrupted"))) {
          this.setAmbient("night0300", gameState.anomalyLevel);
        }
      }
    },

    _ringTimer: null,
    _callStaticNode: null,
    _callStaticGain: null,

    playRingtone() {
      this.stopRingtone();
      if (!this.enabled || !this._ensureContext()) return;
      this._resumeIfNeeded();
      const burst = () => {
        if (!this.enabled || !this.ctx) return;
        this._resumeIfNeeded();
        const now = this.ctx.currentTime;
        [0, 0.24].forEach((offset) => {
          const osc1 = this.ctx.createOscillator();
          const osc2 = this.ctx.createOscillator();
          const g = this.ctx.createGain();
          osc1.type = "sine";
          osc2.type = "triangle";
          osc1.frequency.setValueAtTime(440, now + offset);
          osc2.frequency.setValueAtTime(480, now + offset);
          g.gain.setValueAtTime(0.0001, now + offset);
          g.gain.linearRampToValueAtTime(0.14, now + offset + 0.03);
          g.gain.exponentialRampToValueAtTime(0.0001, now + offset + 0.2);
          osc1.connect(g);
          osc2.connect(g);
          g.connect(this.masterGain);
          osc1.start(now + offset);
          osc2.start(now + offset);
          osc1.stop(now + offset + 0.22);
          osc2.stop(now + offset + 0.22);
        });
        if (navigator.vibrate) {
          try { navigator.vibrate([120, 80, 120]); } catch (_) {}
        }
      };
      burst();
      this._ringTimer = setInterval(burst, 1900);
    },

    stopRingtone() {
      if (this._ringTimer) {
        clearInterval(this._ringTimer);
        this._ringTimer = null;
      }
    },

    playCallStatic() {
      this.stopCallStatic();
      if (!this.enabled || !this._ensureContext()) return;
      this._resumeIfNeeded();
      try {
        const bufferSize = this.ctx.sampleRate * 2;
        const buffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
        const data = buffer.getChannelData(0);
        for (let i = 0; i < bufferSize; i++) {
          data[i] = (Math.random() * 2 - 1) * 0.16;
        }
        const noise = this.ctx.createBufferSource();
        noise.buffer = buffer;
        noise.loop = true;
        const filter = this.ctx.createBiquadFilter();
        filter.type = "bandpass";
        filter.frequency.value = 950;
        const g = this.ctx.createGain();
        g.gain.value = 0.06;
        noise.connect(filter);
        filter.connect(g);
        g.connect(this.masterGain);
        noise.start();
        this._callStaticNode = noise;
        this._callStaticGain = g;
      } catch (_) {}
    },

    stopCallStatic() {
      if (this._callStaticNode) {
        try { this._callStaticNode.stop(); } catch (_) {}
        this._callStaticNode = null;
      }
      this._callStaticGain = null;
    },

    /* 開啟音效時的輕微確認音 */
    playConfirmPing() {
      if (!this.enabled || !this._ensureContext()) return;
      this._resumeIfNeeded();
      const now = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const g = this.ctx.createGain();
      osc.type = "sine";
      osc.frequency.setValueAtTime(660, now);
      osc.frequency.exponentialRampToValueAtTime(880, now + 0.08);
      g.gain.setValueAtTime(0.0001, now);
      g.gain.linearRampToValueAtTime(0.09, now + 0.015);
      g.gain.exponentialRampToValueAtTime(0.0001, now + 0.2);
      osc.connect(g);
      g.connect(this.masterGain);
      osc.start(now);
      osc.stop(now + 0.22);
    },

    /* 1. 極輕微觸控／打字按鍵聲 */
    playTap() {
      if (!this.enabled || !this._ensureContext()) return;
      this._resumeIfNeeded();
      const now = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = "triangle";
      osc.frequency.setValueAtTime(480 + Math.random() * 110, now);
      osc.frequency.exponentialRampToValueAtTime(220, now + 0.025);
      gain.gain.setValueAtTime(0.025, now);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.032);
      osc.connect(gain);
      gain.connect(this.masterGain);
      osc.start(now);
      osc.stop(now + 0.035);
    },

    playTypingTick() {
      this.playTap();
    },

    /* 2. 真實手機日常訊息提示音（柔和雙音清脆叮咚） */
    playMsgNormal() {
      if (!this.enabled || !this._ensureContext()) return;
      this._resumeIfNeeded();
      const now = this.ctx.currentTime;
      [
        { freq: 659.25, t: 0, dur: 0.22, vol: 0.085 },
        { freq: 880.0, t: 0.09, dur: 0.3, vol: 0.09 }
      ].forEach((n) => {
        const osc = this.ctx.createOscillator();
        const g = this.ctx.createGain();
        osc.type = "sine";
        osc.frequency.setValueAtTime(n.freq, now + n.t);
        g.gain.setValueAtTime(0.0001, now + n.t);
        g.gain.linearRampToValueAtTime(n.vol, now + n.t + 0.012);
        g.gain.exponentialRampToValueAtTime(0.0001, now + n.t + n.dur);
        osc.connect(g);
        g.connect(this.masterGain);
        osc.start(now + n.t);
        osc.stop(now + n.t + n.dur + 0.02);
      });
    },

    /* 3. 03:00 未知聯絡人專屬提示音（陰森金屬共振 + 0.2s 電流雜訊 + 手機微震微閃） */
    playMsgUnknown() {
      // 同步觸發手機外框微震與螢幕微閃＋硬體震動
      const device = $("phone-device");
      if (device) {
        device.classList.remove("phone-vibrate");
        void device.offsetWidth;
        device.classList.add("phone-vibrate");
        setTimeout(() => device.classList.remove("phone-vibrate"), 300);
      }
      const flash = $("fx-screen-flash");
      if (flash && !flash.classList.contains("active")) {
        flash.classList.remove("flash-subtle");
        void flash.offsetWidth;
        flash.classList.add("flash-subtle");
        setTimeout(() => flash.classList.remove("flash-subtle"), 380);
      }
      if (navigator.vibrate) {
        try { navigator.vibrate([40, 30, 80]); } catch (_) {}
      }

      if (!this.enabled || !this._ensureContext()) return;
      this._resumeIfNeeded();
      const now = this.ctx.currentTime;

      // 低沉陰森金屬共振（三全音與微失諧泛音）
      [
        { freq: 220.0, type: "triangle", vol: 0.09, dur: 1.15 },
        { freq: 311.13, type: "sine", vol: 0.075, dur: 1.35 },
        { freq: 629.5, type: "sine", vol: 0.04, dur: 1.0 }
      ].forEach((p, idx) => {
        const osc = this.ctx.createOscillator();
        const g = this.ctx.createGain();
        osc.type = p.type;
        osc.frequency.setValueAtTime(p.freq, now + idx * 0.03);
        osc.frequency.exponentialRampToValueAtTime(p.freq * 0.985, now + p.dur);
        g.gain.setValueAtTime(0.0001, now + idx * 0.03);
        g.gain.linearRampToValueAtTime(p.vol, now + idx * 0.03 + 0.015);
        g.gain.exponentialRampToValueAtTime(0.0001, now + p.dur);
        osc.connect(g);
        g.connect(this.masterGain);
        osc.start(now + idx * 0.03);
        osc.stop(now + p.dur + 0.05);
      });

      // 0.2 秒微弱電流雜訊
      this._burstNoise(0.2, 2200, 0.045);
    },

    play0300Chime() {
      this.playMsgUnknown();
    },

    _burstNoise(duration, centerFreq, volume) {
      if (!this.ctx || !this.masterGain) return;
      const now = this.ctx.currentTime;
      const len = Math.max(1, Math.floor(this.ctx.sampleRate * duration));
      const buf = this.ctx.createBuffer(1, len, this.ctx.sampleRate);
      const data = buf.getChannelData(0);
      for (let i = 0; i < len; i++) {
        data[i] = (Math.random() * 2 - 1) * (i % 5 === 0 ? 1.0 : 0.45);
      }
      const src = this.ctx.createBufferSource();
      src.buffer = buf;
      const filt = this.ctx.createBiquadFilter();
      filt.type = "bandpass";
      filt.frequency.setValueAtTime(centerFreq, now);
      filt.frequency.exponentialRampToValueAtTime(Math.max(180, centerFreq * 0.25), now + duration);
      filt.Q.value = 1.4;
      const g = this.ctx.createGain();
      g.gain.setValueAtTime(volume, now);
      g.gain.exponentialRampToValueAtTime(0.0001, now + duration);
      src.connect(filt);
      filt.connect(g);
      g.connect(this.masterGain);
      src.start(now);
      src.stop(now + duration + 0.02);
    },

    /* 4. 實裝真實音效資產表（MP3 優先，載入失敗時靜默降級回 Web Audio 合成） */
    SFX_AUDIO_FILES: {
      doorKnock: "audio/sfx_door_knock.mp3",
      inspectDread: "audio/sfx_inspect_dread.mp3",
      staticGlitch: "audio/sfx_static_glitch.mp3",
      heartbeatReal: "audio/sfx_heartbeat_real.mp3"
    },
    _activeSfxAudios: new Set(),
    _heartbeatAudio: null,
    _heartbeatSession: 0,

    _stopAllSfxAudio() {
      this._activeSfxAudios.forEach((entry) => {
        if (entry.timer) clearTimeout(entry.timer);
        try {
          entry.audio.pause();
          entry.audio.src = "";
        } catch (_) {}
      });
      this._activeSfxAudios.clear();
    },

    _stopHeartbeatAudio() {
      this._activeSfxAudios.forEach((entry) => {
        if (entry.key !== "heartbeatReal") return;
        if (entry.timer) clearTimeout(entry.timer);
        try {
          entry.audio.pause();
          entry.audio.src = "";
        } catch (_) {}
        this._activeSfxAudios.delete(entry);
      });
      if (this._heartbeatAudio) {
        try {
          this._heartbeatAudio.pause();
          this._heartbeatAudio.src = "";
        } catch (_) {}
        this._heartbeatAudio = null;
      }
    },

    _playSfxFile(key, { volume = 0.62, loop = false, playbackRate = 1.0, maxDurationMs = 0, onFallback } = {}) {
      if (!this.enabled) return false;
      const src = this.SFX_AUDIO_FILES[key];
      if (!src || this._missingAudioUrls.has(src) || typeof Audio !== "function") {
        if (typeof onFallback === "function") onFallback();
        return false;
      }
      let fellBack = false;
      let audio = null;
      const entry = { key, audio: null, timer: null };
      const cleanup = () => {
        if (entry.timer) {
          clearTimeout(entry.timer);
          entry.timer = null;
        }
        this._activeSfxAudios.delete(entry);
        if (audio) {
          if (this._heartbeatAudio === audio) {
            this._heartbeatAudio = null;
          }
          try {
            audio.pause();
            audio.src = "";
          } catch (_) {}
        }
      };
      const fallbackOnce = (isMissing = true) => {
        if (fellBack) return;
        fellBack = true;
        if (isMissing) this._missingAudioUrls.add(src);
        cleanup();
        if (typeof onFallback === "function") onFallback();
      };
      try {
        audio = new Audio();
        entry.audio = audio;
        audio.preload = "auto";
        audio.loop = Boolean(loop);
        audio.volume = clamp(volume, 0.05, 1.0);
        try { audio.playbackRate = clamp(playbackRate, 0.75, 1.35); } catch (_) {}

        if (loop && key === "heartbeatReal") {
          this._heartbeatAudio = audio;
        } else {
          this._activeSfxAudios.add(entry);
        }

        audio.addEventListener("error", () => fallbackOnce(true), { once: true });
        audio.addEventListener("ended", () => {
          if (!loop) cleanup();
        }, { once: true });

        if (maxDurationMs > 0 && !loop) {
          entry.timer = setTimeout(cleanup, maxDurationMs);
        }

        audio.src = src;
        const p = audio.play();
        if (p && typeof p.catch === "function") {
          p.catch((err) => {
            const isPolicyBlock = err && (err.name === "NotAllowedError" || err.name === "AbortError");
            fallbackOnce(!isPolicyBlock);
          });
        }
        return true;
      } catch (_) {
        fallbackOnce(true);
        return false;
      }
    },

    /* 4. 數位雜訊爆音 + 低頻悶響（優先播放 sfx_static_glitch.mp3，失敗降級 Web Audio） */
    _playGlitchSynth(duration = 0.24) {
      if (!this.enabled || !this._ensureContext()) return;
      this._resumeIfNeeded();
      const now = this.ctx.currentTime;

      // 短促數位雜訊
      this._burstNoise(duration, 1800, 0.11);

      // 低頻悶響
      const thud = this.ctx.createOscillator();
      const g = this.ctx.createGain();
      thud.type = "sine";
      thud.frequency.setValueAtTime(98, now);
      thud.frequency.exponentialRampToValueAtTime(36, now + 0.18);
      g.gain.setValueAtTime(0.16, now);
      g.gain.exponentialRampToValueAtTime(0.0001, now + 0.2);
      thud.connect(g);
      g.connect(this.masterGain);
      thud.start(now);
      thud.stop(now + 0.22);
    },

    playGlitch(duration = 0.24) {
      if (!this.enabled) return;
      const vol = clamp(0.42 + duration * 0.22, 0.38, 0.62);
      const maxMs = Math.max(380, Math.min(1060, Math.round(duration * 1000 + 300)));
      this._playSfxFile("staticGlitch", {
        volume: vol,
        maxDurationMs: maxMs,
        onFallback: () => this._playGlitchSynth(duration)
      });
    },

    playGlitchNoise(duration = 0.22) {
      this.playGlitch(duration);
    },

    /* 4.3 深夜三下緩慢敲門與門鎖轉動（優先播放 sfx_door_knock.mp3） */
    _playDoorKnockSynth() {
      if (!this.enabled || !this._ensureContext()) return;
      this._resumeIfNeeded();
      const triggerKnock = (vol = 0.15) => {
        if (!this.enabled || !this.ctx) return;
        const t0 = this.ctx.currentTime;
        const thud = this.ctx.createOscillator();
        const tg = this.ctx.createGain();
        thud.type = "sine";
        thud.frequency.setValueAtTime(112, t0);
        thud.frequency.exponentialRampToValueAtTime(52, t0 + 0.12);
        tg.gain.setValueAtTime(vol, t0);
        tg.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.14);
        thud.connect(tg);
        tg.connect(this.masterGain);
        thud.start(t0);
        thud.stop(t0 + 0.15);
        this._burstNoise(0.055, 420, vol * 0.45);
      };
      this._burstNoise(0.075, 1200, 0.08);
      setTimeout(() => triggerKnock(0.14), 1150);
      setTimeout(() => triggerKnock(0.16), 1850);
      setTimeout(() => triggerKnock(0.18), 2550);
    },

    playDoorKnock(volume = 0.68) {
      if (!this.enabled) return;
      this._playSfxFile("doorKnock", {
        volume: clamp(volume, 0.2, 0.9),
        onFallback: () => this._playDoorKnockSynth()
      });
    },

    /* 4.5 放大檢視異常細節專屬心理壓迫音效（優先播放 sfx_inspect_dread.mp3，失敗降級 Web Audio） */
    _playInspectDreadSynth(duration = 1.4) {
      if (!this.enabled || !this._ensureContext()) return;
      this._resumeIfNeeded();
      const now = this.ctx.currentTime;
      const dur = Math.max(0.8, duration);

      // (1) 底層低頻壓迫（Sub-bass Drone：48Hz → 36Hz 緩慢下沉 + 微弱 tremolo 震動）
      const subGain = this.ctx.createGain();
      subGain.gain.setValueAtTime(0.0001, now);
      subGain.gain.linearRampToValueAtTime(0.22, now + 0.16);
      subGain.gain.setValueAtTime(0.20, now + dur * 0.55);
      subGain.gain.exponentialRampToValueAtTime(0.0001, now + dur);

      const tremoloGain = this.ctx.createGain();
      tremoloGain.gain.setValueAtTime(0.86, now);
      const lfo = this.ctx.createOscillator();
      const lfoDepth = this.ctx.createGain();
      lfo.type = "sine";
      lfo.frequency.setValueAtTime(5.5, now);
      lfoDepth.gain.setValueAtTime(0.16, now);
      lfo.connect(lfoDepth);
      lfoDepth.connect(tremoloGain.gain);

      const subOsc = this.ctx.createOscillator();
      subOsc.type = "sine";
      subOsc.frequency.setValueAtTime(48, now);
      subOsc.frequency.exponentialRampToValueAtTime(36, now + dur);

      const triOsc = this.ctx.createOscillator();
      const triGain = this.ctx.createGain();
      triOsc.type = "triangle";
      triOsc.frequency.setValueAtTime(48, now);
      triOsc.frequency.exponentialRampToValueAtTime(36, now + dur);
      triGain.gain.setValueAtTime(0.22, now);

      subOsc.connect(tremoloGain);
      triOsc.connect(triGain);
      triGain.connect(tremoloGain);
      tremoloGain.connect(subGain);
      subGain.connect(this.masterGain);

      lfo.start(now);
      subOsc.start(now);
      triOsc.start(now);
      lfo.stop(now + dur + 0.05);
      subOsc.stop(now + dur + 0.05);
      triOsc.stop(now + dur + 0.05);

      // (2) 模擬錄影帶暗噪（Low-pass 700Hz + Band-pass 1100Hz 柔和淡入淡出）
      const sampleCount = Math.floor(this.ctx.sampleRate * dur);
      const noiseBuf = this.ctx.createBuffer(1, sampleCount, this.ctx.sampleRate);
      const data = noiseBuf.getChannelData(0);
      for (let i = 0; i < sampleCount; i++) {
        data[i] = Math.random() * 2 - 1;
      }
      const noiseSrc = this.ctx.createBufferSource();
      noiseSrc.buffer = noiseBuf;

      const lp = this.ctx.createBiquadFilter();
      lp.type = "lowpass";
      lp.frequency.setValueAtTime(700, now);
      lp.Q.value = 0.7;
      const lpGain = this.ctx.createGain();
      lpGain.gain.setValueAtTime(0.0001, now);
      lpGain.gain.linearRampToValueAtTime(0.045, now + 0.22);
      lpGain.gain.setValueAtTime(0.04, now + dur - 0.28);
      lpGain.gain.exponentialRampToValueAtTime(0.0001, now + dur);

      const bp = this.ctx.createBiquadFilter();
      bp.type = "bandpass";
      bp.frequency.setValueAtTime(1100, now);
      bp.Q.value = 0.85;
      const bpGain = this.ctx.createGain();
      bpGain.gain.setValueAtTime(0.0001, now);
      bpGain.gain.linearRampToValueAtTime(0.022, now + 0.24);
      bpGain.gain.setValueAtTime(0.018, now + dur - 0.28);
      bpGain.gain.exponentialRampToValueAtTime(0.0001, now + dur);

      noiseSrc.connect(lp);
      lp.connect(lpGain);
      lpGain.connect(this.masterGain);
      noiseSrc.connect(bp);
      bp.connect(bpGain);
      bpGain.connect(this.masterGain);
      noiseSrc.start(now);
      noiseSrc.stop(now + dur + 0.05);

      // (3) 極微弱耳鳴高頻（3900Hz 純音，低音量短暫浮現 ~0.6s 後淡出）
      const ringOsc = this.ctx.createOscillator();
      const ringGain = this.ctx.createGain();
      ringOsc.type = "sine";
      ringOsc.frequency.setValueAtTime(3900, now);
      ringGain.gain.setValueAtTime(0.0001, now);
      ringGain.gain.setValueAtTime(0.0001, now + 0.12);
      ringGain.gain.linearRampToValueAtTime(0.018, now + 0.28);
      ringGain.gain.setValueAtTime(0.016, now + 0.62);
      ringGain.gain.exponentialRampToValueAtTime(0.0001, now + 1.05);
      ringOsc.connect(ringGain);
      ringGain.connect(this.masterGain);
      ringOsc.start(now);
      ringOsc.stop(now + 1.12);
    },

    playInspectDread(duration = 1.4) {
      if (!this.enabled) return;
      this._playSfxFile("inspectDread", {
        volume: 0.66,
        onFallback: () => this._playInspectDreadSynth(duration)
      });
    },

    /* 5. 低沉逼真心跳聲（優先播放 sfx_heartbeat_real.mp3，失敗降級 Web Audio） */
    _playHeartbeatSynth(clamped, loop = false) {
      if (!this.enabled || !this._ensureContext()) return;
      this._resumeIfNeeded();

      const triggerOnce = () => {
        if (!this.enabled || !this.ctx) return;
        const now = this.ctx.currentTime;
        const volBase = 0.12 + clamped * 0.14;
        [
          { offset: 0, fStart: 64, fEnd: 32, vol: volBase },
          { offset: 0.23, fStart: 54, fEnd: 28, vol: volBase * 0.72 }
        ].forEach((b) => {
          const osc = this.ctx.createOscillator();
          const g = this.ctx.createGain();
          osc.type = "sine";
          osc.frequency.setValueAtTime(b.fStart, now + b.offset);
          osc.frequency.exponentialRampToValueAtTime(b.fEnd, now + b.offset + 0.17);
          g.gain.setValueAtTime(0.0001, now + b.offset);
          g.gain.linearRampToValueAtTime(b.vol, now + b.offset + 0.022);
          g.gain.exponentialRampToValueAtTime(0.0001, now + b.offset + 0.22);
          osc.connect(g);
          g.connect(this.masterGain);
          osc.start(now + b.offset);
          osc.stop(now + b.offset + 0.24);
        });
      };

      if (!loop) {
        triggerOnce();
        return;
      }

      if (this.heartbeatTimer) {
        clearInterval(this.heartbeatTimer);
        this.heartbeatTimer = null;
      }
      this.heartbeatIntensity = clamped;
      triggerOnce();
      // 張力越高心跳越快（約 62 BPM -> 108 BPM）
      const intervalMs = Math.round(980 - clamped * 420);
      this.heartbeatTimer = setInterval(triggerOnce, intervalMs);
    },

    playHeartbeat(intensity = 0.65, loop = false) {
      if (!this.enabled) return;
      const clamped = clamp(intensity, 0.25, 1.0);
      let session = this._heartbeatSession;
      if (loop) {
        this.stopHeartbeat();
        session = this._heartbeatSession;
        this.heartbeatIntensity = clamped;
      }
      this._playSfxFile("heartbeatReal", {
        volume: clamp(0.36 + clamped * 0.34, 0.28, 0.70),
        loop,
        playbackRate: loop ? clamp(0.86 + clamped * 0.30, 0.82, 1.18) : 1.0,
        maxDurationMs: loop ? 0 : 1650,
        onFallback: () => {
          if (!loop || this._heartbeatSession === session) {
            this._playHeartbeatSynth(clamped, loop);
          }
        }
      });
    },

    stopHeartbeat() {
      this._heartbeatSession += 1;
      if (this.heartbeatTimer) {
        clearInterval(this.heartbeatTimer);
        this.heartbeatTimer = null;
      }
      this._stopHeartbeatAudio();
      this.heartbeatIntensity = 0;
    },

    /* 6. 動態環境底噪（"off" | "night0300" | "rain"） */
    _ensureAmbientNodes() {
      if (!this.ctx || !this.masterGain) return false;
      if (this.ambientGain) return true;

      const now = this.ctx.currentTime;
      this.ambientGain = this.ctx.createGain();
      this.ambientGain.gain.setValueAtTime(0.0001, now);
      this.ambientGain.connect(this.masterGain);

      // 55Hz 電流低頻嗡鳴
      this.humOsc1 = this.ctx.createOscillator();
      this.humOsc2 = this.ctx.createOscillator();
      this.humFilter = this.ctx.createBiquadFilter();
      this.humGain = this.ctx.createGain();
      this.humOsc1.type = "sine";
      this.humOsc2.type = "triangle";
      this.humOsc1.frequency.setValueAtTime(55, now);
      this.humOsc2.frequency.setValueAtTime(58.2, now);
      this.humFilter.type = "lowpass";
      this.humFilter.frequency.setValueAtTime(140, now);
      this.humGain.gain.setValueAtTime(0.0001, now);
      this.humOsc1.connect(this.humFilter);
      this.humOsc2.connect(this.humFilter);
      this.humFilter.connect(this.humGain);
      this.humGain.connect(this.ambientGain);
      this.humOsc1.start(now);
      this.humOsc2.start(now);

      // 循環噪音緩衝（用於夜靜底噪或細雨聲）
      const bufLen = this.ctx.sampleRate * 2;
      const noiseBuf = this.ctx.createBuffer(1, bufLen, this.ctx.sampleRate);
      const out = noiseBuf.getChannelData(0);
      let lastOut = 0;
      for (let i = 0; i < bufLen; i++) {
        const white = Math.random() * 2 - 1;
        out[i] = (lastOut + 0.04 * white) / 1.04;
        lastOut = out[i];
      }
      this.noiseSource = this.ctx.createBufferSource();
      this.noiseSource.buffer = noiseBuf;
      this.noiseSource.loop = true;
      this.noiseFilter = this.ctx.createBiquadFilter();
      this.noiseFilter.type = "bandpass";
      this.noiseFilter.frequency.setValueAtTime(900, now);
      this.noiseFilter.Q.value = 0.7;
      this.noiseGain = this.ctx.createGain();
      this.noiseGain.gain.setValueAtTime(0.0001, now);
      this.noiseSource.connect(this.noiseFilter);
      this.noiseFilter.connect(this.noiseGain);
      this.noiseGain.connect(this.ambientGain);
      this.noiseSource.start(now);

      return true;
    },

    /* 6. 動態環境底噪（雙軌：優先載入 audio/ambient_*.mp3，缺失時無縫降級 Web Audio；支援 "off" | "night0300" | "rain" | "hospital"） */
    AMBIENT_AUDIO_FILES: {
      rain: "audio/ambient_rain.mp3",
      hospital: "audio/ambient_hospital.mp3",
      night0300: "audio/ambient_0300_drone.mp3"
    },
    _missingAudioUrls: new Set(),
    _ambientAudio: null,
    _ambientAudioMode: null,
    _ambientFileActive: false,
    _ambientDucked: false,
    _hospitalPulseTimer: null,

    _ambientBaseVolume(mode) {
      if (mode === "night0300") return 0.24;
      if (mode === "rain") return 0.30;
      if (mode === "hospital") return 0.32;
      return 0.26;
    },

    _setAmbientDuck(ducked) {
      this._ambientDucked = Boolean(ducked);
      if (this._ambientAudio && this._ambientAudioMode) {
        const base = this._ambientBaseVolume(this._ambientAudioMode);
        this._ambientAudio.volume = this._ambientDucked ? Number((base * 0.32).toFixed(3)) : base;
      }
    },

    _stopHospitalPulse() {
      if (this._hospitalPulseTimer) {
        clearInterval(this._hospitalPulseTimer);
        this._hospitalPulseTimer = null;
      }
    },

    _startHospitalPulse() {
      this._stopHospitalPulse();
      if (!this.enabled || !this._ensureContext()) return;
      const beep = () => {
        if (!this.enabled || !this.ctx || this.ambientMode !== "hospital" || this._ambientFileActive) return;
        const now = this.ctx.currentTime;
        const osc = this.ctx.createOscillator();
        const g = this.ctx.createGain();
        osc.type = "sine";
        osc.frequency.setValueAtTime(1040, now);
        g.gain.setValueAtTime(0.0001, now);
        g.gain.linearRampToValueAtTime(0.014, now + 0.015);
        g.gain.exponentialRampToValueAtTime(0.0001, now + 0.14);
        osc.connect(g);
        g.connect(this.masterGain);
        osc.start(now);
        osc.stop(now + 0.16);
      };
      beep();
      this._hospitalPulseTimer = setInterval(beep, 1450);
    },

    _stopAmbientFile() {
      this._ambientFileActive = false;
      this._ambientAudioMode = null;
      if (this._ambientAudio) {
        try {
          this._ambientAudio.pause();
          this._ambientAudio.src = "";
        } catch (_) {}
        this._ambientAudio = null;
      }
    },

    _tryStartAmbientFile(mode) {
      const src = this.AMBIENT_AUDIO_FILES[mode];
      if (!src || this._missingAudioUrls.has(src) || typeof Audio !== "function") return;
      if (this._ambientAudioMode === mode && this._ambientAudio) return;
      this._stopAmbientFile();
      try {
        const audio = new Audio();
        audio.loop = true;
        audio.preload = "auto";
        const baseVol = this._ambientBaseVolume(mode);
        audio.volume = this._ambientDucked ? Number((baseVol * 0.32).toFixed(3)) : baseVol;
        this._ambientAudio = audio;
        this._ambientAudioMode = mode;

        const fail = (markMissing = true) => {
          if (markMissing) this._missingAudioUrls.add(src);
          if (this._ambientAudio === audio) {
            this._stopAmbientFile();
          }
        };
        audio.addEventListener("error", () => fail(true), { once: true });
        audio.addEventListener("playing", () => {
          if (this._ambientAudio !== audio || this.ambientMode !== mode || !this.enabled) {
            try { audio.pause(); } catch (_) {}
            return;
          }
          const curBase = this._ambientBaseVolume(mode);
          audio.volume = this._ambientDucked ? Number((curBase * 0.32).toFixed(3)) : curBase;
          this._ambientFileActive = true;
          this._stopHospitalPulse();
          if (this.ctx && this.ambientGain) {
            const now = this.ctx.currentTime;
            this.ambientGain.gain.cancelScheduledValues(now);
            this.ambientGain.gain.linearRampToValueAtTime(0.0001, now + 0.5);
          }
        }, { once: true });

        audio.src = src;
        const p = audio.play();
        if (p && typeof p.catch === "function") {
          p.catch((err) => {
            const isPolicyBlock = err && (err.name === "NotAllowedError" || err.name === "AbortError");
            fail(!isPolicyBlock);
          });
        }
      } catch (_) {
        this._missingAudioUrls.add(src);
        this._stopAmbientFile();
      }
    },

    _applyAmbientState(mode, anomalyLevel = 30) {
      if (!this.enabled || !this._ensureContext() || !this._ensureAmbientNodes()) return;
      const now = this.ctx.currentTime;
      const lvl = clamp(anomalyLevel || 0, 0, 100);

      this.ambientGain.gain.cancelScheduledValues(now);
      this.humGain.gain.cancelScheduledValues(now);
      this.noiseGain.gain.cancelScheduledValues(now);

      if (mode === "off") {
        this._stopHospitalPulse();
        this.ambientGain.gain.linearRampToValueAtTime(0.0001, now + 0.9);
        this.humGain.gain.linearRampToValueAtTime(0.0001, now + 0.8);
        this.noiseGain.gain.linearRampToValueAtTime(0.0001, now + 0.8);
      } else if (mode === "rain") {
        this._stopHospitalPulse();
        if (this._ambientFileActive && this._ambientAudioMode === "rain") return;
        this.noiseFilter.type = "bandpass";
        this.noiseFilter.frequency.linearRampToValueAtTime(1350, now + 0.8);
        this.noiseFilter.Q.value = 0.45;
        this.ambientGain.gain.linearRampToValueAtTime(1.0, now + 1.0);
        this.humGain.gain.linearRampToValueAtTime(0.0001, now + 0.6);
        this.noiseGain.gain.linearRampToValueAtTime(0.055, now + 1.1);
      } else if (mode === "hospital") {
        if (this._ambientFileActive && this._ambientAudioMode === "hospital") return;
        this.noiseFilter.type = "lowpass";
        this.noiseFilter.frequency.linearRampToValueAtTime(480, now + 0.8);
        this.noiseFilter.Q.value = 0.6;
        this.ambientGain.gain.linearRampToValueAtTime(1.0, now + 1.0);
        this.humGain.gain.linearRampToValueAtTime(0.012, now + 0.9);
        this.noiseGain.gain.linearRampToValueAtTime(0.022, now + 0.9);
        this._startHospitalPulse();
      } else {
        this._stopHospitalPulse();
        if (this._ambientFileActive && this._ambientAudioMode === "night0300") return;
        // "night0300": 極輕微 55Hz 電流嗡鳴 + 細微夜靜底噪（>= 75 紅區加壓）
        const humTarget = lvl >= 75
          ? 0.022 + (lvl / 100) * 0.04
          : 0.016 + (lvl / 100) * 0.032;
        const noiseTarget = lvl >= 75 ? 0.026 : 0.012;
        this.humFilter.frequency.linearRampToValueAtTime(125 + (lvl / 100) * 120, now + 0.9);
        this.noiseFilter.type = "lowpass";
        this.noiseFilter.frequency.linearRampToValueAtTime(lvl >= 75 ? 920 : 650, now + 0.8);
        this.ambientGain.gain.linearRampToValueAtTime(1.0, now + 1.0);
        this.humGain.gain.linearRampToValueAtTime(humTarget, now + 1.1);
        this.noiseGain.gain.linearRampToValueAtTime(noiseTarget, now + 1.1);
      }
    },

    setAmbient(mode, anomalyLevel = 30) {
      this.ambientMode = mode;
      if (mode === "off" || !this.enabled) {
        this._stopAmbientFile();
        this._stopHospitalPulse();
        if (this.ctx && this.ambientGain) {
          this._applyAmbientState("off", anomalyLevel);
        }
        return;
      }
      if (this._ambientAudioMode && this._ambientAudioMode !== mode) {
        this._stopAmbientFile();
      }
      this._tryStartAmbientFile(mode);
      if (!this.ctx) {
        if (!this._ensureContext()) return;
      }
      if (this.ctx.state !== "running") {
        this._resumeIfNeeded().then((ok) => {
          if (ok && this.enabled && this.ambientMode === mode) {
            this._applyAmbientState(mode, anomalyLevel);
          }
        });
        return;
      }
      this._applyAmbientState(mode, anomalyLevel);
    },

    playDrone(anomalyLevel) {
      this.setAmbient("night0300", anomalyLevel);
    },

    stopDrone() {
      this.setAmbient("off");
    },

    /* 紅色故事鎖碎裂清脆聲（高頻玻璃噪音＋錯落晶體泛音） */
    playGlassShatter() {
      if (!this.enabled || !this._ensureContext()) return;
      this._resumeIfNeeded();
      const now = this.ctx.currentTime;
      this._burstNoise(0.22, 3400, 0.14);
      const freqs = [2420, 3160, 3890, 2940, 4420];
      freqs.forEach((f, idx) => {
        const osc = this.ctx.createOscillator();
        const g = this.ctx.createGain();
        const t0 = now + idx * 0.024;
        osc.type = idx % 2 === 0 ? "sine" : "triangle";
        osc.frequency.setValueAtTime(f, t0);
        osc.frequency.exponentialRampToValueAtTime(f * 0.72, t0 + 0.34);
        g.gain.setValueAtTime(0.0001, t0);
        g.gain.linearRampToValueAtTime(0.075 / (1 + idx * 0.15), t0 + 0.01);
        g.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.36);
        osc.connect(g);
        g.connect(this.masterGain);
        osc.start(t0);
        osc.stop(t0 + 0.38);
      });
    },

    /* 03:01 真結局：破曉溫暖大九和弦（C4-E4-G4-B4-D5 漸次明亮共鳴） */
    playDawnChord() {
      if (!this.enabled || !this._ensureContext()) return;
      this._resumeIfNeeded();
      const now = this.ctx.currentTime;
      const notes = [261.63, 329.63, 392.0, 493.88, 587.33];
      notes.forEach((freq, idx) => {
        const osc = this.ctx.createOscillator();
        const g = this.ctx.createGain();
        const t0 = now + idx * 0.11;
        osc.type = idx % 2 === 0 ? "sine" : "triangle";
        osc.frequency.setValueAtTime(freq, t0);
        g.gain.setValueAtTime(0.0001, t0);
        g.gain.linearRampToValueAtTime(0.068 / (1 + idx * 0.12), t0 + 0.28);
        g.gain.exponentialRampToValueAtTime(0.0001, t0 + 2.4);
        osc.connect(g);
        g.connect(this.masterGain);
        osc.start(t0);
        osc.stop(t0 + 2.45);
      });
    },

    /* Phase 1：備忘錄密碼鎖錯誤低頻否定雙音 */
    playPasscodeError() {
      if (!this.enabled || !this._ensureContext()) return;
      this._resumeIfNeeded();
      const now = this.ctx.currentTime;
      [
        { t: 0, fStart: 165, fEnd: 132, dur: 0.14 },
        { t: 0.13, fStart: 138, fEnd: 110, dur: 0.18 }
      ].forEach((b) => {
        const osc = this.ctx.createOscillator();
        const g = this.ctx.createGain();
        osc.type = "triangle";
        osc.frequency.setValueAtTime(b.fStart, now + b.t);
        osc.frequency.exponentialRampToValueAtTime(b.fEnd, now + b.t + b.dur);
        g.gain.setValueAtTime(0.0001, now + b.t);
        g.gain.linearRampToValueAtTime(0.11, now + b.t + 0.015);
        g.gain.exponentialRampToValueAtTime(0.0001, now + b.t + b.dur);
        osc.connect(g);
        g.connect(this.masterGain);
        osc.start(now + b.t);
        osc.stop(now + b.t + b.dur + 0.02);
      });
    },

    _corruptAudio: null,

    /* Phase 1：03:00 終端機倒帶／調速失真音檔合成器（純 Web Audio） */
    startCorruptAudio(rate = 1.0) {
      this.stopCorruptAudio();
      if (!this.enabled || !this._ensureContext()) return;
      this._resumeIfNeeded();
      try {
        const now = this.ctx.currentTime;
        const sr = this.ctx.sampleRate;
        const dur = 2.4;
        const len = Math.max(1, Math.floor(sr * dur));
        const buf = this.ctx.createBuffer(1, len, sr);
        const data = buf.getChannelData(0);
        // 模擬倒轉語音音節包絡 + 磁帶底噪（反轉聽感更具心理壓迫）
        for (let i = 0; i < len; i++) {
          const t = i / sr;
          const syll = 0.25 + 0.75 * Math.pow(Math.max(0, Math.sin(t * 7.8 + Math.sin(t * 2.1))), 2);
          const voiceWave = Math.sin(t * 2 * Math.PI * 192) * 0.45 + Math.sin(t * 2 * Math.PI * 340) * 0.28 + Math.sin(t * 2 * Math.PI * 610) * 0.14;
          const grit = (Math.random() * 2 - 1) * 0.38;
          data[i] = clamp((voiceWave * syll * 0.65 + grit * 0.55) * 0.7, -1, 1);
        }

        const tapeSrc = this.ctx.createBufferSource();
        tapeSrc.buffer = buf;
        tapeSrc.loop = true;
        tapeSrc.playbackRate.value = Math.max(0.18, Math.abs(rate));

        const tapeFilt = this.ctx.createBiquadFilter();
        tapeFilt.type = "bandpass";
        tapeFilt.frequency.setValueAtTime(1050, now);
        tapeFilt.Q.value = 1.6;

        const tapeGain = this.ctx.createGain();
        tapeGain.gain.setValueAtTime(0.0001, now);

        tapeSrc.connect(tapeFilt);
        tapeFilt.connect(tapeGain);
        tapeGain.connect(this.masterGain);
        tapeSrc.start(now);

        // 目標清晰頻段浮現的詭異共振人聲感通道（240Hz / 520Hz / 880Hz）
        const clearGain = this.ctx.createGain();
        clearGain.gain.setValueAtTime(0.0001, now);
        const clearLfo = this.ctx.createOscillator();
        const clearLfoDepth = this.ctx.createGain();
        clearLfo.type = "sine";
        clearLfo.frequency.setValueAtTime(3.6, now);
        clearLfoDepth.gain.setValueAtTime(0.025, now);
        clearLfo.connect(clearLfoDepth);

        const voiceOscs = [240, 520, 880].map((f, idx) => {
          const osc = this.ctx.createOscillator();
          const og = this.ctx.createGain();
          osc.type = idx === 0 ? "triangle" : "sine";
          osc.frequency.setValueAtTime(f, now);
          og.gain.setValueAtTime(idx === 0 ? 0.52 : (idx === 1 ? 0.34 : 0.2), now);
          osc.connect(og);
          og.connect(clearGain);
          osc.start(now);
          return osc;
        });
        clearLfoDepth.connect(clearGain.gain);
        clearLfo.start(now);
        clearGain.connect(this.masterGain);

        this._corruptAudio = { tapeSrc, tapeFilt, tapeGain, clearGain, clearLfo, voiceOscs };
        this.updateCorruptAudio(rate, getTerminalAudioProximity(rate));
      } catch (_) {}
    },

    updateCorruptAudio(rate = 1.0, proximity = 0) {
      if (!this._corruptAudio || !this.ctx || !this.enabled) return;
      const a = this._corruptAudio;
      const now = this.ctx.currentTime;
      const absRate = Math.abs(rate || 0);
      const p = clamp(proximity || 0, 0, 1);

      if (absRate < 0.04) {
        a.tapeGain.gain.cancelScheduledValues(now);
        a.tapeGain.gain.linearRampToValueAtTime(0.0001, now + 0.08);
        a.clearGain.gain.cancelScheduledValues(now);
        a.clearGain.gain.linearRampToValueAtTime(0.0001, now + 0.08);
        return;
      }

      a.tapeSrc.playbackRate.setTargetAtTime(clamp(absRate, 0.22, 1.85), now, 0.04);
      const tapeFreq = rate < 0 ? (680 + p * 340) : (1200 + absRate * 650);
      a.tapeFilt.frequency.setTargetAtTime(tapeFreq, now, 0.06);

      const noiseVol = 0.085 * (1 - p * 0.78);
      const clearVol = p > 0.25 ? (0.048 * Math.pow(p, 1.4)) : 0.0001;
      a.tapeGain.gain.cancelScheduledValues(now);
      a.tapeGain.gain.linearRampToValueAtTime(Math.max(0.0001, noiseVol), now + 0.08);
      a.clearGain.gain.cancelScheduledValues(now);
      a.clearGain.gain.linearRampToValueAtTime(Math.max(0.0001, clearVol), now + 0.09);
    },

    stopCorruptAudio() {
      if (!this._corruptAudio) return;
      const a = this._corruptAudio;
      this._corruptAudio = null;
      try { a.tapeSrc.stop(); } catch (_) {}
      try { a.clearLfo.stop(); } catch (_) {}
      (a.voiceOscs || []).forEach((o) => {
        try { o.stop(); } catch (_) {}
      });
      try { a.tapeGain.disconnect(); } catch (_) {}
      try { a.clearGain.disconnect(); } catch (_) {}
    },

    /* Phase 2：雙軌零成本語音播放引擎（優先載入 audio/*.mp3，失敗自動靜默降級回 Web Audio 電話濾波合成） */
    _activeVoiceSession: 0,
    _activeVoiceAudio: null,
    _activeVoiceTimer: null,
    _activeVoiceTimers: [],
    _activeVoiceNodes: [],

    stopVoicePlayback() {
      this._activeVoiceSession += 1;
      if (this._activeVoiceTimer) {
        clearInterval(this._activeVoiceTimer);
        this._activeVoiceTimer = null;
      }
      if (Array.isArray(this._activeVoiceTimers)) {
        this._activeVoiceTimers.forEach((t) => clearTimeout(t));
      }
      this._activeVoiceTimers = [];
      if (Array.isArray(this._activeVoiceNodes)) {
        this._activeVoiceNodes.forEach((n) => {
          try { if (typeof n.stop === "function") n.stop(); } catch (_) {}
          try { if (typeof n.disconnect === "function") n.disconnect(); } catch (_) {}
        });
      }
      this._activeVoiceNodes = [];
      if (this._activeVoiceAudio) {
        try {
          this._activeVoiceAudio.pause();
          this._activeVoiceAudio.src = "";
        } catch (_) {}
        this._activeVoiceAudio = null;
      }
      this._setAmbientDuck(false);
    },

    _startVoiceProgressTimer(session, durationSec, onProgress, onEnd) {
      const durMs = Math.max(1200, (durationSec || 5) * 1000);
      const startedAt = Date.now();
      if (this._activeVoiceTimer) clearInterval(this._activeVoiceTimer);
      this._activeVoiceTimer = setInterval(() => {
        if (this._activeVoiceSession !== session) {
          clearInterval(this._activeVoiceTimer);
          this._activeVoiceTimer = null;
          return;
        }
        const ratio = clamp((Date.now() - startedAt) / durMs, 0, 1);
        if (typeof onProgress === "function") onProgress(ratio);
        if (ratio >= 1) {
          clearInterval(this._activeVoiceTimer);
          this._activeVoiceTimer = null;
          this.stopVoicePlayback();
          if (typeof onEnd === "function") onEnd();
        }
      }, 90);
    },

    _playSynthVoiceFallback(profile, durationSec, session, onProgress, onEnd, onMode) {
      if (this._activeVoiceSession !== session) return;
      if (typeof onMode === "function") onMode("synth");
      const dur = Math.max(2, durationSec || 5);
      this._startVoiceProgressTimer(session, dur, onProgress, onEnd);

      if (!this.enabled || !this._ensureContext()) return;
      this._resumeIfNeeded();
      const now = this.ctx.currentTime;

      const track = (node) => {
        this._activeVoiceNodes.push(node);
        return node;
      };

      // 共用電話窄頻濾波底噪（360Hz–2200Hz）
      const sr = this.ctx.sampleRate;
      const noiseLen = Math.max(1, Math.floor(sr * dur));
      const noiseBuf = this.ctx.createBuffer(1, noiseLen, sr);
      const data = noiseBuf.getChannelData(0);
      for (let i = 0; i < noiseLen; i++) {
        data[i] = (Math.random() * 2 - 1);
      }
      const noiseSrc = track(this.ctx.createBufferSource());
      noiseSrc.buffer = noiseBuf;

      const hp = track(this.ctx.createBiquadFilter());
      hp.type = "highpass";
      hp.frequency.setValueAtTime(360, now);
      const lp = track(this.ctx.createBiquadFilter());
      lp.type = "lowpass";
      lp.frequency.setValueAtTime(profile === "door_knock" ? 1650 : 2200, now);

      const nGain = track(this.ctx.createGain());
      const baseVol = profile === "door_knock" ? 0.022 : 0.032;
      nGain.gain.setValueAtTime(0.0001, now);
      nGain.gain.linearRampToValueAtTime(baseVol, now + 0.14);
      nGain.gain.setValueAtTime(baseVol, now + dur - 0.18);
      nGain.gain.exponentialRampToValueAtTime(0.0001, now + dur);

      noiseSrc.connect(hp);
      hp.connect(lp);
      lp.connect(nGain);
      nGain.connect(this.masterGain);
      noiseSrc.start(now);
      noiseSrc.stop(now + dur + 0.04);

      if (profile === "nian_whisper") {
        // 壓低聲音的微顫呼吸與急促語氣包絡
        const vOsc = track(this.ctx.createOscillator());
        const vFilt = track(this.ctx.createBiquadFilter());
        const vGain = track(this.ctx.createGain());
        vOsc.type = "triangle";
        vOsc.frequency.setValueAtTime(248, now);
        vFilt.type = "bandpass";
        vFilt.frequency.setValueAtTime(920, now);
        vFilt.Q.value = 1.6;
        vGain.gain.setValueAtTime(0.0001, now);
        for (let t = 0.25; t < dur - 0.3; t += 0.55) {
          vGain.gain.linearRampToValueAtTime(0.022, now + t + 0.12);
          vGain.gain.linearRampToValueAtTime(0.004, now + t + 0.4);
          vOsc.frequency.linearRampToValueAtTime(232 + Math.random() * 28, now + t + 0.25);
        }
        vGain.gain.exponentialRampToValueAtTime(0.0001, now + dur);
        vOsc.connect(vFilt);
        vFilt.connect(vGain);
        vGain.connect(this.masterGain);
        vOsc.start(now);
        vOsc.stop(now + dur + 0.04);
      } else if (profile === "door_knock") {
        // 前段靜默 55Hz 低鳴 → 尾段門鎖轉動（74%）＋兩下極輕叩門聲（83% / 89%）
        const hum = track(this.ctx.createOscillator());
        const hg = track(this.ctx.createGain());
        hum.type = "sine";
        hum.frequency.setValueAtTime(55, now);
        hg.gain.setValueAtTime(0.0001, now);
        hg.gain.linearRampToValueAtTime(0.055, now + 0.3);
        hg.gain.setValueAtTime(0.055, now + dur - 0.2);
        hg.gain.exponentialRampToValueAtTime(0.0001, now + dur);
        hum.connect(hg);
        hg.connect(this.masterGain);
        hum.start(now);
        hum.stop(now + dur + 0.04);

        const tLatch = Math.round(dur * 740);
        const tKnock1 = Math.round(dur * 830);
        const tKnock2 = Math.round(dur * 890);

        const triggerLatch = () => {
          if (this._activeVoiceSession !== session || !this.ctx || !this.enabled) return;
          this._burstNoise(0.075, 1200, 0.09);
          const click = this.ctx.createOscillator();
          const cg = this.ctx.createGain();
          const t0 = this.ctx.currentTime;
          click.type = "triangle";
          click.frequency.setValueAtTime(1240, t0);
          click.frequency.exponentialRampToValueAtTime(420, t0 + 0.05);
          cg.gain.setValueAtTime(0.08, t0);
          cg.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.065);
          click.connect(cg);
          cg.connect(this.masterGain);
          click.start(t0);
          click.stop(t0 + 0.08);
        };
        const triggerKnock = (vol = 0.14) => {
          if (this._activeVoiceSession !== session || !this.ctx || !this.enabled) return;
          const t0 = this.ctx.currentTime;
          const thud = this.ctx.createOscillator();
          const tg = this.ctx.createGain();
          thud.type = "sine";
          thud.frequency.setValueAtTime(112, t0);
          thud.frequency.exponentialRampToValueAtTime(54, t0 + 0.11);
          tg.gain.setValueAtTime(vol, t0);
          tg.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.13);
          thud.connect(tg);
          tg.connect(this.masterGain);
          thud.start(t0);
          thud.stop(t0 + 0.14);
          this._burstNoise(0.055, 420, vol * 0.45);
        };
        this._activeVoiceTimers.push(
          setTimeout(triggerLatch, tLatch),
          setTimeout(() => triggerKnock(0.14), tKnock1),
          setTimeout(() => triggerKnock(0.17), tKnock2)
        );
      } else if (profile === "hospital_ecg") {
        // 遠距心電監護儀規律脈衝 + 沉穩電話低頻語氣
        for (let t = 0.3; t < dur - 0.25; t += 0.95) {
          const beep = track(this.ctx.createOscillator());
          const bg = track(this.ctx.createGain());
          beep.type = "sine";
          beep.frequency.setValueAtTime(1040, now + t);
          bg.gain.setValueAtTime(0.0001, now + t);
          bg.gain.linearRampToValueAtTime(0.026, now + t + 0.014);
          bg.gain.exponentialRampToValueAtTime(0.0001, now + t + 0.12);
          beep.connect(bg);
          bg.connect(this.masterGain);
          beep.start(now + t);
          beep.stop(now + t + 0.14);
        }
        const gOsc = track(this.ctx.createOscillator());
        const gFilt = track(this.ctx.createBiquadFilter());
        const gGain = track(this.ctx.createGain());
        gOsc.type = "triangle";
        gOsc.frequency.setValueAtTime(132, now);
        gFilt.type = "bandpass";
        gFilt.frequency.setValueAtTime(680, now);
        gGain.gain.setValueAtTime(0.0001, now);
        for (let t = 0.55; t < dur - 0.4; t += 0.72) {
          gGain.gain.linearRampToValueAtTime(0.018, now + t + 0.12);
          gGain.gain.linearRampToValueAtTime(0.003, now + t + 0.52);
        }
        gGain.gain.exponentialRampToValueAtTime(0.0001, now + dur);
        gOsc.connect(gFilt);
        gFilt.connect(gGain);
        gGain.connect(this.masterGain);
        gOsc.start(now);
        gOsc.stop(now + dur + 0.04);
      } else {
        // call_0300 斷續低頻雜訊共振
        const dOsc = track(this.ctx.createOscillator());
        const dg = track(this.ctx.createGain());
        dOsc.type = "sawtooth";
        dOsc.frequency.setValueAtTime(92, now);
        dg.gain.setValueAtTime(0.0001, now);
        dg.gain.linearRampToValueAtTime(0.016, now + 0.35);
        dg.gain.exponentialRampToValueAtTime(0.0001, now + dur);
        const df = track(this.ctx.createBiquadFilter());
        df.type = "lowpass";
        df.frequency.setValueAtTime(420, now);
        dOsc.connect(df);
        df.connect(dg);
        dg.connect(this.masterGain);
        dOsc.start(now);
        dOsc.stop(now + dur + 0.04);
      }
    },

    playVoiceAsset({ src, fallbackProfile = "nian_whisper", durationSec = 5, onProgress, onEnd, onMode } = {}) {
      this.stopVoicePlayback();
      const session = this._activeVoiceSession;

      // 靜音模式下仍驅動視覺播放條進度，兼顧無聲環境玩家
      if (!this.enabled) {
        if (typeof onMode === "function") onMode("muted");
        this._startVoiceProgressTimer(session, durationSec, onProgress, onEnd);
        return;
      }

      if (!src || this._missingAudioUrls.has(src) || typeof Audio !== "function") {
        this._playSynthVoiceFallback(fallbackProfile, durationSec, session, onProgress, onEnd, onMode);
        return;
      }

      let fellBack = false;
      let startGuard = null;
      const triggerFallback = (markMissing = true) => {
        if (fellBack || this._activeVoiceSession !== session) return;
        fellBack = true;
        if (startGuard) { clearTimeout(startGuard); startGuard = null; }
        if (markMissing) this._missingAudioUrls.add(src);
        this._setAmbientDuck(false);
        if (this._activeVoiceAudio) {
          try {
            this._activeVoiceAudio.pause();
            this._activeVoiceAudio.src = "";
          } catch (_) {}
          this._activeVoiceAudio = null;
        }
        this._playSynthVoiceFallback(fallbackProfile, durationSec, session, onProgress, onEnd, onMode);
      };

      try {
        const audio = new Audio();
        audio.preload = "auto";
        audio.volume = 0.90;
        this._activeVoiceAudio = audio;

        startGuard = setTimeout(() => triggerFallback(true), 2600);
        this._activeVoiceTimers.push(startGuard);

        audio.addEventListener("error", () => triggerFallback(true), { once: true });
        audio.addEventListener("playing", () => {
          if (fellBack || this._activeVoiceSession !== session) {
            try { audio.pause(); } catch (_) {}
            return;
          }
          if (startGuard) { clearTimeout(startGuard); startGuard = null; }
          this._setAmbientDuck(true);
          if (typeof onMode === "function") onMode("mp3");
        }, { once: true });
        audio.addEventListener("timeupdate", () => {
          if (fellBack || this._activeVoiceSession !== session) return;
          const total = (audio.duration && Number.isFinite(audio.duration) && audio.duration > 0) ? audio.duration : (durationSec || 5);
          if (typeof onProgress === "function") {
            onProgress(clamp(audio.currentTime / total, 0, 1));
          }
        });
        audio.addEventListener("ended", () => {
          if (fellBack || this._activeVoiceSession !== session) return;
          if (typeof onProgress === "function") onProgress(1);
          this.stopVoicePlayback();
          if (typeof onEnd === "function") onEnd();
        }, { once: true });

        audio.src = src;
        const p = audio.play();
        if (p && typeof p.catch === "function") {
          p.catch((err) => {
            const isPolicyBlock = err && (err.name === "NotAllowedError" || err.name === "AbortError");
            triggerFallback(!isPolicyBlock);
          });
        }
      } catch (_) {
        triggerFallback(true);
      }
    }
  };

  /* ========================================================================
     4. 真實相片路徑解析器 + 恐怖濾鏡疊加（棄用幾何火柴人 Canvas）
     ======================================================================== */
  const PhotoAssets = {
    ALL_PRELOAD_NAMES: [
      "daily_coffee",
      "childhood_photo",
      "sleeping_photo",
      "idcard_orig",
      "idcard_mutated",
      "death_cert",
      "wedding_orig",
      "wedding_mutated",
      "subway_orig",
      "subway_mutated",
      "hospital_corridor",
      "archive_1209",
      "elevator_dark",
      "pier_rain",
      "stalker_street"
    ],
    _preloadedStarted: false,

    preloadAll() {
      if (this._preloadedStarted) return;
      this._preloadedStarted = true;
      const queue = this.ALL_PRELOAD_NAMES.slice();
      let activeCount = 0;
      const maxConcurrent = 2;

      const pump = () => {
        while (activeCount < maxConcurrent && queue.length > 0) {
          const name = queue.shift();
          activeCount += 1;
          let img = new Image();
          img.decoding = "async";
          const cleanup = () => {
            if (img) {
              img.onload = null;
              img.onerror = null;
              img = null;
            }
            activeCount -= 1;
            pump();
          };
          img.onload = cleanup;
          img.onerror = cleanup;
          img.src = `images/${name}.jpg`;
        }
      };

      const start = () => pump();
      if (typeof window.requestIdleCallback === "function") {
        window.requestIdleCallback(start, { timeout: 1500 });
      } else {
        setTimeout(start, 600);
      }
    },

    getBaseName(photo) {
      if (!photo) return "daily_coffee";
      const mutated = Boolean(photo.mutated);
      switch (photo.scene) {
        case "wedding_vanish":
          return mutated ? "wedding_mutated" : "wedding_orig";
        case "midnight_crash":
          return mutated ? "subway_mutated" : "subway_orig";
        case "identity_erasure":
          return mutated ? "idcard_mutated" : "idcard_orig";
        case "sleeping_profile":
          return "sleeping_photo";
        case "death_cert":
          return "death_cert";
        case "hospital_corridor":
          return "hospital_corridor";
        case "archive_1209":
          return "archive_1209";
        case "elevator_dark":
          return "elevator_dark";
        case "pier_rain":
          return "pier_rain";
        case "stalker_street":
          return "stalker_street";
        case "childhood_photo":
          return "childhood_photo";
        case "normal_coffee":
        default:
          return "daily_coffee";
      }
    },

    getCandidatePaths(photo) {
      const cleanName = this.getBaseName(photo).replace(/^images\//, "").replace(/\.(jpg|png|jpeg)$/i, "");
      return [
        `images/${cleanName}.jpg`,
        `images/${cleanName}.png`,
        `images/${cleanName}.jpeg`
      ];
    },

    getImagePath(photo) {
      return this.getCandidatePaths(photo)[0];
    },

    getFallbackNote(photo) {
      if (!photo) return "影像訊號受損";
      if (photo.scene === "wedding_vanish") return photo.mutated ? "婚禮合照（黑噪點擴散）" : "2029 婚禮合照底片";
      if (photo.scene === "midnight_crash") return photo.mutated ? "月台人影（已轉頭）" : "末班車月台底片";
      if (photo.scene === "identity_erasure") return photo.mutated ? "證件與便條（別回家）" : "COPY_02 證件底片";
      if (photo.scene === "sleeping_profile") return "02:58 床邊側影";
      if (photo.scene === "death_cert") return "2026/12/09 死亡證明掃描件";
      if (photo.scene === "hospital_corridor") return "聖安醫院深夜走廊";
      if (photo.scene === "archive_1209") return "1209 封存卷宗偷拍照";
      if (photo.scene === "elevator_dark") return "舊商廈停電故障電梯";
      if (photo.scene === "pier_rain") return "深夜暴雨舊碼頭";
      if (photo.scene === "stalker_street") return "雨夜便利店偷拍視角";
      if (photo.scene === "childhood_photo") return "舊家陽台泛黃童年合照";
      return "日常相片底片";
    },

    getDynamicNameClass(photo) {
      if (!photo) return null;
      if (photo.scene === "identity_erasure") return "photo-name-idcard";
      if (photo.scene === "death_cert") return "photo-name-deathcert";
      return null;
    },

    /**
     * 統一安全載入圖片：
     * 1. 預設直接顯示真實 <img>，預設隱藏備用黑底片
     * 2. onerror 時自動依序嘗試 .jpg -> .png -> .jpeg 並 console.warn 實際失敗路徑
     * 3. 立即檢查 img.complete && img.naturalWidth > 0 以支援快取圖片重繪
     */
    bindImage(imgEl, fallbackEl, nameOverlayEl, photo) {
      const candidates = this.getCandidatePaths(photo);
      let attemptIdx = 0;

      const showRealImage = () => {
        imgEl.classList.remove("hidden");
        imgEl.style.display = "block";
        fallbackEl.classList.remove("is-visible");
        fallbackEl.classList.add("hidden");
        fallbackEl.style.display = "none";
        if (nameOverlayEl && this.getDynamicNameClass(photo)) {
          nameOverlayEl.classList.remove("hidden");
        }
      };

      const showFallback = () => {
        imgEl.classList.add("hidden");
        imgEl.style.display = "none";
        if (nameOverlayEl) nameOverlayEl.classList.add("hidden");
        fallbackEl.classList.remove("hidden");
        fallbackEl.classList.add("is-visible");
        fallbackEl.style.display = "flex";
      };

      // 預設直接顯示真實圖片、隱藏黑底片
      showRealImage();

      imgEl.onload = showRealImage;
      imgEl.onerror = () => {
        console.warn("圖片載入失敗，嘗試路徑:", imgEl.src);
        attemptIdx += 1;
        if (attemptIdx < candidates.length) {
          imgEl.src = candidates[attemptIdx];
        } else {
          imgEl.onerror = null;
          showFallback();
        }
      };

      imgEl.src = candidates[0];

      // 若圖片已在瀏覽器快取中，立即確保顯示真圖
      if (imgEl.complete && imgEl.naturalWidth > 0) {
        showRealImage();
      }
    }
  };

  /* ========================================================================
     4之二、統一 NPC 頭像系統（優先載入 images/avatar_<npcId>.jpg，缺失時降級為暗黑膠片縮寫）
     ======================================================================== */
  const AvatarAssets = {
    _missingIds: new Set(),

    getImagePath(npcId) {
      return `images/avatar_${npcId}.jpg`;
    },

    populate(el, npcId, fallbackChar) {
      if (!el) return;
      el.classList.add("npc-avatar-film");
      if (npcId) el.classList.add(`npc-tone-${npcId}`);
      el.classList.remove("has-avatar-img");
      el.innerHTML = "";

      const charSpan = document.createElement("span");
      charSpan.className = "npc-avatar-char";
      charSpan.textContent = fallbackChar || "?";
      el.appendChild(charSpan);

      if (!npcId || this._missingIds.has(npcId) || typeof document === "undefined") return;
      const img = document.createElement("img");
      img.className = "npc-avatar-img hidden";
      img.alt = "";
      img.decoding = "async";

      const showAvatar = () => {
        img.classList.remove("hidden");
        el.classList.add("has-avatar-img");
      };
      img.onload = showAvatar;
      img.onerror = () => {
        this._missingIds.add(npcId);
        if (img.parentNode) img.parentNode.removeChild(img);
        el.classList.remove("has-avatar-img");
      };
      el.appendChild(img);
      img.src = this.getImagePath(npcId);
      if (img.complete && img.naturalWidth > 0) {
        showAvatar();
      }
    }
  };

  /* ========================================================================
     5. 多語系 i18n、沉浸體感濾鏡與動態佔位符替換器
     ======================================================================== */
  function getLang() {
    const raw = metaState && metaState.language;
    return SUPPORTED_LANGUAGES.includes(raw) ? raw : "zh-TW";
  }

  function isTransparentStatsMode() {
    return Boolean(metaState && metaState.uiDisplayMode === "transparent");
  }

  function t(key, vars = {}) {
    const i18nUi = (DATA.i18n && DATA.i18n.ui) || {};
    const lang = getLang();
    let val = (i18nUi[lang] && i18nUi[lang][key] !== undefined)
      ? i18nUi[lang][key]
      : (i18nUi["zh-TW"] && i18nUi["zh-TW"][key] !== undefined ? i18nUi["zh-TW"][key] : key);
    if (typeof val !== "string") return val;
    return val.replace(/\{\{(\w+)\}\}/g, (_, k) => (vars[k] !== undefined ? String(vars[k]) : ""));
  }

  function getLocalePack() {
    const lang = getLang();
    return (DATA.i18n && DATA.i18n.locales && DATA.i18n.locales[lang]) || null;
  }

  function getLocalizedCityMeta(cityKey) {
    const base = DATA.meta.cities[cityKey] || DATA.meta.cities["香港"];
    const loc = getLocalePack();
    const lc = loc && loc.cities && loc.cities[cityKey];
    if (!lc) {
      return {
        name: cityKey,
        districtSouth: base.districtSouth,
        stationName: base.stationName,
        newsOutlet: base.newsOutlet,
        weatherByDay: base.weatherByDay
      };
    }
    return {
      name: lc.name || cityKey,
      districtSouth: lc.districtSouth || base.districtSouth,
      stationName: lc.stationName || base.stationName,
      newsOutlet: lc.newsOutlet || base.newsOutlet,
      weatherByDay: Array.isArray(lc.weathers) ? lc.weathers : base.weatherByDay
    };
  }

  function getLocalizedWeekday(dayIdx) {
    const loc = getLocalePack();
    if (loc && Array.isArray(loc.weekdays) && loc.weekdays[dayIdx]) return loc.weekdays[dayIdx];
    return DATA.meta.weekdays[dayIdx] || "";
  }

  function getLocalizedNpcField(npcId, field) {
    const base = DATA.npcs[npcId];
    if (!base) return "";
    const loc = getLocalePack();
    const ln = loc && loc.npcs && loc.npcs[npcId];
    return (ln && ln[field]) || base[field] || "";
  }

  function getLocalizedNpcName(npcId) { return getLocalizedNpcField(npcId, "name"); }
  function getLocalizedNpcRole(npcId) { return getLocalizedNpcField(npcId, "role"); }
  function getLocalizedNpcBio(npcId) { return getLocalizedNpcField(npcId, "profileBio"); }

  function formatNarrativeStatText(str) {
    if (!str || typeof str !== "string") return "";
    if (isTransparentStatsMode()) return str;
    return str
      .replace(/[（(]\s*(?:信任度?|異常[度值]|穩定度|好感度?|trapDepth|trust|anomalyLevel|timelineStability)[^）)]*[+-]\s*\d+[^）)]*[）)]/g, "")
      .replace(/[（(]\s*[+-]\d+\s*[）)]/g, "")
      .replace(/異常值\s*\+\d+，死亡證檔案已過載損毀/g, t("feedback.immersive.firewallBacklash"))
      .replace(/\s{2,}/g, " ")
      .trim();
  }

  function trText(rawStr) {
    if (!rawStr || typeof rawStr !== "string") return "";
    const lang = getLang();
    if (lang === "zh-TW") return rawStr;
    const map = DATA.i18n && DATA.i18n.day1TextMap && DATA.i18n.day1TextMap[lang];
    if (!map) return rawStr;
    if (map[rawStr] !== undefined) return map[rawStr];

    // 處理已展開過佔位符的 Day 1 動態文字（例如切換語言時即時更新已渲染對話）
    if (gameState) {
      const cityKey = gameState.player.city;
      const baseCity = DATA.meta.cities[cityKey] || DATA.meta.cities["香港"];
      const locCity = getLocalizedCityMeta(cityKey);
      const pName = gameState.player.name || "";
      const att = String(metaState.attemptCount);
      const attM1 = String(Math.max(1, metaState.attemptCount - 1));

      // 動態處理 Day 1 timelineLog 初始化句
      const tlMatch = rawStr.match(/^凌晨 03:00，收到來自未知聯絡人的第 (\d+) 次聯繫。$/);
      if (tlMatch) {
        return lang === "en"
          ? `03:00 AM — Received contact attempt #${tlMatch[1]} from an unknown number.`
          : `凌晨 03:00，收到未知聯絡人第 ${tlMatch[1]} 次搵你。`;
      }

      // 動態處理 Day 1 farewellTemplate（內含已插值的預言）
      if (rawStr.startsWith("「我知道你現在半信半疑。給你一個證明——") && rawStr.endsWith("明天自己確認。凌晨三點再見。」")) {
        const inner = rawStr.slice("「我知道你現在半信半疑。給你一個證明——".length, -"明天自己確認。凌晨三點再見。」".length);
        const trInner = trText(inner);
        return lang === "en"
          ? `"I know you half-doubt me. Here's proof—${trInner} Check it yourself tomorrow. 03:00 AM."`
          : `「我知你而家半信半疑。俾個證明你——${trInner}聽日自己對證。凌晨三點見。」`;
      }

      // 反向還原為模板鍵值進行匹配（支援已儲存進 gameState.chats 的 Day 1 文字）
      let tpl = rawStr;
      if (pName) tpl = tpl.split(pName).join("{{playerName}}");
      if (baseCity.districtSouth) tpl = tpl.split(baseCity.districtSouth).join("{{districtSouth}}");
      if (baseCity.stationName) tpl = tpl.split(baseCity.stationName).join("{{stationName}}");
      if (baseCity.newsOutlet) tpl = tpl.split(baseCity.newsOutlet).join("{{newsOutlet}}");
      if (cityKey) tpl = tpl.split(cityKey).join("{{city}}");
      if (map[tpl] !== undefined) return map[tpl];

      // 嘗試還原 attemptCount 與 attemptCountMinus1
      const tplAtt = tpl
        .replace(new RegExp(`第 ${att} 次`, "g"), "第 {{attemptCount}} 次")
        .replace(new RegExp(`前 ${attM1} 次`, "g"), "前 {{attemptCountMinus1}} 次");
      if (map[tplAtt] !== undefined) return map[tplAtt];

      // 若已為翻譯後包含城市別名，也直接返回
      if (rawStr.includes(locCity.name) && map[rawStr] !== undefined) return map[rawStr];
    }
    return rawStr;
  }

  function localizeDisplayText(str) {
    if (!str || typeof str !== "string") return "";
    const out = fmt(str);
    return formatNarrativeStatText(out);
  }

  function fmt(str) {
    if (!str || typeof str !== "string") return "";
    const translated = trText(str);
    if (!gameState) return translated;
    const cityCfg = getLocalizedCityMeta(gameState.player.city);
    const anchorId = gameState.truth.anomalyNPC;
    const anchorName = anchorId ? getLocalizedNpcName(anchorId) : getLocalizedNpcName("zhou_yuan");
    const predObj = DATA.predictions[gameState.truth.testPrediction];
    const smearName = getSmearTargetName();

    return translated
      .replace(/\{\{playerName\}\}/g, gameState.player.name)
      .replace(/\{\{city\}\}/g, cityCfg.name)
      .replace(/\{\{stationName\}\}/g, cityCfg.stationName)
      .replace(/\{\{districtSouth\}\}/g, cityCfg.districtSouth)
      .replace(/\{\{newsOutlet\}\}/g, cityCfg.newsOutlet)
      .replace(/\{\{attemptCount\}\}/g, String(metaState.attemptCount))
      .replace(/\{\{attemptCountMinus1\}\}/g, String(Math.max(1, metaState.attemptCount - 1)))
      .replace(/\{\{attemptCountPlus1\}\}/g, String(metaState.attemptCount + 1))
      .replace(/\{\{anchorNPC\}\}/g, anchorName || "周予安")
      .replace(/\{\{smearTargetName\}\}/g, smearName)
      .replace(/\{\{predictionText\}\}/g, predObj ? fmtBasic(predObj.day1Text) : "")
      .replace(/\{\{topTrustNPC\}\}/g, getTopNpcName("trust"))
      .replace(/\{\{topAffectionOrAnchorNPC\}\}/g, getTopAffectionOrAnchorName());
  }

  function fmtBasic(str) {
    if (!str) return "";
    const translated = trText(str);
    if (!gameState) return translated;
    const cityCfg = getLocalizedCityMeta(gameState.player.city);
    return translated
      .replace(/\{\{playerName\}\}/g, gameState.player.name)
      .replace(/\{\{city\}\}/g, cityCfg.name);
  }

  function emitChoiceFeedback(eff) {
    if (!eff || typeof eff !== "object") return;
    if (isTransparentStatsMode()) {
      const parts = [];
      if (typeof eff.trust === "number" && eff.trust !== 0) {
        parts.push(`${t("feedback.transparent.trustLabel")} ${eff.trust > 0 ? "+" : ""}${eff.trust}`);
      }
      if (typeof eff.affection === "number" && eff.affection !== 0) {
        parts.push(`${t("feedback.transparent.affectionLabel")} ${eff.affection > 0 ? "+" : ""}${eff.affection}`);
      }
      if (typeof eff.suspicion === "number" && eff.suspicion !== 0) {
        parts.push(`${t("feedback.transparent.suspicionLabel")} ${eff.suspicion > 0 ? "+" : ""}${eff.suspicion}`);
      }
      if (typeof eff.anomalyLevel === "number" && eff.anomalyLevel !== 0) {
        parts.push(`${t("feedback.transparent.anomalyLabel")} ${eff.anomalyLevel > 0 ? "+" : ""}${eff.anomalyLevel}`);
      }
      if (typeof eff.timelineStability === "number" && eff.timelineStability !== 0) {
        parts.push(`${t("feedback.transparent.stabilityLabel")} ${eff.timelineStability > 0 ? "+" : ""}${eff.timelineStability}`);
      }
      if (parts.length > 0) {
        showToast(t("feedback.transparent.toastTitle"), parts.join(" ｜ "), Boolean((eff.anomalyLevel || 0) > 0 || (eff.timelineStability || 0) < 0));
      }
      return;
    }

    // 預設沉浸模式：隱藏純數值字眼，改以心理體感／氛圍提示
    let cue = "";
    let isAnom = false;
    if (typeof eff.anomalyLevel === "number" && eff.anomalyLevel >= 5) {
      cue = t("feedback.immersive.anomalyUp");
      isAnom = true;
    } else if (typeof eff.timelineStability === "number" && eff.timelineStability <= -5) {
      cue = t("feedback.immersive.stabilityDown");
      isAnom = true;
    } else if (typeof eff.trust === "number" && eff.trust <= -5) {
      cue = t("feedback.immersive.trustDown");
      isAnom = true;
    } else if (typeof eff.anomalyLevel === "number" && eff.anomalyLevel <= -5) {
      cue = t("feedback.immersive.anomalyDown");
    } else if (typeof eff.trust === "number" && eff.trust >= 5) {
      cue = t("feedback.immersive.trustUp");
    } else if (typeof eff.timelineStability === "number" && eff.timelineStability >= 5) {
      cue = t("feedback.immersive.stabilityUp");
    }
    if (cue) {
      showToast(t("feedback.immersive.toastTitle"), cue, isAnom);
    }
  }

  function syncDisplayModeUI() {
    const isTrans = isTransparentStatsMode();
    const btn = $("btn-toggle-display-mode");
    const lbl = $("label-display-mode");
    if (btn) btn.setAttribute("aria-pressed", String(!isTrans));
    if (lbl) lbl.textContent = isTrans ? t("console.displayTransparent") : t("console.displayImmersive");
  }

  function applyLanguageUI() {
    const lang = getLang();
    document.documentElement.lang = lang === "en" ? "en" : (lang === "zh-HK" ? "zh-HK" : "zh-Hant");

    document.querySelectorAll("[data-i18n]").forEach((el) => {
      const k = el.getAttribute("data-i18n");
      if (k) el.textContent = t(k);
    });
    document.querySelectorAll("[data-i18n-placeholder]").forEach((el) => {
      const k = el.getAttribute("data-i18n-placeholder");
      if (k) el.setAttribute("placeholder", t(k));
    });
    document.querySelectorAll("[data-i18n-title]").forEach((el) => {
      const k = el.getAttribute("data-i18n-title");
      if (k) el.setAttribute("title", t(k));
    });
    document.querySelectorAll("[data-i18n-aria]").forEach((el) => {
      const k = el.getAttribute("data-i18n-aria");
      if (k) el.setAttribute("aria-label", t(k));
    });

    // 更新開局表單下拉選項文字（保持 value 不變）
    const loc = getLocalePack();
    const genderSel = $("input-player-gender");
    if (genderSel && genderSel.options && genderSel.options[0]) {
      genderSel.options[0].textContent = t("init.genderMale");
    }
    const citySel = $("input-player-city");
    if (citySel && citySel.options) {
      Array.from(citySel.options).forEach((opt) => {
        opt.textContent = (loc && loc.cities && loc.cities[opt.value] && loc.cities[opt.value].name) || opt.value;
      });
    }
    const jobSel = $("input-player-job");
    if (jobSel && jobSel.options) {
      Array.from(jobSel.options).forEach((opt) => {
        opt.textContent = (loc && loc.jobs && loc.jobs[opt.value]) || opt.value;
      });
    }
    const relSel = $("input-player-rel");
    if (relSel && relSel.options) {
      Array.from(relSel.options).forEach((opt) => {
        opt.textContent = (loc && loc.relationships && loc.relationships[opt.value])
          || (DATA.meta.relationshipLabels && DATA.meta.relationshipLabels[opt.value] && DATA.meta.relationshipLabels[opt.value].label)
          || opt.value;
      });
    }
    const viewSel = $("input-view-mode");
    if (viewSel && viewSel.options && viewSel.options.length >= 2) {
      viewSel.options[0].textContent = t("init.viewCinema");
      viewSel.options[1].textContent = t("init.viewFirstPerson");
    }
    const viewModeLbl = $("label-view-mode");
    if (viewModeLbl) {
      const modeVal = gameState ? gameState.viewMode : (viewSel ? viewSel.value : "cinema");
      viewModeLbl.textContent = modeVal === "cinema" ? t("home.modeCinema") : t("home.modeFirstPerson");
    }
    const revSel = $("input-revelation-mode");
    if (revSel && revSel.options && revSel.options.length >= 2) {
      revSel.options[0].textContent = t("init.revOff");
      revSel.options[1].textContent = t("init.revOn");
    }

    // 同步語言切換器狀態
    document.querySelectorAll("#init-lang-switcher .lang-pill").forEach((pill) => {
      pill.classList.toggle("active", pill.getAttribute("data-lang") === lang);
    });
    const langLbl = $("label-language");
    if (langLbl) langLbl.textContent = t("console.languageLabel");

    syncAudioToggleUI(SoundEngine.enabled);
    syncDisplayModeUI();
    syncRevelationUI();
    syncFastPaceUI();
    renderCloudSaveModal();

    if (gameState) {
      updateThemeAndStatus();
      renderHome();
      const activeApp = document.querySelector(".app-view.active");
      const appName = activeApp ? activeApp.getAttribute("data-app-view") : null;
      if (appName === "messages") {
        if (currentChatId) {
          openChatRoomHeaderOnly(currentChatId);
          renderChatMessages(currentChatId);
          renderChatOptions(currentChatId);
        } else {
          renderMessagesList();
        }
      } else if (appName === "gallery") {
        renderGallery();
        if (currentLightboxPhotoId) openLightbox(currentLightboxPhotoId);
      } else if (appName === "feed") {
        renderFeed();
      } else if (appName === "finance") {
        renderFinance();
      } else if (appName === "notes") {
        renderNotes();
      } else if (appName === "anomaly") {
        renderAnomalyTerminal();
      }
    }
  }

  function setLanguage(nextLang) {
    if (!SUPPORTED_LANGUAGES.includes(nextLang)) return;
    metaState.language = nextLang;
    saveMeta(metaState);
    applyLanguageUI();
    showToast(t("modal.langToastTitle"), t("modal.langToastBody"), false);
  }

  function openDemoEndOverlay() {
    const ov = $("demo-end-overlay");
    if (!ov) return;
    applyLanguageUI();
    ov.classList.remove("hidden");
    document.body.classList.add("demo-modal-active");
    triggerGlitchBurst(false);
    SoundEngine.playHeartbeat(0.75, false);
  }

  function closeDemoEndOverlay() {
    const ov = $("demo-end-overlay");
    if (ov) ov.classList.add("hidden");
    document.body.classList.remove("demo-modal-active");
  }

  function getSmearTargetName() {
    if (!gameState) return "許嘉言";
    const id = gameState.truth.contactIdentity;
    if (id === "future_self") return DATA.npcs[gameState.truth.anomalyNPC].name;
    if (id === "alt_lover") return DATA.npcs.lin_zhixia.name;
    if (id === "desperate_shifter") return DATA.npcs.dr_gu.name;
    if (id === "guilty_insider") return DATA.npcs.xu_jiayan.name;
    return DATA.npcs.xu_jiayan.name;
  }

  function getTopNpcName(statKey) {
    if (!gameState) return "林知夏";
    let bestId = "lin_zhixia";
    let bestVal = -1;
    Object.keys(gameState.npcs).forEach((id) => {
      if (gameState.npcs[id][statKey] > bestVal) {
        bestVal = gameState.npcs[id][statKey];
        bestId = id;
      }
    });
    return DATA.npcs[bestId].name;
  }

  function getTopAffectionOrAnchorName() {
    if (!gameState) return "林知夏";
    const topAff = getTopNpcName("affection");
    return topAff || DATA.npcs[gameState.truth.anomalyNPC].name;
  }

  /* ========================================================================
     6. 擬真手機彈窗與頂部推播橫幅（嚴禁原生 alert / confirm）
     ======================================================================== */
  function showSysModal({ title, body, danger = false, vertical = false, buttons = [{ label: "確定" }] }) {
    const overlay = $("sys-modal-overlay");
    const card = $("sys-modal-card");
    $("sys-modal-title").textContent = title || "系統提示";
    $("sys-modal-body").textContent = body || "";
    card.classList.toggle("modal-danger", Boolean(danger));
    const quotaBanner = $("pending-quota-banner");
    if (quotaBanner) quotaBanner.classList.add("hidden");

    const actionsEl = $("sys-modal-actions");
    actionsEl.innerHTML = "";
    actionsEl.classList.toggle("actions-vertical", Boolean(vertical || buttons.length > 3));
    buttons.forEach((btn) => {
      const el = document.createElement("button");
      el.type = "button";
      el.className = "sys-modal-btn" + (btn.danger ? " danger" : "") + (btn.subtle ? " subtle" : "");
      el.textContent = btn.label;
      el.addEventListener("click", () => {
        SoundEngine.playTypingTick();
        overlay.classList.add("hidden");
        if (typeof btn.onClick === "function") btn.onClick();
        if (overlay.classList.contains("hidden") && typeof syncPendingQuotaBanner === "function") {
          syncPendingQuotaBanner();
        }
      });
      actionsEl.appendChild(el);
    });

    card.scrollTop = 0;
    overlay.classList.remove("hidden");
  }

  function showToast(title, body, anomaly = false, onClick = null) {
    const container = $("toast-container");
    const el = document.createElement("div");
    el.className = "toast-banner" + (anomaly ? " toast-anomaly" : "");
    el.innerHTML = `<div class="toast-title"></div><div class="toast-body"></div>`;
    el.querySelector(".toast-title").textContent = title;
    el.querySelector(".toast-body").textContent = body;
    el.addEventListener("click", () => {
      el.remove();
      if (typeof onClick === "function") onClick();
    });
    container.appendChild(el);
    scheduleRunTimer(() => {
      if (el.parentNode) el.remove();
    }, 4400);
  }

  function triggerGlitchBurst(strong = false) {
    const screen = $("phone-screen");
    screen.classList.remove("glitch-burst");
    void screen.offsetWidth;
    screen.classList.add("glitch-burst");
    SoundEngine.playGlitchNoise(strong ? 0.38 : 0.2);
    if (strong) SoundEngine.playHeartbeat();
    scheduleRunTimer(() => screen.classList.remove("glitch-burst"), strong ? 400 : 250);
  }

  /* ========================================================================
     7. World Seed 生成與新局狀態初始化
     ======================================================================== */
  function pickBlunderIdForNpc(npcId, usedIds = []) {
    const pool = DATA.decoyBlunderPool || [];
    if (!pool.length) return null;
    const compatible = pool.filter((b) => (!b.allowedNpcs || b.allowedNpcs.includes(npcId)));
    const source = compatible.length ? compatible : pool;
    const fresh = source.filter((b) => !usedIds.includes(b.id));
    const chosen = pickRandom(fresh.length ? fresh : source);
    return chosen ? chosen.id : null;
  }

  function createDefaultRunFlags() {
    return {
      childhoodSecretUnlocked: false,
      day1NormalReplied: false,
      day1PhotoAdded: false,
      predictionVerified: false,
      predictionDeviated: false,
      day3ChoiceMade: false,
      day3AnchorTriggered: false,
      day4Anchor2Triggered: false,
      day5DualVisionSent: false,
      day3NightActionDone: false,
      day4NightActionDone: false,
      day5NightActionDone: false,
      day4CallDone: false,
      retractSlipBudgetUsed: false,
      decoy1Triggered: false,
      decoy2Triggered: false,
      arcCrisisTriggered: false,
      day1ActiveNpcs: [],
      day2ActiveNpcs: [],
      t1FalloutTriggered: false,
      t2FalloutTriggered: false,
      redHerringTriggered: false,
      discoveredMandela: false,
      day4HangoutDone: false,
      day5AnchorReplied: false,
      day5TxHijacked: false,
      day6Confessed: false,
      day6ConfessCount: 0,
      day6Accused: false,
      day6GuessedIdentity: null,
      day6ProbeId: null,
      day6ProbeHit: false,
      day6GuessedSource: null,
      day6GuessedIntent: null,
      misjudgedInsiderAsImposter: false,
      antiRefreshTriggered: false,
      acceptedDay3Date: true,
      ghostDraftShown: false,
      ghostTypingShown: false,
      voiceNianSent: false,
      voiceDoorKnockSent: false,
      voiceGuHospitalSent: false,
      arcObeyedDirective: null,
      temporalCodeAdvantage: false,
      temporalFullCodeUsed: false,
      slCaughtSent: false,
      ngIcebreakerUsed: false,
      ngPastLifeProbeUsed: false,
      day2NgProbeUsed: false
    };
  }

  function createNewGameState(playerConfig) {
    refreshOriginUnlockFlag(metaState);
    const shouldEnterOrigin = Boolean((metaState.originRouteReady && !metaState.originRouteCompleted) || metaState.forceOriginNextRun);
    let contactIdentity = "origin_00";
    if (shouldEnterOrigin) {
      metaState.forceOriginNextRun = false;
      saveMeta(metaState);
      $("console-attempt-text").textContent = "ATTEMPT #00 // OVERRIDE";
      $("init-attempt-badge").textContent = "ATTEMPT #00 // OVERRIDE";
      scheduleRunTimer(() => triggerGlitchBurst(true), 120);
    } else {
      // 5 選 1 聯絡人身份：優先抽取圖鑑尚未 full 解鎖的身份，同時避開上一局重複身份
      const codex = metaState.contactCodex || {};
      const unfullIdentities = ALL_IDENTITY_IDS.filter((id) => codex[id] !== "full");
      const basePool = unfullIdentities.length > 0 ? unfullIdentities : ALL_IDENTITY_IDS;
      const filteredIdentities = basePool.filter((id) => id !== metaState.lastIdentity);
      contactIdentity = pickRandom(filteredIdentities.length > 0 ? filteredIdentities : basePool);
      metaState.lastIdentity = contactIdentity;
    }

    // 異常點抽卡互斥保護：避開本局解開真結局的唯一核心角，防止運氣差造成無解死局
    const protectedCoreByIdentity = {
      guilty_insider: ["reporter_song"],
      imposter: ["xu_jiayan"],
      desperate_shifter: ["dr_gu"],
      alt_lover: ["lin_zhixia"],
      future_self: ["sister_nian"]
    };
    const excludedForAnchor = protectedCoreByIdentity[contactIdentity] || [];
    const eligibleAnomalyNpcs = ALL_NPC_IDS.filter((id) => !excludedForAnchor.includes(id));
    const anomalyNPC = pickRandom(eligibleAnomalyNpcs.length > 0 ? eligibleAnomalyNpcs : ALL_NPC_IDS);
    const shuffledAnoms = DATA.anchorAnomalyPool.map((a) => a.id).sort(() => Math.random() - 0.5);
    const nonAnchors = ALL_NPC_IDS.filter((id) => id !== anomalyNPC);
    // 每局強制抽取 2 名高仿真假異常煙霧彈（decoyNPCs），與 1 名真 anomalyNPC 構成混淆網
    const decoyNPCs = nonAnchors.slice().sort(() => Math.random() - 0.5).slice(0, 2);
    const decoyBlunderIds = [];
    decoyNPCs.forEach((dNpc) => {
      const bid = pickBlunderIdForNpc(dNpc, decoyBlunderIds);
      if (bid) decoyBlunderIds.push(bid);
    });
    // 全場 7 日閃現撤回上限僅 1 次：隨機挑 Day 3 或 Day 4
    const retractSlipDay = Math.random() < 0.5 ? 3 : 4;

    // 8 選 1 storyArc（透過 phone0300_meta.recentArcs 避開最近 3 局玩過的劇本，確保連玩 4 局不重複）
    const allArcs = Object.keys(DATA.storyArcs);
    const recent3 = Array.isArray(metaState.recentArcs) ? metaState.recentArcs.slice(-3) : [];
    const filteredArcs = allArcs.filter((id) => !recent3.includes(id));
    const storyArc = pickRandom(filteredArcs.length > 0 ? filteredArcs : allArcs);
    metaState.lastStoryArc = storyArc;
    metaState.recentArcs = [...recent3, storyArc].slice(-3);
    saveMeta(metaState);

    // 6 位 NPC 各自獨立抽取 Day 1 / Day 2 / Day 4 日常開場索引
    const npcDailySelection = {};
    ALL_NPC_IDS.forEach((id) => {
      npcDailySelection[id] = {
        day1: Math.floor(Math.random() * DATA.npcDailyPools[id].day1.length),
        day2: Math.floor(Math.random() * DATA.npcDailyPools[id].day2.length),
        day4: Math.floor(Math.random() * DATA.npcDailyPools[id].day4.length)
      };
    });

    const truth = {
      contactIdentity,
      anomalyNPC,
      decoyNPCs,
      decoyBlunderIds,
      retractSlipDay,
      day7Crisis: "identity_erasure",
      testPrediction: pickRandom(["P1", "P2", "P3", "P4"]),
      storyArc,
      npcDailySelection,
      day5StormId: pickRandom(DATA.day5SocialStormPool.map((s) => s.id)),
      anchorAnomalies: [shuffledAnoms[0], shuffledAnoms[1]],
      redHerring: {
        npcId: pickRandom((() => {
          const filtered = nonAnchors.filter((id) => !decoyNPCs.includes(id));
          return filtered.length > 0 ? filtered : nonAnchors;
        })()),
        herringId: pickRandom(DATA.redHerringPool.map((r) => r.id)),
        day: pickRandom([2, 3])
      }
    };

    const cityCfg = DATA.meta.cities[playerConfig.city] || DATA.meta.cities["香港"];
    const jobCfg = DATA.meta.jobs[playerConfig.job] || DATA.meta.jobs["上班族"];

    const npcStates = {};
    Object.keys(DATA.npcs).forEach((id) => {
      npcStates[id] = { ...DATA.npcs[id].initialStats };
    });

    if (playerConfig.relationship === "dating") {
      npcStates.lin_zhixia.affection += 10;
      npcStates.lin_zhixia.trust += 4;
    } else if (playerConfig.relationship === "breakup") {
      npcStates.lin_zhixia.affection -= 8;
      npcStates.lin_zhixia.suspicion += 8;
    }

    const npcEngagement = {};
    ALL_NPC_IDS.forEach((id) => {
      npcEngagement[id] = { positiveReplies: 0, nightActions: 0, hangouts: 0 };
    });

    return {
      version: 2,
      player: { ...playerConfig, gender: "male" },
      truth,
      day: 1,
      phase: "night", // "night" (03:00) | "day" | "ending"
      currentTime: "03:00",
      timeline: "T0",
      trustContact: 35,
      timelineStability: 100,
      anomalyLevel: 15,
      truthSolved: false,
      truthPartiallySolved: false,
      dailyQuestionLeft: 1,
      viewMode: playerConfig.viewMode || "cinema",
      anomalyAppUnlocked: false,
      app0300Unlocked: false,
      isEnded: false,
      currentEndingId: null,
      endingSnapshot: null,
      dawnIconDissolved: false,
      finalTheme: null,
      anomalyStatus: "ignored",
      trapDepth: 0,
      evidenceLost: false,
      fieldEvidence: false,
      timelineDrift: false,
      realityAnchorShield: 0,
      nightActionHistory: [],
      directiveHistory: [],
      causalFalloutLog: [],
      activeAllies: [],
      activeRealityChips: [],
      confessionResults: [],
      backlashFlags: {},
      proactiveFeedbackSent: {},
      npcEngagement,
      resonanceStats: {
        maxAnomalyLevel: 15,
        triggeredClairvoyance: false,
        triggeredPollution: false,
        hijackedOptionsCount: 0,
        groundingUsedCount: 0
      },
      isolatedFailureInfo: null,
      pendingRetractSlips: {},
      isOriginRoute: shouldEnterOrigin,
      awakenedAllies: [],
      originChoices: {},
      riftEavesdropped: false,
      skipNextNightAction: false,
      skipNightActionReason: "",
      arcDirectiveAuditLog: [],
      silentMutated: false,
      seedId: `seed_${Date.now()}_${truth.contactIdentity}_${truth.storyArc}`,
      tamperedNotes: {},
      usedTemporalCodes: [],
      originRitual: null,
      revelationMode: Boolean(playerConfig.revelationMode && canUseRevelationMode()),
      revelationShownKeys: {},
      storyLockTriggered: {},
      activeStoryLock: null,
      pendingQuotaAction: null,
      childhoodSecretUnlocked: false,
      day6RevealedNpcId: null,
      inspectedExifPhotos: [],
      inspectedHotspots: [],
      unlockedMemoLocks: [],
      decodedAudioLog: null,
      forwardedPhotos: {},
      photoProofAllies: {},
      photoBreakthroughs: [],
      photoBreakTrapUsed: false,
      deathCertUnlocked: false,
      deathCertUsed: false,
      deathCertSource: null,
      deathCertTargetName: "",
      t1NewsScapegoatFired: false,
      t1ScapegoatHeadline: "",
      t1MandelaRewritten: false,
      t1MandelaSummary: "",
      t2FadedNpcId: null,
      t2FadedNpcName: "",
      t2CrackEchoTriggered: false,
      finalTimelineAtDecision: null,
      flags: createDefaultRunFlags(),
      loopTier: getLoopTier(metaState),
      npcs: npcStates,
      usedEvents: [],
      usedSubplots: [],
      cinemaShownLog: [],
      activeEventCards: [],
      chats: {
        unknown: { id: "unknown", unread: 0, messages: [], pendingOptions: [], sceneQueue: [] },
        lin_zhixia: { id: "lin_zhixia", unread: 0, messages: [], pendingOptions: [], sceneQueue: [] },
        sister_nian: { id: "sister_nian", unread: 0, messages: [], pendingOptions: [], sceneQueue: [] },
        zhou_yuan: { id: "zhou_yuan", unread: 0, messages: [], pendingOptions: [], sceneQueue: [] },
        xu_jiayan: { id: "xu_jiayan", unread: 0, messages: [], pendingOptions: [], sceneQueue: [] },
        dr_gu: { id: "dr_gu", unread: 0, messages: [], pendingOptions: [], sceneQueue: [] },
        reporter_song: { id: "reporter_song", unread: 0, messages: [], pendingOptions: [], sceneQueue: [] }
      },
      photos: [
        {
          id: "photo_normal_1",
          title: "IMG_1012_CAFE.JPG",
          category: "normal",
          scene: "normal_coffee",
          dateStamp: "12/01 16:40",
          caption: "週末下午在巷口咖啡店隨手拍的熱拿鐵。那時候還以為這只是一個普通秋天。",
          mutated: false,
          inspected: true
        },
        {
          ...DATA.extraPhotos.childhood_photo,
          mutated: false,
          inspected: true
        }
      ],
      socialPosts: [],
      newsItems: [],
      bank: {
        currency: cityCfg.currency,
        symbol: cityCfg.currencySymbol,
        balance: cityCfg.initialBalance,
        transactions: [
          {
            id: "tx_init_1",
            date: "12/01 09:00",
            title: jobCfg.salaryLabel,
            amount: `+${cityCfg.currencySymbol} ${jobCfg.salaryAmount.toLocaleString()}`,
            positive: true,
            anomaly: false
          },
          {
            id: "tx_init_2",
            date: "12/02 12:35",
            title: jobCfg.dailyExpenseLabel,
            amount: `-${cityCfg.currencySymbol} ${Math.abs(jobCfg.dailyExpenseAmount).toLocaleString()}`,
            positive: false,
            anomaly: false
          }
        ]
      },
      calendarEvents: [],
      predictionsLog: [],
      clues: [],
      timelineLog: [
        {
          id: "tl_init",
          label: "Day 1 [T0]",
          text: "凌晨 03:00，收到來自未知聯絡人的第 " + metaState.attemptCount + " 次聯繫。"
        }
      ],
      terminalLogs: [
        "[LOG] 03:00_DAEMON MOUNTED [UNREMOVABLE]",
        "[LOG] 載波監測中 // PORT 03:00"
      ],
      unreadBadges: {
        messages: 0,
        gallery: 0,
        feed: 0,
        finance: 0,
        notes: 0,
        anomaly: 0
      },
      objectiveText: "點擊『訊息』查看未知聯絡人傳來的凌晨三點消息。",
      pendingNextDayFallout: [],
      canAdvance: false,
      advanceLabel: ""
    };
  }

  function resolveEndingObject(state) {
    if (!state || typeof state !== "object") return null;
    if (
      state.endingSnapshot &&
      state.endingSnapshot.ending &&
      state.endingSnapshot.ending.id &&
      state.endingSnapshot.ending.finalPhoneState
    ) {
      return state.endingSnapshot.ending;
    }
    const eid = (typeof state.currentEndingId === "string" && state.currentEndingId.trim())
      ? state.currentEndingId.trim()
      : (state.endingSnapshot && typeof state.endingSnapshot.endingId === "string" && state.endingSnapshot.endingId.trim()
        ? state.endingSnapshot.endingId.trim()
        : null);
    if (!eid) return null;
    const found = Array.isArray(DATA.endings) ? DATA.endings.find((e) => e.id === eid) : null;
    if (found) return found;
    const isoPool = Object.values(DATA.day7IsolatedFailures || {});
    const iso = isoPool.find((f) => f && f.id === eid);
    if (iso) {
      return {
        id: iso.id,
        code: iso.code,
        title: iso.title,
        epilogue: `${iso.story}\n\n—— ${iso.epilogueTag}`,
        finalPhoneState: {
          theme: "theme-corrupted",
          statusTime: "03:04",
          statusTimeline: state.timeline || "T2",
          batteryText: "1%",
          hideAnomalyApp: false
        }
      };
    }
    return null;
  }

  function mergeRunStateWithDefaults(raw) {
    if (!raw || typeof raw !== "object") return null;
    const rawPlayer = (raw.player && typeof raw.player === "object") ? raw.player : {};
    const player = {
      name: "林澄",
      gender: "male",
      city: "香港",
      job: "媒體策劃",
      relationship: "ambiguous",
      viewMode: "cinema",
      revelationMode: false,
      ...rawPlayer,
      gender: "male"
    };
    const cityCfg = (DATA.meta && DATA.meta.cities && DATA.meta.cities[player.city]) || DATA.meta.cities["香港"];
    const rawBank = (raw.bank && typeof raw.bank === "object") ? raw.bank : {};
    const ensureArr = (v) => (Array.isArray(v) ? v : []);
    const s = {
      ...raw,
      version: typeof raw.version === "number" && Number.isFinite(raw.version) ? raw.version : 2,
      player,
      day: (typeof raw.day === "number" && Number.isFinite(raw.day)) ? clamp(Math.round(raw.day), 1, 7) : 1,
      phase: typeof raw.phase === "string" && raw.phase ? raw.phase : "night",
      timeline: typeof raw.timeline === "string" && raw.timeline ? raw.timeline : "T0",
      trustContact: typeof raw.trustContact === "number" && Number.isFinite(raw.trustContact) ? raw.trustContact : 35,
      timelineStability: typeof raw.timelineStability === "number" && Number.isFinite(raw.timelineStability) ? raw.timelineStability : 100,
      anomalyLevel: typeof raw.anomalyLevel === "number" && Number.isFinite(raw.anomalyLevel) ? raw.anomalyLevel : 15,
      truthSolved: Boolean(raw.truthSolved),
      truthPartiallySolved: Boolean(raw.truthPartiallySolved),
      dailyQuestionLeft: typeof raw.dailyQuestionLeft === "number" && Number.isFinite(raw.dailyQuestionLeft) ? raw.dailyQuestionLeft : 1,
      viewMode: raw.viewMode === "first_person" ? "first_person" : "cinema",
      anomalyAppUnlocked: Boolean(raw.anomalyAppUnlocked),
      app0300Unlocked: Boolean(raw.app0300Unlocked),
      isEnded: Boolean(raw.isEnded),
      currentEndingId: (typeof raw.currentEndingId === "string" && raw.currentEndingId.trim()) ? raw.currentEndingId.trim() : null,
      endingSnapshot: (raw.endingSnapshot && typeof raw.endingSnapshot === "object") ? raw.endingSnapshot : null,
      dawnIconDissolved: Boolean(raw.dawnIconDissolved),
      finalTheme: (typeof raw.finalTheme === "string" && raw.finalTheme) ? raw.finalTheme : null,
      flags: {
        ...createDefaultRunFlags(),
        ...(raw.flags && typeof raw.flags === "object" ? raw.flags : {})
      },
      usedEvents: ensureArr(raw.usedEvents),
      usedSubplots: ensureArr(raw.usedSubplots),
      cinemaShownLog: ensureArr(raw.cinemaShownLog),
      activeEventCards: ensureArr(raw.activeEventCards),
      photos: ensureArr(raw.photos),
      socialPosts: ensureArr(raw.socialPosts),
      newsItems: ensureArr(raw.newsItems),
      calendarEvents: ensureArr(raw.calendarEvents),
      predictionsLog: ensureArr(raw.predictionsLog),
      clues: ensureArr(raw.clues),
      timelineLog: ensureArr(raw.timelineLog),
      terminalLogs: ensureArr(raw.terminalLogs),
      pendingNextDayFallout: ensureArr(raw.pendingNextDayFallout),
      nightActionHistory: ensureArr(raw.nightActionHistory),
      directiveHistory: ensureArr(raw.directiveHistory),
      causalFalloutLog: ensureArr(raw.causalFalloutLog),
      activeAllies: ensureArr(raw.activeAllies),
      activeRealityChips: ensureArr(raw.activeRealityChips),
      confessionResults: ensureArr(raw.confessionResults),
      awakenedAllies: ensureArr(raw.awakenedAllies),
      arcDirectiveAuditLog: ensureArr(raw.arcDirectiveAuditLog),
      usedTemporalCodes: ensureArr(raw.usedTemporalCodes),
      inspectedExifPhotos: ensureArr(raw.inspectedExifPhotos),
      photoBreakthroughs: ensureArr(raw.photoBreakthroughs),
      forwardedPhotos: (raw.forwardedPhotos && typeof raw.forwardedPhotos === "object" && !Array.isArray(raw.forwardedPhotos)) ? raw.forwardedPhotos : {},
      photoProofAllies: (raw.photoProofAllies && typeof raw.photoProofAllies === "object" && !Array.isArray(raw.photoProofAllies)) ? raw.photoProofAllies : {},
      photoBreakTrapUsed: Boolean(raw.photoBreakTrapUsed),
      deathCertUnlocked: Boolean(raw.deathCertUnlocked),
      deathCertUsed: Boolean(raw.deathCertUsed),
      deathCertSource: (typeof raw.deathCertSource === "string" && raw.deathCertSource) ? raw.deathCertSource : null,
      deathCertTargetName: typeof raw.deathCertTargetName === "string" ? raw.deathCertTargetName : "",
      t1NewsScapegoatFired: Boolean(raw.t1NewsScapegoatFired),
      t1ScapegoatHeadline: typeof raw.t1ScapegoatHeadline === "string" ? raw.t1ScapegoatHeadline : "",
      t1MandelaRewritten: Boolean(raw.t1MandelaRewritten),
      t1MandelaSummary: typeof raw.t1MandelaSummary === "string" ? raw.t1MandelaSummary : "",
      t2FadedNpcId: (typeof raw.t2FadedNpcId === "string" && raw.t2FadedNpcId) ? raw.t2FadedNpcId : null,
      t2FadedNpcName: typeof raw.t2FadedNpcName === "string" ? raw.t2FadedNpcName : "",
      t2CrackEchoTriggered: Boolean(raw.t2CrackEchoTriggered),
      finalTimelineAtDecision: (typeof raw.finalTimelineAtDecision === "string" && raw.finalTimelineAtDecision) ? raw.finalTimelineAtDecision : null,
      bank: {
        currency: typeof rawBank.currency === "string" && rawBank.currency ? rawBank.currency : cityCfg.currency,
        symbol: typeof rawBank.symbol === "string" && rawBank.symbol ? rawBank.symbol : cityCfg.currencySymbol,
        balance: typeof rawBank.balance === "number" && Number.isFinite(rawBank.balance) ? rawBank.balance : cityCfg.initialBalance,
        transactions: ensureArr(rawBank.transactions)
      },
      objectiveText: typeof raw.objectiveText === "string" ? raw.objectiveText : "",
      canAdvance: Boolean(raw.canAdvance),
      advanceLabel: typeof raw.advanceLabel === "string" ? raw.advanceLabel : ""
    };
    return s;
  }

  function migrateLoadedState(rawState) {
    const state = mergeRunStateWithDefaults(rawState);
    if (!state) return null;
    if (!state.currentTime) {
      // 舊存檔相容：依最新訊息時間或階段推算正確時鐘
      let latest = isNightPhase(state) ? "03:00" : "08:30";
      if (state.phase === "day" && state.chats) {
        let maxMins = parseTimeToMinutes("08:30");
        Object.values(state.chats).forEach((c) => {
          (c.messages || []).forEach((m) => {
            const mins = parseTimeToMinutes(m.time);
            if (mins !== null && mins >= 480 && mins > maxMins) {
              maxMins = mins;
              latest = formatMinutesToTime(mins);
            }
          });
        });
      }
      state.currentTime = latest;
    }
    if (state.player) state.player.gender = "male";
    if (!state.flags || typeof state.flags !== "object") state.flags = createDefaultRunFlags();
    if (!Array.isArray(state.pendingNextDayFallout)) state.pendingNextDayFallout = [];
    if (!state.npcs || typeof state.npcs !== "object") state.npcs = {};
    ALL_NPC_IDS.forEach((id) => {
      const existingNpc = (state.npcs[id] && typeof state.npcs[id] === "object") ? state.npcs[id] : {};
      state.npcs[id] = { ...DATA.npcs[id].initialStats, ...existingNpc };
    });
    if (!state.chats || typeof state.chats !== "object") state.chats = {};
    const ensureChatQueue = (c, cid) => {
      if (!c || typeof c !== "object") return { id: cid, unread: 0, messages: [], pendingOptions: [], sceneQueue: [] };
      c.unread = (typeof c.unread === "number" && !Number.isNaN(c.unread)) ? c.unread : 0;
      if (!Array.isArray(c.messages)) c.messages = [];
      if (!Array.isArray(c.pendingOptions)) c.pendingOptions = [];
      if (!Array.isArray(c.sceneQueue)) c.sceneQueue = [];
      c.sceneQueue = c.sceneQueue
        .filter((sc) => sc && typeof sc === "object")
        .map((sc) => ({
          ...sc,
          messages: Array.isArray(sc.messages) ? sc.messages : [],
          options: Array.isArray(sc.options) ? sc.options : []
        }));
      let inferredDay = 1;
      c.messages.forEach((m) => {
        if (!m) return;
        if (m.sender === "system" && typeof m.text === "string") {
          const dMatch = m.text.match(/Day\s+(\d+)/i);
          if (dMatch) inferredDay = parseInt(dMatch[1], 10) || inferredDay;
        }
        if (typeof m.day !== "number") m.day = inferredDay;
        if (!m.phaseGroup && typeof m.time === "string") {
          const mins = parseTimeToMinutes(m.time);
          if (mins !== null) m.phaseGroup = mins < 240 ? "night" : "day";
        }
      });
      if (Array.isArray(c.optionQueue) && c.optionQueue.length > 0) {
        c.optionQueue.forEach((legacyOpts) => {
          if (Array.isArray(legacyOpts) && legacyOpts.length > 0) {
            c.sceneQueue.push({
              id: "mig_" + Date.now() + "_" + Math.random().toString(36).slice(2, 6),
              messages: [],
              options: legacyOpts.slice(),
              priority: "normal",
              tag: null,
              onEnterMeta: null,
              _unreadCounted: false
            });
          }
        });
      }
      delete c.optionQueue;
      return c;
    };
    ["unknown", ...ALL_NPC_IDS].forEach((id) => {
      state.chats[id] = ensureChatQueue(state.chats[id], id);
    });
    if (state.chats.collapse_room) {
      state.chats.collapse_room = ensureChatQueue(state.chats.collapse_room, "collapse_room");
    }
    if (state.truth) {
      if (!state.truth.storyArc || !DATA.storyArcs[state.truth.storyArc]) {
        state.truth.storyArc = "arc_bistro";
      }
      if (!state.truth.npcDailySelection || typeof state.truth.npcDailySelection !== "object") {
        state.truth.npcDailySelection = {};
      }
      ALL_NPC_IDS.forEach((id) => {
        if (!state.truth.npcDailySelection[id]) {
          state.truth.npcDailySelection[id] = { day1: 0, day2: 0, day4: 0 };
        }
      });
      if (!Array.isArray(state.truth.anchorAnomalies)) {
        const shuf = DATA.anchorAnomalyPool.map((a) => a.id).sort(() => Math.random() - 0.5);
        state.truth.anchorAnomalies = [shuf[0], shuf[1]];
      }
      const nonAnchors = ALL_NPC_IDS.filter((id) => id !== state.truth.anomalyNPC);
      if (!Array.isArray(state.truth.decoyNPCs) || state.truth.decoyNPCs.length === 0) {
        state.truth.decoyNPCs = nonAnchors.slice(0, 2);
      }
      if (!Array.isArray(state.truth.decoyBlunderIds) || state.truth.decoyBlunderIds.length === 0) {
        const migratedBlunders = [];
        state.truth.decoyNPCs.forEach((dNpc) => {
          const bid = pickBlunderIdForNpc(dNpc, migratedBlunders);
          if (bid) migratedBlunders.push(bid);
        });
        state.truth.decoyBlunderIds = migratedBlunders;
      }
      if (state.truth.retractSlipDay !== 3 && state.truth.retractSlipDay !== 4) {
        state.truth.retractSlipDay = 3;
      }
      if (!state.truth.redHerring) {
        state.truth.redHerring = { npcId: nonAnchors[0] || "zhou_yuan", herringId: DATA.redHerringPool[0].id, day: 2 };
      }
      if (!state.truth.day5StormId) {
        state.truth.day5StormId = DATA.day5SocialStormPool[0].id;
      }
    }
    if (!state.unreadBadges || typeof state.unreadBadges !== "object") {
      state.unreadBadges = {};
    }
    if (typeof state.unreadBadges.news === "number") {
      state.unreadBadges.feed = (state.unreadBadges.feed || 0) + (state.unreadBadges.news || 0);
      delete state.unreadBadges.news;
    }
    ["messages", "gallery", "feed", "finance", "notes", "anomaly"].forEach((k) => {
      if (typeof state.unreadBadges[k] !== "number" || Number.isNaN(state.unreadBadges[k])) {
        state.unreadBadges[k] = 0;
      }
    });
    if (typeof state.silentMutated !== "boolean") state.silentMutated = false;
    if (!state.anomalyStatus) state.anomalyStatus = "ignored";
    if (typeof state.trapDepth !== "number") state.trapDepth = 0;
    if (typeof state.evidenceLost !== "boolean") state.evidenceLost = false;
    if (typeof state.fieldEvidence !== "boolean") state.fieldEvidence = false;
    if (typeof state.timelineDrift !== "boolean") state.timelineDrift = false;
    if (typeof state.realityAnchorShield !== "number") state.realityAnchorShield = 0;
    if (!Array.isArray(state.nightActionHistory)) state.nightActionHistory = [];
    if (!Array.isArray(state.directiveHistory)) state.directiveHistory = [];
    if (!Array.isArray(state.causalFalloutLog)) state.causalFalloutLog = [];
    if (!Array.isArray(state.activeAllies)) state.activeAllies = [];
    if (!Array.isArray(state.activeRealityChips)) state.activeRealityChips = [];
    if (!Array.isArray(state.confessionResults)) state.confessionResults = [];
    if (!state.backlashFlags || typeof state.backlashFlags !== "object") state.backlashFlags = {};
    if (!state.proactiveFeedbackSent || typeof state.proactiveFeedbackSent !== "object") state.proactiveFeedbackSent = {};
    if (!state.npcEngagement || typeof state.npcEngagement !== "object") state.npcEngagement = {};
    ALL_NPC_IDS.forEach((id) => {
      if (!state.npcEngagement[id] || typeof state.npcEngagement[id] !== "object") {
        state.npcEngagement[id] = { positiveReplies: 0, nightActions: 0, hangouts: 0 };
      } else {
        if (typeof state.npcEngagement[id].positiveReplies !== "number") state.npcEngagement[id].positiveReplies = 0;
        if (typeof state.npcEngagement[id].nightActions !== "number") state.npcEngagement[id].nightActions = 0;
        if (typeof state.npcEngagement[id].hangouts !== "number") state.npcEngagement[id].hangouts = 0;
      }
    });
    if (!state.resonanceStats || typeof state.resonanceStats !== "object") {
      state.resonanceStats = {
        maxAnomalyLevel: clamp(Math.round(state.anomalyLevel || 15), 0, 100),
        triggeredClairvoyance: false,
        triggeredPollution: Boolean((state.anomalyLevel || 0) >= 75),
        hijackedOptionsCount: 0,
        groundingUsedCount: 0
      };
    } else {
      if (typeof state.resonanceStats.maxAnomalyLevel !== "number") state.resonanceStats.maxAnomalyLevel = clamp(Math.round(state.anomalyLevel || 15), 0, 100);
      if (typeof state.resonanceStats.triggeredClairvoyance !== "boolean") state.resonanceStats.triggeredClairvoyance = false;
      if (typeof state.resonanceStats.triggeredPollution !== "boolean") state.resonanceStats.triggeredPollution = false;
      if (typeof state.resonanceStats.hijackedOptionsCount !== "number") state.resonanceStats.hijackedOptionsCount = 0;
      if (typeof state.resonanceStats.groundingUsedCount !== "number") state.resonanceStats.groundingUsedCount = 0;
    }
    if (typeof state.isolatedFailureInfo === "undefined") state.isolatedFailureInfo = null;
    if (!state.pendingRetractSlips || typeof state.pendingRetractSlips !== "object") state.pendingRetractSlips = {};
    if (typeof state.isOriginRoute !== "boolean") state.isOriginRoute = Boolean(state.truth && state.truth.contactIdentity === "origin_00");
    if (!Array.isArray(state.awakenedAllies)) state.awakenedAllies = [];
    if (typeof state.riftEavesdropped !== "boolean") state.riftEavesdropped = false;
    if (typeof state.skipNextNightAction !== "boolean") state.skipNextNightAction = false;
    if (typeof state.skipNightActionReason !== "string") state.skipNightActionReason = "";
    if (!Array.isArray(state.arcDirectiveAuditLog)) state.arcDirectiveAuditLog = [];
    if (typeof state.flags.day4CallDone !== "boolean") state.flags.day4CallDone = false;
    if (typeof state.truthPartiallySolved !== "boolean") state.truthPartiallySolved = false;
    if (typeof state.flags.day5NightActionDone !== "boolean") state.flags.day5NightActionDone = false;
    if (!Array.isArray(state.flags.day1ActiveNpcs)) state.flags.day1ActiveNpcs = ALL_NPC_IDS.slice();
    if (!Array.isArray(state.flags.day2ActiveNpcs)) state.flags.day2ActiveNpcs = ALL_NPC_IDS.slice();
    if (typeof state.flags.day6ConfessCount !== "number") state.flags.day6ConfessCount = state.flags.day6Confessed ? 1 : 0;
    if (typeof state.seedId !== "string") {
      state.seedId = `seed_${state.truth ? state.truth.contactIdentity : "run"}_${state.truth ? state.truth.storyArc : "arc"}`;
    }
    if (!state.tamperedNotes || typeof state.tamperedNotes !== "object") state.tamperedNotes = {};
    if (!Array.isArray(state.usedTemporalCodes)) state.usedTemporalCodes = [];
    if (typeof state.originRitual === "undefined") state.originRitual = null;
    if (typeof state.revelationMode !== "boolean") state.revelationMode = false;
    if (!state.revelationShownKeys || typeof state.revelationShownKeys !== "object") state.revelationShownKeys = {};
    if (!state.storyLockTriggered || typeof state.storyLockTriggered !== "object") state.storyLockTriggered = {};
    if (typeof state.activeStoryLock === "undefined") state.activeStoryLock = null;
    if (typeof state.flags.ghostDraftShown !== "boolean") state.flags.ghostDraftShown = false;
    if (typeof state.flags.ghostTypingShown !== "boolean") state.flags.ghostTypingShown = false;
    if (typeof state.flags.voiceNianSent !== "boolean") state.flags.voiceNianSent = false;
    if (typeof state.flags.voiceDoorKnockSent !== "boolean") state.flags.voiceDoorKnockSent = false;
    if (typeof state.flags.voiceGuHospitalSent !== "boolean") state.flags.voiceGuHospitalSent = false;
    if (!Array.isArray(state.inspectedHotspots)) state.inspectedHotspots = [];
    if (!Array.isArray(state.unlockedMemoLocks)) state.unlockedMemoLocks = [];
    if (typeof state.decodedAudioLog === "undefined") state.decodedAudioLog = null;
    if (typeof state.flags.arcObeyedDirective === "undefined") state.flags.arcObeyedDirective = null;
    if (typeof state.flags.temporalCodeAdvantage !== "boolean") state.flags.temporalCodeAdvantage = false;
    if (typeof state.flags.temporalFullCodeUsed !== "boolean") state.flags.temporalFullCodeUsed = false;
    if (typeof state.flags.slCaughtSent !== "boolean") state.flags.slCaughtSent = false;
    if (typeof state.flags.ngIcebreakerUsed !== "boolean") state.flags.ngIcebreakerUsed = false;
    if (typeof state.flags.ngPastLifeProbeUsed !== "boolean") state.flags.ngPastLifeProbeUsed = false;
    if (typeof state.flags.day2NgProbeUsed !== "boolean") state.flags.day2NgProbeUsed = false;
    if (typeof state.loopTier !== "number") state.loopTier = getLoopTier(metaState);
    if (!Array.isArray(state.usedSubplots)) state.usedSubplots = [];
    if (!Array.isArray(state.cinemaShownLog)) state.cinemaShownLog = [];
    if (Array.isArray(state.photos)) {
      state.photos.forEach((p) => {
        delete p.loadFailed;
        delete p.imgError;
      });
    }
    return state;
  }

  function syncAnomalyPeak(targetState = gameState) {
    if (!targetState) return;
    targetState.anomalyLevel = clamp(Math.round(targetState.anomalyLevel || 0), 0, 100);
    if (!targetState.resonanceStats || typeof targetState.resonanceStats !== "object") {
      targetState.resonanceStats = {
        maxAnomalyLevel: targetState.anomalyLevel,
        triggeredClairvoyance: false,
        triggeredPollution: false,
        hijackedOptionsCount: 0,
        groundingUsedCount: 0
      };
    }
    if (targetState.anomalyLevel > (targetState.resonanceStats.maxAnomalyLevel || 0)) {
      targetState.resonanceStats.maxAnomalyLevel = targetState.anomalyLevel;
    }
    if (targetState.anomalyLevel >= 75) {
      targetState.resonanceStats.triggeredPollution = true;
    }
  }

  let inApplyEffects = false;
  let isSyncingTimeline = false;

  function adjustAnomalyLevel(delta) {
    if (!gameState || typeof delta !== "number" || Number.isNaN(delta)) return;
    gameState.anomalyLevel = clamp((gameState.anomalyLevel || 0) + delta, 0, 100);
    syncAnomalyPeak(gameState);
    if (gameState.anomalyLevel >= 65) {
      maybeSilentTamperNote();
    }
    if (!inApplyEffects && delta > 0 && gameState.timeline === "T1" && gameState.anomalyLevel >= 75) {
      syncTimelineWithStability();
    }
  }

  function recordNpcEngagement(npcId, field) {
    if (!gameState || !npcId || !ALL_NPC_IDS.includes(npcId)) return;
    if (!gameState.npcEngagement || typeof gameState.npcEngagement !== "object") gameState.npcEngagement = {};
    if (!gameState.npcEngagement[npcId]) {
      gameState.npcEngagement[npcId] = { positiveReplies: 0, nightActions: 0, hangouts: 0 };
    }
    if (typeof gameState.npcEngagement[npcId][field] === "number") {
      gameState.npcEngagement[npcId][field] += 1;
    } else {
      gameState.npcEngagement[npcId][field] = 1;
    }
  }

  function saveGame() {
    if (!gameState) return;
    try {
      localStorage.setItem(LS_SAVE_KEY, JSON.stringify(gameState));
    } catch (_) {}
  }

  function sanitizeAndSyncState(state) {
    const s = migrateLoadedState(state);
    if (!s) return null;

    // 0. 結局狀態驗證與舊版損壞雲端存檔救回：
    // 若 isEnded 與 currentEndingId 皆存在且可解析為有效結局，維持 ending 狀態；否則一律視為進行中並啟動防卡死修復
    const resolvedEnding = (s.isEnded && s.currentEndingId) ? resolveEndingObject(s) : null;
    if (resolvedEnding) {
      s.isEnded = true;
      s.currentEndingId = resolvedEnding.id;
      s.phase = "ending";
      if (!s.finalTheme && resolvedEnding.finalPhoneState && resolvedEnding.finalPhoneState.theme) {
        s.finalTheme = resolvedEnding.finalPhoneState.theme;
      }
      if (!s.currentTime && resolvedEnding.finalPhoneState && resolvedEnding.finalPhoneState.statusTime) {
        s.currentTime = resolvedEnding.finalPhoneState.statusTime;
      }
      if (resolvedEnding.id === "ending_dawn_0301") {
        s.dawnIconDissolved = true;
      }
    } else {
      // 未通關，或為舊版於結局畫面存檔但缺少 isEnded / currentEndingId 的損壞雲端存檔：一律歸零並啟動防卡死修復
      s.isEnded = false;
      s.currentEndingId = null;
      s.endingSnapshot = null;
      s.dawnIconDissolved = false;
      if (s.phase === "ending") {
        s.phase = s.day >= 7 ? "0300" : "day";
        s.finalTheme = null;
      }
    }

    // 1. 03:00 終端機 App 永久解鎖防呆：正式劇情設定為 Day 4 白天起出現（Day 1–3 不顯示；第 0 次連線與 Day 7 強制開啟）
    const objStr = String(s.objectiveText || "");
    const isDay7Final = (
      s.day >= 7 ||
      objStr.includes("03:00』終端機") ||
      objStr.includes("時間已凍結")
    );
    const isDawnDissolved = Boolean(s.dawnIconDissolved && s.isEnded && s.currentEndingId === "ending_dawn_0301");
    if (isDawnDissolved) {
      s.anomalyAppUnlocked = false;
      s.app0300Unlocked = false;
    } else {
      const unlockedByStory = Boolean(s.day >= 4 || isDay7Final || s.isOriginRoute);
      s.anomalyAppUnlocked = unlockedByStory;
      s.app0300Unlocked = unlockedByStory;
    }

    // 2. Day 7 最終決斷防呆：強制鎖定 phase = '0300'、時間 03:00 12/9、解鎖 03:00 App
    if (isDay7Final && !s.isEnded) {
      s.day = 7;
      s.phase = "0300";
      s.currentTime = "03:00";
      s.finalTheme = null;
      s.dawnIconDissolved = false;
      s.anomalyAppUnlocked = true;
      s.app0300Unlocked = true;
      if (!s.unreadBadges) s.unreadBadges = {};
      s.unreadBadges.anomaly = Math.max(1, s.unreadBadges.anomaly || 0);
      if (!s.objectiveText || !objStr.includes("03:00")) {
        s.objectiveText = "時間已凍結在 03:00。立即打開『03:00』終端機 App 做出最終決斷。";
      }
    }

    // 3. 補齊異常值與高階博弈欄位，避免舊存檔匯入缺漏
    syncAnomalyPeak(s);
    if (typeof s.anomalyStatus !== "string") s.anomalyStatus = "ignored";
    if (typeof s.trapDepth !== "number") s.trapDepth = 0;
    if (!Array.isArray(s.activeAllies)) s.activeAllies = [];
    if (!Array.isArray(s.activeRealityChips)) s.activeRealityChips = [];
    if (!Array.isArray(s.awakenedAllies)) s.awakenedAllies = [];
    if (!s.originChoices || typeof s.originChoices !== "object") s.originChoices = {};
    if (!s.seedId) s.seedId = `seed_${s.truth ? s.truth.contactIdentity : "run"}_${s.truth ? s.truth.storyArc : "arc"}`;
    if (!s.tamperedNotes || typeof s.tamperedNotes !== "object") s.tamperedNotes = {};
    if (!Array.isArray(s.usedTemporalCodes)) s.usedTemporalCodes = [];
    if (!Array.isArray(s.inspectedExifPhotos)) s.inspectedExifPhotos = [];
    if (!Array.isArray(s.inspectedHotspots)) s.inspectedHotspots = [];
    if (!Array.isArray(s.unlockedMemoLocks)) s.unlockedMemoLocks = [];
    if (s.decodedAudioLog === true) {
      const cfg = getTerminalAudioConfig();
      s.decodedAudioLog = { decoded: true, file: cfg.fileName, text: (cfg.lines || []).join("\n"), day: s.day || 4 };
    } else if (!s.decodedAudioLog || typeof s.decodedAudioLog !== "object" || Array.isArray(s.decodedAudioLog)) {
      s.decodedAudioLog = null;
    }
    if (!Array.isArray(s.photoBreakthroughs)) s.photoBreakthroughs = [];
    if (!s.forwardedPhotos || typeof s.forwardedPhotos !== "object" || Array.isArray(s.forwardedPhotos)) s.forwardedPhotos = {};
    if (!s.photoProofAllies || typeof s.photoProofAllies !== "object" || Array.isArray(s.photoProofAllies)) s.photoProofAllies = {};
    s.photoBreakTrapUsed = Boolean(s.photoBreakTrapUsed);
    s.deathCertUnlocked = Boolean(s.deathCertUnlocked);
    s.deathCertUsed = Boolean(s.deathCertUsed);
    s.deathCertSource = (typeof s.deathCertSource === "string" && s.deathCertSource) ? s.deathCertSource : null;
    s.deathCertTargetName = typeof s.deathCertTargetName === "string" ? s.deathCertTargetName : "";
    s.t1NewsScapegoatFired = Boolean(s.t1NewsScapegoatFired);
    s.t1ScapegoatHeadline = typeof s.t1ScapegoatHeadline === "string" ? s.t1ScapegoatHeadline : "";
    s.t1MandelaRewritten = Boolean(s.t1MandelaRewritten);
    s.t1MandelaSummary = typeof s.t1MandelaSummary === "string" ? s.t1MandelaSummary : "";
    s.t2FadedNpcId = (typeof s.t2FadedNpcId === "string" && s.t2FadedNpcId) ? s.t2FadedNpcId : null;
    s.t2FadedNpcName = typeof s.t2FadedNpcName === "string" ? s.t2FadedNpcName : "";
    s.t2CrackEchoTriggered = Boolean(s.t2CrackEchoTriggered);
    s.finalTimelineAtDecision = (typeof s.finalTimelineAtDecision === "string" && s.finalTimelineAtDecision)
      ? s.finalTimelineAtDecision
      : ((s.isEnded && s.endingSnapshot && typeof s.endingSnapshot.finalTimelineAtDecision === "string" && s.endingSnapshot.finalTimelineAtDecision)
        ? s.endingSnapshot.finalTimelineAtDecision
        : null);
    if (Array.isArray(s.photos) && DATA.crises && DATA.crises.identity_erasure) {
      const idCrisis = DATA.crises.identity_erasure;
      s.photos.forEach((p) => {
        if (!p || p.scene !== "identity_erasure") return;
        if (s.timeline === "T2") {
          p.mutated = true;
          p.caption = idCrisis.mutatedCaption;
        } else {
          p.mutated = false;
          p.caption = idCrisis.originalCaption;
        }
      });
    }
    if (!s.revelationShownKeys || typeof s.revelationShownKeys !== "object") s.revelationShownKeys = {};
    if (!s.storyLockTriggered || typeof s.storyLockTriggered !== "object") s.storyLockTriggered = {};
    if (typeof s.revelationMode !== "boolean") s.revelationMode = false;

    if (!s.flags || typeof s.flags !== "object") s.flags = {};
    const secretUnlocked = Boolean(s.childhoodSecretUnlocked || s.flags.childhoodSecretUnlocked);
    s.childhoodSecretUnlocked = secretUnlocked;
    s.flags.childhoodSecretUnlocked = secretUnlocked;

    if (typeof s.day6RevealedNpcId === "undefined") {
      s.day6RevealedNpcId = (Array.isArray(s.confessionResults) && s.confessionResults.length > 0 && s.confessionResults[0].npcId)
        ? s.confessionResults[0].npcId
        : null;
    }
    if (s.day6RevealedNpcId && s.chats) {
      ALL_NPC_IDS.forEach((id) => {
        const c = s.chats[id];
        if (!c) return;
        c.pendingOptions = (c.pendingOptions || []).filter((o) => o.kind !== "day6_confess");
        if (Array.isArray(c.sceneQueue)) {
          c.sceneQueue = c.sceneQueue
            .map((sc) => ({
              ...sc,
              options: (sc.options || []).filter((o) => o.kind !== "day6_confess")
            }))
            .filter((sc) => (sc.messages && sc.messages.length > 0) || (sc.options && sc.options.length > 0));
        }
      });
    }

    if (typeof s.pendingQuotaAction === "undefined") {
      s.pendingQuotaAction = null;
    } else if (s.pendingQuotaAction) {
      const pq = s.pendingQuotaAction;
      const doneKey = pq.day === 5 ? "day5NightActionDone" : (pq.day === 4 ? "day4NightActionDone" : "day3NightActionDone");
      if (s.phase !== "day" || s.isOriginRoute || s.flags[doneKey]) {
        s.pendingQuotaAction = null;
      }
    }

    if (s.isOriginRoute && s.day === 6 && s.phase === "night" && (!s.chats || !s.chats.collapse_room)) {
      if (!s.chats) s.chats = {};
      s.chats.collapse_room = {
        id: "collapse_room",
        unread: 1,
        messages: [],
        pendingOptions: [],
        sceneQueue: [],
        stage: "ready",
        cascadeIndex: 0
      };
    }
    if (s.isOriginRoute && s.day === 7 && !s.isEnded && s.phase !== "ending" && !s.originRitual) {
      s.originRitual = { secondsLeft: 30, step1Name: false, step2Photo: false, step3Code: false, step3ArchitectConfirm: false };
    }

    return s;
  }

  function loadSavedGame() {
    try {
      const raw = localStorage.getItem(LS_SAVE_KEY) || localStorage.getItem(LEGACY_SAVE_KEY);
      return raw ? sanitizeAndSyncState(JSON.parse(raw)) : null;
    } catch (_) {
      return null;
    }
  }

  /* ========================================================================
     8. 視覺主題、狀態列與螢幕切換
     ======================================================================== */
  function syncFourthWallTitle() {
    if (isIncomingCallActive) {
      document.title = "03:00 — 來電中 // 1209";
      return;
    }
    if (!gameState || gameState.phase === "ending") {
      document.title = ORIGINAL_TITLE;
      return;
    }
    if (isNightPhase(gameState) || gameState.anomalyLevel >= 75) {
      document.title = gameState.anomalyLevel >= 75 ? "1209 // 不要回頭" : "03:00 // 訊號重疊中";
    } else {
      document.title = ORIGINAL_TITLE;
    }
  }

  function updateThemeAndStatus() {
    if (!gameState) return;
    syncAnomalyPeak(gameState);
    syncFourthWallTitle();
    const body = document.body;
    body.classList.remove("theme-day", "theme-0300", "theme-corrupted", "tier-clear", "tier-clairvoyance", "tier-pollution");

    if (gameState.phase !== "ending") {
      if (gameState.anomalyLevel >= 75) body.classList.add("tier-pollution");
      else if (gameState.anomalyLevel >= 45) body.classList.add("tier-clairvoyance");
      else body.classList.add("tier-clear");
    }

    if (gameState.phase === "ending" && gameState.finalTheme) {
      body.classList.add(gameState.finalTheme);
    } else if (gameState.day >= 6 || gameState.anomalyLevel >= 75 || gameState.timelineStability <= 35) {
      body.classList.add("theme-corrupted");
    } else if (isNightPhase(gameState)) {
      body.classList.add("theme-0300");
    } else {
      body.classList.add("theme-day");
    }

    // 狀態列日期與統一時鐘同步
    const dayIdx = clamp(gameState.day - 1, 0, 6);
    const dayNum = DATA.meta.startDayOfMonth + dayIdx;
    const dateStr = `${DATA.meta.startMonth}/${dayNum}`;
    const altDateStr = `${DATA.meta.startMonth}/${dayNum + 7}`;

    syncGameClock();
    $("status-date").textContent = dateStr;
    $("status-date-glitch").textContent = altDateStr;

    const tlBadge = $("status-timeline-badge");
    tlBadge.textContent = gameState.timeline;
    tlBadge.className = "timeline-badge tl-" + (gameState.timeline === "REALITY" ? "T0" : gameState.timeline);

    // 電量異常演出
    const batWrap = $("status-battery");
    const batText = $("status-battery-text");
    const batFill = $("status-battery-fill");
    const isCorrupted = body.classList.contains("theme-corrupted");

    if (isCorrupted && Math.random() < 0.45) {
      const weird = pickRandom(["3%", "-1%", "03:00%", "12%"]);
      batText.textContent = weird;
      batFill.style.width = weird === "03:00%" ? "30%" : "8%";
      batWrap.classList.add("battery-anomaly");
    } else {
      const normalBat = clamp(92 - gameState.day * 9, 18, 96);
      batText.textContent = `${normalBat}%`;
      batFill.style.width = `${normalBat}%`;
      batWrap.classList.remove("battery-anomaly");
    }

    // 03:00 期間非相關 App 變暗提示
    document.querySelectorAll("#home-app-grid .app-icon-btn").forEach((btn) => {
      const app = btn.dataset.app;
      const shouldDim = isNightPhase(gameState) && (app === "feed" || app === "finance");
      btn.classList.toggle("app-locked", shouldDim);
    });

    // 03:00 App 圖示防呆：Day 1–3 不顯示，Day 4 白天起（或第 0 次連線 / Day 7 最終決斷）永久顯示；僅終極破曉結局裂解後隱藏
    const isDawnDissolved = Boolean(gameState.dawnIconDissolved && gameState.isEnded && gameState.currentEndingId === "ending_dawn_0301");
    const show0300Icon = isDawnDissolved
      ? false
      : Boolean(gameState.day >= 4 || gameState.isOriginRoute || gameState.phase === "0300");
    gameState.anomalyAppUnlocked = show0300Icon;
    gameState.app0300Unlocked = show0300Icon;
    $("app-icon-0300").classList.toggle("hidden", !show0300Icon);

    // 音效低頻環境嗡鳴連動（依三段式異常值動態調節）
    if (isNightPhase(gameState) || isCorrupted || gameState.anomalyLevel >= 75) {
      SoundEngine.playDrone(gameState.anomalyLevel);
    } else if (gameState.anomalyLevel >= 45 && gameState.phase !== "ending") {
      SoundEngine.playDrone(Math.round(gameState.anomalyLevel * 0.6));
    } else {
      SoundEngine.stopDrone();
    }

    // 側邊控制台標籤同步
    $("console-attempt-text").textContent = gameState.isOriginRoute
      ? "ATTEMPT #00 // OVERRIDE"
      : `ATTEMPT #${metaState.attemptCount}`;
    $("label-view-mode").textContent = gameState.viewMode === "cinema" ? t("home.modeCinema") : t("home.modeFirstPerson");
    $("home-mode-pill").textContent = gameState.viewMode === "cinema" ? t("home.modeCinema") : t("home.modeFirstPerson");
  }

  function closeLightbox() {
    exitHotspotSearchMode();
    const lb = $("gallery-lightbox");
    if (lb) lb.classList.add("hidden");
    document.body.classList.remove("lightbox-active");
    if (_preLightboxAmbient !== null) {
      const prev = _preLightboxAmbient;
      _preLightboxAmbient = null;
      SoundEngine.setAmbient(prev, gameState ? gameState.anomalyLevel : 25);
    }
  }

  function showScreen(screenId) {
    if (screenId !== "screen-lock") {
      const t2Wp = $("lock-t2-wallpaper");
      if (t2Wp) t2Wp.classList.remove("is-active");
    }
    if (screenId !== "app-container") {
      clearAllRetractTimers();
      clearAllPhaseTimers({ keepRitual: true });
      closeMemoPasscodeModal();
      closeLightbox();
      stopTerminalCorruptAudio();
      stopChatVoicePlayback();
    }
    document.querySelectorAll(".screen").forEach((s) => s.classList.remove("active"));
    const target = $(screenId);
    if (target) target.classList.add("active");

    const showStatus = screenId === "screen-home" || screenId === "app-container" || screenId === "screen-ending";
    $("status-bar").classList.toggle("hidden", !showStatus);

    if (screenId === "screen-home") {
      renderHome();
      if (!hasShownDrawerHint) {
        hasShownDrawerHint = true;
        const toggleBtn = $("btn-sys-drawer-toggle");
        if (toggleBtn) {
          toggleBtn.classList.remove("is-first-hint");
          void toggleBtn.offsetWidth;
          toggleBtn.classList.add("is-first-hint");
          setTimeout(() => toggleBtn.classList.remove("is-first-hint"), 2100);
        }
      }
    }
    syncOriginRitualBar();
    if (typeof syncPendingQuotaBanner === "function") syncPendingQuotaBanner();
  }

  function openApp(appName) {
    if (!gameState) return;
    if (appName === "anomaly" && !gameState.app0300Unlocked && !gameState.anomalyAppUnlocked) return;
    SoundEngine.playTypingTick();
    if (appName !== "anomaly") {
      stopTerminalCorruptAudio();
    }
    if (appName !== "messages") {
      stopChatVoicePlayback();
    }
    if (appName !== "notes") {
      closeMemoPasscodeModal();
    }

    if (isNightPhase(gameState) && (appName === "feed" || appName === "finance")) {
      showSysModal({
        title: t("modal.interferenceTitle"),
        body: t("modal.interferenceBody"),
        buttons: [{ label: t("modal.gotIt") }]
      });
      return;
    }

    showScreen("app-container");
    document.querySelectorAll(".app-view").forEach((v) => v.classList.remove("active"));
    const view = $(`app-${appName}`);
    if (view) view.classList.add("active");

    if (appName !== "messages") {
      gameState.unreadBadges[appName] = 0;
    }

    if (appName === "messages") renderMessagesList();
    if (appName === "gallery") renderGallery();
    if (appName === "feed") renderFeed();
    if (appName === "finance") renderFinance();
    if (appName === "notes") renderNotes();
    if (appName === "anomaly") { SoundEngine.setAmbient("night0300", Math.max(45, gameState.anomalyLevel)); renderAnomalyTerminal(); }

    renderHomeBadges();
    saveGame();
  }

  /* ========================================================================
     9. 桌面渲染與日程推進控制
     ======================================================================== */
  function renderHome() {
    if (!gameState) return;
    const cityCfg = getLocalizedCityMeta(gameState.player.city);
    const weather = cityCfg.weatherByDay[clamp(gameState.day - 1, 0, 6)];
    const phaseText = (gameState.day >= 7 && !gameState.isEnded && gameState.phase !== "ending")
      ? t("home.dayPhaseFrozen")
      : (isNightPhase(gameState) ? t("home.dayPhaseNight") : t("home.dayPhaseDay"));

    $("home-day-label").textContent = `DAY ${gameState.day} ・ ${phaseText}`;
    $("home-city-weather").textContent = `${cityCfg.name} ・ ${weather}`;
    $("home-objective-text").textContent = localizeDisplayText(gameState.objectiveText);
    $("home-next-0300").textContent = getCountdownTo0300Text();

    const banner = $("home-action-banner");
    if (gameState.pendingQuotaAction) {
      banner.classList.remove("hidden");
      const qLabel = gameState.pendingQuotaAction.type === "day5_dusk"
        ? t("home.pendingQuotaBannerDusk")
        : t("home.pendingQuotaBannerNight", { day: gameState.pendingQuotaAction.day });
      $("home-action-label").textContent = qLabel;
      $("btn-advance-time").textContent = t("home.pendingQuotaBtn");
    } else if (gameState.canAdvance) {
      banner.classList.remove("hidden");
      const rawAdvanceLabel = localizeDisplayText(gameState.advanceLabel || t("home.advanceFallback"));
      $("home-action-label").textContent = rawAdvanceLabel.replace(/Day\s+(\d+)/g, "Day\u00A0$1");
      $("btn-advance-time").textContent = getAdvanceButtonText();
    } else {
      banner.classList.add("hidden");
    }

    renderHomeBadges();
    updateThemeAndStatus();
    if (typeof syncPendingQuotaBanner === "function") syncPendingQuotaBanner();
  }

  function renderHomeBadges() {
    if (!gameState) return;
    const msgUnread = Object.values(gameState.chats).reduce((sum, c) => sum + (c.unread || 0), 0);
    gameState.unreadBadges.messages = msgUnread;
    const maxNotesCount = (gameState.clues ? gameState.clues.length : 0) + (gameState.predictionsLog ? gameState.predictionsLog.length : 0);
    if ((gameState.unreadBadges.notes || 0) > maxNotesCount) {
      gameState.unreadBadges.notes = maxNotesCount;
    }

    Object.keys(gameState.unreadBadges).forEach((app) => {
      const badge = $(`badge-${app}`);
      if (!badge) return;
      const count = gameState.unreadBadges[app] || 0;
      if (count > 0) {
        badge.textContent = app === "anomaly" ? "!" : String(count);
        badge.classList.remove("hidden");
      } else {
        badge.classList.add("hidden");
      }
    });
  }

  function getAdvanceButtonText() {
    if (!gameState) return t("home.advanceBtnContinue");
    if (DEMO_MODE && gameState.day === 2 && gameState.phase === "night" && !gameState.isOriginRoute) {
      return t("demo.title");
    }
    if (gameState.day === 1 && gameState.phase === "night") return t("home.advanceBtnDay1Night");
    if (gameState.day === 1 && gameState.phase === "day") return t("home.advanceBtnDay1Day");
    if (gameState.phase === "day") return t("home.advanceBtnDay");
    if (gameState.phase === "night" && gameState.day < 6) return t("home.advanceBtnNightNext", { nextDay: gameState.day + 1 });
    if (gameState.phase === "night" && gameState.day === 6) return t("home.advanceBtnDay6Night");
    return t("home.advanceBtnContinue");
  }

  /* ========================================================================
     10. 鎖屏演出（02:59 → 03:00）
     ======================================================================== */
  function startLockScreenSequence(notifications, onUnlockTarget = "home") {
    syncGameClock("03:00", { force: true });
    showScreen("screen-lock");
    updateThemeAndStatus();

    const dayIdx = clamp(gameState.day - 1, 0, 6);
    const dayNum = DATA.meta.startDayOfMonth + dayIdx;
    const weekday = getLocalizedWeekday(dayIdx);
    const isEnLock = getLang() === "en";
    $("lock-date").textContent = isEnLock ? `${weekday}, Dec ${dayNum}` : `${DATA.meta.startMonth}月${dayNum}日 ${weekday}`;
    $("lock-date-alt").textContent = isEnLock ? `${weekday}, Dec ${dayNum + 7}` : `${DATA.meta.startMonth}月${dayNum + 7}日 ${weekday}`;
    $("lock-date-alt").classList.toggle("hidden", gameState.day < 5);

    const clockEl = $("lock-clock");
    const notifBox = $("lock-notifications");
    const easterEl = $("lock-realtime-easter-egg");
    const t2Wp = $("lock-t2-wallpaper");
    if (t2Wp) t2Wp.classList.remove("is-active");
    notifBox.innerHTML = "";
    easterEl.classList.add("hidden");

    clockEl.textContent = "02:59";
    clockEl.classList.remove("clock-0300", "clock-tick");
    SoundEngine.stopDrone();

    try { sessionStorage.setItem(SS_ACTIVE_0300_KEY, "1"); } catch (_) {}

    const unlockBtn = $("btn-unlock-phone");
    unlockBtn.disabled = true;
    unlockBtn.style.opacity = "0.4";

    scheduleRunTimer(() => {
      const flash = $("fx-screen-flash");
      flash.classList.remove("active");
      void flash.offsetWidth;
      flash.classList.add("active");

      clockEl.textContent = "03:00";
      clockEl.classList.add("clock-0300", "clock-tick");
      syncGameClock("03:00", { force: true });
      SoundEngine.play0300Chime();
      SoundEngine.playDrone(gameState.anomalyLevel);

      if (t2Wp && gameState && gameState.timeline === "T2" && !gameState.isEnded) {
        t2Wp.classList.remove("is-active");
        void t2Wp.offsetWidth;
        t2Wp.classList.add("is-active");
      }

      // 現實時間 02:00–04:00 彩蛋
      const realHour = new Date().getHours();
      if (realHour >= DATA.meta.realtimeEasterEgg.startHour && realHour < DATA.meta.realtimeEasterEgg.endHour) {
        easterEl.textContent = t("lock.easterEgg");
        easterEl.classList.remove("hidden");
      }

      (notifications || []).forEach((n, idx) => {
        scheduleRunTimer(() => {
          const card = document.createElement("div");
          card.className = "lock-notif-card" + (n.anomaly ? " notif-anomaly" : "");
          card.innerHTML = `
            <div class="lock-notif-head">
              <span class="lock-notif-app"><span class="lock-notif-dot"></span>${n.app === "訊息" ? t("apps.messages") : n.app} ・ ${n.sender === "未知聯絡人（無號碼）" ? t("msg.unknownName") : n.sender}</span>
              <span>${t("common.now")}</span>
            </div>
            <div class="lock-notif-body">${fmt(n.text)}</div>
          `;
          card.addEventListener("click", () => {
            SoundEngine.playTypingTick();
            if (n.app === "03:00" && gameState.anomalyAppUnlocked) {
              openApp("anomaly");
            } else {
              openApp("messages");
              openChatRoom("unknown");
            }
          });
          notifBox.appendChild(card);
        }, idx * 550);
      });

      unlockBtn.disabled = false;
      unlockBtn.style.opacity = "1";
      unlockBtn.onclick = () => {
        SoundEngine.playTypingTick();
        if (onUnlockTarget === "messages") {
          openApp("messages");
        } else {
          showScreen("screen-home");
        }
      };
    }, 1700);
  }

  /* ========================================================================
     11. 電影模式・獨立人物視角遮罩（打字機質感）
     ======================================================================== */
  /**
   * 動態兩層電影模式排程器：
   * - Day 1 / Day 3：從 cinemaNpcSubplots 挑選（透過 localStorage.seenSubplots 避免重複上局看過的片段）
   * - Day 2 / Day 4 / Day 5：依序放出 cinemaIdentityShadows[本局身份] 盲區剪影（0 / 1 / 2）
   */
  function pickDynamicCinemaScene(dayNum) {
    if (!gameState) return null;
    if (!Array.isArray(gameState.usedSubplots)) gameState.usedSubplots = [];
    if (!Array.isArray(gameState.cinemaShownLog)) gameState.cinemaShownLog = [];

    const shadowDays = { 2: 0, 4: 1, 5: 2 };
    if (Object.prototype.hasOwnProperty.call(shadowDays, dayNum)) {
      const idx = shadowDays[dayNum];
      const pool = DATA.cinemaIdentityShadows && DATA.cinemaIdentityShadows[gameState.truth.contactIdentity];
      if (pool && pool[idx]) {
        const scene = pool[idx];
        gameState.cinemaShownLog.push({
          day: dayNum,
          kind: "shadow",
          meta: fmt(scene.meta),
          character: fmt(scene.character)
        });
        return scene;
      }
    }

    const subplots = DATA.cinemaNpcSubplots || [];
    if (subplots.length > 0) {
      let candidates = subplots.filter(
        (s) => !gameState.usedSubplots.includes(s.id) && !(metaState.seenSubplots || []).includes(s.id)
      );
      if (candidates.length === 0) {
        candidates = subplots.filter((s) => !gameState.usedSubplots.includes(s.id));
      }
      if (candidates.length === 0) candidates = subplots;

      const chosen = pickRandom(candidates);
      gameState.usedSubplots.push(chosen.id);
      if (!Array.isArray(metaState.seenSubplots)) metaState.seenSubplots = [];
      if (!metaState.seenSubplots.includes(chosen.id)) {
        metaState.seenSubplots.push(chosen.id);
        if (metaState.seenSubplots.length >= subplots.length - 1) {
          metaState.seenSubplots = [chosen.id];
        }
        saveMeta(metaState);
      }
      gameState.cinemaShownLog.push({
        day: dayNum,
        kind: "subplot",
        meta: fmt(chosen.meta),
        character: fmt(chosen.character)
      });
      return chosen;
    }

    return DATA.days[dayNum] ? DATA.days[dayNum].cinemaScene : null;
  }

  function playCinemaScene(sceneData, onComplete) {
    if (!sceneData || gameState.viewMode !== "cinema") {
      if (typeof onComplete === "function") onComplete();
      return;
    }

    const overlay = $("cinema-overlay");
    $("cinema-meta").textContent = fmt(sceneData.meta);
    $("cinema-character").textContent = fmt(sceneData.character);
    const textEl = $("cinema-text");
    textEl.textContent = "";
    overlay.classList.remove("hidden");

    const fullText = fmt(sceneData.text);
    let idx = 0;
    let finished = false;
    cinemaCallback = onComplete;

    if (cinemaTimer) cancelRunTimer(cinemaTimer);
    cinemaTimer = scheduleRunInterval(() => {
      if (idx < fullText.length) {
        textEl.textContent += fullText[idx++];
        if (idx % 3 === 0) SoundEngine.playTypingTick();
      } else {
        finished = true;
        cancelRunTimer(cinemaTimer);
        cinemaTimer = null;
      }
    }, 34);

    $("btn-cinema-next").onclick = () => {
      SoundEngine.playTypingTick();
      if (!finished) {
        cancelRunTimer(cinemaTimer);
        cinemaTimer = null;
        textEl.textContent = fullText;
        finished = true;
        return;
      }
      overlay.classList.add("hidden");
      const cb = cinemaCallback;
      cinemaCallback = null;
      if (typeof cb === "function") cb();
    };
  }

  /* ========================================================================
     12. 訊息 App 引擎（聊天室、時間同步、壓迫打字延遲、曼德拉竄改偵測）
     ======================================================================== */
  function getChatRuntime(chatId) {
    if (!chatId) return null;
    if (!chatRuntimeState[chatId]) {
      chatRuntimeState[chatId] = {
        typingCount: 0,
        typingVisible: false,
        senderLabel: "",
        serialQueue: [],
        running: false
      };
    }
    return chatRuntimeState[chatId];
  }

  function isChatTyping(chatId) {
    const rt = chatRuntimeState[chatId];
    return Boolean(rt && (rt.typingCount > 0 || rt.running));
  }

  function getDefaultTypingLabel(chatId) {
    if (chatId === "collapse_room") return "ORIGIN_00・沈序 正在輸入";
    if (chatId === "unknown") return "未知聯絡人正在輸入";
    const npc = DATA.npcs && DATA.npcs[chatId];
    return npc ? `${npc.name} 正在輸入` : "對方正在輸入";
  }

  function scrollChatToBottom() {
    const box = $("chat-messages");
    if (!box) return;
    box.scrollTop = box.scrollHeight;
    if (typeof requestAnimationFrame === "function") {
      requestAnimationFrame(() => {
        const cur = $("chat-messages");
        if (cur) cur.scrollTop = cur.scrollHeight;
      });
    }
  }

  function syncTypingIndicatorForCurrentChat() {
    const indicator = $("chat-typing-indicator");
    if (!indicator) return;
    if (!currentChatId) {
      indicator.classList.add("hidden");
      return;
    }
    const rt = chatRuntimeState[currentChatId];
    if (rt && rt.typingCount > 0 && rt.typingVisible) {
      const nameEl = $("typing-sender-name");
      if (nameEl) nameEl.textContent = rt.senderLabel || getDefaultTypingLabel(currentChatId);
      const wasHidden = indicator.classList.contains("hidden");
      indicator.classList.remove("hidden");
      if (wasHidden) scrollChatToBottom();
    } else {
      indicator.classList.add("hidden");
    }
  }

  function runSerialChatTask(chatId, taskFn) {
    const rt = getChatRuntime(chatId);
    if (!rt) return;
    const taskRunId = runSessionId;
    rt.serialQueue.push(taskFn);
    if (rt.running) return;
    rt.running = true;

    const next = () => {
      if (taskRunId !== runSessionId || !gameState) {
        rt.serialQueue = [];
        rt.running = false;
        if (taskRunId === runSessionId) syncTypingIndicatorForCurrentChat();
        return;
      }
      if (rt.serialQueue.length === 0) {
        rt.running = false;
        syncTypingIndicatorForCurrentChat();
        flushChatSceneQueue(chatId);
        return;
      }
      const fn = rt.serialQueue.shift();
      let finished = false;
      const done = () => {
        if (finished) return;
        finished = true;
        next();
      };
      try {
        fn(done);
      } catch (_) {
        done();
      }
    };
    next();
  }

  function getPhaseGroup(st) {
    return isNightPhase(st) ? "night" : "day";
  }

  function resolveMonotonicMessageTime(chat, rawTime, curDay, curPhaseGroup) {
    if (gameState && gameState.day >= 7 && gameState.phase === "0300") return "03:00";
    if (!chat || !Array.isArray(chat.messages)) return rawTime;
    let prevMsg = null;
    for (let i = chat.messages.length - 1; i >= 0; i--) {
      const m = chat.messages[i];
      if (m && m.sender !== "system" && m.time) {
        prevMsg = m;
        break;
      }
    }
    if (!prevMsg) return rawTime;
    const prevDay = typeof prevMsg.day === "number"
      ? prevMsg.day
      : (parseInt((chat.lastDayTag || "").replace("DAY_", ""), 10) || curDay);
    const prevPhaseGroup = prevMsg.phaseGroup || ((parseTimeToMinutes(prevMsg.time) || 0) < 240 ? "night" : "day");
    if (prevDay === curDay && prevPhaseGroup === curPhaseGroup) {
      const prevMins = parseTimeToMinutes(prevMsg.time);
      const curMins = parseTimeToMinutes(rawTime);
      if (prevMins !== null && curMins !== null && curMins <= prevMins) {
        const cap = curPhaseGroup === "night" ? 239 : 1439;
        return formatMinutesToTime(Math.min(prevMins + 1, cap));
      }
    }
    return rawTime;
  }

  function formatContactListTime(chat, fallbackTime = "") {
    if (!chat || !Array.isArray(chat.messages) || chat.messages.length === 0) return fallbackTime;
    let last = null;
    for (let i = chat.messages.length - 1; i >= 0; i--) {
      if (chat.messages[i] && chat.messages[i].sender !== "system") {
        last = chat.messages[i];
        break;
      }
    }
    if (!last) last = chat.messages[chat.messages.length - 1];
    if (!last || !last.time) return fallbackTime;
    const msgDay = typeof last.day === "number"
      ? last.day
      : (parseInt((chat.lastDayTag || "").replace("DAY_", ""), 10) || (gameState ? gameState.day : 1));
    if (gameState && msgDay < gameState.day) {
      return `Day ${msgDay} · ${last.time}`;
    }
    return last.time;
  }

  function pushMessage(chatId, msg, { skipUnread = false } = {}) {
    const chat = gameState.chats[chatId];
    if (!chat) return;

    const curDay = gameState.day || 1;
    const curPhaseGroup = getPhaseGroup(gameState);
    const curDayTag = `DAY_${curDay}`;
    let msgTime = msg.time || gameState.currentTime || (curPhaseGroup === "night" ? "03:00" : "08:30");

    // 聊天室跨日／跨時段分隔線 + 單調遞增時間戳
    if (msg.sender !== "system") {
      if (chat.lastDayTag && chat.lastDayTag !== curDayTag) {
        const dNum = DATA.meta.startDayOfMonth + (curDay - 1);
        chat.messages.push({
          id: "div_" + curDay + "_" + chatId,
          sender: "system",
          text: `── Day ${curDay} ・ ${DATA.meta.startMonth}/${String(dNum).padStart(2, "0")} ──`,
          time: msgTime,
          day: curDay,
          phaseGroup: curPhaseGroup,
          read: true,
          recalled: false,
          altered: false
        });
      } else if (chat.lastDayTag === curDayTag && chat.lastPhaseGroup === "day" && curPhaseGroup === "night") {
        chat.messages.push({
          id: "div_" + curDay + "_n_" + chatId,
          sender: "system",
          text: `── Day ${curDay} ・ 凌晨 03:00 ──`,
          time: "03:00",
          day: curDay,
          phaseGroup: "night",
          read: true,
          recalled: false,
          altered: false
        });
      }
      msgTime = resolveMonotonicMessageTime(chat, msgTime, curDay, curPhaseGroup);
      syncGameClock(msgTime);
      chat.lastDayTag = curDayTag;
      chat.lastPhaseGroup = curPhaseGroup;
    }

    chat.messages.push({
      id: msg.id || ("m_" + Date.now() + "_" + Math.random().toString(36).slice(2, 6)),
      sender: msg.sender || "incoming",
      type: msg.type || "text",
      text: msg.text,
      time: msgTime,
      day: curDay,
      phaseGroup: curPhaseGroup,
      read: msg.read !== undefined ? msg.read : true,
      recalled: Boolean(msg.recalled),
      altered: Boolean(msg.altered),
      photoId: msg.photoId || null,
      voice: msg.voice ? { ...msg.voice } : null,
      ngPlusHighlight: Boolean(msg.ngPlusHighlight),
      ngBadge: msg.ngBadge || ""
    });
    if (!skipUnread && msg.sender === "incoming" && currentChatId !== chatId) {
      chat.unread = (chat.unread || 0) + 1;
    }
    renderHomeBadges();
  }

  function renderMessagesList() {
    clearAllRetractTimers();
    clearAllPhaseTimers({ keepRitual: true });
    if (activeVoiceMsgId) stopChatVoicePlayback();
    $("msg-list-view").classList.add("active");
    $("msg-chat-view").classList.remove("active");
    currentChatId = null;
    syncTypingIndicatorForCurrentChat();

    const pinnedBox = $("msg-pinned-list");
    const normalBox = $("msg-normal-list");
    pinnedBox.innerHTML = "";
    normalBox.innerHTML = "";

    const totalUnread = Object.values(gameState.chats).reduce((s, c) => s + (c.unread || 0), 0);
    $("msg-total-unread").textContent = totalUnread > 0 ? t("msg.unreadCount", { n: totalUnread }) : "";

    if (gameState.isOriginRoute && gameState.chats.collapse_room) {
      const cChat = gameState.chats.collapse_room;
      const cLast = cChat.messages[cChat.messages.length - 1];
      const crCfg = DATA.originCollapseRoom || {};
      const cItem = document.createElement("button");
      cItem.type = "button";
      cItem.className = "contact-item contact-collapse";
      cItem.innerHTML = `
        <span class="contact-avatar">00</span>
        <span class="contact-body">
          <span class="contact-top">
            <span class="contact-name">${crCfg.roomTitle || "[03:00_COLLAPSE_ROOM]"}</span>
            <span class="contact-time">${formatContactListTime(cChat, "03:00")}</span>
          </span>
          <span class="contact-preview">${cLast ? formatContactPreviewText(cLast) : "所有頻道正在強行坍縮匯流・點擊進入"}</span>
        </span>
        ${cChat.unread > 0 ? `<span class="contact-unread">${cChat.unread}</span>` : ""}
      `;
      cItem.addEventListener("click", () => openChatRoom("collapse_room"));
      pinnedBox.appendChild(cItem);
    }

    // 置頂未知聯絡人
    const uChat = gameState.chats.unknown;
    const uLast = uChat.messages[uChat.messages.length - 1];
    const uItem = document.createElement("button");
    uItem.type = "button";
    uItem.className = "contact-item contact-unknown";
    uItem.innerHTML = `
      <span class="contact-avatar">?</span>
      <span class="contact-body">
        <span class="contact-top">
          <span class="contact-name">${t("msg.unknownName")}</span>
          <span class="contact-time">${formatContactListTime(uChat, "03:00")}</span>
        </span>
        <span class="contact-preview">${uLast ? localizeDisplayText(formatContactPreviewText(uLast)) : t("msg.unknownEmpty")}</span>
      </span>
      ${uChat.unread > 0 ? `<span class="contact-unread">${uChat.unread}</span>` : ""}
    `;
    uItem.addEventListener("click", () => openChatRoom("unknown"));
    pinnedBox.appendChild(uItem);

    // 六位日常聯絡人（林知夏、阿念、周予安、許嘉言、顧沉、宋清霧）
    ALL_NPC_IDS.forEach((id) => {
      const npcMeta = DATA.npcs[id];
      const chat = gameState.chats[id];
      const last = chat.messages[chat.messages.length - 1];
      const item = document.createElement("button");
      item.type = "button";
      item.className = "contact-item";
      item.innerHTML = `
        <span class="contact-avatar"></span>
        <span class="contact-body">
          <span class="contact-top">
            <span class="contact-name">${getLocalizedNpcName(id)}</span>
            <span class="contact-time">${formatContactListTime(chat, "")}</span>
          </span>
          <span class="contact-preview">${last ? localizeDisplayText(formatContactPreviewText(last)) : t("msg.normalEmpty")}</span>
        </span>
        ${chat.unread > 0 ? `<span class="contact-unread">${chat.unread}</span>` : ""}
      `;
      const cAv = item.querySelector(".contact-avatar");
      if (cAv) AvatarAssets.populate(cAv, id, npcMeta.avatarChar);
      item.addEventListener("click", () => openChatRoom(id));
      normalBox.appendChild(item);
    });
  }

  function queueRetractSlip(chatId, slipObj) {
    if (!gameState || !slipObj) return;
    // 全場 7 日上限最多只觸發 1 次閃現撤回
    if (gameState.flags && gameState.flags.retractSlipBudgetUsed) return;
    if (gameState.flags) gameState.flags.retractSlipBudgetUsed = true;
    if (!gameState.pendingRetractSlips) gameState.pendingRetractSlips = {};
    gameState.pendingRetractSlips[chatId] = {
      slip: fmt(slipObj.slip),
      coverUp: fmt(slipObj.coverUp),
      triggered: false
    };
  }

  function maybeTriggerRetractSlip(chatId) {
    if (!gameState || !gameState.pendingRetractSlips) return;
    const pending = gameState.pendingRetractSlips[chatId];
    if (!pending || pending.triggered) return;
    if (currentChatId !== chatId) return;

    pending.triggered = true;
    saveGame();

    runSerialChatTask(chatId, (done) => {
      let aborted = false;
      const typingId = "retract_typing_" + Date.now();
      const slipMsgId = "retract_slip_" + Date.now();
      const chat = gameState && gameState.chats[chatId];
      if (!chat) {
        done();
        return;
      }

      const rt = getChatRuntime(chatId);
      rt.typingCount += 1;
      rt.typingVisible = true;
      rt.senderLabel = getDefaultTypingLabel(chatId);
      syncTypingIndicatorForCurrentChat();

      const cleanupAndRelease = () => {
        if (aborted) return;
        aborted = true;
        const el = document.getElementById(typingId);
        if (el) el.remove();
        rt.typingCount = Math.max(0, rt.typingCount - 1);
        rt.typingVisible = rt.typingCount > 0;
        syncTypingIndicatorForCurrentChat();
        done();
      };
      activeRetractCancelers.push(cleanupAndRelease);

      // 步驟 1：顯示「對方正在輸入中...」2 秒
      const box = $("chat-messages");
      if (box && currentChatId === chatId) {
        const row = document.createElement("div");
        row.id = typingId;
        row.className = "msg-row system";
        row.innerHTML = '<div class="msg-bubble retracted-msg">對方正在輸入中…</div>';
        box.appendChild(row);
        scrollChatToBottom();
      }

      const t1 = scheduleRunTimer(() => {
        if (aborted || !gameState || currentChatId !== chatId) {
          cleanupAndRelease();
          return;
        }
        const el = document.getElementById(typingId);
        if (el) el.remove();

        // 步驟 2：彈出高張力真話停留 1 秒
        const slipDay = gameState.day || 1;
        const slipPhaseGroup = getPhaseGroup(gameState);
        const slipTime = resolveMonotonicMessageTime(chat, gameState.currentTime || "03:00", slipDay, slipPhaseGroup);
        const slipMsg = {
          id: slipMsgId,
          sender: "incoming",
          text: pending.slip,
          time: slipTime,
          day: slipDay,
          phaseGroup: slipPhaseGroup,
          flashSecret: true,
          retracted: false
        };
        chat.messages.push(slipMsg);
        if (chatId === "unknown") SoundEngine.playMsgUnknown();
        else SoundEngine.playMsgNormal();
        renderChatMessages(chatId);

        // 步驟 3：僅停留 1000ms（1 秒）立刻閃撤為灰字，營造一閃即逝的詭異感
        const t2 = scheduleRunTimer(() => {
          if (aborted || !gameState) {
            cleanupAndRelease();
            return;
          }
          const target = chat.messages.find((m) => m.id === slipMsgId);
          if (target) {
            target.text = "對方已撤回一則訊息";
            target.flashSecret = false;
            target.retracted = true;
          }
          SoundEngine.playGlitchNoise(0.14);
          if (currentChatId === chatId) renderChatMessages(chatId);
          saveGame();

          // 步驟 4：0.9 秒後補上一句敷衍解釋
          const t3 = scheduleRunTimer(() => {
            if (aborted || !gameState) {
              cleanupAndRelease();
              return;
            }
            pushMessage(chatId, { sender: "incoming", text: pending.coverUp, time: gameState.currentTime || "03:00" });
            if (currentChatId === chatId) renderChatMessages(chatId);
            saveGame();
            activeRetractCancelers = activeRetractCancelers.filter((fn) => fn !== cleanupAndRelease);
            cleanupAndRelease();
          }, 900);
          activeRetractTimers.push(t3);
        }, 1000);
        activeRetractTimers.push(t2);
      }, 2000);
      activeRetractTimers.push(t1);
    });
  }

  function triggerCollapseRoomCascade() {
    if (!gameState || !gameState.chats || !gameState.chats.collapse_room) return;
    const chat = gameState.chats.collapse_room;
    const list = (DATA.originCollapseRoom && DATA.originCollapseRoom.messages) || [];
    if (!list.length) return;
    if (chat.stage === "done") return;

    chat.stage = "streaming";
    let idx = typeof chat.cascadeIndex === "number" ? chat.cascadeIndex : 0;

    const enqueueEndChoices = () => {
      chat.stage = "done";
      const ns6 = DATA.originRoute && DATA.originRoute.nightScripts && DATA.originRoute.nightScripts[6];
      if (ns6 && ns6.deepChoices && chat.pendingOptions.length === 0) {
        enqueueChatScene("collapse_room", {
          messages: [],
          options: ns6.deepChoices.map((c) => ({
            id: c.id,
            label: c.label,
            playerText: c.label,
            replyText: c.reply,
            kind: "origin_d6_deep",
            isFormal: true
          })),
          priority: "high"
        });
      }
      saveGame();
    };

    if (idx >= list.length) {
      enqueueEndChoices();
      return;
    }

    const pushStep = () => {
      if (!gameState || currentChatId !== "collapse_room") return;
      const item = list[idx];
      if (!item) {
        enqueueEndChoices();
        return;
      }
      chat.messages.push({
        id: "cr_" + idx,
        sender: item.tone === "sys" ? "system" : "incoming",
        speakerId: item.speakerId,
        speakerName: item.speakerName,
        speakerTag: item.speakerTag,
        tone: item.tone,
        text: fmt(item.text),
        time: "03:00"
      });
      chat.cascadeIndex = idx + 1;
      idx += 1;
      if (item.tone === "origin" || item.tone === "shadow") SoundEngine.playMsgUnknown();
      else SoundEngine.playMsgNormal();
      renderChatMessages("collapse_room");
      saveGame();

      if (idx >= list.length) {
        enqueueEndChoices();
      } else {
        const t = scheduleRunTimer(pushStep, 900);
        activeCollapseTimers.push(t);
      }
    };

    const tStart = scheduleRunTimer(pushStep, idx === 0 ? 450 : 600);
    activeCollapseTimers.push(tStart);
  }

  function openChatRoomHeaderOnly(chatId) {
    const isUnknown = chatId === "unknown";
    const isCollapse = chatId === "collapse_room";
    const crCfg = DATA.originCollapseRoom || {};
    $("chat-contact-name").textContent = isCollapse
      ? (crCfg.roomTitle || "[03:00_COLLAPSE_ROOM]")
      : (isUnknown ? t("msg.unknownName") : getLocalizedNpcName(chatId));
    $("chat-contact-status").textContent = isCollapse
      ? (crCfg.roomSubtitle || "多線訊號坍塌連線・不可退出")
      : (isUnknown
        ? (isNightPhase(gameState) ? t("msg.unknownStatusNight") : t("msg.unknownStatusDay"))
        : getLocalizedNpcRole(chatId));
  }

  function openChatRoom(chatId) {
    clearAllRetractTimers();
    clearAllPhaseTimers({ keepRitual: true });
    if (activeVoiceMsgId) stopChatVoicePlayback();
    SoundEngine.playTypingTick();
    currentChatId = chatId;
    const chat = gameState.chats[chatId];
    if (!chat) return;
    chat.unread = 0;
    renderHomeBadges();

    $("msg-list-view").classList.remove("active");
    $("msg-chat-view").classList.add("active");

    const isUnknown = chatId === "unknown";
    const isCollapse = chatId === "collapse_room";
    const crCfg = DATA.originCollapseRoom || {};
    const headerAv = $("chat-header-avatar");
    if (headerAv) {
      headerAv.className = "chat-header-avatar";
      headerAv.innerHTML = "";
      if (isCollapse) {
        headerAv.classList.add("avatar-unknown");
        headerAv.textContent = "00";
      } else if (isUnknown) {
        headerAv.classList.add("avatar-unknown");
        headerAv.textContent = "?";
      } else if (DATA.npcs[chatId]) {
        AvatarAssets.populate(headerAv, chatId, DATA.npcs[chatId].avatarChar);
      }
    }
    openChatRoomHeaderOnly(chatId);

    const qBar = $("chat-question-bar");
    if (isUnknown && gameState.phase === "night" && gameState.day <= 6) {
      qBar.classList.remove("hidden");
      qBar.classList.toggle("quota-used", gameState.dailyQuestionLeft <= 0);
      $("question-quota-count").textContent = `${gameState.dailyQuestionLeft} / 1`;
    } else {
      qBar.classList.add("hidden");
    }

    $("btn-chat-profile").onclick = () => {
      if (isCollapse) {
        showSysModal({
          title: crCfg.roomTitle || "[03:00_COLLAPSE_ROOM]",
          body: "ORIGIN_00・沈序強制合併的跨時間線崩壞討論串。\n所有 03:00 殘影頻道與六位現實聯絡人正在同一空間直面三年前 03:00–03:18 的真相。",
          danger: true,
          buttons: [{ label: "關閉" }]
        });
      } else if (isUnknown) {
        showSysModal({
          title: t("msg.unknownShort"),
          body: t("msg.unknownProfileBody"),
          danger: true,
          buttons: [{ label: t("common.close") }]
        });
      } else {
        const loc = getLocalePack();
        const relLabel = (loc && loc.relationships && loc.relationships[gameState.player.relationship])
          || (DATA.meta.relationshipLabels[gameState.player.relationship] || DATA.meta.relationshipLabels.single).label;
        const locRole = getLocalizedNpcRole(chatId);
        const subtitle = (chatId === "lin_zhixia" && gameState.player.relationship && gameState.player.relationship !== "single")
          ? `${locRole}｜${relLabel}`
          : locRole;
        showSysModal({
          title: getLocalizedNpcName(chatId),
          body: `${subtitle}\n\n${t("msg.profileNoteLabel")}${getLocalizedNpcBio(chatId)}`,
          buttons: [{ label: t("common.close") }]
        });
      }
    };

    syncTypingIndicatorForCurrentChat();
    renderChatMessages(chatId);
    renderChatOptions(chatId);
    scrollChatToBottom();
    maybeTriggerRetractSlip(chatId);

    if (isCollapse) {
      triggerCollapseRoomCascade();
    } else {
      const ghostTyped = maybePlayGhostTyping(chatId);
      if (!isUnknown && !ghostTyped) {
        maybePlayGhostDraft(chatId);
        maybePlayRevelationDraft(chatId);
      }
    }

    if (isUnknown && gameState.silentMutated && !gameState.flags.discoveredMandela) {
      const box = $("chat-messages");
      const checkScroll = () => {
        if (box.scrollTop < 120 && !gameState.flags.discoveredMandela) {
          triggerMandelaDiscovered();
          box.removeEventListener("scroll", checkScroll);
        }
      };
      box.addEventListener("scroll", checkScroll);
      if (box.scrollHeight <= box.clientHeight + 160) {
        scheduleRunTimer(() => {
          if (currentChatId === "unknown" && !gameState.flags.discoveredMandela) {
            triggerMandelaDiscovered();
          }
        }, 1800);
      }
    }

    saveGame();
  }

  function appendFormattedChatText(container, text) {
    const raw = String(text == null ? "" : text);
    const re = /\*\*([^*]+)\*\*/g;
    let lastIdx = 0;
    let match;
    while ((match = re.exec(raw)) !== null) {
      if (match.index > lastIdx) {
        container.appendChild(document.createTextNode(raw.slice(lastIdx, match.index)));
      }
      const strong = document.createElement("strong");
      strong.textContent = match[1];
      container.appendChild(strong);
      lastIdx = re.lastIndex;
    }
    if (lastIdx < raw.length) {
      container.appendChild(document.createTextNode(raw.slice(lastIdx)));
    }
  }

  function formatVoiceSec(sec) {
    const s = Math.max(0, Math.round(sec || 0));
    const m = Math.floor(s / 60);
    const r = s % 60;
    return `${m}:${String(r).padStart(2, "0")}`;
  }

  function buildVoiceMessage(key, time) {
    const vn = DATA.voiceNotes && DATA.voiceNotes[key];
    if (!vn) return null;
    return {
      id: `voice_${vn.id}_${key}`,
      sender: "incoming",
      type: "voice",
      text: `[語音訊息 ${vn.durationLabel || formatVoiceSec(vn.durationSec)}]`,
      time: time || (gameState ? gameState.currentTime : "03:00"),
      voice: { ...vn }
    };
  }

  function formatContactPreviewText(msg) {
    if (!msg) return "";
    if (msg.type === "voice" && msg.voice) {
      return `[語音訊息 ${msg.voice.durationLabel || formatVoiceSec(msg.voice.durationSec)}]`;
    }
    return String(msg.text || "").replace(/\*\*([^*]+)\*\*/g, "$1");
  }

  function updateVoiceBubbleDOM(msgId, { playing = false, progress = 0, mode = "" } = {}) {
    if (typeof document === "undefined" || !document.querySelectorAll) return;
    const nodes = document.querySelectorAll(`[data-voice-msg-id="${msgId}"]`);
    nodes.forEach((bubble) => {
      bubble.classList.toggle("is-playing", Boolean(playing));
      const iconPlay = bubble.querySelector(".voice-icon-play");
      const iconPause = bubble.querySelector(".voice-icon-pause");
      if (iconPlay) iconPlay.classList.toggle("hidden", Boolean(playing));
      if (iconPause) iconPause.classList.toggle("hidden", !playing);
      const bars = bubble.querySelectorAll(".voice-bar");
      const litCount = playing || progress > 0 ? Math.max(progress > 0 ? 1 : 0, Math.round(progress * bars.length)) : 0;
      bars.forEach((bar, i) => {
        bar.classList.toggle("is-played", i < litCount);
        bar.classList.toggle("is-active", Boolean(playing) && i >= litCount - 2 && i <= litCount + 1);
      });
      const durEl = bubble.querySelector(".voice-duration");
      if (durEl) {
        const total = parseFloat(bubble.dataset.voiceDuration || "5") || 5;
        durEl.textContent = playing && progress > 0
          ? formatVoiceSec(total * progress)
          : (bubble.dataset.voiceLabel || formatVoiceSec(total));
      }
      const modeTag = bubble.querySelector(".voice-mode-tag");
      if (modeTag && mode) {
        modeTag.textContent = mode === "mp3" ? "HD AUDIO" : "SYNTH VOICE";
      }
    });
  }

  function stopChatVoicePlayback() {
    const prevId = activeVoiceMsgId;
    activeVoiceMsgId = null;
    SoundEngine.stopVoicePlayback();
    if (prevId) {
      updateVoiceBubbleDOM(prevId, { playing: false, progress: 0 });
    }
  }

  function toggleChatVoicePlayback(msg) {
    if (!msg || !msg.voice) return;
    if (activeVoiceMsgId === msg.id) {
      stopChatVoicePlayback();
      return;
    }
    stopChatVoicePlayback();
    activeVoiceMsgId = msg.id;
    const v = msg.voice;
    updateVoiceBubbleDOM(msg.id, { playing: true, progress: 0 });

    if (v.fallbackProfile === "hospital_ecg") {
      SoundEngine.setAmbient("hospital");
    }

    SoundEngine.playVoiceAsset({
      id: msg.id,
      src: v.audioFile,
      fallbackProfile: v.fallbackProfile,
      durationSec: v.durationSec || 5,
      onMode: (mode) => {
        if (activeVoiceMsgId === msg.id) {
          updateVoiceBubbleDOM(msg.id, { playing: true, progress: 0.02, mode });
        }
      },
      onProgress: (ratio) => {
        if (activeVoiceMsgId === msg.id) {
          updateVoiceBubbleDOM(msg.id, { playing: true, progress: ratio });
        }
      },
      onEnd: () => {
        if (activeVoiceMsgId === msg.id) {
          activeVoiceMsgId = null;
        }
        updateVoiceBubbleDOM(msg.id, { playing: false, progress: 1 });
        if (v.fallbackProfile === "hospital_ecg" && gameState && gameState.phase === "day") {
          SoundEngine.setAmbient("off");
        }
        if (v.clueId) {
          addClue(v.clueId, v.clueTitle || "語音異常線索", v.clueText || v.transcript);
          saveGame();
        }
      }
    });
  }

  function renderChatMessages(chatId) {
    const chat = gameState.chats[chatId];
    const box = $("chat-messages");
    if (!chat || !box) return;
    box.innerHTML = "";
    chat.messages.forEach((m) => {
      const row = document.createElement("div");
      row.className = `msg-row ${m.sender}` + (m.speakerName ? " collapse-item" : "");
      if (m.type === "voice" && m.voice) {
        const v = m.voice;
        const isAnomVoice = chatId === "unknown" || v.fallbackProfile === "door_knock";
        const isPlaying = activeVoiceMsgId === m.id;
        const isExpanded = expandedVoiceIds.has(m.id);

        const vb = document.createElement("div");
        vb.className = "msg-voice-bubble" + (isAnomVoice ? " voice-anomaly" : "") + (isPlaying ? " is-playing" : "");
        vb.dataset.voiceMsgId = m.id;
        vb.dataset.voiceDuration = String(v.durationSec || 5);
        vb.dataset.voiceLabel = v.durationLabel || formatVoiceSec(v.durationSec || 5);

        const mainRow = document.createElement("div");
        mainRow.className = "voice-main-row";

        const playBtn = document.createElement("button");
        playBtn.type = "button";
        playBtn.className = "voice-play-btn";
        playBtn.setAttribute("aria-label", "播放或暫停語音訊息");
        playBtn.innerHTML = `
          <svg class="voice-icon-play${isPlaying ? " hidden" : ""}" viewBox="0 0 24 24" width="14" height="14" fill="currentColor" aria-hidden="true"><polygon points="6 4 20 12 6 20 6 4"></polygon></svg>
          <svg class="voice-icon-pause${isPlaying ? "" : " hidden"}" viewBox="0 0 24 24" width="14" height="14" fill="currentColor" aria-hidden="true"><rect x="6" y="4" width="4" height="16"></rect><rect x="14" y="4" width="4" height="16"></rect></svg>
        `;
        playBtn.addEventListener("click", () => {
          SoundEngine.unlock();
          toggleChatVoicePlayback(m);
        });

        const barsWrap = document.createElement("div");
        barsWrap.className = "voice-wave-bars";
        barsWrap.setAttribute("aria-hidden", "true");
        const barHeights = [26, 42, 68, 52, 86, 60, 38, 74, 92, 66, 48, 82, 54, 70, 34, 62, 44, 28];
        barHeights.forEach((pct, idx) => {
          const bar = document.createElement("span");
          bar.className = "voice-bar";
          bar.style.height = `${pct}%`;
          if (isAnomVoice && idx >= 13) bar.style.height = `${Math.min(96, pct + 22)}%`;
          barsWrap.appendChild(bar);
        });

        const durEl = document.createElement("span");
        durEl.className = "voice-duration";
        durEl.textContent = v.durationLabel || formatVoiceSec(v.durationSec || 5);

        mainRow.appendChild(playBtn);
        mainRow.appendChild(barsWrap);
        mainRow.appendChild(durEl);
        vb.appendChild(mainRow);

        const subRow = document.createElement("div");
        subRow.className = "voice-sub-row";

        const trBtn = document.createElement("button");
        trBtn.type = "button";
        trBtn.className = "voice-transcript-btn";
        trBtn.textContent = isExpanded ? "收起語音轉文字" : "查看語音轉文字";

        const modeTag = document.createElement("span");
        modeTag.className = "voice-mode-tag";
        modeTag.textContent = "VOICE NOTE";

        const trBox = document.createElement("div");
        trBox.className = "voice-transcript-box" + (isExpanded ? "" : " hidden");
        if (v.ambientHint) {
          const amb = document.createElement("span");
          amb.className = "voice-ambient-hint";
          amb.textContent = v.ambientHint;
          trBox.appendChild(amb);
        }
        trBox.appendChild(document.createTextNode(fmt(v.transcript || "")));

        trBtn.addEventListener("click", () => {
          SoundEngine.playTypingTick();
          if (expandedVoiceIds.has(m.id)) {
            expandedVoiceIds.delete(m.id);
            trBox.classList.add("hidden");
            trBtn.textContent = "查看語音轉文字";
          } else {
            expandedVoiceIds.add(m.id);
            trBox.classList.remove("hidden");
            trBtn.textContent = "收起語音轉文字";
            if (v.clueId) {
              addClue(v.clueId, v.clueTitle || "語音異常線索", v.clueText || v.transcript);
              saveGame();
            }
          }
          if (currentChatId === chatId) scrollChatToBottom();
        });

        subRow.appendChild(trBtn);
        subRow.appendChild(modeTag);
        vb.appendChild(subRow);
        vb.appendChild(trBox);
        row.appendChild(vb);
      } else if (m.photoId) {
        const photo = gameState.photos.find((p) => p.id === m.photoId);
        if (photo) {
          const isAnom = photo.category === "anomaly";
          const cardBtn = document.createElement("button");
          cardBtn.type = "button";
          cardBtn.className = "chat-photo-bubble" + (isAnom ? " photo-anomaly" : "");
          const stage = document.createElement("div");
          stage.className = "photo-stage";
          const img = document.createElement("img");
          img.className = "gallery-photo-img";
          img.alt = photo.title;
          img.addEventListener("load", () => {
            if (currentChatId === chatId) scrollChatToBottom();
          });
          const fb = document.createElement("div");
          fb.className = "photo-fallback-film hidden";
          fb.innerHTML = `<div class="film-sprockets"></div><span class="film-code">${isAnom ? "FILM_0300" : "PHOTO"}</span><span class="film-note">${PhotoAssets.getFallbackNote(photo)}</span>`;
          stage.appendChild(img);
          stage.appendChild(fb);
          stage.insertAdjacentHTML("beforeend", '<div class="photo-fx-grain"></div><div class="photo-fx-vignette"></div>');
          PhotoAssets.bindImage(img, fb, null, photo);
          cardBtn.appendChild(stage);
          if (m.text) {
            const cap = document.createElement("div");
            cap.className = "chat-photo-caption";
            cap.textContent = localizeDisplayText(m.text);
            cardBtn.appendChild(cap);
          }
          cardBtn.addEventListener("click", () => openLightbox(photo.id));
          row.appendChild(cardBtn);
        }
      } else {
        if (m.speakerName) {
          const spHead = document.createElement("div");
          spHead.className = `msg-speaker-head tone-${m.tone || "ally"}`;
          const spName = document.createElement("span");
          spName.textContent = m.speakerName;
          spHead.appendChild(spName);
          if (m.speakerTag) {
            const spTag = document.createElement("span");
            spTag.className = "msg-speaker-tag";
            spTag.textContent = m.speakerTag;
            spHead.appendChild(spTag);
          }
          row.appendChild(spHead);
        }
        const bubbleCls = "msg-bubble" + (m.recalled ? " msg-recalled" : "") + (m.altered ? " msg-altered" : "") + (m.flashSecret ? " flash-secret" : "") + (m.retracted ? " retracted-msg" : "") + (m.ngPlusHighlight ? " ng-plus-highlight" : "");
        const bubbleEl = document.createElement("div");
        bubbleEl.className = bubbleCls;
        if (m.ngPlusHighlight && m.ngBadge) {
          const badgeEl = document.createElement("span");
          badgeEl.className = "msg-ng-badge";
          badgeEl.textContent = m.ngBadge;
          bubbleEl.appendChild(badgeEl);
          const txtEl = document.createElement("div");
          appendFormattedChatText(txtEl, localizeDisplayText(m.text));
          bubbleEl.appendChild(txtEl);
        } else {
          appendFormattedChatText(bubbleEl, localizeDisplayText(m.text));
        }
        row.appendChild(bubbleEl);
        if (m.revelationShadow) {
          const revEl = document.createElement("div");
          revEl.className = "msg-revelation-shadow";
          revEl.textContent = m.revelationShadow;
          row.appendChild(revEl);
        }
      }

      if (m.sender === "incoming" || m.sender === "outgoing") {
        const meta = document.createElement("div");
        meta.className = "msg-meta";
        meta.innerHTML = `<span>${m.time}</span>` + (m.sender === "outgoing" && m.read ? `<span class="msg-read">已讀</span>` : "");
        row.appendChild(meta);
      }
      box.appendChild(row);
    });
    scrollChatToBottom();
  }

  /**
   * 原子化場景封包佇列（sceneQueue）：確保同一聊天室同一時間只顯示當前對話對應的訊息與選項，
   * 嚴禁下一事件的訊息提前插隊蓋過未回覆的舊選項。
   */
  function enqueueChatScene(chatId, { messages = [], options = [], priority = "normal", tag = null, onEnterMeta = null, onEnter = null } = {}) {
    const chat = gameState && gameState.chats[chatId];
    if (!chat) return;
    if (!Array.isArray(chat.pendingOptions)) chat.pendingOptions = [];
    if (!Array.isArray(chat.sceneQueue)) chat.sceneQueue = [];

    const packet = {
      id: "sc_" + Date.now() + "_" + Math.random().toString(36).slice(2, 6),
      messages: Array.isArray(messages) ? messages.map((m) => ({ ...m })) : [],
      options: Array.isArray(options) ? options.slice() : [],
      priority: priority === "high" ? "high" : "normal",
      tag: tag || null,
      onEnterMeta: onEnterMeta ? { ...onEnterMeta } : null,
      _unreadCounted: false
    };

    if (packet.messages.length === 0 && packet.options.length === 0 && !packet.onEnterMeta) {
      if (typeof onEnter === "function") onEnter();
      return;
    }

    if (chat.pendingOptions.length === 0 && !isChatTyping(chatId) && chat.sceneQueue.length === 0) {
      deliverChatScene(chatId, packet, onEnter);
      return;
    }

    if (packet.priority === "high") {
      chat.sceneQueue.unshift(packet);
    } else {
      chat.sceneQueue.push(packet);
    }
    if (currentChatId !== chatId) {
      const incomingCount = packet.messages.filter((m) => m.sender === "incoming" || !m.sender).length;
      if (incomingCount > 0) {
        chat.unread = (chat.unread || 0) + incomingCount;
        packet._unreadCounted = true;
        renderHomeBadges();
      }
    }
  }

  function deliverChatScene(chatId, packet, onEnter = null) {
    const chat = gameState && gameState.chats[chatId];
    if (!chat || !packet) return;

    if (packet.onEnterMeta) {
      if (packet.onEnterMeta.clockTime) syncGameClock(packet.onEnterMeta.clockTime);
      if (packet.onEnterMeta.unlockPhoto && packet.onEnterMeta.unlockPhoto.sceneKey) {
        unlockExtraPhoto(packet.onEnterMeta.unlockPhoto.sceneKey);
      }
      if (packet.onEnterMeta.toast) {
        showToast(
          packet.onEnterMeta.toast.title || "訊息",
          packet.onEnterMeta.toast.body || "",
          Boolean(packet.onEnterMeta.toast.anomaly)
        );
      }
    }

    (packet.messages || []).forEach((m) => {
      pushMessage(chatId, m, { skipUnread: Boolean(packet._unreadCounted) });
    });

    if (Array.isArray(packet.options) && packet.options.length > 0) {
      chat.pendingOptions = packet.options.slice();
    }

    if (typeof onEnter === "function") {
      try { onEnter(); } catch (_) {}
    }

    if (currentChatId === chatId) {
      renderChatMessages(chatId);
      renderChatOptions(chatId);
    }
    renderHomeBadges();
  }

  function flushChatSceneQueue(chatId) {
    const chat = gameState && gameState.chats[chatId];
    if (!chat || !Array.isArray(chat.sceneQueue)) return;
    while (chat.pendingOptions.length === 0 && !isChatTyping(chatId) && chat.sceneQueue.length > 0) {
      const next = chat.sceneQueue.shift();
      deliverChatScene(chatId, next);
    }
  }

  function enqueueChatOptions(chatId, options, { replace = false, priority = "normal", tag = null } = {}) {
    enqueueChatScene(chatId, {
      messages: [],
      options,
      priority: replace ? "high" : priority,
      tag
    });
  }

  function advanceChatOptionQueue(chatId) {
    flushChatSceneQueue(chatId);
  }

  function renderChatOptions(chatId) {
    activeHijackTimers.forEach((t) => cancelRunTimer(t));
    activeHijackTimers = [];
    const chat = gameState && gameState.chats[chatId];
    const box = $("chat-reply-options");
    if (!chat || !box) return;
    box.innerHTML = "";

    const opts = chat.pendingOptions || [];
    if (opts.length === 0) {
      const lang = getLang();
      $("chat-input-placeholder").textContent =
        chatId === "unknown" && gameState.phase === "day"
          ? (lang === "en" ? "Signal lost. Waiting for 03:00 AM…" : (lang === "zh-HK" ? "斷咗線，等下次 03:00…" : "訊號已斷開，等待下次 03:00…"))
          : (lang === "en" ? "No replies available" : (lang === "zh-HK" ? "暫時冇得揀回覆" : "目前沒有可回覆的選項"));
      scrollChatToBottom();
      return;
    }

    $("chat-input-placeholder").textContent = t("msg.inputPlaceholder");
    const visibleOpts = opts.filter((opt) => {
      if (opt.requiresFlag) {
        const flagVal = opt.requiresFlag === "childhoodSecretUnlocked"
          ? Boolean(gameState.childhoodSecretUnlocked || (gameState.flags && gameState.flags.childhoodSecretUnlocked))
          : Boolean(gameState.flags && gameState.flags[opt.requiresFlag]);
        if (!flagVal) return false;
      }
      if (opt.kind === "day6_confess" && gameState.day6RevealedNpcId) return false;
      if (opt.requiresPhotoIntel && !hasPhotoIntelAccess()) return false;
      if (opt.isFormal && gameState.dailyQuestionLeft <= 0) return false;
      return true;
    });

    const shouldHijack = Boolean(
      !gameState.isOriginRoute &&
      gameState.day >= 4 &&
      gameState.day <= 6 &&
      ALL_NPC_IDS.includes(chatId) &&
      gameState.anomalyLevel >= 75 &&
      DATA.anomalyResonance &&
      DATA.anomalyResonance.hijackLinesByNpc &&
      DATA.anomalyResonance.hijackLinesByNpc[chatId]
    );
    let hijackTargetIdx = -1;
    if (shouldHijack) {
      const eligibleIdxs = [];
      visibleOpts.forEach((opt, idx) => {
        if (
          !opt.isFormal &&
          !opt.noHijack &&
          !opt.ngPlusHighlight &&
          !opt.isTacticalBreakthrough &&
          opt.kind !== "ng_photo_sin_probe" &&
          opt.kind !== "day6_confess" &&
          opt.kind !== "dr_gu_grounding" &&
          opt.kind !== "dr_gu_grounding_decline" &&
          opt.kind !== "day4_hangout" &&
          opt.kind !== "day3_butterfly" &&
          opt.mode !== "shattered" &&
          opt.mode !== "harsh_probe"
        ) {
          eligibleIdxs.push(idx);
        }
      });
      if (eligibleIdxs.length > 0) {
        hijackTargetIdx = eligibleIdxs[0];
      }
    }

    visibleOpts.forEach((opt, idx) => {
      const btn = document.createElement("button");
      btn.type = "button";

      if (idx === hijackTargetIdx) {
        if (!opt._hijackText) {
          const pool = DATA.anomalyResonance.hijackLinesByNpc[chatId];
          opt._hijackText = pickRandom(pool);
        }
        syncAnomalyPeak(gameState);
        gameState.resonanceStats.triggeredPollution = true;

        let isHijackedNow = false;
        btn.className = "reply-btn reply-hijack-animating";
        btn.innerHTML = `<span class="hijack-orig-text">${fmt(opt.label)}</span>`;

        const t1 = scheduleRunTimer(() => {
          if (!btn.isConnected || currentChatId !== chatId) return;
          btn.classList.add("is-striking");
        }, 360);
        const t2 = scheduleRunTimer(() => {
          if (!btn.isConnected || currentChatId !== chatId) return;
          isHijackedNow = true;
          btn.className = "reply-btn reply-hijacked";
          btn.innerHTML = `<span class="hijack-corrupt-text">${fmt(opt._hijackText)}</span><span class="reply-tag reply-tag-hijack">失控逼問</span>`;
        }, 880);
        activeHijackTimers.push(t1, t2);

        btn.addEventListener("click", () => {
          handleChatOptionClick(chatId, {
            ...opt,
            _isHijacked: true,
            playerText: opt._hijackText,
            _wasReady: isHijackedNow
          });
        });
        box.appendChild(btn);
        return;
      }

      btn.className = "reply-btn" +
        (opt.isFormal ? " reply-formal" : "") +
        (opt.kind === "dr_gu_grounding" ? " reply-grounding" : "") +
        (opt.isTacticalBreakthrough ? " reply-tactical" : "") +
        (opt.ngPlusHighlight ? " ng-plus-highlight" : "");
      const tagHtml = opt.ngPlusHighlight
        ? `<span class="reply-tag reply-tag-ng">${opt.ngBadge || "異變"}</span>`
        : (opt.isTacticalBreakthrough
          ? `<span class="reply-tag reply-tag-tactical">物證破局</span>`
          : (opt.isFormal
            ? `<span class="reply-tag">${getLang() === "en" ? "Formal" : (getLang() === "zh-HK" ? "正式問" : "正式提問")}</span>`
            : (opt.kind === "dr_gu_grounding" ? `<span class="reply-tag reply-tag-grounding">安神休整</span>` : "")));
      btn.innerHTML = `<span>${fmt(opt.label)}</span>` + tagHtml;
      btn.addEventListener("click", () => handleChatOptionClick(chatId, opt));
      box.appendChild(btn);
    });
    scrollChatToBottom();
  }

  function sendDelayedIncoming(chatId, text, { suspense = false, glitch = false, senderType = "incoming", explicitTime = null, ngPlusHighlight = false, ngBadge = "" } = {}, callback) {
    runSerialChatTask(chatId, (done) => {
      if (!gameState || !gameState.chats[chatId]) {
        done();
        return;
      }
      const rt = getChatRuntime(chatId);
      rt.typingCount += 1;
      rt.typingVisible = true;
      rt.senderLabel = getDefaultTypingLabel(chatId);
      syncTypingIndicatorForCurrentChat();

      const finish = () => {
        rt.typingCount = Math.max(0, rt.typingCount - 1);
        rt.typingVisible = rt.typingCount > 0;
        syncTypingIndicatorForCurrentChat();
        if (!gameState || !gameState.chats[chatId]) {
          done();
          return;
        }
        const nextTime = explicitTime || addMinutes(gameState.currentTime, 1);
        syncGameClock(nextTime);
        pushMessage(chatId, { sender: senderType, text: fmt(text), time: gameState.currentTime, ngPlusHighlight: Boolean(ngPlusHighlight), ngBadge: ngBadge || "" });
        if (glitch) triggerGlitchBurst(false);
        else if (chatId === "unknown" || chatId === "collapse_room") SoundEngine.playMsgUnknown();
        else SoundEngine.playMsgNormal();
        if (currentChatId === chatId) renderChatMessages(chatId);
        saveGame();
        // 先執行 callback 讓鏈式 sendDelayedIncoming 或恢復選項先登記，再釋放佇列
        if (typeof callback === "function") {
          try { callback(); } catch (_) {}
        }
        done();
      };

      // 自動煞車：開啟加快節奏時僅加速日常對話，遇到 NG+ 新異變段落（ngPlusHighlight）自動恢復原速
      const isFast = Boolean(metaState && metaState.fastDailyPace && !ngPlusHighlight);

      if (currentChatId !== chatId) {
        scheduleRunTimer(finish, isFast ? 220 : 450);
        return;
      }

      if (suspense) {
        scheduleRunTimer(() => {
          rt.typingVisible = false;
          syncTypingIndicatorForCurrentChat();
          scheduleRunTimer(() => {
            rt.typingVisible = true;
            syncTypingIndicatorForCurrentChat();
            scheduleRunTimer(finish, isFast ? 260 : 850);
          }, isFast ? 220 : 1050);
        }, isFast ? 420 : 2100);
      } else {
        scheduleRunTimer(finish, isFast ? 260 : 900);
      }
    });
  }

  /* ========================================================================
     13. 對話選項處理中心（同步推進時鐘 + 串連 Day 1–6 所有分支）
     ======================================================================== */
  function applyEffects(eff) {
    if (!eff) return;
    inApplyEffects = true;
    try {
      if (typeof eff.trustContact === "number") gameState.trustContact = clamp(gameState.trustContact + eff.trustContact, 0, 100);
      if (typeof eff.timelineStability === "number") gameState.timelineStability = clamp(gameState.timelineStability + eff.timelineStability, 0, 100);
      if (typeof eff.anomalyLevel === "number") {
        adjustAnomalyLevel(eff.anomalyLevel);
        if (eff.anomalyLevel < 0 && gameState.resonanceStats) {
          gameState.resonanceStats.groundingUsedCount = (gameState.resonanceStats.groundingUsedCount || 0) + 1;
        }
      }

      if (eff.npc && gameState.npcs[eff.npc]) {
        const target = gameState.npcs[eff.npc];
        ["affection", "trust", "possessiveness", "suspicion", "anomalyAwareness"].forEach((k) => {
          if (typeof eff[k] === "number") target[k] = clamp(target[k] + eff[k], 0, 100);
        });
      }
      if (eff.targetAnchor && gameState.npcs[gameState.truth.anomalyNPC]) {
        const target = gameState.npcs[gameState.truth.anomalyNPC];
        ["affection", "trust", "suspicion", "anomalyAwareness"].forEach((k) => {
          if (typeof eff[k] === "number") target[k] = clamp(target[k] + eff[k], 0, 100);
        });
      }
      if (eff.npcChanges) {
        Object.keys(eff.npcChanges).forEach((id) => {
          if (!gameState.npcs[id]) return;
          Object.keys(eff.npcChanges[id]).forEach((k) => {
            gameState.npcs[id][k] = clamp(gameState.npcs[id][k] + eff.npcChanges[id][k], 0, 100);
          });
        });
      }
      if (eff.flags) {
        Object.assign(gameState.flags, eff.flags);
      }
      if (gameState.anomalyLevel >= 45 && gameState.day >= 3) {
        maybeSilentTamperNote();
      }
      if (gameState.phase === "day" && gameState.day >= 3 && gameState.day <= 5) {
        maybeInjectDrGuCalmingOption(gameState.day);
      }
    } finally {
      inApplyEffects = false;
    }
    if ((typeof eff.timelineStability === "number" && eff.timelineStability < 0) || (typeof eff.anomalyLevel === "number" && eff.anomalyLevel > 0)) {
      syncTimelineWithStability();
    }
    updateThemeAndStatus();
  }

  function addClue(id, title, text) {
    if (gameState.clues.some((c) => c.id === id)) return;
    gameState.clues.push({ id, title: fmt(title), text: fmt(text), day: gameState.day });
    gameState.unreadBadges.notes = (gameState.unreadBadges.notes || 0) + 1;
    renderHomeBadges();
  }

  /**
   * 解鎖 2.0 寫實照片並存入相簿（不重複新增），可選擇同步發送至指定聊天室
   */
  function unlockExtraPhoto(sceneKey, { chatId = null, chatCaption = "", time = null } = {}) {
    const meta = DATA.extraPhotos && DATA.extraPhotos[sceneKey];
    if (!meta || !gameState) return null;
    let existing = gameState.photos.find((p) => p.id === meta.id);
    if (!existing) {
      existing = {
        ...meta,
        caption: fmt(meta.caption),
        inspectClue: fmt(meta.inspectClue),
        mutated: false,
        inspected: false
      };
      gameState.photos.unshift(existing);
      gameState.unreadBadges.gallery = (gameState.unreadBadges.gallery || 0) + 1;
      renderHomeBadges();
    }
    if (chatId) {
      pushMessage(chatId, {
        sender: "incoming",
        text: chatCaption || `[照片] ${meta.title}`,
        photoId: existing.id,
        time: time || gameState.currentTime
      });
    }
    return existing;
  }

  function handleChatOptionClick(chatId, opt) {
    clearAllPhaseTimers({ keepRitual: true });
    if (activeGhostDraftTimers.length > 0) {
      activeGhostDraftTimers.forEach((t) => cancelRunTimer(t));
      activeGhostDraftTimers = [];
      const iph = $("chat-input-placeholder");
      if (iph) iph.classList.remove("ghost-draft-active", "ghost-typing-creep");
    }
    SoundEngine.playTypingTick();
    const chat = gameState.chats[chatId];

    // 玩家剛回覆時，將玩家回覆氣泡設為當前狀態列時間 + 1 分鐘並同步推進時鐘
    const replyTime = addMinutes(gameState.currentTime, 1);
    syncGameClock(replyTime);
    pushMessage(chatId, { sender: "outgoing", text: fmt(opt.playerText || opt.label), time: gameState.currentTime });
    renderChatMessages(chatId);

    // 認知污染（anomalyLevel >= 75）騎劫選項結算：播放 Glitch、扣信任 -10、顧沉懷疑急性妄想，並維持推進不卡死
    if (opt._isHijacked) {
      SoundEngine.playGlitch(0.26);
      triggerGlitchBurst(false);
      if (gameState.resonanceStats) {
        gameState.resonanceStats.hijackedOptionsCount = (gameState.resonanceStats.hijackedOptionsCount || 0) + 1;
        gameState.resonanceStats.triggeredPollution = true;
      }
      if (chatId === "dr_gu") {
        applyEffects({ npc: "dr_gu", trust: -10, suspicion: 15, timelineStability: -8 });
        gameState.flags.guDelusionSuspected = true;
        addClue(
          "clue_gu_delusion_warn",
          "顧沉臨床觀察紀錄：懷疑出現急性妄想",
          "你在高頻認知污染下對顧沉說出失控逼問句，他已將你的反應標記為急性妄想疑慮並建議立刻暫停追查。"
        );
      } else if (ALL_NPC_IDS.includes(chatId)) {
        applyEffects({ npc: chatId, trust: -10, timelineStability: -8 });
      }

      if (opt.kind === "npc_daytime_checkin") {
        chat.pendingOptions = chat.pendingOptions.filter((o) => o.id !== opt.id);
      } else if (opt.kind === "day5_anchor_confront") {
        chat.pendingOptions = [];
        gameState.flags.day5AnchorReplied = true;
        gameState.canAdvance = true;
        gameState.advanceLabel = "今日對話已處理，準備進入 Day 5 深夜 02:59";
        renderHome();
      } else if (opt.kind === "event_card_choice") {
        const cardInst = gameState.activeEventCards.find((e) => e.id === opt.cardId);
        if (cardInst) cardInst.resolved = true;
        chat.pendingOptions = chat.pendingOptions.filter((o) => o.cardId !== opt.cardId);
        advanceChatOptionQueue(chatId);
      } else {
        chat.pendingOptions = [];
        advanceChatOptionQueue(chatId);
      }
      renderChatOptions(chatId);
      const hijackResp = (DATA.anomalyResonance && DATA.anomalyResonance.hijackNpcResponses && DATA.anomalyResonance.hijackNpcResponses[chatId])
        || "「……你剛剛在說什麼？先冷靜下來好嗎？」";
      sendDelayedIncoming(chatId, hijackResp, { suspense: false, glitch: true }, () => {
        saveGame();
      });
      return;
    }

    if (opt.kind === "dr_gu_grounding") {
      chat.pendingOptions = [];
      renderChatOptions(chatId);
      const guEff = { npc: "dr_gu", trust: 3, suspicion: -5, anomalyLevel: -18 };
      applyEffects(guEff);
      emitChoiceFeedback(guEff);
      recordNpcEngagement("dr_gu", "positiveReplies");
      sendDelayedIncoming(chatId, opt.replyText, { suspense: false }, () => {
        flushChatSceneQueue(chatId);
        saveGame();
      });
      return;
    }

    if (opt.kind === "dr_gu_grounding_decline") {
      chat.pendingOptions = [];
      renderChatOptions(chatId);
      sendDelayedIncoming(chatId, opt.replyText, { suspense: false }, () => {
        flushChatSceneQueue(chatId);
        saveGame();
      });
      return;
    }

    if (opt.kind === "npc_daytime_checkin") {
      chat.pendingOptions = chat.pendingOptions.filter((o) => o.id !== opt.id);
      renderChatOptions(chatId);
      applyEffects({ anomalyLevel: -5 });
      sendDelayedIncoming(chatId, opt.replyText, { suspense: false }, () => {
        advanceChatOptionQueue(chatId);
        saveGame();
      });
      return;
    }

    if (opt.kind === "event_card_choice") {
      chat.pendingOptions = chat.pendingOptions.filter((o) => o.cardId !== opt.cardId);
      renderChatOptions(chatId);
      resolveEventChoice(opt.cardId, opt.choice, opt.extraNpcId, chatId);
      advanceChatOptionQueue(chatId);
      return;
    }

    if (opt.kind === "subtle_anchor_anomaly") {
      chat.pendingOptions = [];
      renderChatOptions(chatId);
      const anom = opt.anomaly;
      const mode = opt.mode; // "ignored" | "shattered" | "probe_detail"

      // 狀態機互斥保護：一旦已定錨（anchored），嚴禁觸發 shattered 或覆寫狀態
      if (gameState.anomalyStatus === "anchored") {
        sendDelayedIncoming(chatId, "「沒事，經你上次陪我核對現實後，我已經清醒多了，剛才那種錯覺應該不會再犯了。」", { suspense: false }, () => {
          advanceChatOptionQueue(chatId);
          saveGame();
        });
        return;
      }

      if (mode === "ignored") {
        // 方向 A：順口帶過／忽視（若尚未定錨或擊潰，維持 ignored）
        if (gameState.anomalyStatus !== "anchored" && gameState.anomalyStatus !== "shattered") {
          gameState.anomalyStatus = "ignored";
        }
        applyEffects({ targetAnchor: true, anomalyAwareness: 6 });
        sendDelayedIncoming(chatId, anom.brushReply, { suspense: false }, () => {
          advanceChatOptionQueue(chatId);
          saveGame();
        });
        return;
      }

      if (mode === "shattered") {
        // 方向 B：強行硬拆穿／逼問 → 擊潰但獲得跨時間線閃回碎片（僅在未定錨時可觸發）
        gameState.anomalyStatus = "shattered";
        applyEffects({ targetAnchor: true, trust: -25, anomalyAwareness: 28, anomalyLevel: 14, timelineStability: -14 });
        const flashback = DATA.anomalyStatusPayloads.shatteredFlashbacks[gameState.truth.contactIdentity];
        addClue(`clue_shatter_${anom.id}`, `${DATA.npcs[chatId].name} 失控閃回碎片`, flashback);

        sendDelayedIncoming(chatId, anom.shatterReply, { suspense: false, glitch: true }, () => {
          sendDelayedIncoming(chatId, flashback, { suspense: true, glitch: true }, () => {
            advanceChatOptionQueue(chatId);
            saveGame();
          });
        });
        return;
      }

      if (mode === "probe_detail") {
        // 首次質疑（Day 3 / slotIndex === 0）：收斂戲劇化，採人類自我合理化回覆且無 Glitch
        if (opt.slotIndex === 0) {
          const rationalText = pickRandom(DATA.anomalyFirstProbeReplies || [
            "「……奇怪，真的沒去過嗎？可是我腦袋裡那段畫面清楚得很……算了，大概是我這幾天睡太少把夢境混在一起了。」"
          ]);
          applyEffects({ targetAnchor: true, anomalyAwareness: 8 });
          sendDelayedIncoming(chatId, rationalText, { suspense: false, glitch: false }, () => {
            advanceChatOptionQueue(chatId);
            saveGame();
          });
          return;
        }
        // 二次復發追問（Day 4 / slotIndex >= 1）：仍維持自然震驚與疑慮，避免廉價戲劇化
        const insistText = pickRandom(DATA.anomalyRealProbeReplies || [
          "「……又來了嗎？不對，這已經是第二次了……我腦海裡這段記憶清晰得可怕，這絕對不是做夢。」"
        ]);
        applyEffects({ targetAnchor: true, anomalyAwareness: 12 });
        sendDelayedIncoming(chatId, insistText, { suspense: true, glitch: false }, () => {
          advanceChatOptionQueue(chatId);
          saveGame();
        });
        return;
      }
    }

    if (opt.kind === "decoy_blunder_choice") {
      chat.pendingOptions = [];
      renderChatOptions(chatId);
      const b = opt.blunder;
      // 盲目盤問正常人（生硬反駁激烈質疑則額外拉高異常值並加重穩定度損耗；溫和追問維持 trust -= 6）
      if (opt.mode === "harsh_probe") {
        const dEff = { npc: chatId, trust: -6, anomalyLevel: 5, timelineStability: -6 };
        applyEffects(dEff);
        emitChoiceFeedback(dEff);
      } else if (opt.mode === "probe") {
        const dEff = { npc: chatId, trust: -6 };
        applyEffects(dEff);
        emitChoiceFeedback(dEff);
      }
      const replyText = opt.mode === "harsh_probe"
        ? (b.harshProbeReply || b.probeReply)
        : (opt.mode === "probe" ? b.probeReply : b.brushReply);
      sendDelayedIncoming(chatId, replyText, { suspense: false }, () => {
        advanceChatOptionQueue(chatId);
        saveGame();
      });
      return;
    }

    if (opt.kind === "subtle_anchor_confirm") {
      chat.pendingOptions = [];
      if (Array.isArray(chat.sceneQueue)) {
        chat.sceneQueue = chat.sceneQueue.filter(
          (sc) => sc.tag !== "subtle_anchor_anomaly" && !(sc.options || []).some((o) => o.kind === "subtle_anchor_anomaly")
        );
      }
      renderChatOptions(chatId);
      gameState.anomalyStatus = "anchored";
      applyEffects({ targetAnchor: true, trust: 15, timelineStability: 18, anomalyAwareness: 15 });
      addClue(
        `clue_anchored_${opt.anomaly.id}`,
        `${DATA.npcs[chatId].name} 現實記憶已穩住`,
        `${opt.anomaly.clueText}（經溫和核對現實細節後，對方已恢復冷靜，時間線裂縫暫緩。）`
      );
      sendDelayedIncoming(chatId, opt.anomaly.anchorSuccessReply, { suspense: false }, () => {
        showToast("現實坐標穩固", `${DATA.npcs[chatId].name} 的記憶已穩定下來`, false);
        advanceChatOptionQueue(chatId);
        saveGame();
      });
      return;
    }

    if (opt.kind === "red_herring_reply") {
      chat.pendingOptions = [];
      renderChatOptions(chatId);
      if (typeof opt.trustDelta === "number") {
        applyEffects({ npc: chatId, trust: opt.trustDelta });
      }
      sendDelayedIncoming(chatId, opt.npcReply, { suspense: false }, () => {
        advanceChatOptionQueue(chatId);
        saveGame();
      });
      return;
    }

    const prevOptions = chat.pendingOptions.slice();
    chat.pendingOptions = [];
    renderChatOptions(chatId);

    if (opt.kind === "day_normal_reply") {
      applyEffects(opt.effects);
      emitChoiceFeedback(opt.effects);
      sendDelayedIncoming(chatId, opt.contactReply, { suspense: false }, () => {
        chat.pendingOptions = prevOptions.filter((o) => o.isFormal);
        renderChatOptions(chatId);
      });
      return;
    }

    if (opt.kind === "ng_day1_icebreaker") {
      gameState.dailyQuestionLeft = 0;
      gameState.flags.ngIcebreakerUsed = true;
      const iceCfg = DATA.ngPlusSystem && DATA.ngPlusSystem.day1Icebreaker;
      const idNow = gameState.truth.contactIdentity;
      const reply = (iceCfg && iceCfg.responsesByIdentity && iceCfg.responsesByIdentity[idNow]) || "「……你怎麼會一開口就問到這一步？」";
      const qBar = $("chat-question-bar");
      if (qBar) {
        qBar.classList.add("quota-used");
        $("question-quota-count").textContent = "0 / 1";
      }
      if (iceCfg) addClue("clue_ng_icebreaker", iceCfg.clueTitle, iceCfg.clueText);
      sendDelayedIncoming(chatId, reply, { suspense: true, glitch: true, ngPlusHighlight: true, ngBadge: "脫稿反應" }, () => {
        const d1 = DATA.days[1].night0300;
        sendDelayedIncoming(chatId, d1.farewellTemplate, { suspense: false }, () => {
          pushMessage("unknown", { sender: "system", text: d1.disconnectNotice });
          const predObj = DATA.predictions[gameState.truth.testPrediction];
          gameState.predictionsLog.push({
            id: predObj.id,
            title: predObj.title,
            text: fmt(predObj.day1Text),
            status: "pending",
            detail: "待明天（Day 2）查證新聞與好友動態。"
          });
          gameState.unreadBadges.notes += 1;
          gameState.canAdvance = true;
          gameState.advanceLabel = "03:00 訊號已斷開，可檢查相簿與備忘錄後進入白天";
          gameState.objectiveText = "你用輪迴直覺逼出了對方的脫稿反應。檢查完相簿與備忘錄後即可迎接 Day 1 白天。";
          if (currentChatId === "unknown") renderChatMessages("unknown");
          renderHome();
          saveGame();
        });
      });
      return;
    }

    if (opt.kind === "ng_pastlife_probe") {
      gameState.flags.ngPastLifeProbeUsed = true;
      chat.pendingOptions = prevOptions.filter((o) => o.kind !== "ng_pastlife_probe");
      applyEffects(opt.effects);
      if (opt.clueId && opt.clueTitle && opt.clueText) {
        addClue(opt.clueId, opt.clueTitle, opt.clueText);
      }
      sendDelayedIncoming(chatId, opt.npcReply, { suspense: true, ngPlusHighlight: true, ngBadge: "前世先手" }, () => {
        if (gameState.day === 1 && gameState.phase === "day") {
          gameState.canAdvance = true;
          gameState.advanceLabel = "已完成今日日常互動，可推進至 Day 2";
          renderHome();
        }
        renderChatOptions(chatId);
        advanceChatOptionQueue(chatId);
        saveGame();
      });
      return;
    }

    if (opt.kind === "ng_day2_surprise_probe") {
      gameState.flags.day2NgProbeUsed = true;
      // 一次性突擊試探窗口：選定一名目標後立即清除其他角色尚未點擊的突擊試探選項
      ALL_NPC_IDS.forEach((nid) => {
        const c = gameState.chats[nid];
        if (!c) return;
        c.pendingOptions = (c.pendingOptions || []).filter((o) => o.kind !== "ng_day2_surprise_probe");
        if (Array.isArray(c.sceneQueue)) {
          c.sceneQueue.forEach((sc) => {
            if (Array.isArray(sc.options)) {
              sc.options = sc.options.filter((o) => o.kind !== "ng_day2_surprise_probe");
            }
          });
        }
      });
      applyEffects(opt.effects);
      if (opt.clueId && opt.clueTitle && opt.clueText) {
        addClue(opt.clueId, opt.clueTitle, opt.clueText);
      }
      sendDelayedIncoming(chatId, opt.npcReply, { suspense: true, ngPlusHighlight: true, ngBadge: "執棋試探" }, () => {
        if (opt.rashomonCounter && opt.rashomonCounter.npcId && opt.rashomonCounter.text) {
          enqueueChatScene(opt.rashomonCounter.npcId, {
            messages: [{
              sender: "incoming",
              text: fmt(opt.rashomonCounter.text),
              time: addMinutes(gameState.currentTime, 2),
              ngPlusHighlight: true,
              ngBadge: "羅生門互咬"
            }],
            options: [],
            priority: "high"
          });
        }
        const probesCfg = DATA.ngPlusSystem && DATA.ngPlusSystem.tier3Day2Probes;
        if (probesCfg) {
          const isFs = gameState.truth.contactIdentity === "future_self";
          enqueueChatScene("unknown", {
            messages: [{
              sender: isFs ? "incoming" : "system",
              text: fmt(isFs ? probesCfg.mirrorCalloutFutureSelf : probesCfg.mirrorCalloutObserver),
              time: addMinutes(gameState.currentTime, 3),
              ngPlusHighlight: true,
              ngBadge: "鏡像回聲"
            }],
            options: [],
            priority: "normal"
          });
        }
        if (gameState.day === 2 && gameState.phase === "day") {
          const arcD2Id = gameState.truth && gameState.truth.storyArc;
          if (getArcBurstDay(arcD2Id) === 2 && !gameState.flags.day3ChoiceMade) {
            gameState.canAdvance = false;
            gameState.objectiveText = "許嘉言傳來了走廊深夜包裹急件，請先查看並決定處置方式。";
          } else {
            gameState.canAdvance = true;
            gameState.advanceLabel = "預言查證與日常已處理，可進入 Day 2 深夜 02:59";
          }
          renderHome();
        }
        chat.pendingOptions = prevOptions.filter((o) => o.kind !== "ng_day2_surprise_probe");
        renderChatOptions(chatId);
        advanceChatOptionQueue(chatId);
        saveGame();
      });
      return;
    }

    if (opt.kind === "formal_question") {
      gameState.dailyQuestionLeft = 0;
      applyEffects(opt.effects);
      emitChoiceFeedback(opt.effects);
      if (opt.clueText && opt.effects && opt.effects.unlockClue) {
        addClue(opt.effects.unlockClue, "03:00 對話破綻", opt.clueText);
      }

      const answerText = opt.answers[gameState.truth.contactIdentity];
      const qBar = $("chat-question-bar");
      if (qBar) {
        qBar.classList.add("quota-used");
        $("question-quota-count").textContent = "0 / 1";
      }

      sendDelayedIncoming(chatId, answerText, { suspense: true, glitch: gameState.day >= 4 }, () => {
        if (gameState.day === 1) {
          const d1 = DATA.days[1].night0300;
          sendDelayedIncoming(chatId, d1.farewellTemplate, { suspense: false }, () => {
            pushMessage("unknown", { sender: "system", text: d1.disconnectNotice });
            const predObj = DATA.predictions[gameState.truth.testPrediction];
            gameState.predictionsLog.push({
              id: predObj.id,
              title: predObj.title,
              text: fmt(predObj.day1Text),
              status: "pending",
              detail: "待明天（Day 2）查證新聞與好友動態。"
            });
            gameState.unreadBadges.notes += 1;
            gameState.canAdvance = true;
            gameState.advanceLabel = "03:00 訊號已斷開，可檢查相簿與備忘錄後進入白天";
            gameState.objectiveText = "昨晚的未知聯絡人留下了一則明日預言與一張未來照片。檢查完畢後可迎接 Day 1 白天。";
            if (currentChatId === "unknown") renderChatMessages("unknown");
            renderHome();
            saveGame();
          });
        } else if ((gameState.day === 2 || gameState.day === 4) && DATA.identityDirectives && DATA.identityDirectives[gameState.truth.contactIdentity]) {
          // Day 2 & Day 4 凌晨：追加本局聯絡人的差異化／有毒干預指令
          const dir = DATA.identityDirectives[gameState.truth.contactIdentity][`day${gameState.day}`];
          sendDelayedIncoming("unknown", dir.promptMessage, { suspense: false }, () => {
            const tacCfg = (DATA.photoIntelSystem && DATA.photoIntelSystem.tacticalBreakthroughConfig) || {};
            const dirOpts = [
              {
                id: `${dir.id}_obey`,
                label: dir.obeyOption.label,
                playerText: dir.obeyOption.label,
                kind: "identity_directive_choice",
                obeyed: true,
                directive: dir,
                choice: dir.obeyOption
              },
              {
                id: `${dir.id}_defy`,
                label: dir.defyOption.label,
                playerText: dir.defyOption.label,
                kind: "identity_directive_choice",
                obeyed: false,
                directive: dir,
                choice: dir.defyOption
              },
              {
                id: `${dir.id}_photo_verify`,
                label: tacCfg.dirLabel || "【物證核實】用異常相片 EXIF 交叉比對指示內容，留存副本暫緩執行",
                playerText: tacCfg.dirPlayerText || "「先等等，我剛查完異常相片的 EXIF 資訊，裝置與時間戳對不上。我先留存證據暫緩執行。」",
                kind: "identity_directive_choice",
                obeyed: false,
                tacticalBreakthrough: true,
                requiresPhotoIntel: true,
                isTacticalBreakthrough: true,
                noHijack: true,
                directive: dir,
                choice: {
                  contactReply: tacCfg.dirContactReply || "「……你竟然先核對檔案寫入痕跡。行，這一晚我也不強求你了。」",
                  resultSummary: tacCfg.dirSummary || "你憑藉相片 EXIF 痕跡冷靜交叉核實，成功化解這道深夜指令陷阱。",
                  effects: { timelineStability: 4 }
                }
              }
            ];
            enqueueChatOptions("unknown", dirOpts, { replace: true });
            saveGame();
          });
        } else {
          const disconnect = DATA.days[gameState.day].night0300.disconnectNotice;
          pushMessage("unknown", { sender: "system", text: disconnect });
          gameState.canAdvance = true;
          if (DEMO_MODE && gameState.day === 2 && !gameState.isOriginRoute) {
            pushMessage("unknown", { sender: "system", text: t("demo.cliffhangerLine") });
            gameState.advanceLabel = t("demo.advanceReady");
            gameState.objectiveText = t("demo.hook");
            if (currentChatId === "unknown") renderChatMessages("unknown");
            renderHome();
            saveGame();
            scheduleRunTimer(() => openDemoEndOverlay(), 1500);
            return;
          }
          gameState.advanceLabel = `Day ${gameState.day} 凌晨通訊已結束`;
          gameState.objectiveText = `返回桌面點擊下方推進按鈕，進入 Day ${gameState.day + 1}。`;
          if (currentChatId === "unknown") renderChatMessages("unknown");
          renderHome();
          saveGame();
        }
      });
      return;
    }

    if (opt.kind === "day6_stage1_probe") {
      const conf = DATA.day6Confrontation;
      const realId = gameState.truth.contactIdentity;
      const isHit = opt.probe.hitsIdentities.includes(realId) || Boolean(gameState.flags && gameState.flags.temporalFullCodeUsed);
      gameState.flags.day6ProbeId = opt.probe.id;
      gameState.flags.day6ProbeHit = isHit;

      const reply = isHit ? opt.probe.hitResponses[realId] : opt.probe.missResponses[realId];
      sendDelayedIncoming("unknown", reply, { suspense: true, glitch: isHit }, () => {
        pushMessage("unknown", { sender: "system", text: conf.stage2Intro + "（先選訊號來源 3 選 1）" });
        enqueueChatOptions("unknown", conf.sourceOptions.map((s) => ({
          id: s.id,
          label: s.label,
          playerText: `「我判斷你的來源是：${s.label}。」`,
          sourceId: s.id,
          kind: "day6_stage2_source",
          isFormal: true
        })), { replace: true });
        if (currentChatId === "unknown") renderChatMessages("unknown");
        saveGame();
      });
      return;
    }

    if (opt.kind === "day6_stage2_source") {
      const conf = DATA.day6Confrontation;
      const realId = gameState.truth.contactIdentity;
      const truthAns = conf.truthAnswerMap && conf.truthAnswerMap[realId];
      gameState.flags.day6GuessedSource = opt.sourceId;
      let intentList = conf.intentOptions.slice();
      if (gameState.flags && gameState.flags.temporalCodeAdvantage && truthAns) {
        const pruneLimit = gameState.flags.temporalFullCodeUsed ? 3 : 2;
        let pruned = 0;
        intentList = intentList.filter((it) => {
          if (it.id === truthAns.intent) return true;
          if (realId === "guilty_insider" && it.id === "int_overwrite_id") return true;
          if (pruned < pruneLimit) {
            pruned += 1;
            return false;
          }
          return true;
        });
      }
      pushMessage("unknown", { sender: "system", text: `// 階段二（盲測指認）：接著鎖定對方的真正目的（${intentList.length} 選 1）` });
      enqueueChatOptions("unknown", intentList.map((it) => ({
        id: it.id,
        label: it.label,
        playerText: `「而你這七天聯繫我的真正目的，是：${it.label}。」`,
        intentId: it.id,
        kind: "day6_stage2_intent",
        isFormal: true
      })), { replace: true });
      if (currentChatId === "unknown") renderChatMessages("unknown");
      saveGame();
      return;
    }

    if (opt.kind === "origin_night_reply") {
      gameState.dailyQuestionLeft = 0;
      const qBar = $("chat-question-bar");
      if (qBar) {
        qBar.classList.add("quota-used");
        $("question-quota-count").textContent = "0 / 1";
      }
      sendDelayedIncoming("unknown", opt.replyText, { suspense: true }, () => {
        if (opt.clueTitle && opt.clueText) {
          addClue(`clue_origin_n_${gameState.day}`, opt.clueTitle, opt.clueText);
        }
        gameState.canAdvance = true;
        gameState.advanceLabel = `零點通話結束，推進至 Day ${gameState.day} 白天`;
        renderHome();
        saveGame();
      });
      return;
    }

    if (opt.kind === "origin_d6_deep") {
      gameState.dailyQuestionLeft = 0;
      gameState.flags.day6Accused = true;
      gameState.truthSolved = true;
      const qBar = $("chat-question-bar");
      if (qBar) {
        qBar.classList.add("quota-used");
        $("question-quota-count").textContent = "0 / 1";
      }
      sendDelayedIncoming(chatId, opt.replyText, { suspense: true }, () => {
        SoundEngine.stopHeartbeat();
        pushMessage(chatId, { sender: "system", text: DATA.originRoute.nightScripts[6].disconnectNotice });
        addClue("clue_origin_d6_talk", "Day 6 零點最終對談", "零號守鐘人沈序已徹底敞開緩衝通道。2026/12/09 03:00，備妥沈序真名、GATE-09 座標與全碼 470918 內外同步拆解協議。");
        gameState.canAdvance = true;
        gameState.advanceLabel = "最終對談完畢，迎接 2026/12/09 03:00 零點收束";
        gameState.objectiveText = "返回桌面，進入 Day 7 零點終局。";
        if (currentChatId === chatId) renderChatMessages(chatId);
        renderHome();
        saveGame();
      });
      return;
    }

    if (opt.kind === "origin_self_confession") {
      gameState.flags.originDay4SelfDone = true;
      sendDelayedIncoming(chatId, opt.replyText, { suspense: true }, () => {
        if (opt.clueTitle && opt.clueText) {
          addClue("clue_origin_self_0140", opt.clueTitle, opt.clueText);
        }
        gameState.canAdvance = true;
        gameState.advanceLabel = `已直面 01:40 覆核簽章（盟友 ${gameState.awakenedAllies.length} / 6），可推進至 Day 4 深夜 02:59`;
        gameState.objectiveText = `已直面「第七位共犯」紀錄。可繼續檢視訊息或推進至 Day 4 深夜 02:59。`;
        renderHome();
        saveGame();
      });
      return;
    }

    if (opt.kind === "origin_npc_awaken") {
      if (!gameState.originChoices || typeof gameState.originChoices !== "object") {
        gameState.originChoices = {};
      }
      const outcome = opt.originOutcome || "forgiven";
      gameState.originChoices[chatId] = outcome;
      if (outcome !== "rejected") {
        if (!gameState.awakenedAllies.includes(chatId)) {
          gameState.awakenedAllies.push(chatId);
        }
        if (!gameState.activeAllies.includes(chatId)) {
          gameState.activeAllies.push(chatId);
        }
        if (gameState.npcs[chatId]) {
          const floorTrust = outcome === "forgiven" ? 88 : 76;
          gameState.npcs[chatId].trust = Math.max(gameState.npcs[chatId].trust, floorTrust);
        }
        if (opt.photoUnlock) {
          unlockExtraPhoto(opt.photoUnlock, {
            chatId,
            chatCaption: opt.clueTitle || "1209 跨周目覺醒佐證檔案。",
            time: gameState.currentTime || "12:00"
          });
        }
      } else {
        gameState.awakenedAllies = gameState.awakenedAllies.filter((x) => x !== chatId);
        gameState.activeAllies = gameState.activeAllies.filter((x) => x !== chatId);
        if (gameState.npcs[chatId]) {
          gameState.npcs[chatId].trust = clamp(gameState.npcs[chatId].trust - 22, 0, 100);
        }
      }
      if (opt.clueTitle && opt.clueText) {
        addClue(`clue_awaken_${chatId}`, opt.clueTitle, opt.clueText);
      }
      sendDelayedIncoming(chatId, opt.replyText, {}, () => {
        gameState.canAdvance = true;
        const statusSummary = `已喚醒 ${gameState.awakenedAllies.length} / 6 位同步盟友`;
        gameState.advanceLabel = `${statusSummary}，可推進至深夜 02:59`;
        gameState.objectiveText = `${statusSummary}（內外同步拆解需至少 4 位）。可繼續回應其餘夥伴或推進劇情。`;
        renderHome();
        saveGame();
      });
      return;
    }

    if (opt.kind === "day6_stage2_intent") {
      gameState.dailyQuestionLeft = 0;
      gameState.flags.day6Accused = true;
      gameState.flags.day6GuessedIntent = opt.intentId;

      const conf = DATA.day6Confrontation;
      const d6n = DATA.days[6].night0300;
      const realId = gameState.truth.contactIdentity;
      const truthAns = conf.truthAnswerMap[realId];
      const guessedSource = gameState.flags.day6GuessedSource;
      const guessedIntent = opt.intentId;
      const srcMatch = Boolean(truthAns && guessedSource === truthAns.source);
      const intentMatch = Boolean(truthAns && guessedIntent === truthAns.intent);
      const exactMatch = srcMatch && intentMatch;

      let reply = "";
      if (exactMatch) {
        gameState.truthSolved = true;
        gameState.truthPartiallySolved = false;
        reply = d6n.correctResponses[realId];
      } else if (intentMatch && !srcMatch) {
        // 半識破寬容機制：命中真實目的（7 選 1）但抽象來源略有偏差，對方依然明顯動搖露餡
        gameState.truthSolved = false;
        gameState.truthPartiallySolved = true;
        reply = `「……（訊號劇烈顫抖了三秒）你雖然猜偏了我的來處，但你竟然看穿了我真正的意圖……算了，既然已經被你點破底牌——」\n\n${d6n.correctResponses[realId]}`;
      } else {
        gameState.truthSolved = false;
        gameState.truthPartiallySolved = false;
        if (!metaState.day6FailedSeeds || typeof metaState.day6FailedSeeds !== "object") metaState.day6FailedSeeds = {};
        if (gameState.seedId) {
          metaState.day6FailedSeeds[gameState.seedId] = (metaState.day6FailedSeeds[gameState.seedId] || 0) + 1;
          saveMeta(metaState);
        }
        if (realId === "guilty_insider" && guessedIntent === "int_overwrite_id") {
          gameState.flags.misjudgedInsiderAsImposter = true;
          reply = "「……你真的把我當成企圖奪權覆寫的怪物了嗎？我冒著被滅口的風險把 1209 檔案掛進緩衝區，你卻連底層日誌都不肯細看。隨你吧，明天你若選擇封鎖，這一切就會徹底被抹平。」";
        } else if (realId === "desperate_shifter" && guessedIntent === "int_pull_across") {
          reply = "「……（對方停頓許久，語氣變得極度克制哀傷）原來你也懂失去重要之人的痛。既然如此，明晚別告訴任何人，一個人去北岸舊防波堤側門等我，好嗎？」";
        } else {
          reply = d6n.wrongResponses[realId];
        }
      }

      const qBar = $("chat-question-bar");
      if (qBar) {
        qBar.classList.add("quota-used");
        $("question-quota-count").textContent = "0 / 1";
      }

      addClue("clue_day6_confront", "Day 6 凌晨對質紀錄", "已完成第六晚破綻質詢與雙軸盲測判斷，等待 2026/12/09 終局收束。");

      sendDelayedIncoming("unknown", reply, { suspense: true, glitch: true }, () => {
        SoundEngine.stopHeartbeat();
        pushMessage("unknown", { sender: "system", text: d6n.disconnectNotice });
        gameState.canAdvance = true;
        gameState.advanceLabel = "最終對質已結束，準備迎接第七日收束";
        gameState.objectiveText = "所有線索已收束完畢。返回桌面進入 Day 7 終局日。";
        if (currentChatId === "unknown") renderChatMessages("unknown");
        renderHome();
        saveGame();
      });
      return;
    }

    if (opt.kind === "ng_photo_sin_probe") {
      chat.pendingOptions = prevOptions.filter((o) => o.id !== opt.id);
      if (opt.sinNpcId) {
        if (!metaState.discoveredSins || typeof metaState.discoveredSins !== "object") metaState.discoveredSins = {};
        metaState.discoveredSins[opt.sinNpcId] = true;
        saveMeta(metaState);
      }
      if (opt.clueId && opt.clueTitle && opt.clueText) {
        addClue(opt.clueId, opt.clueTitle, opt.clueText);
      }
      if (!Array.isArray(gameState.photoBreakthroughs)) gameState.photoBreakthroughs = [];
      gameState.photoBreakthroughs.push(`借圖逼問 ${DATA.npcs[opt.sinNpcId] ? DATA.npcs[opt.sinNpcId].name : opt.sinNpcId}：解鎖 1209 原罪拼圖「${opt.clueTitle || "核心證詞"}」`);
      sendDelayedIncoming(chatId, opt.npcReply, { suspense: true, ngPlusHighlight: true, ngBadge: "原罪逼問" }, () => {
        renderChatOptions(chatId);
        advanceChatOptionQueue(chatId);
        saveGame();
      });
      return;
    }

    if (opt.kind === "identity_directive_choice") {
      const ch = opt.choice;
      if (opt.tacticalBreakthrough) {
        gameState.photoBreakTrapUsed = true;
        SoundEngine.playConfirmPing();
        gameState.timelineStability = clamp(gameState.timelineStability + 4, 0, 100);
        if (!Array.isArray(gameState.photoBreakthroughs)) gameState.photoBreakthroughs = [];
        gameState.photoBreakthroughs.push(`Day ${gameState.day} 憑經專家核實之相片物證拆解深夜指令（${opt.directive.type}｜已消耗本局唯一 1 次破局機會），穩定時間線 +4`);
        const tacCfg = (DATA.photoIntelSystem && DATA.photoIntelSystem.tacticalBreakthroughConfig) || {};
        addClue(`clue_photo_tac_dir_d${gameState.day}`, tacCfg.clueTitle || "物證破局：憑專家核實相片拆解深夜陷阱", tacCfg.clueText || "你將異常相片交給對口專家核實，化解了該次深夜風險（每局限用 1 次）。");
        gameState.directiveHistory.push(
          `Day ${gameState.day} 干預指令（${opt.directive.type}）：你選擇了「物證核實（第三選項・單次）」— ${ch.resultSummary}`
        );
        sendDelayedIncoming("unknown", ch.contactReply, { suspense: false }, () => {
          pushMessage("unknown", { sender: "system", text: ch.resultSummary });
          pushMessage("unknown", { sender: "system", text: DATA.days[gameState.day].night0300.disconnectNotice });
          gameState.canAdvance = true;
          if (DEMO_MODE && gameState.day === 2 && !gameState.isOriginRoute) {
            pushMessage("unknown", { sender: "system", text: t("demo.cliffhangerLine") });
            gameState.advanceLabel = t("demo.advanceReady");
            gameState.objectiveText = t("demo.hook");
            if (currentChatId === "unknown") renderChatMessages("unknown");
            renderHome();
            saveGame();
            scheduleRunTimer(() => openDemoEndOverlay(), 1500);
            return;
          }
          gameState.advanceLabel = `Day ${gameState.day} 凌晨通訊已結束`;
          gameState.objectiveText = `返回桌面點擊下方推進按鈕，進入 Day ${gameState.day + 1}。`;
          if (currentChatId === "unknown") renderChatMessages("unknown");
          renderHome();
          saveGame();
        });
        return;
      }

      const eff = ch.effects || {};
      const tlBefore = gameState.timeline;
      applyEffects(eff);

      if (typeof eff.trapDepth === "number") {
        gameState.trapDepth += eff.trapDepth;
        if (eff.trapDepth > 0) {
          gameState.timelineStability = clamp(gameState.timelineStability - 10, 0, 100);
          if (gameState.timeline === tlBefore) {
            syncTimelineWithStability(`Day ${gameState.day}：踏入 03:00 干預陷阱，現實穩定度驟降。`);
          }
        }
      }
      if (typeof eff.realityAnchorShield === "number") gameState.realityAnchorShield += eff.realityAnchorShield;
      if (eff.flags && eff.flags.imposterSabotageDone) gameState.evidenceLost = true;
      if (gameState.truth.contactIdentity === "guilty_insider" && opt.obeyed && !ch.nextDayFallout) gameState.fieldEvidence = true;
      if (eff.photoUnlock) unlockExtraPhoto(eff.photoUnlock);
      if (ch.clueTitle && ch.clueText && eff.unlockClue) addClue(eff.unlockClue, ch.clueTitle, ch.clueText);
      if (eff.timelineShift && gameState.timeline === tlBefore) {
        advanceTimelineStage(`Day ${gameState.day}：聽從 03:00 干預指令改寫行程。`);
      }
      if (ch.nextDayFallout) {
        if (!Array.isArray(gameState.pendingNextDayFallout)) gameState.pendingNextDayFallout = [];
        gameState.pendingNextDayFallout.push({
          ...JSON.parse(JSON.stringify(ch.nextDayFallout)),
          sourceDirId: opt.directive.id
        });
      }

      gameState.directiveHistory.push(
        `Day ${gameState.day} 干預指令（${opt.directive.type}）：你選擇了「${opt.obeyed ? "聽從" : "違抗"}」— ${ch.resultSummary}`
      );

      sendDelayedIncoming("unknown", ch.contactReply, { suspense: false }, () => {
        pushMessage("unknown", { sender: "system", text: ch.resultSummary });
        pushMessage("unknown", { sender: "system", text: DATA.days[gameState.day].night0300.disconnectNotice });
        gameState.canAdvance = true;
        gameState.advanceLabel = `Day ${gameState.day} 凌晨通訊已結束`;
        gameState.objectiveText = `返回桌面點擊下方推進按鈕，進入 Day ${gameState.day + 1}。`;
        if (currentChatId === "unknown") renderChatMessages("unknown");
        renderHome();
        saveGame();
      });
      return;
    }

    if (opt.kind === "day3_butterfly") {
      gameState.flags.day3ChoiceMade = true;
      const tlBefore = gameState.timeline;
      applyEffects(opt.effects);

      const arcId = gameState.truth.storyArc;
      const arcObj = DATA.storyArcs[arcId] || DATA.storyArcs.arc_bistro;
      const arcMeta = getActiveArcMeta(gameState);
      const idNow = gameState.truth.contactIdentity;
      const matrixCfg = (DATA.arcDirectiveMatrix && DATA.arcDirectiveMatrix[arcId]) || null;
      const directiveNature = (matrixCfg && matrixCfg.natureByIdentity && matrixCfg.natureByIdentity[idNow]) || "truth_rescue";
      const obeyedContact = typeof opt.followDirective === "boolean" ? opt.followDirective : (opt.newTimeline === "T1");
      const hostId = opt.hostNpcId || chatId;
      const secId = opt.secondaryNpcId || "xu_jiayan";

      if (opt.tacticalBreakthrough) {
        gameState.photoBreakTrapUsed = true;
        SoundEngine.playConfirmPing();
        gameState.flags.arcObeyedDirective = null;
        const tacCfg = (DATA.photoIntelSystem && DATA.photoIntelSystem.tacticalBreakthroughConfig) || {};
        const stabGain = directiveNature === "truth_rescue" ? 4 : 6;
        gameState.timelineStability = clamp(gameState.timelineStability + stabGain, 0, 100);
        const natureText = directiveNature === "active_bait"
          ? "主動誘餌陷阱"
          : (directiveNature === "reverse_trap" ? "反話心理陷阱" : "真實救命／取證");
        if (!Array.isArray(gameState.photoBreakthroughs)) gameState.photoBreakthroughs = [];
        gameState.photoBreakthroughs.push(
          `Day ${gameState.day}【${arcMeta.displayTitle}】憑經專家核實之相片物證安全化解「${natureText}」，保住夜間行動配額且 trapDepth 未增加（穩定度 +${stabGain}｜已消耗唯一 1 次破局機會）`
        );
        gameState.arcDirectiveAuditLog.push(
          `Day ${gameState.day}【${arcMeta.displayTitle}】指令本質為「${natureText}」：你憑經專家核實之相片物證冷靜破局（第三選項・單次），成功保住當晚夜間行動配額並穩守時間線。`
        );
        addClue(`clue_photo_tac_arc_d${gameState.day}`, tacCfg.clueTitle || "物證破局：憑專家核實相片拆解危機陷阱", tacCfg.clueText || "你將異常相片交給對口專家完成鑑定，保住夜間行動配額且未踩中陷阱（每局限用 1 次）。");
      } else {
        gameState.flags.arcObeyedDirective = obeyedContact;
        // 徹底脫鈎「聽話＝跳 T1」：依 3 種隱藏指令本質（truth_rescue / active_bait / reverse_trap）動態結算
        if (directiveNature === "truth_rescue") {
          if (obeyedContact) {
            gameState.timelineStability = clamp(gameState.timelineStability + 6, 0, 100);
            gameState.arcDirectiveAuditLog.push(
              `Day ${gameState.day}【${arcMeta.displayTitle}】指令本質為「真實救命／取證」：你選擇聽從並成功避開真實災禍，穩守時間線。`
            );
          } else {
            applyBlindDefiancePenalty((matrixCfg && matrixCfg.penaltyKey) || "er_minor_injury", hostId, arcMeta.displayTitle, "truth_rescue");
            gameState.arcDirectiveAuditLog.push(
              `Day ${gameState.day}【${arcMeta.displayTitle}】指令本質其實是「真實救命／取證」：你出於慣性盲目違抗，直接撞上現實災禍並錯失夜間行動配額。`
            );
          }
        } else if (directiveNature === "active_bait") {
          if (obeyedContact) {
            gameState.trapDepth += 1;
            gameState.timelineStability = clamp(gameState.timelineStability - 18, 0, 100);
            if (idNow === "imposter" && arcId === "arc_midnight_parcel") {
              gameState.evidenceLost = true;
            }
            syncTimelineWithStability(`Day ${gameState.day} 踩中敵方主動誘餌陷阱（${arcMeta.displayTitle}）`);
            if (gameState.timeline === tlBefore) {
              advanceTimelineStage(`Day ${gameState.day} 踩中敵方主動誘餌陷阱（${arcMeta.displayTitle}）`);
            }
            gameState.arcDirectiveAuditLog.push(
              `Day ${gameState.day}【${arcMeta.displayTitle}】指令本質為「主動誘餌陷阱」：你順從敵方誘導主動入局（trapDepth +1），引發時間線撕裂。`
            );
          } else {
            gameState.timelineStability = clamp(gameState.timelineStability + 5, 0, 100);
            gameState.arcDirectiveAuditLog.push(
              `Day ${gameState.day}【${arcMeta.displayTitle}】指令本質為「主動誘餌陷阱」：你看穿誘導果斷拒絕，成功保身並穩守時間線。`
            );
          }
        } else if (directiveNature === "reverse_trap") {
          if (!obeyedContact) {
            gameState.trapDepth += 1;
            applyBlindDefiancePenalty((matrixCfg && matrixCfg.penaltyKey) || "police_detained", hostId, arcMeta.displayTitle, "reverse_trap");
            gameState.arcDirectiveAuditLog.push(
              `Day ${gameState.day}【${arcMeta.displayTitle}】指令其實是「反話心理陷阱」：敵方刻意用可疑口吻誘導你出於逆反心理去踩雷，你正中下懷（trapDepth +1 並錯失當晚配額）。`
            );
          } else {
            gameState.timelineStability = clamp(gameState.timelineStability + 4, 0, 100);
            gameState.arcDirectiveAuditLog.push(
              `Day ${gameState.day}【${arcMeta.displayTitle}】指令本質為「反話心理陷阱」：你沒有出於慣性逆反去碰雷區，成功化解了對方的心理圈套。`
            );
          }
        }
      }

      syncGameClock(gameState.day === 2 ? "21:35" : "19:38");
      const tlSummary = opt.timelineLog || `${arcMeta.displayTitle} 抉擇完成（當前時間線 ${gameState.timeline}）`;
      gameState.timelineLog.push({ id: `tl_d${gameState.day}`, label: `Day ${gameState.day} [${gameState.timeline}]`, text: fmt(tlSummary) });
      recordFlowchartNode("tl_" + gameState.timeline);
      if (opt.newsHeadline) {
        gameState.newsItems.unshift({
          id: "news_d3_gas",
          source: fmt("{{newsOutlet}}"),
          time: `Day ${gameState.day} 19:25`,
          headline: fmt(opt.newsHeadline),
          summary: fmt(opt.newsSummary || "")
        });
        gameState.unreadBadges.feed += 1;
      }

      sendDelayedIncoming(hostId, opt.hostReply || opt.linReply || opt.npcReply, { explicitTime: gameState.day === 2 ? "21:36" : "19:39" }, () => {
        const afterTime = gameState.day === 2 ? "21:38" : "19:40";
        syncGameClock(afterTime);
        const secMsgs = [];
        if (opt.secondaryReply || opt.xuReply) {
          secMsgs.push({ sender: "incoming", text: fmt(opt.secondaryReply || opt.xuReply), time: afterTime });
        }
        const deferSocialArcs = ["arc_bistro", "arc_archive", "arc_ferry", "arc_party"];
        if (deferSocialArcs.includes(arcId) && arcObj.day3Butterfly && arcObj.day3Butterfly.socialPost) {
          const sp = arcObj.day3Butterfly.socialPost;
          if (!gameState.socialPosts.some((p) => p.id === sp.id)) {
            gameState.socialPosts.unshift({ ...sp, body: fmt(sp.body) });
            gameState.unreadBadges.feed = (gameState.unreadBadges.feed || 0) + 1;
          }
        }
        if (opt.id === "arc_archive_enter") {
          const ph = unlockExtraPhoto("elevator_dark");
          if (ph) {
            enqueueChatScene("xu_jiayan", {
              messages: [{ sender: "incoming", text: "剛才停電卡在五樓時拍下的電梯畫面，已同步存入相簿。", photoId: ph.id, time: "19:41" }],
              options: [],
              priority: "normal"
            });
          }
        } else if (opt.id === "arc_ferry_go") {
          SoundEngine.setAmbient("rain");
          const ph = unlockExtraPhoto("pier_rain");
          if (ph) {
            enqueueChatScene("xu_jiayan", {
              messages: [{ sender: "incoming", text: "暴雨封路滯留的西岸舊碼頭現場照，已存入相簿。", photoId: ph.id, time: "19:41" }],
              options: [],
              priority: "normal"
            });
          }
        } else if (arcMeta && arcMeta.eventPhotoScene) {
          const expectedMeta = DATA.extraPhotos && DATA.extraPhotos[arcMeta.eventPhotoScene];
          if (expectedMeta && !gameState.photos.some((p) => p.id === expectedMeta.id)) {
            const ph = unlockExtraPhoto(arcMeta.eventPhotoScene);
            if (ph) {
              enqueueChatScene(hostId || secId, {
                messages: [{ sender: "incoming", text: fmt(arcMeta.eventPhotoCaption || expectedMeta.title), photoId: ph.id, time: "19:41" }],
                options: [],
                priority: "normal"
              });
            }
          }
        }
        if (secMsgs.length > 0) {
          enqueueChatScene(secId, { messages: secMsgs, options: [], priority: "normal" });
        }
        if (opt.clueText || opt.strangerNote) {
          const cTitle = opt.clueTitle || `Day ${gameState.day} 現場紀錄`;
          const cText = opt.clueText || opt.strangerNote;
          addClue("clue_d3_arc_event", cTitle, cText);
          showToast("備忘錄已記錄", cTitle, true);
        }
        // Day 3 晚間 21:15 觸發異常錨點訊息；Day 2 與 Day 4 不提前觸發或重複觸發
        SoundEngine.stopHeartbeat();
        if (gameState.truth.storyArc === "arc_ferry") SoundEngine.setAmbient("off");
        if (gameState.day === 3) {
          triggerDay3AnchorEvent();
        }
        if (gameState.day === 4 && !gameState.flags.day4HangoutDone) {
          gameState.canAdvance = false;
          gameState.advanceLabel = "請先回覆任一位朋友的見面邀約";
          gameState.objectiveText = "輿論危機已處置完畢；今日還有一場線下見面尚未選擇，請打開『訊息』聯絡朋友。";
        } else {
          gameState.canAdvance = true;
          gameState.advanceLabel = gameState.day === 2
            ? "Day 2 突發包裹與預言查證已處理，可進入深夜 02:59"
            : `Day ${gameState.day} 白天事件已告一段落`;
          gameState.objectiveText = gameState.day === 2
            ? "包裹異常處置完成。查閱訊息與備忘錄後可進入深夜 02:59。"
            : "剛才似乎有朋友傳來了新訊息。查閱完畢後可進入深夜 02:59。";
        }
        renderHome();
        saveGame();
      });
      return;
    }

    if (opt.kind === "day3_anchor_reply") {
      const anchorId = gameState.truth.anomalyNPC;
      applyEffects({ targetAnchor: true, anomalyAwareness: 20 });
      sendDelayedIncoming(anchorId, opt.anchorFollowup, { suspense: false }, () => {
        addClue("clue_anchor_d3", `${DATA.npcs[anchorId].name} 的記憶錯位`, `${DATA.npcs[anchorId].name} 突然提起一件這條時間線從未發生過的記憶。`);
        saveGame();
      });
      return;
    }

    if (opt.kind === "day4_hangout") {
      gameState.flags.day4HangoutDone = true;
      if (chatId === "sister_nian") unlockChildhoodSecret();
      recordNpcEngagement(chatId, "hangouts");
      recordNpcEngagement(chatId, "positiveReplies");
      ALL_NPC_IDS.forEach((id) => {
        const c = gameState.chats[id];
        if (!c) return;
        c.pendingOptions = (c.pendingOptions || []).filter(
          (o) => o.kind !== "day4_hangout" && o.id !== `d4_checkin_${id}`
        );
        if (Array.isArray(c.sceneQueue)) {
          c.sceneQueue = c.sceneQueue.filter((sc) => sc.tag !== "day4_hangout");
        }
        if (id !== chatId && gameState.npcs[id]) {
          // 選擇赴約某人時，其他未被赴約對象會自然略感冷落，避免輕鬆刷滿全部 6 人
          gameState.npcs[id].trust = clamp(gameState.npcs[id].trust - 3, 0, 100);
        }
        flushChatSceneQueue(id);
      });
      applyEffects(opt.effects);
      if (opt.clueText && opt.effects.unlockClue) {
        addClue(opt.effects.unlockClue, opt.clueTitle || `${DATA.npcs[chatId].name} 的深度見面紀錄`, opt.clueText);
      }
      syncGameClock("17:20");
      pushMessage(chatId, { sender: "system", text: fmt(opt.summary), time: "17:20" });
      if (currentChatId === chatId) renderChatMessages(chatId);

      const finishHangout = () => {
        if (chatId === "dr_gu") {
          const ph = unlockExtraPhoto("hospital_corridor");
          if (ph) {
            enqueueChatScene("dr_gu", {
              messages: [{ sender: "incoming", text: "2023/12/09 凌晨三點聖安醫院急診走廊留檔照。", photoId: ph.id, time: "17:23" }],
              options: [],
              priority: "normal"
            });
          }
        } else if (chatId === "xu_jiayan" || chatId === "reporter_song") {
          const ph = unlockExtraPhoto("archive_1209");
          if (ph) {
            enqueueChatScene(chatId, {
              messages: [{ sender: "incoming", text: "三年前北區舊檔案 1209 封存卷宗的偷拍影本。", photoId: ph.id, time: "17:23" }],
              options: [],
              priority: "normal"
            });
          }
        }
        if (!gameState.flags.day4Anchor2Triggered && gameState.anomalyStatus !== "anchored") {
          gameState.flags.day4Anchor2Triggered = true;
          triggerSubtleAnchorAnomaly(1, "19:45");
        }
        if (getArcBurstDay(gameState.truth.storyArc) === 4 && !gameState.flags.day3ChoiceMade) {
          gameState.canAdvance = false;
          gameState.advanceLabel = "請先處理宋清霧的社群輿論危機";
          gameState.objectiveText = "見面已完成，但宋清霧傳來的社群點名危機尚未處置，請前往回覆。";
        } else {
          gameState.canAdvance = true;
          gameState.advanceLabel = "今日見面已完成，可進入深夜 02:59";
        }
        renderHome();
        saveGame();
      };

      const seqMsgs = Array.isArray(opt.npcMessages) ? opt.npcMessages : [];
      if (seqMsgs.length === 0) {
        finishHangout();
      } else {
        const sendSeq = (idx) => {
          const t = addMinutes("17:20", idx + 1);
          const isLast = idx >= seqMsgs.length - 1;
          sendDelayedIncoming(chatId, seqMsgs[idx], { explicitTime: t }, () => {
            if (isLast) finishHangout();
            else sendSeq(idx + 1);
          });
        };
        sendSeq(0);
      }
      return;
    }

    if (opt.kind === "day5_anchor_confront") {
      gameState.flags.day5AnchorReplied = true;
      if (opt.effects && opt.effects.trust > 0) recordNpcEngagement(chatId, "positiveReplies");
      applyEffects(opt.effects);
      sendDelayedIncoming(chatId, opt.npcReply, {}, () => {
        // 獎勵一：若處於 anchored 狀態，Day 5 晚上主動傳來「雙重視野」獨家客觀情報
        if (gameState.anomalyStatus === "anchored" && !gameState.flags.day5DualVisionSent) {
          gameState.flags.day5DualVisionSent = true;
          const dvText = DATA.anomalyStatusPayloads.anchoredDualVision[gameState.truth.contactIdentity];
          sendDelayedIncoming(chatId, dvText, { explicitTime: "21:30" }, () => {
            addClue("clue_dual_vision", `${DATA.npcs[chatId].name} 的雙重視野觀察`, dvText);
            showToast("備忘錄已更新", `${DATA.npcs[chatId].name} 分享了一段清晰的異常記憶碎片`, false);
            saveGame();
          });
        }
        gameState.canAdvance = true;
        gameState.advanceLabel = "今日對話已處理，準備進入 Day 5 深夜 02:59";
        renderHome();
        saveGame();
      });
      return;
    }

    if (opt.kind === "day6_confess") {
      if (gameState.day6RevealedNpcId) {
        renderChatOptions(chatId);
        return;
      }
      gameState.day6RevealedNpcId = chatId;
      gameState.flags.day6Confessed = true;
      gameState.flags.day6ConfessCount = 1;
      // 嚴格限制 Day 6 僅能向 1 位 NPC 攤牌：立即移除全部角色聊天室與佇列中的攤牌選項
      lockRemainingDay6Confessions();

      const legacyCfg = DATA.days[6].daytime.confessionOptions[chatId];
      const tierCfg = DATA.day6ConfessionTiers && DATA.day6ConfessionTiers.npcs[chatId];
      const highMin = (DATA.day6ConfessionTiers && DATA.day6ConfessionTiers.thresholds.highTrustMin) || 75;
      const midMin = (DATA.day6ConfessionTiers && DATA.day6ConfessionTiers.thresholds.midTrustMin) || 45;
      const hasPhotoProof = Boolean(gameState.photoProofAllies && gameState.photoProofAllies[chatId]);
      const effectiveHighMin = hasPhotoProof ? Math.min(65, highMin) : highMin;
      const isAnchor = chatId === gameState.truth.anomalyNPC;
      const isUnanchoredAnomaly = isAnchor && gameState.anomalyStatus !== "anchored";
      const currentTrust = gameState.npcs[chatId] ? gameState.npcs[chatId].trust : 0;

      let replyText = "";
      let resultRecord = {
        npcId: chatId,
        npcName: DATA.npcs[chatId].name,
        trust: currentTrust,
        tier: "mid",
        chipName: null,
        backlashLabel: null,
        usedPhotoProof: false,
        effectiveThreshold: effectiveHighMin,
        proofPreventedBacklash: false
      };

      // 嚴格禁止在 Day 6 攤牌自動加好感或灌滿 trust！純粹進行信任、物證與異常狀態驗收檢定
      if (gameState.evidenceLost && (chatId === "xu_jiayan" || chatId === "reporter_song")) {
        resultRecord.tier = "sabotaged";
        resultRecord.backlashLabel = "先前遭誘導刪除關鍵日誌，對方拒絕介入";
        replyText = chatId === "xu_jiayan"
          ? "「你之前把我分享給你的伺服器異常日誌刪得一乾二淨，現在叫我拿什麼幫你查？沒有底層證據，我沒辦法介入。」"
          : "「你前兩天突然把我封鎖了四十八小時，還刪了關鍵紀錄，現在才跑來找我合作？抱歉，我沒辦法信任一個會幫對方毀滅證據的人。」";
      } else if (currentTrust >= effectiveHighMin) {
        if (isUnanchoredAnomaly) {
          resultRecord.tier = "anomaly_blocked";
          resultRecord.backlashLabel = "該角色為未安撫定錨之異常點，認知混亂無法交出籌碼";
          replyText = tierCfg ? tierCfg.anomalyBlocked.reply : (
            gameState.anomalyStatus === "shattered"
              ? DATA.anomalyStatusPayloads.shatteredDay6Refusal
              : DATA.anomalyStatusPayloads.ignoredDay6Refusal
          );
          if (tierCfg) {
            addClue(`clue_d6_blocked_${chatId}`, tierCfg.anomalyBlocked.clueTitle, tierCfg.anomalyBlocked.clueText);
          }
        } else {
          // 高信任（或持有物理相片物證達 65 分）且非失控異常點：攤牌成功，正式納入 Day 7 現實盟友與籌碼
          resultRecord.tier = "high";
          resultRecord.usedPhotoProof = hasPhotoProof;
          replyText = tierCfg ? tierCfg.highTrust.reply : legacyCfg.successReply;
          if (hasPhotoProof && currentTrust < highMin) {
            replyText = `「要不是你之前把那張圖直接傳給我看，我今天只會當你在胡說……好，我信你一次。」\n\n${replyText}`;
            if (!Array.isArray(gameState.photoBreakthroughs)) gameState.photoBreakthroughs = [];
            gameState.photoBreakthroughs.push(`Day 6 攤牌【${DATA.npcs[chatId].name}】：憑先前轉傳的相片物證將門檻從 ${highMin} 放寬至 ${effectiveHighMin}，在信任 ${currentTrust} 下成功說服並解鎖盟友`);
          }
          if (!gameState.activeAllies.includes(chatId)) {
            gameState.activeAllies.push(chatId);
          }
          if (tierCfg && tierCfg.chip) {
            resultRecord.chipName = tierCfg.chip.name;
            if (!gameState.activeRealityChips.some((c) => c.chipId === tierCfg.chip.id)) {
              gameState.activeRealityChips.push({
                npcId: chatId,
                npcName: tierCfg.npcName,
                chipId: tierCfg.chip.id,
                chipName: tierCfg.chip.name,
                badge: tierCfg.chip.badge
              });
            }
            addClue(`clue_chip_${tierCfg.chip.id}`, tierCfg.highTrust.clueTitle, tierCfg.highTrust.clueText);
          }
          if (chatId === "xu_jiayan" && legacyCfg && legacyCfg.deductionHints) {
            addClue("clue_xu_deduction", "許嘉言底層技術紀錄", legacyCfg.deductionHints[gameState.truth.contactIdentity]);
          }
        }
      } else if (currentTrust >= midMin || hasPhotoProof) {
        // 中信任（45 <= trust < effectiveHighMin），或雖低於 45 但持有物理相片物證（免疫低信任反噬！）
        resultRecord.tier = "mid";
        resultRecord.usedPhotoProof = hasPhotoProof;
        if (hasPhotoProof && currentTrust < midMin) {
          resultRecord.proofPreventedBacklash = true;
          replyText = `「老實說我原本真的以為你這幾天是不是瘋了……但看在之前那張照片確實不假的分上，我不會把你當成在胡說或到處亂講。只是現在要我立刻押上身家跟你介入，我還做不到。」`;
          if (!Array.isArray(gameState.photoBreakthroughs)) gameState.photoBreakthroughs = [];
          gameState.photoBreakthroughs.push(`Day 6 攤牌【${DATA.npcs[chatId].name}】：因先前已交出物理相片物證，成功免疫低信任反噬（信任 ${currentTrust}）`);
        } else {
          replyText = tierCfg ? tierCfg.midTrust.reply : legacyCfg.failReply;
          if (tierCfg) {
            addClue(`clue_d6_mid_${chatId}`, tierCfg.midTrust.clueTitle, tierCfg.midTrust.clueText);
          }
        }
      } else {
        // 低信任（trust < 45）：真實反噬劇情
        resultRecord.tier = "low";
        SoundEngine.playGlitch();
        triggerGlitchBurst(true);
        adjustAnomalyLevel(10);
        gameState.timelineStability = clamp(gameState.timelineStability - 8, 0, 100);
        replyText = tierCfg ? tierCfg.lowTrust.reply : legacyCfg.failReply;

        if (tierCfg && tierCfg.lowTrust) {
          const lt = tierCfg.lowTrust;
          resultRecord.backlashLabel = lt.backlashLabel;
          gameState.backlashFlags[lt.backlashFlag] = true;
          addClue(`clue_d6_backlash_${chatId}`, lt.clueTitle, lt.clueText);

          if (chatId === "reporter_song") {
            gameState.backlashFlags.betrayedBySong = true;
            if (lt.aftermathNews) {
              gameState.newsItems.unshift({
                id: "news_song_doxxing_" + Date.now(),
                source: "城市熱點快訊",
                time: gameState.currentTime,
                headline: lt.aftermathNews.headline,
                summary: lt.aftermathNews.summary,
                anomaly: true
              });
            }
            if (lt.aftermathFeed) {
              gameState.socialPosts.unshift({
                id: "post_song_doxxing_" + Date.now(),
                author: lt.aftermathFeed.author,
                handle: "@song_press",
                time: "剛剛",
                body: lt.aftermathFeed.text,
                likes: 864,
                comments: ["路人：這截圖背景好像是北區某大樓……", "網友：1209 又爆大瓜了？"],
                anomaly: true
              });
              gameState.unreadBadges.feed += 1;
            }
          } else if (chatId === "dr_gu") {
            gameState.backlashFlags.flaggedByGu = true;
            if (lt.aftermathNotice) {
              pushMessage("sister_nian", { sender: "system", text: lt.aftermathNotice, time: gameState.currentTime });
              gameState.timelineLog.push({ id: "tl_gu_flag_" + Date.now(), label: "Day 6 醫療通報", text: lt.aftermathNotice });
            }
          } else if (chatId === "xu_jiayan") {
            gameState.backlashFlags.techAccessRevoked = true;
            if (lt.aftermathNotice) {
              gameState.terminalLogs.push("[WARN] " + lt.aftermathNotice);
              gameState.unreadBadges.anomaly = (gameState.unreadBadges.anomaly || 0) + 1;
            }
          } else if (lt.aftermathNotice) {
            pushMessage(chatId, { sender: "system", text: lt.aftermathNotice, time: gameState.currentTime });
          }
        }
      }

      gameState.confessionResults.push(resultRecord);
      sendDelayedIncoming(chatId, replyText, {}, () => {
        gameState.canAdvance = true;
        gameState.advanceLabel = `已向 ${DATA.npcs[chatId].name} 攤牌，可繼續日常對話或進入 Day 6 凌晨 02:59 最終對質`;
        renderHome();
        saveGame();
      });
      return;
    }

    if (opt.kind === "npc_daily") {
      // 日常閒聊單次正信任增幅上限為 +4，避免不經策略經營就輕易把 6 人全刷滿
      const balancedEffects = opt.effects ? JSON.parse(JSON.stringify(opt.effects)) : null;
      const isColdRelation = gameState.npcs[chatId] && DATA.trustFeedbackSystem && gameState.npcs[chatId].trust < DATA.trustFeedbackSystem.lowTrustThreshold;
      if (balancedEffects) {
        if (typeof balancedEffects.trust === "number" && balancedEffects.trust > 0) {
          const dailyCap = chatId === "zhou_yuan" ? 6 : 4;
          balancedEffects.trust = isColdRelation ? Math.min(2, balancedEffects.trust) : Math.min(dailyCap, balancedEffects.trust);
        }
        if (balancedEffects.npcChanges) {
          Object.keys(balancedEffects.npcChanges).forEach((nid) => {
            if (typeof balancedEffects.npcChanges[nid].trust === "number" && balancedEffects.npcChanges[nid].trust > 0) {
              balancedEffects.npcChanges[nid].trust = isColdRelation
                ? Math.min(2, balancedEffects.npcChanges[nid].trust)
                : Math.min(4, balancedEffects.npcChanges[nid].trust);
            }
          });
        }
      }
      if (balancedEffects && (
        (balancedEffects.npc === chatId && typeof balancedEffects.trust === "number" && balancedEffects.trust > 0) ||
        (balancedEffects.npcChanges && balancedEffects.npcChanges[chatId] && typeof balancedEffects.npcChanges[chatId].trust === "number" && balancedEffects.npcChanges[chatId].trust > 0)
      )) {
        recordNpcEngagement(chatId, "positiveReplies");
      }
      applyEffects(balancedEffects);
      emitChoiceFeedback(balancedEffects);
      if (opt.effects && opt.effects.unlockClue) {
        const clueMap = {
          clue_gu_1209_slip: {
            title: "顧沉對 2023/12/09 舊病歷的迴避",
            text: "顧沉提到記者宋清霧在打聽 2023 年 12 月 9 日的聖安醫院舊病歷，追問時他只含糊稱那是『早就結案封存的突發急診意外』並迅速轉開話題。"
          },
          clue_song_1209_site: {
            title: "1209 事故起點：北岸舊防波堤側門",
            text: "宋清霧透露三年前 2023/12/09 凌晨三點被壓下來的意外中，救護車是從北岸舊防波堤側門開往聖安醫院的。"
          }
        };
        const mapped = clueMap[opt.effects.unlockClue];
        addClue(
          opt.effects.unlockClue,
          opt.clueTitle || (mapped && mapped.title) || `${DATA.npcs[chatId].name} 的異常線索`,
          opt.clueText || (mapped && mapped.text) || opt.npcReply
        );
      }
      let dailyReplyText = opt.npcReply;
      if (isColdRelation && DATA.trustFeedbackSystem.lowTrustColdReplies[chatId]) {
        dailyReplyText = pickRandom(DATA.trustFeedbackSystem.lowTrustColdReplies[chatId]);
      }
      sendDelayedIncoming(chatId, dailyReplyText, {}, () => {
        if (gameState.day === 1 && gameState.phase === "day") {
          gameState.canAdvance = true;
          gameState.advanceLabel = "已完成今日日常互動，可推進至 Day 2";
          renderHome();
        }
        if (gameState.day === 2 && gameState.phase === "day") {
          const arcD2Id = gameState.truth && gameState.truth.storyArc;
          if (getArcBurstDay(arcD2Id) === 2 && !gameState.flags.day3ChoiceMade) {
            gameState.canAdvance = false;
            gameState.objectiveText = "許嘉言傳來了走廊深夜包裹急件，請先查看並決定處置方式。";
          } else {
            gameState.canAdvance = true;
            gameState.advanceLabel = "預言查證與日常已處理，可進入 Day 2 深夜 02:59";
          }
          renderHome();
        }
        advanceChatOptionQueue(chatId);
        saveGame();
      });
    }
  }

  /* ========================================================================
     13之二、T0 → T1 → T2 動態因果守恆引擎 & 夜間單一行動配額系統 & 禁斷底牌 death_cert
     ======================================================================== */
  function getActiveArcMeta(state = gameState) {
    const arcId = (state && state.truth && state.truth.storyArc) || "arc_bistro";
    const baseArc = (DATA.storyArcs && DATA.storyArcs[arcId]) || (DATA.storyArcs && DATA.storyArcs.arc_bistro) || { id: arcId, title: "1209 靜默閉環" };
    const integ = (DATA.arcIntegration && DATA.arcIntegration[arcId]) || (DATA.arcIntegration && DATA.arcIntegration.arc_bistro) || {};
    const fallbackTitle = String(baseArc.title || "1209 靜默閉環").replace(/（[^）]*型）/g, "").trim();
    return {
      ...baseArc,
      ...integ,
      id: arcId,
      displayTitle: integ.displayTitle || fallbackTitle,
      eventPhotoScene: integ.eventPhotoScene || "stalker_street",
      eventPhotoCaption: integ.eventPhotoCaption || "與本局主線相關的現場影像，已同步存入相簿。",
      day5AnonPost: integ.day5AnonPost || "【匿名預告】12 月 9 日，三年前的 1209 靜默將再次逼近。",
      day7ClimaxText: integ.day7ClimaxText || "2026 年 12 月 9 日，三年前 1209 的週期重疊已正式抵達臨界點。",
      t1StrangerNews: integ.t1StrangerNews || null,
      endingClosure: integ.endingClosure || { survival: "", tragic: "" }
    };
  }

  function isDeathCertDecoded() {
    if (!gameState) return false;
    const tier = gameState.loopTier || getLoopTier(metaState);
    return Boolean(tier >= 2 || (gameState.anomalyLevel || 0) >= 65);
  }

  function getDeathCertDynamicCaption(photo) {
    const dcSys = DATA.deathCertSystem || {};
    const base = isDeathCertDecoded()
      ? (dcSys.decodedCaption || (photo && photo.caption) || "")
      : (dcSys.redactedCaption || (photo && photo.caption) || "");
    const parts = [fmt(base)];
    if (gameState && gameState.timeline === "T2" && dcSys.t2FlickerNote) {
      parts.push(dcSys.t2FlickerNote);
    }
    if (gameState && gameState.deathCertUsed && dcSys.overloadNote) {
      parts.push(dcSys.overloadNote);
    }
    return parts.filter(Boolean).join("\n\n");
  }

  function unlockDeathCert(sourcePath, { onProceed = null } = {}) {
    if (!gameState || gameState.deathCertUnlocked) return null;
    const dcSys = DATA.deathCertSystem || {};
    gameState.deathCertUnlocked = true;
    gameState.deathCertSource = sourcePath || "t2_abyss";

    let photo = gameState.photos.find((p) => p.scene === "death_cert" || p.id === "photo_death_cert");
    if (!photo) {
      photo = {
        id: "photo_death_cert",
        title: dcSys.title || "ER_DRAFT_20231209_0318.SCAN",
        category: "anomaly",
        scene: "death_cert",
        dateStamp: dcSys.dateStamp || "2023/12/09 03:18",
        caption: fmt(dcSys.redactedCaption || ""),
        mutated: false,
        inspected: false,
        isForbiddenTrump: true
      };
      gameState.photos.unshift(photo);
      gameState.unreadBadges.gallery = (gameState.unreadBadges.gallery || 0) + 1;
    }
    gameState.terminalLogs.push("[FORBIDDEN_DOC] ST_ANN_ER_DRAFT_1209 // SEALED_VOID");
    addClue(
      "clue_death_cert_acquired",
      "取得聖安 2023/12/09 03:18 作廢死亡證草稿",
      sourcePath === "quota_dig"
        ? "你犧牲當晚社交與安撫配額，潛查出聖安醫院急診室於 2023/12/09 03:18 開出一半並蓋印「作廢／封存」的個人死亡證明草稿。"
        : "T2 現實裂縫於高頻共振下滲出一份聖安醫院急診室 2023/12/09 03:18 作廢封存的個人死亡證明草稿。"
    );
    if (typeof SoundEngine.playInspectDread === "function") SoundEngine.playInspectDread();
    else SoundEngine.playHeartbeat(0.75);
    triggerGlitchBurst(true);
    renderHomeBadges();
    saveGame();

    const decoded = isDeathCertDecoded();
    const intro = sourcePath === "quota_dig"
      ? "你在封存備份槽最底層拖出一份泛黃掃描件——那是 2023/12/09 03:18 聖安醫院急診室開出一半、蓋著「作廢／封存」紅印的死亡證明草稿，姓名欄竟印著你的名字。"
      : "T2 的時間線裂縫發出低沉撕裂聲——相簿最頂端無聲滲出一份 2023/12/09 03:18 聖安醫院急診室「作廢／封存」的死亡證明草稿，姓名欄赫然印著你的名字。";
    const statusLine = decoded
      ? "\n\n（你的共振已穿透塗黑墨層，隱約看清了死因與私章！）"
      : "\n\n（臨床死因與簽章目前仍被厚重墨塊封存：[██████ 已塗黑封存]。）";

    showSysModal({
      title: "⚠ 禁斷檔案浮現：2023/12/09 03:18",
      body: intro + statusLine,
      danger: true,
      vertical: true,
      buttons: [
        {
          label: "立即在相簿打開檢視這份封存死亡證草稿",
          danger: true,
          onClick: () => {
            openApp("gallery");
            openLightbox(photo.id);
          }
        },
        {
          label: onProceed ? "先收進相簿，直接進入深夜 02:59" : "壓下寒意，先留在相簿裡冷靜思索",
          subtle: true,
          onClick: () => {
            if (typeof onProceed === "function") onProceed();
          }
        }
      ]
    });
    return photo;
  }

  function maybeTriggerDeathCertPathA() {
    if (!gameState || gameState.deathCertUnlocked || gameState.isOriginRoute || gameState.isEnded) return false;
    if (gameState.day >= 4 && gameState.timeline === "T2" && (gameState.anomalyLevel || 0) >= 55) {
      unlockDeathCert("t2_abyss");
      return true;
    }
    return false;
  }

  function syncTimelineWithStability(reasonText) {
    if (!gameState || isSyncingTimeline || gameState.isOriginRoute || gameState.isEnded || gameState.phase === "ending") return false;
    const stab = typeof gameState.timelineStability === "number" ? gameState.timelineStability : 100;
    const anom = typeof gameState.anomalyLevel === "number" ? gameState.anomalyLevel : 0;
    isSyncingTimeline = true;
    try {
      if (gameState.timeline === "T0" && stab <= 68) {
        advanceTimelineStage(reasonText || "現實穩定度跌入偏移區間（≤68%），時間線滑入 T1。");
        return true;
      }
      if (gameState.timeline === "T1" && (stab <= 45 || anom >= 75)) {
        const defaultReason = (anom >= 75 && stab > 45)
          ? "高頻異常過載（異常度 ≥75%）引發因果崩潰，時間線由 T1 滑入 T2。"
          : "現實穩定度跌入危險區間（≤45%），時間線滑入 T2。";
        advanceTimelineStage(reasonText || defaultReason);
        return true;
      }
      return false;
    } finally {
      isSyncingTimeline = false;
    }
  }

  function advanceTimelineStage(reasonText) {
    if (!gameState) return;
    if (gameState.timeline === "T0") {
      gameState.timeline = "T1";
      gameState.timelineDrift = true;
      triggerGlitchBurst(false);
      showToast("時間線偏移偵測", "當前時間線已由 T0 推進至 T1", true);
      if (reasonText) {
        gameState.timelineLog.push({ id: "tl_shift_t1_" + Date.now(), label: `Day ${gameState.day} [T0 → T1]`, text: reasonText });
      }
      triggerT1CausalFallout();
    } else if (gameState.timeline === "T1") {
      gameState.timeline = "T2";
      gameState.timelineDrift = true;
      triggerGlitchBurst(true);
      showToast("嚴重因果偏移", "當前時間線已推進至 T2，現實穩定度劇烈波動", true);
      if (reasonText) {
        gameState.timelineLog.push({ id: "tl_shift_t2_" + Date.now(), label: `Day ${gameState.day} [T1 → T2]`, text: reasonText });
      }
      triggerT2CausalFallout();
    }
    recordFlowchartNode("tl_" + gameState.timeline);
    updateThemeAndStatus();
  }

  function applyT1ScapegoatAndMandela(dayNum) {
    if (!gameState) return;
    const arcMeta = getActiveArcMeta(gameState);
    const dNum = dayNum || gameState.day || 1;
    const timeStr = gameState.currentTime || "10:20";

    if (!gameState.t1NewsScapegoatFired && arcMeta && arcMeta.t1StrangerNews) {
      const sn = arcMeta.t1StrangerNews;
      gameState.t1NewsScapegoatFired = true;
      gameState.t1ScapegoatHeadline = fmt(sn.headline);
      gameState.newsItems.unshift({
        id: "news_t1_scapegoat_" + arcMeta.id,
        source: fmt("{{newsOutlet}}"),
        time: `Day ${dNum} ${timeStr}`,
        headline: fmt(sn.headline),
        summary: fmt(sn.summary),
        anomaly: true
      });
      gameState.unreadBadges.feed = (gameState.unreadBadges.feed || 0) + 1;
      addClue("clue_t1_stranger_scapegoat", sn.clueTitle, sn.clueText);
      gameState.causalFalloutLog.push(`T1 新聞替死效應：${fmt(sn.headline)}`);
      showToast("新聞突發：因果轉嫁", "原本指向你的風險，似乎落在了陌生路人身上……", true, () => openApp("feed"));
    }

    const mandelaCfg = DATA.causalFallout && DATA.causalFallout.t1MandelaRewrite;
    if (!gameState.t1MandelaRewritten && mandelaCfg) {
      gameState.t1MandelaRewritten = true;
      gameState.t1MandelaSummary = mandelaCfg.summary;
      if (gameState.bank && Array.isArray(gameState.bank.transactions)) {
        const tx = gameState.bank.transactions.find((t) => t.id === "tx_init_2");
        if (tx) {
          tx.title = mandelaCfg.txTitle;
          tx.anomaly = true;
          gameState.unreadBadges.finance = (gameState.unreadBadges.finance || 0) + 1;
        }
      }
      const normalCafe = gameState.photos.find((p) => p.id === "photo_normal_1");
      if (normalCafe && !String(normalCafe.caption || "").includes("半年前便已停業")) {
        normalCafe.caption = (normalCafe.caption || "") + mandelaCfg.photoCaptionAppend;
        gameState.unreadBadges.gallery = (gameState.unreadBadges.gallery || 0) + 1;
      }
      addClue(mandelaCfg.clueId, mandelaCfg.clueTitle, mandelaCfg.clueText);
      gameState.causalFalloutLog.push(`T1 曼德拉倒寫：${mandelaCfg.summary}`);
    }
    renderHomeBadges();
  }

  function triggerT1CausalFallout() {
    if (gameState.flags.t1FalloutTriggered || !DATA.causalFallout) return;
    gameState.flags.t1FalloutTriggered = true;

    const evt = pickRandom(DATA.causalFallout.t1CollateralEvents);
    const shouldDeferNextDay = (gameState.day || 1) < 6;
    if (shouldDeferNextDay) {
      if (!Array.isArray(gameState.pendingNextDayFallout)) gameState.pendingNextDayFallout = [];
      gameState.pendingNextDayFallout.push({
        targetDay: Math.min(6, (gameState.day || 1) + 1),
        kind: "t1_butterfly_package",
        time: "10:20"
      });
    } else {
      applyT1ScapegoatAndMandela(gameState.day || 6);
    }

    if (evt && isNightPhase(gameState)) {
      if (!Array.isArray(gameState.pendingNextDayFallout)) gameState.pendingNextDayFallout = [];
      gameState.pendingNextDayFallout.push({
        targetDay: Math.min(6, (gameState.day || 1) + 1),
        time: "15:35",
        npcId: evt.npcId,
        npcMessage: evt.npcMessage,
        clueId: `clue_${evt.id}`,
        clueTitle: evt.clueTitle,
        clueText: evt.clueText
      });
      gameState.causalFalloutLog.push(`進入 T1 後，因果守恆將於明日浮現新聞替死與舊紀錄倒寫，並波及 ${DATA.npcs[evt.npcId].name}（${evt.clueTitle}）。`);
    } else if (evt) {
      enqueueChatScene(evt.npcId, {
        messages: [{ sender: "incoming", text: fmt(evt.npcMessage), time: addMinutes(gameState.currentTime, 2) }],
        options: [],
        priority: "normal"
      });
      addClue(`clue_${evt.id}`, evt.clueTitle, evt.clueText);
      gameState.causalFalloutLog.push(`進入 T1 後，因果守恆將波及 ${DATA.npcs[evt.npcId].name}（${evt.clueTitle}）。`);
    }

    // 同步注入 T1 預言漂移紀錄
    const drift = DATA.causalFallout.t1t2DriftLogs[0];
    if (drift) {
      gameState.newsItems.unshift({
        id: "news_" + drift.id,
        source: fmt("{{newsOutlet}}"),
        time: `Day ${gameState.day} ${gameState.currentTime}`,
        headline: drift.newsHeadline,
        summary: drift.newsSummary,
        anomaly: true
      });
      addClue("clue_t1_drift", drift.clueTitle, drift.clueText);
      if (isNightPhase(gameState)) gameState.unreadBadges.feed += 1;
    }
    gameState.terminalLogs.push("[LOG] CAUSAL_SHIFT: T0 -> T1 // DRIFT_ACTIVE");
    renderHomeBadges();
  }

  function flushPendingNextDayFallouts(dayNum) {
    if (!gameState || !Array.isArray(gameState.pendingNextDayFallout) || gameState.pendingNextDayFallout.length === 0) return;
    const due = [];
    const remaining = [];
    gameState.pendingNextDayFallout.forEach((item) => {
      if (item && (item.targetDay || 0) <= dayNum) due.push(item);
      else if (item) remaining.push(item);
    });
    gameState.pendingNextDayFallout = remaining;

    due.forEach((item) => {
      if (item.kind === "t1_butterfly_package") {
        applyT1ScapegoatAndMandela(dayNum);
        return;
      }
      const eff = item.effects ? { ...item.effects } : null;
      const shouldShift = Boolean(eff && eff.timelineShift);
      const timelineBeforeEff = gameState.timeline;
      if (eff) {
        delete eff.timelineShift;
        if (eff.photoUnlock) unlockExtraPhoto(eff.photoUnlock);
        if (eff.fieldEvidence) gameState.fieldEvidence = true;
        applyEffects(eff);
      }
      if (item.newsHeadline) {
        gameState.newsItems.unshift({
          id: "news_ndf_" + Date.now() + "_" + Math.random().toString(36).slice(2, 5),
          source: fmt("{{newsOutlet}}"),
          time: `Day ${dayNum} ${item.time || "15:45"}`,
          headline: fmt(item.newsHeadline),
          summary: fmt(item.newsSummary || ""),
          anomaly: true
        });
        gameState.unreadBadges.feed = (gameState.unreadBadges.feed || 0) + 1;
      }
      if (item.clueId && item.clueTitle && item.clueText) {
        addClue(item.clueId, item.clueTitle, item.clueText);
      }
      if (item.npcId && item.npcMessage) {
        enqueueChatScene(item.npcId, {
          messages: [{ sender: "incoming", text: fmt(item.npcMessage), time: item.time || "15:45" }],
          options: [],
          priority: "normal"
        });
      }
      if (shouldShift && gameState.timeline === timelineBeforeEff) {
        if (item.suppressRandomT1Collateral && gameState.timeline === "T0") {
          gameState.flags.t1FalloutTriggered = true;
          gameState.causalFalloutLog.push(item.timelineLogReason || `Day ${dayNum} 下午：因果守恆代價已兌現。`);
          applyT1ScapegoatAndMandela(dayNum);
          const drift = DATA.causalFallout && DATA.causalFallout.t1t2DriftLogs && DATA.causalFallout.t1t2DriftLogs[0];
          if (drift) {
            gameState.newsItems.unshift({
              id: "news_" + drift.id,
              source: fmt("{{newsOutlet}}"),
              time: `Day ${dayNum} ${item.time || "15:45"}`,
              headline: drift.newsHeadline,
              summary: drift.newsSummary,
              anomaly: true
            });
            addClue("clue_t1_drift", drift.clueTitle, drift.clueText);
          }
          gameState.terminalLogs.push("[LOG] CAUSAL_SHIFT: T0 -> T1 // DRIFT_ACTIVE");
        }
        advanceTimelineStage(item.timelineLogReason || `Day ${dayNum}：昨日 03:00 干預指令的現實代價已兌現。`);
      }
      if (item.toastTitle) {
        showToast(item.toastTitle, item.toastBody || "", Boolean(item.toastAnomaly));
      }
    });
    renderHomeBadges();
  }

  function triggerT2CausalFallout() {
    if (gameState.flags.t2FalloutTriggered) return;
    gameState.flags.t2FalloutTriggered = true;

    gameState.timelineStability = clamp(gameState.timelineStability - 18, 0, 100);
    adjustAnomalyLevel(15);

    // 強制保證 idcard_orig.jpg 存在並覆寫變異為 idcard_mutated.jpg（保留動態玩家姓名疊字）
    let idPhoto = gameState.photos.find((p) => p.scene === "identity_erasure" || p.id === "photo_day1_future");
    if (!idPhoto && DATA.crises && DATA.crises.identity_erasure) {
      const c = DATA.crises.identity_erasure;
      idPhoto = {
        id: c.photoId,
        title: c.photoTitle,
        category: "anomaly",
        scene: "identity_erasure",
        dateStamp: c.dateStamp,
        caption: fmt(c.mutatedCaption),
        inspectClue: fmt(c.inspectClue),
        mutated: true,
        inspected: false
      };
      gameState.photos.unshift(idPhoto);
    } else if (idPhoto) {
      idPhoto.mutated = true;
      idPhoto.caption = fmt(DATA.crises.identity_erasure.mutatedCaption);
    }

    gameState.photos.forEach((p) => {
      if (p.scene === "childhood_photo") {
        p.mutated = true;
        if (p.unstableCaption) p.caption = fmt(p.unstableCaption);
      }
    });

    // 歷史改寫・人際排異：挑選目前信任度最低（同分依互動最少）的 1 位 NPC 觸發一次歷史淡化（trust -10，絕不重複）
    if (!gameState.t2FadedNpcId) {
      const candidates = ALL_NPC_IDS.slice().sort((a, b) => {
        const ta = (gameState.npcs[a] && gameState.npcs[a].trust) || 0;
        const tb = (gameState.npcs[b] && gameState.npcs[b].trust) || 0;
        if (ta !== tb) return ta - tb;
        const engA = (gameState.npcEngagement && gameState.npcEngagement[a]) || {};
        const engB = (gameState.npcEngagement && gameState.npcEngagement[b]) || {};
        const sumA = (engA.positiveReplies || 0) + (engA.nightActions || 0) + (engA.hangouts || 0);
        const sumB = (engB.positiveReplies || 0) + (engB.nightActions || 0) + (engB.hangouts || 0);
        return sumA - sumB;
      });
      const fadedId = candidates[0];
      if (fadedId && gameState.npcs[fadedId]) {
        gameState.t2FadedNpcId = fadedId;
        gameState.t2FadedNpcName = DATA.npcs[fadedId].name;
        gameState.npcs[fadedId].trust = clamp(gameState.npcs[fadedId].trust - 10, 0, 100);
        const fadeMap = (DATA.causalFallout && DATA.causalFallout.t2HistoryFadeMessages) || {};
        const fadeMsg = fadeMap[fadedId] || "「……不好意思，我一時想不起來我們什麼時候認識的。」";
        enqueueChatScene(fadedId, {
          messages: [{ sender: "incoming", text: fmt(fadeMsg), time: addMinutes(gameState.currentTime, 2) }],
          options: [],
          priority: "high"
        });
        addClue(
          "clue_t2_history_fade",
          `T2 歷史淡化：${DATA.npcs[fadedId].name} 對你變得陌生`,
          `進入 T2 後，現實排異率先沖淡了你與 ${DATA.npcs[fadedId].name} 的過往交集（信任 -10）。對方在訊息中開始記不起你為何存在於自己的通訊錄裡。`
        );
        gameState.causalFalloutLog.push(`T2 歷史淡化：${DATA.npcs[fadedId].name} 開始記不起你的過往（信任 -10）。`);
      }
    }

    // 觸發妹妹阿念的童年記憶錯置（若不是剛才已被挑為淡化對象）
    if (gameState.t2FadedNpcId !== "sister_nian") {
      enqueueChatScene("sister_nian", {
        messages: [{
          sender: "incoming",
          text: gameState.childhoodSecretUnlocked
            ? "「哥……我剛才翻相簿，我們小時候在舊家陽台那張合照怎麼突然糊掉了一半？而且你確定我們以前埋的是藍色彈珠嗎……我突然有點想不起來了。」"
            : "「哥……我剛才翻相簿，我們小時候在舊家陽台那張合照怎麼突然糊掉了一半？我突然有點想不起來那天我們在笑什麼了。」",
          time: addMinutes(gameState.currentTime, 1)
        }],
        options: [],
        priority: "normal"
      });
    }

    // T2 深層禁區裂縫殘影（T0 看不到，也是通往禁斷底牌 death_cert.jpg 的線索）
    const crackCfg = DATA.causalFallout && DATA.causalFallout.t2CrackEcho;
    if (!gameState.t2CrackEchoTriggered && crackCfg) {
      gameState.t2CrackEchoTriggered = true;
      addClue(crackCfg.clueId, crackCfg.clueTitle, crackCfg.clueText);
      gameState.terminalLogs.push("[CRACK_T2] 2023/12/09 03:18 // ST_ANN_ER_DRAFT :: BUFFER_LEAK");
      gameState.causalFalloutLog.push("T2 裂縫殘影敞開：釋出 2023/12/09 03:18 聖安醫院封存文件訊號。");
    }

    const echo = DATA.causalFallout && DATA.causalFallout.t1t2DriftLogs[1];
    if (echo) addClue("clue_t2_echo", echo.clueTitle, echo.clueText);
    gameState.causalFalloutLog.push("進入 T2 後現實穩定度劇降：證件照強制變異為 idcard_mutated.jpg，人際歷史出現排異淡化。");
    gameState.terminalLogs.push("[LOG] CAUSAL_SHIFT: T1 -> T2 // STABILITY_CRITICAL");
    gameState.unreadBadges.gallery += 1;
    renderHomeBadges();
  }

  function unlockChildhoodSecret() {
    if (!gameState) return;
    if (!gameState.flags || typeof gameState.flags !== "object") gameState.flags = {};
    const already = Boolean(gameState.childhoodSecretUnlocked || gameState.flags.childhoodSecretUnlocked);
    gameState.childhoodSecretUnlocked = true;
    gameState.flags.childhoodSecretUnlocked = true;
    if (!already) {
      addClue(
        "clue_childhood_tinbox",
        "童年私密回憶：舊家陽台鐵盒與手腕舊疤",
        "陪阿念聊起童年往事時確認：小時候你們在舊家陽台花盆底埋了一個生鏽的鐵皮糖果盒，裡面裝著一顆缺角的藍色彈珠，那天為了藏盒子還摔破左手腕留了道疤，連爸媽都不知道。可用來驗證自稱了解你的人。"
      );
    }
  }

  function lockRemainingDay6Confessions() {
    if (!gameState || !gameState.chats) return;
    ALL_NPC_IDS.forEach((id) => {
      const c = gameState.chats[id];
      if (!c) return;
      c.pendingOptions = (c.pendingOptions || []).filter((o) => o.kind !== "day6_confess");
      if (Array.isArray(c.sceneQueue)) {
        c.sceneQueue = c.sceneQueue
          .map((sc) => ({
            ...sc,
            options: (sc.options || []).filter((o) => o.kind !== "day6_confess")
          }))
          .filter((sc) => (sc.messages && sc.messages.length > 0) || (sc.options && sc.options.length > 0));
      }
      flushChatSceneQueue(id);
    });
  }

  function syncPendingQuotaBanner() {
    const el = $("pending-quota-banner");
    const txt = $("pending-quota-text");
    if (!el) return;
    const overlay = $("sys-modal-overlay");
    const modalOpen = Boolean(overlay && !overlay.classList.contains("hidden"));
    const onActiveGameScreen = Boolean(
      ($("screen-home") && $("screen-home").classList.contains("active")) ||
      ($("app-container") && $("app-container").classList.contains("active"))
    );
    if (
      gameState &&
      gameState.pendingQuotaAction &&
      gameState.phase === "day" &&
      !gameState.isOriginRoute &&
      onActiveGameScreen &&
      !modalOpen
    ) {
      const pq = gameState.pendingQuotaAction;
      if (txt) {
        txt.textContent = pq.type === "day5_dusk"
          ? "📌 尚未完成 Day 5 黃昏深談：點擊返回選擇"
          : `📌 尚未完成 Day ${pq.day} 今晚行動：點擊返回選擇`;
      }
      el.classList.remove("hidden");
    } else {
      el.classList.add("hidden");
    }
  }

  function deferQuotaModal(type, dayNum) {
    if (!gameState) return;
    gameState.pendingQuotaAction = { type, day: dayNum };
    saveGame();
    syncPendingQuotaBanner();
    renderHome();
    showToast("已暫時收起行動選單", "你可以先翻查訊息、相簿與備忘錄，準備好再點頂部提示條返回選擇。", false);
  }

  function reopenPendingQuotaModal() {
    if (!gameState || !gameState.pendingQuotaAction) return;
    const pq = gameState.pendingQuotaAction;
    if (pq.type === "day5_dusk") {
      openDay5DuskSprintQuota(() => startNight0300ForDay(5));
    } else {
      const d = pq.day === 4 ? 4 : 3;
      openNightActionQuota(d, () => startNight0300ForDay(d));
    }
  }

  /**
   * Day 3 晚 / Day 4 晚：夜間單一行動配額（3 選 1 Opportunity Cost）
   */
  function openNightActionQuota(dayNum, onFinished) {
    const quotaCfg = DATA.nightActionQuota && DATA.nightActionQuota[`day${dayNum}`];
    if (!quotaCfg) {
      if (typeof onFinished === "function") onFinished();
      return;
    }

    const markDoneAndProceed = () => {
      gameState.pendingQuotaAction = null;
      gameState.flags[`day${dayNum}NightActionDone`] = true;
      syncPendingQuotaBanner();
      saveGame();
      if (typeof onFinished === "function") onFinished();
    };

    const buttons = [
      {
        label: quotaCfg.optionA.label,
        onClick: () => openBlindAnchorPicker(
          dayNum,
          markDoneAndProceed,
          () => openNightActionQuota(dayNum, onFinished),
          () => deferQuotaModal("night", dayNum)
        )
      },
      {
        label: quotaCfg.optionB.label,
        onClick: () => {
          const optB = quotaCfg.optionB;
          recordNpcEngagement(optB.npcId, "nightActions");
          applyEffects(optB.effects);
          const bMsgs = [];
          if (optB.photoUnlock) {
            const ph = unlockExtraPhoto(optB.photoUnlock);
            if (ph) bMsgs.push({ sender: "incoming", text: optB.clueTitle, photoId: ph.id, time: "22:15" });
          }
          bMsgs.push({ sender: "incoming", text: fmt(optB.npcReply), time: "22:16" });
          enqueueChatScene(optB.npcId, { messages: bMsgs, options: [], priority: "normal" });
          addClue(optB.clueId, optB.clueTitle, optB.clueText);
          gameState.nightActionHistory.push(`Day ${dayNum} 晚：深入調查（${optB.clueTitle}）。`);
          showSysModal({
            title: "深夜調查完成",
            body: fmt(optB.summary),
            buttons: [{ label: "進入深夜 02:59", onClick: markDoneAndProceed }]
          });
        }
      },
      {
        label: quotaCfg.optionC.label,
        onClick: () => {
          const optC = quotaCfg.optionC;
          recordNpcEngagement(optC.npcId, "nightActions");
          if (optC.npcId === "sister_nian") unlockChildhoodSecret();
          applyEffects(optC.effects);
          if (optC.effects && optC.effects.realityAnchorShield) {
            gameState.realityAnchorShield += optC.effects.realityAnchorShield;
          }
          enqueueChatScene(optC.npcId, {
            messages: [{ sender: "incoming", text: fmt(optC.npcReply), time: "22:20" }],
            options: [],
            priority: "normal"
          });
          gameState.nightActionHistory.push(`Day ${dayNum} 晚：維繫現實情感錨點（陪伴 ${DATA.npcs[optC.npcId].name}｜異常值 -20）。`);
          showSysModal({
            title: "現實錨點已穩固",
            body: fmt(optC.summary),
            buttons: [{ label: "進入深夜 02:59", onClick: markDoneAndProceed }]
          });
        }
      }
    ];

    const inspectedList = Array.isArray(gameState.inspectedExifPhotos) ? gameState.inspectedExifPhotos : [];
    const canDigDeathCert = Boolean(
      !gameState.deathCertUnlocked &&
      (inspectedList.includes("photo_hospital_corridor") || inspectedList.includes("photo_archive_1209"))
    );
    if (canDigDeathCert) {
      buttons.push({
        label: "【深挖 1209 封存病歷】放棄今晚陪朋友與安撫異常點，獨自潛查聖安醫院 2023/12/09 封存草稿",
        danger: true,
        onClick: () => {
          gameState.pendingQuotaAction = null;
          gameState.flags[`day${dayNum}NightActionDone`] = true;
          gameState.canAdvance = true;
          gameState.advanceLabel = `已完成 1209 病歷潛查，可進入 Day ${dayNum} 深夜 02:59`;
          gameState.objectiveText = "你已取得 2023/12/09 聖安醫院封存死亡證草稿。可先於相簿檢視或核對，準備好再點擊下方按鈕進入深夜 02:59。";
          adjustAnomalyLevel(10);
          gameState.nightActionHistory.push(`Day ${dayNum} 晚：犧牲社交與安撫配額，潛查聖安醫院 2023/12/09 封存死亡證草稿（異常度 +10）。`);
          syncPendingQuotaBanner();
          renderHome();
          saveGame();
          unlockDeathCert("quota_dig", { onProceed: onFinished });
        }
      });
    }

    buttons.push({
      label: "暫時收起，先查看訊息與備忘錄",
      subtle: true,
      onClick: () => deferQuotaModal("night", dayNum)
    });

    showSysModal({
      title: quotaCfg.title,
      body: quotaCfg.prompt,
      vertical: true,
      buttons
    });
  }

  function openDay5DuskSprintQuota(onFinished) {
    const d5Cfg = DATA.nightActionQuota && DATA.nightActionQuota.day5;
    if (!d5Cfg || !d5Cfg.choices) {
      if (typeof onFinished === "function") onFinished();
      return;
    }
    const markDone = () => {
      gameState.pendingQuotaAction = null;
      gameState.flags.day5NightActionDone = true;
      syncPendingQuotaBanner();
      saveGame();
      if (typeof onFinished === "function") onFinished();
    };
    const buttons = ALL_NPC_IDS.map((npcId) => {
      const ch = d5Cfg.choices[npcId];
      return {
        label: ch.label,
        onClick: () => {
          recordNpcEngagement(npcId, "nightActions");
          if (npcId === "sister_nian") unlockChildhoodSecret();
          applyEffects(ch.effects);
          if (ch.effects && ch.effects.realityAnchorShield) {
            gameState.realityAnchorShield += ch.effects.realityAnchorShield;
          }
          syncGameClock("18:40");
          enqueueChatScene(npcId, {
            messages: [{ sender: "incoming", text: fmt(ch.npcReply), time: "18:42" }],
            options: [],
            priority: "normal"
          });
          const groundTag = (ch.effects && ch.effects.anomalyLevel < 0) ? ` / 異常值 ${ch.effects.anomalyLevel}` : "";
          gameState.nightActionHistory.push(`Day 5 黃昏：深入會面 ${DATA.npcs[npcId].name}（信任 +22${groundTag}）。`);
          showSysModal({
            title: "黃昏深談完成",
            body: fmt(ch.summary),
            buttons: [{ label: "進入 Day 5 深夜 02:59", onClick: markDone }]
          });
        }
      };
    });
    buttons.push({
      label: "暫時收起，先查看訊息與備忘錄",
      subtle: true,
      onClick: () => deferQuotaModal("day5_dusk", 5)
    });
    showSysModal({
      title: d5Cfg.title,
      body: d5Cfg.prompt,
      vertical: true,
      buttons
    });
  }

  function openBlindAnchorPicker(dayNum, onDone, onBack, onDefer) {
    const outcomes = DATA.nightActionQuota.anchorAttemptOutcomes;
    const buttons = ALL_NPC_IDS.map((npcId) => ({
      label: `${DATA.npcs[npcId].name}（${DATA.npcs[npcId].role}）`,
      onClick: () => {
        const isTrueAnchor = npcId === gameState.truth.anomalyNPC;
        syncGameClock("22:30");

        if (isTrueAnchor) {
          gameState.anomalyStatus = "anchored";
          recordNpcEngagement(npcId, "nightActions");
          if (npcId === "sister_nian") unlockChildhoodSecret();
          if (gameState.chats[npcId]) {
            gameState.chats[npcId].pendingOptions = (gameState.chats[npcId].pendingOptions || []).filter((o) => o.kind !== "subtle_anchor_anomaly");
            if (Array.isArray(gameState.chats[npcId].sceneQueue)) {
              gameState.chats[npcId].sceneQueue = gameState.chats[npcId].sceneQueue.filter(
                (sc) => sc.tag !== "subtle_anchor_anomaly" && !(sc.options || []).some((o) => o.kind === "subtle_anchor_anomaly")
              );
            }
            flushChatSceneQueue(npcId);
          }
          gameState.timelineStability = clamp(gameState.timelineStability + 15, 0, 100);
          gameState.npcs[npcId].trust = clamp(gameState.npcs[npcId].trust + 15, 0, 100);
          // 裂縫反噬一：主角自身異常度 +20 + 劇烈幻覺 Glitch
          adjustAnomalyLevel(20);
          triggerGlitchBurst(true);

          // 裂縫反噬二：敵方裂縫竊聽雙面刃（imposter / desperate_shifter / alt_lover 竊聽你說出的私密細節）
          const hostileEavesdroppers = ["imposter", "desperate_shifter", "alt_lover"];
          const isHostile = hostileEavesdroppers.includes(gameState.truth.contactIdentity);
          if (isHostile) {
            gameState.riftEavesdropped = true;
            gameState.trapDepth += 1;
            gameState.causalFalloutLog.push(`Day ${dayNum} 晚深度安撫異常點時，敵對聯絡人透過未閉合裂縫竊聽了你吐露的私密細節（trapDepth +1）。`);
          }

          const txt = fmt(outcomes.hitSuccessByNpc[npcId]);
          enqueueChatScene(npcId, {
            messages: [{ sender: "incoming", text: txt, time: "22:32" }],
            options: [],
            priority: "normal"
          });
          addClue(`clue_night_anchor_ok_${dayNum}`, `${DATA.npcs[npcId].name} 現實定錨成功（伴隨強烈反噬）`, `你消耗夜間配額穩住了 ${DATA.npcs[npcId].name}（穩定度 +15），但自身異常度劇增（+20），且口袋裡的手機在談話期間曾異常發燙，彷彿有誰隔著裂縫聽見了你們的對話。`);
          gameState.nightActionHistory.push(`Day ${dayNum} 晚：盲選安撫 ${DATA.npcs[npcId].name} → ✔ 命中真異常點定錨（穩定度 +15 / 異常度 +20${isHostile ? " / ⚠ 遭敵方裂縫竊聽" : ""}）。`);
          showSysModal({
            title: `與 ${DATA.npcs[npcId].name} 核對現實完成`,
            body: `${txt}\n\n（離開時，你感到劇烈耳鳴與視線閃爍；摸向口袋時，手機背蓋正異常發燙，麥克風指示燈似乎剛熄滅。）`,
            buttons: [{ label: "進入深夜 02:59", onClick: onDone }]
          });
        } else {
          gameState.npcs[npcId].trust = clamp(gameState.npcs[npcId].trust - 15, 0, 100);
          gameState.npcs[npcId].suspicion = clamp(gameState.npcs[npcId].suspicion + 12, 0, 100);
          const txt = fmt(outcomes.missBacklashByNpc[npcId]);
          enqueueChatScene(npcId, {
            messages: [{ sender: "incoming", text: txt, time: "22:32" }],
            options: [],
            priority: "normal"
          });
          gameState.nightActionHistory.push(`Day ${dayNum} 晚：盲選安撫 ${DATA.npcs[npcId].name} → ✘ 誤判正常人，浪費配額且對方信任下降。`);
          showSysModal({
            title: `${DATA.npcs[npcId].name} 似乎覺得你疑神疑鬼`,
            body: txt,
            danger: true,
            buttons: [{ label: "進入深夜 02:59", onClick: onDone }]
          });
        }
      }
    }));
    buttons.push({
      label: "← 返回上一步",
      subtle: true,
      onClick: () => {
        if (typeof onBack === "function") onBack();
      }
    });
    buttons.push({
      label: "暫時收起，先查看訊息與備忘錄",
      subtle: true,
      onClick: () => {
        if (typeof onDefer === "function") onDefer();
      }
    });
    showSysModal({
      title: "選擇你要親自出面安撫的對象",
      body: "回想這幾天對話與各處留下的細節，決定今晚親自去找誰談談：",
      vertical: true,
      buttons
    });
  }

  /* ========================================================================
     14. 靜默竄改引擎（Day 4 曼德拉效應）
     ======================================================================== */
  function executeSilentMutation() {
    if (gameState.silentMutated) return;
    gameState.silentMutated = true;

    const uMsgs = gameState.chats.unknown.messages;
    const targetMsg = uMsgs.find((m) => m.id === "d1_mandela_target");
    if (targetMsg) {
      targetMsg.text = fmt(DATA.days[1].night0300.mutableMessage.mutatedText);
      targetMsg.altered = true;
    }

    const futurePhoto = gameState.photos.find((p) => p.id === "photo_day1_future" || p.scene === "identity_erasure");
    if (futurePhoto && (futurePhoto.scene !== "identity_erasure" || gameState.timeline === "T2")) {
      const cMeta = DATA.crises[futurePhoto.scene] || DATA.crises.identity_erasure;
      futurePhoto.mutated = true;
      futurePhoto.caption = fmt(cMeta.mutatedCaption);
    }
  }

  function triggerMandelaDiscovered() {
    if (gameState.flags.discoveredMandela) return;
    gameState.flags.discoveredMandela = true;
    const mc = DATA.days[4].daytime.mandelaClue;
    addClue(mc.id, mc.title, mc.text);
    triggerGlitchBurst(false);
    showToast("備忘錄自動紀錄", "歷史紀錄似乎被悄悄改寫了……", true);
    saveGame();
  }

  /* ========================================================================
     15. 動態異常事件卡抽卡與渲染（12 張事件卡；death_cert 已移至三重加鎖系統）
     ======================================================================== */
  function drawDynamicEventCard() {
    const day = gameState.day;
    const candidates = DATA.eventCards.filter((card) => {
      if (card.manualOnly || card.id === "evt_death_cert") return false;
      if (gameState.usedEvents.includes(card.id)) return false;
      if (day < card.minDay || day > card.maxDay) return false;
      if (!card.requiresTruth) return true;
      const req = card.requiresTruth;
      if (req.bindAnchorNPC) return true;
      if (req.contactIdentity && req.contactIdentity !== gameState.truth.contactIdentity) return false;
      if (req.anyOf) {
        return req.anyOf.some((cond) => {
          if (cond.contactIdentity && cond.contactIdentity === gameState.truth.contactIdentity) return true;
          if (cond.day7Crisis && cond.day7Crisis === gameState.truth.day7Crisis) return true;
          return false;
        });
      }
      return true;
    });

    if (candidates.length === 0) return null;
    const specialized = candidates.filter((c) => c.requiresTruth !== null);
    const chosen = specialized.length > 0 ? pickRandom(specialized) : pickRandom(candidates);

    gameState.usedEvents.push(chosen.id);
    gameState.activeEventCards.push({ id: chosen.id, day, resolved: false, chosenChoiceId: null });

    injectEventCardIntoApp(chosen);
    gameState.unreadBadges[chosen.app] = (gameState.unreadBadges[chosen.app] || 0) + 1;
    showToast(fmt(chosen.notification.title), fmt(chosen.notification.body), true, () => openApp(chosen.app));
    renderHomeBadges();
    return chosen;
  }

  function injectEventCardIntoApp(card) {
    const nowTime = gameState.currentTime || "12:00";

    if (card.id === "evt_bank_future") {
      gameState.bank.transactions.unshift({
        id: "tx_evt_future",
        date: card.display.date,
        title: card.display.title,
        memo: fmt(card.display.memo),
        amount: card.display.amount,
        positive: true,
        anomaly: true,
        eventCardId: card.id
      });
    } else if (card.id === "evt_cal_anniv") {
      gameState.calendarEvents.unshift({
        id: "cal_evt_anniv",
        day: gameState.day,
        title: card.display.title,
        time: card.display.repeat,
        location: fmt(card.display.location),
        memo: card.display.memo,
        anomaly: true,
        eventCardId: card.id
      });
    } else if (card.id === "evt_photo_stranger" || card.id === "evt_death_cert") {
      gameState.photos.unshift({
        id: card.display.photoId,
        title: card.display.photoTitle,
        category: "anomaly",
        scene: card.display.canvasScene,
        dateStamp: card.display.dateStamp,
        caption: fmt(card.display.caption),
        mutated: false,
        inspected: false,
        eventCardId: card.id
      });
    } else if (card.id === "evt_npc_mandela") {
      const aId = gameState.truth.anomalyNPC;
      enqueueChatScene(aId, {
        messages: [{ sender: "incoming", text: fmt(card.display.message), time: nowTime }],
        options: buildEventChoiceOptions(card),
        priority: "normal"
      });
    } else if (card.id === "evt_unborn_child" || card.id === "evt_deleted_revive") {
      enqueueChatScene("unknown", {
        messages: [
          { sender: "system", text: `[異常來訊] ${card.display.sender}` },
          { sender: "incoming", text: fmt(card.display.message), time: nowTime }
        ],
        options: buildEventChoiceOptions(card),
        priority: "normal"
      });
    } else if (card.id === "evt_memory_wipe") {
      const others = ALL_NPC_IDS.filter((id) => id !== gameState.truth.anomalyNPC);
      const targetId = others[0];
      enqueueChatScene(targetId, {
        messages: [{ sender: "incoming", text: card.display.initialMessage, time: nowTime }],
        options: buildEventChoiceOptions(card, targetId),
        priority: "normal"
      });
    } else if (card.id === "evt_pre_news") {
      gameState.newsItems.unshift({
        id: "news_evt_pre",
        source: fmt(card.display.source),
        time: card.display.time,
        headline: fmt(card.display.headline),
        summary: fmt(card.display.summary),
        anomaly: true,
        eventCardId: card.id
      });
    } else if (card.id === "evt_social_ghost") {
      gameState.socialPosts.unshift({
        id: "post_evt_ghost",
        author: card.display.author,
        handle: card.display.handle,
        time: card.display.time,
        body: fmt(card.display.body),
        likes: 1,
        comments: [fmt(card.display.ghostComment)],
        anomaly: true,
        eventCardId: card.id
      });
    } else if (card.id === "evt_dual_birth") {
      addClue("clue_dual_birth_raw", card.display.title, card.display.body);
      gameState.activeEventCards.find((e) => e.id === card.id).needsNotesAction = true;
    } else if (card.id === "evt_self_warning") {
      gameState.terminalLogs.push("> [INTERCEPTED_SELF_NOTE]: " + card.display.logText);
      gameState.activeEventCards.find((e) => e.id === card.id).needsTerminalAction = true;
    }
  }

  function buildEventChoiceOptions(card, extraNpcId = null) {
    return card.choices.map((ch) => ({
      id: ch.id,
      label: ch.label,
      playerText: ch.label,
      kind: "event_card_choice",
      cardId: card.id,
      choice: ch,
      extraNpcId
    }));
  }

  function attachEventChoicesToChat(chatId, card, extraNpcId = null) {
    enqueueChatScene(chatId, {
      messages: [],
      options: buildEventChoiceOptions(card, extraNpcId),
      priority: "normal"
    });
  }

  function resolveEventChoice(cardId, choice, extraNpcId = null, chatId = null) {
    const inst = gameState.activeEventCards.find((e) => e.id === cardId);
    if (inst && inst.resolved) return;
    if (inst) {
      inst.resolved = true;
      inst.chosenChoiceId = choice.id;
    }
    applyEffects(choice.effects);
    if (choice.effects && choice.effects.nonAnchorAffectionDelta && extraNpcId && gameState.npcs[extraNpcId]) {
      gameState.npcs[extraNpcId].affection = clamp(gameState.npcs[extraNpcId].affection + choice.effects.nonAnchorAffectionDelta, 0, 100);
    }
    if (choice.clueText && choice.effects && choice.effects.unlockClue) {
      const card = DATA.eventCards.find((c) => c.id === cardId);
      addClue(choice.effects.unlockClue, card ? card.title : "異常線索", choice.clueText);
    }
    if (cardId === "evt_cal_anniv" && choice.id === "evt_cal_del") {
      const cal = gameState.calendarEvents.find((c) => c.eventCardId === cardId);
      if (cal) cal.memo = "「為什麼要刪掉？」";
      triggerGlitchBurst(false);
    }
    if (cardId === "evt_death_cert") {
      triggerGlitchBurst(true);
    }
    const queueMemoryRecovery = () => {
      if (cardId === "evt_memory_wipe" && extraNpcId) {
        const card = DATA.eventCards.find((c) => c.id === cardId);
        if (card && card.display && card.display.recoveryMessage) {
          sendDelayedIncoming(extraNpcId, card.display.recoveryMessage, { suspense: false });
        }
      }
    };

    if (choice.npcReply && chatId) {
      sendDelayedIncoming(chatId, choice.npcReply, { suspense: false }, () => {
        queueMemoryRecovery();
      });
    } else {
      queueMemoryRecovery();
      if (choice.feedback) {
        showSysModal({
          title: "異常紀錄回饋",
          body: fmt(choice.feedback),
          danger: true,
          buttons: [{ label: "確認" }]
        });
      }
    }
    saveGame();
  }

  /* ========================================================================
     16. 相簿（真實相片 + 恐怖濾鏡疊加）、動態與新聞、銀行與日曆、備忘錄
     ======================================================================== */
  function renderGallery() {
    const grid = $("gallery-grid");
    grid.innerHTML = "";
    const filtered = gameState.photos.filter((p) => currentGalleryFilter === "all" || p.category === currentGalleryFilter);
    $("gallery-count").textContent = t("gallery.count", { n: filtered.length });

    filtered.forEach((photo) => {
      const imgPath = PhotoAssets.getImagePath(photo);
      const isAnomaly = photo.category === "anomaly";
      const isMutated = Boolean(photo.mutated);

      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "gallery-item" + (isAnomaly ? " photo-anomaly" : "") + (isMutated ? " photo-mutated" : "");

      const wrap = document.createElement("div");
      wrap.className = "photo-stage gallery-photo-wrap";

      const img = document.createElement("img");
      img.className = "gallery-photo-img";
      img.alt = photo.title;

      const nameCls = PhotoAssets.getDynamicNameClass(photo);
      let nameOverlay = null;
      if (nameCls) {
        nameOverlay = document.createElement("span");
        nameOverlay.className = `photo-dynamic-name ${nameCls}`;
        nameOverlay.textContent = gameState.player.name;
      }

      const fallback = document.createElement("div");
      fallback.className = "photo-fallback-film hidden";
      fallback.innerHTML = `
        <div class="film-sprockets"></div>
        <span class="film-code">${isAnomaly ? "FILM_0300" : "DAILY"}</span>
        <span class="film-filename">${imgPath}</span>
        <span class="film-note">${PhotoAssets.getFallbackNote(photo)}</span>
      `;

      wrap.appendChild(img);
      if (nameOverlay) wrap.appendChild(nameOverlay);
      wrap.appendChild(fallback);

      // 必須在掛載與設定事件後再載入，並自動支援 .jpg / .png / .jpeg 與快取檢查
      PhotoAssets.bindImage(img, fallback, nameOverlay, photo);

      // 疊加底片顆粒、暗角與異常 Glitch 層
      const grain = document.createElement("div");
      grain.className = "photo-fx-grain";
      const vig = document.createElement("div");
      vig.className = "photo-fx-vignette";
      const glitch = document.createElement("div");
      glitch.className = "photo-fx-glitch";
      wrap.appendChild(grain);
      wrap.appendChild(vig);
      wrap.appendChild(glitch);

      const dateTag = document.createElement("span");
      dateTag.className = "gallery-item-date";
      dateTag.textContent = photo.dateStamp;

      btn.appendChild(wrap);
      btn.appendChild(dateTag);
      btn.addEventListener("click", () => openLightbox(photo.id));
      grid.appendChild(btn);
    });
  }

  function hasTacticalPhotoBreakAccess() {
    if (!gameState || gameState.photoBreakTrapUsed) return false;
    return Boolean(
      gameState.photoProofAllies &&
      typeof gameState.photoProofAllies === "object" &&
      Object.values(gameState.photoProofAllies).some(Boolean)
    );
  }
  const hasPhotoIntelAccess = hasTacticalPhotoBreakAccess;

  function buildPhotoExifData(photo) {
    if (photo && photo.scene === "death_cert" && DATA.deathCertSystem) {
      const decoded = isDeathCertDecoded();
      const isT2 = Boolean(gameState && gameState.timeline === "T2");
      const captureTime = isT2
        ? "2023/12/09 ⇄ 2026/12/09（03:18 異常重影）"
        : "2023/12/09 03:18（聖安醫院急診封存草稿）";
      const device = "聖安醫院急診室內部掃描件 // 作廢／封存";
      const coordNote = decoded
        ? "【塗黑層已破譯】心跳停頓 18 分鐘後異常復甦 ／ 實習醫師私章（顧）"
        : "臨床死因與簽章：[██████ 已塗黑封存] // 遮蔽層校驗鎖定";
      const memoSummary = decoded
        ? "封存死亡證明草稿塗黑層已破譯：姓名「{{playerName}}」，2023/12/09 03:18「心跳停頓 18 分鐘後異常復甦」，經手印記「實習醫師私章（顧）」。"
        : "聖安醫院 2023/12/09 03:18 作廢死亡證明草稿，姓名欄為「{{playerName}}」，關鍵死因與經手簽章處仍為 [██████ 已塗黑封存]。";
      return {
        isAnomaly: true,
        captureTime,
        device,
        coordNote: gameState && gameState.deathCertUsed
          ? `${coordNote} ／ ${DATA.deathCertSystem.overloadNote}`
          : coordNote,
        memoSummary: fmt(memoSummary)
      };
    }

    const sys = DATA.photoIntelSystem || {};
    const sceneMeta = (sys.sceneExifMeta && sys.sceneExifMeta[photo.scene]) || {
      captureTime: photo.dateStamp || "未知",
      deviceBase: "未知裝置",
      noteBase: photo.caption || "",
      useIdentityProfile: photo.category === "anomaly"
    };
    const isAnomaly = photo.category === "anomaly" || Boolean(sceneMeta.useIdentityProfile);
    const idKey = (gameState && gameState.truth && gameState.truth.contactIdentity) || "future_self";
    const arcKey = (gameState && gameState.truth && gameState.truth.storyArc) || "arc_bistro";
    const idProf = isAnomaly && sys.identityExifProfiles ? sys.identityExifProfiles[idKey] : null;
    const arcHint = isAnomaly && sys.arcExifHints ? sys.arcExifHints[arcKey] : "";

    const captureTime = idProf && idProf.timeNote
      ? `${fmt(sceneMeta.captureTime)} ｜ ${fmt(idProf.timeNote)}`
      : fmt(sceneMeta.captureTime);
    const device = idProf && idProf.device
      ? `${fmt(idProf.device)}`
      : fmt(sceneMeta.deviceBase);
    const noteParts = [fmt(sceneMeta.noteBase)];
    if (idProf && idProf.coordNote) noteParts.push(`座標殘碼：${fmt(idProf.coordNote)}`);
    if (arcHint) noteParts.push(fmt(arcHint));
    const memoSummary = idProf && idProf.memoSummary
      ? `${fmt(idProf.memoSummary)}${arcHint ? " " + fmt(arcHint) : ""}`
      : fmt(sceneMeta.noteBase);

    return {
      isAnomaly,
      captureTime,
      device,
      coordNote: noteParts.filter(Boolean).join(" ／ "),
      memoSummary
    };
  }

  function renderLightboxExifPanel(photo, expanded) {
    const panel = $("lightbox-exif-panel");
    const btn = $("btn-photo-exif");
    if (!panel || !btn) return;
    if (!expanded || !photo) {
      panel.classList.add("hidden");
      btn.classList.remove("active");
      btn.setAttribute("aria-expanded", "false");
      return;
    }
    const exif = buildPhotoExifData(photo);
    const logged = Boolean(
      photo.category === "anomaly" &&
      gameState &&
      Array.isArray(gameState.inspectedExifPhotos) &&
      gameState.inspectedExifPhotos.includes(photo.id)
    );
    panel.innerHTML = "";
    const addRow = (label, val) => {
      const row = document.createElement("div");
      row.className = "exif-row";
      const lb = document.createElement("span");
      lb.className = "exif-label";
      lb.textContent = label;
      const vl = document.createElement("span");
      vl.className = "exif-val";
      vl.textContent = val;
      row.appendChild(lb);
      row.appendChild(vl);
      panel.appendChild(row);
    };
    addRow("拍攝時間", exif.captureTime);
    addRow("裝置／來源", exif.device);
    addRow("座標／備註", exif.coordNote);
    if (logged) {
      const b = document.createElement("div");
      b.className = "exif-logged-badge";
      b.textContent = "✓ 檔案詳情摘要已同步寫入備忘錄";
      panel.appendChild(b);
    }
    panel.classList.remove("hidden");
    btn.classList.add("active");
    btn.setAttribute("aria-expanded", "true");
  }

  function syncLightboxForwardButton(photo) {
    const btn = $("btn-forward-photo");
    if (!btn || !gameState || !photo) return;
    if (gameState.isEnded || photo.scene === "normal_coffee") {
      btn.classList.add("hidden");
      return;
    }
    btn.classList.remove("hidden");
    btn.classList.remove("is-forwarded", "is-overloaded");
    if (photo.scene === "death_cert") {
      if (gameState.deathCertUsed) {
        btn.textContent = "檔案已過載損毀（僅限單次使用）";
        btn.disabled = true;
        btn.classList.add("is-forwarded", "is-overloaded");
      } else {
        btn.textContent = "動用禁斷底牌：轉傳核對（限用 1 次）";
        btn.disabled = false;
      }
      return;
    }
    const rec = gameState.forwardedPhotos && gameState.forwardedPhotos[photo.id];
    if (rec && rec.targetName) {
      btn.textContent = `已轉傳給 ${rec.targetName}`;
      btn.disabled = true;
      btn.classList.add("is-forwarded");
    } else {
      btn.textContent = "轉傳給聯絡人核對";
      btn.disabled = false;
    }
  }

  function executePhotoForward(photo, targetId) {
    if (!gameState || !photo) return;
    if (!gameState.forwardedPhotos || typeof gameState.forwardedPhotos !== "object") gameState.forwardedPhotos = {};
    if (gameState.forwardedPhotos[photo.id]) return;
    if (!gameState.photoProofAllies || typeof gameState.photoProofAllies !== "object") gameState.photoProofAllies = {};
    if (!Array.isArray(gameState.photoBreakthroughs)) gameState.photoBreakthroughs = [];

    const sys = DATA.photoIntelSystem || {};
    const targetName = targetId === "unknown"
      ? "未知聯絡人（03:00）"
      : ((DATA.npcs[targetId] && DATA.npcs[targetId].name) || targetId);
    const sceneKey = photo.scene || "";
    const outText = targetId === "unknown"
      ? `我剛在手機相簿翻到這張 ${photo.title}——為什麼會出現在我這裡？你最好解釋清楚。`
      : `幫我看一下這張照片（${photo.title}），這畫面跟我這幾天遇到的事有關，你覺得哪裡不對勁嗎？`;

    // Lock 3：禁斷底牌 death_cert.jpg 專用單次過載損毀分支（強制 +15 異常度反噬，零洩漏未知聯絡人身份）
    if (sceneKey === "death_cert") {
      if (gameState.deathCertUsed) return;
      const dcSys = DATA.deathCertSystem || {};
      const dcReacts = dcSys.reactions || {};
      const decoded = isDeathCertDecoded();
      const idKey = (gameState.truth && gameState.truth.contactIdentity) || "future_self";

      gameState.deathCertUsed = true;
      gameState.deathCertTargetName = targetName;
      photo.mutated = true;

      adjustAnomalyLevel(15);
      SoundEngine.playHeartbeat(0.75);
      triggerGlitchBurst(true);
      showToast(t("feedback.immersive.toastTitle"), isTransparentStatsMode() ? t("feedback.transparent.firewallToast") : t("feedback.immersive.firewallBacklash"), true);

      let dcReply = "";
      let dcValid = true;
      let dcExpertProof = false;
      let dcOutcome = "death_cert_overload";
      if (targetId === "dr_gu") {
        dcExpertProof = true;
        gameState.photoProofAllies.dr_gu = true;
        if (decoded) {
          dcOutcome = "death_cert_gu_decoded";
          dcReply = fmt(dcReacts.dr_gu_decoded || dcReacts.dr_gu_run1 || "");
          if (!metaState.discoveredSins || typeof metaState.discoveredSins !== "object") metaState.discoveredSins = {};
          metaState.discoveredSins.dr_gu = true;
          saveMeta(metaState);
          addClue("clue_death_cert_gu_decoded", "【原罪拼圖】顧沉認出 03:18 作廢死亡證與 18 分鐘停跳", "顧沉確認 2023/12/09 03:18 死亡證草稿右下角正是自己的實習醫師私章，坦承當晚見證你心跳停頓 18 分鐘並與兒科 402 號病房共振（Day 6 攤牌門檻 75→65 且免反噬）。");
          gameState.photoBreakthroughs.push(`動用禁斷底牌 death_cert.jpg（已破譯）→ 顧沉：逼出 18 分鐘停跳與 402 病房供詞，取得 Day 6 物證減免（異常值 +15）`);
        } else {
          dcOutcome = "death_cert_gu_run1";
          dcReply = fmt(dcReacts.dr_gu_run1 || "");
          addClue("clue_death_cert_gu_run1", "顧沉確認聖安 2023 舊作廢草稿格式", "顧沉認出這份 2023/12/09 03:18 文件確為聖安醫院內部作廢草稿，動搖了對主角焦慮的懷疑（Day 6 攤牌門檻 75→65 且免反噬）。");
          gameState.photoBreakthroughs.push(`動用禁斷底牌 death_cert.jpg → 顧沉：確認舊院作廢草稿格式，取得 Day 6 物證減免（異常值 +15）`);
        }
      } else if (targetId === "unknown") {
        dcOutcome = "death_cert_unknown";
        const unkMap = dcReacts.unknown || {};
        dcReply = fmt(unkMap[idKey] || unkMap.future_self || "「別抓著三年前的廢紙不放。」");
        addClue("clue_death_cert_unknown", "對質 03:00：2023/12/09 03:18 死亡證草稿", `你將封存死亡證草稿傳給未知聯絡人對質，檔案隨即過載損毀。對方回應：${dcReply}`);
        gameState.photoBreakthroughs.push(`動用禁斷底牌 death_cert.jpg → 未知聯絡人（03:00）：獲得模糊反應並觸發檔案過載損毀（異常值 +15）`);
      } else if (targetId === "sister_nian") {
        dcOutcome = "death_cert_nian_panic";
        if (gameState.npcs.sister_nian) {
          gameState.npcs.sister_nian.trust = clamp(gameState.npcs.sister_nian.trust - 10, 0, 100);
        }
        dcReply = fmt(dcReacts.sister_nian || "");
        gameState.photoBreakthroughs.push(`動用禁斷底牌 death_cert.jpg → 阿念：引發極度恐慌崩潰（信任 -10，異常值 +15）`);
      } else if (targetId === "lin_zhixia") {
        dcOutcome = "death_cert_lin_slip";
        dcReply = fmt(dcReacts.lin_zhixia || "");
        addClue("clue_death_cert_lin_slip", "林知夏的異常停頓：「怎麼又是十二月九號」", "看到 2023/12/09 03:18 作廢死亡證草稿時，林知夏下意識脫口說出「怎麼又是十二月九號」，隨即強行轉開話題。");
        gameState.photoBreakthroughs.push(`動用禁斷底牌 death_cert.jpg → 林知夏：觸發微細口誤後轉開話題（異常值 +15）`);
      } else {
        dcValid = false;
        dcOutcome = "death_cert_other_shock";
        dcReply = fmt(dcReacts[targetId] || "「……這份文件剛傳過來就損毀了，你先冷靜點。」");
        gameState.photoBreakthroughs.push(`動用禁斷底牌 death_cert.jpg → ${targetName}：檔案過載損毀，未獲實質物證（異常值 +15）`);
      }

      gameState.forwardedPhotos[photo.id] = {
        targetId,
        targetName,
        day: gameState.day,
        validCheck: dcValid,
        isExpertProof: dcExpertProof,
        isDeathCert: true,
        outcome: dcOutcome
      };

      pushMessage(targetId, {
        sender: "outgoing",
        text: targetId === "unknown"
          ? `我翻到這份 2023/12/09 03:18 聖安醫院的作廢死亡證明草稿（${photo.title}）——這到底是怎麼回事？`
          : `幫我看一下這份檔案（${photo.title}），上面印著我的名字和 2023/12/09 03:18……`,
        photoId: photo.id,
        time: gameState.currentTime
      });
      syncLightboxForwardButton(photo);
      closeLightbox();
      openApp("messages");
      openChatRoom(targetId);

      sendDelayedIncoming(targetId, dcReply, { suspense: true, glitch: true }, () => {
        pushMessage(targetId, { sender: "system", text: dcSys.overloadNote || "【檔案已過載損毀】無法再次轉傳。" });
        renderChatOptions(targetId);
        renderHome();
        saveGame();
      });
      saveGame();
      return;
    }

    const highShockScenes = ["death_cert", "sleeping_profile", "stalker_street", "identity_erasure"];
    const specRule = sys.specialistRules && sys.specialistRules[targetId];
    const isSpecialistMatch = Boolean(specRule && Array.isArray(specRule.scenes) && specRule.scenes.includes(sceneKey));
    const sinKey = `${sceneKey}__${targetId}`;
    const sinCfg = sys.sinPhotoReactions && sys.sinPhotoReactions[sinKey];
    const tier = gameState.loopTier || getLoopTier(metaState);

    let replyText = "";
    let validCheck = false;
    let isExpertProof = false;
    let outcome = "checked";
    let ngProbeOption = null;

    if (targetId === "unknown") {
      const idKey = (gameState.truth && gameState.truth.contactIdentity) || "future_self";
      replyText = (sys.unknownContactReplies && sys.unknownContactReplies[idKey]) || "「別在這些殘影上糾結太久。」";
      validCheck = true;
      outcome = "unknown_confronted";
      addClue(`clue_fw_unk_${photo.id}`, `質問 03:00：${photo.title}`, `你將 ${photo.title} 傳給未知聯絡人對質，對方的反應為：${fmt(replyText)}`);
      gameState.photoBreakthroughs.push(`正面將 ${photo.title} 傳給 03:00 未知聯絡人對質`);
    } else if (sinCfg) {
      validCheck = true;
      outcome = tier >= 2 ? "sin_ng_probe" : "sin_run1_slip";
      replyText = fmt(sinCfg.run1Reply);
      if (isSpecialistMatch) {
        isExpertProof = true;
        gameState.photoProofAllies[targetId] = true;
        addClue(`clue_proof_${targetId}_${photo.id}`, specRule.clueTitle, specRule.clueText);
        gameState.photoBreakthroughs.push(`核對物證 ${photo.title} → ${targetName}（Day 6 攤牌門檻 75→65 且免反噬）`);
      }
      if (tier >= 2) {
        ngProbeOption = {
          id: `ng_sin_probe_${sinKey}_${Date.now()}`,
          label: sinCfg.ngProbeLabel,
          playerText: sinCfg.ngProbePlayerText,
          npcReply: sinCfg.ngProbeReply,
          sinNpcId: sinCfg.npcId || targetId,
          clueId: sinCfg.clueId,
          clueTitle: sinCfg.clueTitle,
          clueText: sinCfg.clueText,
          kind: "ng_photo_sin_probe",
          ngPlusHighlight: true,
          ngBadge: "借圖逼問",
          noHijack: true
        };
      } else {
        addClue(`clue_slip_${targetId}_${photo.id}`, `對話微裂縫：${targetName} 看到 ${photo.title}`, `${targetName} 收到幾乎缺乏明確標示的 ${photo.title} 後，不自覺說出一段細思極恐的細節。`);
      }
    } else if (isSpecialistMatch) {
      validCheck = true;
      isExpertProof = true;
      outcome = "expert_proof";
      gameState.photoProofAllies[targetId] = true;
      replyText = fmt((specRule.repliesByScene && (specRule.repliesByScene[sceneKey] || specRule.repliesByScene.default)) || "「這張圖我確認過了，確實不尋常。」");
      addClue(`clue_proof_${targetId}_${photo.id}`, specRule.clueTitle, specRule.clueText);
      if (targetId === "zhou_yuan" && specRule.trapRelief) {
        gameState.trapDepth = Math.max(0, (gameState.trapDepth || 0) - specRule.trapRelief);
        if (!gameState.flags) gameState.flags = {};
        gameState.flags.physicalStalkingExposed = true;
        gameState.photoBreakthroughs.push(`將 ${photo.title} 傳給周予安：提早揭露實體跟蹤風險，trapDepth -1（Day 6 攤牌門檻 75→65 且免反噬）`);
      } else {
        gameState.photoBreakthroughs.push(`核對物證 ${photo.title} → ${targetName}（Day 6 攤牌門檻 75→65 且免反噬）`);
      }
    } else {
      const npc = gameState.npcs[targetId];
      const trust = npc ? npc.trust : 50;
      const wr = sys.wrongTargetReactions && sys.wrongTargetReactions[targetId];
      if (trust < 65) {
        outcome = "wrong_target_penalty";
        if (npc) npc.trust = clamp(npc.trust - 8, 0, 100);
        if (highShockScenes.includes(sceneKey)) {
          adjustAnomalyLevel(8);
          gameState.photoBreakthroughs.push(`誤傳衝擊相片 ${photo.title} 給 ${targetName}（信任 -8，異常度 +8）`);
        } else {
          gameState.photoBreakthroughs.push(`誤傳相片 ${photo.title} 給非對口對象 ${targetName}（信任 -8）`);
        }
        replyText = fmt((wr && wr.lowTrust) || "「你突然傳這張來做什麼？我看了有點不舒服。」");
      } else {
        outcome = "wrong_target_worried";
        adjustAnomalyLevel(4);
        replyText = fmt((wr && wr.highTrust) || "「這張我看不太懂，但你最近小心一點。」");
      }
    }

    // 若轉傳對象為本局未定錨的 anomalyNPC，保持自然並在回覆尾端暗藏一處微妙錯位
    if (
      ALL_NPC_IDS.includes(targetId) &&
      gameState.truth &&
      targetId === gameState.truth.anomalyNPC &&
      gameState.anomalyStatus !== "anchored" &&
      sys.anomalyMismatchByScene &&
      sys.anomalyMismatchByScene[sceneKey]
    ) {
      replyText += `\n\n「${fmt(sys.anomalyMismatchByScene[sceneKey])}」`;
      outcome += "_anomaly_drift";
    }

    gameState.forwardedPhotos[photo.id] = {
      targetId,
      targetName,
      day: gameState.day,
      validCheck,
      isExpertProof,
      isSinPhoto: Boolean(sinCfg),
      outcome
    };

    pushMessage(targetId, {
      sender: "outgoing",
      text: outText,
      photoId: photo.id,
      time: gameState.currentTime
    });
    syncLightboxForwardButton(photo);
    closeLightbox();
    openApp("messages");
    openChatRoom(targetId);

    sendDelayedIncoming(targetId, replyText, { suspense: Boolean(sinCfg || isExpertProof || targetId === "unknown"), glitch: targetId === "unknown" }, () => {
      if (ngProbeOption) {
        enqueueChatScene(targetId, {
          messages: [],
          options: [ngProbeOption],
          priority: "high"
        });
      }
      renderChatOptions(targetId);
      renderHome();
      saveGame();
    });
    saveGame();
  }

  function openPhotoForwardPicker(photo) {
    if (!photo || !gameState || gameState.isEnded) return;
    if (photo.scene === "death_cert" && gameState.deathCertUsed) {
      showToast("檔案已過載損毀", "此死亡證草稿已單次使用並過載損毀，無法再次轉傳。", true);
      return;
    }
    if (gameState.forwardedPhotos && gameState.forwardedPhotos[photo.id]) {
      showToast("已轉傳", `此相片已轉傳給 ${gameState.forwardedPhotos[photo.id].targetName}（每張限轉傳 1 次）。`, false);
      return;
    }
    const buttons = ALL_NPC_IDS.map((nid) => ({
      label: `${getLocalizedNpcName(nid)}（${getLocalizedNpcRole(nid) || "聯絡人"}）`,
      onClick: () => executePhotoForward(photo, nid)
    }));
    buttons.push({
      label: "未知聯絡人（03:00）",
      danger: true,
      onClick: () => executePhotoForward(photo, "unknown")
    });
    buttons.push({ label: "取消", subtle: true });

    const isDeathCert = photo.scene === "death_cert";
    showSysModal({
      title: isDeathCert ? `⚠ 禁斷底牌：${photo.title}` : `轉傳核對：${photo.title}`,
      body: isDeathCert
        ? (isTransparentStatsMode()
          ? "警告：此份 2023/12/09 03:18 封存死亡證明草稿僅限單次使用。\n一旦轉傳給任何對象，檔案將立即過載損毀並強制觸發記憶防火牆反噬（異常值 +15）。"
          : "警告：此份 2023/12/09 03:18 封存死亡證明草稿僅限單次使用。\n一旦轉傳給任何對象，檔案將立即過載損毀，記憶防火牆的強烈震盪會讓你瞬間耳鳴眩暈。")
        : "每張異常相片最多只能轉傳 1 次。\n交給對口對象可取得 Day 6 物證效力與 1 次戰術破局機會；亂傳衝擊相片可能引發恐慌或猜疑：",
      danger: isDeathCert,
      vertical: true,
      buttons
    });
  }

  function getPhotoHotspotKey(photo) {
    if (!photo) return "";
    if (photo.scene === "identity_erasure" && photo.mutated) {
      return `${photo.id}:mutated`;
    }
    return photo.id;
  }

  function getPhotoHotspotSpec(photo) {
    if (!photo || !DATA.photoHotspots) return null;
    if (photo.scene === "identity_erasure" && photo.mutated && DATA.photoHotspots.identity_erasure_mutated) {
      return DATA.photoHotspots.identity_erasure_mutated;
    }
    return DATA.photoHotspots[photo.scene] || null;
  }

  function isPhotoHotspotFound(photo) {
    if (!photo || !gameState) return false;
    const list = Array.isArray(gameState.inspectedHotspots) ? gameState.inspectedHotspots : [];
    const key = getPhotoHotspotKey(photo);
    return list.includes(key);
  }

  function positionHotspotEl(el, hs, { withAlign = false } = {}) {
    if (!el || !hs) return;
    el.style.left = `${hs.x}%`;
    el.style.top = `${hs.y}%`;
    if (withAlign) {
      el.classList.remove("align-left", "align-right", "align-below");
      if (hs.x >= 62) el.classList.add("align-right");
      else if (hs.x <= 32) el.classList.add("align-left");
      if (hs.y <= 24) el.classList.add("align-below");
    }
  }

  function setHotspotBar(text, variant = "") {
    const bar = $("lightbox-hotspot-bar");
    if (!bar) return;
    bar.classList.remove("hidden", "is-miss", "is-found");
    if (!text) {
      bar.classList.add("hidden");
      bar.textContent = "";
      return;
    }
    if (variant) bar.classList.add(variant);
    bar.textContent = text;
  }

  function exitHotspotSearchMode() {
    hotspotSearchActive = false;
    hotspotMissCount = 0;
    const frame = $("lightbox-photo-frame");
    if (frame) frame.classList.remove("hotspot-mode");
    const hint = $("lightbox-hotspot-hint");
    if (hint) hint.classList.add("hidden");
    const layer = $("lightbox-hotspot-layer");
    if (layer && layer.querySelectorAll) {
      layer.querySelectorAll(".hotspot-miss-ping").forEach((n) => n.remove());
    }
    const photo = gameState && gameState.photos.find((p) => p.id === currentLightboxPhotoId);
    const found = Boolean(photo && isPhotoHotspotFound(photo));
    const btn = $("btn-inspect-photo");
    if (btn && photo) {
      btn.textContent = found
        ? (photo.eventCardId ? "檢視異常事件細節" : "查看已鎖定異常細節")
        : (photo.eventCardId ? "檢視異常事件細節" : "放大檢視異常細節");
    }
    if (found && photo) {
      const hs = getPhotoHotspotSpec(photo);
      setHotspotBar(hs ? `已鎖定異常點：${hs.label}` : "已鎖定異常點", "is-found");
    } else {
      setHotspotBar("");
    }
  }

  function renderLightboxHotspotState(photo) {
    hotspotSearchActive = false;
    hotspotMissCount = 0;
    const frame = $("lightbox-photo-frame");
    const hint = $("lightbox-hotspot-hint");
    const reticle = $("lightbox-hotspot-reticle");
    const labelEl = $("lightbox-hotspot-label");
    const layer = $("lightbox-hotspot-layer");
    if (frame) frame.classList.remove("hotspot-mode");
    if (hint) hint.classList.add("hidden");
    if (layer && layer.querySelectorAll) {
      layer.querySelectorAll(".hotspot-miss-ping").forEach((n) => n.remove());
    }

    const hs = getPhotoHotspotSpec(photo);
    const found = Boolean(hs && isPhotoHotspotFound(photo));
    if (reticle) {
      if (found && hs) {
        positionHotspotEl(reticle, hs, { withAlign: true });
        if (labelEl) labelEl.textContent = hs.label || "異常鎖定";
        reticle.classList.remove("hidden");
      } else {
        reticle.classList.add("hidden");
      }
    }
    if (found && hs) {
      setHotspotBar(`已鎖定異常點：${hs.label}`, "is-found");
    } else {
      setHotspotBar("");
    }
  }

  function enterHotspotSearchMode(photo) {
    const hs = getPhotoHotspotSpec(photo);
    if (!hs) return;
    hotspotSearchActive = true;
    hotspotMissCount = 0;
    const frame = $("lightbox-photo-frame");
    if (frame) frame.classList.add("hotspot-mode");
    const btn = $("btn-inspect-photo");
    if (btn) btn.textContent = "結束搜證模式";
    setHotspotBar("搜證模式已開啟：請直接點擊照片中可疑的異常區域。");
  }

  function recordHotspotClue(photo, hs) {
    if (!photo || !gameState) return;
    if (photo.scene === "death_cert" && DATA.deathCertSystem) {
      const decoded = isDeathCertDecoded();
      const modalText = decoded
        ? DATA.deathCertSystem.decodedDetailModal
        : DATA.deathCertSystem.redactedDetailModal;
      addClue(
        decoded ? "clue_death_cert_decoded_detail" : "clue_death_cert_acquired",
        decoded ? "聖安 1209 死亡證草稿：塗黑層已破譯" : "聖安 1209 死亡證草稿（封存作廢）",
        fmt(modalText)
      );
      return;
    }
    const clueText = (photo.scene === "identity_erasure" && photo.mutated && hs && hs.mutatedInspectClue)
      ? hs.mutatedInspectClue
      : (photo.inspectClue || (hs ? hs.label : ""));
    if (clueText) {
      const suffix = (photo.scene === "identity_erasure" && photo.mutated) ? "_mutated" : "";
      addClue(
        `clue_hotspot_${photo.id}${suffix}`,
        `照片搜證：${photo.title}`,
        fmt(clueText)
      );
    }
  }

  function openPhotoInspectResultModal(photo) {
    if (!photo || !gameState) return;
    const hs = getPhotoHotspotSpec(photo);
    if (photo.scene === "death_cert" && DATA.deathCertSystem) {
      const decoded = isDeathCertDecoded();
      const modalText = decoded
        ? DATA.deathCertSystem.decodedDetailModal
        : DATA.deathCertSystem.redactedDetailModal;
      const extra = gameState.deathCertUsed
        ? `\n\n${DATA.deathCertSystem.overloadNote}`
        : (gameState.timeline === "T2" ? `\n\n${DATA.deathCertSystem.t2FlickerNote}` : "");
      recordHotspotClue(photo, hs);
      showSysModal({
        title: decoded ? "塗黑墨層已穿透" : "封存文件細節檢視",
        body: fmt(modalText) + extra,
        danger: true,
        buttons: [{ label: "記進備忘錄" }]
      });
      return;
    }

    if (photo.eventCardId) {
      const card = DATA.eventCards.find((c) => c.id === photo.eventCardId);
      const inst = gameState.activeEventCards.find((e) => e.id === photo.eventCardId);
      if (card && inst && !inst.resolved) {
        showSysModal({
          title: card.title,
          body: fmt(photo.caption),
          danger: true,
          buttons: card.choices.map((ch) => ({
            label: ch.label,
            danger: true,
            onClick: () => resolveEventChoice(card.id, ch)
          }))
        });
        return;
      }
    }

    const clueText = (photo.scene === "identity_erasure" && photo.mutated && hs && hs.mutatedInspectClue)
      ? hs.mutatedInspectClue
      : (photo.inspectClue || (hs ? `發現異常區域：${hs.label}` : ""));
    if (clueText) {
      recordHotspotClue(photo, hs);
      showSysModal({
        title: hs ? `發現異常：${hs.label}` : "照片細節檢視",
        body: fmt(clueText),
        danger: true,
        buttons: [{ label: "記進備忘錄" }]
      });
    }
  }

  function handleHotspotLayerClick(ev) {
    if (!hotspotSearchActive || !gameState || !currentLightboxPhotoId) return;
    const layer = $("lightbox-hotspot-layer");
    const photo = gameState.photos.find((p) => p.id === currentLightboxPhotoId);
    const hs = getPhotoHotspotSpec(photo);
    if (!layer || !photo || !hs) return;

    const rect = layer.getBoundingClientRect();
    const w = rect.width || 1;
    const h = rect.height || 1;
    const px = clamp(((ev.clientX - rect.left) / w) * 100, 0, 100);
    const py = clamp(((ev.clientY - rect.top) / h) * 100, 0, 100);
    const dist = Math.hypot(px - hs.x, py - hs.y);

    if (dist <= (hs.radius || 16)) {
      hotspotSearchActive = false;
      hotspotMissCount = 0;
      const frame = $("lightbox-photo-frame");
      if (frame) frame.classList.remove("hotspot-mode");
      const hint = $("lightbox-hotspot-hint");
      if (hint) hint.classList.add("hidden");

      if (!Array.isArray(gameState.inspectedHotspots)) gameState.inspectedHotspots = [];
      const key = getPhotoHotspotKey(photo);
      if (!gameState.inspectedHotspots.includes(key)) gameState.inspectedHotspots.push(key);
      if (!gameState.inspectedHotspots.includes(photo.id)) gameState.inspectedHotspots.push(photo.id);
      photo.inspected = true;

      recordHotspotClue(photo, hs);
      saveGame();
      triggerLightboxGlitch();

      const reticle = $("lightbox-hotspot-reticle");
      const labelEl = $("lightbox-hotspot-label");
      if (reticle) {
        positionHotspotEl(reticle, hs, { withAlign: true });
        if (labelEl) labelEl.textContent = hs.label || "異常鎖定";
        reticle.classList.remove("hidden");
      }
      const btn = $("btn-inspect-photo");
      if (btn) btn.textContent = photo.eventCardId ? "檢視異常事件細節" : "查看已鎖定異常細節";
      setHotspotBar(`已鎖定異常點：${hs.label}`, "is-found");

      scheduleRunTimer(() => {
        if (currentLightboxPhotoId === photo.id) {
          openPhotoInspectResultModal(photo);
        }
      }, 480);
      return;
    }

    hotspotMissCount += 1;
    SoundEngine.playTap();
    const ping = document.createElement("span");
    ping.className = "hotspot-miss-ping";
    ping.style.left = `${px}%`;
    ping.style.top = `${py}%`;
    layer.appendChild(ping);
    scheduleRunTimer(() => {
      if (ping.parentNode) ping.parentNode.removeChild(ping);
    }, 560);

    if (hotspotMissCount >= 3) {
      const hint = $("lightbox-hotspot-hint");
      if (hint) {
        positionHotspotEl(hint, hs);
        hint.classList.remove("hidden");
      }
      setHotspotBar("此處無明顯異常（畫面某處浮現微弱紅圈）", "is-miss");
    } else {
      setHotspotBar(`此處無明顯異常（已點擊 ${hotspotMissCount} 次）`, "is-miss");
    }
  }

  function openLightbox(photoId) {
    const photo = gameState.photos.find((p) => p.id === photoId);
    if (!photo) return;
    SoundEngine.playTypingTick();
    currentLightboxPhotoId = photoId;

    const lbBody = $("lightbox-body");
    if (lbBody) lbBody.scrollTop = 0;
    renderLightboxExifPanel(photo, false);
    syncLightboxForwardButton(photo);
    renderLightboxHotspotState(photo);

    const imgPath = PhotoAssets.getImagePath(photo);
    const isChildhoodUnstable = photo.scene === "childhood_photo" && (gameState.timelineStability < 50 || (gameState.truth.anomalyNPC === "sister_nian" && gameState.day >= 5));
    const isAnomaly = photo.category === "anomaly" || isChildhoodUnstable;
    const isMutated = Boolean(photo.mutated) || isChildhoodUnstable;

    const isDeathCert = photo.scene === "death_cert";
    const isT2DeathCert = isDeathCert && gameState && gameState.timeline === "T2";
    const metaEl = $("lightbox-meta");
    $("lightbox-title").textContent = photo.title;
    if (metaEl) {
      metaEl.classList.toggle("t2-date-flicker", Boolean(isT2DeathCert));
      metaEl.textContent = isDeathCert
        ? (isT2DeathCert ? t("lightbox.docDateT2") : t("lightbox.docDate"))
        : (isChildhoodUnstable ? t("lightbox.memoryAbnormal") : t("lightbox.shotDate", { date: fmt(photo.dateStamp) }));
    }
    $("lightbox-caption").textContent = isDeathCert
      ? getDeathCertDynamicCaption(photo)
      : (isChildhoodUnstable && photo.unstableCaption ? fmt(photo.unstableCaption) : fmt(photo.caption));
    // death_cert.jpg 底圖已印有日期欄位，僅疊加玩家姓名而不重覆疊加日期浮水印
    $("lightbox-watermark").textContent = isDeathCert
      ? ""
      : (isAnomaly ? `${photo.dateStamp}  // 03:00` : photo.dateStamp);

    const frame = $("lightbox-photo-frame");
    frame.classList.toggle("is-anomaly", isAnomaly);
    frame.classList.toggle("is-mutated", isMutated);
    frame.classList.toggle("photo-frame-overloaded", Boolean(isDeathCert && gameState && gameState.deathCertUsed));
    frame.classList.remove("glitch-inspect", "ritual-clear");

    const footerEl = document.querySelector(".lightbox-footer");
    if (footerEl) {
      footerEl.querySelectorAll(".ritual-coord-banner").forEach((el) => el.remove());
    }

    const nameEl = $("lightbox-dynamic-name");
    const nameCls = PhotoAssets.getDynamicNameClass(photo);
    if (nameCls) {
      nameEl.className = `photo-dynamic-name ${nameCls}`;
      nameEl.textContent = gameState.player.name;
    } else {
      nameEl.className = "photo-dynamic-name hidden";
      nameEl.textContent = "";
    }

    const imgEl = $("lightbox-img");
    const fbEl = $("lightbox-fallback");
    $("lightbox-fallback-file").textContent = imgPath;
    $("lightbox-fallback-note").textContent = PhotoAssets.getFallbackNote(photo);
    PhotoAssets.bindImage(imgEl, fbEl, nameCls ? nameEl : null, photo);

    const inspectBtn = $("btn-inspect-photo");
    if (isAnomaly) {
      inspectBtn.classList.remove("hidden");
      const found = isPhotoHotspotFound(photo);
      inspectBtn.textContent = found
        ? (photo.eventCardId ? t("lightbox.inspectEventBtn") : t("lightbox.inspectDoneBtn"))
        : (photo.eventCardId ? t("lightbox.inspectEventBtn") : t("lightbox.inspectBtn"));
    } else {
      inspectBtn.classList.add("hidden");
    }

    if (
      gameState.isOriginRoute &&
      gameState.day === 7 &&
      gameState.originRitual &&
      (photo.scene === "archive_1209" || photo.scene === "pier_rain")
    ) {
      frame.classList.add("ritual-clear");
      if (footerEl) {
        const banner = document.createElement("div");
        banner.className = "ritual-coord-banner";
        const r = gameState.originRitual;
        const txt = document.createElement("div");
        txt.style.marginBottom = "6px";
        txt.textContent = "【雜訊已清除】物理同步座標：北岸舊防波堤 GATE-09 × 聖安醫院 00 號床";
        const btn2 = document.createElement("button");
        btn2.type = "button";
        btn2.className = r.step2Photo ? "btn btn-secondary" : "btn btn-primary";
        btn2.style.height = "auto";
        btn2.style.padding = "6px 10px";
        btn2.style.fontSize = "11.5px";
        btn2.textContent = r.step2Photo ? "✔ 已鎖定 GATE-09 物理座標" : "【儀式 2/3：確認鎖定物理座標 GATE-09】";
        btn2.disabled = Boolean(r.step2Photo);
        btn2.addEventListener("click", () => {
          r.step2Photo = true;
          SoundEngine.playConfirmPing();
          syncOriginRitualBar();
          saveGame();
          btn2.className = "btn btn-secondary";
          btn2.textContent = "✔ 已鎖定 GATE-09 物理座標";
          btn2.disabled = true;
          showToast("儀式 2/3 完成", "GATE-09 座標已鎖定！請打開『03:00』終端機輸入全碼 470918 與架構師真名。", false);
        });
        banner.appendChild(txt);
        banner.appendChild(btn2);
        footerEl.prepend(banner);
      }
    }

    setSysDrawerOpen(false);
    document.body.classList.add("lightbox-active");
    $("gallery-lightbox").classList.remove("hidden");

    if (photo.scene === "hospital_corridor") {
      if (_preLightboxAmbient === null && SoundEngine.ambientMode !== "hospital") {
        _preLightboxAmbient = SoundEngine.ambientMode;
      }
      SoundEngine.setAmbient("hospital", gameState ? gameState.anomalyLevel : 25);
    } else if (_preLightboxAmbient !== null) {
      const prev = _preLightboxAmbient;
      _preLightboxAmbient = null;
      SoundEngine.setAmbient(prev, gameState ? gameState.anomalyLevel : 25);
    }

    if (isMutated && gameState.silentMutated && !gameState.flags.discoveredMandela) {
      triggerMandelaDiscovered();
      triggerLightboxGlitch();
    }
  }

  function triggerLightboxGlitch() {
    const frame = $("lightbox-photo-frame");
    if (!frame) return;
    frame.classList.remove("glitch-inspect");
    void frame.offsetWidth;
    frame.classList.add("glitch-inspect");
    SoundEngine.playInspectDread(1.4);
    scheduleRunTimer(() => frame.classList.remove("glitch-inspect"), 760);
  }

  function renderFeed() {
    $("feed-city-tag").textContent = getLocalizedCityMeta(gameState.player.city).name;

    const stories = $("feed-stories");
    stories.innerHTML = "";
    ALL_NPC_IDS.forEach((id) => {
      const n = DATA.npcs[id];
      const div = document.createElement("div");
      div.className = "story-item";
      div.innerHTML = `
        <div class="story-ring"><div class="story-avatar"></div></div>
        <span class="story-name">${getLocalizedNpcName(id)}</span>
      `;
      const sAv = div.querySelector(".story-avatar");
      if (sAv) AvatarAssets.populate(sAv, id, n.avatarChar);
      stories.appendChild(div);
    });

    const socialList = $("feed-social-list");
    socialList.innerHTML = "";
    gameState.socialPosts.forEach((post) => {
      const card = document.createElement("article");
      card.className = "feed-card" + (post.anomaly ? " card-anomaly" : "");
      card.innerHTML = `
        <div class="feed-card-head">
          <span class="feed-author">${fmt(post.author)} <small style="color:var(--text-muted)">${post.handle || ""}</small></span>
          <span class="feed-time">${fmt(post.time)}</span>
        </div>
        <p class="feed-body">${localizeDisplayText(post.body)}</p>
      `;
      if (post.photoId) {
        const photo = gameState.photos.find((p) => p.id === post.photoId);
        if (photo) {
          const pBtn = document.createElement("button");
          pBtn.type = "button";
          pBtn.className = "feed-photo-btn" + (photo.category === "anomaly" ? " photo-anomaly" : "");
          const stage = document.createElement("div");
          stage.className = "photo-stage";
          const img = document.createElement("img");
          img.className = "gallery-photo-img";
          img.alt = photo.title;
          const fb = document.createElement("div");
          fb.className = "photo-fallback-film hidden";
          fb.innerHTML = `<div class="film-sprockets"></div><span class="film-code">FILM_0300</span><span class="film-note">${PhotoAssets.getFallbackNote(photo)}</span>`;
          stage.appendChild(img);
          stage.appendChild(fb);
          stage.insertAdjacentHTML("beforeend", '<div class="photo-fx-grain"></div><div class="photo-fx-vignette"></div>');
          PhotoAssets.bindImage(img, fb, null, photo);
          pBtn.appendChild(stage);
          pBtn.addEventListener("click", () => openLightbox(photo.id));
          card.appendChild(pBtn);
        }
      }
      const cBox = document.createElement("div");
      cBox.className = "feed-comments";
      cBox.innerHTML = (post.comments || []).map((c) => `<div>${localizeDisplayText(c)}</div>`).join("");
      card.appendChild(cBox);
      if (post.eventCardId) appendEventButtonsToCard(card, post.eventCardId);
      socialList.appendChild(card);
    });

    const newsList = $("feed-news-list");
    newsList.innerHTML = "";
    gameState.newsItems.forEach((n) => {
      const card = document.createElement("article");
      card.className = "news-card" + (n.anomaly ? " card-anomaly" : "");
      card.innerHTML = `
        <div class="news-source"><span>${fmt(n.source)}</span><span>${n.time}</span></div>
        <h3 class="news-headline">${localizeDisplayText(n.headline)}</h3>
        <p class="news-summary">${localizeDisplayText(n.summary)}</p>
      `;
      if (n.eventCardId) appendEventButtonsToCard(card, n.eventCardId);
      newsList.appendChild(card);
    });
  }

  function renderFinance() {
    $("bank-currency-badge").textContent = gameState.bank.currency;
    $("bank-balance").textContent = `${gameState.bank.symbol} ${gameState.bank.balance.toLocaleString()}.00`;
    $("bank-holder-name").textContent = gameState.player.name;

    const txBox = $("bank-transactions");
    txBox.innerHTML = "";
    gameState.bank.transactions.forEach((tx) => {
      const item = document.createElement("div");
      item.className = "tx-item" + (tx.anomaly ? " tx-anomaly" : "");
      item.innerHTML = `
        <div>
          <div class="tx-title">${fmt(tx.title)}</div>
          <div class="tx-sub">${tx.date}${tx.memo ? " ・ " + fmt(tx.memo) : ""}</div>
        </div>
        <div class="tx-amount ${tx.positive ? "positive" : "negative"}">${tx.amount}</div>
      `;
      if (tx.eventCardId) {
        const wrap = document.createElement("div");
        wrap.appendChild(item);
        appendEventButtonsToCard(wrap, tx.eventCardId);
        txBox.appendChild(wrap);
      } else {
        txBox.appendChild(item);
      }
    });

    $("calendar-month-label").textContent = t("finance.monthLabel", { year: DATA.meta.startYear, month: DATA.meta.startMonth });
    const grid = $("calendar-grid");
    grid.innerHTML = "";
    const wds = t("finance.weekdays");
    (Array.isArray(wds) ? wds : ["日", "一", "二", "三", "四", "五", "六"]).forEach((d) => {
      const c = document.createElement("div");
      c.className = "cal-cell cal-head";
      c.textContent = d;
      grid.appendChild(c);
    });
    const todayNum = DATA.meta.startDayOfMonth + (gameState.day - 1);
    for (let d = 1; d <= 14; d++) {
      const c = document.createElement("div");
      c.className = "cal-cell" + (d === todayNum ? " cal-today" : "") + (d === DATA.meta.startDayOfMonth + 6 ? " cal-marked" : "");
      c.textContent = String(d);
      grid.appendChild(c);
    }

    const evBox = $("calendar-events");
    evBox.innerHTML = "";
    gameState.calendarEvents.forEach((ev) => {
      const wrap = document.createElement("div");
      const item = document.createElement("div");
      item.className = "cal-event-item" + (ev.anomaly ? " cal-anomaly" : "");
      item.innerHTML = `
        <div>
          <div class="cal-event-title">${fmt(ev.title)}</div>
          <div class="cal-event-sub">Day ${ev.day} ・ ${ev.time} ・ ${fmt(ev.location || "")}${ev.memo ? " ｜ " + localizeDisplayText(ev.memo) : ""}</div>
        </div>
      `;
      wrap.appendChild(item);
      if (ev.eventCardId) appendEventButtonsToCard(wrap, ev.eventCardId);
      evBox.appendChild(wrap);
    });
  }

  function renderNotes() {
    $("notes-clue-count").textContent = t("notes.clueCount", { clues: gameState.clues.length, preds: gameState.predictionsLog.length });

    const predBox = $("notes-predictions-list");
    predBox.innerHTML = "";
    if (gameState.predictionsLog.length === 0) {
      predBox.innerHTML = `<div class="note-card"><div class="note-body">${t("notes.predEmpty")}</div></div>`;
    } else {
      gameState.predictionsLog.forEach((p) => {
        const statusText = p.status === "verified" ? t("notes.predVerified") : p.status === "debunked" ? t("notes.predDebunked") : t("notes.predPending");
        const card = document.createElement("div");
        card.className = "note-card";
        card.innerHTML = `
          <div class="note-card-head">
            <span class="note-title">${fmt(p.title)}</span>
            <span class="status-pill status-${p.status}">${statusText}</span>
          </div>
          <div class="note-body">${fmt(p.text)}<br/><span style="color:var(--accent-text)">${localizeDisplayText(p.detail)}</span></div>
        `;
        predBox.appendChild(card);
      });
    }

    const clueBox = $("notes-clues-list");
    clueBox.innerHTML = "";
    if (gameState.clues.length === 0) {
      clueBox.innerHTML = `<div class="note-card"><div class="note-body">${t("notes.cluesEmpty")}</div></div>`;
    } else {
      gameState.clues.forEach((c) => {
        const isTampered = Boolean(gameState.tamperedNotes && gameState.tamperedNotes[c.id]);
        const card = document.createElement("div");
        card.className = "note-card" + (isTampered ? " note-tampered" : "");
        card.innerHTML = `
          <div class="note-card-head">
            <span class="note-title">${c.title}</span>
            <span class="status-pill status-pending">Day ${c.day}</span>
          </div>
          <div class="note-body">${localizeDisplayText(c.text)}</div>
          ${isTampered ? '<div class="note-tamper-tag">// 紀錄時間戳重影 ・ 03:00</div>' : ""}
        `;
        clueBox.appendChild(card);
      });
    }

    if (gameState.isOriginRoute && gameState.day === 7 && gameState.originRitual) {
      const r = gameState.originRitual;
      const tamperedEntries = gameState.tamperedNotes ? Object.entries(gameState.tamperedNotes) : [];
      const restoreHtml = tamperedEntries.length
        ? `<div style="margin-top:6px; font-size:11.5px; color:#cbd5e1;">${r.step1Name ? "已還原遭竄改紀錄：" : "偵測到遭竄改紀錄："}${tamperedEntries.map(([, t]) => `「${t.origTitle}」→ ${t.origText}`).join("；")}</div>`
        : "";
      const ritCard = document.createElement("div");
      ritCard.className = "note-card ritual-note-card";
      ritCard.innerHTML = `
        <div class="note-card-head">
          <span class="note-title">【儀式 1/3】還原被抹除的原初架構師真名</span>
          <span class="status-pill ${r.step1Name ? "status-verified" : "status-pending"}">${r.step1Name ? "已還原鎖定" : "待還原"}</span>
        </div>
        <div class="note-body">
          三年前抹除自身記憶痕跡、留守 03:00 緩衝夾縫並於失敗報告後方嘆息短評的零號守鐘人真名為：<strong>沈序（ORIGIN_00）</strong>。
          ${restoreHtml}
        </div>
      `;
      const btnWrap = document.createElement("div");
      btnWrap.style.marginTop = "8px";
      const btn1 = document.createElement("button");
      btn1.type = "button";
      btn1.className = r.step1Name ? "btn btn-secondary" : "btn btn-primary";
      btn1.style.height = "auto";
      btn1.style.padding = "7px 12px";
      btn1.style.fontSize = "12px";
      btn1.textContent = r.step1Name ? "✔ 已還原真名「沈序」與舊紀錄" : "【還原被抹除真名「沈序」並同步舊備忘錄】";
      btn1.disabled = Boolean(r.step1Name);
      btn1.addEventListener("click", () => {
        r.step1Name = true;
        r.step3ArchitectConfirm = true;
        if (gameState.tamperedNotes && Array.isArray(gameState.clues)) {
          Object.entries(gameState.tamperedNotes).forEach(([cid, info]) => {
            const cObj = gameState.clues.find((c) => c.id === cid);
            if (cObj && info && info.origText) {
              cObj.title = info.origTitle || cObj.title;
              cObj.text = info.origText;
            }
          });
        }
        SoundEngine.playConfirmPing();
        syncOriginRitualBar();
        saveGame();
        renderNotes();
        showToast("儀式 1/3 完成", "已還原真名「沈序」與舊備忘錄。接下來請前往『相簿』鎖定 GATE-09。", false);
      });
      btnWrap.appendChild(btn1);
      ritCard.appendChild(btnWrap);
      clueBox.prepend(ritCard);
    }

    const dualInst = gameState.activeEventCards.find((e) => e.id === "evt_dual_birth" && !e.resolved);
    if (dualInst) {
      const wrap = document.createElement("div");
      wrap.className = "note-card";
      appendEventButtonsToCard(wrap, "evt_dual_birth");
      clueBox.prepend(wrap);
    }

    const tlBox = $("notes-timelines-list");
    tlBox.innerHTML = "";
    gameState.timelineLog.forEach((t) => {
      const node = document.createElement("div");
      node.className = "timeline-node";
      node.innerHTML = `<div class="note-title">${t.label}</div><div class="note-body">${localizeDisplayText(t.text)}</div>`;
      tlBox.appendChild(node);
    });

    const profBox = $("notes-profiles-list");
    profBox.innerHTML = "";
    const relMeta = DATA.meta.relationshipLabels[gameState.player.relationship] || DATA.meta.relationshipLabels.single;
    ALL_NPC_IDS.forEach((id) => {
      const n = DATA.npcs[id];
      const st = gameState.npcs[id];
      const trustFeel = st.trust >= 75 ? t("notes.trustHigh") : st.trust >= 45 ? t("notes.trustMid") : t("notes.trustLow");
      const badgeLabel = isTransparentStatsMode() ? `${trustFeel} · ${t("notes.trustShort")} ${st.trust}` : trustFeel;
      const loc = getLocalePack();
      const locRel = (loc && loc.relationships && loc.relationships[gameState.player.relationship]) || relMeta.label;
      const locRole = getLocalizedNpcRole(id);
      const roleText = (id === "lin_zhixia" && gameState.player.relationship && gameState.player.relationship !== "single")
        ? `${locRole}（${locRel}）`
        : locRole;
      const card = document.createElement("div");
      card.className = "profile-card";
      card.innerHTML = `
        <div class="profile-card-head">
          <span class="profile-head-left">
            <span class="profile-avatar"></span>
            <span class="profile-name">${getLocalizedNpcName(id)}</span>
          </span>
          <span class="status-pill status-pending">${badgeLabel}</span>
        </div>
        <div class="profile-desc">${roleText}｜${getLocalizedNpcBio(id)}</div>
      `;
      const pAv = card.querySelector(".profile-avatar");
      if (pAv) AvatarAssets.populate(pAv, id, n.avatarChar);
      profBox.appendChild(card);
    });

    renderLockedMemosList();
  }

  function renderLockedMemosList() {
    const box = $("notes-locked-list");
    if (!box || !gameState) return;
    box.innerHTML = "";
    const list = Array.isArray(DATA.encryptedMemos) ? DATA.encryptedMemos : [];
    const unlocked = Array.isArray(gameState.unlockedMemoLocks) ? gameState.unlockedMemoLocks : [];
    if (!list.length) {
      box.innerHTML = `<div class="note-card"><div class="note-body">尚無加密檔案。</div></div>`;
      return;
    }
    list.forEach((m) => {
      const isOpen = unlocked.includes(m.id);
      if (isOpen) {
        const card = document.createElement("div");
        card.className = "note-card note-card-unlocked";
        const head = document.createElement("div");
        head.className = "note-card-head";
        const title = document.createElement("span");
        title.className = "note-title";
        title.textContent = m.unlockedTitle;
        const pill = document.createElement("span");
        pill.className = "status-pill status-verified";
        pill.textContent = "已解密";
        head.appendChild(title);
        head.appendChild(pill);
        const body = document.createElement("div");
        body.className = "note-body";
        body.style.whiteSpace = "pre-wrap";
        body.textContent = fmt(m.unlockedText);
        card.appendChild(head);
        card.appendChild(body);
        box.appendChild(card);
      } else {
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = "note-card note-card-locked";
        btn.dataset.memoLockId = m.id;
        btn.innerHTML = `
          <div class="note-card-head">
            <span class="note-locked-title-wrap">
              <svg class="note-lock-svg" viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                <rect x="5" y="11" width="14" height="10" rx="2"></rect>
                <path d="M8 11V7a4 4 0 0 1 8 0v4"></path>
              </svg>
              <span class="note-title">${m.lockedTitle}</span>
            </span>
            <span class="status-pill status-debunked">點擊解鎖</span>
          </div>
          <div class="note-body">${m.hint}</div>
        `;
        btn.addEventListener("click", () => {
          SoundEngine.playTypingTick();
          openMemoPasscodeModal(m.id);
        });
        box.appendChild(btn);
      }
    });
  }

  function syncPasscodeDots(stateClass = "") {
    const wrap = $("passcode-dots");
    if (!wrap) return;
    wrap.classList.remove("is-shake", "is-success");
    if (stateClass) {
      void wrap.offsetWidth;
      wrap.classList.add(stateClass);
    }
    const dots = wrap.querySelectorAll(".passcode-dot");
    dots.forEach((d, idx) => {
      d.classList.toggle("is-filled", idx < currentPasscodeDigits.length);
    });
  }

  function openMemoPasscodeModal(memoId) {
    if (!gameState) return;
    const list = Array.isArray(DATA.encryptedMemos) ? DATA.encryptedMemos : [];
    const memo = list.find((m) => m.id === memoId);
    if (!memo) return;
    if (passcodeErrorTimer) {
      clearTimeout(passcodeErrorTimer);
      passcodeErrorTimer = null;
    }
    currentPasscodeMemoId = memoId;
    currentPasscodeDigits = "";
    passcodeLockedInput = false;

    const titleEl = $("passcode-title");
    const hintEl = $("passcode-hint");
    const errEl = $("passcode-error");
    if (titleEl) titleEl.textContent = memo.lockedTitle;
    if (hintEl) hintEl.textContent = memo.hint;
    if (errEl) errEl.textContent = "";
    syncPasscodeDots("");

    setSysDrawerOpen(false);
    document.body.classList.add("passcode-modal-active");
    const ov = $("memo-passcode-overlay");
    if (ov) ov.classList.remove("hidden");
  }

  function closeMemoPasscodeModal() {
    if (passcodeErrorTimer) {
      clearTimeout(passcodeErrorTimer);
      passcodeErrorTimer = null;
    }
    currentPasscodeMemoId = null;
    currentPasscodeDigits = "";
    passcodeLockedInput = false;
    const ov = $("memo-passcode-overlay");
    if (ov) ov.classList.add("hidden");
    document.body.classList.remove("passcode-modal-active");
  }

  function verifyMemoPasscode() {
    if (!gameState || !currentPasscodeMemoId) return;
    const list = Array.isArray(DATA.encryptedMemos) ? DATA.encryptedMemos : [];
    const memo = list.find((m) => m.id === currentPasscodeMemoId);
    if (!memo) return;
    const errEl = $("passcode-error");
    if (currentPasscodeDigits === String(memo.code)) {
      passcodeLockedInput = true;
      syncPasscodeDots("is-success");
      if (errEl) errEl.textContent = "";
      SoundEngine.playConfirmPing();
      if (!Array.isArray(gameState.unlockedMemoLocks)) gameState.unlockedMemoLocks = [];
      if (!gameState.unlockedMemoLocks.includes(memo.id)) {
        gameState.unlockedMemoLocks.push(memo.id);
      }
      saveGame();
      renderNotes();
      passcodeErrorTimer = setTimeout(() => {
        passcodeErrorTimer = null;
        closeMemoPasscodeModal();
        showToast("加密檔案已解鎖", memo.unlockedTitle, false);
      }, 280);
    } else {
      passcodeLockedInput = true;
      syncPasscodeDots("is-shake");
      if (errEl) errEl.textContent = "密碼錯誤，請重新輸入";
      SoundEngine.playPasscodeError();
      if (navigator.vibrate) {
        try { navigator.vibrate([45, 35, 45]); } catch (_) {}
      }
      passcodeErrorTimer = setTimeout(() => {
        passcodeErrorTimer = null;
        currentPasscodeDigits = "";
        passcodeLockedInput = false;
        syncPasscodeDots("");
      }, 450);
    }
  }

  function handlePasscodeDigit(digit) {
    if (!currentPasscodeMemoId || passcodeLockedInput) return;
    if (currentPasscodeDigits.length >= 4) return;
    SoundEngine.playTap();
    currentPasscodeDigits += String(digit);
    const errEl = $("passcode-error");
    if (errEl) errEl.textContent = "";
    syncPasscodeDots("");
    if (currentPasscodeDigits.length === 4) {
      verifyMemoPasscode();
    }
  }

  function handlePasscodeBackspace() {
    if (!currentPasscodeMemoId || passcodeLockedInput) return;
    if (currentPasscodeDigits.length === 0) return;
    SoundEngine.playTap();
    currentPasscodeDigits = currentPasscodeDigits.slice(0, -1);
    syncPasscodeDots("");
  }

  function appendEventButtonsToCard(container, cardId) {
    const inst = gameState.activeEventCards.find((e) => e.id === cardId);
    const card = DATA.eventCards.find((c) => c.id === cardId);
    if (!inst || !card || inst.resolved) return;

    const row = document.createElement("div");
    row.style.display = "flex";
    row.style.flexWrap = "wrap";
    row.style.gap = "6px";
    row.style.marginTop = "8px";
    card.choices.forEach((ch) => {
      const b = document.createElement("button");
      b.type = "button";
      b.className = "btn btn-danger-outline";
      b.style.height = "32px";
      b.style.fontSize = "11.5px";
      b.textContent = ch.label;
      b.addEventListener("click", () => {
        resolveEventChoice(cardId, ch);
        if (card.app === "finance") renderFinance();
        if (card.app === "feed") renderFeed();
        if (card.app === "notes") renderNotes();
        if (card.app === "anomaly") renderAnomalyTerminal();
      });
      row.appendChild(b);
    });
    container.appendChild(row);
  }

  /* ========================================================================
     17. 03:00 異常終端機 App（波形 Canvas ＋ Day 7 最終決斷控制台）
     ======================================================================== */
  function renderAnomalyTerminal() {
    syncAnomalyPeak(gameState);
    $("term-timeline").textContent = gameState.timeline;
    if (isTransparentStatsMode()) {
      $("term-stability").textContent = `${gameState.timelineStability}%`;
      $("term-anomaly").textContent = `${gameState.anomalyLevel}%`;
    } else {
      const sVal = gameState.timelineStability;
      $("term-stability").textContent = sVal >= 80 ? t("terminal.stabStable") : (sVal >= 55 ? t("terminal.stabShifted") : (sVal >= 35 ? t("terminal.stabUnstable") : t("terminal.stabCritical")));
      const aVal = gameState.anomalyLevel;
      $("term-anomaly").textContent = aVal >= 75 ? t("terminal.anomOverload") : (aVal >= 45 ? t("terminal.anomResonant") : t("terminal.anomQuiet"));
    }
    $("term-node").textContent = `SYNC: ${gameState.day >= 5 ? "TX" : gameState.timeline}`;

    const isClairvoyant = Boolean(gameState.isOriginRoute || gameState.anomalyLevel >= 45);
    const waveStatusEl = $("term-wave-status");
    if (waveStatusEl) {
      waveStatusEl.textContent = gameState.isOriginRoute
        ? "ORIGIN"
        : gameState.anomalyLevel >= 75
          ? "OVERLOAD"
          : gameState.anomalyLevel >= 45
            ? "RESONANCE"
            : "ENCRYPTED";
    }

    const logBox = $("term-log-output");
    logBox.innerHTML = "";
    const deepPattern = /SRC_OFFSET:|REQ:\s|PHASE_DRIFT:|ECHO_LOOP_COUNT:|PENDING_EXEC:/;
    gameState.terminalLogs.forEach((line) => {
      const isDeep = line.startsWith("[DEEP] ") || deepPattern.test(line);
      const p = document.createElement("p");
      if (isDeep && !isClairvoyant) {
        p.className = "term-line dim term-encrypted";
        p.textContent = "[SIGNAL_ENCRYPTED // 頻率未同步]";
      } else {
        const cleanLine = line.startsWith("[DEEP] ") ? line.slice(7) : line;
        p.className = "term-line" +
          (cleanLine.includes("WARNING") || cleanLine.includes("INTERCEPTED") ? " warn" : "") +
          (isDeep ? " clairvoyance" : "");
        p.textContent = cleanLine;
      }
      logBox.appendChild(p);
    });

    if (!gameState.isOriginRoute && gameState.day >= 4 && DATA.anomalyResonance) {
      const pktEl = document.createElement("p");
      if (isClairvoyant) {
        if (gameState.resonanceStats && !gameState.resonanceStats.triggeredClairvoyance) {
          gameState.resonanceStats.triggeredClairvoyance = true;
          saveGame();
        }
        const pkt = DATA.anomalyResonance.clairvoyancePackets && DATA.anomalyResonance.clairvoyancePackets[gameState.truth.contactIdentity];
        pktEl.className = "term-line clairvoyance-highlight";
        pktEl.textContent = pkt || "[DECRYPTED_PKT] 訊號頻率共振已同步。";
      } else {
        pktEl.className = "term-line dim term-encrypted";
        pktEl.textContent = "[SIGNAL_ENCRYPTED // 頻率未同步] 當前意識頻率過低，深層底層封包側寫保持高強度加密。";
      }
      logBox.appendChild(pktEl);
    }

    if (
      gameState.day === 7 &&
      !gameState.isOriginRoute &&
      gameState.anomalyLevel >= 90 &&
      !(gameState.activeAllies.includes("lin_zhixia") || gameState.activeAllies.includes("sister_nian"))
    ) {
      const warnEl = document.createElement("p");
      warnEl.className = "term-line warn";
      warnEl.textContent = "[WARNING] NEURAL_OVERLOAD // 意識頻率高度同化且缺乏貼身情感錨點，強制執行協議具精神過載風險。";
      logBox.appendChild(warnEl);
    }

    logBox.scrollTop = logBox.scrollHeight;

    const hasLockedStoryLock = Boolean(
      gameState.activeStoryLock &&
      !(gameState.storyLockTriggered && gameState.storyLockTriggered[gameState.activeStoryLock] === "unlocked")
    );
    const showCodeGate = (gameState.isOriginRoute && gameState.day === 7) ||
      (!gameState.isOriginRoute && gameState.day >= 4 && gameState.day <= 6) ||
      hasLockedStoryLock;
    const codeGateEl = $("term-code-gate");
    const codeFbEl = $("term-code-feedback");
    if (codeGateEl) codeGateEl.classList.toggle("hidden", !showCodeGate);
    if (codeFbEl && !codeFbEl.classList.contains("is-freeze")) {
      if (gameState.isOriginRoute && gameState.day === 7 && gameState.originRitual) {
        if (gameState.originRitual.step3Code) {
          codeFbEl.className = "term-code-feedback is-ok";
          codeFbEl.textContent = "[ACCEPTED] 跨周目總密鑰 470918 已同步寫入。";
        } else {
          codeFbEl.className = "term-code-feedback";
          codeFbEl.textContent = "請輸入跨時間線 6 位數總密鑰 470918（PATCH_47 / GATE-09 / FILE-18）。";
        }
      } else if (Array.isArray(gameState.usedTemporalCodes) && gameState.usedTemporalCodes.length) {
        codeFbEl.className = "term-code-feedback is-ok";
        codeFbEl.textContent = `[SYNCED] 已輸入校驗碼：${gameState.usedTemporalCodes.join("、")}`;
      } else if (!codeFbEl.textContent) {
        codeFbEl.className = "term-code-feedback";
        codeFbEl.textContent = "若你在其他輪迴見過殘留驗證碼／碎片代碼，可於此提前校驗。";
      }
    }
    if (codeGateEl) {
      let hintEl = codeGateEl.querySelector(".term-shards-hint");
      const shards = Array.isArray(metaState.discoveredShards) ? metaState.discoveredShards : [];
      if (showCodeGate && shards.length > 0) {
        if (!hintEl) {
          hintEl = document.createElement("div");
          hintEl.className = "term-shards-hint";
          codeGateEl.appendChild(hintEl);
        }
        hintEl.textContent = `// 已截獲跨線殘碼：${shards.join(" / ")}`;
      } else if (hintEl) {
        hintEl.remove();
      }
    }

    const lockSlot = $("term-story-lock-slot");
    if (lockSlot) {
      lockSlot.innerHTML = "";
      lockSlot.classList.add("hidden");
      if (gameState.activeStoryLock && DATA.storyLocks && DATA.storyLocks[gameState.activeStoryLock]) {
        const lockId = gameState.activeStoryLock;
        const lock = DATA.storyLocks[lockId];
        const isUnlocked = Boolean(
          (metaState.unlockedStoryLocks && metaState.unlockedStoryLocks[lockId]) ||
          (gameState.storyLockTriggered && gameState.storyLockTriggered[lockId] === "unlocked")
        );
        lockSlot.classList.remove("hidden");
        const card = document.createElement("div");
        card.className = "story-lock-card" + (isUnlocked ? " is-unlocked" : "");
        card.dataset.storyLock = lockId;

        const badge = document.createElement("div");
        badge.className = "story-lock-badge";
        badge.textContent = isUnlocked
          ? `🔓 ${lock.title} // 已破除`
          : `🔒 STORY LOCK // ${lock.title}`;
        const desc = document.createElement("p");
        desc.className = "story-lock-desc";
        desc.textContent = isUnlocked ? lock.unlockClueText : lock.requirementText;
        card.appendChild(badge);
        card.appendChild(desc);

        if (!isUnlocked) {
          const row = document.createElement("div");
          row.className = "term-code-row";
          const inp = document.createElement("input");
          inp.type = "text";
          inp.className = "story-lock-input";
          inp.maxLength = 12;
          inp.placeholder = "輸入跨線金鑰…";
          const subBtn = document.createElement("button");
          subBtn.type = "button";
          subBtn.className = "btn-lock-submit";
          subBtn.textContent = "碎鎖解碼";
          subBtn.addEventListener("click", () => attemptUnlockStoryLock(lockId, inp.value));
          inp.addEventListener("keydown", (ev) => {
            if (ev.key === "Enter") {
              ev.preventDefault();
              attemptUnlockStoryLock(lockId, inp.value);
            }
          });
          row.appendChild(inp);
          row.appendChild(subBtn);
          card.appendChild(row);

          const hasAutoShards = (lock.requiredShards || []).every((s) => (metaState.discoveredShards || []).includes(s));
          if (hasAutoShards) {
            const autoBtn = document.createElement("button");
            autoBtn.type = "button";
            autoBtn.className = "btn btn-danger-outline";
            autoBtn.style.height = "auto";
            autoBtn.style.padding = "7px 10px";
            autoBtn.style.fontSize = "11.5px";
            autoBtn.textContent = `【調用已收錄碎片破鎖（${lock.requiredShards.join(" + ")}）】`;
            autoBtn.addEventListener("click", () => attemptUnlockStoryLock(lockId, "__AUTO_SHARDS__"));
            card.appendChild(autoBtn);
          }
        }
        lockSlot.appendChild(card);
      } else if (gameState.isOriginRoute && gameState.day === 7 && gameState.originRitual) {
        const r = gameState.originRitual;
        const allReady = Boolean(r.step1Name && r.step2Photo && r.step3Code);
        lockSlot.classList.remove("hidden");
        const card = document.createElement("div");
        card.className = "story-lock-card" + (allReady ? " is-unlocked" : "");

        const badge = document.createElement("div");
        badge.className = "story-lock-badge";
        badge.textContent = allReady
          ? "🔓 1209 內外同步拆解儀式 // 已全面就緒"
          : "⏱ 第 0 次連線 // 30 秒三步驟同步儀式";
        card.appendChild(badge);

        const s1 = document.createElement("p");
        s1.className = "story-lock-desc";
        s1.textContent = r.step1Name
          ? "✔ 1. 備忘錄：已還原真名「沈序」並同步舊紀錄"
          : "○ 1. 請先前往『備忘錄』還原被抹除的原初架構師真名「沈序」";
        card.appendChild(s1);
        if (!r.step1Name) {
          const b1 = document.createElement("button");
          b1.type = "button";
          b1.className = "btn btn-secondary";
          b1.style.height = "auto";
          b1.style.padding = "6px 10px";
          b1.style.fontSize = "11.5px";
          b1.textContent = "前往『備忘錄』還原真名 →";
          b1.addEventListener("click", () => openApp("notes"));
          card.appendChild(b1);
        }

        const s2 = document.createElement("p");
        s2.className = "story-lock-desc";
        s2.textContent = r.step2Photo
          ? "✔ 2. 相簿：已退散雜訊並鎖定物理座標 GATE-09"
          : "○ 2. 前往『相簿』打開 1209 檔案照或北岸雨夜照鎖定 GATE-09";
        card.appendChild(s2);
        if (!r.step2Photo) {
          const b2 = document.createElement("button");
          b2.type = "button";
          b2.className = "btn btn-secondary";
          b2.style.height = "auto";
          b2.style.padding = "6px 10px";
          b2.style.fontSize = "11.5px";
          b2.textContent = "前往『相簿』鎖定座標 →";
          b2.addEventListener("click", () => openApp("gallery"));
          card.appendChild(b2);
        }

        const s3a = document.createElement("p");
        s3a.className = "story-lock-desc";
        s3a.textContent = r.step3Code
          ? "✔ 3. 終端總密鑰：470918 內外同步驗證通過"
          : "○ 3. 請於上方校驗門輸入總密鑰 470918";
        card.appendChild(s3a);
        lockSlot.appendChild(card);
      }
    }

    const actionsBox = $("term-decision-actions");
    actionsBox.innerHTML = "";

    const selfWarn = gameState.activeEventCards.find((e) => e.id === "evt_self_warning" && !e.resolved);
    if (selfWarn) appendEventButtonsToCard(actionsBox, "evt_self_warning");

    if (gameState.day === 7) {
      $("term-decision-hint").textContent = "時間線收束已達臨界點。請立即執行最終系統決斷：";
      const idNow = gameState.truth.contactIdentity;
      const dynamicOverrideLabel =
        idNow === "desperate_shifter"
          ? "【獨自前往「北岸舊防波堤側門」避風港】依照聯絡人指示躲避收束"
          : idNow === "alt_lover"
            ? "【獨自前往「西岸舊燈塔下方訊號盲區」啟動隔離場】依照聯絡人指示避難"
            : (idNow === "imposter" || idNow === "guilty_insider")
              ? "【執行 03:00 緩衝區傳輸指令】傳送驗證碼／匯出外洩封包"
              : "【順從聯絡人最終指示】孤注一擲改寫軌跡";

      if (gameState.isOriginRoute && DATA.originRoute && DATA.originRoute.day7TerminalDecisions) {
        const awakeLen = (gameState.awakenedAllies || []).length;
        $("term-decision-hint").textContent = `// ORIGIN_00 ZERO_LOCK :: 已喚醒現實同步節點 ${awakeLen} / 6（破曉需 >= 4）`;
        DATA.originRoute.day7TerminalDecisions.forEach((dec) => {
          const btn = document.createElement("button");
          btn.type = "button";
          btn.className = "btn " + (dec.id === "origin_take_watch" ? "btn-danger-outline" : "btn-primary");
          btn.style.height = "auto";
          btn.style.padding = "10px 12px";
          btn.style.textAlign = "left";
          const r = gameState.originRitual;
          const ritualReady = dec.id !== "origin_sync_dismantle" || !r || Boolean(r.step1Name && r.step2Photo && r.step3Code);
          if (!ritualReady) {
            btn.textContent = `${dec.label}（需先完成三步驟同步儀式）`;
          } else if (dec.id === "origin_sync_dismantle" && awakeLen < 4) {
            btn.textContent = `${dec.label}（⚠ 目前同步節點僅 ${awakeLen} / 4，將轉入守鐘人分支）`;
          } else {
            btn.textContent = dec.label;
          }
          btn.addEventListener("click", () => {
            if (!ritualReady && r) {
              SoundEngine.playGlitchNoise(0.14);
              const missing = [];
              if (!r.step1Name) missing.push("備忘錄還原「沈序」");
              if (!r.step2Photo) missing.push("相簿鎖定 GATE-09");
              if (!r.step3Code) missing.push("上方輸入總密鑰 470918");
              showToast("同步拆解條件尚未就緒", `尚缺：${missing.join("、")}`, true);
              return;
            }
            executeDay7Decision(dec.id);
          });
          actionsBox.appendChild(btn);
        });
      } else DATA.days[7].night0300.terminalDecisions.forEach((dec) => {
        if (dec.requiresHighAnomaly && gameState.anomalyLevel < 80) return;
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = "btn " + (dec.id === "send_back_signal" || dec.id === "cut_connection" ? "btn-danger-outline" : "btn-primary");
        btn.style.height = "auto";
        btn.style.padding = "10px 12px";
        btn.style.textAlign = "left";
        btn.textContent = dec.id === "accept_override" ? dynamicOverrideLabel : dec.label;
        btn.addEventListener("click", () => executeDay7Decision(dec.id));
        actionsBox.appendChild(btn);
      });
    } else if (gameState.day === 6) {
      $("term-decision-hint").textContent = "// CARRIER_UNSTABLE :: 等待第七日 03:00 收束指令";
    } else {
      $("term-decision-hint").textContent = "// OVERRIDE_LOCKED :: 訊號監測模式";
    }

    renderTerminalAudioCard();
    startWaveformLoop();
  }

  function startWaveformLoop() {
    if (waveformRAF) cancelAnimationFrame(waveformRAF);
    const canvas = $("anomaly-waveform-canvas");
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    let phase = 0;

    function draw() {
      if (!$("app-anomaly").classList.contains("active")) {
        waveformRAF = null;
        return;
      }
      const w = canvas.width;
      const h = canvas.height;
      ctx.fillStyle = "#030001";
      ctx.fillRect(0, 0, w, h);

      ctx.strokeStyle = "rgba(185, 28, 28, 0.14)";
      ctx.lineWidth = 1;
      for (let x = 0; x < w; x += 28) {
        ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, h); ctx.stroke();
      }
      for (let y = 0; y < h; y += 24) {
        ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(w, y); ctx.stroke();
      }

      const amp = 10 + (gameState ? gameState.anomalyLevel * 0.35 : 15);
      ctx.strokeStyle = "#ef4444";
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      for (let x = 0; x < w; x++) {
        const noise = (Math.random() - 0.5) * (amp * 0.28);
        const y = h / 2 + Math.sin(x * 0.045 + phase) * amp * 0.65 + Math.cos(x * 0.11 - phase * 1.6) * (amp * 0.25) + noise;
        if (x === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.stroke();

      phase += 0.09;
      waveformRAF = requestAnimationFrame(draw);
    }
    draw();
  }

  /* ========================================================================
     17之二、03:00 終端機異常錄音倒帶／調速解碼互動
     ======================================================================== */
  function getTerminalAudioConfig() {
    return (DATA && DATA.terminalCorruptAudio) || {
      fileName: "REC_1209_CORRUPT.WAV",
      targetMin: -0.6,
      targetMax: -0.4,
      holdMs: 1200,
      clueId: "clue_decoded_audio_1209",
      clueTitle: "解碼音檔：REC_1209_CORRUPT.WAV",
      lines: [
        "……（倒帶雜訊漸清，背景傳來雨夜電流低鳴與急促心電儀長音）",
        "「……他的心跳停了！把十二月九號這十八分鐘往後推三年，用這支終端當安全閥——」"
      ]
    };
  }

  function getTerminalAudioProximity(rate) {
    const cfg = getTerminalAudioConfig();
    const min = typeof cfg.targetMin === "number" ? cfg.targetMin : -0.6;
    const max = typeof cfg.targetMax === "number" ? cfg.targetMax : -0.4;
    if (rate >= min && rate <= max) return 1;
    const dist = rate < min ? min - rate : rate - max;
    return clamp(1 - dist / 0.55, 0, 1);
  }

  function clearTermAudioTypeTimers() {
    termAudioTypeTimers.forEach((t) => cancelRunTimer(t));
    termAudioTypeTimers = [];
  }

  function drawTerminalAudioCanvas(proximity, progressRatio, isDecoded) {
    const canvas = $("term-audio-canvas");
    if (!canvas || typeof canvas.getContext !== "function") return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    const w = canvas.width || 320;
    const h = canvas.height || 62;
    ctx.fillStyle = isDecoded ? "#020b0f" : "#030102";
    ctx.fillRect(0, 0, w, h);

    // 網格底線
    ctx.strokeStyle = isDecoded ? "rgba(34, 211, 238, 0.12)" : "rgba(239, 68, 68, 0.12)";
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(0, h / 2);
    ctx.lineTo(w, h / 2);
    ctx.stroke();

    const tShift = ((typeof performance !== "undefined" ? performance.now() : Date.now()) / 1000) * (termAudioPlaying ? (Math.abs(termAudioRate) * 4.2 + 0.6) : 0.4) * (termAudioRate < 0 ? -1 : 1);
    const barCount = 44;
    const barW = w / barCount;
    const locked = Boolean(isDecoded || progressRatio >= 1);
    const blend = locked ? 1 : clamp(proximity * 0.7 + progressRatio * 0.45, 0, 1);
    const r = Math.round(239 + (34 - 239) * blend);
    const g = Math.round(68 + (211 - 68) * blend);
    const b = Math.round(68 + (238 - 68) * blend);
    ctx.fillStyle = `rgba(${r}, ${g}, ${b}, ${locked ? 0.92 : (0.55 + proximity * 0.4)})`;

    for (let i = 0; i < barCount; i++) {
      const waveA = Math.sin(i * 0.34 + tShift);
      const waveB = Math.cos(i * 0.19 - tShift * 1.45);
      const jitter = locked ? 0 : (1 - proximity) * (Math.random() - 0.5) * 0.95;
      const ampNorm = clamp(0.22 + Math.abs(waveA * 0.42 + waveB * 0.28) + jitter, 0.12, 0.96);
      const bh = ampNorm * (h - 10);
      const x = i * barW + 1.5;
      const y = (h - bh) / 2;
      ctx.fillRect(x, y, Math.max(2, barW - 3), bh);
    }
  }

  function renderTerminalAudioCard() {
    const card = $("term-audio-card");
    if (!card || !gameState) return;
    const cfg = getTerminalAudioConfig();
    const isDecoded = Boolean(gameState.decodedAudioLog && gameState.decodedAudioLog.decoded);
    const badge = $("term-audio-badge");
    const fill = $("term-audio-lock-fill");
    const hint = $("term-audio-hint");
    const trans = $("term-audio-transcript");
    const slider = $("term-audio-slider");
    const rateLbl = $("term-audio-rate-val");
    const playBtn = $("btn-term-audio-play");

    card.classList.toggle("is-decoded", isDecoded);
    if (badge) badge.textContent = isDecoded ? "DECODED" : (termAudioPlaying ? "SCANNING" : "CORRUPTED");
    if (slider && !termAudioPlaying) {
      slider.value = String(termAudioRate);
    }
    if (rateLbl) {
      rateLbl.textContent = `${termAudioRate > 0 ? "+" : ""}${termAudioRate.toFixed(2)}x`;
    }
    if (playBtn) {
      playBtn.classList.toggle("is-playing", termAudioPlaying);
      playBtn.textContent = termAudioPlaying ? "■ 停止播放" : "▶ 播放音檔";
    }
    const holdRatio = isDecoded ? 1 : clamp(termAudioHoldMs / (cfg.holdMs || 1200), 0, 1);
    if (fill) fill.style.width = `${Math.round(holdRatio * 100)}%`;

    if (hint) {
      hint.textContent = isDecoded
        ? "✔ 隱藏音軌已鎖定解碼，完整內容已同步寫入備忘錄。"
        : "拖動調速與倒帶滑桿，找出清晰頻段並穩定維持約 1.2 秒。";
    }
    if (trans) {
      if (isDecoded && !termAudioDecoding) {
        clearTermAudioTypeTimers();
        trans.classList.remove("hidden");
        trans.textContent = gameState.decodedAudioLog.text || (cfg.lines || []).join("\n");
      } else if (!isDecoded && !termAudioDecoding) {
        trans.classList.add("hidden");
        trans.textContent = "";
      }
    }
    drawTerminalAudioCanvas(getTerminalAudioProximity(termAudioRate), holdRatio, isDecoded);
  }

  function revealDecodedAudioText(fullText) {
    const trans = $("term-audio-transcript");
    if (!trans) return;
    clearTermAudioTypeTimers();
    trans.classList.remove("hidden");
    trans.textContent = "";
    termAudioDecoding = true;
    let idx = 0;
    const tId = scheduleRunInterval(() => {
      idx += 2;
      if (idx >= fullText.length) {
        trans.textContent = fullText;
        cancelRunTimer(tId);
        termAudioDecoding = false;
        return;
      }
      trans.textContent = fullText.slice(0, idx);
    }, 28);
    termAudioTypeTimers.push(tId);
  }

  function onTerminalAudioDecoded() {
    if (!gameState) return;
    if (gameState.decodedAudioLog && gameState.decodedAudioLog.decoded) return;
    const cfg = getTerminalAudioConfig();
    const fullText = (cfg.lines || []).join("\n");
    gameState.decodedAudioLog = {
      decoded: true,
      file: cfg.fileName,
      text: fullText,
      day: gameState.day
    };
    SoundEngine.playConfirmPing();
    addClue(cfg.clueId, cfg.clueTitle, fullText);
    if (Array.isArray(gameState.terminalLogs)) {
      gameState.terminalLogs.push(`[DECODED] ${cfg.fileName} // REVERSE_SYNC @ ${termAudioRate.toFixed(2)}x`);
    }
    saveGame();

    const card = $("term-audio-card");
    const badge = $("term-audio-badge");
    const fill = $("term-audio-lock-fill");
    const hint = $("term-audio-hint");
    if (card) card.classList.add("is-decoded");
    if (badge) badge.textContent = "DECODED";
    if (fill) fill.style.width = "100%";
    if (hint) hint.textContent = "✔ 隱藏音軌已鎖定解碼，完整內容已同步寫入備忘錄。";
    drawTerminalAudioCanvas(1, 1, true);
    revealDecodedAudioText(fullText);
    showToast("音檔解碼完成", `已還原 ${cfg.fileName} 隱藏殘句並記進備忘錄。`, false);
  }

  function stepTerminalAudioFrame(dtMs) {
    if (!termAudioPlaying) return;
    const cfg = getTerminalAudioConfig();
    const holdTarget = cfg.holdMs || 1200;
    const prox = getTerminalAudioProximity(termAudioRate);
    const isDecoded = Boolean(gameState && gameState.decodedAudioLog && gameState.decodedAudioLog.decoded);

    if (!isDecoded) {
      if (prox >= 1) {
        termAudioHoldMs = Math.min(holdTarget, termAudioHoldMs + dtMs);
      } else {
        termAudioHoldMs = Math.max(0, termAudioHoldMs - dtMs * 0.6);
      }
    }

    const ratio = isDecoded ? 1 : clamp(termAudioHoldMs / holdTarget, 0, 1);
    const fill = $("term-audio-lock-fill");
    if (fill) fill.style.width = `${Math.round(ratio * 100)}%`;
    const badge = $("term-audio-badge");
    if (badge && !isDecoded) {
      badge.textContent = prox >= 1 ? "LOCKING..." : (prox >= 0.45 ? "SIGNAL NEAR" : "SCANNING");
    }

    SoundEngine.updateCorruptAudio(termAudioRate, prox);
    drawTerminalAudioCanvas(prox, ratio, isDecoded);

    if (!isDecoded && termAudioHoldMs >= holdTarget) {
      onTerminalAudioDecoded();
    }
  }

  function startTerminalCorruptAudio() {
    if (!gameState || termAudioPlaying) return;
    const slider = $("term-audio-slider");
    if (slider) {
      const val = parseFloat(slider.value);
      termAudioRate = Number.isFinite(val) ? clamp(val, -1.5, 1.5) : termAudioRate;
    }
    termAudioPlaying = true;
    termAudioLastTs = (typeof performance !== "undefined" ? performance.now() : Date.now());
    SoundEngine.startCorruptAudio(termAudioRate);

    const playBtn = $("btn-term-audio-play");
    if (playBtn) {
      playBtn.classList.add("is-playing");
      playBtn.textContent = "■ 停止播放";
    }
    const badge = $("term-audio-badge");
    if (badge && !(gameState.decodedAudioLog && gameState.decodedAudioLog.decoded)) {
      badge.textContent = "SCANNING";
    }

    const tick = (nowTs) => {
      if (!termAudioPlaying) {
        termAudioRAF = null;
        return;
      }
      const ts = typeof nowTs === "number" ? nowTs : (typeof performance !== "undefined" ? performance.now() : Date.now());
      const dt = clamp(ts - termAudioLastTs, 0, 120);
      termAudioLastTs = ts;
      stepTerminalAudioFrame(dt);
      if (typeof requestAnimationFrame === "function") {
        termAudioRAF = requestAnimationFrame(tick);
      }
    };
    if (typeof requestAnimationFrame === "function") {
      termAudioRAF = requestAnimationFrame(tick);
    }
  }

  function stopTerminalCorruptAudio() {
    termAudioPlaying = false;
    if (termAudioRAF && typeof cancelAnimationFrame === "function") {
      cancelAnimationFrame(termAudioRAF);
    }
    termAudioRAF = null;
    clearTermAudioTypeTimers();
    termAudioDecoding = false;
    SoundEngine.stopCorruptAudio();
    const playBtn = $("btn-term-audio-play");
    if (playBtn) {
      playBtn.classList.remove("is-playing");
      playBtn.textContent = "▶ 播放音檔";
    }
    const isDecoded = Boolean(gameState && gameState.decodedAudioLog && gameState.decodedAudioLog.decoded);
    if (!isDecoded) {
      termAudioHoldMs = 0;
      const fill = $("term-audio-lock-fill");
      if (fill) fill.style.width = "0%";
      const badge = $("term-audio-badge");
      if (badge) badge.textContent = "CORRUPTED";
    }
    drawTerminalAudioCanvas(getTerminalAudioProximity(termAudioRate), isDecoded ? 1 : 0, isDecoded);
  }

  /* ========================================================================
     18. Day 1 — Day 7 階段推進引擎（每段均以 syncGameClock 嚴格校時）
     ======================================================================== */
  /* ========================================================================
     15之二、終極跨周目路線《第 0 次連線：1209 零點》專屬晝夜引擎
     ======================================================================== */
  function buildOriginMetaGreeting() {
    const seen = Array.isArray(metaState.seenIdentities) ? metaState.seenIdentities : [];
    const seenNames = seen
      .filter((id) => id !== "origin_00" && DATA.contactIdentities[id])
      .map((id) => DATA.contactIdentities[id].name);
    const seenStr = seenNames.length
      ? `我記得前幾次輪迴裡，你曾面對過「${seenNames.join("、")}」。`
      : "我記得你已經走過不只一次 12 月 3 日的凌晨三點。";
    return `「這是你在這個閉環裡的第 ${metaState.attemptCount} 次醒來。${seenStr}這一次，所有偽裝都已經退場。」`;
  }

  function startOriginNight(dayNum) {
    gameState.day = dayNum;
    gameState.phase = "night";
    gameState.dailyQuestionLeft = 1;
    gameState.canAdvance = false;
    gameState.anomalyAppUnlocked = true;
    gameState.app0300Unlocked = true;
    syncGameClock("03:00", { force: true });
    $("console-attempt-text").textContent = "ATTEMPT #00 // OVERRIDE";

    const orig = DATA.originRoute;
    if (dayNum === 7) {
      gameState.phase = "0300";
      unlockExtraPhoto("archive_1209");
      unlockExtraPhoto("pier_rain");
      addClue(
        "clue_origin_erased_name",
        "【1209 系統殘留】被抹除的原初架構師",
        "三年前鎖住 03:00 緩衝閉環的零號守鐘人真名為「沈序」。在備忘錄還原真名與舊紀錄、相簿退散雜訊鎖定 GATE-09、終端輸入全碼 470918 即可執行內外同步拆解。"
      );
      gameState.originRitual = {
        secondsLeft: 30,
        step1Name: false,
        step2Photo: false,
        step3Code: false,
        step3ArchitectConfirm: false
      };
      syncOriginRitualBar();
      startOriginRitualTimer();
      gameState.chats.unknown.pendingOptions = [];
      gameState.chats.unknown.sceneQueue = [];
      enqueueChatScene("unknown", {
        messages: [{ sender: "incoming", text: fmt(orig.day7OpeningMessage), time: "03:00" }],
        options: [],
        priority: "high"
      });
      gameState.unreadBadges.anomaly = 1;
      gameState.objectiveText = `【最終同步拆解】30 秒輪轉倒數中：依序於『備忘錄』還原沈序、『相簿』鎖定 GATE-09、『03:00 終端』輸入 470918。（已喚醒 ${gameState.awakenedAllies.length} / 6 位盟友）`;
      saveGame();
      startLockScreenSequence([{ app: "03:00", sender: "ORIGIN_00・沈序", text: "「最後三十秒輪轉開始了。按順序同步三個節點，來見我。」", anomaly: true }], "home");
      scheduleRunTimer(() => { triggerGlitchBurst(true); SoundEngine.playHeartbeat(0.75, true); }, 1800);
      return;
    }

    const ns = orig.nightScripts[dayNum];
    const originMsgs = [];
    if (dayNum === 1) {
      recordFlowchartNode("origin_00");
      gameState.terminalLogs.push(
        "[OVERRIDE] ATTEMPT #00 // ORIGIN_00 DIRECT LINK",
        "[SYS] 2023/12/09 03:00 緩衝閉環最終週期啟動"
      );
      originMsgs.push({ sender: "system", text: "[ATTEMPT #00 // OVERRIDE] 已越過偽裝頻段，直接接入 ORIGIN_00 原初訊號", time: "03:00" });
      originMsgs.push({ sender: "incoming", text: buildOriginMetaGreeting(), time: "03:00" });
    }

    (ns.opening || []).forEach((txt) => {
      originMsgs.push({ sender: "incoming", text: fmt(txt), time: "03:00" });
    });

    let lockSender = "ORIGIN_00（零號守鐘人）";
    let lockText = fmt((ns.opening && ns.opening[0]) || "「03:00 連線已建立。」");

    if (dayNum === 6 && ns.deepChoices) {
      recordFlowchartNode("origin_00");
      gameState.chats.collapse_room = {
        id: "collapse_room",
        unread: 1,
        messages: [],
        pendingOptions: [],
        sceneQueue: [],
        stage: "ready",
        cascadeIndex: 0
      };
      gameState.chats.unknown.pendingOptions = [];
      originMsgs.push({
        sender: "system",
        text: "[SIGNAL_COLLAPSE] 全部 12 個聲音已坍縮匯入 [03:00_COLLAPSE_ROOM]，請返回訊息列表進入。"
      });
      enqueueChatScene("unknown", { messages: originMsgs, options: [], priority: "high" });
      gameState.unreadBadges.messages = (gameState.unreadBadges.messages || 0) + 1;
      gameState.objectiveText = "凌晨 03:00 多線頻道坍塌匯流——立即打開『訊息』進入 [03:00_COLLAPSE_ROOM]。";
      lockSender = "[03:00_COLLAPSE_ROOM]";
      lockText = "12 個聲音已強制匯入同一討論串。";
      recordFlowchartSnapshot("origin_d6", "第 0 次連線 Day 6 崩壞群組");
    } else if (ns.replies) {
      enqueueChatScene("unknown", {
        messages: originMsgs,
        options: ns.replies.map((r) => ({
          id: r.id,
          label: r.label,
          playerText: r.label,
          replyText: r.reply,
          clueTitle: ns.clueTitle,
          clueText: ns.clueText,
          kind: "origin_night_reply",
          isFormal: true
        })),
        priority: "high"
      });
      gameState.objectiveText = "凌晨 03:00 零點連線中，打開『訊息』傾聽零號守鐘人的自白。";
    } else if (originMsgs.length > 0) {
      enqueueChatScene("unknown", { messages: originMsgs, options: [], priority: "high" });
    }

    if (dayNum === 4 && !gameState.flags.day4CallDone) {
      scheduleRunTimer(() => triggerDay4IncomingCall(), 2200);
    }

    saveGame();
    startLockScreenSequence([{ app: "訊息", sender: lockSender, text: lockText, anomaly: true }], "home");
  }

  function startOriginDaytime(dayNum) {
    gameState.day = dayNum;
    gameState.phase = "day";
    gameState.canAdvance = dayNum >= 4;
    syncGameClock("09:00", { force: true });
    try { sessionStorage.removeItem(SS_ACTIVE_0300_KEY); } catch (_) {}

    if (!gameState.originChoices || typeof gameState.originChoices !== "object") {
      gameState.originChoices = {};
    }

    const wakes = DATA.originRoute.npcAwakenings;
    ALL_NPC_IDS.forEach((npcId) => {
      const cfg = wakes[npcId];
      if (!cfg) return;
      if (cfg.day === dayNum && !gameState.originChoices[npcId]) {
        const knowsSin = Boolean(
          metaState.revelationMode ||
          gameState.revelationMode ||
          (metaState.discoveredSins && metaState.discoveredSins[npcId]) ||
          (npcId === "dr_gu" && metaState.unlockedStoryLocks && metaState.unlockedStoryLocks.lockB) ||
          ((npcId === "reporter_song" || npcId === "xu_jiayan") && metaState.unlockedStoryLocks && metaState.unlockedStoryLocks.lockA)
        );
        const sinCfg = DATA.originSinReconciliation && DATA.originSinReconciliation[npcId];
        const forgiveObj = (knowsSin && sinCfg) ? sinCfg : cfg.forgiveChoice;
        const opts = [];
        if (forgiveObj) {
          opts.push({
            id: `origin_forgive_${npcId}`,
            label: forgiveObj.choiceLabel || forgiveObj.label,
            playerText: forgiveObj.playerText || forgiveObj.label,
            replyText: forgiveObj.reply,
            clueTitle: forgiveObj.clueTitle || cfg.clueTitle,
            clueText: forgiveObj.clueText || cfg.clueText,
            photoUnlock: cfg.photoUnlock || null,
            originOutcome: "forgiven",
            kind: "origin_npc_awaken",
            ngPlusHighlight: Boolean(knowsSin && sinCfg),
            ngBadge: (knowsSin && sinCfg) ? "裏視角原罪" : ""
          });
        }
        if (cfg.accountableChoice) {
          opts.push({
            id: `origin_accountable_${npcId}`,
            label: cfg.accountableChoice.label,
            playerText: cfg.accountableChoice.playerText,
            replyText: cfg.accountableChoice.reply,
            clueTitle: cfg.accountableChoice.clueTitle || cfg.clueTitle,
            clueText: cfg.accountableChoice.clueText || cfg.clueText,
            photoUnlock: cfg.photoUnlock || null,
            originOutcome: "accountable",
            kind: "origin_npc_awaken"
          });
        }
        if (cfg.rejectChoice) {
          opts.push({
            id: `origin_reject_${npcId}`,
            label: cfg.rejectChoice.label,
            playerText: cfg.rejectChoice.playerText,
            replyText: cfg.rejectChoice.reply,
            clueTitle: cfg.rejectChoice.clueTitle || cfg.clueTitle,
            clueText: cfg.rejectChoice.clueText || cfg.clueText,
            photoUnlock: null,
            originOutcome: "rejected",
            kind: "origin_npc_awaken"
          });
        }
        enqueueChatScene(npcId, {
          messages: cfg.opening.map((txt) => ({ sender: "incoming", text: fmt(txt), time: cfg.time })),
          options: opts,
          priority: "high"
        });
      } else if (dayNum === 5 && gameState.awakenedAllies.includes(npcId) && cfg.day5Coord) {
        enqueueChatScene(npcId, {
          messages: [{ sender: "incoming", text: fmt(cfg.day5Coord), time: "15:20" }],
          options: [],
          priority: "normal"
        });
      }
    });

    if (dayNum === 4 && DATA.originRoute.day4SelfConfession && !gameState.flags.originDay4SelfDone) {
      const sc = DATA.originRoute.day4SelfConfession;
      enqueueChatScene("unknown", {
        messages: sc.opening.map((txt, idx) => ({
          sender: idx === 0 ? "system" : "incoming",
          text: fmt(txt),
          time: sc.time,
          ngPlusHighlight: idx === 0,
          ngBadge: idx === 0 ? "01:40 簽章" : ""
        })),
        options: sc.choices.map((c) => ({
          id: c.id,
          label: c.label,
          playerText: c.label,
          replyText: c.reply,
          clueTitle: sc.clueTitle,
          clueText: sc.clueText,
          kind: "origin_self_confession",
          isFormal: true
        })),
        priority: "high"
      });
      gameState.objectiveText = "【第 0 次連線 Day 4】沈序傳來了 2023/12/09 01:40 的覆核簽章——打開『訊息』直面「第七位共犯」的真相。";
      gameState.advanceLabel = `可先檢視 01:40 覆核簽章，或推進至 Day 4 深夜 02:59`;
    } else {
      gameState.objectiveText = `【第 0 次連線】已集結 ${gameState.awakenedAllies.length} / 6 位同步盟友（內外同步拆解需至少 4 位）。請打開『訊息』直面夥伴們的 63 分鐘。`;
      if (dayNum >= 4) {
        gameState.advanceLabel = `已集結 ${gameState.awakenedAllies.length} / 6 位同步盟友，可推進至 Day ${dayNum} 深夜 02:59`;
      }
    }
    showScreen("screen-home");
    saveGame();
  }

  function startDay1Night() {
    if (gameState.isOriginRoute) { startOriginNight(1); return; }
    gameState.day = 1;
    gameState.phase = "night";
    gameState.dailyQuestionLeft = 1;
    gameState.canAdvance = false;
    syncGameClock("03:00", { force: true });
    recordFlowchartNode("d1");
    recordFlowchartNode("tl_" + gameState.timeline);
    if (gameState.truth && gameState.truth.storyArc) recordFlowchartNode("arc_" + gameState.truth.storyArc);
    const tier = gameState.loopTier || getLoopTier(metaState);
    gameState.loopTier = tier;
    const d1Msgs = [];
    const d1 = DATA.days[1].night0300;
    const lockNotifs = d1.lockNotifications.slice();

    // Tier 4（四周目起）：02:59 本機 1 秒未接來電
    if (tier >= 4) {
      lockNotifs.unshift({
        app: "通話",
        sender: "本機號碼（未接來電）",
        text: "02:59 來電響鈴 1 秒後自動掛斷",
        anomaly: true
      });
      const missedLine = "[未接來電紀錄] 02:59 來自：本機號碼（響鈴 1 秒）— 語音信箱殘留一聲極輕的呼吸。";
      gameState.terminalLogs.push(missedLine);
      d1Msgs.push({ sender: "system", text: missedLine, time: "02:59", ngPlusHighlight: true, ngBadge: "02:59 未接" });
    }

    // 跨周目既視感：若 attemptCount >= 2 且有上一局結局紀錄，在開局 03:00 啟動日誌閃現殘留記錄
    if (metaState.attemptCount >= 2 && (metaState.lastEndingId || (metaState.unlockedEndings && metaState.unlockedEndings.length > 0))) {
      const djMap = DATA.metaDejaVuLogs || {};
      const djLine = fmt(djMap[metaState.lastEndingId] || djMap.default || "[殘留日誌] 偵測到上一輪 1209 殘影。");
      gameState.terminalLogs.push(djLine);
      d1Msgs.push({ sender: "system", text: djLine, time: "03:00", ngPlusHighlight: tier >= 2, ngBadge: tier >= 2 ? "殘留日誌" : "" });
    }

    const crisis = DATA.crises.identity_erasure;

    d1.openingMessages.forEach((m) => d1Msgs.push({ id: m.id, sender: "incoming", text: fmt(m.text), time: "03:00" }));

    if (metaState.attemptCount > DATA.meta.baseAttemptCount) {
      const grudge = DATA.meta.lastEndingGrudgeLines[metaState.lastEnding] || DATA.meta.lastEndingGrudgeLines.defaultLoop;
      d1Msgs.push({ id: "d1_grudge", sender: "incoming", text: fmt(grudge), time: "03:00", ngPlusHighlight: true, ngBadge: `第 ${metaState.attemptCount} 輪` });
    }

    d1Msgs.push({
      id: d1.mutableMessage.id,
      sender: "incoming",
      text: fmt(d1.mutableMessage.originalText),
      time: "03:00"
    });

    if (!gameState.flags.day1PhotoAdded) {
      gameState.flags.day1PhotoAdded = true;
      gameState.photos.unshift({
        id: crisis.photoId,
        title: crisis.photoTitle,
        category: "anomaly",
        scene: crisis.canvasParams.scene,
        dateStamp: crisis.dateStamp,
        caption: fmt(crisis.originalCaption),
        inspectClue: fmt(crisis.inspectClue),
        mutated: false,
        inspected: false
      });
      gameState.unreadBadges.gallery += 1;
    }

    const d1Opts = [];
    if (tier >= 2 && DATA.ngPlusSystem && DATA.ngPlusSystem.day1Icebreaker) {
      const ice = DATA.ngPlusSystem.day1Icebreaker;
      d1Opts.push({
        id: "ng_d1_icebreaker",
        label: ice.label,
        playerText: ice.playerText,
        kind: "ng_day1_icebreaker",
        isFormal: true,
        ngPlusHighlight: true,
        ngBadge: "輪迴直覺"
      });
    }
    d1Opts.push(
      ...d1.normalReplies.map((r) => ({ id: r.id, label: r.playerText, playerText: r.playerText, contactReply: r.contactReply, effects: r.effects, kind: "day_normal_reply", isFormal: false })),
      ...d1.formalQuestions.map((q) => ({ id: q.id, label: q.label, answers: q.answers, effects: q.effects, kind: "formal_question", isFormal: true }))
    );

    enqueueChatScene("unknown", {
      messages: d1Msgs,
      options: d1Opts,
      priority: "high"
    });

    saveGame();
    startLockScreenSequence(lockNotifs, "home");
  }

  function startDay1Daytime() {
    if (gameState.isOriginRoute) { startOriginDaytime(1); return; }
    gameState.phase = "day";
    gameState.canAdvance = false;
    syncGameClock("08:30", { force: true });
    try { sessionStorage.removeItem(SS_ACTIVE_0300_KEY); } catch (_) {}

    const tier = gameState.loopTier || getLoopTier(metaState);
    const ngSys = DATA.ngPlusSystem || {};
    const dt = DATA.days[1].daytime;
    gameState.objectiveText = dt.objective;

    const arc = DATA.storyArcs[gameState.truth.storyArc] || DATA.storyArcs.arc_bistro;
    const morningTimes = {
      lin_zhixia: "08:32",
      sister_nian: "08:48",
      zhou_yuan: "09:12",
      xu_jiayan: "09:35",
      dr_gu: "10:15",
      reporter_song: "10:50"
    };

    // Day 1 去擁擠化：僅由林知夏、阿念、周予安與本局 storyArc 對應的 1 名角色登場（共 4 位），其餘自然延至 Day 2 / Day 3
    const day1CoreSet = ["lin_zhixia", "sister_nian", "zhou_yuan"];
    const arcNpc = (arc.day1Hook && arc.day1Hook.npcId) || "xu_jiayan";
    if (!day1CoreSet.includes(arcNpc)) {
      day1CoreSet.push(arcNpc);
    } else {
      day1CoreSet.push("xu_jiayan");
    }

    // Tier 2+：依上一局結局決定專屬「前世記憶先手動作」，確保目標 NPC 在 Day 1 登場
    let pastLifeOpener = null;
    if (tier >= 2 && ngSys.pastLifeOpeners) {
      const lastEid = metaState.lastEndingId || metaState.lastEnding || "";
      let key = "default";
      if (lastEid === "ending_4_imposter") key = "ending_4_imposter";
      else if (lastEid === "ending_scapegoat") key = "ending_scapegoat";
      else if (lastEid === "ending_silenced_ally") key = "ending_silenced_ally";
      else if (String(lastEid).startsWith("isolated_") || lastEid === "ending_7_bitter" || lastEid === "ending_6_next0300") key = "isolated_fallback";
      pastLifeOpener = ngSys.pastLifeOpeners[key] || ngSys.pastLifeOpeners.default;
      if (pastLifeOpener && pastLifeOpener.targetNpc && !day1CoreSet.includes(pastLifeOpener.targetNpc)) {
        day1CoreSet.push(pastLifeOpener.targetNpc);
      }
    }
    gameState.flags.day1ActiveNpcs = day1CoreSet;

    // Tier 3+：提前浮現 2023/12/09 舊事故殘片
    if (tier >= 3 && ngSys.tier3EarlyFragment) {
      const frag = ngSys.tier3EarlyFragment;
      addClue(frag.clueId, frag.clueTitle, frag.clueText);
      gameState.newsItems.unshift({
        id: "news_ng_tier3_1209",
        source: "歷史新聞緩存",
        time: "Day 1 08:31",
        headline: frag.newsHeadline,
        summary: frag.newsSummary,
        anomaly: true
      });
    }

    // Tier 4：挑選 1 位 NPC 閃現跨周目既視感疑問
    let dejaVuNpcId = null;
    if (tier >= 4 && ngSys.tier4NpcDejaVu) {
      const pool = day1CoreSet.filter((id) => !pastLifeOpener || id !== pastLifeOpener.targetNpc);
      dejaVuNpcId = pool.length ? pickRandom(pool) : day1CoreSet[0];
    }

    // 阿念順手傳來泛黃童年合照（先解鎖照片物件，再併入她當日原子場景封包）
    const childhoodPhoto = unlockExtraPhoto("childhood_photo");

    day1CoreSet.forEach((npcId) => {
      const selIdx = gameState.truth.npcDailySelection[npcId].day1 || 0;
      const poolItem = DATA.npcDailyPools[npcId].day1[selIdx];
      // Tier 4：自動精簡提速重複寒暄
      const rawMsgs = (tier >= 4 && poolItem.messages.length > 1) ? poolItem.messages.slice(0, 1) : poolItem.messages;
      const msgs = rawMsgs.map((txt) => ({ sender: "incoming", text: fmt(txt), time: morningTimes[npcId] }));
      // 若本局 storyArc 的 Day 1 伏筆屬於此 NPC，順手接在日常對話後
      if (arc.day1Hook && arc.day1Hook.npcId === npcId) {
        msgs.push({ sender: "incoming", text: fmt(arc.day1Hook.inviteMessage), time: addMinutes(morningTimes[npcId], 1) });
      }
      if (npcId === "sister_nian" && childhoodPhoto) {
        msgs.push({
          sender: "incoming",
          text: "剛翻到這張我們小時候在舊家陽台的合照，超懷念的！",
          photoId: childhoodPhoto.id,
          time: "08:49"
        });
      }
      if (dejaVuNpcId === npcId && ngSys.tier4NpcDejaVu[npcId]) {
        msgs.push({
          sender: "incoming",
          text: fmt(ngSys.tier4NpcDejaVu[npcId]),
          time: addMinutes(morningTimes[npcId], 2),
          ngPlusHighlight: true,
          ngBadge: "既視感"
        });
      }
      const opts = poolItem.replies.map((r) => ({
        id: r.id, label: r.text, playerText: r.text, npcReply: r.npcReply, effects: r.effects, kind: "npc_daily"
      }));
      if (pastLifeOpener && pastLifeOpener.targetNpc === npcId && !gameState.flags.ngPastLifeProbeUsed) {
        opts.unshift({
          id: `ng_pastlife_${npcId}`,
          label: pastLifeOpener.label,
          playerText: pastLifeOpener.playerText,
          npcReply: pastLifeOpener.npcReply,
          clueId: pastLifeOpener.clueId,
          clueTitle: pastLifeOpener.clueTitle,
          clueText: pastLifeOpener.clueText,
          effects: pastLifeOpener.effects,
          kind: "ng_pastlife_probe",
          ngPlusHighlight: true,
          ngBadge: "前世先手"
        });
      }
      enqueueChatScene(npcId, {
        messages: msgs,
        options: opts,
        priority: "high"
      });
    });

    if (arc.day1Hook && arc.day1Hook.socialPost) {
      gameState.socialPosts.unshift(arc.day1Hook.socialPost);
    }
    gameState.newsItems.unshift(...dt.newsItems);
    gameState.calendarEvents.push(...dt.calendarEvents);
    if (arc.day1Hook && arc.day1Hook.calendarEvent) {
      gameState.calendarEvents.push(arc.day1Hook.calendarEvent);
    }
    gameState.unreadBadges.feed += 1;

    showScreen("screen-home");
    const morningPhotoHook = dt.morningPhotoMonologue ? localizeDisplayText(dt.morningPhotoMonologue) : "";
    if (tier >= 2 && ngSys.day1MorningMonologues) {
      const mKey = tier >= 4 ? "tier4" : (tier === 3 ? "tier3" : "tier2");
      const mono = fmt(ngSys.day1MorningMonologues[mKey] || ngSys.day1MorningMonologues.tier2);
      const bodyText = morningPhotoHook
        ? `${mono}\n\n${morningPhotoHook.split("\n\n")[0]}`
        : mono;
      gameState.timelineLog.push({ id: "tl_ng_wake_" + tier, label: `Day 1 [Tier ${tier}]`, text: mono.replace(/\n/g, " ") });
      showSysModal({
        title: `Day 1 清晨・輪迴幻痛（Tier ${tier}）`,
        body: bodyText,
        buttons: [
          { label: "睜開眼睛" },
          { label: "打開『相簿』查證", onClick: () => openApp("gallery") }
        ]
      });
    } else if (morningPhotoHook) {
      gameState.timelineLog.push({ id: "tl_d1_photo_wake", label: "Day 1 清晨", text: "昨晚未拍過照片，相簿快取卻憑空殘留一張異常影像。" });
      showSysModal({
        title: t("modal.d1PhotoTitle"),
        body: morningPhotoHook,
        buttons: [
          { label: t("modal.d1PhotoHome") },
          { label: t("modal.d1PhotoOpen"), onClick: () => openApp("gallery") }
        ]
      });
    } else {
      showToast("早安", "天亮了，聯絡人們陸續傳來了日常訊息。", false);
    }
    saveGame();
  }

  function startDay2Daytime() {
    if (gameState.isOriginRoute) { startOriginDaytime(2); return; }
    gameState.day = 2;
    gameState.phase = "day";
    gameState.canAdvance = false;
    syncGameClock("09:00", { force: true });

    const tier = gameState.loopTier || getLoopTier(metaState);
    const ngSys = DATA.ngPlusSystem || {};
    const dt = DATA.days[2].daytime;
    gameState.objectiveText = dt.objective;
    flushPendingNextDayFallouts(2);

    // 預言核實（同步推進手機時鐘至實際查證時間，絕不出現未來時間戳）
    const identity = DATA.contactIdentities[gameState.truth.contactIdentity];
    const pred = DATA.predictions[gameState.truth.testPrediction];
    const outcome = identity.predictionAccurate ? pred.accurate : pred.deviated;
    gameState.flags.predictionVerified = true;
    gameState.flags.predictionDeviated = !identity.predictionAccurate;

    // 先發送早晨隨機日常訊息（09:12–09:18）
    const d2MorningTimes = {
      lin_zhixia: "09:08",
      sister_nian: "09:22",
      zhou_yuan: "09:38",
      xu_jiayan: "09:52",
      dr_gu: "10:08",
      reporter_song: "10:25"
    };
    // Day 2 漸進登場：Day 1 角色續聊，並引入第一位延後登場的 NPC（最後一位留到 Day 3 隨事件切入）
    const d1Npcs = (gameState.flags.day1ActiveNpcs && gameState.flags.day1ActiveNpcs.length) ? gameState.flags.day1ActiveNpcs : ["lin_zhixia", "sister_nian", "zhou_yuan", "xu_jiayan"];
    const deferredNpcs = ALL_NPC_IDS.filter((id) => !d1Npcs.includes(id));
    const day2ActiveNpcs = [...d1Npcs, ...(deferredNpcs.length ? [deferredNpcs[0]] : [])];
    const enableTier3Probes = Boolean(tier >= 3 && !gameState.flags.day2NgProbeUsed && ngSys.tier3Day2Probes);
    if (enableTier3Probes) {
      ["lin_zhixia", "sister_nian", "xu_jiayan"].forEach((pid) => {
        if (!day2ActiveNpcs.includes(pid)) day2ActiveNpcs.push(pid);
      });
    }
    gameState.flags.day2ActiveNpcs = day2ActiveNpcs;

    day2ActiveNpcs.forEach((npcId) => {
      const selIdx = gameState.truth.npcDailySelection[npcId].day2 || 0;
      const poolItem = DATA.npcDailyPools[npcId].day2[selIdx];
      const rawMsgs = (tier >= 4 && poolItem.messages.length > 1) ? poolItem.messages.slice(0, 1) : poolItem.messages;
      const opts = poolItem.replies.map((r) => ({
        id: r.id, label: r.text, playerText: r.text, npcReply: r.npcReply, effects: r.effects, kind: "npc_daily"
      }));
      if (enableTier3Probes && ngSys.tier3Day2Probes[npcId]) {
        const pr = ngSys.tier3Day2Probes[npcId];
        opts.unshift({
          id: pr.id,
          label: pr.label,
          playerText: pr.playerText,
          npcReply: pr.npcReply,
          rashomonCounter: pr.rashomonCounter || null,
          clueId: pr.clueId,
          clueTitle: pr.clueTitle,
          clueText: pr.clueText,
          effects: pr.effects,
          kind: "ng_day2_surprise_probe",
          ngPlusHighlight: true,
          ngBadge: "執棋試探"
        });
      }
      enqueueChatScene(npcId, {
        messages: rawMsgs.map((txt) => ({ sender: "incoming", text: fmt(txt), time: d2MorningTimes[npcId] })),
        options: opts,
        priority: "high"
      });
    });

    gameState.newsItems.unshift({
      id: "news_d2_pred",
      source: fmt("{{newsOutlet}}"),
      time: outcome.newsTime,
      headline: fmt(outcome.newsHeadline),
      summary: fmt(outcome.newsSummary)
    });
    gameState.unreadBadges.feed += 1;

    // 解析預言驗證時間並同步時鐘
    const timeMatch = (outcome.newsTime || "").match(/(\d{2}:\d{2})/);
    const verifyTime = timeMatch ? timeMatch[1] : "10:15";

    if (outcome.chatText) {
      const targetNpc = pred.verifyChannel === "chat_xu" ? "xu_jiayan" : "zhou_yuan";
      enqueueChatScene(targetNpc, {
        messages: [{ sender: "incoming", text: fmt(outcome.chatText), time: verifyTime }],
        options: [],
        priority: "normal"
      });
    } else if (outcome.npcComment) {
      enqueueChatScene("zhou_yuan", {
        messages: [{ sender: "incoming", text: fmt(outcome.npcComment), time: verifyTime }],
        options: [],
        priority: "normal"
      });
    }

    const logItem = gameState.predictionsLog.find((p) => p.id === pred.id);
    if (logItem) {
      logItem.status = outcome.noteStatus;
      logItem.detail = fmt(outcome.noteDetail);
    }
    if (outcome.clueId) {
      addClue(outcome.clueId, "Day 2 預言核實紀錄", outcome.noteDetail);
    }
    gameState.unreadBadges.notes += 1;
    gameState.socialPosts.unshift(...dt.socialPosts);

    triggerRedHerringIfDue();
    if (!gameState.flags.decoy1Triggered) {
      gameState.flags.decoy1Triggered = true;
      triggerDecoyHumanBlunder(0, "14:25");
    }
    const arcD2 = DATA.storyArcs[gameState.truth.storyArc] || DATA.storyArcs.arc_bistro;
    if (getArcBurstDay(arcD2.id) === 2 && !gameState.flags.arcCrisisTriggered) {
      triggerArcButterflyCrisis(arcD2, 2);
    }
    drawDynamicEventCard();
    recordFlowchartNode("d1");
    recordFlowchartNode("arc_" + gameState.truth.storyArc);
    recordFlowchartSnapshot("d2", "Day 2 白天預言查證");
    showScreen("screen-home");
    saveGame();
  }

  function startNight0300ForDay(dayNum) {
    if (gameState.isOriginRoute) { startOriginNight(dayNum); return; }
    gameState.day = dayNum;
    gameState.phase = "night";
    gameState.dailyQuestionLeft = 1;
    gameState.canAdvance = false;
    adjustAnomalyLevel(12);
    syncGameClock("03:00", { force: true });

    const dn = DATA.days[dayNum].night0300;
    const identityId = gameState.truth.contactIdentity;
    gameState.objectiveText = "凌晨 03:00 異常連線已啟動，打開『訊息』回應未知聯絡人。";

    const arc = DATA.storyArcs[gameState.truth.storyArc] || DATA.storyArcs.arc_bistro;
    const arcBranchKey = (typeof gameState.flags.arcObeyedDirective === "boolean")
      ? (gameState.flags.arcObeyedDirective ? "T1" : "T0")
      : (gameState.timeline === "T1" ? "T1" : "T0");

    if (dayNum === 2) {
      const msgs = dn.openingMessages.map((m) => ({ id: m.id, sender: "incoming", text: fmt(m.text), time: "03:00" }));
      if (gameState.flags.arcEarlyWarningSent && arc.day3NightOpening) {
        msgs.push({ id: "d2_arc_post", sender: "incoming", text: fmt(arc.day3NightOpening[arcBranchKey][identityId]), time: "03:00" });
      } else {
        msgs.push({ id: "d2_arc_warn", sender: "incoming", text: fmt(arc.day2NightWarning.warningMessage), time: "03:00" });
      }
      const arcQ1 = {
        id: "d2_arc_q1",
        label: arc.day2NightWarning.q1Label,
        answers: arc.day2NightWarning.q1Answers,
        effects: { trustContact: 5 },
        kind: "formal_question",
        isFormal: true
      };
      enqueueChatScene("unknown", {
        messages: msgs,
        options: [
          ...dn.normalReplies.map((r) => ({ id: r.id, label: r.playerText, playerText: r.playerText, contactReply: r.contactReply, effects: r.effects, kind: "day_normal_reply", isFormal: false })),
          arcQ1,
          ...dn.formalQuestions.map((q) => ({ id: q.id, label: q.label, answers: q.answers, effects: q.effects, requiresFlag: q.requiresFlag, clueText: q.clueText, kind: "formal_question", isFormal: true }))
        ],
        priority: "high"
      });
    } else if (dayNum === 4) {
      const msgs = dn.openingMessages.map((m) => ({ id: m.id, sender: "incoming", text: fmt(m.text), time: "03:00" }));
      if (getArcBurstDay(arc.id) === 4 && arc.day3NightOpening) {
        msgs.push({ sender: "incoming", text: fmt(arc.day3NightOpening[arcBranchKey][identityId]), time: "03:00" });
      }
      if (!gameState.flags.voiceDoorKnockSent) {
        const vKnock = buildVoiceMessage("unknown_knock", "03:01");
        if (vKnock) {
          gameState.flags.voiceDoorKnockSent = true;
          msgs.push(vKnock);
        }
      }
      enqueueChatScene("unknown", {
        messages: msgs,
        options: [
          ...dn.normalReplies.map((r) => ({ id: r.id, label: r.playerText, playerText: r.playerText, contactReply: r.contactReply, effects: r.effects, kind: "day_normal_reply", isFormal: false })),
          ...dn.formalQuestions.map((q) => ({ id: q.id, label: q.label, answers: q.answers, effects: q.effects, requiresFlag: q.requiresFlag, clueText: q.clueText, kind: "formal_question", isFormal: true }))
        ],
        priority: "high"
      });
      if (!gameState.flags.day4CallDone) {
        scheduleRunTimer(() => triggerDay4IncomingCall(), 2200);
      }
    } else if (dayNum === 3) {
      const idSlips = DATA.retractableSlips && DATA.retractableSlips.identities[identityId];
      if (gameState.truth.retractSlipDay === 3 && idSlips && idSlips.length) {
        queueRetractSlip("unknown", pickRandom(idSlips));
      }
      if (!gameState.flags.voiceNianSent) {
        const vNian = buildVoiceMessage("nian_night", "03:02");
        if (vNian) {
          gameState.flags.voiceNianSent = true;
          enqueueChatScene("sister_nian", {
            messages: [vNian],
            options: [],
            priority: "normal"
          });
        }
      }
      const burstDay = getArcBurstDay(arc.id);
      let opening = arc.day3NightOpening[arcBranchKey][identityId];
      if (burstDay === 4 && !gameState.flags.arcCrisisTriggered) {
        opening = "「匿名暗流正在社群邊緣集結，明天白天就會全面浮上檯面。記住我昨晚的話，明天切勿公開回應挑釁或反咬身邊人。」";
      } else if (burstDay === 2 && gameState.flags.arcEarlyWarningSent) {
        opening = "「那只包裹只是試探。今天起你身邊的記憶裂縫會變得更難分辨，留意誰在細節上說謊。」";
      }
      enqueueChatScene("unknown", {
        messages: [{ sender: "incoming", text: fmt(opening), time: "03:00" }],
        options: [
          ...dn.normalReplies.map((r) => ({ id: r.id, label: r.playerText, playerText: r.playerText, contactReply: r.contactReply, effects: r.effects, kind: "day_normal_reply", isFormal: false })),
          ...dn.formalQuestions.map((q) => ({ id: q.id, label: q.label, answers: q.answers, effects: q.effects, kind: "formal_question", isFormal: true }))
        ],
        priority: "high"
      });
    } else if (dayNum === 5) {
      const msgs = [];
      // 若先前安撫異常點觸發敵方裂縫竊聽，Day 5 凌晨由敵對聯絡人冷冷回放竊聽到的私密細節
      if (gameState.riftEavesdropped && DATA.riftEavesdropEchoes && DATA.riftEavesdropEchoes[identityId]) {
        msgs.push({ sender: "incoming", text: fmt(DATA.riftEavesdropEchoes[identityId]), time: "03:00" });
      }
      const directive = dn.directiveByIdentity[identityId];
      msgs.push({ sender: "incoming", text: fmt(directive), time: "03:00" });
      const arcMeta5 = getActiveArcMeta(gameState);
      if (arcMeta5 && arcMeta5.eventPhotoScene) {
        const expectedMeta = DATA.extraPhotos && DATA.extraPhotos[arcMeta5.eventPhotoScene];
        if (expectedMeta && !gameState.photos.some((p) => p.id === expectedMeta.id)) {
          const ph = unlockExtraPhoto(arcMeta5.eventPhotoScene);
          if (ph) msgs.push({ sender: "incoming", text: fmt(arcMeta5.eventPhotoCaption || expectedMeta.title), photoId: ph.id, time: "03:00" });
        }
      }
      const tx = dn.txHijack;
      msgs.push({ sender: "tx-hijack", text: `${tx.senderName}：${tx.garbledText}`, time: "03:01" });
      msgs.push({ sender: "system", text: tx.interceptedRemnant });
      msgs.push({ sender: "incoming", text: tx.contactCoverup, time: "03:01" });
      const d5RawPacketByIdentity = {
        future_self: "[DEEP] [LOG] 殘影訊號重複率 99.4% // 來源節點：LOCAL_ECHO",
        alt_lover: "[DEEP] [SIG] PHASE_DRIFT: -36M // FORK_2023",
        imposter: "[DEEP] [LOG] REQ: IDENTITY_WRITE // TARGET: LOCAL_AUTH_RING",
        desperate_shifter: "[DEEP] [LOG] REQ: CAUSAL_ANCHOR_SWAP // RELAY: ST_ANN_WARD_09",
        guilty_insider: "[DEEP] [LOG] REQ: LOG_MIRROR_OUT // TARGET: PRESS_DROP_1209"
      };
      gameState.terminalLogs.push(
        `[LOG] TX_HIJACK_INTERCEPT // PACKET_DROP`,
        d5RawPacketByIdentity[identityId] || "[DEEP] [LOG] 封包校驗碼異常 // UNKNOWN_NODE"
      );

      // 第三階段：跨時間線紅色故事鎖觸發（Lock A：吹哨線內部封存庫 / Lock B：聖安醫院、轉嫁者或大停電線 402 病歷）
      if (!metaState.unlockedStoryLocks) metaState.unlockedStoryLocks = { lockA: false, lockB: false };
      if (!gameState.storyLockTriggered) gameState.storyLockTriggered = {};
      if (identityId === "guilty_insider" && DATA.storyLocks && DATA.storyLocks.lockA) {
        if (!metaState.unlockedStoryLocks.lockA) {
          gameState.activeStoryLock = "lockA";
          gameState.storyLockTriggered.lockA = "locked";
          msgs.push({
            sender: "system",
            text: `[STORY LOCK A] ${DATA.storyLocks.lockA.title} — ${DATA.storyLocks.lockA.requirementText}（請前往『03:00』終端機輸入金鑰解鎖）`
          });
          gameState.terminalLogs.push("[LOCK_A] ENCRYPTED_ARCHIVE // AUTH_REQUIRED: 2_DIGIT_KEY");
        } else if (!gameState.storyLockTriggered.lockA) {
          gameState.storyLockTriggered.lockA = "unlocked";
          gameState.fieldEvidence = true;
          addClue("clue_storylock_lockA", DATA.storyLocks.lockA.unlockClueTitle, DATA.storyLocks.lockA.unlockClueText);
          msgs.push({
            sender: "system",
            text: `[STORY LOCK A 已於歷史輪迴破除 — 密令自動解封] ${DATA.storyLocks.lockA.unlockClueTitle}`
          });
          gameState.terminalLogs.push("[LOCK_A] ECHO_UNLOCKED // 1209 BOOT ORDER MOUNTED");
        }
      } else if ((identityId === "desperate_shifter" || arc.id === "arc_blackout_2h") && DATA.storyLocks && DATA.storyLocks.lockB) {
        if (!metaState.unlockedStoryLocks.lockB) {
          gameState.activeStoryLock = "lockB";
          gameState.storyLockTriggered.lockB = "locked";
          msgs.push({
            sender: "system",
            text: `[STORY LOCK B] ${DATA.storyLocks.lockB.title} — ${DATA.storyLocks.lockB.requirementText}（請前往『03:00』終端機輸入金鑰解鎖）`
          });
          gameState.terminalLogs.push("[LOCK_B] ST_ANN_402_ENCRYPTED // AUTH_REQUIRED: GATE+FILE");
        } else if (!gameState.storyLockTriggered.lockB) {
          gameState.storyLockTriggered.lockB = "unlocked";
          if (gameState.npcs && gameState.npcs.dr_gu) {
            gameState.npcs.dr_gu.trust = clamp(gameState.npcs.dr_gu.trust + 10, 0, 100);
          }
          addClue("clue_storylock_lockB", DATA.storyLocks.lockB.unlockClueTitle, DATA.storyLocks.lockB.unlockClueText);
          msgs.push({
            sender: "system",
            text: `[STORY LOCK B 已於歷史輪迴破除 — 病歷自動解封] ${DATA.storyLocks.lockB.unlockClueTitle}`
          });
          gameState.terminalLogs.push("[LOCK_B] ECHO_UNLOCKED // ST_ANN_402 RECORD MOUNTED");
        }
      }

      enqueueChatScene("unknown", {
        messages: msgs,
        options: [
          ...dn.normalReplies.map((r) => ({ id: r.id, label: r.playerText, playerText: r.playerText, contactReply: r.contactReply, effects: r.effects, kind: "day_normal_reply", isFormal: false })),
          ...dn.formalQuestions.map((q) => ({ id: q.id, label: q.label, answers: q.answers, effects: q.effects, kind: "formal_question", isFormal: true }))
        ],
        priority: "high"
      });
      recordFlowchartSnapshot("d5_night", "Day 5 深夜 03:00");
    } else if (dayNum === 6) {
      maybeSilentTamperNote();
      if (!metaState.day6FailedSeeds) metaState.day6FailedSeeds = {};
      if (!metaState.day6RetryMap) metaState.day6RetryMap = {};
      const prevFails = metaState.day6FailedSeeds[gameState.seedId] || 0;
      if (prevFails >= 1) {
        metaState.day6RetryMap[gameState.seedId] = (metaState.day6RetryMap[gameState.seedId] || 0) + 1;
        metaState.day6RetryCount = metaState.day6RetryMap[gameState.seedId];
        saveMeta(metaState);
      }
      const curRetries = metaState.day6RetryMap[gameState.seedId] || 0;
      const msgs = [];
      if ((prevFails >= 2 || curRetries >= 3) && !gameState.flags.slCaughtSent) {
        gameState.flags.slCaughtSent = true;
        msgs.push({
          id: "d6_sl_caught",
          sender: "incoming",
          text: "「別再一直倒回 02:59 重試了。你前兩次選錯答案時手指停頓的秒數，終端都還留著紀錄。」",
          time: "03:00"
        });
      }

      const conf = DATA.day6Confrontation;
      dn.openingMessages.forEach((m) => msgs.push({ id: m.id, sender: "incoming", text: fmt(m.text), time: "03:00" }));
      msgs.push({ sender: "system", text: conf.stage1Intro });
      if (gameState.flags.temporalFullCodeUsed) {
        msgs.push({ sender: "system", text: "[OVERRIDE 470918] 跨時間線全碼已壓制對方偽裝層——階段二將保留精準關鍵指認並大幅削減雜訊選項。" });
      } else if (gameState.flags.temporalCodeAdvantage) {
        msgs.push({ sender: "system", text: "[TEMPORAL_CODE_SYNC] 已透過未來驗證碼震懾對方——階段二將自動剔除部分誤導誘餌選項。" });
      }
      enqueueChatScene("unknown", {
        messages: msgs,
        options: conf.stage1Probes
          .filter((p) => !p.requiresFlag || Boolean(
            p.requiresFlag === "childhoodSecretUnlocked"
              ? (gameState.childhoodSecretUnlocked || (gameState.flags && gameState.flags.childhoodSecretUnlocked))
              : (gameState.flags && gameState.flags[p.requiresFlag])
          ))
          .map((p) => ({
            id: p.id,
            label: p.label,
            playerText: p.label,
            probe: p,
            kind: "day6_stage1_probe",
            requiresFlag: p.requiresFlag || null,
            isFormal: true
          })),
        priority: "high"
      });
      recordFlowchartSnapshot("d6_night", "Day 6 深夜雙軸對質");
    } else if (dayNum === 7) {
      gameState.phase = "0300";
      gameState.anomalyAppUnlocked = true;
      gameState.app0300Unlocked = true;
      const finalMsg = dn.finalMessages[identityId][gameState.truthSolved ? "solved" : "unsolved"];
      gameState.chats.unknown.pendingOptions = [];
      gameState.chats.unknown.sceneQueue = [];
      enqueueChatScene("unknown", {
        messages: [{ sender: "incoming", text: fmt(finalMsg), time: "03:00" }],
        options: [],
        priority: "high"
      });
      gameState.unreadBadges.anomaly = 1;
      gameState.objectiveText = "時間已凍結在 03:00。立即打開『03:00』終端機 App 做出最終決斷。";
    }

    saveGame();
    startLockScreenSequence(dn.lockNotifications, "home");
    if (dayNum === 6) {
      scheduleRunTimer(() => SoundEngine.playHeartbeat(0.72, true), 1800);
    } else if (dayNum === 7) {
      scheduleRunTimer(() => {
        triggerGlitchBurst(true);
        SoundEngine.playHeartbeat(0.92, true);
      }, 2100);
    } else if (dayNum === 5) {
      scheduleRunTimer(() => triggerGlitchBurst(true), 2300);
    }
  }

  function startDay3Daytime() {
    if (gameState.isOriginRoute) { startOriginDaytime(3); return; }
    gameState.day = 3;
    gameState.phase = "day";
    gameState.canAdvance = false;
    syncGameClock("08:45", { force: true });
    try { sessionStorage.removeItem(SS_ACTIVE_0300_KEY); } catch (_) {}

    // Day 3 引入最後一位延後登場的 NPC（如宋清霧或顧沉），讓六位角色分三天自然切入
    const d2Seen = (gameState.flags.day2ActiveNpcs && gameState.flags.day2ActiveNpcs.length) ? gameState.flags.day2ActiveNpcs : ALL_NPC_IDS;
    ALL_NPC_IDS.filter((id) => !d2Seen.includes(id)).forEach((npcId) => {
      const selIdx = gameState.truth.npcDailySelection[npcId].day2 || 0;
      const poolItem = DATA.npcDailyPools[npcId].day2[selIdx];
      enqueueChatScene(npcId, {
        messages: poolItem.messages.map((txt) => ({ sender: "incoming", text: fmt(txt), time: "09:40" })),
        options: poolItem.replies.map((r) => ({
          id: r.id, label: r.text, playerText: r.text, npcReply: r.npcReply, effects: r.effects, kind: "npc_daily"
        })),
        priority: "high"
      });
    });

    flushPendingNextDayFallouts(3);

    const arc = DATA.storyArcs[gameState.truth.storyArc] || DATA.storyArcs.arc_bistro;
    const burstDay = getArcBurstDay(arc.id);
    if (burstDay <= 3 && !gameState.flags.arcCrisisTriggered) {
      triggerArcButterflyCrisis(arc, 3);
    } else {
      if (!gameState.flags.day3AnchorTriggered) {
        triggerDay3AnchorEvent();
      }
      gameState.objectiveText = burstDay === 4
        ? "異常暗流正在各個聊天室與動態牆發酵，請先查證日常與真假記憶異常，重大風暴將在明日爆發。"
        : "昨晚的突發事件餘波未平，請先檢視各聯絡人反應與記憶異常，準備進入今晚行動。";
      gameState.canAdvance = true;
      gameState.advanceLabel = "今日線索已整理，可推進至 Day 3 深夜 02:59";
    }

    triggerRedHerringIfDue();
    maybeInjectDrGuCalmingOption(3);
    drawDynamicEventCard();
    recordFlowchartNode("tl_" + gameState.timeline);
    recordFlowchartSnapshot("d3_pre", "Day 3 主線抉擇前");
    showScreen("screen-home");
    saveGame();
  }

  /**
   * 觸發「9 選 2」細微異常池中的第 slotIndex（0 或 1）個異常（完全無開估提示）
   */
  function getArcBurstDay(arcId) {
    const m = DATA.arcDirectiveMatrix && DATA.arcDirectiveMatrix[arcId];
    if (m && typeof m.burstDay === "number") return m.burstDay;
    const arc = DATA.storyArcs && DATA.storyArcs[arcId];
    return (arc && typeof arc.burstDay === "number") ? arc.burstDay : 3;
  }

  function triggerArcButterflyCrisis(arc, dayNum) {
    if (!arc || !arc.day3Butterfly || gameState.flags.arcCrisisTriggered) return;
    gameState.flags.arcCrisisTriggered = true;
    recordFlowchartNode("arc_" + arc.id);
    const bf = arc.day3Butterfly;

    // 注入與本局指令性質一致的無劇透底層遙測紀錄，供跨 App 對照（不顯示分類標籤名稱）
    const matrixCfg = (DATA.arcDirectiveMatrix && DATA.arcDirectiveMatrix[arc.id]) || null;
    const dirNature = (matrixCfg && matrixCfg.natureByIdentity && matrixCfg.natureByIdentity[gameState.truth.contactIdentity]) || "truth_rescue";
    const busFlag = dirNature === "reverse_trap" ? "POLARITY_INV" : (dirNature === "active_bait" ? "HOOK_REDIRECT" : "SAFE_CORRIDOR");
    gameState.terminalLogs.push(`[SIG] ARC_BUS(${arc.id.slice(4).toUpperCase()}) :: ${busFlag}`);

    // 若劇本含跨 App 異常注入（如銀行 N-1209 $30,000 入帳與陌生酒店日曆），立刻注入對應 App
    if (arc.crossAppInjection) {
      if (arc.crossAppInjection.bankTx && gameState.bank && Array.isArray(gameState.bank.transactions)) {
        if (!gameState.bank.transactions.some((t) => t.id === arc.crossAppInjection.bankTx.id)) {
          const sym = (gameState.bank && gameState.bank.symbol) || "HK$";
          const txCopy = { ...arc.crossAppInjection.bankTx };
          if (typeof txCopy.amount === "string") {
            txCopy.amount = txCopy.amount.replace("HK$", sym);
          }
          gameState.bank.transactions.unshift(txCopy);
          gameState.unreadBadges.finance = (gameState.unreadBadges.finance || 0) + 1;
        }
      }
      if (arc.crossAppInjection.calendarEvent && Array.isArray(gameState.calendarEvents)) {
        gameState.calendarEvents.push({ ...arc.crossAppInjection.calendarEvent });
        gameState.unreadBadges.finance = (gameState.unreadBadges.finance || 0) + 1;
      }
    }

    if (arc.id === "arc_ferry") SoundEngine.setAmbient("rain");
    SoundEngine.playHeartbeat(0.48, true);
    gameState.objectiveText = bf.objective;
    const deferSocialArcs = ["arc_bistro", "arc_archive", "arc_ferry", "arc_party"];
    if (bf.socialPost && !deferSocialArcs.includes(arc.id)) {
      gameState.socialPosts.unshift({
        ...bf.socialPost,
        body: fmt(bf.socialPost.body)
      });
      gameState.unreadBadges.feed = (gameState.unreadBadges.feed || 0) + 1;
    }

    if (dayNum === 2 && arc.day2NightWarning && !gameState.flags.arcEarlyWarningSent) {
      gameState.flags.arcEarlyWarningSent = true;
      enqueueChatScene("unknown", {
        messages: [{ id: "d2_arc_warn", sender: "incoming", text: fmt(arc.day2NightWarning.warningMessage), time: "21:05" }],
        options: [],
        priority: "high"
      });
    }

    const tHost = dayNum === 2 ? "21:10" : (arc.id === "arc_ferry" ? "15:30" : "17:30");
    const tSec = addMinutes(tHost, 2);
    const tacCfg = (DATA.photoIntelSystem && DATA.photoIntelSystem.tacticalBreakthroughConfig) || {};
    const arcOpts = bf.options.map((o) => ({
      ...o,
      hostNpcId: bf.hostNpcId,
      secondaryNpcId: bf.secondaryNpcId,
      kind: "day3_butterfly"
    }));
    arcOpts.push({
      id: `arc_photo_breakthrough_${arc.id}`,
      label: tacCfg.arcLabel || "【物證破局】出示查獲的相片 EXIF 時間戳與異常紀錄，冷靜核實而不盲從或硬撞",
      playerText: tacCfg.arcPlayerText || "「等等，我剛對過異常相片的 EXIF 時間戳，先留在原處留存紀錄、從側線核實真偽！」",
      hostReply: tacCfg.arcHostReply || "「……你竟然連快取時間戳都對出來了？好吧，先各自保持距離留存紀錄。」",
      secondaryReply: tacCfg.arcSecReply || "「你這一步很穩，保留原檔比急著表態有用得多。」",
      timelineLog: tacCfg.arcRescueNote || `${arcObjTitle(arc)}：憑異常相片時間戳冷靜核實，成功化解陷阱風險。`,
      hostNpcId: bf.hostNpcId,
      secondaryNpcId: bf.secondaryNpcId,
      kind: "day3_butterfly",
      tacticalBreakthrough: true,
      requiresPhotoIntel: true,
      isTacticalBreakthrough: true,
      noHijack: true
    });
    function arcObjTitle(a) { return (a && a.title) || "突發危機"; }
    enqueueChatScene(bf.hostNpcId, {
      messages: [{ sender: "incoming", text: fmt(bf.hostMessage), time: tHost }],
      options: arcOpts,
      priority: "high"
    });
    enqueueChatScene(bf.secondaryNpcId, {
      messages: [{ sender: "incoming", text: fmt(bf.secondaryMessage), time: tSec }],
      options: [],
      priority: "high"
    });
  }

  function applyBlindDefiancePenalty(penaltyKey, relatedNpcId, arcTitle, nature) {
    const pool = DATA.blindDefiancePenalties || {};
    const pen = pool[penaltyKey] || pool.police_detained;
    if (!pen) return;

    const tlBefore = gameState.timeline;
    const penStabDelta = Math.min(typeof pen.stabilityDelta === "number" ? pen.stabilityDelta : -18, -18);
    gameState.skipNextNightAction = true;
    gameState.skipNightActionReason = pen.title;
    inApplyEffects = true;
    try {
      adjustAnomalyLevel(15);
      gameState.timelineStability = clamp(gameState.timelineStability + penStabDelta, 0, 100);
    } finally {
      inApplyEffects = false;
    }
    if (relatedNpcId && gameState.npcs[relatedNpcId]) {
      gameState.npcs[relatedNpcId].trust = clamp(gameState.npcs[relatedNpcId].trust - 12, 0, 100);
    }
    syncTimelineWithStability(`Day ${gameState.day} 盲目違抗／踩雷（${arcTitle}）：${pen.title}`);
    if (gameState.timeline === tlBefore) {
      advanceTimelineStage(`Day ${gameState.day} 盲目違抗／踩雷（${arcTitle}）：${pen.title}`);
    }
    addClue(`clue_penalty_${pen.id}_${gameState.day}`, pen.clueTitle, pen.clueText);
    gameState.causalFalloutLog.push(`Day ${gameState.day} 踩雷重罰：${pen.title}（沒收當晚自由行動配額，異常度 +15）。`);
    triggerGlitchBurst(true);

    scheduleRunTimer(() => {
      showSysModal({
        title: pen.title,
        body: fmt(pen.modalBody),
        danger: true,
        buttons: [{ label: "明白（繼續）" }]
      });
    }, 600);
  }

  function triggerDecoyHumanBlunder(slotIndex, timeStr) {
    if (!gameState || gameState.isOriginRoute) return;
    const decoys = gameState.truth && gameState.truth.decoyNPCs;
    const blunderIds = gameState.truth && gameState.truth.decoyBlunderIds;
    if (!Array.isArray(decoys) || !decoys[slotIndex]) return;
    const npcId = decoys[slotIndex];
    const pool = DATA.decoyBlunderPool || [];
    const bId = blunderIds && blunderIds[slotIndex];
    let blunder = pool.find((x) => x.id === bId) || null;
    if (!blunder || (Array.isArray(blunder.allowedNpcs) && !blunder.allowedNpcs.includes(npcId))) {
      const otherUsed = (blunderIds || []).filter((_, i) => i !== slotIndex);
      const safeId = pickBlunderIdForNpc(npcId, otherUsed);
      blunder = pool.find((x) => x.id === safeId) || pool[0];
      if (blunder && Array.isArray(blunderIds)) {
        blunderIds[slotIndex] = blunder.id;
      }
    }
    if (!blunder) return;

    // 低調注入現實解釋線索至其他 App（絕不標紅異常、絕不在對話中說破）
    if (blunder.crossAppClue) {
      const cc = blunder.crossAppClue;
      if (cc.type === "calendar" && cc.event && !gameState.calendarEvents.some((e) => e.id === cc.event.id)) {
        gameState.calendarEvents.push({ ...cc.event, anomaly: false });
      } else if (cc.type === "feed" && cc.post && !gameState.socialPosts.some((p) => p.id === cc.post.id)) {
        gameState.socialPosts.unshift({ ...cc.post, anomaly: false });
      } else if (cc.type === "news" && cc.item && !gameState.newsItems.some((n) => n.id === cc.item.id)) {
        gameState.newsItems.unshift({ ...cc.item, anomaly: false });
      } else if (cc.type === "bank" && cc.tx && !gameState.bank.transactions.some((t) => t.id === cc.tx.id)) {
        gameState.bank.transactions.unshift({ ...cc.tx, anomaly: false });
      }
    }

    enqueueChatScene(npcId, {
      messages: [{ sender: "incoming", text: fmt(blunder.blunderMsg), time: timeStr || gameState.currentTime }],
      options: [
        {
          id: `${blunder.id}_brush`,
          label: blunder.brushLabel,
          playerText: blunder.brushLabel,
          kind: "decoy_blunder_choice",
          mode: "brush",
          blunder
        },
        {
          id: `${blunder.id}_harsh`,
          label: blunder.harshProbeLabel || blunder.probeLabel,
          playerText: blunder.harshProbeLabel || blunder.probeLabel,
          kind: "decoy_blunder_choice",
          mode: "harsh_probe",
          blunder
        },
        {
          id: `${blunder.id}_probe`,
          label: blunder.probeLabel,
          playerText: blunder.probeLabel,
          kind: "decoy_blunder_choice",
          mode: "probe",
          blunder
        }
      ],
      priority: "normal"
    });
  }

  function triggerSubtleAnchorAnomaly(slotIndex, timeStr) {
    if (!gameState || gameState.anomalyStatus === "anchored") return;
    const aId = gameState.truth.anomalyNPC;
    const anomId = gameState.truth.anchorAnomalies && gameState.truth.anchorAnomalies[slotIndex];
    const anom = DATA.anchorAnomalyPool.find((a) => a.id === anomId) || DATA.anchorAnomalyPool[0];

    // 若含跨 App 抓漏線索，低調注入一般紀錄（不標紅異常、不彈提示）
    if (anom.crossApp) {
      if (anom.crossApp.type === "bank") {
        const sym = gameState.bank.symbol || "HK$";
        gameState.bank.transactions.unshift({
          ...anom.crossApp.tx,
          amount: `-${sym} 42`
        });
      } else if (anom.crossApp.type === "feed") {
        const npcMeta = DATA.npcs[aId];
        gameState.socialPosts.unshift({
          ...anom.crossApp.post,
          author: npcMeta.name,
          handle: `@${aId}`
        });
      } else if (anom.crossApp.type === "calendar") {
        gameState.calendarEvents.push({ ...anom.crossApp.event });
      }
    }

    enqueueChatScene(aId, {
      messages: [{ sender: "incoming", text: fmt(anom.message), time: timeStr || gameState.currentTime }],
      options: [
        {
          id: `${anom.id}_brush`,
          label: anom.brushLabel,
          playerText: anom.brushLabel,
          kind: "subtle_anchor_anomaly",
          mode: "ignored",
          slotIndex,
          anomaly: anom
        },
        {
          id: `${anom.id}_shatter`,
          label: anom.shatterLabel,
          playerText: anom.shatterLabel,
          kind: "subtle_anchor_anomaly",
          mode: "shattered",
          slotIndex,
          anomaly: anom
        },
        {
          id: `${anom.id}_probe`,
          label: "「等等……你確定這件事真的發生過？你能說清楚細節嗎？」",
          playerText: "「等等……你確定這件事真的發生過？你能說清楚細節嗎？」",
          kind: "subtle_anchor_anomaly",
          mode: "probe_detail",
          slotIndex,
          anomaly: anom
        }
      ],
      priority: "normal",
      tag: "subtle_anchor_anomaly",
      onEnterMeta: {
        clockTime: timeStr || null,
        toast: {
          title: "訊息",
          body: `${DATA.npcs[aId].name} 傳來一則新訊息`,
          anomaly: false
        }
      }
    });
  }

  /**
   * 正常 NPC 煙霧彈（於 Day 2 或 Day 3 隨機出現 1 次純屬人為烏龍，增加推理干擾）
   */
  function triggerRedHerringIfDue() {
    if (gameState.flags.redHerringTriggered || !gameState.truth.redHerring) return;
    if (gameState.day !== gameState.truth.redHerring.day) return;
    gameState.flags.redHerringTriggered = true;

    const { npcId, herringId } = gameState.truth.redHerring;
    const rh = DATA.redHerringPool.find((r) => r.id === herringId) || DATA.redHerringPool[0];
    const t1 = addMinutes(gameState.currentTime, 2);
    syncGameClock(t1);

    const rhMessages = [{ sender: "incoming", text: rh.firstMessage, time: t1 }];
    if (rh.recalledNotice) {
      rhMessages.push({ sender: "system", text: rh.recalledNotice, time: t1 });
    }
    rhMessages.push({ sender: "incoming", text: rh.apologyMessage, time: addMinutes(t1, 1) });

    enqueueChatScene(npcId, {
      messages: rhMessages,
      options: rh.replies.map((r, idx) => ({
        id: `${rh.id}_r${idx}`,
        label: r.label,
        playerText: r.label,
        npcReply: r.npcReply,
        trustDelta: r.trustDelta,
        kind: "red_herring_reply"
      })),
      priority: "normal"
    });
  }

  function triggerDay3AnchorEvent() {
    if (gameState.flags.day3AnchorTriggered) return;
    gameState.flags.day3AnchorTriggered = true;
    if (!gameState.flags.decoy2Triggered) {
      gameState.flags.decoy2Triggered = true;
      triggerDecoyHumanBlunder(1, "19:40");
    }
    triggerSubtleAnchorAnomaly(0, "21:15");
  }

  function maybeInjectDrGuCalmingOption(dayNum) {
    if (!gameState || gameState.isOriginRoute || gameState.phase !== "day") return;
    if (dayNum < 3 || dayNum > 5) return;
    if (!gameState.npcs || !gameState.npcs.dr_gu || gameState.npcs.dr_gu.trust < 45) return;
    const flagKey = `drGuCalmOfferedDay${dayNum}`;
    if (gameState.flags[flagKey]) return;
    const cfg = DATA.anomalyResonance && DATA.anomalyResonance.drGuCalmingByDay && DATA.anomalyResonance.drGuCalmingByDay[dayNum];
    if (!cfg) return;

    gameState.flags[flagKey] = true;
    const optId = `dr_gu_calm_d${dayNum}`;
    enqueueChatScene("dr_gu", {
      messages: [{ sender: "incoming", text: fmt(cfg.msg), time: dayNum === 3 ? "16:15" : (dayNum === 4 ? "13:10" : "13:20") }],
      options: [
        {
          id: optId,
          label: cfg.label,
          playerText: cfg.label,
          replyText: cfg.reply,
          kind: "dr_gu_grounding",
          noHijack: true
        },
        {
          id: `${optId}_decline`,
          label: "「謝謝顧醫生，我目前還撐得住，晚點需要再跟你說。」",
          playerText: "「謝謝顧醫生，我目前還撐得住，晚點需要再跟你說。」",
          replyText: "「好，我不勉強你。但別硬扛到判斷力失準，有需要隨時敲我。」",
          kind: "dr_gu_grounding_decline",
          noHijack: true
        }
      ],
      priority: "normal",
      tag: "dr_gu_grounding"
    });
  }

  function triggerProactiveTrustFeedback(dayNum) {
    if (!DATA.trustFeedbackSystem || !gameState) return;
    const threshold = Math.max(75, DATA.trustFeedbackSystem.highTrustThreshold || 75);
    const pool = DATA.trustFeedbackSystem.proactiveHighTrustMessages || {};
    let minuteOffset = 0;

    ALL_NPC_IDS.forEach((npcId) => {
      if (gameState.proactiveFeedbackSent[npcId]) return;
      const npcState = gameState.npcs[npcId];
      if (!npcState || npcState.trust < threshold) return;
      const eng = (gameState.npcEngagement && gameState.npcEngagement[npcId]) || { positiveReplies: 0, nightActions: 0, hangouts: 0 };
      if (eng.nightActions < 1 && eng.hangouts < 1 && eng.positiveReplies < 2) return;
      const cfg = pool[npcId];
      if (!cfg) return;
      // Day 4 觸發預設在 Day 4 的高信任對象；Day 5 補發預設在 Day 5 或 Day 4 後才剛達標的對象
      if (dayNum === 4 && cfg.triggerDay !== 4) return;

      gameState.proactiveFeedbackSent[npcId] = true;
      const msgTime = addMinutes(dayNum === 4 ? "12:15" : "11:20", minuteOffset);
      minuteOffset += 9;
      const msgs = [{ sender: "incoming", text: fmt(cfg.text), time: msgTime }];
      if (cfg.imageKey) {
        const photo = unlockExtraPhoto(cfg.imageKey);
        if (photo) {
          msgs.push({
            sender: "incoming",
            text: "對方私下傳來的關鍵內部留檔照。",
            photoId: photo.id,
            time: addMinutes(msgTime, 1)
          });
        }
      }
      enqueueChatScene(npcId, { messages: msgs, options: [], priority: "normal" });
      if (cfg.clueTitle && cfg.clueText) {
        addClue(`clue_proactive_${npcId}`, cfg.clueTitle, cfg.clueText);
      }
    });
  }

  function startDay4Daytime() {
    if (gameState.isOriginRoute) { startOriginDaytime(4); return; }
    gameState.day = 4;
    gameState.phase = "day";
    gameState.canAdvance = false;
    gameState.anomalyAppUnlocked = true;
    gameState.app0300Unlocked = true;
    syncGameClock("08:30", { force: true });
    try { sessionStorage.removeItem(SS_ACTIVE_0300_KEY); } catch (_) {}

    const dt = DATA.days[4].daytime;
    gameState.objectiveText = dt.objective;
    if (gameState.anomalyStatus === "ignored") {
      gameState.timelineStability = clamp(gameState.timelineStability - 8, 0, 100);
      syncTimelineWithStability("Day 4：長期未處置異常點，穩定度持續流失。");
    }
    flushPendingNextDayFallouts(4);
    const d4OffsetTag = {
      future_self: "SRC_OFFSET: +168H // SELF_SIGNATURE_MATCH",
      alt_lover: "SRC_OFFSET: -26280H // BRANCH_ARCHIVE_2023",
      imposter: "SRC_OFFSET: NULL_ROOT // EXTERNAL_WRITE_QUEUE",
      desperate_shifter: "SRC_OFFSET: WARD_402 // COORDINATE_SHIFT",
      guilty_insider: "SRC_OFFSET: PRESS_MIRROR // INTERNAL_AUDIT"
    }[gameState.truth.contactIdentity] || "SRC_OFFSET: UNVERIFIED";

    gameState.terminalLogs.push(
      "[LOG] 封包校驗碼異常 // DAY_01 HASH_DIFF",
      "[LOG] 載波頻率抖動 +0.42Hz // UNVERIFIED_NODE",
      `[DEEP] [LOG] ${d4OffsetTag}`
    );
    gameState.unreadBadges.anomaly = 1;

    executeSilentMutation();
    maybeSilentTamperNote();

    const inviteTimes = {
      lin_zhixia: "10:15",
      sister_nian: "10:30",
      zhou_yuan: "10:45",
      xu_jiayan: "11:00",
      dr_gu: "11:18",
      reporter_song: "11:35"
    };
    ALL_NPC_IDS.forEach((npcId) => {
      const selIdx = gameState.truth.npcDailySelection[npcId].day4 || 0;
      const h = DATA.npcDailyPools[npcId].day4[selIdx];
      const inv = (DATA.day4InvitesByNpc && DATA.day4InvitesByNpc[npcId]) || null;
      enqueueChatScene(npcId, {
        messages: [{ sender: "incoming", text: inv ? inv.invite : `「今天下午有空嗎？要不要出來見個面聊聊？」`, time: inviteTimes[npcId] }],
        options: [
          {
            id: h.id,
            label: h.label,
            playerText: `「好，我過去找你。」`,
            summary: h.summary,
            npcMessages: h.npcMessages,
            effects: h.effects,
            clueText: h.clueText,
            kind: "day4_hangout"
          },
          {
            id: `d4_checkin_${npcId}`,
            label: inv ? inv.checkinLabel : `「先跟 ${DATA.npcs[npcId].name} 平靜報個平安，下午再決定行程。」`,
            playerText: inv ? inv.checkinPlayer : `「我這邊暫時還好，先跟你報個平安，等等看下午怎麼排。」`,
            replyText: inv ? inv.checkinReply : `「嗯，聽到你聲音平穩我就安心一點了。確定時間再敲我。」`,
            kind: "npc_daytime_checkin"
          }
        ],
        priority: "high",
        tag: "day4_hangout"
      });
    });

    const arcD4 = DATA.storyArcs[gameState.truth.storyArc] || DATA.storyArcs.arc_bistro;
    if (getArcBurstDay(arcD4.id) === 4 && !gameState.flags.arcCrisisTriggered) {
      triggerArcButterflyCrisis(arcD4, 4);
    }
    triggerProactiveTrustFeedback(4);
    maybeInjectDrGuCalmingOption(4);
    if (gameState.truth.retractSlipDay === 4 && DATA.retractableSlips) {
      const pool4 = Math.random() < 0.5
        ? { cid: "unknown", list: DATA.retractableSlips.identities[gameState.truth.contactIdentity] }
        : { cid: gameState.truth.anomalyNPC, list: DATA.retractableSlips.anomalyNpc };
      if (pool4.list && pool4.list.length) queueRetractSlip(pool4.cid, pickRandom(pool4.list));
    }
    drawDynamicEventCard();
    recordFlowchartSnapshot("d4", "Day 4 白天");
    showScreen("screen-home");
    showToast("系統異常", "桌面出現了未知應用程式『03:00』", true);
    saveGame();
  }

  function startDay5Daytime() {
    if (gameState.isOriginRoute) { startOriginDaytime(5); return; }
    gameState.day = 5;
    gameState.phase = "day";
    gameState.canAdvance = false;
    syncGameClock("09:00", { force: true });
    try { sessionStorage.removeItem(SS_ACTIVE_0300_KEY); } catch (_) {}

    const dt = DATA.days[5].daytime;
    const arcMeta = getActiveArcMeta(gameState);
    if (gameState.anomalyStatus === "ignored") {
      gameState.timelineStability = clamp(gameState.timelineStability - 8, 0, 100);
      syncTimelineWithStability("Day 5：長期未處置異常點，穩定度持續流失。");
    }
    gameState.objectiveText = fmt(dt.objective);

    const storm = DATA.day5SocialStormPool.find((s) => s.id === gameState.truth.day5StormId) || DATA.day5SocialStormPool[0];
    if (storm.type === "news") {
      gameState.newsItems.unshift({
        id: "news_d5_storm",
        source: fmt(storm.source),
        time: storm.time,
        headline: fmt(storm.headline),
        summary: fmt(storm.summary),
        anomaly: true
      });
      gameState.socialPosts.unshift({
        id: "post_d5_storm_buzz",
        author: "本地熱搜轉發",
        handle: "@city_trend_watch",
        time: "10 分鐘前",
        body: fmt(storm.headline),
        likes: 318,
        comments: storm.comments,
        anomaly: true
      });
    } else {
      let stormPhotoId = null;
      if (storm.id === "storm_fake_account") {
        const sp = unlockExtraPhoto(arcMeta.eventPhotoScene || "stalker_street");
        if (sp) stormPhotoId = sp.id;
      }
      gameState.socialPosts.unshift({
        id: "post_d5_storm",
        author: fmt(storm.author),
        handle: storm.handle,
        time: storm.time,
        body: storm.useCrisisPost ? fmt(arcMeta.day5AnonPost) : fmt(storm.body),
        photoId: stormPhotoId,
        likes: storm.likes || 200,
        comments: storm.comments,
        anomaly: true
      });
    }
    addClue(`clue_${storm.id}`, storm.clueTitle, storm.clueText);
    gameState.unreadBadges.feed += 1;

    const aId = gameState.truth.anomalyNPC;
    const ov5 = DATA.npcs[aId].anchorOverrides.day5;
    enqueueChatScene(aId, {
      messages: ov5.messages.map((m) => ({ sender: "incoming", text: fmt(m), time: "14:05" })),
      options: dt.anchorConfrontationReplies.map((r) => ({
        id: r.id, label: r.text, playerText: r.text, npcReply: r.npcReply, effects: r.effects, kind: "day5_anchor_confront"
      })),
      priority: "high"
    });

    // 為非異常點夥伴注入 Day 5 白天簡短安定問候（提供 -5 降溫，並在 >=75 時作為認知污染選項騎劫目標）
    if (DATA.anomalyResonance && DATA.anomalyResonance.day5CheckinByNpc) {
      let d5Offset = 0;
      ALL_NPC_IDS.filter((id) => id !== aId).forEach((npcId) => {
        const ck = DATA.anomalyResonance.day5CheckinByNpc[npcId];
        if (!ck) return;
        const msgTime = addMinutes("11:10", d5Offset);
        d5Offset += 8;
        const d5Msgs = [{ sender: "incoming", text: fmt(ck.msg), time: msgTime }];
        if (npcId === "dr_gu" && !gameState.flags.voiceGuHospitalSent) {
          const vGu = buildVoiceMessage("gu_hospital", addMinutes(msgTime, 1));
          if (vGu) {
            gameState.flags.voiceGuHospitalSent = true;
            d5Msgs.push(vGu);
          }
        }
        enqueueChatScene(npcId, {
          messages: d5Msgs,
          options: [{
            id: `d5_checkin_${npcId}`,
            label: ck.label,
            playerText: ck.label,
            replyText: ck.reply,
            kind: "npc_daytime_checkin"
          }],
          priority: "high"
        });
      });
    }
    if (!gameState.flags.voiceGuHospitalSent) {
      const vGu = buildVoiceMessage("gu_hospital", "14:12");
      if (vGu) {
        gameState.flags.voiceGuHospitalSent = true;
        enqueueChatScene("dr_gu", {
          messages: [vGu],
          options: [],
          priority: "normal"
        });
      }
    }

    triggerProactiveTrustFeedback(5);
    maybeInjectDrGuCalmingOption(5);
    flushPendingNextDayFallouts(5);
    drawDynamicEventCard();
    showScreen("screen-home");
    maybeTriggerDeathCertPathA();
    saveGame();
  }

  function startDay6Daytime() {
    if (gameState.isOriginRoute) { startOriginDaytime(6); return; }
    gameState.day = 6;
    gameState.phase = "day";
    gameState.canAdvance = false;
    adjustAnomalyLevel(18);
    syncGameClock("08:30", { force: true });
    try { sessionStorage.removeItem(SS_ACTIVE_0300_KEY); } catch (_) {}

    const dt = DATA.days[6].daytime;
    gameState.objectiveText = dt.objective;
    if (gameState.anomalyStatus === "ignored") {
      gameState.timelineStability = clamp(gameState.timelineStability - 8, 0, 100);
      syncTimelineWithStability("Day 6：長期未處置異常點，穩定度持續流失。");
    }
    flushPendingNextDayFallouts(6);
    const rawSigByIdentity = {
      future_self: "[DEEP] [LOG] ECHO_LOOP_COUNT: " + metaState.attemptCount + " // ORIGIN: SELF_RING",
      alt_lover: "[DEEP] [SIG] PHASE_DRIFT: -36M // FORK_2023 [BLIND_ZONE_READY]",
      imposter: "[DEEP] [LOG] PENDING_EXEC: REQ: IDENTITY_WRITE [AWAITING_CODE]",
      desperate_shifter: "[DEEP] [LOG] PENDING_EXEC: REQ: CAUSAL_ANCHOR_SWAP [NORTH_BREAKWATER]",
      guilty_insider: "[DEEP] [LOG] PENDING_EXEC: REQ: LOG_MIRROR_OUT [PRESS_CHANNEL_1209]"
    };
    gameState.terminalLogs.push(
      "[LOG] 訊號不穩定度上升 // 封包碎片化",
      rawSigByIdentity[gameState.truth.contactIdentity] || "[DEEP] [LOG] 封包校驗碼異常 // 來源未知"
    );
    gameState.unreadBadges.anomaly = 1;

    ALL_NPC_IDS.forEach((id) => {
      enqueueChatScene(id, {
        messages: [],
        options: [
          {
            id: `d6_confess_${id}`,
            label: `【向 ${DATA.npcs[id].name} 攤牌全部真相並尋求協助】`,
            playerText: `「${DATA.npcs[id].name}，有件事我必須告訴你——關於這六天凌晨三點的一切……」`,
            kind: "day6_confess"
          },
          {
            id: `d6_checkin_${id}`,
            label: `「先不談那些，只問 ${DATA.npcs[id].name} 今天一切還平安嗎。」`,
            playerText: `「${DATA.npcs[id].name}，今天一切還順利嗎？我想先確定你沒事。」`,
            replyText: `「我這邊暫時沒事，倒是你聽起來很緊繃，記得先喝口水穩住自己。」`,
            kind: "npc_daytime_checkin"
          }
        ],
        priority: "high",
        tag: "day6_confess"
      });
    });

    drawDynamicEventCard();
    showScreen("screen-home");
    triggerGlitchBurst(false);
    saveGame();
  }

  function advanceToNextStage() {
    if (!gameState) return;
    if (gameState.pendingQuotaAction) {
      SoundEngine.playTypingTick();
      reopenPendingQuotaModal();
      return;
    }
    if (!gameState.canAdvance) return;
    SoundEngine.playTypingTick();

    const d = gameState.day;
    const p = gameState.phase;

    if (d === 1 && p === "night") {
      startDay1Daytime();
    } else if (d === 1 && p === "day") {
      playCinemaScene(pickDynamicCinemaScene(1), () => startDay2Daytime());
    } else if (d === 2 && p === "day") {
      startNight0300ForDay(2);
    } else if (d === 2 && p === "night") {
      if (DEMO_MODE && !gameState.isOriginRoute) {
        openDemoEndOverlay();
        return;
      }
      playCinemaScene(pickDynamicCinemaScene(2), () => startDay3Daytime());
    } else if (d === 3 && p === "day") {
      if (!gameState.isOriginRoute && !gameState.flags.day3NightActionDone) {
        if (gameState.skipNextNightAction) {
          const reason = gameState.skipNightActionReason || "突發扣查／急症處理／混亂收場";
          gameState.skipNextNightAction = false;
          gameState.skipNightActionReason = "";
          gameState.flags.day3NightActionDone = true;
          saveGame();
          showSysModal({
            title: "夜間行動配額已錯失",
            body: `因「${reason}」，今晚已耗盡全部時間與精力，無暇再約見任何盟友或深入查案。`,
            danger: true,
            buttons: [{ label: "直接進入深夜 02:59", onClick: () => startNight0300ForDay(3) }]
          });
        } else {
          openNightActionQuota(3, () => startNight0300ForDay(3));
        }
      } else {
        startNight0300ForDay(3);
      }
    } else if (d === 3 && p === "night") {
      playCinemaScene(pickDynamicCinemaScene(3), () => startDay4Daytime());
    } else if (d === 4 && p === "day") {
      if (!gameState.isOriginRoute && !gameState.flags.day4NightActionDone) {
        if (gameState.skipNextNightAction) {
          const reason = gameState.skipNightActionReason || "突發扣查／急症處理／混亂收場";
          gameState.skipNextNightAction = false;
          gameState.skipNightActionReason = "";
          gameState.flags.day4NightActionDone = true;
          saveGame();
          showSysModal({
            title: "夜間行動配額已錯失",
            body: `因「${reason}」，今晚已耗盡全部時間與精力，無暇再約見任何盟友或深入查案。`,
            danger: true,
            buttons: [{ label: "直接進入深夜 02:59", onClick: () => startNight0300ForDay(4) }]
          });
        } else {
          openNightActionQuota(4, () => startNight0300ForDay(4));
        }
      } else {
        startNight0300ForDay(4);
      }
    } else if (d === 4 && p === "night") {
      playCinemaScene(pickDynamicCinemaScene(4), () => startDay5Daytime());
    } else if (d === 5 && p === "day") {
      if (!gameState.isOriginRoute && !gameState.flags.day5NightActionDone) {
        if (gameState.skipNextNightAction) {
          const reason = gameState.skipNightActionReason || "突發扣查／急症處理／混亂收場";
          gameState.skipNextNightAction = false;
          gameState.skipNightActionReason = "";
          gameState.flags.day5NightActionDone = true;
          saveGame();
          showSysModal({
            title: "黃昏衝刺配額已錯失",
            body: `因「${reason}」，今日黃昏已無暇再私下約見任何關鍵夥伴。`,
            danger: true,
            buttons: [{ label: "直接進入深夜 02:59", onClick: () => startNight0300ForDay(5) }]
          });
        } else {
          openDay5DuskSprintQuota(() => startNight0300ForDay(5));
        }
      } else {
        startNight0300ForDay(5);
      }
    } else if (d === 5 && p === "night") {
      playCinemaScene(pickDynamicCinemaScene(5), () => startDay6Daytime());
    } else if (d === 6 && p === "day") {
      startNight0300ForDay(6);
    } else if (d === 6 && p === "night") {
      startNight0300ForDay(7);
    }
  }

  /* ========================================================================
     19. Day 7 終局危機演出、8 結局優先順序判定與解密報告
     ======================================================================== */
  function executeDay7Decision(decisionId) {
    SoundEngine.playHeartbeat();
    triggerGlitchBurst(true);

    const arcMeta = getActiveArcMeta(gameState);
    const climaxScene = gameState.isOriginRoute ? {
      meta: "DAY 7 ・ 第 0 次連線 ・ 1209 零點收束",
      character: gameState.player.name,
      text: fmt(DATA.originRoute.day7ClimaxText)
    } : {
      meta: `DAY 7 ・ 終局收束 ・ ${arcMeta.displayTitle}`,
      character: gameState.player.name,
      text: fmt(arcMeta.day7ClimaxText)
    };

    const prevMode = gameState.viewMode;
    gameState.viewMode = "cinema";
    playCinemaScene(climaxScene, () => {
      gameState.viewMode = prevMode;
      const ending = evaluateEnding(decisionId);
      if (gameState.isOriginRoute && decisionId === "origin_sync_dismantle" && ending && ending.id === "ending_dawn_0301") {
        playDawn0301Sequence(ending, decisionId);
      } else {
        presentEnding(ending, decisionId);
      }
    });
  }

  /* ========================================================================
     18之二、Day 4 凌晨 03:00 強制來電介面 & 1209 跨周目檔案庫圖鑑
     ======================================================================== */
  function triggerDay4IncomingCall() {
    if (!gameState || gameState.flags.day4CallDone) return;
    const overlay = $("incoming-call-overlay");
    if (!overlay) return;

    clearAllCallTimers();
    isIncomingCallActive = true;
    document.body.classList.add("incoming-call-active");
    syncFourthWallTitle();

    const realId = gameState.truth.contactIdentity;
    const callCfg = (DATA.day4ForcedCall && DATA.day4ForcedCall[realId]) || DATA.day4ForcedCall.future_self;
    $("call-caller-label").textContent = callCfg.callerLabel || "未知號碼";
    $("call-status-text").textContent = "03:00 強制來電中…";
    $("call-subtitles").innerHTML = "";
    $("call-subtitles").classList.add("hidden");
    $("call-actions-ringing").classList.remove("hidden");
    $("call-actions-active").classList.add("hidden");

    overlay.classList.remove("hidden");
    SoundEngine.playRingtone();

    const finishCallOverlay = () => {
      clearAllCallTimers();
      SoundEngine.stopRingtone();
      SoundEngine.stopCallStatic();
      SoundEngine.stopHeartbeat();
      isIncomingCallActive = false;
      SoundEngine.stopVoicePlayback();
      document.body.classList.remove("incoming-call-active");
      overlay.classList.add("hidden");
      if (gameState) {
        gameState.flags.day4CallDone = true;
        syncFourthWallTitle();
        saveGame();
        maybeTriggerDeathCertPathA();
      }
    };

    const btnAccept = $("btn-call-accept");
    const btnDecline = $("btn-call-decline");

    btnAccept.onclick = () => {
      SoundEngine.stopRingtone();
      SoundEngine.playHeartbeat(0.45, true);
      SoundEngine.playVoiceAsset({
        id: "call_0300",
        src: "audio/voice_call_0300.mp3",
        fallbackProfile: "call_0300",
        durationSec: 6,
        onMode: (mode) => {
          if (mode !== "mp3" && isIncomingCallActive) {
            SoundEngine.playCallStatic();
          }
        }
      });
      $("call-actions-ringing").classList.add("hidden");
      $("call-actions-active").classList.remove("hidden");
      $("call-subtitles").classList.remove("hidden");

      let sec = 0;
      $("call-status-text").textContent = "00:00";
      const secTimer = scheduleRunInterval(() => {
        sec += 1;
        $("call-status-text").textContent = `00:${String(sec).padStart(2, "0")}`;
      }, 1000);
      activeCallTimers.push(secTimer);

      const hasCallClairvoyance = Boolean(gameState && (gameState.isOriginRoute || gameState.anomalyLevel >= 45));
      const whisperRaw = hasCallClairvoyance && DATA.anomalyResonance && DATA.anomalyResonance.day4CallWhisper
        ? DATA.anomalyResonance.day4CallWhisper[realId]
        : null;

      const delays = [1200, 4200, 6800];
      (callCfg.subtitles || []).slice(0, 3).forEach((line, idx) => {
        const st = scheduleRunTimer(() => {
          const p = document.createElement("div");
          p.className = "call-sub-line";
          p.textContent = fmt(line);
          $("call-subtitles").appendChild(p);
        }, delays[idx] || (idx + 1) * 2400);
        activeCallTimers.push(st);
      });

      if (whisperRaw) {
        if (gameState.resonanceStats) gameState.resonanceStats.triggeredClairvoyance = true;
        const wt = scheduleRunTimer(() => {
          const wp = document.createElement("div");
          wp.className = "call-sub-line call-clairvoyance";
          wp.textContent = fmt(whisperRaw);
          $("call-subtitles").appendChild(wp);
        }, 7800);
        activeCallTimers.push(wt);
      }

      const endTimer = scheduleRunTimer(() => {
        finishCallOverlay();
        const clueText = whisperRaw
          ? `你在 03:00 接起了強制來電，雜訊底層竟清晰浮現一句細節斷片：${fmt(whisperRaw)}`
          : "你在 03:00 接起了強制來電，聽筒中傳來斷續而令人不安的九秒語音後自動斷線。";
        addClue("clue_day4_call", "Day 4 凌晨三點九秒通話", clueText);
        showToast("通話已中斷", "對方在 00:09 主動切斷了連線", true);
        renderHome();
      }, whisperRaw ? 10800 : 9200);
      activeCallTimers.push(endTimer);
    };

    btnDecline.onclick = () => {
      finishCallOverlay();
      const qTimer = scheduleRunTimer(() => {
        if (!gameState) return;
        pushMessage("unknown", { sender: "incoming", text: fmt(callCfg.hangupQuestion || "「為什麼掛我電話？」"), time: "03:00" });
        SoundEngine.playMsgUnknown();
        if (currentChatId === "unknown") renderChatMessages("unknown");
        renderHome();
        saveGame();
      }, 1500);
      activeCallTimers.push(qTimer);
    };
  }

  function openArchiveModal(tabOverride = null) {
    const overlay = $("archive-modal-overlay");
    const body = $("archive-modal-body");
    if (!overlay || !body) return;
    document.body.classList.add("archive-modal-active");
    if (tabOverride) activeArchiveTab = tabOverride;

    const tabCodex = $("archive-tab-codex");
    const tabFlow = $("archive-tab-flowchart");
    if (tabCodex) tabCodex.classList.toggle("active", activeArchiveTab === "codex");
    if (tabFlow) tabFlow.classList.toggle("active", activeArchiveTab === "flowchart");
    const statsBar = document.querySelector(".archive-stats-bar");
    if (statsBar) statsBar.classList.toggle("hidden", activeArchiveTab === "flowchart");

    const codexCfg = DATA.archiveCodex || {};
    const totalTarget = codexCfg.totalEndingsTarget || 14;
    const officialUnlocked = (Array.isArray(metaState.completedEndings) ? metaState.completedEndings : []).filter(isOfficialEndingId);
    const unlockedCount = Math.min(totalTarget, officialUnlocked.length);
    const allSeen = Array.isArray(metaState.unlockedEndings) ? metaState.unlockedEndings : officialUnlocked;
    const isolatedFailures = allSeen.filter((eid) => !isOfficialEndingId(eid));
    const puzzles = codexCfg.corePuzzles || [];
    const unlockedPuzzles = puzzles.filter((p) => unlockedCount >= p.unlockAtEndings);

    $("archive-endings-progress").textContent = `${unlockedCount} / ${totalTarget}`;
    $("archive-fragments-progress").textContent = `${unlockedPuzzles.length} / ${puzzles.length || 3}`;
    $("archive-attempt-count").textContent = `#${metaState.attemptCount}`;

    const puzzleHtml = puzzles.map((p) => {
      const ok = unlockedCount >= p.unlockAtEndings;
      if (!ok) {
        return `<div class="puzzle-frag-item locked">🔒 ${p.title}<br>████ [檔案加密中・達成 ${p.unlockAtEndings} 個結局後解鎖]</div>`;
      }
      return `<div class="puzzle-frag-item"><strong>${p.title}</strong><br>${p.text}</div>`;
    }).join("");

    const contactCodexState = metaState.contactCodex || createDefaultCodex();
    const contactsHtml = ALL_IDENTITY_IDS.map((id) => {
      const c = codexCfg.contacts && codexCfg.contacts[id];
      if (!c) return "";
      const st = contactCodexState[id] || "locked";
      if (st === "locked") {
        return `<div class="codex-card codex-locked">
          <div class="codex-card-head"><span class="codex-code">${c.codename}</span><span class="codex-badge b-locked">未接觸</span></div>
          <div class="redacted-block">████████████████ [尚未建立 03:00 通訊紀錄]</div>
        </div>`;
      }
      if (st === "partial") {
        return `<div class="codex-card codex-partial">
          <div class="codex-card-head"><span class="codex-code">${c.codename}</span><span class="codex-badge b-partial">殘缺檔案</span></div>
          <div class="redacted-block">████ [未完整識破，檔案損毀] ████████<br>僅留存部分訊號指紋，尚未在 Day 6 識破並存活以還原其完整背景。</div>
        </div>`;
      }
      return `<div class="codex-card codex-full">
        <div class="codex-card-head"><span class="codex-code">${c.codename}・${c.fullTitle}</span><span class="codex-badge b-full">完整解密</span></div>
        <p style="margin:0 0 6px;"><strong>背景：</strong>${c.background}</p>
        <p style="margin:0 0 6px;"><strong>心理動機：</strong>${c.motivation}</p>
        <p style="margin:0;"><strong>1209 淵源：</strong>${c.incident1209Link}</p>
      </div>`;
    }).join("");

    const endingsHtml = officialUnlocked.length
      ? officialUnlocked.map((eid) => {
          const eObj = DATA.endings.find((e) => e.id === eid);
          if (eObj) return `<div class="puzzle-frag-item">✔ ${eObj.code} — ${eObj.title}</div>`;
          return `<div class="puzzle-frag-item">• ${eid}</div>`;
        }).join("")
      : `<div class="puzzle-frag-item locked">尚未解鎖任何正式結局紀錄。</div>`;

    const isolatedHtml = isolatedFailures.length
      ? `<div style="margin-top:10px;">
          <h4 class="archive-section-title">功虧一簣敗北紀錄（不計入 14 主結局）</h4>
          ${isolatedFailures.map((fid) => {
            const fObj = DATA.day7IsolatedFailures && Object.values(DATA.day7IsolatedFailures).find((f) => f.id === fid);
            return fObj
              ? `<div class="puzzle-frag-item">⚠ ${fObj.code} — ${fObj.title}</div>`
              : `<div class="puzzle-frag-item">⚠ ${fid}</div>`;
          }).join("")}
        </div>`
      : "";

    refreshOriginUnlockFlag(metaState);
    const originMeta = codexCfg.contacts && codexCfg.contacts.origin_00;
    const originSt = contactCodexState.origin_00 || "locked";
    let originSlotHtml = "";
    if (originMeta) {
      if (originSt === "full" || metaState.originRouteCompleted) {
        originSlotHtml = `<div class="codex-card codex-full">
          <div class="codex-card-head"><span class="codex-code">${originMeta.codename}・${originMeta.fullTitle}</span><span class="codex-badge b-full">終極解密</span></div>
          <p style="margin:0 0 6px;"><strong>背景：</strong>${originMeta.background}</p>
          <p style="margin:0 0 6px;"><strong>心理動機：</strong>${originMeta.motivation}</p>
          <p style="margin:0;"><strong>1209 淵源：</strong>${originMeta.incident1209Link}</p>
        </div>`;
      } else if (metaState.originRouteReady) {
        originSlotHtml = `<div class="codex-card codex-partial">
          <div class="codex-card-head"><span class="codex-code">ORIGIN_00 // 零點訊號已就緒</span><span class="codex-badge b-partial">已解鎖路線</span></div>
          <div class="redacted-block">下一次重啟輪迴將自動覆寫為 ATTEMPT #00 // OVERRIDE，進入《第 0 次連線：1209 零點》。</div>
        </div>`;
      } else {
        originSlotHtml = `<div class="codex-card codex-locked">
          <div class="codex-card-head"><span class="codex-code">??? // 隱藏檔案槽位</span><span class="codex-badge b-locked">加密鎖定</span></div>
          <div class="redacted-block">??? // 需要 3 份完整聯絡人檔案（或解鎖 4 個不同結局）</div>
        </div>`;
      }
    }

    const replayControlsHtml = (metaState.originRouteCompleted || metaState.originRouteReady) ? `
      <div style="display:flex; gap:8px; flex-wrap:wrap; margin-top:4px;">
        <button type="button" id="btn-replay-origin" class="btn btn-primary" style="flex:1; min-width:140px; height:auto; padding:9px 10px; font-size:12px;">重溫《第 0 次連線：1209 零點》</button>
        <button type="button" id="btn-replay-normal" class="btn btn-secondary" style="flex:1; min-width:120px; height:auto; padding:9px 10px; font-size:12px;">回歸常規隨機周目</button>
      </div>
    ` : "";

    if (activeArchiveTab === "flowchart") {
      body.innerHTML = renderFlowchartTab();
      body.querySelectorAll("[data-jump-snap]").forEach((btn) => {
        btn.addEventListener("click", () => {
          SoundEngine.playTypingTick();
          activeArchiveTab = "codex";
          jumpToFlowchartSnapshot(btn.dataset.jumpSnap);
        });
      });
      overlay.classList.remove("hidden");
      return;
    }

    body.innerHTML = `
      <div>
        <h4 class="archive-section-title">1209 核心拼圖（${unlockedPuzzles.length} / ${puzzles.length || 3}）</h4>
        ${puzzleHtml}
      </div>
      <div>
        <h4 class="archive-section-title">神秘聯絡人圖鑑（兩級解密 ＋ 隱藏零號槽位）</h4>
        ${contactsHtml}
        ${originSlotHtml}
        ${replayControlsHtml}
      </div>
      <div>
        <h4 class="archive-section-title">已收錄結局紀錄（${unlockedCount} / ${totalTarget}）</h4>
        ${endingsHtml}
        ${isolatedHtml}
      </div>
    `;

    const btnRepOrig = document.getElementById("btn-replay-origin");
    if (btnRepOrig) {
      btnRepOrig.onclick = () => {
        metaState.forceOriginNextRun = true;
        saveMeta(metaState);
        localStorage.removeItem(LS_SAVE_KEY);
        localStorage.removeItem(LEGACY_SAVE_KEY);
        document.body.classList.remove("archive-modal-active");
        overlay.classList.add("hidden");
        resetToInitScreen();
        $("init-attempt-badge").textContent = "ATTEMPT #00 // OVERRIDE";
        $("console-attempt-text").textContent = "ATTEMPT #00 // OVERRIDE";
        showToast("零點覆寫已就緒", "點擊「開始連線」即可重溫《第 0 次連線：1209 零點》", true);
      };
    }
    const btnRepNorm = document.getElementById("btn-replay-normal");
    if (btnRepNorm) {
      btnRepNorm.onclick = () => {
        metaState.forceOriginNextRun = false;
        saveMeta(metaState);
        document.body.classList.remove("archive-modal-active");
        overlay.classList.add("hidden");
        showToast("已切換模式", "下一次新開局將回歸 5 位聯絡人常規隨機周目", false);
      };
    }

    overlay.classList.remove("hidden");
  }

  function buildIsolatedFailureEnding(failKey) {
    const pool = DATA.day7IsolatedFailures || {};
    const f = pool[failKey] || pool.generic_isolated_failure;
    gameState.isolatedFailureInfo = {
      id: f.id,
      title: f.title,
      missingHint: f.missingHint
    };
    return {
      id: f.id,
      code: f.code,
      title: f.title,
      epilogue: `${f.story}\n\n—— ${f.epilogueTag}`,
      finalPhoneState: {
        theme: "theme-corrupted",
        statusTime: "03:04",
        statusTimeline: gameState.timeline || "T2",
        batteryText: "1%",
        hideAnomalyApp: false
      }
    };
  }

  function evaluateEnding(decisionId) {
    const id = gameState.truth.contactIdentity;
    const exactSolved = Boolean(gameState.truthSolved);
    const partialSolved = Boolean(gameState.truthPartiallySolved);
    const allies = Array.isArray(gameState.activeAllies) ? gameState.activeAllies : [];
    const hasAlly = (nid) => allies.includes(nid);
    const backlash = gameState.backlashFlags || {};
    // 半識破寬容檢定：只要命中真實目的（partialSolved）且持有對應關鍵高信任盟友，視同驚險識破
    const solved = exactSolved || (partialSolved && allies.length >= 1);

    // 重置本局孤立敗北標記
    gameState.isolatedFailureInfo = null;

    // 若異常點人物已成功定錨（anchored），提供 +15 穩定度加成，情感錨點防護每點 +5；若遭低信任反噬則額外扣減穩定度
    const backlashPenalty = (backlash.betrayedBySong ? 8 : 0) + (backlash.flaggedByGu ? 8 : 0);
    const shieldBonus = (gameState.anomalyStatus === "anchored" ? 15 : 0) + (gameState.realityAnchorShield || 0) * 5;
    const stab = clamp(gameState.timelineStability + shieldBonus - backlashPenalty, 0, 100);
    const anom = gameState.anomalyLevel;
    const lin = gameState.npcs.lin_zhixia;
    const hasForgetShield = hasAlly("sister_nian") || gameState.anomalyStatus === "anchored";
    const xuTechValid = hasAlly("xu_jiayan") && !gameState.evidenceLost && !backlash.techAccessRevoked;

    const byId = (eid) => DATA.endings.find((e) => e.id === eid);

    // 終極跨周目路線《第 0 次連線：1209 零點》專屬雙結局判定
    if (gameState.isOriginRoute || id === "origin_00") {
      const awakenedCount = (gameState.awakenedAllies || []).length;
      if (decisionId === "origin_sync_dismantle" && awakenedCount >= 4) {
        return byId("ending_dawn_0301");
      }
      return byId("ending_new_keeper");
    }

    const hasT2EmotionalBloodAnchor = Boolean(
      hasAlly("lin_zhixia") ||
      hasAlly("sister_nian") ||
      (lin && lin.trust >= 75 && !(backlash && backlash.linHeartbroken)) ||
      (gameState.npcs.sister_nian && gameState.npcs.sister_nian.trust >= 75)
    );
    const isAttemptingProtocolStabilize =
      decisionId === "execute_protocol" ||
      (id === "guilty_insider" && decisionId === "accept_override");

    // 1. 吹哨者／誤判盟友路線（guilty_insider）：優先判定誤判為 imposter 或強行封鎖
    if (id === "guilty_insider") {
      if (decisionId === "cut_connection" || (gameState.flags.misjudgedInsiderAsImposter && decisionId !== "send_back_signal")) {
        return byId("ending_silenced_ally");
      }
      if (decisionId === "execute_protocol" || decisionId === "accept_override") {
        if (anom >= 90 && !(hasAlly("lin_zhixia") || hasAlly("sister_nian"))) {
          gameState.flags.day7AssimilationOverload = true;
          const baseNext = byId("ending_6_next0300");
          return {
            ...baseNext,
            title: "頻率同化・下一個 03:00",
            epilogue:
              "哪怕你早已拼湊出真相、手握反制籌碼，連日累積至臨界點的 03:00 頻率侵蝕還是在最後一秒徹底沖垮了你的意識防線。\n" +
              "耳膜被尖銳的 55Hz 電流聲撕裂，視野在執行協議前夕劇烈重影——身邊既沒有林知夏緊握住你的體溫，也沒有阿念把你從記憶崩潰裡叫醒的聲音。你的手指失去控制，在終端確認鍵落下前便被 03:00 頻率反客為主地完全同化。\n\n" +
              baseNext.epilogue
          };
        }
        if (solved) {
          if (gameState.timeline === "T2" && !hasT2EmotionalBloodAnchor) {
            return byId("ending_7_bitter");
          }
          if (hasAlly("reporter_song") || (xuTechValid && gameState.fieldEvidence)) {
            return byId("ending_whistleblower");
          }
          // 猜中真相但缺乏關鍵媒體／技術現實籌碼 → 30 秒內 404 抹消敗北
          return buildIsolatedFailureEnding("whistleblower_no_media_or_tech");
        }
      }
    }

    // 1.5 Day 7 頻率同化危機（anomalyLevel >= 90 且缺少林知夏或阿念作為精神現實錨點）
    const hasMentalAnchor = hasAlly("lin_zhixia") || hasAlly("sister_nian");
    if (anom >= 90 && !hasMentalAnchor && isAttemptingProtocolStabilize) {
      gameState.flags.day7AssimilationOverload = true;
      const baseNext = byId("ending_6_next0300");
      return {
        ...baseNext,
        title: "頻率同化・下一個 03:00",
        epilogue:
          "哪怕你早已拼湊出真相、手握反制籌碼，連日累積至臨界點的 03:00 頻率侵蝕還是在最後一秒徹底沖垮了你的意識防線。\n" +
          "耳膜被尖銳的 55Hz 電流聲撕裂，視野在執行協議前夕劇烈重影——身邊既沒有林知夏緊握住你的體溫，也沒有阿念把你從記憶崩潰裡叫醒的聲音。你的手指失去控制，在終端確認鍵落下前便被 03:00 頻率反客為主地完全同化。\n\n" +
          baseNext.epilogue
      };
    }

    // 1.6 T2 異變線統一現實錨點檢定：缺乏高信任情感／血緣錨點（林知夏或阿念）時，即使猜中真相也無法安全回到原世界
    if (gameState.timeline === "T2" && isAttemptingProtocolStabilize && !hasT2EmotionalBloodAnchor) {
      return byId("ending_7_bitter");
    }

    // 2. 取代者路線（imposter）：交出金鑰（accept_override）必定被取代；正面抵抗需許嘉言（未毀日誌）或周予安（物理破局）
    if (id === "imposter") {
      if (decisionId === "accept_override") {
        return byId("ending_4_imposter");
      }
      if (decisionId === "execute_protocol") {
        if (solved && !xuTechValid && !hasAlly("zhou_yuan")) {
          return buildIsolatedFailureEnding("imposter_no_tech_or_extraction");
        }
        if (!solved && gameState.trapDepth >= 2) {
          return byId("ending_4_imposter");
        }
      }
    }

    // 3. 命運轉嫁者路線（desperate_shifter）：踩中替換邀約必定成替死鬼；識破後需顧沉或周予安協助脫身
    if (id === "desperate_shifter") {
      if (decisionId === "accept_override" || (!solved && gameState.trapDepth >= 3 && decisionId !== "send_back_signal")) {
        return byId("ending_scapegoat");
      }
      if (solved && (decisionId === "execute_protocol" || decisionId === "cut_connection")) {
        if (hasAlly("dr_gu") || hasAlly("zhou_yuan")) {
          if (hasAlly("lin_zhixia") && lin.trust >= 75 && lin.affection >= 80 && decisionId === "execute_protocol") {
            return byId("ending_2_sweet_reality");
          }
          return byId("ending_guilt_survivor");
        }
        if (decisionId === "execute_protocol" || allies.length === 0 || gameState.trapDepth >= 2) {
          return buildIsolatedFailureEnding("shifter_no_medical_or_extraction");
        }
        return byId("ending_guilt_survivor");
      }
    }

    // 4. 總原則（僅限已看穿真相 solved）：若完全忽視人際籌碼（activeAllies.length === 0），執行危機阻止協定將功虧一簣
    if (solved && decisionId === "execute_protocol" && allies.length === 0) {
      if (id === "alt_lover") return buildIsolatedFailureEnding("alt_lover_no_anchor");
      if (id === "future_self") return buildIsolatedFailureEnding("future_self_no_anchor_or_tech");
      return buildIsolatedFailureEnding("generic_isolated_failure");
    }

    // 5. 另世愛人路線（alt_lover）：識破後正面執行協定需林知夏或阿念定錨拉住現世
    if (id === "alt_lover" && solved && decisionId === "execute_protocol" && !hasAlly("lin_zhixia") && !hasAlly("sister_nian")) {
      return buildIsolatedFailureEnding("alt_lover_no_anchor");
    }

    // 6. 低穩定度苦澀代價：穩定度過低（< 45）仍須阿念或已定錨異常點護盾
    if (decisionId === "execute_protocol" && stab < 45 && !hasForgetShield) {
      return byId("ending_7_bitter");
    }

    // 7. 【選項 1】戀愛真結局・雙向奔赴的日常（優先於高週目跳出輪迴，確保高信任林知夏不被蓋過）
    if (solved && hasAlly("lin_zhixia") && lin.trust >= 75 && lin.affection >= 80 && decisionId === "execute_protocol") {
      return byId("ending_2_sweet_reality");
    }

    // 8. 【選項 1】隱藏二周目真結局・跳出第十九次輪迴（T2 鎖死無損完美修復；已解鎖過一次後，非 future_self 身分讓位給「裂縫修復」）
    const breakLoopUnlocked = Array.isArray(metaState.completedEndings) && metaState.completedEndings.includes("ending_1_break_loop");
    if (gameState.timeline !== "T2" && metaState.attemptCount >= 20 && solved && stab >= 55 && allies.length >= 1 && decisionId === "execute_protocol" && (!breakLoopUnlocked || id === "future_self")) {
      return byId("ending_1_break_loop");
    }

    // 9. 真結局・裂縫修復（T2 鎖死普通完好修復結局；穩定度門檻 45% 與低穩定度 7 號結局無縫銜接）
    if (gameState.timeline !== "T2" && solved && stab >= 45 && allies.length >= 1 && decisionId === "execute_protocol") {
      return byId("ending_3_crack_fixed");
    }
    if (gameState.timeline === "T2" && solved && decisionId === "execute_protocol") {
      return byId("ending_7_bitter");
    }

    // 10. 執念結局・跨越時間線
    if (id === "alt_lover" && (gameState.trustContact >= 75 || gameState.trapDepth >= 2) && decisionId === "accept_override") {
      return byId("ending_5_alt_lover");
    }

    // 11. 懸疑結局・下一個 03:00
    if (decisionId === "send_back_signal" || (!solved && anom >= 80 && decisionId !== "cut_connection")) {
      return byId("ending_6_next0300");
    }

    // 12. 苦澀結局・無可挽回的代價
    if (decisionId === "execute_protocol" && stab < 45) {
      return byId("ending_7_bitter");
    }

    // 13. 現實結局・拒接來電
    if (decisionId === "cut_connection") {
      return byId("ending_8_reality");
    }

    return stab < 45 ? byId("ending_7_bitter") : byId("ending_6_next0300");
  }

  function presentEnding(ending, decisionId) {
    gameState.phase = "ending";
    gameState.isEnded = true;
    gameState.currentEndingId = ending.id;
    gameState.finalTheme = ending.finalPhoneState.theme;
    gameState.finalTimelineAtDecision = gameState.timeline || "T0";
    gameState.timeline = ending.finalPhoneState.statusTimeline;
    gameState.currentTime = ending.finalPhoneState.statusTime || gameState.currentTime || "03:00";
    if (ending.id === "ending_dawn_0301") {
      gameState.dawnIconDissolved = true;
      gameState.anomalyAppUnlocked = false;
      gameState.app0300Unlocked = false;
    } else {
      gameState.dawnIconDissolved = false;
      if (gameState.day >= 4 || gameState.isOriginRoute) {
        gameState.anomalyAppUnlocked = true;
        gameState.app0300Unlocked = true;
      }
    }

    try { sessionStorage.removeItem(SS_ACTIVE_0300_KEY); } catch (_) {}

    const thisAttempt = metaState.attemptCount;
    const realId = gameState.truth.contactIdentity;
    metaState.lastEnding = ending.id;
    metaState.lastEndingId = ending.id;
    if (!Array.isArray(metaState.seenIdentities)) metaState.seenIdentities = [];
    if (!metaState.seenIdentities.includes(realId)) metaState.seenIdentities.push(realId);
    if (!Array.isArray(metaState.unlockedEndings)) metaState.unlockedEndings = metaState.completedEndings.slice();
    if (!metaState.unlockedEndings.includes(ending.id)) {
      metaState.unlockedEndings.push(ending.id);
    }
    const isOfficialEnding = isOfficialEndingId(ending.id);
    metaState.completedEndings = (Array.isArray(metaState.completedEndings) ? metaState.completedEndings : []).filter(isOfficialEndingId);
    if (isOfficialEnding && !metaState.completedEndings.includes(ending.id)) {
      metaState.completedEndings.push(ending.id);
    }
    if (!Array.isArray(metaState.discoveredShards)) metaState.discoveredShards = [];
    if (ending.id === "ending_4_imposter" && !metaState.discoveredShards.includes("47")) metaState.discoveredShards.push("47");
    if (ending.id === "ending_scapegoat" && !metaState.discoveredShards.includes("09")) metaState.discoveredShards.push("09");
    if (ending.id === "ending_whistleblower" && !metaState.discoveredShards.includes("18")) metaState.discoveredShards.push("18");
    if (!metaState.flowchartNodes || typeof metaState.flowchartNodes !== "object") metaState.flowchartNodes = {};
    metaState.flowchartNodes["ending_" + ending.id] = true;
    // 神秘聯絡人圖鑑兩級解鎖規則：Day 6 識破並存活才解鎖 full，否則解鎖 partial（不降級已有 full）
    if (!metaState.contactCodex) metaState.contactCodex = createDefaultCodex();
    const survivalForCodex = ["ending_whistleblower", "ending_1_break_loop", "ending_2_sweet_reality", "ending_3_crack_fixed", "ending_guilt_survivor"];
    const solvedEnough = Boolean(gameState.truthSolved || (gameState.truthPartiallySolved && gameState.activeAllies.length >= 1));
    if (gameState.isOriginRoute || realId === "origin_00") {
      metaState.originRouteCompleted = true;
      metaState.originRouteReady = false;
      metaState.contactCodex.origin_00 = "full";
    } else if (solvedEnough && survivalForCodex.includes(ending.id)) {
      metaState.contactCodex[realId] = "full";
    } else if (metaState.contactCodex[realId] === "locked") {
      metaState.contactCodex[realId] = "partial";
    }
    refreshOriginUnlockFlag(metaState);
    metaState.attemptCount = thisAttempt + 1;
    saveMeta(metaState);

    gameState.endingSnapshot = {
      endingId: ending.id,
      decisionId: decisionId || null,
      attemptCount: thisAttempt,
      nextAttemptCount: metaState.attemptCount,
      finalTimelineAtDecision: gameState.finalTimelineAtDecision,
      isolatedFailureInfo: gameState.isolatedFailureInfo ? { ...gameState.isolatedFailureInfo } : null,
      ending: {
        id: ending.id,
        code: ending.code,
        title: ending.title,
        epilogue: ending.epilogue,
        finalPhoneState: { ...ending.finalPhoneState }
      }
    };

    localStorage.removeItem(LEGACY_SAVE_KEY);
    saveGame();

    renderEndingView(ending, decisionId, { attemptCountOverride: thisAttempt });
  }

  function renderEndingView(ending, decisionId, { attemptCountOverride = null } = {}) {
    if (!gameState || !ending) return;
    const isOfficialEnding = isOfficialEndingId(ending.id);
    const officialCount = (Array.isArray(metaState.completedEndings) ? metaState.completedEndings.filter(isOfficialEndingId) : []).length;
    const thisAttempt = (typeof attemptCountOverride === "number" && Number.isFinite(attemptCountOverride))
      ? attemptCountOverride
      : Math.max(1, (metaState.attemptCount || 1) - 1);

    syncRevelationUI();
    clearAllPhaseTimers();
    stopTerminalCorruptAudio();
    stopChatVoicePlayback();
    syncOriginRitualBar();

    SoundEngine.stopHeartbeat();
    SoundEngine.setAmbient("off");
    syncGameClock(ending.finalPhoneState.statusTime, { force: true });
    updateThemeAndStatus();
    if (ending.finalPhoneState.statusDate) {
      const sdEl = $("status-date");
      if (sdEl) sdEl.textContent = ending.finalPhoneState.statusDate;
      const hdEl = $("home-day-label");
      if (hdEl) hdEl.textContent = `2026/${ending.finalPhoneState.statusDate} ・ 破曉`;
    }
    $("status-battery-text").textContent = ending.finalPhoneState.batteryText;
    $("console-attempt-text").textContent = `ATTEMPT #${metaState.attemptCount}`;

    $("ending-code").textContent = ending.code;
    $("ending-title").textContent = ending.title;

    const identityObj = DATA.contactIdentities[gameState.truth.contactIdentity];
    const anchorObj = DATA.npcs[gameState.truth.anomalyNPC];
    const arcMeta = getActiveArcMeta(gameState);
    const predObj = DATA.predictions[gameState.truth.testPrediction];
    const finalTl = gameState.finalTimelineAtDecision || gameState.timeline || "T0";

    let epilogueText = ending.epilogue
      .replace(/\{\{attemptCount\}\}/g, String(thisAttempt))
      .replace(/\{\{attemptCountPlus1\}\}/g, String(thisAttempt + 1));
    const survivalEndings = ["ending_whistleblower", "ending_1_break_loop", "ending_2_sweet_reality", "ending_3_crack_fixed", "ending_guilt_survivor"];
    const isSurvivalEnding = survivalEndings.includes(ending.id);
    if (gameState.anomalyStatus === "anchored" && isSurvivalEnding) {
      epilogueText += DATA.anomalyStatusPayloads.anchoredEndingBonusParagraph;
    }
    if (!gameState.isOriginRoute && arcMeta && arcMeta.endingClosure) {
      epilogueText += "\n\n" + (isSurvivalEnding ? arcMeta.endingClosure.survival : arcMeta.endingClosure.tragic);
    }
    const tlCodas = DATA.causalFallout && DATA.causalFallout.timelineEndingCodas;
    if (!gameState.isOriginRoute && isSurvivalEnding && tlCodas) {
      if (finalTl === "T0" && tlCodas.T0_spotless) epilogueText += tlCodas.T0_spotless;
      else if (finalTl === "T1" && tlCodas.T1_bitter) epilogueText += tlCodas.T1_bitter;
      else if (finalTl === "T2" && tlCodas.T2_scarred) epilogueText += tlCodas.T2_scarred;
    }
    $("ending-epilogue").textContent = fmt(epilogueText);

    // 機密檔案結算卡（視覺排版 ＋ 截圖分享卡）
    const dossierCard = $("ending-dossier-card");
    if (dossierCard) {
      dossierCard.classList.remove("tier-finale", "tier-true", "tier-tragic", "tier-isolated", "tier-neutral");
      let tierClass = "tier-neutral";
      let stampText = "ARCHIVED";
      if (ending.id === "ending_dawn_0301") {
        tierClass = "tier-finale";
        stampText = "DAWN 03:01";
      } else if (["ending_whistleblower", "ending_1_break_loop", "ending_2_sweet_reality", "ending_3_crack_fixed"].includes(ending.id)) {
        tierClass = "tier-true";
        stampText = "DECLASSIFIED";
      } else if (ending.id === "ending_new_keeper") {
        tierClass = "tier-tragic";
        stampText = "SEALED 00";
      } else if (["ending_4_imposter", "ending_scapegoat", "ending_silenced_ally"].includes(ending.id)) {
        tierClass = "tier-tragic";
        stampText = "CORRUPTED";
      } else if (!isOfficialEnding) {
        tierClass = "tier-isolated";
        stampText = "ISOLATED";
      }
      dossierCard.classList.add(tierClass);
      const stampEl = $("dossier-stamp");
      if (stampEl) stampEl.textContent = stampText;
    }
    if ($("dossier-attempt-tag")) {
      $("dossier-attempt-tag").textContent = gameState.isOriginRoute ? "ATTEMPT #00 // OVERRIDE" : `ATTEMPT #${thisAttempt}`;
    }
    if ($("dossier-holder") && gameState.player) {
      $("dossier-holder").textContent = `檔案持有人：${gameState.player.name} ・ ${gameState.player.city}`;
    }
    if ($("dossier-stat-timeline")) $("dossier-stat-timeline").textContent = finalTl;
    if ($("dossier-stat-stability")) $("dossier-stat-stability").textContent = `${clamp(Math.round(gameState.timelineStability || 0), 0, 100)}%`;
    if ($("dossier-stat-anomaly")) $("dossier-stat-anomaly").textContent = `${clamp(Math.round(gameState.anomalyLevel || 0), 0, 100)}%`;
    if ($("dossier-stat-collection")) $("dossier-stat-collection").textContent = `${officialCount} / 14`;
    if ($("dossier-date-mark")) {
      $("dossier-date-mark").textContent = ending.finalPhoneState.statusDate
        ? `2026/${ending.finalPhoneState.statusDate} ・ ${ending.finalPhoneState.statusTime}`
        : `2026/12/09 ・ ${ending.finalPhoneState.statusTime || "03:00"}`;
    }
    const metaTagsEl = $("dossier-meta-tags");
    if (metaTagsEl) {
      metaTagsEl.innerHTML = "";
      const addTag = (txt, cls) => {
        const sp = document.createElement("span");
        sp.className = cls;
        sp.textContent = txt;
        metaTagsEl.appendChild(sp);
      };
      addTag(`來源：${identityObj ? identityObj.name : gameState.truth.contactIdentity}`, "dossier-tag tag-accent");
      addTag(`事件：${arcMeta.displayTitle}`, "dossier-tag");
      if (!gameState.isOriginRoute && isSurvivalEnding) {
        const tlLabel = finalTl === "T0" ? "T0 無損修復" : (finalTl === "T1" ? "T1 苦澀偏移" : "T2 裂縫生還");
        addTag(tlLabel, "dossier-tag");
      }
      if (gameState.isOriginRoute) {
        addTag(`${(gameState.awakenedAllies || []).length} / 6 覺醒同伴`, "dossier-tag tag-chip");
      } else if (Array.isArray(gameState.activeRealityChips) && gameState.activeRealityChips.length) {
        gameState.activeRealityChips.slice(0, 2).forEach((c) => {
          addTag(`${c.npcName}・${c.chipName}`, "dossier-tag tag-chip");
        });
        if (gameState.activeRealityChips.length > 2) {
          addTag(`+${gameState.activeRealityChips.length - 2} 項籌碼`, "dossier-tag tag-chip");
        }
      } else {
        addTag("無現實盟友籌碼", "dossier-tag");
      }
    }

    const conf = DATA.day6Confrontation;
    const truthAns = conf.truthAnswerMap[gameState.truth.contactIdentity];
    let trapAnalysis = "";
    if (gameState.isOriginRoute || !truthAns) {
      const awakeNames = (gameState.awakenedAllies || []).map((nid) => DATA.npcs[nid].name).join("、") || "無";
      trapAnalysis = [
        `  - 路線模式：《第 0 次連線：1209 零點》（取消盲猜，進入真相對談）`,
        `  - 現實覺醒盟友：${(gameState.awakenedAllies || []).length} / 6（${awakeNames}）`
      ].join("\n");
    } else {
      const srcGuessObj = conf.sourceOptions.find((s) => s.id === gameState.flags.day6GuessedSource);
      const intGuessObj = conf.intentOptions.find((i) => i.id === gameState.flags.day6GuessedIntent);
      const srcTrueObj = conf.sourceOptions.find((s) => s.id === truthAns.source);
      const intTrueObj = conf.intentOptions.find((i) => i.id === truthAns.intent);
      const srcOk = gameState.flags.day6GuessedSource === truthAns.source;
      const intOk = gameState.flags.day6GuessedIntent === truthAns.intent;
      trapAnalysis = [
        `  - 來源盲測：你選了「${srcGuessObj ? srcGuessObj.label : "未選"}」（${srcOk ? "✔ 正確" : "✘ 正解：" + srcTrueObj.label}）`,
        `  - 目的盲測：你選了「${intGuessObj ? intGuessObj.label : "未選"}」（${intOk ? "✔ 正確" : "✘ 正解：" + intTrueObj.label}）`,
        `  - 綜合判定：${gameState.truthSolved ? "完全識破偽裝！" : (gameState.truthPartiallySolved ? "部分看破（命中真實目的；若 Day 7 握有關鍵盟友籌碼可驚險補位通關）" : "未能命中真實目的，落入對方的心理混淆。")}`
      ].join("\n");
    }

    const shadowLogs = (gameState.cinemaShownLog || []).map((c) => {
      const note = c.kind === "shadow"
        ? `（該盲區剪影實為「${identityObj.name}」在暗處的真實行動）`
        : "（六人暗流支線）";
      return `  - Day ${c.day}｜${c.character}｜${c.meta} ${note}`;
    }).join("\n") || "  - （本局關閉了電影模式）";

    const unlockedFragCount = Math.min(INCIDENT_1209_FRAGMENTS.length, Math.max(1, officialCount));
    const unlockedFragments = INCIDENT_1209_FRAGMENTS.slice(0, unlockedFragCount).join("\n");

    const observerNote = buildObserverReview(ending, decisionId);
    const tamperedEntries = gameState.tamperedNotes ? Object.values(gameState.tamperedNotes) : [];
    const tamperReportLines = tamperedEntries.length
      ? [
          ``,
          `【已還原備忘錄無聲竄改紀錄】`,
          ...tamperedEntries.map((t) => `  - 原始「${t.origTitle}」：${t.origText}`)
        ]
      : [];

    const rStats = gameState.resonanceStats || {};
    const maxAnom = Math.max(clamp(Math.round(gameState.anomalyLevel || 0), 0, 100), clamp(Math.round(rStats.maxAnomalyLevel || 0), 0, 100));
    const resonanceParts = [];
    if (rStats.triggeredPollution || maxAnom >= 75 || (rStats.hijackedOptionsCount || 0) > 0) {
      resonanceParts.push(`陷入認知污染選項失控（騎劫 ${rStats.hijackedOptionsCount || 0} 次）`);
    }
    if (rStats.triggeredClairvoyance || maxAnom >= 45) {
      resonanceParts.push("觸發高頻靈視破譯");
    }
    const resonanceStateLabel = resonanceParts.length ? resonanceParts.join("／") : "保持清醒";

    $("ending-report").textContent = [
      ...(observerNote ? ["【觀察者短評】", observerNote, ""] : []),
      `【本局 World Seed 真相解密】`,
      `・03:00 聯絡人真實身份：${identityObj.name}（${identityObj.code}）`,
      `・高仿真煙霧彈（人類烏龍）：${(gameState.truth.decoyNPCs || []).map((d) => DATA.npcs[d] ? DATA.npcs[d].name : d).join("、") || "無"}｜裂縫竊聽觸發：${gameState.riftEavesdropped ? "是（敵方竊聽了你的私密細節）" : "否"}`,
      `・本局異常點人物：${anchorObj.name}｜你的處理結果：${
        gameState.anomalyStatus === "anchored"
          ? "成功安撫定錨（獲得雙重視野與現實護盾）"
          : gameState.anomalyStatus === "shattered"
            ? "強行拆穿擊潰（獲得跨時間線閃回碎片但失去支援）"
            : "未處理放置（記憶遭覆寫失效）"
      }`,
      `・本局主線事件鏈：${arcMeta.displayTitle}`,
      `・測試預言事件：${predObj.title}（${identityObj.predictionAccurate ? "精準命中" : "偏移偏差"}）`,
      `・決斷時時間線：${finalTl} ｜ 穩定度 ${gameState.timelineStability}% ｜ 異常度 ${gameState.anomalyLevel}%`,
      `・精神共振紀錄：最高異常值 ${maxAnom}% ｜ 狀態：${resonanceStateLabel}（主動降溫 ${rStats.groundingUsedCount || 0} 次）`,
      ``,
      `【時間線蝴蝶效應與因果紀錄】`,
      `  - 最終停留時間線：${finalTl}${isSurvivalEnding ? (finalTl === "T0" ? "（無損修復・零篡改零替死）" : (finalTl === "T1" ? "（苦澀偏移・現實留有不可逆錯位）" : "（裂縫強拽生還・靠高信任錨點拉回原世界）")) : ""}`,
      `  - T1 新聞替死效應：${gameState.t1NewsScapegoatFired ? "已觸發（" + (gameState.t1ScapegoatHeadline || "陌生路人承接意外") + "）" : "未觸發"}`,
      `  - T1 舊紀錄曼德拉倒寫：${gameState.t1MandelaRewritten ? "已觸發（" + (gameState.t1MandelaSummary || "Day 1 消費紀錄遭倒寫") + "）" : "未觸發"}`,
      `  - T2 歷史淡化排異：${gameState.t2FadedNpcId ? ("已觸發 — 對象：" + (gameState.t2FadedNpcName || (DATA.npcs[gameState.t2FadedNpcId] ? DATA.npcs[gameState.t2FadedNpcId].name : gameState.t2FadedNpcId)) + "（信任 -10）") : "未觸發"}`,
      `  - T2 深層 1209 裂縫殘影：${gameState.t2CrackEchoTriggered ? "已釋出（2023/12/09 03:18 殘影）" : "未觸發"}`,
      ``,
      `【Day 6 雙軸盲測復盤】`,
      trapAnalysis,
      ``,
      `【核心解析】`,
      identityObj.reportSummary,
      ``,
      `【Day 7 現實盟友與籌碼檢視】`,
      ...(gameState.activeRealityChips.length
        ? gameState.activeRealityChips.map((c) => `  - ✔ ${c.npcName}｜交付籌碼「${c.chipName}」（${c.badge}）`)
        : ["  - ✘ 本局未取得任何現實盟友籌碼（Day 7 陷入孤立無援狀態）"]),
      ...(gameState.confessionResults.length
        ? gameState.confessionResults.map((r) => {
            const proofNote = r.usedPhotoProof ? `｜物證門檻 ${r.effectiveThreshold || 65}` : "";
            if (r.tier === "high") return `  - Day 6 攤牌【${r.npcName}】（信任 ${r.trust}${proofNote}）：成功說服並解鎖「${r.chipName || "現實支援"}」`;
            if (r.tier === "mid") {
              if (r.proofPreventedBacklash) return `  - Day 6 攤牌【${r.npcName}】（信任 ${r.trust}${proofNote}）：持有相片物證免疫低信任反噬，對方暫不介入但未反目`;
              return `  - Day 6 攤牌【${r.npcName}】（信任 ${r.trust}${proofNote}）：信任度不足（未達 ${r.effectiveThreshold || 75}），對方半信半疑未介入`;
            }
            if (r.tier === "anomaly_blocked") return `  - Day 6 攤牌【${r.npcName}】（信任 ${r.trust}）：受阻 — ${r.backlashLabel}`;
            if (r.tier === "sabotaged") return `  - Day 6 攤牌【${r.npcName}】（信任 ${r.trust}）：失敗 — ${r.backlashLabel}`;
            return `  - Day 6 攤牌【${r.npcName}】（信任 ${r.trust}）：觸發低信任反噬 — ${r.backlashLabel || "關係徹底破裂"}`;
          })
        : ["  - （Day 6 未向任何 NPC 攤牌求助）"]),
      ...(gameState.isolatedFailureInfo
        ? [`  - ⚠ 功虧一簣原因：${gameState.isolatedFailureInfo.missingHint}`]
        : []),
      `  - 六位角色最終信任度：${ALL_NPC_IDS.map((nid) => `${DATA.npcs[nid].name} ${gameState.npcs[nid].trust}`).join(" ｜ ")}`,
      ``,
      `【相片物證與死亡證查核紀錄】`,
      `  - 已查閱 EXIF 異常相片：${(gameState.inspectedExifPhotos || []).length} 張`,
      `  - 單次戰術破局（第三選項）：${gameState.photoBreakTrapUsed ? "已動用（限用 1 次）" : "未動用"}`,
      `  - 禁斷底牌 death_cert.jpg：${gameState.deathCertUnlocked ? ("已取得（來源：" + (gameState.deathCertSource === "t2_abyss" ? "T2 高共振裂縫滲出" : "犧牲夜間配額潛查 1209 病歷") + "）｜使用狀態：" + (gameState.deathCertUsed ? ("已單次動用並過載損毀 → 對象：" + (gameState.deathCertTargetName || "已轉傳")) : "保留未使用")) : "未取得"}`,
      ...(() => {
        const fwEntries = gameState.forwardedPhotos ? Object.entries(gameState.forwardedPhotos) : [];
        const proofIds = gameState.photoProofAllies ? Object.keys(gameState.photoProofAllies).filter((k) => gameState.photoProofAllies[k]) : [];
        const proofNames = proofIds.map((nid) => (DATA.npcs[nid] ? DATA.npcs[nid].name : nid)).join("、") || "無";
        const out = [
          `  - 已轉傳核對相片：${fwEntries.length} 張${fwEntries.length ? "（" + fwEntries.map(([pid, r]) => `${pid}→${r.targetName}`).join("、") + "）" : ""}`,
          `  - 持有物理物證之盟友（Day 6 門檻 75→65 且免反噬）：${proofNames}`
        ];
        if (Array.isArray(gameState.photoBreakthroughs) && gameState.photoBreakthroughs.length) {
          gameState.photoBreakthroughs.forEach((b) => out.push(`  - ${b}`));
        } else {
          out.push("  - （本局未觸發相片物證破局紀錄）");
        }
        return out;
      })(),
      ``,
      `【本局主線指令真實性質揭密（救命／主動誘餌／反話陷阱）】`,
      ...(gameState.arcDirectiveAuditLog && gameState.arcDirectiveAuditLog.length
        ? gameState.arcDirectiveAuditLog.map((x) => "  - " + x)
        : ["  - （本局未觸發常規主線指令博弈）"]),
      ``,
      `【高階博弈復盤（有毒指令・夜間安撫・因果代價）】`,
      ...(gameState.directiveHistory.length ? gameState.directiveHistory.map((x) => "  - " + x) : ["  - （未觸發額外干預指令）"]),
      ...(gameState.nightActionHistory.length ? gameState.nightActionHistory.map((x) => "  - " + x) : ["  - （未執行夜間單一配額行動）"]),
      ...(gameState.causalFalloutLog.length ? gameState.causalFalloutLog.map((x) => "  - " + x) : ["  - （本局未觸發 T1/T2 因果代價轉嫁）"]),
      `  - 隱藏結算：陷阱深度 trapDepth=${gameState.trapDepth} ｜ 證據遭誘導銷毀=${gameState.evidenceLost ? "是" : "否"} ｜ 冒險取證鐵證=${gameState.fieldEvidence ? "是" : "否"} ｜ 預言漂移=${gameState.timelineDrift ? "已開啟" : "未觸發"}`,
      ...tamperReportLines,
      ``,
      `【本局電影視角剪影解密】`,
      shadowLogs,
      ``,
      `【跨周目解鎖：1209 靜默事故檔案庫（${unlockedFragCount} / ${INCIDENT_1209_FRAGMENTS.length}）】`,
      unlockedFragments,
      ``,
      `已解鎖結局進度：${officialCount} / 14`
    ].join("\n");

    const obsCard = $("ending-observer-card");
    const obsText = $("ending-observer-text");
    if (obsCard && obsText) {
      if (observerNote) {
        obsText.textContent = observerNote;
        obsCard.classList.remove("hidden");
      } else {
        obsText.textContent = "";
        obsCard.classList.add("hidden");
      }
    }
    $("ending-report").classList.add("hidden");
    $("btn-next-loop").textContent = `開啟第 ${metaState.attemptCount} 次聯繫（下一次輪迴）`;

    showScreen("screen-ending");
  }

  /* ========================================================================
     20. 第四面牆機關：分頁標題劫持 & 重整防逃避偵測
     ======================================================================== */
  document.addEventListener("visibilitychange", () => {
    if (!gameState || gameState.phase === "ending") return;
    if (document.hidden) {
      if (titleRestoreTimer) clearTimeout(titleRestoreTimer);
      document.title = pickRandom([
        "03:00 — 別關掉螢幕",
        "我看到你切出去了",
        "你還有問題沒問"
      ]);
    } else {
      titleRestoreTimer = setTimeout(() => {
        document.title = ORIGINAL_TITLE;
      }, 1000);
    }
  });

  function checkAntiRefreshGrudge() {
    if (!gameState || gameState.phase !== "night") return;
    const navEntries = performance.getEntriesByType ? performance.getEntriesByType("navigation") : [];
    const isReload = (navEntries[0] && navEntries[0].type === "reload") || sessionStorage.getItem(SS_ACTIVE_0300_KEY) === "1";

    if (isReload && !gameState.flags.antiRefreshTriggered) {
      gameState.flags.antiRefreshTriggered = true;
      adjustAnomalyLevel(8);
      pushMessage("unknown", {
        sender: "incoming",
        text: "「重整頁面不會讓時間線倒帶。」",
        time: "03:00"
      });
      triggerGlitchBurst(false);
      showToast("未知聯絡人（無號碼）", "「重整頁面不會讓時間線倒帶。」", true, () => {
        openApp("messages");
        openChatRoom("unknown");
      });
      saveGame();
    }
  }

  /* ========================================================================
     21. Phase 1–3 核心子系統（第四面牆、跨時間線驗證門、拆解儀式、時間軸分歧圖、故事鎖、裏視角）
     ======================================================================== */
  function clearAllPhaseTimers({ keepRitual = false } = {}) {
    activeGhostDraftTimers.forEach((t) => cancelRunTimer(t));
    activeGhostDraftTimers = [];
    activeHijackTimers.forEach((t) => cancelRunTimer(t));
    activeHijackTimers = [];
    const inputPh = $("chat-input-placeholder");
    if (inputPh && (inputPh.classList.contains("ghost-draft-active") || inputPh.classList.contains("ghost-typing-creep"))) {
      inputPh.classList.remove("ghost-draft-active", "ghost-typing-creep");
      if (gameState && currentChatId && gameState.chats[currentChatId]) {
        const hasOpts = (gameState.chats[currentChatId].pendingOptions || []).length > 0;
        inputPh.textContent = hasOpts
          ? "請點擊上方回覆或提問…"
          : (currentChatId === "unknown" && gameState.phase === "day" ? "訊號已斷開，等待下次 03:00…" : "目前沒有可回覆的選項");
      } else {
        inputPh.textContent = "請選擇回覆或提問…";
      }
    }
    activeTemporalTimers.forEach((t) => cancelRunTimer(t));
    activeTemporalTimers = [];
    activeCollapseTimers.forEach((t) => cancelRunTimer(t));
    activeCollapseTimers = [];
    activeRevelationTimers.forEach((t) => cancelRunTimer(t));
    activeRevelationTimers = [];
    if (!keepRitual && originRitualInterval) {
      cancelRunTimer(originRitualInterval);
      originRitualInterval = null;
    }
  }

  function canUseRevelationMode() {
    const completed = Array.isArray(metaState.completedEndings) ? metaState.completedEndings.filter(isOfficialEndingId) : [];
    const seen = Array.isArray(metaState.unlockedEndings) ? metaState.unlockedEndings : [];
    return completed.length >= 1 || seen.some(isOfficialEndingId);
  }

  function showRevelationFlashHint() {
    const el = $("revelation-flash-hint");
    if (!el) return;
    el.classList.remove("hidden");
    const t = scheduleRunTimer(() => el.classList.add("hidden"), 4500);
    activeRevelationTimers.push(t);
  }

  function syncRevelationUI() {
    const unlocked = canUseRevelationMode();
    const isOn = gameState
      ? Boolean(gameState.revelationMode && unlocked)
      : Boolean(metaState.revelationMode && unlocked);
    if (gameState) gameState.revelationMode = isOn;
    const row = $("row-revelation-mode");
    const sel = $("input-revelation-mode");
    if (row) row.classList.toggle("hidden", !unlocked);
    if (sel && !gameState) sel.value = isOn ? "on" : "off";
    const btn = $("btn-toggle-revelation");
    const lbl = $("label-revelation-state");
    if (btn) {
      btn.classList.toggle("hidden", !unlocked);
      btn.setAttribute("aria-pressed", String(isOn));
    }
    if (lbl) lbl.textContent = isOn ? t("console.revOn") : t("console.revOff");
  }

  function syncFastPaceUI() {
    const unlocked = getLoopTier(metaState) >= 2;
    const isFast = Boolean(metaState && metaState.fastDailyPace && unlocked);
    const btn = $("btn-toggle-fast-pace");
    const lbl = $("label-fast-pace");
    if (btn) {
      btn.classList.toggle("hidden", !unlocked);
      btn.setAttribute("aria-pressed", String(isFast));
    }
    if (lbl) lbl.textContent = isFast ? t("console.paceFast") : t("console.paceNormal");
  }

  function maybeSilentTamperNote() {
    if (!gameState || gameState.isOriginRoute || gameState.phase === "ending") return;
    if (gameState.day < 4 && gameState.anomalyLevel < 65) return;
    if (!gameState.tamperedNotes) gameState.tamperedNotes = {};
    if (Object.keys(gameState.tamperedNotes).length >= 1) return;
    const candidates = (gameState.clues || []).filter((c) => !gameState.tamperedNotes[c.id] && c.day <= 3);
    if (!candidates.length) return;
    const target = candidates.find((c) => /聖安|醫院|1209|預言|病歷|防波堤/.test((c.title || "") + (c.text || ""))) || candidates[0];
    gameState.tamperedNotes[target.id] = {
      origTitle: target.title,
      origText: target.text,
      tamperedAtDay: gameState.day
    };
    target.text = "你確定三年前躺在聖安醫院 00 號床的人，不是你自己嗎？";
  }

  function maybePlayGhostTyping(chatId) {
    if (!gameState || gameState.isOriginRoute || gameState.isEnded || !gameState.flags) return false;
    if (gameState.flags.ghostTypingShown) return false;
    if (chatId === "collapse_room") return false;
    if ((gameState.day !== 3 && gameState.day !== 4) || !isNightPhase(gameState)) return false;
    const chat = gameState.chats && gameState.chats[chatId];
    if (!chat) return false;
    const inputPh = $("chat-input-placeholder");
    if (!inputPh) return false;

    gameState.flags.ghostTypingShown = true;
    saveGame();

    const phrases = ["不要回頭", "窗外有人在看你"];
    const targetText = phrases[Math.floor(Math.random() * phrases.length)];
    let idx = 0;

    const restorePlaceholder = () => {
      inputPh.classList.remove("ghost-draft-active", "ghost-typing-creep");
      if (!gameState || !gameState.chats || !gameState.chats[chatId]) {
        inputPh.textContent = "請選擇回覆或提問…";
        return;
      }
      const hasOpts = (gameState.chats[chatId].pendingOptions || []).length > 0;
      inputPh.textContent = hasOpts
        ? "請點擊上方回覆或提問…"
        : (chatId === "unknown" && gameState.phase === "day" ? "訊號已斷開，等待下次 03:00…" : "目前沒有可回覆的選項");
    };

    const startDelay = scheduleRunTimer(() => {
      if (currentChatId !== chatId) return;
      inputPh.classList.add("ghost-draft-active", "ghost-typing-creep");
      inputPh.textContent = " ";

      const typeTimer = scheduleRunInterval(() => {
        if (currentChatId !== chatId) {
          cancelRunTimer(typeTimer);
          return;
        }
        idx += 1;
        inputPh.textContent = targetText.slice(0, idx);
        SoundEngine.playTap();
        if (idx >= targetText.length) {
          cancelRunTimer(typeTimer);
          const pauseTimer = scheduleRunTimer(() => {
            if (currentChatId !== chatId) return;
            let remaining = targetText;
            const delTimer = scheduleRunInterval(() => {
              if (currentChatId !== chatId) {
                cancelRunTimer(delTimer);
                return;
              }
              remaining = remaining.slice(0, -1);
              if (remaining.length <= 0) {
                cancelRunTimer(delTimer);
                restorePlaceholder();
                return;
              }
              inputPh.textContent = remaining;
              SoundEngine.playTap();
            }, 95);
            activeGhostDraftTimers.push(delTimer);
          }, 800);
          activeGhostDraftTimers.push(pauseTimer);
        }
      }, 165);
      activeGhostDraftTimers.push(typeTimer);
    }, 650);
    activeGhostDraftTimers.push(startDelay);
    return true;
  }

  function maybePlayGhostDraft(chatId) {
    if (!gameState || gameState.isOriginRoute || !gameState.flags || gameState.flags.ghostDraftShown) return;
    if (chatId !== "lin_zhixia" && chatId !== "xu_jiayan") return;
    const eligibleDay3Night = gameState.day === 3 && isNightPhase(gameState);
    const eligibleDay4Late = gameState.day === 4 && (isNightPhase(gameState) || gameState.flags.day4HangoutDone);
    if (!eligibleDay3Night && !eligibleDay4Late) return;
    const chat = gameState.chats[chatId];
    if (!chat) return;
    const inputPh = $("chat-input-placeholder");
    if (!inputPh) return;

    gameState.flags.ghostDraftShown = true;
    saveGame();

    const draftText = "千萬別打開今天晚上的 03:00，他們全部都在說謊——";
    inputPh.classList.add("ghost-draft-active");
    inputPh.textContent = draftText;

    const pauseTimer = scheduleRunTimer(() => {
      if (currentChatId !== chatId) return;
      let remaining = draftText;
      let tickIdx = 0;
      const delTimer = scheduleRunInterval(() => {
        if (currentChatId !== chatId) {
          cancelRunTimer(delTimer);
          return;
        }
        if (remaining.length <= 0) {
          cancelRunTimer(delTimer);
          inputPh.classList.remove("ghost-draft-active");
          const hasOpts = gameState && gameState.chats[chatId] && gameState.chats[chatId].pendingOptions.length > 0;
          inputPh.textContent = hasOpts ? "請點擊上方回覆或提問…" : "目前沒有可回覆的選項";
          return;
        }
        remaining = remaining.slice(0, -1);
        inputPh.textContent = remaining || " ";
        tickIdx += 1;
        if (tickIdx % 2 === 1) SoundEngine.playTap();
      }, 48);
      activeGhostDraftTimers.push(delTimer);
    }, 1500);
    activeGhostDraftTimers.push(pauseTimer);
  }

  function buildObserverReview(ending, decisionId) {
    if (!gameState || !DATA.observerReviews || !ending) return "";
    const victoryIds = [
      "ending_whistleblower",
      "ending_1_break_loop",
      "ending_2_sweet_reality",
      "ending_3_crack_fixed",
      "ending_dawn_0301",
      "ending_new_keeper"
    ];
    if (victoryIds.includes(ending.id)) return "";

    const pool = DATA.observerReviews;
    let key = "default_bad";
    const solved = Boolean(gameState.truthSolved || (gameState.truthPartiallySolved && (gameState.activeAllies || []).length >= 1));
    if (ending.id === "ending_silenced_ally") {
      key = "misjudged_insider";
    } else if (ending.id.startsWith("isolated_") || (solved && (gameState.activeAllies || []).length === 0 && decisionId === "execute_protocol")) {
      key = "isolated_no_ally";
    } else if (ending.id === "ending_scapegoat") {
      key = "scapegoat_trap";
    } else if (ending.id === "ending_4_imposter") {
      key = "imposter_replaced";
    } else if (ending.id === "ending_assimilation" || (gameState.flags && (gameState.flags.day7AssimilationOverload || gameState.flags.assimilationTriggered))) {
      key = "assimilation_overload";
    } else if (ending.id === "ending_5_alt_lover") {
      key = "trapped_alt_lover";
    } else if (ending.id === "ending_8_reality" || ending.id === "ending_6_next0300") {
      key = "reality_escape";
    } else if (gameState.arcDirectiveAuditLog && gameState.arcDirectiveAuditLog.some((x) => x.includes("反話心理陷阱") && x.includes("正中下懷"))) {
      key = "reverse_trap_hit";
    } else if (ending.id === "ending_7_bitter" && gameState.anomalyStatus === "ignored") {
      key = "anomaly_ignored";
    }
    const list = pool[key] || pool.default_bad;
    return Array.isArray(list) ? list[(metaState.attemptCount || 0) % list.length] : "";
  }

  function normalizeTemporalCode(raw) {
    return String(raw || "")
      .trim()
      .toUpperCase()
      .replace(/^AUTH_KEY\s*[:：]?\s*/, "")
      .replace(/^GATE[-\s]?/, "")
      .replace(/^FILE[-\s]?/, "")
      .replace(/[\s\-]/g, "");
  }

  function handleTerminalCodeSubmit() {
    if (!gameState) return;
    const inp = $("input-term-code");
    const fb = $("term-code-feedback");
    if (!inp || !fb) return;

    const code = normalizeTemporalCode(inp.value);
    if (!code) {
      fb.className = "term-code-feedback is-err";
      fb.textContent = "[ERR_403: 校驗碼無效]";
      SoundEngine.playGlitchNoise(0.12);
      return;
    }

    // 情境 A：Origin Route Day 7 三步驟儀式（第 3 步輸入 470918）
    if (gameState.isOriginRoute && gameState.day === 7 && gameState.originRitual) {
      if (code === "470918") {
        gameState.originRitual.step3Code = true;
        SoundEngine.playConfirmPing();
        fb.className = "term-code-feedback is-ok";
        fb.textContent = "[ACCEPTED] 跨周目總密鑰 470918 校驗通過。";
        syncOriginRitualBar();
        saveGame();
        renderAnomalyTerminal();
      } else {
        fb.className = "term-code-feedback is-err";
        fb.textContent = "[ERR_403: 校驗碼無效]";
        SoundEngine.playGlitchNoise(0.14);
      }
      return;
    }

    // 情境 B：Day 5 若正處於紅色故事鎖，直接嘗試碎鎖
    if (
      gameState.activeStoryLock &&
      !(gameState.storyLockTriggered && gameState.storyLockTriggered[gameState.activeStoryLock] === "unlocked") &&
      !(metaState.unlockedStoryLocks && metaState.unlockedStoryLocks[gameState.activeStoryLock])
    ) {
      const lockObj = DATA.storyLocks && DATA.storyLocks[gameState.activeStoryLock];
      if (lockObj && lockObj.acceptedCodes.includes(code)) {
        attemptUnlockStoryLock(gameState.activeStoryLock, code);
        inp.value = "";
        fb.className = "term-code-feedback is-ok";
        fb.textContent = `[UNLOCKED] 紅鎖已碎裂（代碼：${code}）`;
        return;
      }
    }

    // 情境 C：Day 4–6 常規周目跨時間線密碼門
    if (gameState.day < 4 || gameState.day > 6 || gameState.isOriginRoute) {
      fb.className = "term-code-feedback is-err";
      fb.textContent = "[ERR_403: 校驗碼無效]";
      SoundEngine.playGlitchNoise(0.12);
      return;
    }

    const validCodes = ["47", "09", "18", "470918"];
    if (!validCodes.includes(code)) {
      fb.className = "term-code-feedback is-err";
      fb.textContent = "[ERR_403: 校驗碼無效]";
      SoundEngine.playGlitchNoise(0.14);
      return;
    }

    if (Array.isArray(gameState.usedTemporalCodes) && gameState.usedTemporalCodes.includes(code)) {
      fb.className = "term-code-feedback is-ok";
      fb.textContent = `[SYNCED] 驗證碼 ${code} 已寫入本局緩衝區。`;
      return;
    }

    // 觸發 5 秒極致靜默演出（暫停底噪與心跳、逐秒倒數與微震）
    inp.value = "";
    inp.disabled = true;
    if ($("btn-submit-term-code")) $("btn-submit-term-code").disabled = true;
    let freezeSec = 5;
    fb.className = "term-code-feedback is-freeze";
    fb.textContent = "[CARRIER_FREEZE // 00:05] 載波絕對靜默中……";

    SoundEngine.setAmbient("off");
    SoundEngine.stopHeartbeat();
    const device = $("phone-device");
    if (device) {
      device.classList.remove("phone-vibrate");
      void device.offsetWidth;
      device.classList.add("phone-vibrate");
    }

    const freezeInterval = scheduleRunInterval(() => {
      freezeSec = Math.max(0, freezeSec - 1);
      if (fb && fb.classList.contains("is-freeze")) {
        fb.textContent = `[CARRIER_FREEZE // 00:0${freezeSec}] 載波絕對靜默中……`;
      }
      if (freezeSec <= 0) {
        cancelRunTimer(freezeInterval);
      }
    }, 1000);
    activeTemporalTimers.push(freezeInterval);

    const t = scheduleRunTimer(() => {
      cancelRunTimer(freezeInterval);
      if (device) device.classList.remove("phone-vibrate");
      inp.disabled = false;
      if ($("btn-submit-term-code")) $("btn-submit-term-code").disabled = false;
      if (!gameState) return;

      if (!Array.isArray(gameState.usedTemporalCodes)) gameState.usedTemporalCodes = [];
      gameState.usedTemporalCodes.push(code);
      gameState.flags.temporalCodeAdvantage = true;
      if (code === "470918") gameState.flags.temporalFullCodeUsed = true;

      const id = gameState.truth.contactIdentity;
      const confCfg = DATA.temporalCodeConfessions || {};
      const byId = confCfg.byIdentity && confCfg.byIdentity[id];
      const shockMsg = confCfg.universalShock || "「……等一下。這組驗證碼理論上 72 小時後才會由系統生成。你根本不可能知道。……你到底已經死過、重來幾次了？」";
      const replyMsg = byId ? (code === "470918" ? byId.full : byId.shard) : "";

      pushMessage("unknown", { sender: "incoming", text: fmt(shockMsg), time: gameState.currentTime || "03:00" });
      if (replyMsg) {
        pushMessage("unknown", { sender: "incoming", text: fmt(replyMsg), time: gameState.currentTime || "03:00" });
      }
      gameState.terminalLogs.push(`[OVERRIDE] CROSS-LOOP VERIFICATION ACCEPTED :: CODE=${code}`);
      addClue(
        `clue_temporal_${code}`,
        `跨時間線驗證碼 ${code} 破譯結果`,
        `${shockMsg}\n${replyMsg}`
      );
      SoundEngine.playMsgUnknown();
      fb.className = "term-code-feedback is-ok";
      fb.textContent = `[ACCEPTED] ${code} 已壓制訊號來源——前往『訊息』查看對方的動搖。`;
      showToast("跨時間線驗證通過", "未知聯絡人似乎被這組未來的代碼徹底震懾了。", true);
      if (gameState.day >= 5 || isNightPhase(gameState)) {
        SoundEngine.setAmbient("night0300", gameState.anomalyLevel);
      }
      if (currentChatId === "unknown") {
        renderChatMessages("unknown");
        scrollChatToBottom();
      }
      saveGame();
      renderAnomalyTerminal();
      renderHomeBadges();
    }, 5000);
    activeTemporalTimers.push(t);
  }

  function syncOriginRitualBar() {
    const bar = $("origin-ritual-bar");
    if (!bar) return;
    if (!gameState || !gameState.isOriginRoute || gameState.day !== 7 || !gameState.originRitual || gameState.phase === "ending") {
      bar.classList.add("hidden");
      return;
    }
    const r = gameState.originRitual;
    bar.classList.remove("hidden");
    const timerEl = $("ritual-timer-text");
    if (timerEl) timerEl.textContent = `00:${String(clamp(r.secondsLeft, 0, 30)).padStart(2, "0")}`;
    const s1 = $("ritual-step-1");
    const s2 = $("ritual-step-2");
    const s3 = $("ritual-step-3");
    if (s1) s1.classList.toggle("done", Boolean(r.step1Name));
    if (s2) s2.classList.toggle("done", Boolean(r.step2Photo));
    if (s3) s3.classList.toggle("done", Boolean(r.step3Code));
  }

  function startOriginRitualTimer() {
    if (originRitualInterval) {
      cancelRunTimer(originRitualInterval);
      originRitualInterval = null;
    }
    if (!gameState || !gameState.isOriginRoute || gameState.day !== 7 || !gameState.originRitual) return;
    syncOriginRitualBar();

    originRitualInterval = scheduleRunInterval(() => {
      if (!gameState || !gameState.isOriginRoute || gameState.day !== 7 || !gameState.originRitual || gameState.phase === "ending") {
        cancelRunTimer(originRitualInterval);
        originRitualInterval = null;
        return;
      }
      const r = gameState.originRitual;
      if (r.step1Name && r.step2Photo && r.step3Code) {
        const timerEl = $("ritual-timer-text");
        if (timerEl) timerEl.textContent = "READY";
        return;
      }
      r.secondsLeft = (typeof r.secondsLeft === "number" ? r.secondsLeft : 30) - 1;
      if (r.secondsLeft <= 0) {
        r.secondsLeft = 30;
        triggerGlitchBurst(true);
        showToast("緩衝即將崩潰，重新同步！", "請依序鎖定【備忘錄：沈序】、【相簿：GATE-09】與【終端：470918】", true);
      }
      syncOriginRitualBar();
    }, 1000);
  }

  function playDawn0301Sequence(ending, decisionId) {
    if (originRitualInterval) {
      cancelRunTimer(originRitualInterval);
      originRitualInterval = null;
    }
    const bar = $("origin-ritual-bar");
    if (bar) bar.classList.add("hidden");

    SoundEngine.stopHeartbeat();
    SoundEngine.setAmbient("off");

    document.body.classList.remove("theme-0300", "theme-corrupted");
    document.body.classList.add("theme-day");
    showScreen("screen-home");

    const tChord = scheduleRunTimer(() => {
      SoundEngine.playDawnChord();
    }, 280);

    const t1 = scheduleRunTimer(() => {
      const stEl = $("status-time");
      if (stEl) {
        stEl.textContent = "03:01";
        stEl.classList.add("dawn-shift");
      }
      const sdEl = $("status-date");
      if (sdEl) sdEl.textContent = "12/10";
      const hdEl = $("home-day-label");
      if (hdEl) hdEl.textContent = "2026/12/10 ・ 03:01 破曉";
      const icon0300 = $("app-icon-0300");
      if (icon0300 && !icon0300.classList.contains("hidden")) {
        icon0300.classList.add("icon-dissolving");
      }
    }, 520);

    const t2 = scheduleRunTimer(() => {
      if (!gameState) return;
      gameState.dawnIconDissolved = true;
      gameState.anomalyAppUnlocked = false;
      gameState.app0300Unlocked = false;
      const stEl = $("status-time");
      if (stEl) stEl.classList.remove("dawn-shift");
      const icon0300 = $("app-icon-0300");
      if (icon0300) {
        icon0300.classList.remove("icon-dissolving");
        icon0300.classList.add("hidden");
      }
      presentEnding(ending, decisionId);
    }, 2350);
    activeTemporalTimers.push(tChord, t1, t2);
  }

  function recordFlowchartNode(nodeKey) {
    if (!nodeKey) return;
    if (!metaState.flowchartNodes || typeof metaState.flowchartNodes !== "object") {
      metaState.flowchartNodes = {};
    }
    if (!metaState.flowchartNodes[nodeKey]) {
      metaState.flowchartNodes[nodeKey] = true;
      saveMeta(metaState);
    }
  }

  function compressStateForSnapshot(state) {
    const clone = JSON.parse(JSON.stringify(state));
    if (clone && clone.chats && typeof clone.chats === "object") {
      Object.values(clone.chats).forEach((c) => {
        if (!c || typeof c !== "object") return;
        if (Array.isArray(c.sceneQueue)) {
          c.sceneQueue.forEach((sq) => {
            if (sq && typeof sq === "object") delete sq._unreadCounted;
          });
        }
        if (Array.isArray(c.messages) && c.messages.length > 48) {
          c.messages = c.messages.slice(-48);
        }
      });
    }
    if (clone && Array.isArray(clone.terminalLogs) && clone.terminalLogs.length > 40) {
      clone.terminalLogs = clone.terminalLogs.slice(-40);
    }
    return clone;
  }

  function recordFlowchartSnapshot(nodeKey, label) {
    recordFlowchartNode(nodeKey);
    if (!gameState || gameState.phase === "ending") return;
    try {
      if (!Array.isArray(metaState.flowchartSnapshots)) metaState.flowchartSnapshots = [];
      const arcObj = DATA.storyArcs[gameState.truth.storyArc];
      const snap = {
        id: `snap_${nodeKey}_${gameState.seedId || "run"}`,
        nodeKey,
        label,
        day: gameState.day,
        phase: gameState.phase,
        timeline: gameState.timeline,
        arcId: gameState.truth.storyArc,
        arcTitle: arcObj ? arcObj.title : gameState.truth.storyArc,
        isOriginRoute: Boolean(gameState.isOriginRoute),
        savedAt: Date.now(),
        state: compressStateForSnapshot(gameState)
      };
      const existingIdx = metaState.flowchartSnapshots.findIndex((s) => s.id === snap.id);
      if (existingIdx >= 0) {
        metaState.flowchartSnapshots.splice(existingIdx, 1);
      }
      metaState.flowchartSnapshots.push(snap);
      if (metaState.flowchartSnapshots.length > 20) {
        metaState.flowchartSnapshots = metaState.flowchartSnapshots.slice(-20);
      }
      saveMeta(metaState);
    } catch (_) {}
  }

  function jumpToFlowchartSnapshot(snapId) {
    const snaps = Array.isArray(metaState.flowchartSnapshots) ? metaState.flowchartSnapshots : [];
    const snap = snaps.find((s) => s.id === snapId);
    if (!snap || !snap.state) return;

    const result = restoreLoadedRunState(snap.state, {
      trackDay6Retry: Boolean(snap.state && snap.state.day >= 6),
      closeArchive: true
    });
    if (!result) return;
    showToast("時間軸節點回溯完成", `已跳回：${snap.label}（${snap.timeline}）`, true);
  }

  function attemptUnlockStoryLock(lockId, rawCode) {
    if (!gameState || !DATA.storyLocks || !DATA.storyLocks[lockId]) return false;
    const lock = DATA.storyLocks[lockId];
    const code = normalizeTemporalCode(rawCode);
    const hasShardsAuto = rawCode === "__AUTO_SHARDS__" && lock.requiredShards.every((s) => (metaState.discoveredShards || []).includes(s));
    const codeOk = lock.acceptedCodes.includes(code);
    if (!hasShardsAuto && !codeOk) {
      showToast("故事鎖拒絕存取", "金鑰尚未匹配，請於其他時間線取得關鍵密碼碎片。", true);
      SoundEngine.playGlitchNoise(0.15);
      return false;
    }

    SoundEngine.playGlassShatter();
    triggerGlitchBurst(false);
    const card = document.querySelector(`[data-story-lock="${lockId}"]`);
    if (card) card.classList.add("shattering");

    if (!metaState.unlockedStoryLocks) metaState.unlockedStoryLocks = { lockA: false, lockB: false };
    metaState.unlockedStoryLocks[lockId] = true;
    if (!metaState.discoveredSins || typeof metaState.discoveredSins !== "object") metaState.discoveredSins = {};
    if (lockId === "lockA") {
      metaState.discoveredSins.xu_jiayan = true;
      metaState.discoveredSins.reporter_song = true;
    } else if (lockId === "lockB") {
      metaState.discoveredSins.dr_gu = true;
    }
    saveMeta(metaState);

    if (!gameState.storyLockTriggered) gameState.storyLockTriggered = {};
    gameState.storyLockTriggered[lockId] = "unlocked";
    recordFlowchartNode(`lock_${lockId}`);
    addClue(`clue_storylock_${lockId}`, lock.unlockClueTitle, lock.unlockClueText);
    if (lockId === "lockA") {
      gameState.fieldEvidence = true;
      gameState.terminalLogs.push("[UNLOCK] STORY_LOCK_A SHATTERED // 1209 BOOT ORDER EXTRACTED");
    } else if (lockId === "lockB") {
      if (gameState.npcs && gameState.npcs.dr_gu) {
        gameState.npcs.dr_gu.trust = clamp(gameState.npcs.dr_gu.trust + 12, 0, 100);
      }
      gameState.terminalLogs.push("[UNLOCK] STORY_LOCK_B SHATTERED // ST_ANN_402 RECORD EXTRACTED");
    }
    pushMessage("unknown", { sender: "incoming", text: fmt(lock.unlockDialogue), time: gameState.currentTime || "03:00" });
    showToast("STORY LOCK 已碎裂！", lock.unlockClueTitle, true);
    saveGame();

    scheduleRunTimer(() => {
      if (currentChatId === "unknown") renderChatMessages("unknown");
      if ($("app-anomaly") && $("app-anomaly").classList.contains("active")) renderAnomalyTerminal();
      const archOv = $("archive-modal-overlay");
      if (archOv && !archOv.classList.contains("hidden") && activeArchiveTab === "flowchart") {
        openArchiveModal("flowchart");
      }
    }, 480);
    return true;
  }

  function renderFlowchartTab() {
    const nodes = metaState.flowchartNodes || {};
    const locks = metaState.unlockedStoryLocks || {};
    const snaps = Array.isArray(metaState.flowchartSnapshots) ? metaState.flowchartSnapshots.slice().reverse() : [];
    const officialSeen = Array.isArray(metaState.completedEndings) ? metaState.completedEndings.filter(isOfficialEndingId) : [];
    const curDay = gameState ? gameState.day : null;
    const curTl = gameState ? gameState.timeline : null;
    const curOrigin = Boolean(gameState && gameState.isOriginRoute);

    const latestSnapByKey = {};
    (metaState.flowchartSnapshots || []).forEach((s) => {
      if (s && s.nodeKey && s.id) latestSnapByKey[s.nodeKey] = s.id;
    });

    const nodeCls = (key, isCur) => {
      const visited = Boolean(nodes[key]);
      return `fc-svg-node${visited ? " lit" : ""}${isCur ? " current" : ""}${latestSnapByKey[key] ? " clickable" : ""}`;
    };
    const snapAttr = (key) => latestSnapByKey[key] ? ` data-jump-snap="${latestSnapByKey[key]}"` : "";

    const t0Lit = Boolean(nodes.tl_T0);
    const t1Lit = Boolean(nodes.tl_T1);
    const t2Lit = Boolean(nodes.tl_T2);
    const d1Lit = Boolean(nodes.d1);
    const d2Lit = Boolean(nodes.d2);
    const d3Lit = Boolean(nodes.d3_pre);
    const d4Lit = Boolean(nodes.d4);
    const d5Lit = Boolean(nodes.d5_night);
    const d6Lit = Boolean(nodes.d6_night);
    const origLit = Boolean(nodes.origin_00 || metaState.originRouteCompleted);
    const endLit = officialSeen.length > 0;
    const lockAEdge = locks.lockA ? "fc-edge lit-green" : "fc-edge lit-red";
    const lockBEdge = locks.lockB ? "fc-edge lit-green" : "fc-edge lit-red";

    const neuralSvg = `
      <div class="fc-neural-canvas">
        <svg class="fc-svg" viewBox="0 0 360 192" role="img" aria-label="時間軸神經網絡分歧圖">
          <!-- 主幹連線 -->
          <path class="fc-edge${d1Lit && d2Lit ? " lit" : ""}" d="M 38 42 L 96 42" />
          <path class="fc-edge${d2Lit && d3Lit ? " lit" : ""}" d="M 116 42 L 166 42" />
          <!-- 三向 T0/T1/T2 分歧 -->
          <path class="fc-edge${d3Lit && t0Lit ? " lit" : ""}" d="M 184 42 C 204 42, 206 18, 232 18" />
          <path class="fc-edge${d3Lit && t1Lit ? " lit" : ""}" d="M 184 42 L 232 42" />
          <path class="fc-edge${d3Lit && t2Lit ? " lit" : ""}" d="M 184 42 C 204 42, 206 66, 232 66" />
          <!-- 匯流至 D4 -> D5 -> D6 -> 14 結局 -->
          <path class="fc-edge${t0Lit && d4Lit ? " lit" : ""}" d="M 262 18 C 282 18, 282 42, 302 42" />
          <path class="fc-edge${t1Lit && d4Lit ? " lit" : ""}" d="M 262 42 L 302 42" />
          <path class="fc-edge${t2Lit && d4Lit ? " lit" : ""}" d="M 262 66 C 282 66, 282 42, 302 42" />
          <path class="fc-edge${d4Lit && d5Lit ? " lit" : ""}" d="M 318 48 L 318 106 L 106 106" />
          <path class="fc-edge${d5Lit && d6Lit ? " lit" : ""}" d="M 106 106 L 198 106" />
          <path class="fc-edge${d6Lit && endLit ? " lit" : ""}" d="M 216 106 L 306 106" />
          <!-- 紅色故事鎖支線 -->
          <path class="${lockAEdge}" d="M 96 114 L 72 146" />
          <path class="${lockBEdge}" d="M 116 114 L 154 146" />
          <!-- 終極線 ATTEMPT #00 -->
          <path class="fc-edge${origLit ? " lit-gold" : " dashed"}" d="M 198 114 C 198 148, 238 158, 268 158" />
          <path class="fc-edge${officialSeen.includes("ending_dawn_0301") || officialSeen.includes("ending_new_keeper") ? " lit-gold" : " dashed"}" d="M 294 158 C 316 158, 322 140, 322 118" />

          <!-- 節點 -->
          <g class="${nodeCls("d1", curDay === 1 && !curOrigin)}"${snapAttr("d1")}>
            <circle cx="28" cy="42" r="10" /><text x="28" y="45" text-anchor="middle">D1</text>
            <text class="fc-svg-sub" x="28" y="64" text-anchor="middle">甦醒</text>
          </g>
          <g class="${nodeCls("d2", curDay === 2 && !curOrigin)}"${snapAttr("d2")}>
            <circle cx="106" cy="42" r="10" /><text x="106" y="45" text-anchor="middle">D2</text>
            <text class="fc-svg-sub" x="106" y="64" text-anchor="middle">預言</text>
          </g>
          <g class="${nodeCls("d3_pre", curDay === 3 && !curOrigin)}"${snapAttr("d3_pre")}>
            <circle cx="176" cy="42" r="10" /><text x="176" y="45" text-anchor="middle">D3</text>
            <text class="fc-svg-sub" x="176" y="64" text-anchor="middle">蝴蝶</text>
          </g>

          <g class="fc-svg-node${t0Lit ? " lit" : ""}${curTl === "T0" ? " current" : ""}">
            <rect x="232" y="10" width="30" height="16" rx="5" /><text x="247" y="21" text-anchor="middle">T0</text>
          </g>
          <g class="fc-svg-node${t1Lit ? " lit" : ""}${curTl === "T1" ? " current" : ""}">
            <rect x="232" y="34" width="30" height="16" rx="5" /><text x="247" y="45" text-anchor="middle">T1</text>
          </g>
          <g class="fc-svg-node${t2Lit ? " lit" : ""}${curTl === "T2" ? " current" : ""}">
            <rect x="232" y="58" width="30" height="16" rx="5" /><text x="247" y="69" text-anchor="middle">T2</text>
          </g>

          <g class="${nodeCls("d4", curDay === 4 && !curOrigin)}"${snapAttr("d4")}>
            <circle cx="316" cy="42" r="11" /><text x="316" y="45" text-anchor="middle">D4</text>
            <text class="fc-svg-sub" x="316" y="64" text-anchor="middle">03:00</text>
          </g>

          <g class="${nodeCls("d5_night", curDay === 5 && !curOrigin)}"${snapAttr("d5_night")}>
            <circle cx="106" cy="106" r="11" /><text x="106" y="109" text-anchor="middle">D5</text>
            <text class="fc-svg-sub" x="106" y="90" text-anchor="middle">劫持</text>
          </g>
          <g class="${nodeCls("d6_night", curDay === 6 && !curOrigin)}"${snapAttr("d6_night")}>
            <circle cx="206" cy="106" r="11" /><text x="206" y="109" text-anchor="middle">D6</text>
            <text class="fc-svg-sub" x="206" y="90" text-anchor="middle">對質</text>
          </g>
          <g class="fc-svg-node${endLit ? " lit-gold-node" : ""}">
            <rect x="296" y="93" width="52" height="26" rx="7" /><text x="322" y="105" text-anchor="middle">${officialSeen.length}/14</text>
            <text class="fc-svg-sub" x="322" y="115" text-anchor="middle">END</text>
          </g>

          <g class="fc-svg-node ${locks.lockA ? "broken" : "locked"}">
            <rect x="28" y="146" width="84" height="26" rx="6" />
            <text x="70" y="162" text-anchor="middle">${locks.lockA ? "🔓 鎖A:47" : "🔒 鎖A [47]"}</text>
          </g>
          <g class="fc-svg-node ${locks.lockB ? "broken" : "locked"}">
            <rect x="118" y="146" width="90" height="26" rx="6" />
            <text x="163" y="162" text-anchor="middle">${locks.lockB ? "🔓 鎖B:09+18" : "🔒 鎖B [09+18]"}</text>
          </g>
          <g class="fc-svg-node${origLit ? " lit-gold-node" : ""}${curOrigin ? " current" : ""}${latestSnapByKey.origin_d6 ? " clickable" : ""}"${snapAttr("origin_d6")}>
            <rect x="220" y="146" width="76" height="26" rx="6" />
            <text x="258" y="162" text-anchor="middle">#00 沈序</text>
          </g>
        </svg>
        <div class="fc-legend">
          <span>● 青：已訪</span>
          <span>● 金：當前 / 零點</span>
          <span>● 紅：未解故事鎖</span>
          <span>● 綠：已碎鎖</span>
        </div>
      </div>
    `;

    const lockAHtml = `<span class="fc-node ${locks.lockA ? "lock-broken" : "has-lock"}">${locks.lockA ? "🔓 紅鎖 A：已碎鎖（47）" : "🔒 紅鎖 A：內部封存庫 [需 47]"}</span>`;
    const lockBHtml = `<span class="fc-node ${locks.lockB ? "lock-broken" : "has-lock"}">${locks.lockB ? "🔓 紅鎖 B：已碎鎖（09+18）" : "🔒 紅鎖 B：402 病歷 [需 09+18]"}</span>`;

    const arcsHtml = Object.values(DATA.storyArcs || {}).map((a) => {
      const seen = Boolean(nodes[`arc_${a.id}`]);
      return `<span class="fc-node ${seen ? "visited" : ""}">${seen ? "✔" : "□"} ${a.title.replace(/（.*?）/g, "")}</span>`;
    }).join("");

    const endingsGrid = (DATA.endings || []).map((e) => {
      const lit = officialSeen.includes(e.id);
      return `<div class="fc-ending-chip ${lit ? "lit" : ""}">${lit ? "● " + e.title : "🔒 " + e.code}</div>`;
    }).join("");

    const snapsHtml = snaps.length
      ? snaps.map((s) => `
          <button type="button" class="fc-snap-card" data-jump-snap="${s.id}">
            <span>
              <strong>${s.label}</strong>
              <br><span class="fc-snap-meta">${s.isOriginRoute ? "ATTEMPT #00" : s.arcTitle} ・ ${s.timeline}</span>
            </span>
            <span class="fc-snap-meta">空降回溯 ↺</span>
          </button>
        `).join("")
      : `<div class="puzzle-frag-item locked">尚未記錄時間軸節點快照。遊玩推進至 Day 2 起將自動記錄可跳躍分歧點。</div>`;

    return `
      <div class="flowchart-wrap">
        <div class="flowchart-track">
          <div class="fc-row-title">NEURAL TOPOLOGY // 點擊已訪節點可直接回溯</div>
          ${neuralSvg}
        </div>
        <div class="flowchart-track">
          <div class="fc-row-title">STORY LOCKS // 跨線紅色故事鎖</div>
          <div class="fc-chain">${lockAHtml}${lockBHtml}</div>
        </div>
        <div class="flowchart-track">
          <div class="fc-row-title">WORLD ARCS // 八大主線事件覆蓋</div>
          <div class="fc-chain">${arcsHtml}</div>
        </div>
        <div class="flowchart-track">
          <div class="fc-row-title">CONVERGENCE // 14 結局末端節點（${officialSeen.length} / 14）</div>
          <div class="fc-ending-grid">${endingsGrid}</div>
        </div>
        <div class="flowchart-track">
          <div class="fc-row-title">JUMP NODES // 已訪分歧快照（上限保留 20 筆）</div>
          <div>${snapsHtml}</div>
        </div>
      </div>
    `;
  }

  function maybePlayRevelationDraft(chatId) {
    if (!gameState || !gameState.revelationMode || gameState.isOriginRoute) return;
    if (!ALL_NPC_IDS.includes(chatId) || gameState.day > 5) return;
    const key = `${chatId}_d${gameState.day}`;
    if (!gameState.revelationShownKeys) gameState.revelationShownKeys = {};
    if (gameState.revelationShownKeys[key]) return;
    const pool = DATA.revelationDrafts && DATA.revelationDrafts[chatId];
    const chat = gameState.chats[chatId];
    if (!pool || !pool.length || !chat || !chat.messages.length) return;

    gameState.revelationShownKeys[key] = true;
    if (!metaState.discoveredSins) metaState.discoveredSins = {};
    metaState.discoveredSins[chatId] = true;
    saveMeta(metaState);
    saveGame();

    const tierIdx = gameState.day <= 2 ? 0 : (gameState.day <= 4 ? 1 : 2);
    const draftText = pool[Math.min(tierIdx, pool.length - 1)];
    const persistShadow = () => {
      const incomingMsgs = (chat.messages || []).filter((m) => m.sender === "incoming");
      const lastIn = incomingMsgs[incomingMsgs.length - 1] || chat.messages[chat.messages.length - 1];
      if (lastIn && !lastIn.revelationShadow) {
        lastIn.revelationShadow = draftText;
        saveGame();
      }
    };

    const box = $("chat-messages");
    if (!box) {
      persistShadow();
      return;
    }

    const row = document.createElement("div");
    row.className = "msg-row revelation-draft-row";
    const bubble = document.createElement("div");
    bubble.className = "msg-revelation-draft";
    bubble.textContent = draftText;
    row.appendChild(bubble);
    box.appendChild(row);
    box.scrollTop = box.scrollHeight;

    const t1 = scheduleRunTimer(() => {
      if (currentChatId !== chatId) {
        persistShadow();
        return;
      }
      bubble.classList.add("retracting");
      const t2 = scheduleRunTimer(() => {
        if (row.parentNode) row.remove();
        persistShadow();
        if (currentChatId === chatId) renderChatMessages(chatId);
      }, 380);
      activeRevelationTimers.push(t2);
    }, 1800);
    activeRevelationTimers.push(t1);
  }

  /* ========================================================================
     22. 事件綁定與啟動入口
     ======================================================================== */
  function bindUIEvents() {
    // 隨機生成背景（性別固定為男性）
    $("btn-random-init").addEventListener("click", () => {
      SoundEngine.unlock();
      SoundEngine.playTypingTick();
      $("input-player-name").value = pickRandom(DATA.meta.randomNames);
      $("input-player-gender").value = "male";
      $("input-player-city").value = pickRandom(Object.keys(DATA.meta.cities));
      $("input-player-job").value = pickRandom(Object.keys(DATA.meta.jobs));
      $("input-player-rel").value = pickRandom(["single", "ambiguous", "dating", "breakup"]);
    });

    // 點擊「開始連線」時靜默喚醒 AudioContext（不改變音效播放機制）
    $("init-form").addEventListener("submit", (e) => {
      e.preventDefault();
      SoundEngine.unlock();
      SoundEngine.playTypingTick();

      const revSel = $("input-revelation-mode");
      const revOn = Boolean(canUseRevelationMode() && ((revSel && revSel.value === "on") || metaState.revelationMode));
      if (revSel && canUseRevelationMode()) {
        metaState.revelationMode = revSel.value === "on";
        saveMeta(metaState);
      }

      const playerConfig = {
        name: ($("input-player-name").value || "").trim() || "林澄",
        gender: "male",
        city: $("input-player-city").value,
        job: $("input-player-job").value,
        relationship: $("input-player-rel").value,
        viewMode: $("input-view-mode").value,
        revelationMode: canUseRevelationMode() ? (revSel ? revSel.value === "on" : revOn) : false
      };

      clearAllRunTimers();
      gameState = createNewGameState(playerConfig);
      syncRevelationUI();
      if (gameState.revelationMode) {
        scheduleRunTimer(() => showRevelationFlashHint(), 900);
      }
      startDay1Night();
    });

    $("btn-continue-save").addEventListener("click", () => {
      SoundEngine.unlock();
      SoundEngine.playTypingTick();
      const saved = loadSavedGame();
      if (!saved) return;
      const res = restoreLoadedRunState(saved);
      if (res && res.mode === "home") {
        checkAntiRefreshGrudge();
      }
    });

    document.querySelectorAll("[data-app]").forEach((btn) => {
      btn.addEventListener("click", () => openApp(btn.dataset.app));
    });

    // 03:00 App 無法刪除提示（長按觸發後攔截合成 click，避免誤開啟終端機）
    const anomalyIcon = $("app-icon-0300");
    let pressTimer = null;
    let longPressTriggered = false;
    let longPressResetTimer = null;
    const showUnremovable = (ev) => {
      if (ev) ev.preventDefault();
      anomalyIcon.classList.remove("shake-denied");
      void anomalyIcon.offsetWidth;
      anomalyIcon.classList.add("shake-denied");
      SoundEngine.playGlitchNoise(0.16);
      const modalCfg = DATA.days[4].daytime.unremovableModal;
      showSysModal({
        title: modalCfg.title,
        body: modalCfg.body,
        danger: true,
        buttons: [{ label: "確定" }]
      });
    };
    anomalyIcon.addEventListener("click", (ev) => {
      if (longPressTriggered) {
        longPressTriggered = false;
        if (longPressResetTimer) {
          clearTimeout(longPressResetTimer);
          longPressResetTimer = null;
        }
        ev.preventDefault();
        ev.stopImmediatePropagation();
      }
    }, true);
    anomalyIcon.addEventListener("contextmenu", showUnremovable);
    anomalyIcon.addEventListener("pointerdown", () => {
      if (longPressResetTimer) {
        clearTimeout(longPressResetTimer);
        longPressResetTimer = null;
      }
      longPressTriggered = false;
      pressTimer = setTimeout(() => {
        longPressTriggered = true;
        showUnremovable();
      }, 650);
    });
    ["pointerup", "pointerleave", "pointercancel"].forEach((evt) => {
      anomalyIcon.addEventListener(evt, () => {
        if (pressTimer) {
          clearTimeout(pressTimer);
          pressTimer = null;
        }
        if (longPressTriggered) {
          if (longPressResetTimer) clearTimeout(longPressResetTimer);
          longPressResetTimer = setTimeout(() => {
            longPressTriggered = false;
            longPressResetTimer = null;
          }, 600);
        }
      });
    });

    document.querySelectorAll(".btn-back-home").forEach((btn) => {
      btn.addEventListener("click", () => {
        SoundEngine.playTypingTick();
        currentChatId = null;
        syncTypingIndicatorForCurrentChat();
        showScreen("screen-home");
      });
    });
    $("btn-back-msg-list").addEventListener("click", () => {
      SoundEngine.playTypingTick();
      renderMessagesList();
    });

    $("btn-advance-time").addEventListener("click", advanceToNextStage);
    const pendingQuotaBanner = $("pending-quota-banner");
    if (pendingQuotaBanner) {
      pendingQuotaBanner.addEventListener("click", () => {
        SoundEngine.playTypingTick();
        reopenPendingQuotaModal();
      });
    }

    // 相簿分頁與燈箱
    document.querySelectorAll("[data-gallery-filter]").forEach((tab) => {
      tab.addEventListener("click", () => {
        SoundEngine.playTypingTick();
        document.querySelectorAll("[data-gallery-filter]").forEach((t) => t.classList.remove("active"));
        tab.classList.add("active");
        currentGalleryFilter = tab.dataset.galleryFilter;
        renderGallery();
      });
    });
    $("btn-close-lightbox").addEventListener("click", () => {
      SoundEngine.playTypingTick();
      closeLightbox();
    });
    const btnPhotoExif = $("btn-photo-exif");
    if (btnPhotoExif) {
      btnPhotoExif.addEventListener("click", () => {
        const photo = gameState && gameState.photos.find((p) => p.id === currentLightboxPhotoId);
        if (!photo) return;
        const panel = $("lightbox-exif-panel");
        const willExpand = Boolean(panel && panel.classList.contains("hidden"));
        if (willExpand && photo.category === "anomaly") {
          if (!Array.isArray(gameState.inspectedExifPhotos)) gameState.inspectedExifPhotos = [];
          if (!gameState.inspectedExifPhotos.includes(photo.id)) {
            gameState.inspectedExifPhotos.push(photo.id);
            const exif = buildPhotoExifData(photo);
            SoundEngine.playConfirmPing();
            addClue(`clue_exif_${photo.id}`, `EXIF 詳情：${photo.title}`, exif.memoSummary);
            if (!Array.isArray(gameState.photoBreakthroughs)) gameState.photoBreakthroughs = [];
            gameState.photoBreakthroughs.push(`查閱異常相片 EXIF：${photo.title}（已記進備忘錄，轉傳對口專家核實可解鎖破局與減免）`);
            saveGame();
          } else {
            SoundEngine.playTypingTick();
          }
        } else {
          SoundEngine.playTypingTick();
        }
        renderLightboxExifPanel(photo, willExpand);
      });
    }
    const btnForwardPhoto = $("btn-forward-photo");
    if (btnForwardPhoto) {
      btnForwardPhoto.addEventListener("click", () => {
        const photo = gameState && gameState.photos.find((p) => p.id === currentLightboxPhotoId);
        if (!photo) return;
        SoundEngine.playTypingTick();
        openPhotoForwardPicker(photo);
      });
    }
    $("btn-inspect-photo").addEventListener("click", () => {
      const photo = gameState && gameState.photos.find((p) => p.id === currentLightboxPhotoId);
      if (!photo) return;
      const hs = getPhotoHotspotSpec(photo);
      if (!hs || isPhotoHotspotFound(photo)) {
        triggerLightboxGlitch();
        openPhotoInspectResultModal(photo);
        return;
      }
      SoundEngine.playTypingTick();
      if (hotspotSearchActive) {
        exitHotspotSearchMode();
      } else {
        enterHotspotSearchMode(photo);
      }
    });

    document.querySelectorAll("[data-feed-tab]").forEach((tab) => {
      tab.addEventListener("click", () => {
        SoundEngine.playTypingTick();
        document.querySelectorAll("[data-feed-tab]").forEach((t) => t.classList.remove("active"));
        tab.classList.add("active");
        const key = tab.dataset.feedTab;
        $("panel-feed-social").classList.toggle("active", key === "social");
        $("panel-feed-news").classList.toggle("active", key === "news");
      });
    });

    document.querySelectorAll("[data-finance-tab]").forEach((tab) => {
      tab.addEventListener("click", () => {
        SoundEngine.playTypingTick();
        document.querySelectorAll("[data-finance-tab]").forEach((t) => t.classList.remove("active"));
        tab.classList.add("active");
        const key = tab.dataset.financeTab;
        $("panel-bank").classList.toggle("active", key === "bank");
        $("panel-calendar").classList.toggle("active", key === "calendar");
      });
    });

    document.querySelectorAll("[data-notes-tab]").forEach((tab) => {
      tab.addEventListener("click", () => {
        SoundEngine.playTypingTick();
        document.querySelectorAll("[data-notes-tab]").forEach((t) => t.classList.remove("active"));
        tab.classList.add("active");
        const key = tab.dataset.notesTab;
        $("panel-notes-predictions").classList.toggle("active", key === "predictions");
        $("panel-notes-timelines").classList.toggle("active", key === "timelines");
        $("panel-notes-profiles").classList.toggle("active", key === "profiles");
      });
    });

    $("btn-toggle-ending-report").addEventListener("click", () => {
      SoundEngine.playTypingTick();
      $("ending-report").classList.toggle("hidden");
    });
    const btnEndingArchive = $("btn-ending-open-archive");
    if (btnEndingArchive) {
      btnEndingArchive.addEventListener("click", () => {
        SoundEngine.playTypingTick();
        openArchiveModal();
      });
    }
    $("btn-next-loop").addEventListener("click", () => {
      SoundEngine.playTypingTick();
      localStorage.removeItem(LS_SAVE_KEY);
      localStorage.removeItem(LEGACY_SAVE_KEY);
      try { sessionStorage.removeItem(SS_ACTIVE_0300_KEY); } catch (_) {}
      resetToInitScreen();
    });

    $("btn-toggle-audio").addEventListener("click", () => {
      SoundEngine.unlock();
      const next = !SoundEngine.enabled;
      SoundEngine.setEnabled(next, next);
      syncAudioToggleUI(next);
    });

    document.querySelectorAll("#init-lang-switcher .lang-pill").forEach((pill) => {
      pill.addEventListener("click", () => {
        SoundEngine.playTypingTick();
        setLanguage(pill.getAttribute("data-lang"));
      });
    });

    const btnLangCycle = $("btn-toggle-language");
    if (btnLangCycle) {
      btnLangCycle.addEventListener("click", () => {
        SoundEngine.playTypingTick();
        const curIdx = SUPPORTED_LANGUAGES.indexOf(getLang());
        const nextLang = SUPPORTED_LANGUAGES[(curIdx + 1) % SUPPORTED_LANGUAGES.length];
        setLanguage(nextLang);
        setSysDrawerOpen(false);
      });
    }

    const btnDisplayMode = $("btn-toggle-display-mode");
    if (btnDisplayMode) {
      btnDisplayMode.addEventListener("click", () => {
        SoundEngine.playTypingTick();
        metaState.uiDisplayMode = isTransparentStatsMode() ? "immersive" : "transparent";
        saveMeta(metaState);
        syncDisplayModeUI();
        if (gameState) {
          const activeApp = document.querySelector(".app-view.active");
          const appName = activeApp ? activeApp.getAttribute("data-app-view") : null;
          if (appName === "notes") renderNotes();
          if (appName === "anomaly") renderAnomalyTerminal();
        }
        showToast(
          t("modal.displayToastTitle"),
          isTransparentStatsMode() ? t("modal.displayToastTransparent") : t("modal.displayToastImmersive"),
          false
        );
        setSysDrawerOpen(false);
      });
    }

    const btnDemoWishlist = $("btn-demo-wishlist");
    if (btnDemoWishlist) {
      btnDemoWishlist.addEventListener("click", () => {
        SoundEngine.playTypingTick();
        showSysModal({
          title: t("demo.wishlistTitle"),
          body: t("demo.wishlistBody"),
          buttons: [
            { label: t("common.close") },
            {
              label: "itch.io ↗",
              onClick: () => {
                try { window.open(DEMO_FULL_GAME_URL, "_blank", "noopener,noreferrer"); } catch (_) {}
              }
            }
          ]
        });
      });
    }
    const btnDemoReplay = $("btn-demo-replay");
    if (btnDemoReplay) {
      btnDemoReplay.addEventListener("click", () => {
        SoundEngine.playTypingTick();
        closeDemoEndOverlay();
        localStorage.removeItem(LS_SAVE_KEY);
        localStorage.removeItem(LEGACY_SAVE_KEY);
        try { sessionStorage.removeItem(SS_ACTIVE_0300_KEY); } catch (_) {}
        resetToInitScreen();
      });
    }
    const btnDemoReturn = $("btn-demo-return");
    if (btnDemoReturn) {
      btnDemoReturn.addEventListener("click", () => {
        SoundEngine.playTypingTick();
        closeDemoEndOverlay();
      });
    }

    $("btn-toggle-view-mode").addEventListener("click", () => {
      SoundEngine.playTypingTick();
      if (!gameState) {
        const sel = $("input-view-mode");
        sel.value = sel.value === "cinema" ? "first_person" : "cinema";
        $("label-view-mode").textContent = sel.value === "cinema" ? t("home.modeCinema") : t("home.modeFirstPerson");
        return;
      }
      gameState.viewMode = gameState.viewMode === "cinema" ? "first_person" : "cinema";
      updateThemeAndStatus();
      saveGame();
      showToast("觀察模式已切換", gameState.viewMode === "cinema" ? "已開啟：電影模式（含獨立人物視角）" : "已開啟：第一人稱模式", false);
    });

    const btnRevToggle = $("btn-toggle-revelation");
    if (btnRevToggle) {
      btnRevToggle.addEventListener("click", () => {
        SoundEngine.playTypingTick();
        if (!canUseRevelationMode()) return;
        const nextRev = gameState ? !gameState.revelationMode : !metaState.revelationMode;
        metaState.revelationMode = nextRev;
        saveMeta(metaState);
        if (gameState) {
          gameState.revelationMode = nextRev;
          saveGame();
        }
        syncRevelationUI();
        if (nextRev) showRevelationFlashHint();
        showToast(
          "裏視角（暴露模式）",
          nextRev ? "已開啟：可察覺聯絡人刪掉的 1209 原罪真意" : "已關閉：回歸表層日常對話",
          false
        );
      });
    }

    const btnFastPace = $("btn-toggle-fast-pace");
    if (btnFastPace) {
      btnFastPace.addEventListener("click", () => {
        SoundEngine.playTypingTick();
        if (getLoopTier(metaState) < 2) return;
        metaState.fastDailyPace = !metaState.fastDailyPace;
        saveMeta(metaState);
        syncFastPaceUI();
        showToast(
          "日常節奏已切換",
          metaState.fastDailyPace ? "已開啟加快節奏（遇新異變劇情自動恢復原速）" : "已恢復正常閱讀節奏",
          false
        );
      });
    }

    const btnTermCode = $("btn-submit-term-code");
    const inpTermCode = $("input-term-code");
    if (btnTermCode) {
      btnTermCode.addEventListener("click", () => handleTerminalCodeSubmit());
    }
    if (inpTermCode) {
      inpTermCode.addEventListener("keydown", (ev) => {
        if (ev.key === "Enter") {
          ev.preventDefault();
          handleTerminalCodeSubmit();
        }
      });
    }

    $("btn-export-save").addEventListener("click", () => {
      SoundEngine.playTypingTick();
      if (!gameState) {
        setCloudStatus("目前尚無進行中的遊戲進度，請先開始一局再匯出。", "err");
        return;
      }
      gameState = sanitizeAndSyncState(gameState);
      const payload = JSON.stringify({ version: 3, meta: metaState, state: gameState }, null, 2);
      const blob = new Blob([payload], { type: "application/json" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `0300_save_day${gameState.day}_attempt${metaState.attemptCount}.json`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      setTimeout(() => URL.revokeObjectURL(url), 1500);
      setCloudStatus("JSON 時間線存檔已下載至本機。", "ok");
    });

    $("btn-import-save").addEventListener("click", () => {
      SoundEngine.playTypingTick();
      $("input-import-save").click();
    });
    $("input-import-save").addEventListener("change", (e) => {
      const file = e.target.files && e.target.files[0];
      if (!file) return;
      const reader = new FileReader();
      reader.onload = () => {
        try {
          const parsed = JSON.parse(String(reader.result));
          if (!parsed.state || !parsed.state.truth) throw new Error("invalid");
          if (parsed.meta) {
            const curMeta = loadMeta();
            const pMeta = parsed.meta;
            const unlocked = Array.isArray(pMeta.unlockedEndings)
              ? pMeta.unlockedEndings
              : (Array.isArray(pMeta.completedEndings) ? pMeta.completedEndings : []);
            const rawCompleted = Array.isArray(pMeta.completedEndings) ? pMeta.completedEndings : unlocked;
            const officialCompleted = Array.from(new Set([...(curMeta.completedEndings || []), ...rawCompleted.filter(isOfficialEndingId)]));
            const mergedFailed = { ...(curMeta.day6FailedSeeds || {}) };
            Object.keys(pMeta.day6FailedSeeds || {}).forEach((k) => {
              mergedFailed[k] = Math.max(mergedFailed[k] || 0, pMeta.day6FailedSeeds[k] || 0);
            });
            const mergedRetryMap = { ...(curMeta.day6RetryMap || {}) };
            Object.keys(pMeta.day6RetryMap || {}).forEach((k) => {
              mergedRetryMap[k] = Math.max(mergedRetryMap[k] || 0, pMeta.day6RetryMap[k] || 0);
            });
            metaState = mergeMetaWithDefaults(
              { ...curMeta, ...pMeta },
              {
                completedEndings: officialCompleted,
                unlockedEndings: Array.from(new Set([...(curMeta.unlockedEndings || []), ...unlocked, ...officialCompleted])),
                discoveredShards: Array.from(new Set([...(curMeta.discoveredShards || []), ...(Array.isArray(pMeta.discoveredShards) ? pMeta.discoveredShards : [])])),
                unlockedStoryLocks: {
                  lockA: Boolean((curMeta.unlockedStoryLocks && curMeta.unlockedStoryLocks.lockA) || (pMeta.unlockedStoryLocks && pMeta.unlockedStoryLocks.lockA)),
                  lockB: Boolean((curMeta.unlockedStoryLocks && curMeta.unlockedStoryLocks.lockB) || (pMeta.unlockedStoryLocks && pMeta.unlockedStoryLocks.lockB))
                },
                discoveredSins: { ...(curMeta.discoveredSins || {}), ...(pMeta.discoveredSins || {}) },
                flowchartNodes: { ...(curMeta.flowchartNodes || {}), ...(pMeta.flowchartNodes || {}) },
                flowchartSnapshots: Array.isArray(curMeta.flowchartSnapshots) && curMeta.flowchartSnapshots.length ? curMeta.flowchartSnapshots : (Array.isArray(pMeta.flowchartSnapshots) ? pMeta.flowchartSnapshots.slice(-20) : []),
                day6FailedSeeds: mergedFailed,
                day6RetryMap: mergedRetryMap,
                day6RetryCount: Math.max(curMeta.day6RetryCount || 0, pMeta.day6RetryCount || 0),
                contactCodex: { ...createDefaultCodex(), ...(curMeta.contactCodex || {}), ...(pMeta.contactCodex || {}) },
                cloudSaveCode: pMeta.cloudSaveCode || curMeta.cloudSaveCode || null,
                cloudLastSyncedAt: pMeta.cloudLastSyncedAt || curMeta.cloudLastSyncedAt || null
              }
            );
            saveMeta(metaState);
            applyLanguageUI();
          }
          const result = restoreLoadedRunState(parsed.state, { trackDay6Retry: true, closeArchive: true });
          if (!result) throw new Error("invalid");
          const okBody = result.mode === "ending" && result.ending
            ? `已還原結局畫面：${result.ending.title}（${result.ending.code}）。`
            : `已恢復至 Day ${gameState.day}（時間線 ${gameState.timeline}）。`;
          showSysModal({ title: "讀取存檔成功", body: okBody, buttons: [{ label: "繼續" }] });
        } catch (_) {
          showSysModal({ title: "存檔格式錯誤", body: "無法解析此 JSON 檔案，請確認是否為本遊戲匯出的有效存檔。", danger: true, buttons: [{ label: "關閉" }] });
        }
        e.target.value = "";
      };
      reader.readAsText(file);
    });

    $("btn-restart-loop").addEventListener("click", () => {
      SoundEngine.playTypingTick();
      showSysModal({
        title: "重啟時間線輪迴",
        body: `要結束本局並開啟第 ${metaState.attemptCount + 1} 次聯繫嗎？（將保留跨周目嘗試次數與上一局記憶）`,
        danger: true,
        buttons: [
          { label: "取消" },
          {
            label: "重啟輪迴",
            danger: true,
            onClick: () => {
              if (gameState && !gameState.isEnded) {
                metaState.attemptCount += 1;
                saveMeta(metaState);
              }
              localStorage.removeItem(LS_SAVE_KEY);
              localStorage.removeItem(LEGACY_SAVE_KEY);
              try { sessionStorage.removeItem(SS_ACTIVE_0300_KEY); } catch (_) {}
              resetToInitScreen();
            }
          },
          {
            label: "徹底清除記憶",
            danger: true,
            onClick: () => {
              localStorage.removeItem(LS_SAVE_KEY);
              localStorage.removeItem(LEGACY_SAVE_KEY);
              localStorage.removeItem(LS_META_KEY);
              localStorage.removeItem(LEGACY_META_KEY);
              try { sessionStorage.removeItem(SS_ACTIVE_0300_KEY); } catch (_) {}
              metaState = loadMeta();
              resetToInitScreen();
            }
          }
        ]
      });
    });

    // 綁定 1209 檔案庫與聯絡人圖鑑按鈕
    const btnOpenArchive = $("btn-open-archive");
    const btnCloseArchive = $("btn-close-archive");
    if (btnOpenArchive) {
      btnOpenArchive.addEventListener("click", () => {
        SoundEngine.playTypingTick();
        openArchiveModal();
      });
    }
    if (btnCloseArchive) {
      btnCloseArchive.addEventListener("click", () => {
        SoundEngine.playTypingTick();
        document.body.classList.remove("archive-modal-active");
        $("archive-modal-overlay").classList.add("hidden");
      });
    }

    document.querySelectorAll("[data-archive-tab]").forEach((tab) => {
      tab.addEventListener("click", () => {
        SoundEngine.playTypingTick();
        activeArchiveTab = tab.dataset.archiveTab || "codex";
        openArchiveModal(activeArchiveTab);
      });
    });

    // 窄螢幕頂部 03:00 SYS 抽屜控制
    const btnDrawerToggle = $("btn-sys-drawer-toggle");
    const btnDrawerClose = $("btn-sys-drawer-close");
    const drawerBackdrop = $("sys-drawer-backdrop");
    if (btnDrawerToggle) {
      btnDrawerToggle.addEventListener("click", () => {
        SoundEngine.playTypingTick();
        const isCurrentlyOpen = $("side-console") && $("side-console").classList.contains("drawer-open");
        setSysDrawerOpen(!isCurrentlyOpen);
      });
    }
    if (btnDrawerClose) {
      btnDrawerClose.addEventListener("click", () => {
        SoundEngine.playTypingTick();
        setSysDrawerOpen(false);
      });
    }
    if (drawerBackdrop) {
      drawerBackdrop.addEventListener("click", () => setSysDrawerOpen(false));
    }
    document.addEventListener("keydown", (ev) => {
      if (currentPasscodeMemoId) {
        if (ev.key >= "0" && ev.key <= "9") {
          ev.preventDefault();
          handlePasscodeDigit(ev.key);
          return;
        }
        if (ev.key === "Backspace") {
          ev.preventDefault();
          handlePasscodeBackspace();
          return;
        }
        if (ev.key === "Escape") {
          ev.preventDefault();
          closeMemoPasscodeModal();
          return;
        }
      }
      if (ev.key === "Escape") {
        setSysDrawerOpen(false);
        closeCloudSaveModal();
        closeMemoPasscodeModal();
        closeLightbox();
      }
    });
    const btnClosePasscode = $("btn-close-passcode");
    if (btnClosePasscode) {
      btnClosePasscode.addEventListener("click", () => {
        SoundEngine.playTypingTick();
        closeMemoPasscodeModal();
      });
    }
    const passcodeKeypad = $("passcode-keypad");
    if (passcodeKeypad) {
      passcodeKeypad.addEventListener("click", (ev) => {
        const keyBtn = ev.target && ev.target.closest ? ev.target.closest("[data-pass-key]") : null;
        if (!keyBtn) return;
        const val = keyBtn.dataset.passKey;
        if (val === "cancel") {
          SoundEngine.playTypingTick();
          closeMemoPasscodeModal();
        } else if (val === "back") {
          handlePasscodeBackspace();
        } else if (/^[0-9]$/.test(val)) {
          handlePasscodeDigit(val);
        }
      });
    }
    const hotspotLayer = $("lightbox-hotspot-layer");
    if (hotspotLayer) {
      hotspotLayer.addEventListener("click", handleHotspotLayerClick);
    }
    const btnTermAudioPlay = $("btn-term-audio-play");
    if (btnTermAudioPlay) {
      btnTermAudioPlay.addEventListener("click", () => {
        SoundEngine.unlock();
        if (termAudioPlaying) {
          SoundEngine.playTypingTick();
          stopTerminalCorruptAudio();
        } else {
          startTerminalCorruptAudio();
        }
      });
    }
    const termAudioSlider = $("term-audio-slider");
    if (termAudioSlider) {
      termAudioSlider.addEventListener("input", () => {
        const val = parseFloat(termAudioSlider.value);
        termAudioRate = Number.isFinite(val) ? clamp(val, -1.5, 1.5) : 0;
        const rateLbl = $("term-audio-rate-val");
        if (rateLbl) {
          rateLbl.textContent = `${termAudioRate > 0 ? "+" : ""}${termAudioRate.toFixed(2)}x`;
        }
        const prox = getTerminalAudioProximity(termAudioRate);
        if (termAudioPlaying) {
          SoundEngine.updateCorruptAudio(termAudioRate, prox);
        }
        if (!termAudioPlaying) {
          const isDecoded = Boolean(gameState && gameState.decodedAudioLog && gameState.decodedAudioLog.decoded);
          drawTerminalAudioCanvas(prox, isDecoded ? 1 : 0, isDecoded);
        }
      });
    }
    ["btn-toggle-view-mode", "btn-toggle-revelation", "btn-open-archive", "btn-open-cloud-save", "btn-restart-loop"].forEach((bid) => {
      const bEl = $(bid);
      if (bEl) bEl.addEventListener("click", () => setSysDrawerOpen(false));
    });

    // 雲端存檔管理彈窗按鈕綁定
    const btnOpenCloud = $("btn-open-cloud-save");
    const btnInitCloud = $("btn-init-cloud-save");
    const btnCloseCloud = $("btn-close-cloud-save");
    const btnCopyCloud = $("btn-copy-cloud-code");
    const btnCloudUpload = $("btn-cloud-upload");
    const btnCloudNewCode = $("btn-cloud-new-code");
    const btnCloudDownload = $("btn-cloud-download");
    const inpCloudCode = $("input-cloud-code");
    const btnSwitchPlayer = $("btn-cloud-switch-player");

    if (btnOpenCloud) btnOpenCloud.addEventListener("click", () => { SoundEngine.playTypingTick(); openCloudSaveModal(); });
    if (btnInitCloud) btnInitCloud.addEventListener("click", () => { SoundEngine.playTypingTick(); openCloudSaveModal(); });
    if (btnCloseCloud) btnCloseCloud.addEventListener("click", () => { SoundEngine.playTypingTick(); closeCloudSaveModal(); });
    if (btnCopyCloud) {
      btnCopyCloud.addEventListener("click", async () => {
        SoundEngine.playTypingTick();
        const code = metaState && metaState.cloudSaveCode;
        if (!code) return;
        const ok = await copyTextCompat(code);
        if (ok) {
          setCloudStatus(`已複製編號 ${code}`, "ok");
        } else {
          setCloudStatus(`複製失敗，請長按編號手動複製：${code}`, "err");
        }
      });
    }
    if (btnCloudUpload) btnCloudUpload.addEventListener("click", () => { SoundEngine.playTypingTick(); uploadCloudSave({ forceNewCode: false }); });
    if (btnCloudNewCode) {
      btnCloudNewCode.addEventListener("click", () => {
        SoundEngine.playTypingTick();
        showSysModal({
          title: "產生新雲端存檔編號",
          body: "要另建一組新的存檔編號並上傳目前進度嗎？（舊編號的雲端資料仍會保留，不會刪除。）",
          buttons: [
            { label: "取消" },
            { label: "建立並上傳", onClick: () => uploadCloudSave({ forceNewCode: true }) }
          ]
        });
      });
    }
    if (btnCloudDownload) {
      btnCloudDownload.addEventListener("click", () => {
        SoundEngine.playTypingTick();
        downloadCloudSave(inpCloudCode ? inpCloudCode.value : "");
      });
    }
    if (inpCloudCode) {
      inpCloudCode.addEventListener("keydown", (ev) => {
        if (ev.key === "Enter") {
          ev.preventDefault();
          downloadCloudSave(inpCloudCode.value);
        }
      });
    }
    if (btnSwitchPlayer) {
      btnSwitchPlayer.addEventListener("click", () => {
        SoundEngine.playTypingTick();
        handleSwitchPlayerClick();
      });
    }

    // 第四面牆微恐怖：03:00 或高異常時偶發閃爍狀態列訊號格（1209 / NO SIM）與電量（03%）；>= 75 紅區高頻加壓並連動分頁標題與心跳
    if (anomalyInterval) clearInterval(anomalyInterval);
    let anomalyTick = 0;
    anomalyInterval = setInterval(() => {
      anomalyTick += 1;
      if (!gameState || gameState.phase === "ending" || isIncomingCallActive) return;
      const isPollution = gameState.anomalyLevel >= 75;
      if (!isPollution && anomalyTick % 3 !== 0) return;
      if (gameState.phase === "night" || gameState.day >= 6 || isPollution) {
        const sb = $("status-bar");
        const sigEl = $("status-signal");
        const batEl = $("status-battery-text");
        const realTime = gameState.currentTime;
        const realBat = batEl ? batEl.textContent : "84%";
        const origSigHtml = sigEl ? sigEl.innerHTML : "";

        sb.classList.add("status-anomaly-flicker");
        if (gameState.day >= 6 || isPollution) {
          $("status-time").textContent = "03:00";
        }
        if (sigEl && (isPollution || Math.random() < 0.65)) {
          sigEl.classList.add("glitch-text");
          sigEl.textContent = Math.random() < 0.5 ? "1209" : "NO SIM";
        }
        if (batEl && (isPollution || Math.random() < 0.45)) {
          batEl.textContent = "03%";
        }
        if (isPollution) {
          document.title = pickRandom([
            "1209 // 不要回頭",
            "03:00 // 頻率過載",
            "你確定那是你打的字嗎？"
          ]);
          if (anomalyTick % 2 === 0 && SoundEngine.enabled) {
            SoundEngine.playHeartbeat(0.52, false);
          }
        }

        setTimeout(() => {
          sb.classList.remove("status-anomaly-flicker");
          if (gameState) $("status-time").textContent = gameState.currentTime || realTime;
          if (sigEl && sigEl.classList.contains("glitch-text")) {
            sigEl.classList.remove("glitch-text");
            sigEl.innerHTML = origSigHtml;
          }
          if (batEl && batEl.textContent === "03%") {
            batEl.textContent = realBat;
          }
        }, isPollution ? 1650 : 1350);
      }
    }, 3500);
  }

  function setSysDrawerOpen(open) {
    const consoleEl = $("side-console");
    const backdropEl = $("sys-drawer-backdrop");
    const toggleBtn = $("btn-sys-drawer-toggle");
    if (!consoleEl) return;
    const isOpen = Boolean(open);
    consoleEl.classList.toggle("drawer-open", isOpen);
    if (backdropEl) backdropEl.classList.toggle("hidden", !isOpen);
    if (toggleBtn) toggleBtn.setAttribute("aria-expanded", String(isOpen));
  }

  function initIntroWakeOverlay() {
    const overlay = $("intro-wake-overlay");
    if (!overlay) {
      PhotoAssets.preloadAll();
      return;
    }
    document.body.classList.add("intro-wake-active");
    const enterBtn = $("btn-intro-enter");
    let dismissed = false;

    const readyTimer = setTimeout(() => {
      if (enterBtn && !dismissed) {
        enterBtn.classList.add("is-ready");
      }
    }, 3000);

    const dismiss = () => {
      if (dismissed) return;
      dismissed = true;
      clearTimeout(readyTimer);
      SoundEngine.unlock();
      if (SoundEngine.enabled) {
        SoundEngine.playConfirmPing();
      }
      overlay.classList.add("is-leaving");
      document.body.classList.remove("intro-wake-active");
      setTimeout(() => {
        overlay.classList.add("hidden");
      }, 460);
      PhotoAssets.preloadAll();
    };

    overlay.addEventListener("click", dismiss);
    if (enterBtn) {
      enterBtn.addEventListener("click", (ev) => {
        ev.stopPropagation();
        dismiss();
      });
    }
  }

  function syncAudioToggleUI(enabled) {
    const isOn = Boolean(enabled);
    const lbl = $("label-audio-state");
    if (lbl) lbl.textContent = isOn ? t("console.audioOn") : t("console.audioOff");
    const btn = $("btn-toggle-audio");
    if (btn) btn.setAttribute("aria-pressed", String(isOn));
    const iconOn = $("icon-audio-on");
    const iconOff = $("icon-audio-off");
    if (iconOn) iconOn.classList.toggle("hidden", !isOn);
    if (iconOff) iconOff.classList.toggle("hidden", isOn);
  }

  /* iPhone / iPad 手勢縮放與橡皮筋拖動鎖定（僅放行內部捲動容器） */
  function initMobileViewportLock() {
    const SCROLLABLE_SEL = ".app-scroll, .chat-messages, .reply-options, .init-scroll, .ending-scroll, .archive-modal-body, .cloud-modal-body, .lightbox-body, .sys-modal-card, .sys-modal-actions.actions-vertical, .term-log-output, .side-console, .demo-end-scroll";
    const INTERACTIVE_SEL = "input, textarea, select, label, button, a, summary, [role='button'], [role='tab'], [data-hotspot-layer], .passcode-key, input[type='range']";
    let touchStartY = 0;
    let lastTouchEndTime = 0;
    let lastTouchEndX = 0;
    let lastTouchEndY = 0;

    ["gesturestart", "gesturechange", "gestureend"].forEach((evt) => {
      document.addEventListener(evt, (e) => {
        e.preventDefault();
      }, { passive: false });
    });

    document.addEventListener("touchstart", (e) => {
      if (e.touches && e.touches.length > 1) {
        e.preventDefault();
        return;
      }
      if (e.touches && e.touches[0]) {
        touchStartY = e.touches[0].clientY;
      }
    }, { passive: false });

    document.addEventListener("touchmove", (e) => {
      if (e.touches && e.touches.length > 1) {
        e.preventDefault();
        return;
      }
      const target = e.target;
      if (target && target.closest && target.closest("input[type='range']")) {
        return;
      }
      const scroller = target && target.closest ? target.closest(SCROLLABLE_SEL) : null;
      if (!scroller || scroller.scrollHeight <= scroller.clientHeight + 1) {
        e.preventDefault();
        return;
      }
      const curY = e.touches && e.touches[0] ? e.touches[0].clientY : touchStartY;
      const deltaY = curY - touchStartY;
      const atTop = scroller.scrollTop <= 0;
      const atBottom = scroller.scrollTop + scroller.clientHeight >= scroller.scrollHeight - 1;
      if ((atTop && deltaY > 0) || (atBottom && deltaY < 0)) {
        e.preventDefault();
        return;
      }
      touchStartY = curY;
    }, { passive: false });

    document.addEventListener("touchend", (e) => {
      const target = e.target;
      if (target && target.closest && target.closest(INTERACTIVE_SEL)) {
        lastTouchEndTime = 0;
        return;
      }
      const now = Date.now();
      const t = e.changedTouches && e.changedTouches[0];
      const cx = t ? t.clientX : 0;
      const cy = t ? t.clientY : 0;
      if (now - lastTouchEndTime < 300 && Math.hypot(cx - lastTouchEndX, cy - lastTouchEndY) < 40) {
        e.preventDefault();
      }
      lastTouchEndTime = now;
      lastTouchEndX = cx;
      lastTouchEndY = cy;
    }, { passive: false });
  }

  /* ========================================================================
     23. Firebase Realtime Database 雲端存檔編號系統（REST API，零外部 SDK）
     ======================================================================== */
  let cloudSyncBusy = false;

  function isFirebaseConfigured() {
    if (!FIREBASE_DB_URL || typeof FIREBASE_DB_URL !== "string") return false;
    const trimmed = FIREBASE_DB_URL.trim();
    return Boolean(trimmed && /^https:\/\/.+/.test(trimmed) && !trimmed.includes("YOUR_PROJECT_ID"));
  }

  function normalizeCloudSaveCode(raw) {
    const cleaned = String(raw || "").toUpperCase().replace(/\s+/g, "");
    if (!cleaned) return null;
    let body = cleaned;
    if (cleaned.startsWith(CLOUD_SAVE_PREFIX)) {
      body = cleaned.slice(CLOUD_SAVE_PREFIX.length);
    } else if (cleaned.startsWith("0300") && cleaned.length === 10) {
      body = cleaned.slice(4);
    }
    if (body.length !== 6) return null;
    for (let i = 0; i < body.length; i++) {
      if (!CLOUD_SAVE_CHARSET.includes(body[i])) return null;
    }
    return `${CLOUD_SAVE_PREFIX}${body}`;
  }

  function generateRandomCloudCode() {
    let suffix = "";
    const len = CLOUD_SAVE_CHARSET.length;
    if (window.crypto && typeof window.crypto.getRandomValues === "function") {
      const buf = new Uint32Array(6);
      window.crypto.getRandomValues(buf);
      for (let i = 0; i < 6; i++) {
        suffix += CLOUD_SAVE_CHARSET[buf[i] % len];
      }
    } else {
      for (let i = 0; i < 6; i++) {
        suffix += CLOUD_SAVE_CHARSET[Math.floor(Math.random() * len)];
      }
    }
    return `${CLOUD_SAVE_PREFIX}${suffix}`;
  }

  function getCloudSaveEndpoint(code) {
    return `${FIREBASE_DB_URL.trim().replace(/\/+$/, "")}/phone0300_saves/${encodeURIComponent(code)}.json`;
  }

  async function fetchWithTimeout(url, options = {}, timeoutMs = CLOUD_FETCH_TIMEOUT_MS) {
    const controller = typeof AbortController === "function" ? new AbortController() : null;
    const timer = controller ? setTimeout(() => controller.abort(), timeoutMs) : null;
    try {
      const res = await fetch(url, controller ? { ...options, signal: controller.signal } : options);
      return res;
    } finally {
      if (timer) clearTimeout(timer);
    }
  }

  async function allocateUniqueCloudCode() {
    for (let attempt = 0; attempt < 6; attempt++) {
      const candidate = generateRandomCloudCode();
      const res = await fetchWithTimeout(getCloudSaveEndpoint(candidate), { method: "GET" });
      if (!res.ok) throw new Error(`HTTP_${res.status}`);
      const existing = await res.json();
      if (existing === null) return candidate;
    }
    throw new Error("CODE_COLLISION_EXHAUSTED");
  }

  async function copyTextCompat(text) {
    if (!text) return false;
    if (navigator.clipboard && typeof navigator.clipboard.writeText === "function") {
      try {
        await navigator.clipboard.writeText(text);
        return true;
      } catch (_) {}
    }
    try {
      const ta = document.createElement("textarea");
      ta.value = text;
      ta.setAttribute("readonly", "readonly");
      ta.style.position = "fixed";
      ta.style.top = "-9999px";
      ta.style.left = "-9999px";
      ta.style.fontSize = "16px";
      document.body.appendChild(ta);
      ta.focus();
      ta.select();
      ta.setSelectionRange(0, text.length);
      const ok = document.execCommand("copy");
      ta.remove();
      return Boolean(ok);
    } catch (_) {
      return false;
    }
  }

  function formatCloudTimestamp(ts) {
    if (!ts || !Number.isFinite(ts)) return "尚未同步至雲端";
    const d = new Date(ts);
    const pad = (n) => String(n).padStart(2, "0");
    return `上次同步：${d.getFullYear()}/${pad(d.getMonth() + 1)}/${pad(d.getDate())} ${pad(d.getHours())}:${pad(d.getMinutes())}`;
  }

  function setCloudStatus(text, tone = "") {
    const el = $("cloud-save-status");
    if (!el) return;
    if (!text) {
      el.classList.add("hidden");
      el.textContent = "";
      el.className = "cloud-save-status hidden";
      return;
    }
    el.textContent = text;
    el.className = "cloud-save-status" + (tone ? ` is-${tone}` : "");
  }

  function renderCloudSaveModal() {
    const codeEl = $("cloud-save-code-display");
    const copyBtn = $("btn-copy-cloud-code");
    const syncEl = $("cloud-last-synced");
    const newBtn = $("btn-cloud-new-code");
    const bound = metaState && metaState.cloudSaveCode ? metaState.cloudSaveCode : null;
    if (codeEl) codeEl.textContent = bound || t("cloud.notCreated");
    if (copyBtn) copyBtn.disabled = !bound;
    if (syncEl) syncEl.textContent = bound ? formatCloudTimestamp(metaState.cloudLastSyncedAt) : t("cloud.notSynced");
    if (newBtn) newBtn.classList.toggle("hidden", !bound);
  }

  function openCloudSaveModal() {
    const ov = $("cloud-save-overlay");
    if (!ov) return;
    setSysDrawerOpen(false);
    setCloudStatus("", "");
    renderCloudSaveModal();
    document.body.classList.add("cloud-modal-active");
    ov.classList.remove("hidden");
  }

  function closeCloudSaveModal() {
    const ov = $("cloud-save-overlay");
    if (ov) ov.classList.add("hidden");
    document.body.classList.remove("cloud-modal-active");
  }

  function buildCurrentCloudPayload(code, nowTs) {
    const currentRun = gameState ? sanitizeAndSyncState(JSON.parse(JSON.stringify(gameState))) : loadSavedGame();
    if (!currentRun) return null;
    const metaClone = JSON.parse(JSON.stringify(metaState));
    if (Array.isArray(metaClone.flowchartSnapshots) && metaClone.flowchartSnapshots.length > 6) {
      metaClone.flowchartSnapshots = metaClone.flowchartSnapshots.slice(-6);
    }
    const currentMeta = mergeMetaWithDefaults(metaClone, {
      cloudSaveCode: code,
      cloudLastSyncedAt: nowTs
    });
    const officialEndings = Array.isArray(currentMeta.completedEndings) ? currentMeta.completedEndings.filter(isOfficialEndingId) : [];
    return {
      version: "2.5",
      updatedAt: nowTs,
      summary: {
        playerName: (currentRun.player && currentRun.player.name) ? currentRun.player.name : "未知",
        day: currentRun.day || 1,
        phase: currentRun.phase || "night",
        isEnded: Boolean(currentRun.isEnded),
        currentEndingId: currentRun.currentEndingId || null,
        unlockedEndingsCount: officialEndings.length
      },
      run: currentRun,
      meta: currentMeta
    };
  }

  async function uploadCloudSave({ forceNewCode = false } = {}) {
    if (cloudSyncBusy) return false;
    const hasRun = Boolean(gameState || loadSavedGame());
    if (!hasRun) {
      setCloudStatus("目前尚無進行中的遊戲進度，請先開始一局再上傳。", "err");
      return false;
    }
    if (!isFirebaseConfigured()) {
      setCloudStatus("尚未設定 Firebase 資料庫網址，本機進度已安全保留。", "err");
      return false;
    }

    cloudSyncBusy = true;
    const upBtn = $("btn-cloud-upload");
    const newBtn = $("btn-cloud-new-code");
    if (upBtn) upBtn.disabled = true;
    if (newBtn) newBtn.disabled = true;
    setCloudStatus("正在同步至雲端…", "loading");

    try {
      let code = (!forceNewCode && metaState.cloudSaveCode) ? normalizeCloudSaveCode(metaState.cloudSaveCode) : null;
      if (!code) {
        code = await allocateUniqueCloudCode();
      }
      const nowTs = Date.now();
      const payload = buildCurrentCloudPayload(code, nowTs);
      if (!payload) throw new Error("NO_RUN_STATE");

      const res = await fetchWithTimeout(getCloudSaveEndpoint(code), {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload)
      });
      if (!res.ok) throw new Error(`HTTP_${res.status}`);

      metaState.cloudSaveCode = code;
      metaState.cloudLastSyncedAt = nowTs;
      saveMeta(metaState);
      renderCloudSaveModal();
      const syncTag = payload.summary.isEnded ? "已通關結局" : `Day ${payload.summary.day}`;
      setCloudStatus(`已成功同步至雲端編號 ${code}（${syncTag}）。`, "ok");
      return true;
    } catch (_) {
      setCloudStatus("無法連線雲端，本機進度已安全保留。請檢查網路或稍後再試。", "err");
      return false;
    } finally {
      cloudSyncBusy = false;
      if (upBtn) upBtn.disabled = false;
      if (newBtn) newBtn.disabled = false;
    }
  }

  function restoreLoadedRunState(rawRun, { trackDay6Retry = false, closeArchive = false, clearCloudInput = false } = {}) {
    if (!rawRun || typeof rawRun !== "object") return null;

    clearAllRunTimers();
    closeMemoPasscodeModal();
    stopTerminalCorruptAudio();
    stopChatVoicePlayback();
    const t2Wp = $("lock-t2-wallpaper");
    if (t2Wp) t2Wp.classList.remove("is-active");
    SoundEngine.stopHeartbeat();
    SoundEngine.stopRingtone();
    SoundEngine.stopCallStatic();
    SoundEngine.stopDrone();
    SoundEngine.setAmbient("off");

    currentChatId = null;
    closeCloudSaveModal();
    closeLightbox();
    isIncomingCallActive = false;
    const callOv = $("incoming-call-overlay");
    if (callOv) callOv.classList.add("hidden");
    document.body.classList.remove("incoming-call-active");
    if (closeArchive) {
      const archOv = $("archive-modal-overlay");
      if (archOv) archOv.classList.add("hidden");
      document.body.classList.remove("archive-modal-active");
    }
    if (clearCloudInput) {
      const inp = $("input-cloud-code");
      if (inp) inp.value = "";
    }

    const safeRun = sanitizeAndSyncState(JSON.parse(JSON.stringify(rawRun)));
    if (!safeRun) return null;
    gameState = safeRun;

    if (
      trackDay6Retry &&
      !gameState.isEnded &&
      gameState.truth &&
      gameState.seedId &&
      metaState.day6FailedSeeds &&
      metaState.day6FailedSeeds[gameState.seedId]
    ) {
      if (!metaState.day6RetryMap || typeof metaState.day6RetryMap !== "object") metaState.day6RetryMap = {};
      metaState.day6RetryMap[gameState.seedId] = (metaState.day6RetryMap[gameState.seedId] || 0) + 1;
      metaState.day6RetryCount = metaState.day6RetryMap[gameState.seedId];
    }

    saveMeta(metaState);
    saveGame();

    syncRevelationUI();
    syncFastPaceUI();
    syncGameClock(gameState.currentTime, { force: true });
    updateThemeAndStatus();
    syncFourthWallTitle();

    if (gameState.isEnded && gameState.currentEndingId) {
      const ending = resolveEndingObject(gameState);
      if (ending) {
        if (gameState.endingSnapshot && gameState.endingSnapshot.isolatedFailureInfo && !gameState.isolatedFailureInfo) {
          gameState.isolatedFailureInfo = { ...gameState.endingSnapshot.isolatedFailureInfo };
        }
        const snapDecision = gameState.endingSnapshot ? gameState.endingSnapshot.decisionId : null;
        const snapAttempt = (gameState.endingSnapshot && typeof gameState.endingSnapshot.attemptCount === "number")
          ? gameState.endingSnapshot.attemptCount
          : null;
        renderEndingView(ending, snapDecision, { attemptCountOverride: snapAttempt });
        return { mode: "ending", ending };
      }
      // 無法解析結局 ID 時，安全回退為進行中並重新執行防卡死修復
      gameState.isEnded = false;
      gameState.currentEndingId = null;
      gameState.endingSnapshot = null;
      gameState.dawnIconDissolved = false;
      gameState = sanitizeAndSyncState(gameState);
      saveGame();
      syncGameClock(gameState.currentTime, { force: true });
    }

    if (isNightPhase(gameState) || gameState.phase === "0300") {
      SoundEngine.setAmbient("night0300", gameState.anomalyLevel);
    } else if (gameState.truth && gameState.truth.storyArc === "arc_ferry" && gameState.day === 3) {
      SoundEngine.setAmbient("rain");
    } else {
      SoundEngine.setAmbient("off");
    }
    if (gameState.isOriginRoute && gameState.day === 7 && gameState.originRitual) {
      syncOriginRitualBar();
      startOriginRitualTimer();
    } else {
      syncOriginRitualBar();
    }
    syncGameClock(gameState.currentTime, { force: true });
    showScreen("screen-home");
    renderHome();
    return { mode: "home", ending: null };
  }

  function applyCloudSavePayload(code, data) {
    metaState = mergeMetaWithDefaults(data.meta, {
      cloudSaveCode: code,
      cloudLastSyncedAt: typeof data.updatedAt === "number" ? data.updatedAt : Date.now()
    });
    saveMeta(metaState);
    applyLanguageUI();

    const result = restoreLoadedRunState(data.run, {
      trackDay6Retry: true,
      closeArchive: true,
      clearCloudInput: true
    });
    if (!result) {
      showToast("讀取雲端進度失敗", "存檔內容異常，本機進度已安全保留。", true);
      return;
    }
    const pName = (gameState.player && gameState.player.name) ? gameState.player.name : "主角";
    if (result.mode === "ending" && result.ending) {
      showToast("讀取雲端進度成功", `已還原結局：${pName}・${result.ending.title}`, false);
    } else {
      showToast("讀取雲端進度成功", `已同步：${pName}・Day ${gameState.day}`, false);
    }
  }

  async function downloadCloudSave(rawCode) {
    if (cloudSyncBusy) return;
    const code = normalizeCloudSaveCode(rawCode);
    if (!code) {
      setCloudStatus("編號格式不正確，請輸入如 0300-K7M9P2 或後 6 碼。", "err");
      return;
    }
    if (!isFirebaseConfigured()) {
      setCloudStatus("尚未設定 Firebase 資料庫網址，本機進度已安全保留。", "err");
      return;
    }

    cloudSyncBusy = true;
    const dlBtn = $("btn-cloud-download");
    if (dlBtn) dlBtn.disabled = true;
    setCloudStatus(`正在查詢編號 ${code}…`, "loading");

    try {
      const res = await fetchWithTimeout(getCloudSaveEndpoint(code), { method: "GET" });
      if (!res.ok) throw new Error(`HTTP_${res.status}`);
      const data = await res.json();
      if (!data || typeof data !== "object" || !data.run || !data.run.truth || !data.meta) {
        setCloudStatus(`找不到編號 ${code} 的有效存檔紀錄。`, "err");
        return;
      }

      const pName = (data.summary && data.summary.playerName) || (data.run.player && data.run.player.name) || "未知";
      const sDay = (data.summary && data.summary.day) || data.run.day || 1;
      const sPhase = (data.summary && data.summary.phase) || data.run.phase || "night";
      const sIsEnded = Boolean((data.summary && data.summary.isEnded) || (data.run && data.run.isEnded && data.run.currentEndingId));
      const phaseLabel = sIsEnded ? "已通關結局" : ((sDay >= 7 || sPhase === "0300") ? "Day 7 終局 03:00" : (sPhase === "night" ? "凌晨 03:00" : "白天"));
      const tsText = data.updatedAt ? formatCloudTimestamp(data.updatedAt) : "時間未知";

      setCloudStatus(`已找到存檔 ${code}，等待確認覆寫本機。`, "ok");
      showSysModal({
        title: "確認讀取雲端進度",
        body: `即將讀取編號：${code}\n主角：${pName}｜Day ${sDay}（${phaseLabel}）\n${tsText}\n\n確認後將會覆寫這部裝置目前的本機進度。`,
        buttons: [
          { label: "取消" },
          {
            label: "確定讀取並覆寫本機",
            onClick: () => applyCloudSavePayload(code, data)
          }
        ]
      });
    } catch (_) {
      setCloudStatus("無法連線雲端，本機進度已安全保留。請檢查網路或稍後再試。", "err");
    } finally {
      cloudSyncBusy = false;
      if (dlBtn) dlBtn.disabled = false;
    }
  }

  /* 第 5 節：切換玩家／借機開新紀錄（嚴禁刪除 Firebase 雲端節點） */
  function executeLocalSwitchPlayerReset() {
    clearAllRunTimers();
    closeMemoPasscodeModal();
    stopTerminalCorruptAudio();
    stopChatVoicePlayback();
    SoundEngine.stopHeartbeat();
    SoundEngine.stopRingtone();
    SoundEngine.stopCallStatic();
    SoundEngine.stopDrone();
    SoundEngine.setAmbient("off");

    localStorage.removeItem(LS_SAVE_KEY);
    localStorage.removeItem(LEGACY_SAVE_KEY);
    localStorage.removeItem(LS_META_KEY);
    localStorage.removeItem(LEGACY_META_KEY);
    try { sessionStorage.removeItem(SS_ACTIVE_0300_KEY); } catch (_) {}

    metaState = loadMeta();
    closeCloudSaveModal();
    const codeInp = $("input-cloud-code");
    if (codeInp) codeInp.value = "";
    const nameInp = $("input-player-name");
    if (nameInp) nameInp.value = "";
    resetToInitScreen();
    showToast("已切換為全新紀錄", "本機已清空並解除原編號綁定（雲端資料完好保留）。", false);
  }

  function handleSwitchPlayerClick() {
    const boundCode = metaState && metaState.cloudSaveCode ? metaState.cloudSaveCode : null;
    if (boundCode) {
      showSysModal({
        title: "切換玩家／開全新紀錄",
        vertical: true,
        body: `目前綁定編號：${boundCode}。\n切換玩家只會清空此裝置的本機進度，絕不會刪除雲端資料，之後輸入編號即可隨時還原。`,
        buttons: [
          {
            label: "☁️ 先同步最新進度再切換",
            onClick: async () => {
              const ok = await uploadCloudSave({ forceNewCode: false });
              if (ok) executeLocalSwitchPlayerReset();
            }
          },
          {
            label: "直接清空本機並切換",
            danger: true,
            onClick: () => executeLocalSwitchPlayerReset()
          },
          { label: "取消" }
        ]
      });
    } else {
      showSysModal({
        title: "目前進度尚未備份到雲端",
        danger: true,
        vertical: true,
        body: "這部裝置目前尚未建立雲端存檔編號。\n若直接切換玩家，此裝置上的本機進度與圖鑑將會清空且無法找回。\n\n建議先建立雲端存檔編號留作備份。",
        buttons: [
          {
            label: "先建立雲端存檔",
            onClick: () => {
              uploadCloudSave({ forceNewCode: true });
            }
          },
          {
            label: "確定清空本機開新局",
            danger: true,
            onClick: () => executeLocalSwitchPlayerReset()
          },
          { label: "取消" }
        ]
      });
    }
  }

  function resetToInitScreen() {
    clearAllRunTimers();
    isIncomingCallActive = false;
    setSysDrawerOpen(false);
    closeCloudSaveModal();
    closeMemoPasscodeModal();
    closeLightbox();
    stopTerminalCorruptAudio();
    stopChatVoicePlayback();
    const t2Wp = $("lock-t2-wallpaper");
    if (t2Wp) t2Wp.classList.remove("is-active");
    SoundEngine.stopHeartbeat();
    SoundEngine.stopRingtone();
    SoundEngine.stopCallStatic();
    SoundEngine.setAmbient("off");
    const callOv = $("incoming-call-overlay");
    if (callOv) callOv.classList.add("hidden");
    const archOv = $("archive-modal-overlay");
    if (archOv) archOv.classList.add("hidden");
    const ritBar = $("origin-ritual-bar");
    if (ritBar) ritBar.classList.add("hidden");
    const revHint = $("revelation-flash-hint");
    if (revHint) revHint.classList.add("hidden");
    const icon0300 = $("app-icon-0300");
    if (icon0300) icon0300.classList.remove("icon-dissolving");
    const stTime = $("status-time");
    if (stTime) stTime.classList.remove("dawn-shift");
    gameState = null;
    currentChatId = null;
    document.title = ORIGINAL_TITLE;
    closeDemoEndOverlay();
    document.body.classList.remove("theme-day", "theme-corrupted", "incoming-call-active", "archive-modal-active", "cloud-modal-active", "lightbox-active", "passcode-modal-active", "demo-modal-active");
    document.body.classList.add("theme-0300");
    $("init-attempt-badge").textContent = `CONNECTION ATTEMPT #${metaState.attemptCount}`;
    $("console-attempt-text").textContent = `ATTEMPT #${metaState.attemptCount}`;
    $("input-player-gender").value = "male";
    const demoBadgeR = $("init-demo-badge");
    if (demoBadgeR) demoBadgeR.classList.toggle("hidden", !DEMO_MODE);
    applyLanguageUI();
    const hasSave = Boolean(loadSavedGame());
    $("btn-continue-save").classList.toggle("hidden", !hasSave);
    showScreen("screen-init");
  }

  function init() {
    SoundEngine.bindGlobalUnlock();
    initMobileViewportLock();
    bindUIEvents();
    syncAudioToggleUI(SoundEngine.enabled);
    initIntroWakeOverlay();
    const demoBadgeI = $("init-demo-badge");
    if (demoBadgeI) demoBadgeI.classList.toggle("hidden", !DEMO_MODE);
    applyLanguageUI();
    $("init-attempt-badge").textContent = `CONNECTION ATTEMPT #${metaState.attemptCount}`;
    $("console-attempt-text").textContent = `ATTEMPT #${metaState.attemptCount}`;

    const saved = loadSavedGame();
    if (saved) {
      $("btn-continue-save").classList.remove("hidden");
      if (saved.isEnded && saved.currentEndingId) {
        const res = restoreLoadedRunState(saved);
        if (res) return;
      }
      if (saved.phase === "night" && sessionStorage.getItem(SS_ACTIVE_0300_KEY) === "1") {
        const res = restoreLoadedRunState(saved);
        if (res && res.mode === "home") {
          checkAntiRefreshGrudge();
        }
        return;
      }
    }
    showScreen("screen-init");
  }

  document.addEventListener("DOMContentLoaded", init);
})();