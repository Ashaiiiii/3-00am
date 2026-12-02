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

  const LS_META_KEY = "phone0300_meta_v1";
  const LS_SAVE_KEY = "phone0300_save_v1";
  const SS_ACTIVE_0300_KEY = "phone0300_active_0300_v1";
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

  function loadMeta() {
    try {
      const raw = localStorage.getItem(LS_META_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        return {
          attemptCount: typeof parsed.attemptCount === "number" ? parsed.attemptCount : DATA.meta.baseAttemptCount,
          lastEnding: parsed.lastEnding || null,
          lastStoryArc: parsed.lastStoryArc || null,
          lastIdentity: parsed.lastIdentity || null,
          completedEndings: Array.isArray(parsed.completedEndings) ? parsed.completedEndings : []
        };
      }
    } catch (_) {}
    return {
      attemptCount: DATA.meta.baseAttemptCount,
      lastEnding: null,
      lastStoryArc: null,
      lastIdentity: null,
      completedEndings: []
    };
  }

  function saveMeta(meta) {
    try {
      localStorage.setItem(LS_META_KEY, JSON.stringify(meta));
    } catch (_) {}
  }

  let metaState = loadMeta();
  let gameState = null;
  let currentChatId = null;
  let currentGalleryFilter = "all";
  let currentLightboxPhotoId = null;
  let waveformRAF = null;
  let cinemaTimer = null;
  let cinemaCallback = null;
  let anomalyInterval = null;
  let titleRestoreTimer = null;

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

  function getCountdownTo0300Text() {
    if (!gameState) return "";
    if (gameState.phase === "night") return "異常連線進行中";
    const curMins = parseTimeToMinutes(gameState.currentTime || "08:30");
    if (curMins === null) return "距離下次 03:00 計算中";
    // 下一次 03:00（180 分鐘）：若目前 >= 03:00 則為隔日 03:00（1620 分鐘）
    const targetMins = curMins >= 180 ? 1620 : 180;
    const diff = targetMins - curMins;
    const hrs = Math.floor(diff / 60);
    const mins = diff % 60;
    return `距離下次 03:00 尚餘 ${hrs} 小時 ${mins} 分鐘`;
  }

  /**
   * 統一時間管理函式 syncGameClock(timeStr, options)
   * - force: true 時強制重置為新時段起始時間（如早晨 08:30 / 09:00 或凌晨 03:00）
   * - force: false 時嚴格往前推進，絕不倒退，確保狀態列與最新對話時間 100% 同步
   */
  function syncGameClock(timeStr, { force = false } = {}) {
    if (!gameState) return "03:00";
    if (!gameState.currentTime) {
      gameState.currentTime = gameState.phase === "night" ? "03:00" : "08:30";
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

    const statusTimeEl = $("status-time");
    if (statusTimeEl) statusTimeEl.textContent = gameState.currentTime;

    const countdownEl = $("home-next-0300");
    if (countdownEl) countdownEl.textContent = getCountdownTo0300Text();

    return gameState.currentTime;
  }

  /* ========================================================================
     3. Web Audio API 程式化恐怖音效引擎（零外部音檔）
     ======================================================================== */
  const SoundEngine = {
    ctx: null,
    enabled: true,
    droneOsc1: null,
    droneOsc2: null,
    droneGain: null,
    droneFilter: null,

    unlock() {
      if (!this.ctx) {
        const AudioCtx = window.AudioContext || window.webkitAudioContext;
        if (!AudioCtx) return;
        this.ctx = new AudioCtx();
      }
      if (this.ctx.state === "suspended") {
        this.ctx.resume().catch(() => {});
      }
    },

    setEnabled(flag) {
      this.enabled = Boolean(flag);
      if (!this.enabled) {
        this.stopDrone();
      } else if (gameState && gameState.phase === "night") {
        this.playDrone(gameState.anomalyLevel);
      }
    },

    playDrone(anomalyLevel) {
      if (!this.enabled) return;
      this.unlock();
      if (!this.ctx) return;

      const now = this.ctx.currentTime;
      const lvl = clamp(anomalyLevel || 0, 0, 100);
      const targetGain = 0.018 + (lvl / 100) * 0.065;
      const targetFreq1 = 46 + (lvl / 100) * 8;
      const targetFreq2 = 52.5 + (lvl / 100) * 11.5;
      const targetCutoff = 120 + (lvl / 100) * 260;

      if (!this.droneOsc1) {
        this.droneOsc1 = this.ctx.createOscillator();
        this.droneOsc2 = this.ctx.createOscillator();
        this.droneFilter = this.ctx.createBiquadFilter();
        this.droneGain = this.ctx.createGain();

        this.droneOsc1.type = "sine";
        this.droneOsc2.type = "triangle";
        this.droneFilter.type = "lowpass";

        this.droneOsc1.frequency.setValueAtTime(targetFreq1, now);
        this.droneOsc2.frequency.setValueAtTime(targetFreq2, now);
        this.droneFilter.frequency.setValueAtTime(targetCutoff, now);
        this.droneGain.gain.setValueAtTime(0.0001, now);

        this.droneOsc1.connect(this.droneFilter);
        this.droneOsc2.connect(this.droneFilter);
        this.droneFilter.connect(this.droneGain);
        this.droneGain.connect(this.ctx.destination);

        this.droneOsc1.start(now);
        this.droneOsc2.start(now);
      }

      this.droneOsc1.frequency.exponentialRampToValueAtTime(targetFreq1, now + 0.8);
      this.droneOsc2.frequency.exponentialRampToValueAtTime(targetFreq2, now + 0.8);
      this.droneFilter.frequency.exponentialRampToValueAtTime(targetCutoff, now + 0.8);
      this.droneGain.gain.cancelScheduledValues(now);
      this.droneGain.gain.linearRampToValueAtTime(targetGain, now + 0.9);
    },

    stopDrone() {
      if (!this.ctx || !this.droneGain) return;
      const now = this.ctx.currentTime;
      this.droneGain.gain.cancelScheduledValues(now);
      this.droneGain.gain.linearRampToValueAtTime(0.0001, now + 0.5);
    },

    play0300Chime() {
      if (!this.enabled) return;
      this.unlock();
      if (!this.ctx) return;

      const now = this.ctx.currentTime;
      const notes = [1174.66, 1760.0, 1183.5];
      notes.forEach((freq, idx) => {
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        osc.type = idx === 2 ? "triangle" : "sine";
        osc.frequency.setValueAtTime(freq, now + idx * 0.06);

        gain.gain.setValueAtTime(0.0001, now + idx * 0.06);
        gain.gain.linearRampToValueAtTime(idx === 2 ? 0.035 : 0.075, now + idx * 0.06 + 0.015);
        gain.gain.exponentialRampToValueAtTime(0.0001, now + idx * 0.06 + 1.35);

        osc.connect(gain);
        gain.connect(this.ctx.destination);
        osc.start(now + idx * 0.06);
        osc.stop(now + idx * 0.06 + 1.4);
      });
    },

    playGlitchNoise(duration = 0.22) {
      if (!this.enabled) return;
      this.unlock();
      if (!this.ctx) return;

      const now = this.ctx.currentTime;
      const bufferSize = Math.floor(this.ctx.sampleRate * duration);
      const buffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
      const data = buffer.getChannelData(0);
      for (let i = 0; i < bufferSize; i++) {
        data[i] = (Math.random() * 2 - 1) * (i % 7 === 0 ? 0.9 : 0.45);
      }

      const noise = this.ctx.createBufferSource();
      noise.buffer = buffer;

      const filter = this.ctx.createBiquadFilter();
      filter.type = "bandpass";
      filter.frequency.setValueAtTime(1400, now);
      filter.frequency.exponentialRampToValueAtTime(320, now + duration);
      filter.Q.value = 1.6;

      const gain = this.ctx.createGain();
      gain.gain.setValueAtTime(0.09, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + duration);

      noise.connect(filter);
      filter.connect(gain);
      gain.connect(this.ctx.destination);
      noise.start(now);
      noise.stop(now + duration);
    },

    playTypingTick() {
      if (!this.enabled || !this.ctx) return;
      const now = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = "triangle";
      osc.frequency.setValueAtTime(520 + Math.random() * 140, now);
      gain.gain.setValueAtTime(0.018, now);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.035);
      osc.connect(gain);
      gain.connect(this.ctx.destination);
      osc.start(now);
      osc.stop(now + 0.04);
    },

    playHeartbeat() {
      if (!this.enabled) return;
      this.unlock();
      if (!this.ctx) return;

      const now = this.ctx.currentTime;
      [0, 0.24].forEach((offset, idx) => {
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        osc.type = "sine";
        osc.frequency.setValueAtTime(idx === 0 ? 64 : 54, now + offset);
        osc.frequency.exponentialRampToValueAtTime(32, now + offset + 0.16);

        gain.gain.setValueAtTime(0.001, now + offset);
        gain.gain.linearRampToValueAtTime(idx === 0 ? 0.16 : 0.11, now + offset + 0.025);
        gain.gain.exponentialRampToValueAtTime(0.0001, now + offset + 0.2);

        osc.connect(gain);
        gain.connect(this.ctx.destination);
        osc.start(now + offset);
        osc.stop(now + offset + 0.22);
      });
    }
  };

  /* ========================================================================
     4. 真實相片路徑解析器 + 恐怖濾鏡疊加（棄用幾何火柴人 Canvas）
     ======================================================================== */
  const PhotoAssets = {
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
     5. 動態佔位符替換器
     ======================================================================== */
  function fmt(str) {
    if (!str || typeof str !== "string") return "";
    if (!gameState) return str;
    const cityCfg = DATA.meta.cities[gameState.player.city] || DATA.meta.cities["香港"];
    const anchorNpcObj = DATA.npcs[gameState.truth.anomalyNPC];
    const predObj = DATA.predictions[gameState.truth.testPrediction];
    const smearName = getSmearTargetName();

    return str
      .replace(/\{\{playerName\}\}/g, gameState.player.name)
      .replace(/\{\{city\}\}/g, gameState.player.city)
      .replace(/\{\{stationName\}\}/g, cityCfg.stationName)
      .replace(/\{\{districtSouth\}\}/g, cityCfg.districtSouth)
      .replace(/\{\{newsOutlet\}\}/g, cityCfg.newsOutlet)
      .replace(/\{\{attemptCount\}\}/g, String(metaState.attemptCount))
      .replace(/\{\{attemptCountMinus1\}\}/g, String(Math.max(1, metaState.attemptCount - 1)))
      .replace(/\{\{attemptCountPlus1\}\}/g, String(metaState.attemptCount + 1))
      .replace(/\{\{anchorNPC\}\}/g, anchorNpcObj ? anchorNpcObj.name : "周予安")
      .replace(/\{\{smearTargetName\}\}/g, smearName)
      .replace(/\{\{predictionText\}\}/g, predObj ? fmtBasic(predObj.day1Text) : "")
      .replace(/\{\{topTrustNPC\}\}/g, getTopNpcName("trust"))
      .replace(/\{\{topAffectionOrAnchorNPC\}\}/g, getTopAffectionOrAnchorName());
  }

  function fmtBasic(str) {
    if (!str || !gameState) return str || "";
    return str
      .replace(/\{\{playerName\}\}/g, gameState.player.name)
      .replace(/\{\{city\}\}/g, gameState.player.city);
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
  function showSysModal({ title, body, danger = false, buttons = [{ label: "確定" }] }) {
    const overlay = $("sys-modal-overlay");
    const card = $("sys-modal-card");
    $("sys-modal-title").textContent = title || "系統提示";
    $("sys-modal-body").textContent = body || "";
    card.classList.toggle("modal-danger", Boolean(danger));

    const actionsEl = $("sys-modal-actions");
    actionsEl.innerHTML = "";
    buttons.forEach((btn) => {
      const el = document.createElement("button");
      el.type = "button";
      el.className = "sys-modal-btn" + (btn.danger ? " danger" : "");
      el.textContent = btn.label;
      el.addEventListener("click", () => {
        SoundEngine.playTypingTick();
        overlay.classList.add("hidden");
        if (typeof btn.onClick === "function") btn.onClick();
      });
      actionsEl.appendChild(el);
    });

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
    setTimeout(() => {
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
    setTimeout(() => screen.classList.remove("glitch-burst"), strong ? 400 : 250);
  }

  /* ========================================================================
     7. World Seed 生成與新局狀態初始化
     ======================================================================== */
  function createNewGameState(playerConfig) {
    const anomalyNPC = pickRandom(ALL_NPC_IDS);
    const shuffledAnoms = DATA.anchorAnomalyPool.map((a) => a.id).sort(() => Math.random() - 0.5);
    const nonAnchors = ALL_NPC_IDS.filter((id) => id !== anomalyNPC);

    // 5 選 1 聯絡人身份（透過 localStorage.lastIdentity 避免連續兩局抽中同一身份）
    const filteredIdentities = ALL_IDENTITY_IDS.filter((id) => id !== metaState.lastIdentity);
    const contactIdentity = pickRandom(filteredIdentities.length > 0 ? filteredIdentities : ALL_IDENTITY_IDS);
    metaState.lastIdentity = contactIdentity;

    // 4 選 1 storyArc（透過 localStorage.lastStoryArc 避免連續兩局抽中同一主線）
    const allArcs = Object.keys(DATA.storyArcs);
    const filteredArcs = allArcs.filter((id) => id !== metaState.lastStoryArc);
    const storyArc = pickRandom(filteredArcs.length > 0 ? filteredArcs : allArcs);
    metaState.lastStoryArc = storyArc;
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
      day7Crisis: pickRandom(["wedding_vanish", "midnight_crash", "identity_erasure"]),
      testPrediction: pickRandom(["P1", "P2", "P3", "P4"]),
      storyArc,
      npcDailySelection,
      day5StormId: pickRandom(DATA.day5SocialStormPool.map((s) => s.id)),
      anchorAnomalies: [shuffledAnoms[0], shuffledAnoms[1]],
      redHerring: {
        npcId: pickRandom(nonAnchors),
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
      npcStates.lin_zhixia.affection += 12;
      npcStates.lin_zhixia.trust += 8;
    } else if (playerConfig.relationship === "breakup") {
      npcStates.lin_zhixia.affection -= 8;
      npcStates.lin_zhixia.suspicion += 8;
    }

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
      dailyQuestionLeft: 1,
      viewMode: playerConfig.viewMode || "cinema",
      anomalyAppUnlocked: false,
      silentMutated: false,
      flags: {
        day1NormalReplied: false,
        day1PhotoAdded: false,
        predictionVerified: false,
        predictionDeviated: false,
        day3ChoiceMade: false,
        day3AnchorTriggered: false,
        day4Anchor2Triggered: false,
        redHerringTriggered: false,
        discoveredMandela: false,
        day4HangoutDone: false,
        day5AnchorReplied: false,
        day5TxHijacked: false,
        day6Confessed: false,
        day6Accused: false,
        day6GuessedIdentity: null,
        misjudgedInsiderAsImposter: false,
        antiRefreshTriggered: false,
        acceptedDay3Date: true
      },
      npcs: npcStates,
      usedEvents: [],
      activeEventCards: [],
      chats: {
        unknown: { id: "unknown", unread: 0, messages: [], pendingOptions: [], optionQueue: [] },
        lin_zhixia: { id: "lin_zhixia", unread: 0, messages: [], pendingOptions: [], optionQueue: [] },
        sister_nian: { id: "sister_nian", unread: 0, messages: [], pendingOptions: [], optionQueue: [] },
        zhou_yuan: { id: "zhou_yuan", unread: 0, messages: [], pendingOptions: [], optionQueue: [] },
        xu_jiayan: { id: "xu_jiayan", unread: 0, messages: [], pendingOptions: [], optionQueue: [] },
        dr_gu: { id: "dr_gu", unread: 0, messages: [], pendingOptions: [], optionQueue: [] },
        reporter_song: { id: "reporter_song", unread: 0, messages: [], pendingOptions: [], optionQueue: [] }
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
      canAdvance: false,
      advanceLabel: ""
    };
  }

  function migrateLoadedState(state) {
    if (!state) return null;
    if (!state.currentTime) {
      // 舊存檔相容：依最新訊息時間或階段推算正確時鐘
      let latest = state.phase === "night" ? "03:00" : "08:30";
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
    if (!state.npcs) state.npcs = {};
    ALL_NPC_IDS.forEach((id) => {
      if (!state.npcs[id]) state.npcs[id] = { ...DATA.npcs[id].initialStats };
    });
    if (!state.chats) state.chats = {};
    ["unknown", ...ALL_NPC_IDS].forEach((id) => {
      if (!state.chats[id]) {
        state.chats[id] = { id, unread: 0, messages: [], pendingOptions: [], optionQueue: [] };
      }
      if (!Array.isArray(state.chats[id].optionQueue)) state.chats[id].optionQueue = [];
    });
    if (state.truth && state.truth.npcDailySelection) {
      ALL_NPC_IDS.forEach((id) => {
        if (!state.truth.npcDailySelection[id]) {
          state.truth.npcDailySelection[id] = { day1: 0, day2: 0, day4: 0 };
        }
      });
    }
    if (state.truth && !Array.isArray(state.truth.anchorAnomalies)) {
      const shuf = DATA.anchorAnomalyPool.map((a) => a.id).sort(() => Math.random() - 0.5);
      state.truth.anchorAnomalies = [shuf[0], shuf[1]];
    }
    if (state.truth && !state.truth.redHerring) {
      const nonA = ["lin_zhixia", "zhou_yuan", "xu_jiayan"].filter((id) => id !== state.truth.anomalyNPC);
      state.truth.redHerring = { npcId: nonA[0], herringId: DATA.redHerringPool[0].id, day: 2 };
    }
    if (state.truth && !state.truth.storyArc) {
      state.truth.storyArc = "arc_bistro";
    }
    if (state.truth && !state.truth.npcDailySelection) {
      state.truth.npcDailySelection = {
        lin_zhixia: { day1: 0, day2: 0, day4: 0 },
        zhou_yuan: { day1: 0, day2: 0, day4: 0 },
        xu_jiayan: { day1: 0, day2: 0, day4: 0 }
      };
    }
    if (state.truth && !state.truth.day5StormId) {
      state.truth.day5StormId = DATA.day5SocialStormPool[0].id;
    }
    if (Array.isArray(state.photos)) {
      state.photos.forEach((p) => {
        delete p.loadFailed;
        delete p.imgError;
      });
    }
    return state;
  }

  function saveGame() {
    if (!gameState) return;
    try {
      localStorage.setItem(LS_SAVE_KEY, JSON.stringify(gameState));
    } catch (_) {}
  }

  function loadSavedGame() {
    try {
      const raw = localStorage.getItem(LS_SAVE_KEY);
      return raw ? migrateLoadedState(JSON.parse(raw)) : null;
    } catch (_) {
      return null;
    }
  }

  /* ========================================================================
     8. 視覺主題、狀態列與螢幕切換
     ======================================================================== */
  function updateThemeAndStatus() {
    if (!gameState) return;
    const body = document.body;
    body.classList.remove("theme-day", "theme-0300", "theme-corrupted");

    if (gameState.phase === "ending" && gameState.finalTheme) {
      body.classList.add(gameState.finalTheme);
    } else if (gameState.day >= 6 || gameState.anomalyLevel >= 70 || gameState.timelineStability <= 35) {
      body.classList.add("theme-corrupted");
    } else if (gameState.phase === "night") {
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
      const shouldDim = gameState.phase === "night" && (app === "feed" || app === "finance");
      btn.classList.toggle("app-locked", shouldDim);
    });

    // 隱藏 03:00 App 解鎖狀態
    $("app-icon-0300").classList.toggle("hidden", !gameState.anomalyAppUnlocked);

    // 音效低頻環境嗡鳴連動
    if (gameState.phase === "night" || isCorrupted) {
      SoundEngine.playDrone(gameState.anomalyLevel);
    } else {
      SoundEngine.stopDrone();
    }

    // 側邊控制台標籤同步
    $("console-attempt-text").textContent = `ATTEMPT #${metaState.attemptCount}`;
    $("label-view-mode").textContent = gameState.viewMode === "cinema" ? "電影模式" : "第一人稱";
    $("home-mode-pill").textContent = gameState.viewMode === "cinema" ? "電影模式" : "第一人稱";
  }

  function showScreen(screenId) {
    document.querySelectorAll(".screen").forEach((s) => s.classList.remove("active"));
    const target = $(screenId);
    if (target) target.classList.add("active");

    const showStatus = screenId === "screen-home" || screenId === "app-container" || screenId === "screen-ending";
    $("status-bar").classList.toggle("hidden", !showStatus);

    if (screenId === "screen-home") {
      renderHome();
    }
  }

  function openApp(appName) {
    if (!gameState) return;
    SoundEngine.playTypingTick();

    if (gameState.phase === "night" && (appName === "feed" || appName === "finance")) {
      showSysModal({
        title: "03:00 訊號干擾",
        body: "異常連線進行期間，該應用程式暫時無法連線至外部伺服器。請先前往『訊息』、相簿或備忘錄處理 03:00 異常。",
        buttons: [{ label: "知道了" }]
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
    if (appName === "anomaly") renderAnomalyTerminal();

    renderHomeBadges();
    saveGame();
  }

  /* ========================================================================
     9. 桌面渲染與日程推進控制
     ======================================================================== */
  function renderHome() {
    if (!gameState) return;
    const cityCfg = DATA.meta.cities[gameState.player.city] || DATA.meta.cities["香港"];
    const weather = cityCfg.weatherByDay[clamp(gameState.day - 1, 0, 6)];
    const phaseText = gameState.phase === "night" ? "凌晨 03:00" : "白天日常";

    $("home-day-label").textContent = `DAY ${gameState.day} ・ ${phaseText}`;
    $("home-city-weather").textContent = `${gameState.player.city} ・ ${weather}`;
    $("home-objective-text").textContent = fmt(gameState.objectiveText);
    $("home-next-0300").textContent = getCountdownTo0300Text();

    const banner = $("home-action-banner");
    if (gameState.canAdvance) {
      banner.classList.remove("hidden");
      $("home-action-label").textContent = fmt(gameState.advanceLabel || "已完成當前階段調查");
      $("btn-advance-time").textContent = getAdvanceButtonText();
    } else {
      banner.classList.add("hidden");
    }

    renderHomeBadges();
    updateThemeAndStatus();
  }

  function renderHomeBadges() {
    if (!gameState) return;
    const msgUnread = Object.values(gameState.chats).reduce((sum, c) => sum + (c.unread || 0), 0);
    gameState.unreadBadges.messages = msgUnread;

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
    if (!gameState) return "繼續";
    if (gameState.day === 1 && gameState.phase === "night") return "天亮：進入 Day 1 白天";
    if (gameState.day === 1 && gameState.phase === "day") return "結束今天，進入 Day 2";
    if (gameState.phase === "day") return "結束今天，進入深夜 02:59";
    if (gameState.phase === "night" && gameState.day < 6) return `進入 Day ${gameState.day + 1} 清晨`;
    if (gameState.phase === "night" && gameState.day === 6) return "迎接 Day 7 終局";
    return "繼續";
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
    const weekday = DATA.meta.weekdays[dayIdx];
    $("lock-date").textContent = `${DATA.meta.startMonth}月${dayNum}日 ${weekday}`;
    $("lock-date-alt").textContent = `${DATA.meta.startMonth}月${dayNum + 7}日 ${weekday}`;
    $("lock-date-alt").classList.toggle("hidden", gameState.day < 5);

    const clockEl = $("lock-clock");
    const notifBox = $("lock-notifications");
    const easterEl = $("lock-realtime-easter-egg");
    notifBox.innerHTML = "";
    easterEl.classList.add("hidden");

    clockEl.textContent = "02:59";
    clockEl.classList.remove("clock-0300", "clock-tick");
    SoundEngine.stopDrone();

    try { sessionStorage.setItem(SS_ACTIVE_0300_KEY, "1"); } catch (_) {}

    const unlockBtn = $("btn-unlock-phone");
    unlockBtn.disabled = true;
    unlockBtn.style.opacity = "0.4";

    setTimeout(() => {
      const flash = $("fx-screen-flash");
      flash.classList.remove("active");
      void flash.offsetWidth;
      flash.classList.add("active");

      clockEl.textContent = "03:00";
      clockEl.classList.add("clock-0300", "clock-tick");
      syncGameClock("03:00", { force: true });
      SoundEngine.play0300Chime();
      SoundEngine.playDrone(gameState.anomalyLevel);

      // 現實時間 02:00–04:00 彩蛋
      const realHour = new Date().getHours();
      if (realHour >= DATA.meta.realtimeEasterEgg.startHour && realHour < DATA.meta.realtimeEasterEgg.endHour) {
        easterEl.textContent = DATA.meta.realtimeEasterEgg.text;
        easterEl.classList.remove("hidden");
      }

      (notifications || []).forEach((n, idx) => {
        setTimeout(() => {
          const card = document.createElement("div");
          card.className = "lock-notif-card" + (n.anomaly ? " notif-anomaly" : "");
          card.innerHTML = `
            <div class="lock-notif-head">
              <span class="lock-notif-app"><span class="lock-notif-dot"></span>${n.app} ・ ${n.sender}</span>
              <span>現在</span>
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

    if (cinemaTimer) clearInterval(cinemaTimer);
    cinemaTimer = setInterval(() => {
      if (idx < fullText.length) {
        textEl.textContent += fullText[idx++];
        if (idx % 3 === 0) SoundEngine.playTypingTick();
      } else {
        finished = true;
        clearInterval(cinemaTimer);
        cinemaTimer = null;
      }
    }, 34);

    $("btn-cinema-next").onclick = () => {
      SoundEngine.playTypingTick();
      if (!finished) {
        clearInterval(cinemaTimer);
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
  function pushMessage(chatId, msg) {
    const chat = gameState.chats[chatId];
    if (!chat) return;

    // 嚴格同步手機時鐘：若訊息帶有較晚的時間戳，先同步推進狀態列時間
    let msgTime = msg.time;
    if (msgTime) {
      syncGameClock(msgTime);
    } else {
      msgTime = gameState.currentTime || (gameState.phase === "night" ? "03:00" : "08:30");
    }

    // 聊天室跨日分隔線（當該聊天室進入新的一天時自動插入低調日期標記）
    const curDayTag = `DAY_${gameState.day}`;
    if (msg.sender !== "system" && chat.lastDayTag && chat.lastDayTag !== curDayTag) {
      const dNum = DATA.meta.startDayOfMonth + (gameState.day - 1);
      chat.messages.push({
        id: "div_" + gameState.day + "_" + chatId,
        sender: "system",
        text: `── Day ${gameState.day} ・ ${DATA.meta.startMonth}/${String(dNum).padStart(2, "0")} ──`,
        time: msgTime,
        read: true,
        recalled: false,
        altered: false
      });
    }
    if (msg.sender !== "system") {
      chat.lastDayTag = curDayTag;
    }

    chat.messages.push({
      id: msg.id || ("m_" + Date.now() + "_" + Math.random().toString(36).slice(2, 6)),
      sender: msg.sender || "incoming",
      text: msg.text,
      time: msgTime,
      read: msg.read !== undefined ? msg.read : true,
      recalled: Boolean(msg.recalled),
      altered: Boolean(msg.altered),
      photoId: msg.photoId || null
    });
    if (msg.sender === "incoming" && currentChatId !== chatId) {
      chat.unread = (chat.unread || 0) + 1;
    }
    renderHomeBadges();
  }

  function renderMessagesList() {
    $("msg-list-view").classList.add("active");
    $("msg-chat-view").classList.remove("active");
    currentChatId = null;

    const pinnedBox = $("msg-pinned-list");
    const normalBox = $("msg-normal-list");
    pinnedBox.innerHTML = "";
    normalBox.innerHTML = "";

    const totalUnread = Object.values(gameState.chats).reduce((s, c) => s + (c.unread || 0), 0);
    $("msg-total-unread").textContent = totalUnread > 0 ? `${totalUnread} 則未讀` : "";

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
          <span class="contact-name">未知聯絡人（無號碼）</span>
          <span class="contact-time">${uLast ? uLast.time : "03:00"}</span>
        </span>
        <span class="contact-preview">${uLast ? uLast.text : "尚無對話紀錄"}</span>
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
        <span class="contact-avatar">${npcMeta.avatarChar}</span>
        <span class="contact-body">
          <span class="contact-top">
            <span class="contact-name">${npcMeta.name}</span>
            <span class="contact-time">${last ? last.time : ""}</span>
          </span>
          <span class="contact-preview">${last ? last.text : "點擊查看對話"}</span>
        </span>
        ${chat.unread > 0 ? `<span class="contact-unread">${chat.unread}</span>` : ""}
      `;
      item.addEventListener("click", () => openChatRoom(id));
      normalBox.appendChild(item);
    });
  }

  function openChatRoom(chatId) {
    SoundEngine.playTypingTick();
    currentChatId = chatId;
    const chat = gameState.chats[chatId];
    if (!chat) return;
    chat.unread = 0;
    renderHomeBadges();

    $("msg-list-view").classList.remove("active");
    $("msg-chat-view").classList.add("active");

    const isUnknown = chatId === "unknown";
    $("chat-contact-name").textContent = isUnknown ? "未知聯絡人（無號碼）" : DATA.npcs[chatId].name;
    $("chat-contact-status").textContent = isUnknown
      ? (gameState.phase === "night" ? "03:00 連線中・無法封鎖" : "離線・無法查詢來源")
      : (DATA.npcs[chatId].role);

    const qBar = $("chat-question-bar");
    if (isUnknown && gameState.phase === "night" && gameState.day <= 6) {
      qBar.classList.remove("hidden");
      qBar.classList.toggle("quota-used", gameState.dailyQuestionLeft <= 0);
      $("question-quota-count").textContent = `${gameState.dailyQuestionLeft} / 1`;
    } else {
      qBar.classList.add("hidden");
    }

    $("btn-chat-profile").onclick = () => {
      if (isUnknown) {
        showSysModal({
          title: "未知聯絡人",
          body: "無電信商註冊號碼、無法封鎖、無法刪除對話紀錄。\n系統僅標記：來源時間軸不明。",
          danger: true,
          buttons: [{ label: "關閉" }]
        });
      } else {
        const n = DATA.npcs[chatId];
        showSysModal({
          title: `${n.name}（${n.role}）`,
          body: `${n.profileBio}\n\n說話風格：${n.speechStyle}`,
          buttons: [{ label: "關閉" }]
        });
      }
    };

    renderChatMessages(chatId);
    renderChatOptions(chatId);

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
        setTimeout(() => {
          if (currentChatId === "unknown" && !gameState.flags.discoveredMandela) {
            triggerMandelaDiscovered();
          }
        }, 1800);
      }
    }

    saveGame();
  }

  function renderChatMessages(chatId) {
    const chat = gameState.chats[chatId];
    const box = $("chat-messages");
    box.innerHTML = "";
    chat.messages.forEach((m) => {
      const row = document.createElement("div");
      row.className = `msg-row ${m.sender}`;
      if (m.photoId) {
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
            cap.textContent = m.text;
            cardBtn.appendChild(cap);
          }
          cardBtn.addEventListener("click", () => openLightbox(photo.id));
          row.appendChild(cardBtn);
        }
      } else {
        const bubbleCls = "msg-bubble" + (m.recalled ? " msg-recalled" : "") + (m.altered ? " msg-altered" : "");
        row.innerHTML = `<div class="${bubbleCls}"></div>`;
        row.querySelector(".msg-bubble").textContent = m.text;
      }

      if (m.sender === "incoming" || m.sender === "outgoing") {
        const meta = document.createElement("div");
        meta.className = "msg-meta";
        meta.innerHTML = `<span>${m.time}</span>` + (m.sender === "outgoing" && m.read ? `<span class="msg-read">已讀</span>` : "");
        row.appendChild(meta);
      }
      box.appendChild(row);
    });
    box.scrollTop = box.scrollHeight;
  }

  /**
   * 確保同一聊天室同一時間只顯示當前對話對應的選項，避免事件卡與主線選項堆疊
   */
  function enqueueChatOptions(chatId, options, { replace = false } = {}) {
    const chat = gameState.chats[chatId];
    if (!chat) return;
    if (!Array.isArray(chat.optionQueue)) chat.optionQueue = [];
    if (replace || chat.pendingOptions.length === 0) {
      chat.pendingOptions = options.slice();
    } else {
      chat.optionQueue.push(options.slice());
    }
    if (currentChatId === chatId) renderChatOptions(chatId);
  }

  function advanceChatOptionQueue(chatId) {
    const chat = gameState.chats[chatId];
    if (!chat || !Array.isArray(chat.optionQueue)) return;
    if (chat.pendingOptions.length === 0 && chat.optionQueue.length > 0) {
      chat.pendingOptions = chat.optionQueue.shift();
      if (currentChatId === chatId) renderChatOptions(chatId);
    }
  }

  function renderChatOptions(chatId) {
    const chat = gameState.chats[chatId];
    const box = $("chat-reply-options");
    box.innerHTML = "";

    const opts = chat.pendingOptions || [];
    if (opts.length === 0) {
      $("chat-input-placeholder").textContent =
        chatId === "unknown" && gameState.phase === "day"
          ? "訊號已斷開，等待下次 03:00…"
          : "目前沒有可回覆的選項";
      return;
    }

    $("chat-input-placeholder").textContent = "請點擊上方回覆或提問…";
    opts.forEach((opt) => {
      if (opt.requiresFlag && !gameState.flags[opt.requiresFlag]) return;
      if (opt.isFormal && gameState.dailyQuestionLeft <= 0) return;

      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "reply-btn" + (opt.isFormal ? " reply-formal" : "");
      btn.innerHTML = `<span>${fmt(opt.label)}</span>` + (opt.isFormal ? `<span class="reply-tag">正式提問</span>` : "");
      btn.addEventListener("click", () => handleChatOptionClick(chatId, opt));
      box.appendChild(btn);
    });
  }

  function sendDelayedIncoming(chatId, text, { suspense = false, glitch = false, senderType = "incoming", explicitTime = null } = {}, callback) {
    const indicator = $("chat-typing-indicator");
    const isViewing = currentChatId === chatId;

    const finish = () => {
      if (isViewing) indicator.classList.add("hidden");
      const nextTime = explicitTime || addMinutes(gameState.currentTime, 1);
      syncGameClock(nextTime);
      pushMessage(chatId, { sender: senderType, text: fmt(text), time: gameState.currentTime });
      if (glitch) triggerGlitchBurst(false);
      else SoundEngine.playTypingTick();
      if (currentChatId === chatId) renderChatMessages(chatId);
      saveGame();
      if (typeof callback === "function") callback();
    };

    if (!isViewing) {
      setTimeout(finish, 450);
      return;
    }

    $("typing-sender-name").textContent = chatId === "unknown" ? "未知聯絡人正在輸入" : `${DATA.npcs[chatId].name} 正在輸入`;
    indicator.classList.remove("hidden");

    if (suspense) {
      setTimeout(() => {
        if (currentChatId === chatId) indicator.classList.add("hidden");
        setTimeout(() => {
          if (currentChatId === chatId) indicator.classList.remove("hidden");
          setTimeout(finish, 850);
        }, 1050);
      }, 2100);
    } else {
      setTimeout(finish, 900);
    }
  }

  /* ========================================================================
     13. 對話選項處理中心（同步推進時鐘 + 串連 Day 1–6 所有分支）
     ======================================================================== */
  function applyEffects(eff) {
    if (!eff) return;
    if (typeof eff.trustContact === "number") gameState.trustContact = clamp(gameState.trustContact + eff.trustContact, 0, 100);
    if (typeof eff.timelineStability === "number") gameState.timelineStability = clamp(gameState.timelineStability + eff.timelineStability, 0, 100);
    if (typeof eff.anomalyLevel === "number") gameState.anomalyLevel = clamp(gameState.anomalyLevel + eff.anomalyLevel, 0, 100);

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
    SoundEngine.playTypingTick();
    const chat = gameState.chats[chatId];

    // 玩家剛回覆時，將玩家回覆氣泡設為當前狀態列時間 + 1 分鐘並同步推進時鐘
    const replyTime = addMinutes(gameState.currentTime, 1);
    syncGameClock(replyTime);
    pushMessage(chatId, { sender: "outgoing", text: fmt(opt.playerText || opt.label), time: gameState.currentTime });
    renderChatMessages(chatId);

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
      const replyText = opt.isProbe ? opt.anomaly.probeReply : opt.anomaly.brushReply;
      applyEffects({ targetAnchor: true, anomalyAwareness: opt.isProbe ? 25 : 8 });
      if (opt.isProbe) {
        addClue(`clue_${opt.anomaly.id}`, opt.anomaly.title, opt.anomaly.clueText);
      }
      sendDelayedIncoming(chatId, replyText, { suspense: false }, () => {
        advanceChatOptionQueue(chatId);
        saveGame();
      });
      return;
    }

    if (opt.kind === "red_herring_reply") {
      chat.pendingOptions = [];
      renderChatOptions(chatId);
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
      sendDelayedIncoming(chatId, opt.contactReply, { suspense: false }, () => {
        chat.pendingOptions = prevOptions.filter((o) => o.isFormal);
        renderChatOptions(chatId);
      });
      return;
    }

    if (opt.kind === "formal_question") {
      gameState.dailyQuestionLeft = 0;
      applyEffects(opt.effects);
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
        } else {
          const disconnect = DATA.days[gameState.day].night0300.disconnectNotice;
          pushMessage("unknown", { sender: "system", text: disconnect });
          gameState.canAdvance = true;
          gameState.advanceLabel = `Day ${gameState.day} 凌晨通訊已結束`;
          gameState.objectiveText = `返回桌面點擊下方推進按鈕，進入 Day ${gameState.day + 1}。`;
          if (currentChatId === "unknown") renderChatMessages("unknown");
          renderHome();
          saveGame();
        }
      });
      return;
    }

    if (opt.kind === "day6_accusation") {
      gameState.dailyQuestionLeft = 0;
      gameState.flags.day6Accused = true;
      const d6n = DATA.days[6].night0300;
      const realId = gameState.truth.contactIdentity;
      let reply = "";

      gameState.flags.day6GuessedIdentity = opt.guessIdentity;
      if (opt.guessIdentity === "none") {
        gameState.truthSolved = false;
        reply = d6n.refuseResponse;
      } else if (opt.guessIdentity === realId) {
        gameState.truthSolved = true;
        reply = d6n.correctResponses[realId];
      } else {
        gameState.truthSolved = false;
        if (realId === "guilty_insider" && opt.guessIdentity === "imposter") {
          gameState.flags.misjudgedInsiderAsImposter = true;
          reply = "「……你真的把我當成企圖奪權的怪物了嗎？我冒著被滅口的風險把 1209 檔案掛進緩衝區，你卻連底層日誌都不肯細看。隨你吧，你若明天選擇封鎖，這一切就會徹底被抹平。」";
        } else if (realId === "desperate_shifter" && opt.guessIdentity === "alt_lover") {
          reply = "「……（對方停頓了許久，語氣突然變得極度溫柔哀傷）原來你還記得那種失去重要之人的痛。既然你懂我，明晚別告訴任何人，一個人去北岸舊防波堤側門等我，好嗎？」";
        } else {
          reply = d6n.wrongResponses[realId];
        }
      }
      addClue("clue_day6_confront", "Day 6 凌晨對質紀錄", "已於第六晚向 03:00 聯絡人提出最終立場與質疑，等待第七日收束。");

      sendDelayedIncoming("unknown", reply, { suspense: true, glitch: true }, () => {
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

    if (opt.kind === "day3_butterfly") {
      gameState.flags.day3ChoiceMade = true;
      applyEffects(opt.effects);

      if (opt.newTimeline !== gameState.timeline) {
        gameState.timeline = opt.newTimeline;
        triggerGlitchBurst(false);
        showToast("時間線偏移偵測", `當前時間線已由 T0 切換至 ${opt.newTimeline}`, true);
      }

      // 傍晚事件後時間推進至 19:40，再觸發 21:15 錨點記憶異常，時序完全吻合
      syncGameClock("19:38");
      gameState.timelineLog.push({ id: "tl_d3", label: `Day 3 [${gameState.timeline}]`, text: fmt(opt.timelineLog) });
      gameState.newsItems.unshift({
        id: "news_d3_gas",
        source: fmt("{{newsOutlet}}"),
        time: "Day 3 19:25",
        headline: fmt(opt.newsHeadline),
        summary: fmt(opt.newsSummary)
      });
      gameState.unreadBadges.feed += 1;

      const hostId = opt.hostNpcId || chatId;
      const secId = opt.secondaryNpcId || "xu_jiayan";
      sendDelayedIncoming(hostId, opt.hostReply || opt.linReply, { explicitTime: "19:39" }, () => {
        syncGameClock("19:40");
        if (opt.secondaryReply || opt.xuReply) {
          pushMessage(secId, { sender: "incoming", text: fmt(opt.secondaryReply || opt.xuReply), time: "19:40" });
        }
        if (opt.id === "arc_archive_enter") {
          unlockExtraPhoto("elevator_dark", {
            chatId: "xu_jiayan",
            chatCaption: "剛才停電卡在五樓時拍下的電梯畫面，已同步存入相簿。",
            time: "19:41"
          });
        } else if (opt.id === "arc_ferry_go") {
          unlockExtraPhoto("pier_rain", {
            chatId: "xu_jiayan",
            chatCaption: "暴雨封路滯留的西岸舊碼頭現場照，已存入相簿。",
            time: "19:41"
          });
        }
        if (opt.clueText || opt.strangerNote) {
          const cTitle = opt.clueTitle || "Day 3 現場紀錄";
          const cText = opt.clueText || opt.strangerNote;
          addClue("clue_d3_arc_event", cTitle, cText);
          showToast("備忘錄已記錄", cTitle, true);
        }
        // 晚間 21:15 觸發異常錨點訊息，同步將手機時鐘推進至 21:15
        triggerDay3AnchorEvent();
        gameState.canAdvance = true;
        gameState.advanceLabel = "Day 3 白天事件已告一段落";
        gameState.objectiveText = "剛才似乎有朋友傳來了新訊息。查閱完畢後可進入深夜 02:59。";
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
      ALL_NPC_IDS.forEach((id) => {
        gameState.chats[id].pendingOptions = gameState.chats[id].pendingOptions.filter((o) => o.kind !== "day4_hangout");
      });
      applyEffects(opt.effects);
      if (opt.clueText && opt.effects.unlockClue) {
        addClue(opt.effects.unlockClue, "許嘉言的底層調查", opt.clueText);
      }
      syncGameClock("17:20");
      pushMessage(chatId, { sender: "system", text: fmt(opt.summary), time: "17:20" });
      let delay = 300;
      opt.npcMessages.forEach((mText, idx) => {
        setTimeout(() => {
          const t = addMinutes("17:20", idx + 1);
          syncGameClock(t);
          pushMessage(chatId, { sender: "incoming", text: fmt(mText), time: t });
          if (currentChatId === chatId) renderChatMessages(chatId);
        }, delay);
        delay += 650;
      });
      setTimeout(() => {
        if (chatId === "dr_gu") {
          unlockExtraPhoto("hospital_corridor", {
            chatId: "dr_gu",
            chatCaption: "2023/12/09 凌晨三點聖安醫院急診走廊留檔照。",
            time: "17:23"
          });
        } else if (chatId === "xu_jiayan" || chatId === "reporter_song") {
          unlockExtraPhoto("archive_1209", {
            chatId,
            chatCaption: "三年前北區舊檔案 1209 封存卷宗的偷拍影本。",
            time: "17:23"
          });
        }
        if (!gameState.flags.day4Anchor2Triggered) {
          gameState.flags.day4Anchor2Triggered = true;
          triggerSubtleAnchorAnomaly(1, "19:45");
        }
        gameState.canAdvance = true;
        gameState.advanceLabel = "今日見面已完成，可進入深夜 02:59";
        renderHome();
        saveGame();
      }, delay + 100);
      return;
    }

    if (opt.kind === "day5_anchor_confront") {
      gameState.flags.day5AnchorReplied = true;
      applyEffects(opt.effects);
      sendDelayedIncoming(chatId, opt.npcReply, {}, () => {
        gameState.canAdvance = true;
        gameState.advanceLabel = "異常錨點對話已處理，準備進入 Day 5 深夜 02:59";
        renderHome();
        saveGame();
      });
      return;
    }

    if (opt.kind === "day6_confess") {
      gameState.flags.day6Confessed = true;
      ALL_NPC_IDS.forEach((id) => {
        gameState.chats[id].pendingOptions = gameState.chats[id].pendingOptions.filter((o) => o.kind !== "day6_confess");
      });
      const cfg = DATA.days[6].daytime.confessionOptions[chatId];
      const passed = gameState.npcs[chatId].trust >= cfg.minTrust;
      const replyText = passed ? cfg.successReply : cfg.failReply;
      if (passed) {
        gameState.npcs[chatId].trust = clamp(gameState.npcs[chatId].trust + 12, 0, 100);
        if (chatId === "xu_jiayan" && cfg.deductionHints) {
          addClue("clue_xu_deduction", "許嘉言底層技術紀錄", cfg.deductionHints[gameState.truth.contactIdentity]);
        }
      } else if (chatId === "reporter_song") {
        gameState.socialPosts.unshift({
          id: "post_song_bait_leak",
          author: "宋清霧",
          handle: "@song_press",
          time: "剛剛",
          body: "【獨家線索】有人聲稱連續六晚於 03:00 收到 1209 異常訊息卻不肯出示證據——究竟是惡作劇，還是三年前的當事人終於坐不住了？",
          likes: 520,
          comments: ["路人甲：這是在點名誰啊？", "網友：1209 又有瓜了？"],
          anomaly: true
        });
        gameState.unreadBadges.feed += 1;
        gameState.anomalyLevel = clamp(gameState.anomalyLevel + 10, 0, 100);
      }
      sendDelayedIncoming(chatId, replyText, {}, () => {
        gameState.canAdvance = true;
        gameState.advanceLabel = "白天調查完畢，進入 Day 6 凌晨 02:59 最終對質";
        renderHome();
        saveGame();
      });
      return;
    }

    if (opt.kind === "npc_daily") {
      applyEffects(opt.effects);
      sendDelayedIncoming(chatId, opt.npcReply, {}, () => {
        if (gameState.day === 1 && gameState.phase === "day") {
          gameState.canAdvance = true;
          gameState.advanceLabel = "已完成今日日常互動，可推進至 Day 2";
          renderHome();
        }
        if (gameState.day === 2 && gameState.phase === "day") {
          gameState.canAdvance = true;
          gameState.advanceLabel = "預言查證與日常已處理，可進入 Day 2 深夜 02:59";
          renderHome();
        }
        advanceChatOptionQueue(chatId);
        saveGame();
      });
    }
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

    const crisis = DATA.crises[gameState.truth.day7Crisis];
    const futurePhoto = gameState.photos.find((p) => p.id === crisis.photoId);
    if (futurePhoto) {
      futurePhoto.mutated = true;
      futurePhoto.caption = fmt(crisis.mutatedCaption);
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
     15. 動態異常事件卡抽卡與渲染（12 張事件卡）
     ======================================================================== */
  function drawDynamicEventCard() {
    const day = gameState.day;
    const candidates = DATA.eventCards.filter((card) => {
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
      pushMessage(aId, { sender: "incoming", text: fmt(card.display.message), time: nowTime });
      attachEventChoicesToChat(aId, card);
    } else if (card.id === "evt_unborn_child" || card.id === "evt_deleted_revive") {
      pushMessage("unknown", { sender: "system", text: `[異常來訊] ${card.display.sender}` });
      pushMessage("unknown", { sender: "incoming", text: fmt(card.display.message), time: nowTime });
      attachEventChoicesToChat("unknown", card);
    } else if (card.id === "evt_memory_wipe") {
      const others = ALL_NPC_IDS.filter((id) => id !== gameState.truth.anomalyNPC);
      const targetId = others[0];
      pushMessage(targetId, { sender: "incoming", text: card.display.initialMessage, time: nowTime });
      attachEventChoicesToChat(targetId, card, targetId);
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

  function attachEventChoicesToChat(chatId, card, extraNpcId = null) {
    const group = card.choices.map((ch) => ({
      id: ch.id,
      label: ch.label,
      playerText: ch.label,
      kind: "event_card_choice",
      cardId: card.id,
      choice: ch,
      extraNpcId
    }));
    enqueueChatOptions(chatId, group);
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
    if (cardId === "evt_memory_wipe" && extraNpcId) {
      const card = DATA.eventCards.find((c) => c.id === cardId);
      setTimeout(() => {
        const recTime = addMinutes(gameState.currentTime, 3);
        syncGameClock(recTime);
        pushMessage(extraNpcId, { sender: "incoming", text: card.display.recoveryMessage, time: recTime });
        if (currentChatId === extraNpcId) renderChatMessages(extraNpcId);
      }, 1400);
    }

    if (choice.npcReply && chatId) {
      sendDelayedIncoming(chatId, choice.npcReply, { suspense: false });
    } else if (choice.feedback) {
      showSysModal({
        title: "異常紀錄回饋",
        body: fmt(choice.feedback),
        danger: true,
        buttons: [{ label: "確認" }]
      });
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
    $("gallery-count").textContent = `${filtered.length} 張`;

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

  function openLightbox(photoId) {
    const photo = gameState.photos.find((p) => p.id === photoId);
    if (!photo) return;
    SoundEngine.playTypingTick();
    currentLightboxPhotoId = photoId;

    const imgPath = PhotoAssets.getImagePath(photo);
    const isChildhoodUnstable = photo.scene === "childhood_photo" && (gameState.timelineStability < 50 || (gameState.truth.anomalyNPC === "sister_nian" && gameState.day >= 5));
    const isAnomaly = photo.category === "anomaly" || isChildhoodUnstable;
    const isMutated = Boolean(photo.mutated) || isChildhoodUnstable;

    $("lightbox-title").textContent = photo.title;
    $("lightbox-meta").textContent = isChildhoodUnstable ? "拍攝日期：記憶紀錄異常" : `拍攝日期：${photo.dateStamp}`;
    $("lightbox-caption").textContent = isChildhoodUnstable && photo.unstableCaption ? fmt(photo.unstableCaption) : fmt(photo.caption);
    // death_cert.jpg 底圖已印有 2026年12月09日，僅疊加玩家姓名而不重覆疊加日期浮水印
    $("lightbox-watermark").textContent = photo.scene === "death_cert"
      ? ""
      : (isAnomaly ? `${photo.dateStamp}  // 03:00` : photo.dateStamp);

    const frame = $("lightbox-photo-frame");
    frame.classList.toggle("is-anomaly", isAnomaly);
    frame.classList.toggle("is-mutated", isMutated);
    frame.classList.remove("glitch-inspect");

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
      inspectBtn.textContent = photo.eventCardId ? "檢視異常事件細節" : "放大檢視異常細節";
    } else {
      inspectBtn.classList.add("hidden");
    }

    $("gallery-lightbox").classList.remove("hidden");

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
    SoundEngine.playGlitchNoise(0.24);
    setTimeout(() => frame.classList.remove("glitch-inspect"), 760);
  }

  function renderFeed() {
    $("feed-city-tag").textContent = gameState.player.city;

    const stories = $("feed-stories");
    stories.innerHTML = "";
    ALL_NPC_IDS.forEach((id) => {
      const n = DATA.npcs[id];
      const div = document.createElement("div");
      div.className = "story-item";
      div.innerHTML = `
        <div class="story-ring"><div class="story-avatar">${n.avatarChar}</div></div>
        <span class="story-name">${n.name}</span>
      `;
      stories.appendChild(div);
    });

    const socialList = $("feed-social-list");
    socialList.innerHTML = "";
    gameState.socialPosts.forEach((post) => {
      const card = document.createElement("article");
      card.className = "feed-card" + (post.anomaly ? " card-anomaly" : "");
      card.innerHTML = `
        <div class="feed-card-head">
          <span class="feed-author">${post.author} <small style="color:var(--text-muted)">${post.handle || ""}</small></span>
          <span class="feed-time">${post.time}</span>
        </div>
        <p class="feed-body">${fmt(post.body)}</p>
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
      cBox.innerHTML = (post.comments || []).map((c) => `<div>${fmt(c)}</div>`).join("");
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
        <h3 class="news-headline">${fmt(n.headline)}</h3>
        <p class="news-summary">${fmt(n.summary)}</p>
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
          <div class="tx-title">${tx.title}</div>
          <div class="tx-sub">${tx.date}${tx.memo ? " ・ " + tx.memo : ""}</div>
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

    $("calendar-month-label").textContent = `${DATA.meta.startYear} 年 ${DATA.meta.startMonth} 月`;
    const grid = $("calendar-grid");
    grid.innerHTML = "";
    ["日", "一", "二", "三", "四", "五", "六"].forEach((d) => {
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
          <div class="cal-event-title">${ev.title}</div>
          <div class="cal-event-sub">Day ${ev.day} ・ ${ev.time} ・ ${fmt(ev.location || "")}${ev.memo ? " ｜ " + ev.memo : ""}</div>
        </div>
      `;
      wrap.appendChild(item);
      if (ev.eventCardId) appendEventButtonsToCard(wrap, ev.eventCardId);
      evBox.appendChild(wrap);
    });
  }

  function renderNotes() {
    $("notes-clue-count").textContent = `${gameState.clues.length} 條線索`;

    const predBox = $("notes-predictions-list");
    predBox.innerHTML = "";
    if (gameState.predictionsLog.length === 0) {
      predBox.innerHTML = `<div class="note-card"><div class="note-body">尚無已記錄的 03:00 預言。</div></div>`;
    } else {
      gameState.predictionsLog.forEach((p) => {
        const statusText = p.status === "verified" ? "已成真" : p.status === "debunked" ? "存在偏差" : "待驗證";
        const card = document.createElement("div");
        card.className = "note-card";
        card.innerHTML = `
          <div class="note-card-head">
            <span class="note-title">${p.title}</span>
            <span class="status-pill status-${p.status}">${statusText}</span>
          </div>
          <div class="note-body">${p.text}<br/><span style="color:var(--accent-text)">${p.detail}</span></div>
        `;
        predBox.appendChild(card);
      });
    }

    const clueBox = $("notes-clues-list");
    clueBox.innerHTML = "";
    if (gameState.clues.length === 0) {
      clueBox.innerHTML = `<div class="note-card"><div class="note-body">尚未收集到核心異常碎片。仔細檢查相簿、新聞與舊訊息。</div></div>`;
    } else {
      gameState.clues.forEach((c) => {
        const card = document.createElement("div");
        card.className = "note-card";
        card.innerHTML = `
          <div class="note-card-head">
            <span class="note-title">${c.title}</span>
            <span class="status-pill status-pending">Day ${c.day}</span>
          </div>
          <div class="note-body">${c.text}</div>
        `;
        clueBox.appendChild(card);
      });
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
      node.innerHTML = `<div class="note-title">${t.label}</div><div class="note-body">${t.text}</div>`;
      tlBox.appendChild(node);
    });

    const profBox = $("notes-profiles-list");
    profBox.innerHTML = "";
    const relMeta = DATA.meta.relationshipLabels[gameState.player.relationship] || DATA.meta.relationshipLabels.single;
    ALL_NPC_IDS.forEach((id) => {
      const n = DATA.npcs[id];
      const st = gameState.npcs[id];
      const trustFeel = st.trust >= 75 ? "高度信賴" : st.trust >= 55 ? "關係平穩" : "略顯疏離";
      const roleText = id === "lin_zhixia" ? relMeta.linRelation : n.role;
      const card = document.createElement("div");
      card.className = "profile-card";
      card.innerHTML = `
        <div class="profile-card-head">
          <span class="profile-name">${n.name}</span>
          <span class="status-pill status-pending">${trustFeel}</span>
        </div>
        <div class="profile-desc">${roleText}｜${n.profileBio}</div>
      `;
      profBox.appendChild(card);
    });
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
    $("term-timeline").textContent = gameState.timeline;
    $("term-stability").textContent = `${gameState.timelineStability}%`;
    $("term-anomaly").textContent = `${gameState.anomalyLevel}%`;
    $("term-node").textContent = `SYNC: ${gameState.day >= 5 ? "TX" : gameState.timeline}`;

    const logBox = $("term-log-output");
    logBox.innerHTML = "";
    gameState.terminalLogs.forEach((line) => {
      const p = document.createElement("p");
      p.className = "term-line" + (line.includes("WARNING") || line.includes("INTERCEPTED") ? " warn" : "");
      p.textContent = line;
      logBox.appendChild(p);
    });
    logBox.scrollTop = logBox.scrollHeight;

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
            ? "【接受跨越時間線邀請】走入 03:00 開啟的另一側通道"
            : (idNow === "imposter" || idNow === "guilty_insider")
              ? "【執行 03:00 緩衝區傳輸指令】傳送驗證碼／匯出外洩封包"
              : "【順從聯絡人最終指示】孤注一擲改寫軌跡";

      DATA.days[7].night0300.terminalDecisions.forEach((dec) => {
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
     18. Day 1 — Day 7 階段推進引擎（每段均以 syncGameClock 嚴格校時）
     ======================================================================== */
  function startDay1Night() {
    gameState.day = 1;
    gameState.phase = "night";
    gameState.dailyQuestionLeft = 1;
    gameState.canAdvance = false;
    syncGameClock("03:00", { force: true });

    const d1 = DATA.days[1].night0300;
    const crisis = DATA.crises[gameState.truth.day7Crisis];

    d1.openingMessages.forEach((m) => pushMessage("unknown", { id: m.id, sender: "incoming", text: fmt(m.text), time: "03:00" }));

    if (metaState.attemptCount > DATA.meta.baseAttemptCount) {
      const grudge = DATA.meta.lastEndingGrudgeLines[metaState.lastEnding] || DATA.meta.lastEndingGrudgeLines.defaultLoop;
      pushMessage("unknown", { id: "d1_grudge", sender: "incoming", text: fmt(grudge), time: "03:00" });
    }

    pushMessage("unknown", {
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

    gameState.chats.unknown.pendingOptions = [
      ...d1.normalReplies.map((r) => ({ id: r.id, label: r.playerText, playerText: r.playerText, contactReply: r.contactReply, effects: r.effects, kind: "day_normal_reply", isFormal: false })),
      ...d1.formalQuestions.map((q) => ({ id: q.id, label: q.label, answers: q.answers, effects: q.effects, kind: "formal_question", isFormal: true }))
    ];

    saveGame();
    startLockScreenSequence(d1.lockNotifications, "home");
  }

  function startDay1Daytime() {
    gameState.phase = "day";
    gameState.canAdvance = false;
    syncGameClock("08:30", { force: true });
    try { sessionStorage.removeItem(SS_ACTIVE_0300_KEY); } catch (_) {}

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

    ALL_NPC_IDS.forEach((npcId) => {
      const selIdx = gameState.truth.npcDailySelection[npcId].day1 || 0;
      const poolItem = DATA.npcDailyPools[npcId].day1[selIdx];
      poolItem.messages.forEach((txt) => pushMessage(npcId, { sender: "incoming", text: fmt(txt), time: morningTimes[npcId] }));
      // 若本局 storyArc 的 Day 1 伏筆屬於此 NPC，順手接在日常對話後
      if (arc.day1Hook && arc.day1Hook.npcId === npcId) {
        pushMessage(npcId, { sender: "incoming", text: fmt(arc.day1Hook.inviteMessage), time: addMinutes(morningTimes[npcId], 1) });
      }
      enqueueChatOptions(npcId, poolItem.replies.map((r) => ({
        id: r.id, label: r.text, playerText: r.text, npcReply: r.npcReply, effects: r.effects, kind: "npc_daily"
      })), { replace: true });
    });

    if (arc.day1Hook && arc.day1Hook.socialPost) {
      gameState.socialPosts.unshift(arc.day1Hook.socialPost);
    }
    gameState.newsItems.unshift(...dt.newsItems);
    gameState.calendarEvents.push(...dt.calendarEvents);
    if (arc.day1Hook && arc.day1Hook.calendarEvent) {
      gameState.calendarEvents.push(arc.day1Hook.calendarEvent);
    }
    // 阿念順手傳來泛黃童年合照（點擊可放大檢視）
    unlockExtraPhoto("childhood_photo", {
      chatId: "sister_nian",
      chatCaption: "剛翻到這張我們小時候在舊家陽台的合照，超懷念的！",
      time: "08:49"
    });
    gameState.unreadBadges.feed += 1;

    showScreen("screen-home");
    showToast("早安", "天亮了，聯絡人們陸續傳來了日常訊息。", false);
    saveGame();
  }

  function startDay2Daytime() {
    gameState.day = 2;
    gameState.phase = "day";
    gameState.canAdvance = false;
    syncGameClock("09:00", { force: true });

    const dt = DATA.days[2].daytime;
    gameState.objectiveText = dt.objective;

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
    ALL_NPC_IDS.forEach((npcId) => {
      const selIdx = gameState.truth.npcDailySelection[npcId].day2 || 0;
      const poolItem = DATA.npcDailyPools[npcId].day2[selIdx];
      poolItem.messages.forEach((txt) => pushMessage(npcId, { sender: "incoming", text: fmt(txt), time: d2MorningTimes[npcId] }));
      enqueueChatOptions(npcId, poolItem.replies.map((r) => ({
        id: r.id, label: r.text, playerText: r.text, npcReply: r.npcReply, effects: r.effects, kind: "npc_daily"
      })), { replace: true });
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
      pushMessage(targetNpc, { sender: "incoming", text: fmt(outcome.chatText), time: verifyTime });
    } else if (outcome.npcComment) {
      pushMessage("zhou_yuan", { sender: "incoming", text: fmt(outcome.npcComment), time: verifyTime });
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
    drawDynamicEventCard();
    showScreen("screen-home");
    saveGame();
  }

  function startNight0300ForDay(dayNum) {
    gameState.day = dayNum;
    gameState.phase = "night";
    gameState.dailyQuestionLeft = 1;
    gameState.canAdvance = false;
    gameState.anomalyLevel = clamp(gameState.anomalyLevel + 12, 0, 100);
    syncGameClock("03:00", { force: true });

    const dn = DATA.days[dayNum].night0300;
    const identityId = gameState.truth.contactIdentity;
    gameState.objectiveText = "凌晨 03:00 異常連線已啟動，打開『訊息』回應未知聯絡人。";

    const arc = DATA.storyArcs[gameState.truth.storyArc] || DATA.storyArcs.arc_bistro;

    if (dayNum === 2) {
      dn.openingMessages.forEach((m) => pushMessage("unknown", { id: m.id, sender: "incoming", text: fmt(m.text), time: "03:00" }));
      pushMessage("unknown", { id: "d2_arc_warn", sender: "incoming", text: fmt(arc.day2NightWarning.warningMessage), time: "03:00" });
      const arcQ1 = {
        id: "d2_arc_q1",
        label: arc.day2NightWarning.q1Label,
        answers: arc.day2NightWarning.q1Answers,
        effects: { trustContact: 5 },
        kind: "formal_question",
        isFormal: true
      };
      enqueueChatOptions("unknown", [
        ...dn.normalReplies.map((r) => ({ id: r.id, label: r.playerText, playerText: r.playerText, contactReply: r.contactReply, effects: r.effects, kind: "day_normal_reply", isFormal: false })),
        arcQ1,
        ...dn.formalQuestions.map((q) => ({ id: q.id, label: q.label, answers: q.answers, effects: q.effects, requiresFlag: q.requiresFlag, clueText: q.clueText, kind: "formal_question", isFormal: true }))
      ], { replace: true });
    } else if (dayNum === 4) {
      dn.openingMessages.forEach((m) => pushMessage("unknown", { id: m.id, sender: "incoming", text: fmt(m.text), time: "03:00" }));
      enqueueChatOptions("unknown", [
        ...dn.normalReplies.map((r) => ({ id: r.id, label: r.playerText, playerText: r.playerText, contactReply: r.contactReply, effects: r.effects, kind: "day_normal_reply", isFormal: false })),
        ...dn.formalQuestions.map((q) => ({ id: q.id, label: q.label, answers: q.answers, effects: q.effects, requiresFlag: q.requiresFlag, clueText: q.clueText, kind: "formal_question", isFormal: true }))
      ], { replace: true });
    } else if (dayNum === 3) {
      const tlKey = gameState.timeline === "T1" ? "T1" : "T0";
      const opening = arc.day3NightOpening[tlKey][identityId];
      pushMessage("unknown", { sender: "incoming", text: fmt(opening), time: "03:00" });
      enqueueChatOptions("unknown", [
        ...dn.normalReplies.map((r) => ({ id: r.id, label: r.playerText, playerText: r.playerText, contactReply: r.contactReply, effects: r.effects, kind: "day_normal_reply", isFormal: false })),
        ...dn.formalQuestions.map((q) => ({ id: q.id, label: q.label, answers: q.answers, effects: q.effects, kind: "formal_question", isFormal: true }))
      ], { replace: true });
    } else if (dayNum === 5) {
      const directive = dn.directiveByIdentity[identityId];
      pushMessage("unknown", { sender: "incoming", text: fmt(directive), time: "03:00" });
      if (identityId === "desperate_shifter") {
        unlockExtraPhoto("hospital_corridor", { chatId: "unknown", chatCaption: "03:00 聖安醫院深夜走廊", time: "03:00" });
      } else if (identityId === "guilty_insider") {
        unlockExtraPhoto("archive_1209", { chatId: "unknown", chatCaption: "1209 封存卷宗外洩影本", time: "03:00" });
      } else if (!gameState.photos.some((p) => p.id === "photo_stalker_street")) {
        unlockExtraPhoto("stalker_street", { chatId: "unknown", chatCaption: "剛才在樓下街口拍到的畫面", time: "03:00" });
      }
      const tx = dn.txHijack;
      pushMessage("unknown", { sender: "tx-hijack", text: `${tx.senderName}：${tx.garbledText}`, time: "03:01" });
      pushMessage("unknown", { sender: "system", text: tx.interceptedRemnant });
      pushMessage("unknown", { sender: "incoming", text: tx.contactCoverup, time: "03:01" });
      const d5RawPacketByIdentity = {
        future_self: "[LOG] 殘影訊號重複率 99.4% // 來源節點：LOCAL_ECHO",
        alt_lover: "[LOG] 封包校驗碼異常 // 來源時鐘偏差 -1095d",
        imposter: "[LOG] REQ: IDENTITY_WRITE // TARGET: LOCAL_AUTH_RING",
        desperate_shifter: "[LOG] REQ: CAUSAL_ANCHOR_SWAP // RELAY: ST_ANN_WARD_09",
        guilty_insider: "[LOG] REQ: LOG_MIRROR_OUT // TARGET: PRESS_DROP_1209"
      };
      gameState.terminalLogs.push(
        `[LOG] TX_HIJACK_INTERCEPT // PACKET_DROP`,
        d5RawPacketByIdentity[identityId] || "[LOG] 封包校驗碼異常 // UNKNOWN_NODE"
      );
      gameState.chats.unknown.pendingOptions = [
        ...dn.normalReplies.map((r) => ({ id: r.id, label: r.playerText, playerText: r.playerText, contactReply: r.contactReply, effects: r.effects, kind: "day_normal_reply", isFormal: false })),
        ...dn.formalQuestions.map((q) => ({ id: q.id, label: q.label, answers: q.answers, effects: q.effects, kind: "formal_question", isFormal: true }))
      ];
    } else if (dayNum === 6) {
      dn.openingMessages.forEach((m) => pushMessage("unknown", { id: m.id, sender: "incoming", text: fmt(m.text), time: "03:00" }));
      pushMessage("unknown", { sender: "system", text: dn.systemPrompt });
      gameState.chats.unknown.pendingOptions = dn.accusationOptions.map((a) => ({
        id: a.id, label: a.label, guessIdentity: a.guessIdentity, kind: "day6_accusation", isFormal: true
      }));
    } else if (dayNum === 7) {
      const finalMsg = dn.finalMessages[identityId][gameState.truthSolved ? "solved" : "unsolved"];
      pushMessage("unknown", { sender: "incoming", text: fmt(finalMsg), time: "03:00" });
      gameState.chats.unknown.pendingOptions = [];
      gameState.unreadBadges.anomaly = 1;
      gameState.objectiveText = "時間已凍結在 03:00。立即打開『03:00』終端機 App 做出最終決斷。";
    }

    saveGame();
    startLockScreenSequence(dn.lockNotifications, "home");
    if (dayNum === 5 || dayNum === 7) {
      setTimeout(() => triggerGlitchBurst(true), 2300);
    }
  }

  function startDay3Daytime() {
    gameState.day = 3;
    gameState.phase = "day";
    gameState.canAdvance = false;
    syncGameClock("08:45", { force: true });
    try { sessionStorage.removeItem(SS_ACTIVE_0300_KEY); } catch (_) {}

    const arc = DATA.storyArcs[gameState.truth.storyArc] || DATA.storyArcs.arc_bistro;
    const bf = arc.day3Butterfly;
    gameState.objectiveText = bf.objective;
    if (bf.socialPost) gameState.socialPosts.unshift(bf.socialPost);

    // 依本局 storyArc 發送重大抉擇來訊，並同步推進手機時鐘
    const tHost = gameState.truth.storyArc === "arc_ferry" ? "15:30" : "17:30";
    const tSec = addMinutes(tHost, 2);
    pushMessage(bf.hostNpcId, { sender: "incoming", text: fmt(bf.hostMessage), time: tHost });
    pushMessage(bf.secondaryNpcId, { sender: "incoming", text: fmt(bf.secondaryMessage), time: tSec });
    enqueueChatOptions(bf.hostNpcId, bf.options.map((o) => ({
      ...o,
      hostNpcId: bf.hostNpcId,
      secondaryNpcId: bf.secondaryNpcId,
      kind: "day3_butterfly"
    })), { replace: true });

    triggerRedHerringIfDue();
    drawDynamicEventCard();
    showScreen("screen-home");
    saveGame();
  }

  /**
   * 觸發「9 選 2」細微異常池中的第 slotIndex（0 或 1）個異常（完全無開估提示）
   */
  function triggerSubtleAnchorAnomaly(slotIndex, timeStr) {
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

    if (timeStr) syncGameClock(timeStr);
    pushMessage(aId, { sender: "incoming", text: fmt(anom.message), time: timeStr || gameState.currentTime });
    enqueueChatOptions(aId, [
      {
        id: `${anom.id}_probe`,
        label: anom.probeLabel,
        playerText: anom.probeLabel,
        kind: "subtle_anchor_anomaly",
        isProbe: true,
        anomaly: anom
      },
      {
        id: `${anom.id}_brush`,
        label: anom.brushLabel,
        playerText: anom.brushLabel,
        kind: "subtle_anchor_anomaly",
        isProbe: false,
        anomaly: anom
      }
    ]);
    showToast("訊息", `${DATA.npcs[aId].name} 傳來一則新訊息`, false);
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

    pushMessage(npcId, { sender: "incoming", text: rh.firstMessage, time: t1 });
    if (rh.recalledNotice) {
      pushMessage(npcId, { sender: "system", text: rh.recalledNotice, time: t1 });
    }
    pushMessage(npcId, { sender: "incoming", text: rh.apologyMessage, time: addMinutes(t1, 1) });
    enqueueChatOptions(npcId, rh.replies.map((r, idx) => ({
      id: `${rh.id}_r${idx}`,
      label: r.label,
      playerText: r.label,
      npcReply: r.npcReply,
      kind: "red_herring_reply"
    })));
  }

  function triggerDay3AnchorEvent() {
    if (gameState.flags.day3AnchorTriggered) return;
    gameState.flags.day3AnchorTriggered = true;
    triggerSubtleAnchorAnomaly(0, "21:15");
  }

  function startDay4Daytime() {
    gameState.day = 4;
    gameState.phase = "day";
    gameState.canAdvance = false;
    gameState.anomalyAppUnlocked = true;
    syncGameClock("08:30", { force: true });
    try { sessionStorage.removeItem(SS_ACTIVE_0300_KEY); } catch (_) {}

    const dt = DATA.days[4].daytime;
    gameState.objectiveText = dt.objective;
    gameState.terminalLogs.push(
      "[LOG] 封包校驗碼異常 // DAY_01 HASH_DIFF",
      "[LOG] 載波頻率抖動 +0.42Hz // UNVERIFIED_NODE"
    );
    gameState.unreadBadges.anomaly = 1;

    executeSilentMutation();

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
      pushMessage(npcId, { sender: "incoming", text: `「今天下午有空嗎？要不要出來見個面聊聊？」`, time: inviteTimes[npcId] });
      enqueueChatOptions(npcId, [{
        id: h.id,
        label: h.label,
        playerText: `「好，我過去找你。」`,
        summary: h.summary,
        npcMessages: h.npcMessages,
        effects: h.effects,
        clueText: h.clueText,
        kind: "day4_hangout"
      }], { replace: true });
    });

    drawDynamicEventCard();
    showScreen("screen-home");
    showToast("系統異常", "桌面出現了未知應用程式『03:00』", true);
    saveGame();
  }

  function startDay5Daytime() {
    gameState.day = 5;
    gameState.phase = "day";
    gameState.canAdvance = false;
    syncGameClock("09:00", { force: true });
    try { sessionStorage.removeItem(SS_ACTIVE_0300_KEY); } catch (_) {}

    const dt = DATA.days[5].daytime;
    const crisis = DATA.crises[gameState.truth.day7Crisis];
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
        const sp = unlockExtraPhoto("stalker_street");
        if (sp) stormPhotoId = sp.id;
      }
      gameState.socialPosts.unshift({
        id: "post_d5_storm",
        author: fmt(storm.author),
        handle: storm.handle,
        time: storm.time,
        body: storm.useCrisisPost ? fmt(crisis.day5AnonPost) : fmt(storm.body),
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
    ov5.messages.forEach((m) => pushMessage(aId, { sender: "incoming", text: fmt(m), time: "14:05" }));
    gameState.chats[aId].pendingOptions = dt.anchorConfrontationReplies.map((r) => ({
      id: r.id, label: r.text, playerText: r.text, npcReply: r.npcReply, effects: r.effects, kind: "day5_anchor_confront"
    }));

    drawDynamicEventCard();
    showScreen("screen-home");
    saveGame();
  }

  function startDay6Daytime() {
    gameState.day = 6;
    gameState.phase = "day";
    gameState.canAdvance = false;
    gameState.anomalyLevel = clamp(gameState.anomalyLevel + 18, 0, 100);
    syncGameClock("08:30", { force: true });
    try { sessionStorage.removeItem(SS_ACTIVE_0300_KEY); } catch (_) {}

    const dt = DATA.days[6].daytime;
    gameState.objectiveText = dt.objective;
    const rawSigByIdentity = {
      future_self: "[LOG] ECHO_LOOP_COUNT: " + metaState.attemptCount + " // ORIGIN: SELF_RING",
      alt_lover: "[LOG] BRANCH_DRIFT: -1095d // AUDIO_CARRIER_ACTIVE",
      imposter: "[LOG] PENDING_EXEC: REQ: IDENTITY_WRITE [AWAITING_CODE]",
      desperate_shifter: "[LOG] PENDING_EXEC: REQ: CAUSAL_ANCHOR_SWAP [NORTH_BREAKWATER]",
      guilty_insider: "[LOG] PENDING_EXEC: REQ: LOG_MIRROR_OUT [PRESS_CHANNEL_1209]"
    };
    gameState.terminalLogs.push(
      "[LOG] 訊號不穩定度上升 // 封包碎片化",
      rawSigByIdentity[gameState.truth.contactIdentity] || "[LOG] 封包校驗碼異常 // 來源未知"
    );
    gameState.unreadBadges.anomaly = 1;

    ALL_NPC_IDS.forEach((id) => {
      enqueueChatOptions(id, [{
        id: `d6_confess_${id}`,
        label: `【向 ${DATA.npcs[id].name} 攤牌全部真相並尋求協助】`,
        playerText: `「${DATA.npcs[id].name}，有件事我必須告訴你——關於這六天凌晨三點的一切……」`,
        kind: "day6_confess"
      }], { replace: true });
    });

    drawDynamicEventCard();
    showScreen("screen-home");
    triggerGlitchBurst(false);
    saveGame();
  }

  function advanceToNextStage() {
    if (!gameState || !gameState.canAdvance) return;
    SoundEngine.playTypingTick();

    const d = gameState.day;
    const p = gameState.phase;

    if (d === 1 && p === "night") {
      startDay1Daytime();
    } else if (d === 1 && p === "day") {
      playCinemaScene(DATA.days[1].cinemaScene, () => startDay2Daytime());
    } else if (d === 2 && p === "day") {
      startNight0300ForDay(2);
    } else if (d === 2 && p === "night") {
      playCinemaScene(DATA.days[2].cinemaScene, () => startDay3Daytime());
    } else if (d === 3 && p === "day") {
      startNight0300ForDay(3);
    } else if (d === 3 && p === "night") {
      playCinemaScene(DATA.days[3].cinemaScene, () => startDay4Daytime());
    } else if (d === 4 && p === "day") {
      startNight0300ForDay(4);
    } else if (d === 4 && p === "night") {
      playCinemaScene(DATA.days[4].cinemaScene, () => startDay5Daytime());
    } else if (d === 5 && p === "day") {
      startNight0300ForDay(5);
    } else if (d === 5 && p === "night") {
      playCinemaScene(DATA.days[5].cinemaScene, () => startDay6Daytime());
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

    const crisis = DATA.crises[gameState.truth.day7Crisis];
    const climaxScene = {
      meta: `DAY 7 ・ 終局收束 ・ ${crisis.name}`,
      character: gameState.player.name,
      text: fmt(crisis.day7ClimaxText)
    };

    const prevMode = gameState.viewMode;
    gameState.viewMode = "cinema";
    playCinemaScene(climaxScene, () => {
      gameState.viewMode = prevMode;
      const ending = evaluateEnding(decisionId);
      presentEnding(ending, decisionId);
    });
  }

  function evaluateEnding(decisionId) {
    const id = gameState.truth.contactIdentity;
    const solved = gameState.truthSolved;
    const stab = gameState.timelineStability;
    const anom = gameState.anomalyLevel;
    const lin = gameState.npcs.lin_zhixia;
    const song = gameState.npcs.reporter_song;
    const xu = gameState.npcs.xu_jiayan;
    const anyHighTrust = Object.values(gameState.npcs).some((n) => n.trust >= 75);

    const byId = (eid) => DATA.endings.find((e) => e.id === eid);

    // 1. 吹哨者真結局・破曉曝光（guilty_insider 且信任／執行外洩，並與宋清霧或許嘉言聯手）
    if (id === "guilty_insider" && (decisionId === "execute_protocol" || decisionId === "accept_override") && (solved || song.trust >= 65 || xu.trust >= 65)) {
      return byId("ending_whistleblower");
    }
    // 2. 誤判盟友結局・被抹平的雜訊（把 guilty_insider 誤判為 imposter 或強行封鎖）
    if (id === "guilty_insider" && (decisionId === "cut_connection" || gameState.flags.misjudgedInsiderAsImposter)) {
      return byId("ending_silenced_ally");
    }
    // 3. 替死鬼結局・命運置換（未拆穿 desperate_shifter 且走入北岸防波堤避風港）
    if (id === "desperate_shifter" && !solved && decisionId === "accept_override") {
      return byId("ending_scapegoat");
    }
    // 4. 灰暗存活結局・沉默的籌碼（拆穿 desperate_shifter 或拒絕踏入避風港選擇自保）
    if (id === "desperate_shifter" && (solved || decisionId === "execute_protocol" || decisionId === "cut_connection")) {
      return byId("ending_guilt_survivor");
    }
    // 5. 隱藏二周目真結局・跳出第十九次輪迴
    if (metaState.attemptCount >= 20 && solved && stab >= 60 && anyHighTrust && decisionId === "execute_protocol") {
      return byId("ending_1_break_loop");
    }
    // 6. 真結局・雙向奔赴的日常
    if (solved && lin.affection >= 80 && lin.trust >= 75 && decisionId === "execute_protocol") {
      return byId("ending_2_sweet_reality");
    }
    // 7. 真結局・裂縫修復
    if (solved && stab >= 50 && decisionId === "execute_protocol") {
      return byId("ending_3_crack_fixed");
    }
    // 8. 恐怖結局・空白的替代品
    if (id === "imposter" && !solved && decisionId === "accept_override") {
      return byId("ending_4_imposter");
    }
    // 9. 執念結局・跨越時間線
    if (id === "alt_lover" && gameState.trustContact >= 75 && decisionId === "accept_override") {
      return byId("ending_5_alt_lover");
    }
    // 10. 懸疑結局・下一個 03:00
    if (decisionId === "send_back_signal" || (!solved && anom >= 80 && decisionId !== "cut_connection")) {
      return byId("ending_6_next0300");
    }
    // 11. 苦澀結局・無可挽回的代價
    if (decisionId === "execute_protocol" && stab < 40) {
      return byId("ending_7_bitter");
    }
    // 12. 現實結局・拒接來電
    if (decisionId === "cut_connection") {
      return byId("ending_8_reality");
    }
    return stab < 40 ? byId("ending_7_bitter") : byId("ending_6_next0300");
  }

  function presentEnding(ending, decisionId) {
    gameState.phase = "ending";
    gameState.finalTheme = ending.finalPhoneState.theme;
    gameState.timeline = ending.finalPhoneState.statusTimeline;
    if (ending.finalPhoneState.hideAnomalyApp) {
      gameState.anomalyAppUnlocked = false;
    }

    try { sessionStorage.removeItem(SS_ACTIVE_0300_KEY); } catch (_) {}

    const thisAttempt = metaState.attemptCount;
    metaState.lastEnding = ending.id;
    if (!metaState.completedEndings.includes(ending.id)) {
      metaState.completedEndings.push(ending.id);
    }
    metaState.attemptCount = thisAttempt + 1;
    saveMeta(metaState);
    localStorage.removeItem(LS_SAVE_KEY);

    syncGameClock(ending.finalPhoneState.statusTime, { force: true });
    updateThemeAndStatus();
    $("status-battery-text").textContent = ending.finalPhoneState.batteryText;
    $("console-attempt-text").textContent = `ATTEMPT #${metaState.attemptCount}`;

    $("ending-code").textContent = ending.code;
    $("ending-title").textContent = ending.title;

    const epilogueText = ending.epilogue
      .replace(/\{\{attemptCount\}\}/g, String(thisAttempt))
      .replace(/\{\{attemptCountPlus1\}\}/g, String(thisAttempt + 1));
    $("ending-epilogue").textContent = fmt(epilogueText);

    const identityObj = DATA.contactIdentities[gameState.truth.contactIdentity];
    const anchorObj = DATA.npcs[gameState.truth.anomalyNPC];
    const crisisObj = DATA.crises[gameState.truth.day7Crisis];
    const predObj = DATA.predictions[gameState.truth.testPrediction];

    const guessedId = gameState.flags.day6GuessedIdentity;
    const guessName = guessedId && DATA.contactIdentities[guessedId] ? DATA.contactIdentities[guessedId].name : "未指認";
    const trapAnalysis = gameState.truthSolved
      ? `你在第六晚成功看穿偽裝，準確指認對方為「${identityObj.name}」。`
      : `你在第六晚將對方指認為「${guessName}」，落入了「${identityObj.name}」的偽裝混淆。`;

    const unlockedFragCount = Math.min(INCIDENT_1209_FRAGMENTS.length, Math.max(1, metaState.completedEndings.length));
    const unlockedFragments = INCIDENT_1209_FRAGMENTS.slice(0, unlockedFragCount).join("\n");

    $("ending-report").textContent = [
      `【本局 World Seed 真相解密】`,
      `・03:00 聯絡人真實身份：${identityObj.name}（${identityObj.code}）`,
      `・異常錨點人物：${anchorObj.name}`,
      `・第七日終局危機：${crisisObj.name}（${crisisObj.code}）`,
      `・本局主線事件鏈：${(DATA.storyArcs[gameState.truth.storyArc] || DATA.storyArcs.arc_bistro).title}`,
      `・測試預言事件：${predObj.title}（${identityObj.predictionAccurate ? "精準命中" : "偏移偏差"}）`,
      `・推理復盤：${trapAnalysis}`,
      `・最終數值：時間線 ${gameState.timeline} ｜ 穩定度 ${gameState.timelineStability}% ｜ 異常度 ${gameState.anomalyLevel}%`,
      ``,
      `【核心解析】`,
      identityObj.reportSummary,
      ``,
      `【跨周目解鎖：1209 靜默事故檔案庫（${unlockedFragCount} / ${INCIDENT_1209_FRAGMENTS.length}）】`,
      unlockedFragments,
      ``,
      `已解鎖結局進度：${metaState.completedEndings.length} / 12`
    ].join("\n");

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
      gameState.anomalyLevel = clamp(gameState.anomalyLevel + 8, 0, 100);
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
     21. 事件綁定與啟動入口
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

      const playerConfig = {
        name: ($("input-player-name").value || "").trim() || "林澄",
        gender: "male",
        city: $("input-player-city").value,
        job: $("input-player-job").value,
        relationship: $("input-player-rel").value,
        viewMode: $("input-view-mode").value
      };

      gameState = createNewGameState(playerConfig);
      startDay1Night();
    });

    $("btn-continue-save").addEventListener("click", () => {
      SoundEngine.unlock();
      SoundEngine.playTypingTick();
      const saved = loadSavedGame();
      if (!saved) return;
      gameState = saved;
      syncGameClock(gameState.currentTime, { force: true });
      showScreen("screen-home");
      checkAntiRefreshGrudge();
    });

    document.querySelectorAll("[data-app]").forEach((btn) => {
      btn.addEventListener("click", () => openApp(btn.dataset.app));
    });

    // 03:00 App 無法刪除提示
    const anomalyIcon = $("app-icon-0300");
    let pressTimer = null;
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
    anomalyIcon.addEventListener("contextmenu", showUnremovable);
    anomalyIcon.addEventListener("pointerdown", () => {
      pressTimer = setTimeout(() => showUnremovable(), 650);
    });
    ["pointerup", "pointerleave", "pointercancel"].forEach((evt) => {
      anomalyIcon.addEventListener(evt, () => {
        if (pressTimer) clearTimeout(pressTimer);
      });
    });

    document.querySelectorAll(".btn-back-home").forEach((btn) => {
      btn.addEventListener("click", () => {
        SoundEngine.playTypingTick();
        currentChatId = null;
        showScreen("screen-home");
      });
    });
    $("btn-back-msg-list").addEventListener("click", () => {
      SoundEngine.playTypingTick();
      renderMessagesList();
    });

    $("btn-advance-time").addEventListener("click", advanceToNextStage);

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
      $("gallery-lightbox").classList.add("hidden");
    });
    $("btn-inspect-photo").addEventListener("click", () => {
      const photo = gameState.photos.find((p) => p.id === currentLightboxPhotoId);
      if (!photo) return;
      // 觸發 RGB 色差 Glitch 掃描效果
      triggerLightboxGlitch();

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
      if (photo.inspectClue) {
        addClue("clue_photo_inspect", "未來照片細節", photo.inspectClue);
        showSysModal({
          title: "照片細節檢視",
          body: fmt(photo.inspectClue),
          danger: true,
          buttons: [{ label: "記進備忘錄" }]
        });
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
    $("btn-next-loop").addEventListener("click", () => {
      SoundEngine.playTypingTick();
      resetToInitScreen();
    });

    $("btn-toggle-audio").addEventListener("click", () => {
      SoundEngine.unlock();
      const next = !SoundEngine.enabled;
      SoundEngine.setEnabled(next);
      $("label-audio-state").textContent = next ? "音效：開" : "音效：關";
      $("btn-toggle-audio").setAttribute("aria-pressed", String(next));
    });

    $("btn-toggle-view-mode").addEventListener("click", () => {
      SoundEngine.playTypingTick();
      if (!gameState) {
        const sel = $("input-view-mode");
        sel.value = sel.value === "cinema" ? "first_person" : "cinema";
        $("label-view-mode").textContent = sel.value === "cinema" ? "電影模式" : "第一人稱";
        return;
      }
      gameState.viewMode = gameState.viewMode === "cinema" ? "first_person" : "cinema";
      updateThemeAndStatus();
      saveGame();
      showToast("觀察模式已切換", gameState.viewMode === "cinema" ? "已開啟：電影模式（含獨立人物視角）" : "已開啟：第一人稱模式", false);
    });

    $("btn-export-save").addEventListener("click", () => {
      SoundEngine.playTypingTick();
      if (!gameState) {
        showSysModal({ title: "尚無進行中的存檔", body: "請先開始一局遊戲再匯出存檔。", buttons: [{ label: "確定" }] });
        return;
      }
      const payload = JSON.stringify({ meta: metaState, state: gameState }, null, 2);
      const blob = new Blob([payload], { type: "application/json" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `0300_save_day${gameState.day}_attempt${metaState.attemptCount}.json`;
      a.click();
      URL.revokeObjectURL(url);
      showToast("存檔已匯出", "JSON 時間線存檔已下載至本機。", false);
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
            metaState = parsed.meta;
            saveMeta(metaState);
          }
          gameState = migrateLoadedState(parsed.state);
          saveGame();
          syncGameClock(gameState.currentTime, { force: true });
          showScreen("screen-home");
          showSysModal({ title: "讀取存檔成功", body: `已恢復至 Day ${gameState.day}（時間線 ${gameState.timeline}）。`, buttons: [{ label: "繼續" }] });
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
              if (gameState) {
                metaState.attemptCount += 1;
                saveMeta(metaState);
              }
              localStorage.removeItem(LS_SAVE_KEY);
              try { sessionStorage.removeItem(SS_ACTIVE_0300_KEY); } catch (_) {}
              resetToInitScreen();
            }
          },
          {
            label: "徹底清除記憶",
            danger: true,
            onClick: () => {
              localStorage.removeItem(LS_SAVE_KEY);
              localStorage.removeItem(LS_META_KEY);
              try { sessionStorage.removeItem(SS_ACTIVE_0300_KEY); } catch (_) {}
              metaState = loadMeta();
              resetToInitScreen();
            }
          }
        ]
      });
    });

    // 僅在 Day 6 以上高異常狀態觸發短暫時間／日期異常閃爍，隨即恢復真實時鐘
    if (anomalyInterval) clearInterval(anomalyInterval);
    anomalyInterval = setInterval(() => {
      if (!gameState || gameState.phase === "ending") return;
      if (gameState.day >= 6 || gameState.anomalyLevel >= 75) {
        const sb = $("status-bar");
        sb.classList.add("status-anomaly-flicker");
        const realTime = gameState.currentTime;
        $("status-time").textContent = "03:00";
        setTimeout(() => {
          sb.classList.remove("status-anomaly-flicker");
          if (gameState) $("status-time").textContent = gameState.currentTime || realTime;
        }, 1200);
      }
    }, 10500);
  }

  function resetToInitScreen() {
    SoundEngine.stopDrone();
    gameState = null;
    currentChatId = null;
    document.body.className = "theme-0300";
    $("init-attempt-badge").textContent = `CONNECTION ATTEMPT #${metaState.attemptCount}`;
    $("console-attempt-text").textContent = `ATTEMPT #${metaState.attemptCount}`;
    $("input-player-gender").value = "male";
    const hasSave = Boolean(loadSavedGame());
    $("btn-continue-save").classList.toggle("hidden", !hasSave);
    showScreen("screen-init");
  }

  function init() {
    bindUIEvents();
    $("init-attempt-badge").textContent = `CONNECTION ATTEMPT #${metaState.attemptCount}`;
    $("console-attempt-text").textContent = `ATTEMPT #${metaState.attemptCount}`;

    const saved = loadSavedGame();
    if (saved) {
      $("btn-continue-save").classList.remove("hidden");
      if (saved.phase === "night" && sessionStorage.getItem(SS_ACTIVE_0300_KEY) === "1") {
        gameState = saved;
        syncGameClock(gameState.currentTime, { force: true });
        showScreen("screen-home");
        checkAntiRefreshGrudge();
        return;
      }
    }
    showScreen("screen-init");
  }

  document.addEventListener("DOMContentLoaded", init);
})();