/* ==========================================================================
   《拳擊手大對決》 — 核心對戰引擎、AI 性格、粒子物理與雙分頁龍虎榜
   window.BoxingGame
   所有 localStorage Key 皆遵守 boxing-duel_ 前綴規範
   ========================================================================== */
(function () {
  "use strict";

  const D = window.BoxingData;
  const A = window.BoxingAudio;
  const F = window.BoxingFighters;

  const LS_LEADERBOARD_KEY = "boxing-duel_leaderboard";
  const LS_SETUP_KEY = "boxing-duel_lastSetup";
  const SS_ONLINE_SESSION = "boxing-duel_onlineSession";
  const SS_CLIENT_ID = "boxing-duel_clientId";

  let cloud = null;
  let cloudLbCache = null; // { pvp: { [name]: bucket }, ai: { [name]: bucket } }
  let cloudSyncState = "offline"; // "connecting" | "online" | "offline"
  let unsubLb = null;
  let lastCloudLbError = null;

  const $ = (id) => document.getElementById(id);

  // ---------- 工具 ----------
  function escHtml(str) {
    return String(str || "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function createEmptyStats() {
    return {
      charges: 0,
      chargesBroken: 0,
      clashes: 0,
      mutualScissors: 0,
      scissorsLanded: 0,
      scissorsTaken: 0,
      scissorsDodged: 0,
      scissorsWhiffed: 0,
      guardBreakCaused: 0,
      guardBreaksTaken: 0,
      maxGuardStreak: 0,
      uppercutsLanded: 0,
      mindReadHits: 0,
      idleTurns: 0,
      dmgDealt: 0,
      wasLowHp: false,
      turns: 0
    };
  }

  function createEmptyModeRecord() {
    return {
      wins: 0,
      losses: 0,
      draws: 0,
      currentStreak: 0,
      bestStreak: 0,
      defeatedOpponents: [],
      titles: [],
      latestTitle: "",
      updatedAt: 0
    };
  }

  // ---------- 雙分頁龍虎榜持久化（雲端 RTDB 優先，離線自動降級 localStorage） ----------
  function loadLeaderboard() {
    try {
      const raw = localStorage.getItem(LS_LEADERBOARD_KEY);
      if (!raw) return { version: 2, players: {} };
      const parsed = JSON.parse(raw);
      if (!parsed || typeof parsed !== "object" || typeof parsed.players !== "object") {
        return { version: 2, players: {} };
      }
      return { version: 2, players: parsed.players };
    } catch (_) {
      return { version: 2, players: {} };
    }
  }

  function saveLeaderboard(lb) {
    try {
      localStorage.setItem(LS_LEADERBOARD_KEY, JSON.stringify(lb));
    } catch (_) {}
  }

  function ensurePlayerBuckets(lb, trimmedName) {
    if (!lb.players[trimmedName]) {
      lb.players[trimmedName] = {
        name: trimmedName,
        pvp: createEmptyModeRecord(),
        ai: createEmptyModeRecord()
      };
    }
    const entry = lb.players[trimmedName];
    if (!entry.pvp) entry.pvp = createEmptyModeRecord();
    if (!entry.ai) entry.ai = createEmptyModeRecord();
    return entry;
  }

  function normalizeBucketTitles(bucket) {
    const list = [];
    if (bucket && Array.isArray(bucket.titles)) {
      bucket.titles.forEach((t) => {
        const s = String(t || "").trim();
        if (s && !list.includes(s)) list.push(s);
      });
    }
    if (bucket && bucket.latestTitle) {
      const legacy = String(bucket.latestTitle).trim();
      if (legacy && !list.includes(legacy)) list.push(legacy);
    }
    return list;
  }

  function applyMatchToBucket(bucket, result, opponentName, title) {
    const now = Date.now();
    bucket.updatedAt = now;
    if (result === "win") {
      bucket.wins += 1;
      bucket.currentStreak += 1;
      if (bucket.currentStreak > bucket.bestStreak) bucket.bestStreak = bucket.currentStreak;
      if (opponentName && !bucket.defeatedOpponents.includes(opponentName)) {
        bucket.defeatedOpponents.push(opponentName);
      }
    } else if (result === "lose") {
      bucket.losses += 1;
      bucket.currentStreak = 0;
    } else {
      bucket.draws += 1;
    }
    bucket.titles = normalizeBucketTitles(bucket);
    if (title) {
      const cleanTitle = String(title).trim();
      if (cleanTitle) {
        bucket.latestTitle = cleanTitle;
        if (!bucket.titles.includes(cleanTitle)) bucket.titles.push(cleanTitle);
      }
    }
    return bucket;
  }

  function recordMatchResult({ mode, p1Name, p2Name, winnerSide, p1Title, p2Title, skipCloud }) {
    const lb = loadLeaderboard();
    const n1 = String(p1Name || "").trim() || "Player 1";
    const n2 = String(p2Name || "").trim() || "Player 2";
    const nowOut = {};

    if (mode === "ai") {
      const e1 = ensurePlayerBuckets(lb, n1);
      const res1 = winnerSide === 1 ? "win" : winnerSide === 2 ? "lose" : "draw";
      applyMatchToBucket(e1.ai, res1, n2, p1Title);
      nowOut.p1Streak = e1.ai.currentStreak;
      nowOut.p2Streak = 0;
    } else {
      const e1 = ensurePlayerBuckets(lb, n1);
      const e2 = ensurePlayerBuckets(lb, n2);
      const res1 = winnerSide === 1 ? "win" : winnerSide === 2 ? "lose" : "draw";
      const res2 = winnerSide === 2 ? "win" : winnerSide === 1 ? "lose" : "draw";
      applyMatchToBucket(e1.pvp, res1, n2, p1Title);
      applyMatchToBucket(e2.pvp, res2, n1, p2Title);
      nowOut.p1Streak = e1.pvp.currentStreak;
      nowOut.p2Streak = e2.pvp.currentStreak;
    }

    saveLeaderboard(lb);
    if (!skipCloud && cloud) {
      syncMatchToCloud({ mode, p1Name: n1, p2Name: n2, winnerSide, p1Title, p2Title });
    }
    return nowOut;
  }

  async function syncMatchToCloud({ mode, p1Name, p2Name, winnerSide, p1Title, p2Title }) {
    if (!cloud) return { ok: false, p1Streak: 0, p2Streak: 0 };
    const n1 = String(p1Name || "").trim() || "Player 1";
    const n2 = String(p2Name || "").trim() || "Player 2";
    const lbMode = mode === "ai" ? "ai" : "pvp";
    const res1 = winnerSide === 1 ? "win" : winnerSide === 2 ? "lose" : "draw";
    const res2 = winnerSide === 2 ? "win" : winnerSide === 1 ? "lose" : "draw";

    try {
      const r1 = await cloud.recordPlayerMatchTx({
        mode: lbMode,
        playerName: n1,
        result: res1,
        opponentName: n2,
        title: p1Title
      });
      let r2 = { ok: true, record: null };
      if (lbMode === "pvp") {
        r2 = await cloud.recordPlayerMatchTx({
          mode: "pvp",
          playerName: n2,
          result: res2,
          opponentName: n1,
          title: p2Title
        });
      }

      if (r1.ok && r1.record) {
        if (!cloudLbCache) cloudLbCache = { pvp: {}, ai: {} };
        cloudLbCache[lbMode][n1] = r1.record;
        cloudSyncState = "online";
      }
      if (lbMode === "pvp" && r2.ok && r2.record) {
        if (!cloudLbCache) cloudLbCache = { pvp: {}, ai: {} };
        cloudLbCache.pvp[n2] = r2.record;
      }
      if ($("leaderboard-modal") && $("leaderboard-modal").classList.contains("active")) {
        updateLbSyncStatusUI();
        renderLeaderboard();
      }
      return {
        ok: Boolean(r1.ok && (lbMode === "ai" || r2.ok)),
        p1Streak: r1.record ? r1.record.currentStreak : 0,
        p2Streak: r2.record ? r2.record.currentStreak : 0
      };
    } catch (err) {
      lastCloudLbError = err;
      return { ok: false, p1Streak: 0, p2Streak: 0 };
    }
  }

  function updateLbSyncStatusUI() {
    const dot = $("lb-sync-dot");
    const txt = $("lb-sync-text");
    if (!dot || !txt) return;
    dot.classList.remove("is-online", "is-offline", "is-connecting");
    if (cloudSyncState === "online") {
      dot.classList.add("is-online");
      txt.textContent = "全球雲端實時同步";
    } else if (cloudSyncState === "connecting") {
      dot.classList.add("is-connecting");
      txt.textContent = "連接全球雲端榜單中…";
    } else {
      dot.classList.add("is-offline");
      txt.textContent = "離線模式（顯示本地紀錄）";
    }
  }

  function buildRankedRowsFromBucketMap(bucketMap) {
    const rows = [];
    Object.entries(bucketMap || {}).forEach(([fallbackName, b]) => {
      if (!b) return;
      const name = String(b.name || fallbackName || "").trim();
      if (!name) return;
      const total = (b.wins || 0) + (b.losses || 0) + (b.draws || 0);
      if (total <= 0) return;
      const decided = (b.wins || 0) + (b.losses || 0);
      const winRate = decided > 0 ? b.wins / decided : 0;
      const score = b.wins * winRate;
      const titles = normalizeBucketTitles(b);
      rows.push({
        name,
        wins: b.wins || 0,
        losses: b.losses || 0,
        draws: b.draws || 0,
        winRate,
        winRatePct: Math.round(winRate * 1000) / 10,
        score,
        currentStreak: b.currentStreak || 0,
        bestStreak: b.bestStreak || 0,
        defeatedOpponents: Array.isArray(b.defeatedOpponents) ? b.defeatedOpponents : [],
        titles,
        latestTitle: titles[titles.length - 1] || b.latestTitle || "新紮拳手",
        updatedAt: b.updatedAt || 0
      });
    });

    rows.sort((a, b) => {
      if (Math.abs(b.score - a.score) > 1e-9) return b.score - a.score;
      if (b.wins !== a.wins) return b.wins - a.wins;
      if (Math.abs(b.winRate - a.winRate) > 1e-9) return b.winRate - a.winRate;
      if (b.bestStreak !== a.bestStreak) return b.bestStreak - a.bestStreak;
      return b.updatedAt - a.updatedAt;
    });
    return rows;
  }

  function getRankedLeaderboard(mode) {
    const key = mode === "ai" ? "ai" : "pvp";
    if (cloudSyncState === "online" && cloudLbCache && cloudLbCache[key]) {
      return buildRankedRowsFromBucketMap(cloudLbCache[key]);
    }
    const lb = loadLeaderboard();
    const localMap = {};
    Object.values(lb.players).forEach((entry) => {
      if (entry && entry[key]) {
        localMap[entry.name] = { ...entry[key], name: entry.name };
      }
    });
    return buildRankedRowsFromBucketMap(localMap);
  }

  function getPastPlayerNames() {
    const merged = new Map();
    const lb = loadLeaderboard();
    Object.keys(lb.players).forEach((name) => {
      const clean = name.trim();
      if (!clean) return;
      const ea = lb.players[name];
      const ts = Math.max(ea?.pvp?.updatedAt || 0, ea?.ai?.updatedAt || 0);
      merged.set(clean, Math.max(merged.get(clean) || 0, ts));
    });
    if (cloudLbCache) {
      ["pvp", "ai"].forEach((k) => {
        Object.entries(cloudLbCache[k] || {}).forEach(([name, b]) => {
          const clean = String((b && b.name) || name || "").trim();
          if (!clean) return;
          const ts = Number(b && b.updatedAt) || 0;
          merged.set(clean, Math.max(merged.get(clean) || 0, ts));
        });
      });
    }
    return Array.from(merged.entries())
      .sort((a, b) => b[1] - a[1])
      .map((item) => item[0]);
  }

  function deletePlayerFromTab(playerName, mode) {
    const name = String(playerName || "").trim();
    if (!name) return;
    const key = mode === "ai" ? "ai" : "pvp";
    const lb = loadLeaderboard();
    const p = lb.players[name];
    if (p) {
      p[key] = createEmptyModeRecord();
      const hasPvp = (p.pvp?.wins || 0) + (p.pvp?.losses || 0) + (p.pvp?.draws || 0) > 0;
      const hasAi = (p.ai?.wins || 0) + (p.ai?.losses || 0) + (p.ai?.draws || 0) > 0;
      if (!hasPvp && !hasAi) delete lb.players[name];
      saveLeaderboard(lb);
    }
    if (cloudLbCache && cloudLbCache[key]) delete cloudLbCache[key][name];
    if (cloud) {
      cloud.deletePlayerTx(key, name).catch(() => {});
    }
  }

  function clearLeaderboardTab(mode) {
    const key = mode === "ai" ? "ai" : "pvp";
    const lb = loadLeaderboard();
    Object.keys(lb.players).forEach((name) => {
      if (lb.players[name]) lb.players[name][key] = createEmptyModeRecord();
      const p = lb.players[name];
      const hasPvp = (p.pvp?.wins || 0) + (p.pvp?.losses || 0) + (p.pvp?.draws || 0) > 0;
      const hasAi = (p.ai?.wins || 0) + (p.ai?.losses || 0) + (p.ai?.draws || 0) > 0;
      if (!hasPvp && !hasAi) delete lb.players[name];
    });
    saveLeaderboard(lb);
    if (cloudLbCache) cloudLbCache[key] = {};
    if (cloud) {
      cloud.clearTab(key).catch(() => {});
    }
  }

  function clearAllLeaderboard() {
    try {
      localStorage.removeItem(LS_LEADERBOARD_KEY);
    } catch (_) {}
    if (cloudLbCache) cloudLbCache = { pvp: {}, ai: {} };
    if (cloud) {
      cloud.clearAll().catch(() => {});
    }
  }

  // ---------- 偏好設定 ----------
  function loadLastSetup() {
    const fallback = {
      p1Name: "",
      p2Name: "",
      p1Hat: "sunglasses",
      p2Hat: "towel",
      aiId: "uncle",
      timerEnabled: false,
      faceToFace: false,
      onlineName: "",
      onlineHat: "sunglasses",
      onlineTimerEnabled: true
    };
    try {
      const raw = localStorage.getItem(LS_SETUP_KEY);
      if (!raw) return fallback;
      return { ...fallback, ...JSON.parse(raw) };
    } catch (_) {
      return fallback;
    }
  }

  function saveLastSetup(cfg) {
    try {
      localStorage.setItem(LS_SETUP_KEY, JSON.stringify(cfg));
    } catch (_) {}
  }

  // ---------- 狀態 ----------
  const setupDraft = loadLastSetup();
  let setupMode = "ai";
  let currentLbTab = "pvp";
  let expandedFoeRow = null;
  let lastShareText = "";
  let sessionLossStreak = { p1: 0, p2: 0 };

  let onlineTab = "create";
  let online = {
    active: false,
    roomId: "",
    side: 1, // 1 = Host(P1), 2 = Guest(P2)
    clientId: "",
    matchIndex: 1,
    timerEnabled: true,
    turnDurationSec: D.ONLINE_TURN_SECONDS || 10,
    unsubRoom: null,
    lastRoom: null,
    lastAnimatedKey: "",
    resolvingRoundKey: "",
    forfeitClaimedKey: "",
    lbRecordedKey: "",
    mySubmittedRound: 0,
    dcInterval: null,
    turnInterval: null,
    hasEnteredGame: false,
    wasWaiting: false
  };

  let timerInterval = null;
  let timerRemaining = D.TURN_TIMER_SECONDS;
  let timerLastWhole = D.TURN_TIMER_SECONDS;

  let activeTimeouts = [];
  let state = {
    matchSessionId: 0,
    mode: "ai",
    aiId: "uncle",
    timerEnabled: false,
    faceToFace: false,
    isPaused: false,
    isGameOver: false,
    isResolving: false,
    round: 1,
    p1History: [],
    p1: createFighterState("Player 1", "sunglasses"),
    p2: createFighterState("屋邨阿伯", "towel")
  };

  function createFighterState(name, hatId) {
    return {
      name,
      hatId: hatId || "none",
      hatIntact: true,
      hp: D.MAX_HP,
      energy: 0,
      action: null,
      guardStreak: 0,
      isDead: false,
      koStyle: null,
      stats: createEmptyStats()
    };
  }

  function schedule(token, fn, ms) {
    const id = window.setTimeout(() => {
      activeTimeouts = activeTimeouts.filter((t) => t !== id);
      if (token !== state.matchSessionId) return;
      fn();
    }, ms);
    activeTimeouts.push(id);
    return id;
  }

  function clearScheduledTimers() {
    activeTimeouts.forEach((id) => window.clearTimeout(id));
    activeTimeouts = [];
    stopTurnTimer();
  }

  // ---------- 粒子與小道具物理引擎（限制於 #boxing-stage 內） ----------
  let fxObjects = [];
  let fxRafId = null;
  let fxLastTs = 0;

  function clearFx() {
    fxObjects = [];
    if (fxRafId) {
      window.cancelAnimationFrame(fxRafId);
      fxRafId = null;
    }
    const layer = $("fx-layer");
    if (layer) layer.innerHTML = "";
  }

  function startFxLoop() {
    if (fxRafId) return;
    fxLastTs = performance.now();
    const tick = (now) => {
      const dt = Math.min(0.04, (now - fxLastTs) / 1000);
      fxLastTs = now;
      const layer = $("fx-layer");
      const stage = $("boxing-stage");
      const floorY = stage ? stage.clientHeight - 24 : 300;
      const maxX = stage ? stage.clientWidth - 16 : 600;

      for (let i = fxObjects.length - 1; i >= 0; i--) {
        const o = fxObjects[i];
        o.life -= dt;
        o.vy += o.gravity * dt;
        o.x += o.vx * dt;
        o.y += o.vy * dt;
        o.rot += o.vr * dt;

        if (o.bounce && o.y >= floorY) {
          o.y = floorY;
          o.vy = -Math.abs(o.vy) * o.restitution;
          o.vx *= 0.72;
          o.vr *= 0.65;
          if (Math.abs(o.vy) < 40) o.vy = 0;
        }
        if (o.x < 12) {
          o.x = 12;
          o.vx = Math.abs(o.vx) * 0.6;
        } else if (o.x > maxX) {
          o.x = maxX;
          o.vx = -Math.abs(o.vx) * 0.6;
        }

        const alpha = o.life < 0.35 ? Math.max(0, o.life / 0.35) : 1;
        o.el.style.transform = `translate3d(${o.x}px, ${o.y}px, 0) translate(-50%, -50%) rotate(${o.rot}deg) scale(${o.scale})`;
        o.el.style.opacity = String(alpha);

        if (o.life <= 0) {
          o.el.remove();
          fxObjects.splice(i, 1);
        }
      }

      if (fxObjects.length > 0 && layer) {
        fxRafId = window.requestAnimationFrame(tick);
      } else {
        fxRafId = null;
      }
    };
    fxRafId = window.requestAnimationFrame(tick);
  }

  function getFighterCenter(side) {
    const stage = $("boxing-stage");
    const el = $(side === 1 ? "char-p1" : "char-p2");
    if (!stage || !el) return { x: 200, y: 180 };
    const sr = stage.getBoundingClientRect();
    const er = el.getBoundingClientRect();
    return {
      x: er.left - sr.left + er.width / 2,
      y: er.top - sr.top + er.height * 0.36
    };
  }

  function spawnProp(type, x, y, opts) {
    const layer = $("fx-layer");
    if (!layer) return;
    const o = opts || {};
    const el = document.createElement("div");
    el.className = "fx-prop";
    el.innerHTML = F.createPropSvg(type, o.color);
    layer.appendChild(el);
    fxObjects.push({
      el,
      x,
      y,
      vx: o.vx ?? (Math.random() - 0.5) * 260,
      vy: o.vy ?? -220 - Math.random() * 160,
      gravity: o.gravity ?? 760,
      rot: o.rot ?? 0,
      vr: o.vr ?? (Math.random() - 0.5) * 620,
      scale: o.scale ?? 1,
      bounce: o.bounce !== false,
      restitution: o.restitution ?? 0.48,
      life: o.life ?? 1.45
    });
    startFxLoop();
  }

  function spawnBurst(side, count, type, color) {
    const c = getFighterCenter(side);
    for (let i = 0; i < count; i++) {
      const ang = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.5;
      const spd = 120 + Math.random() * 200;
      spawnProp(type, c.x, c.y, {
        color,
        vx: Math.cos(ang) * spd,
        vy: Math.sin(ang) * spd - 90,
        gravity: type === "spark" ? 320 : 620,
        scale: 0.7 + Math.random() * 0.5,
        life: 0.55 + Math.random() * 0.4,
        bounce: type !== "spark"
      });
    }
  }

  let displayedHp = { p1: D.MAX_HP, p2: D.MAX_HP };
  let crowdCheerTimeout = null;

  function triggerCrowdCheer(durationMs) {
    const crowd = $("stage-crowd");
    if (!crowd) return;
    crowd.classList.add("is-cheering");
    if (crowdCheerTimeout) window.clearTimeout(crowdCheerTimeout);
    crowdCheerTimeout = window.setTimeout(() => {
      crowdCheerTimeout = null;
      const el = $("stage-crowd");
      if (el) el.classList.remove("is-cheering");
    }, durationMs || 950);
  }

  function clampFxX(x) {
    const stage = $("boxing-stage");
    const w = stage ? stage.clientWidth : 600;
    return Math.max(46, Math.min(w - 46, x));
  }

  function spawnFloatText(side, text, variant, opts) {
    const o = opts || {};
    const dx = o.dx || 0;
    const dy = o.dy || 0;
    const delay = o.delay || 0;
    const anchor = o.anchor || null;
    const render = () => {
      const layer = $("fx-layer");
      if (!layer) return;
      const c = anchor || getFighterCenter(side);
      const el = document.createElement("div");
      el.className = `fx-float-text ${variant || "dmg"}`;
      el.style.left = `${clampFxX(c.x + dx)}px`;
      el.style.top = `${Math.max(60, c.y - 24 + dy)}px`;
      el.textContent = text;
      layer.appendChild(el);
      window.setTimeout(() => el.remove(), 960);
    };
    if (delay > 0) schedule(state.matchSessionId, render, delay);
    else render();
  }

  function spawnComicSfx(side, text, variant, opts) {
    const o = opts || {};
    const layer = $("fx-layer");
    if (!layer) return;
    const c = o.anchor || getFighterCenter(side);
    const x = clampFxX(c.x + (o.dx || 0));
    const y = Math.max(68, c.y + (o.dy || -14));

    if (o.withBurst) {
      spawnProp("comic_burst", x, y, {
        color: o.burstColor || "#ffcc00",
        vx: 0,
        vy: 0,
        gravity: 0,
        vr: 18,
        scale: o.burstScale || 1.05,
        bounce: false,
        life: 0.42
      });
    }

    const el = document.createElement("div");
    el.className = `fx-comic-sfx ${variant || "sfx-heavy"}`;
    el.style.left = `${x}px`;
    el.style.top = `${y}px`;
    el.textContent = text;
    layer.appendChild(el);
    window.setTimeout(() => el.remove(), 650);
  }

  function spawnBubbleCallout(side, propType, label) {
    const layer = $("fx-layer");
    if (!layer) return;
    const c = getFighterCenter(side);
    const el = document.createElement("div");
    el.className = "fx-bubble-callout";
    el.style.left = `${clampFxX(c.x)}px`;
    el.style.top = `${Math.max(58, c.y - 42)}px`;
    el.innerHTML = `${F.createPropSvg(propType)}<span>${escHtml(label)}</span>`;
    layer.appendChild(el);
    window.setTimeout(() => el.remove(), 1000);
  }

  function knockOffHeadwear(side) {
    const f = side === 1 ? state.p1 : state.p2;
    if (!f.hatIntact || f.hatId === "none") return false;
    f.hatIntact = false;
    const el = $(side === 1 ? "char-p1" : "char-p2");
    F.setHeadwear(el, side === 1 ? "p1" : "p2", f.hatId, false);
    const c = getFighterCenter(side);
    const dir = side === 1 ? -1 : 1;
    spawnProp(f.hatId, c.x, c.y - 20, {
      vx: dir * (160 + Math.random() * 110),
      vy: -310,
      vr: dir * 480,
      scale: 1.05,
      restitution: 0.52,
      life: 2.1
    });
    return true;
  }

  function tossWhiteTowel(loserSide) {
    const stage = $("boxing-stage");
    const width = stage ? stage.clientWidth : 600;
    const startX = loserSide === 1 ? 26 : width - 26;
    const dir = loserSide === 1 ? 1 : -1;
    spawnProp("white_towel", startX, 110, {
      vx: dir * 230,
      vy: -210,
      vr: dir * 280,
      scale: 1.15,
      gravity: 560,
      restitution: 0.25,
      life: 2.4
    });
    A.playWhiteTowel();
  }

  // ---------- 純戰鬥判定核心（亦匯出供自動化單元驗證） ----------
  function computeTurnOutcome(snap) {
    const a1 = snap.a1;
    const a2 = snap.a2;
    const g1Next = a1.id === D.ACTIONS.GUARD.id ? snap.p1GuardStreak + 1 : 0;
    const g2Next = a2.id === D.ACTIONS.GUARD.id ? snap.p2GuardStreak + 1 : 0;

    let p1Energy = snap.p1Energy - a1.cost;
    let p2Energy = snap.p2Energy - a2.cost;
    let p1DmgTaken = 0;
    let p2DmgTaken = 0;
    let p1Defended = false;
    let p2Defended = false;
    let p1GuardBroken = false;
    let p2GuardBroken = false;
    let p1DodgedScissors = false;
    let p2DodgedScissors = false;
    let p1ChargeBroken = false;
    let p2ChargeBroken = false;
    let p1ChargeKeptOnJab = false;
    let p2ChargeKeptOnJab = false;
    let isClash = false;
    let isMutualScissors = false;

    const punchIds = [D.ACTIONS.JAB.id, D.ACTIONS.HEAVY.id, D.ACTIONS.UPPERCUT.id];

    // 同招互撞（含雙奪命鉸剪腳：必須完全抵銷、雙方 0 傷害）
    if (a1.type === "attack" && a1.id === a2.id) {
      isClash = true;
      if (a1.id === D.ACTIONS.SCISSORS.id) isMutualScissors = true;
    } else {
      // P1 攻擊 P2
      if (a1.type === "attack") {
        if (a2.id === D.ACTIONS.GUARD.id && punchIds.includes(a1.id)) {
          if (g2Next >= 3) p2GuardBroken = true;
          else p2Defended = true;
        } else if (a2.id === D.ACTIONS.DUCK.id && a1.id === D.ACTIONS.SCISSORS.id) {
          p2Defended = true;
          p2DodgedScissors = true;
        } else if (a2.type === "attack" && a2.priority > a1.priority) {
          p2Defended = true;
        }
        if (!p2Defended) p2DmgTaken = a1.dmg; // 絕無殘血加傷
      }
      // P2 攻擊 P1
      if (a2.type === "attack") {
        if (a1.id === D.ACTIONS.GUARD.id && punchIds.includes(a2.id)) {
          if (g1Next >= 3) p1GuardBroken = true;
          else p1Defended = true;
        } else if (a1.id === D.ACTIONS.DUCK.id && a2.id === D.ACTIONS.SCISSORS.id) {
          p1Defended = true;
          p1DodgedScissors = true;
        } else if (a1.type === "attack" && a1.priority > a2.priority) {
          p1Defended = true;
        }
        if (!p1Defended) p1DmgTaken = a2.dmg; // 絕無殘血加傷
      }
    }

    // 集氣斷氣分野：被刺拳打中照 +1 氣；被重拳／上勾拳／鉸剪腳擊倒則震散不獲氣
    if (a1.id === D.ACTIONS.CHARGE.id) {
      if (p1DmgTaken > 0 && a2.knockdown) {
        p1ChargeBroken = true;
      } else {
        p1Energy = Math.min(D.MAX_ENERGY, p1Energy + 1);
        if (p1DmgTaken > 0 && a2.id === D.ACTIONS.JAB.id) p1ChargeKeptOnJab = true;
      }
    }
    if (a2.id === D.ACTIONS.CHARGE.id) {
      if (p2DmgTaken > 0 && a1.knockdown) {
        p2ChargeBroken = true;
      } else {
        p2Energy = Math.min(D.MAX_ENERGY, p2Energy + 1);
        if (p2DmgTaken > 0 && a1.id === D.ACTIONS.JAB.id) p2ChargeKeptOnJab = true;
      }
    }

    // 連防破防警告（即使對手冇攻擊，第 2 回合連防仍出現裂紋警告；第 3 回合仍會軟腳破防）
    const p1GuardCrackWarn = a1.id === D.ACTIONS.GUARD.id && g1Next === 2;
    const p2GuardCrackWarn = a2.id === D.ACTIONS.GUARD.id && g2Next === 2;
    if (a1.id === D.ACTIONS.GUARD.id && g1Next >= 3 && !p1GuardBroken) p1GuardBroken = true;
    if (a2.id === D.ACTIONS.GUARD.id && g2Next >= 3 && !p2GuardBroken) p2GuardBroken = true;

    return {
      p1Energy,
      p2Energy,
      p1DmgTaken,
      p2DmgTaken,
      p1GuardStreak: g1Next,
      p2GuardStreak: g2Next,
      p1Defended,
      p2Defended,
      p1GuardCrackWarn,
      p2GuardCrackWarn,
      p1GuardBroken,
      p2GuardBroken,
      p1DodgedScissors,
      p2DodgedScissors,
      p1ChargeBroken,
      p2ChargeBroken,
      p1ChargeKeptOnJab,
      p2ChargeKeptOnJab,
      isClash,
      isMutualScissors
    };
  }

  // ---------- 3 個港味 AI 性格大腦 ----------
  function weightedPick(entries) {
    const valid = entries.filter((e) => e && e.w > 0 && e.a);
    if (!valid.length) return D.ACTIONS.JAB;
    const total = valid.reduce((sum, e) => sum + e.w, 0);
    let r = Math.random() * total;
    for (const e of valid) {
      r -= e.w;
      if (r <= 0) return e.a;
    }
    return valid[valid.length - 1].a;
  }

  function decideAIAction() {
    const act = D.ACTIONS;
    const myE = state.p2.energy;
    const p1E = state.p1.energy;
    const myG = state.p2.guardStreak;
    const p1G = state.p1.guardStreak;
    const can = (a) => a.cost <= myE;
    const avoidGuard = myG >= 2; // 避免自己傻傻地連防 3 次破防
    const p1HasScissors = p1E >= act.SCISSORS.cost;

    if (state.aiId === "uncle") {
      // 屋邨阿伯（輕鬆）：偏愛刺拳、偶爾亂出招，玩家 < 4 氣絕不無腦連蹲
      const pool = [
        { a: act.JAB, w: 38 },
        { a: act.CHARGE, w: myE < 5 ? 26 : 0 },
        { a: act.GUARD, w: avoidGuard ? 2 : 16 },
        { a: act.HEAVY, w: can(act.HEAVY) ? 18 : 0 },
        { a: act.UPPERCUT, w: can(act.UPPERCUT) ? 12 : 0 },
        { a: act.SCISSORS, w: can(act.SCISSORS) ? 35 : 0 },
        { a: act.DUCK, w: p1HasScissors ? 28 : 0 }
      ];
      return weightedPick(pool);
    }

    if (state.aiId === "rascal") {
      // 旺角蠱惑仔（進階）：嚴格盯氣量，玩家 < 4 氣絕不蹲；3–4 氣重點壓制／防範
      if (p1HasScissors) {
        return weightedPick([
          { a: act.DUCK, w: 54 },
          { a: act.SCISSORS, w: can(act.SCISSORS) ? 30 : 0 },
          { a: act.UPPERCUT, w: can(act.UPPERCUT) ? 18 : 0 },
          { a: act.HEAVY, w: can(act.HEAVY) ? 12 : 0 },
          { a: act.JAB, w: 8 }
        ]);
      }
      if (can(act.SCISSORS)) {
        return weightedPick([
          { a: act.SCISSORS, w: 72 },
          { a: act.HEAVY, w: 14 },
          { a: act.UPPERCUT, w: 14 }
        ]);
      }
      if (p1E === 3) {
        // 玩家儲到 3 氣就快出大招，重點壓制或防禦斷佢集氣
        return weightedPick([
          { a: act.HEAVY, w: can(act.HEAVY) ? 36 : 0 },
          { a: act.UPPERCUT, w: can(act.UPPERCUT) ? 34 : 0 },
          { a: act.GUARD, w: avoidGuard ? 0 : 18 },
          { a: act.JAB, w: 16 },
          { a: act.CHARGE, w: myE < 5 ? 10 : 0 }
        ]);
      }
      return weightedPick([
        { a: act.CHARGE, w: myE < 4 ? 26 : 6 },
        { a: act.JAB, w: p1G >= 2 ? 22 : 16 },
        { a: act.HEAVY, w: can(act.HEAVY) ? 28 : 0 },
        { a: act.UPPERCUT, w: can(act.UPPERCUT) ? 22 : 0 },
        { a: act.GUARD, w: avoidGuard ? 0 : p1E >= 1 ? 20 : 8 }
      ]);
    }

    // 九龍城讀心王（地獄）：分析玩家最近 3 回合出招與氣量習慣，動態調權重反制
    const recent = state.p1History.slice(-3);
    const freq = { charge: 0, jab: 0, heavy: 0, upper: 0, scissors: 0, guard: 0, duck: 0 };
    let upperWhen2 = 0;
    let chancesAt2 = 0;
    recent.forEach((h) => {
      if (h.actionId === act.CHARGE.id) freq.charge += 1;
      if (h.actionId === act.JAB.id) freq.jab += 1;
      if (h.actionId === act.HEAVY.id) freq.heavy += 1;
      if (h.actionId === act.UPPERCUT.id) freq.upper += 1;
      if (h.actionId === act.SCISSORS.id) freq.scissors += 1;
      if (h.actionId === act.GUARD.id) freq.guard += 1;
      if (h.actionId === act.DUCK.id) freq.duck += 1;
      if (h.p1EnergyBefore >= 2 && h.p1EnergyBefore < 4) {
        chancesAt2 += 1;
        if (h.actionId === act.UPPERCUT.id) upperWhen2 += 1;
      }
    });

    const w = {
      CHARGE: myE < 5 ? 20 : 0,
      JAB: 14,
      HEAVY: can(act.HEAVY) ? 20 : 0,
      UPPERCUT: can(act.UPPERCUT) ? 18 : 0,
      SCISSORS: can(act.SCISSORS) ? 48 : 0,
      GUARD: avoidGuard ? 0 : 12,
      DUCK: p1HasScissors ? 48 : 0 // 嚴格遵守 < 4 氣不蹲
    };

    // 玩家愛集氣 -> 用重拳／上勾拳斷氣
    if (freq.charge >= 2) {
      if (can(act.UPPERCUT)) w.UPPERCUT += 34;
      if (can(act.HEAVY)) w.HEAVY += 30;
      w.GUARD = Math.max(0, w.GUARD - 10);
    }
    // 玩家愛刺拳 -> 重拳壓優先度或防禦
    if (freq.jab >= 2) {
      if (can(act.HEAVY)) w.HEAVY += 32;
      if (!avoidGuard) w.GUARD += 18;
    }
    // 玩家愛連防／即將破防 -> 直接上重招破龜殼
    if (p1G >= 2 || freq.guard >= 2) {
      if (can(act.SCISSORS)) w.SCISSORS += 40;
      if (can(act.UPPERCUT)) w.UPPERCUT += 36;
      if (can(act.HEAVY)) w.HEAVY += 28;
      w.JAB += 18;
      w.GUARD = 0;
    }
    // 玩家夠 2 氣愛出上勾拳 -> 預判防禦或高優先度
    if (p1E >= 2 && p1E < 4 && (upperWhen2 > 0 || freq.upper >= 1)) {
      if (!avoidGuard) w.GUARD += 36;
      if (can(act.SCISSORS)) w.SCISSORS += 24;
    }
    // 玩家愛蹲（假設佢剛夠 4 氣）-> 改用重拳／上勾拳收佢皮
    if (p1HasScissors && freq.duck >= 1) {
      if (can(act.UPPERCUT)) w.UPPERCUT += 34;
      if (can(act.HEAVY)) w.HEAVY += 26;
      w.DUCK = Math.max(10, w.DUCK - 22);
    }
    // 若對手 4 氣但歷史上佢未出過大招而係成日亂蹲，略增攻擊權重
    if (p1E >= 4 && freq.scissors === 0 && recent.length >= 2) {
      w.DUCK = 42;
      if (can(act.UPPERCUT)) w.UPPERCUT += 26;
    }
    // 若 AI 有 4 氣且對手 3 氣不敢蹲 -> 準備斬殺
    if (can(act.SCISSORS) && p1E < 4) {
      w.SCISSORS += 36;
    }
    // 若對手 0 氣只可能集氣／刺拳／防禦 -> 趁機儲氣或重拳
    if (p1E === 0 && myE < 4) {
      w.CHARGE += 16;
    }

    return weightedPick([
      { a: act.CHARGE, w: w.CHARGE },
      { a: act.JAB, w: w.JAB },
      { a: act.HEAVY, w: w.HEAVY },
      { a: act.UPPERCUT, w: w.UPPERCUT },
      { a: act.SCISSORS, w: w.SCISSORS },
      { a: act.GUARD, w: w.GUARD },
      { a: act.DUCK, w: w.DUCK }
    ]);
  }

  // ---------- 3 秒倒數計時器 ----------
  function stopTurnTimer(hideBadge) {
    if (timerInterval) {
      window.clearInterval(timerInterval);
      timerInterval = null;
    }
    const badge = $("timer-badge");
    if (badge) {
      badge.classList.remove("is-urgent");
      if (hideBadge || state.isGameOver || state.p1.hp <= 0 || state.p2.hp <= 0) {
        badge.classList.add("hidden");
      }
    }
  }

  function startTurnTimer() {
    stopTurnTimer(false);
    if (state.mode === "online") return;
    const badge = $("timer-badge");
    const valEl = $("timer-value");
    if (!state.timerEnabled || state.isPaused || state.isGameOver || state.isResolving) {
      if (badge) badge.classList.add("hidden");
      return;
    }
    if (badge) badge.classList.remove("hidden");
    timerRemaining = D.TURN_TIMER_SECONDS;
    timerLastWhole = D.TURN_TIMER_SECONDS;
    if (valEl) valEl.textContent = timerRemaining.toFixed(1);

    const token = state.matchSessionId;
    timerInterval = window.setInterval(() => {
      if (token !== state.matchSessionId || state.isPaused || state.isGameOver || state.isResolving) {
        stopTurnTimer(state.isGameOver);
        return;
      }
      timerRemaining = Math.max(0, timerRemaining - 0.1);
      if (valEl) valEl.textContent = timerRemaining.toFixed(1);
      const whole = Math.ceil(timerRemaining);
      if (whole < timerLastWhole && whole > 0) {
        timerLastWhole = whole;
        A.playCountdownTick(whole === 1);
      }
      if (timerRemaining <= 1.2 && badge) badge.classList.add("is-urgent");
      if (timerRemaining <= 0) {
        stopTurnTimer(false);
        A.playCountdownTick(true);
        if (!state.p1.action) state.p1.action = D.ACTIONS.IDLE;
        if (!state.p2.action) {
          state.p2.action = state.mode === "ai" ? decideAIAction() : D.ACTIONS.IDLE;
        }
        resolveTurn();
      }
    }, 100);
  }

  // ---------- 畫面與按鈕初始化 ----------
  function syncAudioButtons() {
    const muted = A.isMuted();
    const iconHtml = F.getUiIconSvg(muted ? "sound-off" : "sound-on");
    document.querySelectorAll(".audio-icon").forEach((el) => {
      el.innerHTML = iconHtml;
    });
    document.querySelectorAll(".audio-label").forEach((el) => {
      el.textContent = muted ? "靜音" : "音效開";
    });
  }

  function switchScreen(screenId) {
    document.querySelectorAll(".screen").forEach((s) => s.classList.remove("active"));
    const target = $(screenId);
    if (target) target.classList.add("active");
  }

  function showOverlay(id) {
    const el = $(id);
    if (el) el.classList.add("active");
  }

  function hideOverlay(id) {
    const el = $(id);
    if (el) el.classList.remove("active");
  }

  function buildMoveButtons() {
    const p1Grid = $("p1-move-grid");
    const p2Grid = $("p2-move-grid");
    p1Grid.innerHTML = "";
    p2Grid.innerHTML = "";

    D.ACTION_ORDER.forEach((act, idx) => {
      p1Grid.appendChild(createMoveButton(1, act, D.P1_KEYS[idx]));
      p2Grid.appendChild(createMoveButton(2, act, D.P2_KEYS[idx]));
    });
  }

  function buildInstructionsMoves() {
    const grid = $("instructions-moves-grid");
    if (!grid) return;
    grid.innerHTML = D.ACTION_ORDER.map((act, idx) => `
      <div class="inst-move-card">
        ${F.getActionIconSvg(act.code)}
        <span class="inst-move-name">${escHtml(act.short)}</span>
        <span class="inst-move-hint">${escHtml(act.hint)}</span>
        <span class="inst-move-keys"><span class="kp1">${D.P1_KEYS[idx]}</span><span class="kp2">${D.P2_KEYS[idx]}</span></span>
      </div>
    `).join("");
  }

  function mountCrowdSvgs() {
    const html = F.createCrowdSvg();
    const mc = $("menu-crowd");
    const sc = $("stage-crowd");
    if (mc) mc.innerHTML = html;
    if (sc) sc.innerHTML = html;
  }

  function createMoveButton(playerNum, act, keyLabel) {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "move-btn";
    btn.setAttribute("data-player", String(playerNum));
    btn.setAttribute("data-action-id", String(act.id));
    btn.innerHTML = `
      <span class="key-cap">${keyLabel}</span>
      ${F.getActionIconSvg(act.code)}
      <span class="move-name">${escHtml(act.short)}</span>
      <span class="cost-text">${escHtml(act.hint)}</span>
    `;
    btn.addEventListener("click", () => {
      A.unlock();
      handlePlayerInput(playerNum, act, btn);
    });
    return btn;
  }

  function mountMenuFighters() {
    const mp1 = $("menu-fighter-p1");
    const mp2 = $("menu-fighter-p2");
    if (mp1) mp1.innerHTML = F.createFighterMarkup("p1", { hatId: "sunglasses", isMenu: true });
    if (mp2) mp2.innerHTML = F.createFighterMarkup("p2", { hatId: "towel", personaTag: "uncle", isMenu: true });
  }

  function mountGameFighters() {
    const aiTag = state.mode === "ai" ? state.aiId : "";
    const p1El = $("char-p1");
    const p2El = $("char-p2");
    p1El.innerHTML = F.createFighterMarkup("p1", { hatId: state.p1.hatId });
    p2El.innerHTML = F.createFighterMarkup("p2", { hatId: state.p2.hatId, personaTag: aiTag });
    p1El.setAttribute("data-hat", state.p1.hatId);
    p2El.setAttribute("data-hat", state.p2.hatId);
    resetFighterVisuals();
  }

  function resetFinisherOverlays() {
    const speed = $("speedlines-overlay");
    if (speed) speed.classList.remove("is-active");
    const crack = $("floor-crack-overlay");
    if (crack) {
      crack.classList.remove("is-active");
      crack.style.left = "";
    }
    const fBanner = $("finisher-banner");
    if (fBanner) fBanner.classList.remove("is-active");
    const cutin = $("cutin-overlay");
    if (cutin) cutin.classList.remove("is-active");
    const goBadge = $("go-finisher-badge");
    if (goBadge) goBadge.classList.add("hidden");
    const stage = $("boxing-stage");
    if (stage) {
      stage.classList.remove(
        "is-camera-zoom",
        "zoom-p1",
        "zoom-p2",
        "shake-micro",
        "shake-med",
        "shake-heavy",
        "shake-mega",
        "hit-flash"
      );
    }
  }

  function updateFighterTargetDistances() {
    const stage = $("boxing-stage");
    const p1El = $("char-p1");
    const p2El = $("char-p2");
    if (!stage || !p1El || !p2El) return;
    const sr = stage.getBoundingClientRect();
    const r1 = p1El.getBoundingClientRect();
    const r2 = p2El.getBoundingClientRect();
    if (sr.width <= 0 || r1.width <= 0 || r2.width <= 0) return;
    const c1 = r1.left + r1.width / 2;
    const c2 = r2.left + r2.width / 2;
    const dx = Math.max(96, Math.min(240, Math.round(Math.abs(c2 - c1) - 18)));
    p1El.style.setProperty("--target-dx", `${dx}px`);
    p2El.style.setProperty("--target-dx", `${dx}px`);
  }

  function enterDeadState(side, koStyle) {
    const f = side === 1 ? state.p1 : state.p2;
    const el = $(side === 1 ? "char-p1" : "char-p2");
    if (!f || !el || f.isDead) return;
    f.isDead = true;
    f.koStyle = koStyle === "planted" ? "planted" : "fall";
    const animCls = f.koStyle === "planted" ? "anim-scissors-planted" : "anim-fall";
    el.className = `fighter-actor ${side === 1 ? "p1" : "p2"} is-dead ${animCls}`;
    F.setExpression(el, "ko");
    F.setLowHp(el, false);
    F.setGuardVisual(el, "none");
  }

  function resetFighterVisuals() {
    const p1El = $("char-p1");
    const p2El = $("char-p2");
    if (p1El && !state.p1.isDead) {
      p1El.className = "fighter-actor p1 is-idle";
      F.setExpression(p1El, "idle");
      F.setGuardVisual(p1El, state.p1.guardStreak >= 2 ? "cracked" : "none");
      F.setLowHp(p1El, state.p1.hp <= D.LOW_HP_THRESHOLD && state.p1.hp > 0);
    }
    if (p2El && !state.p2.isDead) {
      p2El.className = "fighter-actor p2 is-idle";
      F.setExpression(p2El, "idle");
      F.setGuardVisual(p2El, state.p2.guardStreak >= 2 ? "cracked" : "none");
      F.setLowHp(p2El, state.p2.hp <= D.LOW_HP_THRESHOLD && state.p2.hp > 0);
    }
    const cutin = $("cutin-overlay");
    if (cutin) cutin.classList.remove("is-active");
  }

  // ---------- 開戰設定彈窗 ----------
  function renderHatSelector(containerId, selectedId, onPick) {
    const wrap = $(containerId);
    if (!wrap) return;
    wrap.innerHTML = "";
    D.HEADWEAR.forEach((h) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "hat-btn" + (h.id === selectedId ? " is-active" : "");
      btn.innerHTML = `${F.getHeadwearIconSvg(h.id)}<span>${escHtml(h.name)}</span>`;
      btn.addEventListener("click", () => {
        A.playClick();
        onPick(h.id);
        renderHatSelector(containerId, h.id, onPick);
      });
      wrap.appendChild(btn);
    });
  }

  function renderNameChips(containerId, names, targetInputId) {
    const wrap = $(containerId);
    if (!wrap) return;
    wrap.innerHTML = "";
    names.slice(0, 6).forEach((name) => {
      const chip = document.createElement("button");
      chip.type = "button";
      chip.className = "name-chip";
      chip.textContent = name;
      chip.addEventListener("click", () => {
        A.playClick();
        const input = $(targetInputId);
        if (input) input.value = name;
      });
      wrap.appendChild(chip);
    });
  }

  function renderAiCards() {
    const wrap = $("ai-persona-grid");
    if (!wrap) return;
    wrap.innerHTML = D.AI_PERSONAS.map((p) => `
      <button type="button" class="ai-card${setupDraft.aiId === p.id ? " is-active" : ""}" data-ai-id="${escHtml(p.id)}">
        <div class="ai-card-head">
          <div class="ai-avatar-box">${F.getAiAvatarSvg(p.id)}</div>
          <div class="ai-card-meta">
            <span class="ai-card-name">${escHtml(p.name)}</span>
            <span class="ai-diff diff-${escHtml(p.id)}">${escHtml(p.badge)}</span>
          </div>
        </div>
        <div class="ai-desc">${escHtml(p.desc)}</div>
      </button>
    `).join("");
  }

  function openSetupModal(mode) {
    setupMode = mode;
    $("setup-title").textContent = mode === "ai" ? "挑戰 AI 設定" : "本地雙人設定";
    $("setup-ai-section").classList.toggle("hidden", mode !== "ai");
    $("setup-p2-box").classList.toggle("hidden", mode !== "pvp");
    $("setup-players-grid").classList.toggle("one-col", mode !== "pvp");
    $("row-toggle-f2f").classList.toggle("hidden", mode !== "pvp");
    $("setup-error").classList.add("hidden");

    const pastNames = getPastPlayerNames();
    const datalist = $("past-players-list");
    datalist.innerHTML = pastNames.map((n) => `<option value="${escHtml(n)}"></option>`).join("");

    $("input-p1-name").value = setupDraft.p1Name || pastNames[0] || "";
    $("input-p2-name").value = setupDraft.p2Name || pastNames[1] || "";
    $("toggle-timer").checked = Boolean(setupDraft.timerEnabled);
    $("toggle-f2f").checked = Boolean(setupDraft.faceToFace);

    renderNameChips("p1-name-chips", pastNames, "input-p1-name");
    renderNameChips("p2-name-chips", pastNames, "input-p2-name");
    renderHatSelector("p1-hat-grid", setupDraft.p1Hat, (id) => { setupDraft.p1Hat = id; });
    renderHatSelector("p2-hat-grid", setupDraft.p2Hat, (id) => { setupDraft.p2Hat = id; });
    renderAiCards();

    showOverlay("setup-modal");
  }

  function confirmStartFromSetup() {
    const p1Trim = $("input-p1-name").value.trim() || "Player 1";
    let p2Trim = "";
    const errEl = $("setup-error");

    if (setupMode === "pvp") {
      p2Trim = $("input-p2-name").value.trim() || "Player 2";
      if (p1Trim === p2Trim) {
        errEl.textContent = "本地雙人模式下，P1 同 P2 唔可以改完全一樣嘅名呀！";
        errEl.classList.remove("hidden");
        A.playError();
        return;
      }
    } else {
      const persona = D.AI_PERSONA_MAP[setupDraft.aiId] || D.AI_PERSONAS[0];
      p2Trim = persona.name;
    }

    errEl.classList.add("hidden");
    setupDraft.p1Name = p1Trim;
    if (setupMode === "pvp") setupDraft.p2Name = p2Trim;
    setupDraft.timerEnabled = $("toggle-timer").checked;
    setupDraft.faceToFace = setupMode === "pvp" ? $("toggle-f2f").checked : false;
    saveLastSetup(setupDraft);

    hideOverlay("setup-modal");
    startGame({
      mode: setupMode,
      p1Name: p1Trim,
      p2Name: p2Trim,
      p1Hat: setupDraft.p1Hat,
      p2Hat: setupMode === "ai"
        ? (D.AI_PERSONA_MAP[setupDraft.aiId]?.defaultHat || "none")
        : setupDraft.p2Hat,
      aiId: setupDraft.aiId,
      timerEnabled: setupDraft.timerEnabled,
      faceToFace: setupDraft.faceToFace
    });
  }

  // ---------- 遊戲主流程 ----------
  function startGame(cfg) {
    state.mode = cfg.mode;
    state.aiId = cfg.aiId || "uncle";
    state.timerEnabled = Boolean(cfg.timerEnabled);
    state.faceToFace = cfg.mode === "pvp" && Boolean(cfg.faceToFace);
    state.p1 = createFighterState(cfg.p1Name, cfg.p1Hat);
    state.p2 = createFighterState(cfg.p2Name, cfg.p2Hat);

    applyLayoutMode();
    switchScreen("game-screen");
    restartGame();
  }

  function updateMoveKeyLabels(isOnline) {
    const p2Grid = $("p2-move-grid");
    if (!p2Grid) return;
    const keys = isOnline ? D.P1_KEYS : D.P2_KEYS;
    p2Grid.querySelectorAll(".move-btn .key-cap").forEach((el, idx) => {
      if (keys[idx]) el.textContent = keys[idx];
    });
  }

  function applyLayoutMode() {
    const screen = $("game-screen");
    const panel = $("controls-panel");
    const p1Block = $("p1-control-block");
    const p2Block = $("p2-control-block");
    const f2fBtn = $("btn-toggle-f2f");
    const roomBadge = $("online-room-badge");

    const isLocalPvp = state.mode === "pvp";
    const isOnline = state.mode === "online";
    const showSingle = !isLocalPvp;
    const myOnlineSide = isOnline ? online.side : 1;

    panel.classList.toggle("single-player", showSingle);
    p1Block.classList.toggle("is-pvp", isLocalPvp || isOnline);
    p2Block.classList.toggle("is-pvp", isLocalPvp || isOnline);

    if (isOnline) {
      p1Block.classList.toggle("hidden", myOnlineSide !== 1);
      p2Block.classList.toggle("hidden", myOnlineSide !== 2);
      state.faceToFace = false;
    } else {
      p1Block.classList.remove("hidden");
      p2Block.classList.toggle("hidden", !isLocalPvp);
    }

    updateMoveKeyLabels(isOnline);

    if (f2fBtn) {
      f2fBtn.classList.toggle("hidden", !isLocalPvp);
      f2fBtn.classList.toggle("is-active", state.faceToFace);
    }
    if (roomBadge) {
      if (isOnline && online.roomId) {
        roomBadge.textContent = `房號 ${online.roomId}`;
        roomBadge.classList.remove("hidden");
      } else {
        roomBadge.classList.add("hidden");
      }
    }
    screen.classList.toggle("face-to-face", state.faceToFace && isLocalPvp);

    $("p1-name-display").textContent = state.p1.name;
    $("p2-name-display").textContent = state.p2.name;
    $("p1-control-title").textContent = isOnline && myOnlineSide === 1
      ? `${state.p1.name}（藍方 · 你）`
      : `${state.p1.name}（藍方）`;
    $("p2-control-title").textContent = isOnline && myOnlineSide === 2
      ? `${state.p2.name}（紅方 · 你）`
      : `${state.p2.name}（紅方）`;
  }

  function restartGame() {
    if (state.mode === "online") {
      handleOnlineRematchClick();
      return;
    }
    state.matchSessionId += 1;
    clearScheduledTimers();
    clearFx();
    resetFinisherOverlays();

    const crowd = $("stage-crowd");
    if (crowd) crowd.classList.remove("is-cheering");
    if (crowdCheerTimeout) {
      window.clearTimeout(crowdCheerTimeout);
      crowdCheerTimeout = null;
    }

    state.p1 = createFighterState(state.p1.name, state.p1.hatId);
    state.p2 = createFighterState(state.p2.name, state.p2.hatId);
    displayedHp = { p1: D.MAX_HP, p2: D.MAX_HP };
    state.round = 1;
    state.p1History = [];
    state.isPaused = false;
    state.isGameOver = false;
    state.isResolving = false;

    setReadyBadge(1, "", false);
    setReadyBadge(2, "", false);
    setPanelLocked(1, false);
    setPanelLocked(2, false);
    clearMoveButtonFocus();

    const rematchStatus = $("go-rematch-status");
    if (rematchStatus) rematchStatus.classList.add("hidden");
    const rematchBtn = $("btn-go-rematch");
    if (rematchBtn) {
      rematchBtn.disabled = false;
      rematchBtn.textContent = "再打一局";
    }

    hideOverlay("pause-menu");
    hideOverlay("game-over");
    hideOverlay("instructions");

    mountGameFighters();
    updateUI(true);
    logMsg(`<div class="action-reveal">回合 1 · 敲鐘開打</div><div class="commentary-line">${escHtml(D.say("roundStart", { p1: state.p1.name, p2: state.p2.name }))}</div>`);
    A.playBell(2);
    startTurnTimer();
  }

  function goHome() {
    if (online.active) {
      leaveOnlineSession(true);
    }
    state.matchSessionId += 1;
    clearScheduledTimers();
    stopTurnTimer(true);
    stopOnlineTimers();
    clearFx();
    resetFinisherOverlays();
    lockAdminMode();
    const dcBanner = $("online-disconnect-banner");
    if (dcBanner) dcBanner.classList.add("hidden");
    const roomBadge = $("online-room-badge");
    if (roomBadge) roomBadge.classList.add("hidden");
    const pauseNote = $("pause-online-note");
    if (pauseNote) pauseNote.classList.add("hidden");
    const pauseRestart = $("btn-pause-restart");
    if (pauseRestart) pauseRestart.classList.remove("hidden");
    const rematchStatus = $("go-rematch-status");
    if (rematchStatus) rematchStatus.classList.add("hidden");
    const rematchBtn = $("btn-go-rematch");
    if (rematchBtn) {
      rematchBtn.disabled = false;
      rematchBtn.textContent = "再打一局";
    }
    const crowd = $("stage-crowd");
    if (crowd) crowd.classList.remove("is-cheering");
    state.isPaused = false;
    setReadyBadge(1, "", false);
    setReadyBadge(2, "", false);
    setPanelLocked(1, false);
    setPanelLocked(2, false);
    updateMoveKeyLabels(false);
    clearMoveButtonFocus();
    hideOverlay("pause-menu");
    hideOverlay("game-over");
    hideOverlay("instructions");
    hideOverlay("setup-modal");
    hideOverlay("online-modal");
    switchScreen("menu-screen");
  }

  function pauseGame() {
    if (!$("game-screen").classList.contains("active")) return;
    const isOnline = state.mode === "online";
    state.isPaused = !isOnline;
    if (!isOnline) stopTurnTimer(state.isGameOver);
    const pauseNote = $("pause-online-note");
    if (pauseNote) pauseNote.classList.toggle("hidden", !isOnline);
    const pauseRestart = $("btn-pause-restart");
    if (pauseRestart) pauseRestart.classList.toggle("hidden", isOnline);
    const resumeBtn = $("btn-resume");
    if (resumeBtn) resumeBtn.textContent = state.isGameOver ? "返回結算卡" : "返回對戰";
    showOverlay("pause-menu");
  }

  function resumeGame() {
    state.isPaused = false;
    hideOverlay("pause-menu");
    if (state.isGameOver) {
      showOverlay("game-over");
      return;
    }
    if (state.mode !== "online" && !state.isResolving && (!state.p1.action || !state.p2.action)) {
      startTurnTimer();
    }
  }

  function toggleFaceToFace() {
    if (state.mode !== "pvp") return;
    state.faceToFace = !state.faceToFace;
    setupDraft.faceToFace = state.faceToFace;
    saveLastSetup(setupDraft);
    applyLayoutMode();
    A.playClick();
  }

  // ---------- 輸入處理與真人 PK 防穿橋遮罩 ----------
  function clearMoveButtonFocus() {
    const active = document.activeElement;
    if (!active || typeof active.blur !== "function") return;
    if (
      (active.classList && active.classList.contains("move-btn")) ||
      (active.closest && active.closest("#controls-panel"))
    ) {
      active.blur();
    }
  }

  function setPanelLocked(playerNum, locked, subtitleText) {
    const block = $(playerNum === 1 ? "p1-control-block" : "p2-control-block");
    const curtain = $(playerNum === 1 ? "p1-lock-curtain" : "p2-lock-curtain");
    const sub = $(playerNum === 1 ? "p1-lock-sub" : "p2-lock-sub");
    const grid = $(playerNum === 1 ? "p1-move-grid" : "p2-move-grid");
    const isLocked = Boolean(locked);

    if (block) block.classList.toggle("is-locked", isLocked);
    if (curtain) curtain.setAttribute("aria-hidden", isLocked ? "false" : "true");
    if (sub) sub.textContent = subtitleText || "等緊對手出招";
    if (grid) {
      grid.querySelectorAll(".move-btn").forEach((btn) => {
        btn.disabled = isLocked;
        if (isLocked) btn.classList.remove("is-selected");
      });
    }
  }

  function setReadyBadge(playerNum, text, visible) {
    const ids = playerNum === 1 ? ["p1-ready", "p1-dock-ready"] : ["p2-ready", "p2-dock-ready"];
    ids.forEach((id) => {
      const el = $(id);
      if (!el) return;
      el.textContent = text;
      el.classList.toggle("is-visible", Boolean(visible));
    });
  }

  function flashInsufficient(btn) {
    A.playError();
    if (!btn) return;
    btn.classList.remove("shake-denied");
    void btn.offsetWidth;
    btn.classList.add("shake-denied");
  }

  function handlePlayerInput(playerNum, action, sourceBtn) {
    if (state.isGameOver || state.isResolving) return;
    if (state.mode !== "online" && state.isPaused) return;
    if (state.mode === "ai" && playerNum === 2) return;
    if (state.mode === "online") {
      if (!online.active || !cloud) return;
      if (playerNum !== online.side) return;
      if (online.lastRoom && (online.lastRoom.status !== "playing" || online.lastRoom.pausedByDisconnect)) return;
      if (online.mySubmittedRound === state.round) return;
    }

    const actor = playerNum === 1 ? state.p1 : state.p2;
    if ((state.mode === "pvp" || state.mode === "online") && actor.action) return;

    if (action.cost > actor.energy) {
      const btn = sourceBtn || document.querySelector(`.move-btn[data-player="${playerNum}"][data-action-id="${action.id}"]`);
      flashInsufficient(btn);
      spawnFloatText(playerNum, "氣唔夠！", "info");
      return;
    }

    A.playLock();
    actor.action = action;

    if (state.mode === "online") {
      online.mySubmittedRound = state.round;
      if (sourceBtn && typeof sourceBtn.blur === "function") sourceBtn.blur();
      clearMoveButtonFocus();
      setPanelLocked(playerNum, true, "已送出，等緊對手出招");
      setReadyBadge(playerNum, "已鎖定", true);
      updateMoveButtonStates();
      const submitRound = state.round;
      cloud.submitMove(online.roomId, submitRound, online.side, action.id).then((res) => {
        if (!res || !res.ok) {
          if (online.active && online.mySubmittedRound === submitRound && state.round === submitRound && !state.isResolving) {
            online.mySubmittedRound = 0;
            actor.action = null;
            setPanelLocked(playerNum, false);
            setReadyBadge(playerNum, "", false);
            updateMoveButtonStates();
            spawnFloatText(playerNum, "網絡唔穩，再撳一次！", "info");
          }
        }
      });
      return;
    }

    if (state.mode === "pvp") {
      // 真正盲選防穿橋：即時 blur 按鈕、唔亮任何選取色、蓋上完全不透明「已鎖定」遮罩
      if (sourceBtn && typeof sourceBtn.blur === "function") sourceBtn.blur();
      clearMoveButtonFocus();
      setPanelLocked(playerNum, true, "等緊對手出招");
      setReadyBadge(playerNum, "已鎖定", true);
      updateMoveButtonStates();

      if (state.p1.action && state.p2.action) {
        setPanelLocked(1, true, "開牌結算中");
        setPanelLocked(2, true, "開牌結算中");
        stopTurnTimer(false);
        resolveTurn();
      }
      return;
    }

    // 單人挑戰 AI 模式保留正常按鈕點擊回饋
    setReadyBadge(playerNum, `已選 ${action.short}`, true);
    updateMoveButtonStates();

    if (playerNum === 1) {
      state.p2.action = decideAIAction();
      setReadyBadge(2, "已鎖定", true);
    }

    if (state.p1.action && state.p2.action) {
      stopTurnTimer(false);
      resolveTurn();
    }
  }

  // ---------- 舞台特效與震屏 ----------
  function triggerStageShake(level) {
    const stage = $("boxing-stage");
    if (!stage) return;
    stage.classList.remove("shake-micro", "shake-med", "shake-heavy", "shake-mega", "hit-flash");
    void stage.offsetWidth;
    if (level === "mega") {
      stage.classList.add("shake-mega", "hit-flash");
    } else if (level === "heavy") {
      stage.classList.add("shake-heavy", "hit-flash");
    } else if (level === "micro") {
      stage.classList.add("shake-micro");
    } else {
      stage.classList.add("shake-med");
    }
  }

  function showCutIn(text, durationMs) {
    const overlay = $("cutin-overlay");
    const banner = $("cutin-banner");
    banner.textContent = text;
    overlay.classList.add("is-active");
    schedule(state.matchSessionId, () => overlay.classList.remove("is-active"), durationMs);
  }

  function flashPillar(side) {
    const el = $(side === 1 ? "pillar-left" : "pillar-right");
    if (!el) return;
    el.classList.remove("bonk-flash");
    void el.offsetWidth;
    el.classList.add("bonk-flash");
  }

  function setFighterPose(side, animClass, expr) {
    const f = side === 1 ? state.p1 : state.p2;
    if (f && f.isDead) return;
    const el = $(side === 1 ? "char-p1" : "char-p2");
    if (!el) return;
    el.className = `fighter-actor ${side === 1 ? "p1" : "p2"}`;
    void el.offsetWidth;
    if (animClass) el.classList.add(animClass);
    F.setExpression(el, expr || "idle");
  }

  // ---------- 核心回合結算與動態節奏 ----------
  function cloneFighterSnap(f) {
    return {
      name: f.name,
      hatId: f.hatId || "none",
      hatIntact: f.hatIntact !== false,
      hp: f.hp,
      energy: f.energy,
      guardStreak: f.guardStreak || 0,
      isDead: Boolean(f.isDead),
      koStyle: f.koStyle || null,
      stats: { ...createEmptyStats(), ...(f.stats || {}) }
    };
  }

  function buildResolvedTurnPacket(p1Snap, p2Snap, a1Obj, a2Obj, roundNum, matchIdx) {
    const a1 = a1Obj || D.ACTIONS.IDLE;
    const a2 = a2Obj || D.ACTIONS.IDLE;
    const p1 = cloneFighterSnap(p1Snap);
    const p2 = cloneFighterSnap(p2Snap);

    const out = computeTurnOutcome({
      a1,
      a2,
      p1Energy: p1.energy,
      p2Energy: p2.energy,
      p1GuardStreak: p1.guardStreak,
      p2GuardStreak: p2.guardStreak
    });

    p1.energy = out.p1Energy;
    p2.energy = out.p2Energy;
    p1.guardStreak = out.p1GuardStreak;
    p2.guardStreak = out.p2GuardStreak;
    p1.hp = Math.max(0, p1.hp - out.p1DmgTaken);
    p2.hp = Math.max(0, p2.hp - out.p2DmgTaken);

    p1.stats.turns = roundNum;
    p2.stats.turns = roundNum;
    p1.stats.maxGuardStreak = Math.max(p1.stats.maxGuardStreak, out.p1GuardStreak);
    p2.stats.maxGuardStreak = Math.max(p2.stats.maxGuardStreak, out.p2GuardStreak);
    p1.stats.dmgDealt += out.p2DmgTaken;
    p2.stats.dmgDealt += out.p1DmgTaken;
    if (p1.hp > 0 && p1.hp <= D.LOW_HP_THRESHOLD) p1.stats.wasLowHp = true;
    if (p2.hp > 0 && p2.hp <= D.LOW_HP_THRESHOLD) p2.stats.wasLowHp = true;

    if (a1.id === D.ACTIONS.CHARGE.id) p1.stats.charges += 1;
    if (a2.id === D.ACTIONS.CHARGE.id) p2.stats.charges += 1;
    if (out.p1ChargeBroken) p1.stats.chargesBroken += 1;
    if (out.p2ChargeBroken) p2.stats.chargesBroken += 1;
    if (a1.id === D.ACTIONS.IDLE.id) p1.stats.idleTurns += 1;
    if (a2.id === D.ACTIONS.IDLE.id) p2.stats.idleTurns += 1;
    if (out.isClash) {
      p1.stats.clashes += 1;
      p2.stats.clashes += 1;
    }
    if (out.isMutualScissors) {
      p1.stats.mutualScissors += 1;
      p2.stats.mutualScissors += 1;
    }
    if (out.p2DmgTaken > 0 && a1.id === D.ACTIONS.UPPERCUT.id) p1.stats.uppercutsLanded += 1;
    if (out.p1DmgTaken > 0 && a2.id === D.ACTIONS.UPPERCUT.id) p2.stats.uppercutsLanded += 1;
    if (out.p2DmgTaken > 0 && a1.id === D.ACTIONS.SCISSORS.id) {
      p1.stats.scissorsLanded += 1;
      p2.stats.scissorsTaken += 1;
    }
    if (out.p1DmgTaken > 0 && a2.id === D.ACTIONS.SCISSORS.id) {
      p2.stats.scissorsLanded += 1;
      p1.stats.scissorsTaken += 1;
    }
    if (out.p1DodgedScissors) {
      p1.stats.scissorsDodged += 1;
      p2.stats.scissorsWhiffed += 1;
      p1.stats.mindReadHits += 1;
    }
    if (out.p2DodgedScissors) {
      p2.stats.scissorsDodged += 1;
      p1.stats.scissorsWhiffed += 1;
      p2.stats.mindReadHits += 1;
    }
    if (out.p1Defended && a2.type === "attack" && a2.cost >= 1) p1.stats.mindReadHits += 1;
    if (out.p2Defended && a1.type === "attack" && a1.cost >= 1) p2.stats.mindReadHits += 1;
    if (out.p2GuardBroken && out.p2DmgTaken > 0) {
      p2.stats.guardBreaksTaken += 1;
      p1.stats.guardBreakCaused += 1;
    }
    if (out.p1GuardBroken && out.p1DmgTaken > 0) {
      p1.stats.guardBreaksTaken += 1;
      p2.stats.guardBreakCaused += 1;
    }

    const willKo = p1.hp <= 0 || p2.hp <= 0;
    const winnerSide = !willKo ? null : (p1.hp <= 0 && p2.hp <= 0) ? 0 : p1.hp <= 0 ? 2 : 1;
    const hasHeavy = a1.id === D.ACTIONS.HEAVY.id || a2.id === D.ACTIONS.HEAVY.id;
    const hasUpper = a1.id === D.ACTIONS.UPPERCUT.id || a2.id === D.ACTIONS.UPPERCUT.id;
    const hasScissors = a1.id === D.ACTIONS.SCISSORS.id || a2.id === D.ACTIONS.SCISSORS.id;
    const isScissorsFinisher =
      !out.isMutualScissors &&
      ((out.p2DmgTaken > 0 && a1.id === D.ACTIONS.SCISSORS.id && p2.hp <= 0) ||
        (out.p1DmgTaken > 0 && a2.id === D.ACTIONS.SCISSORS.id && p1.hp <= 0));

    const isHeavyTurn =
      out.p1DmgTaken >= 25 ||
      out.p2DmgTaken >= 25 ||
      out.p1GuardBroken ||
      out.p2GuardBroken;

    let resolveMs = 780;
    if (willKo) resolveMs = hasHeavy ? 1420 : 1260;
    else if (hasScissors || out.isMutualScissors || out.p1DodgedScissors || out.p2DodgedScissors) resolveMs = 1480;
    else if (out.isClash || hasUpper) resolveMs = 1240;
    else if (hasHeavy || isHeavyTurn) resolveMs = 1120;

    // 決定性小道具旗標（確保線上 P1 / P2 畫面同步飛牙同飛頭飾）
    const p1HeavyOrBig = out.p1DmgTaken > 0 && (a2.id === D.ACTIONS.HEAVY.id || a2.id === D.ACTIONS.UPPERCUT.id || a2.id === D.ACTIONS.SCISSORS.id || p1.hp <= 0);
    const p2HeavyOrBig = out.p2DmgTaken > 0 && (a1.id === D.ACTIONS.HEAVY.id || a1.id === D.ACTIONS.UPPERCUT.id || a1.id === D.ACTIONS.SCISSORS.id || p2.hp <= 0);
    const p1HatKnocked = Boolean(p1HeavyOrBig && p1.hatIntact && p1.hatId !== "none");
    const p2HatKnocked = Boolean(p2HeavyOrBig && p2.hatIntact && p2.hatId !== "none");
    if (p1HatKnocked) p1.hatIntact = false;
    if (p2HatKnocked) p2.hatIntact = false;
    const p1ToothPop = Boolean(p1HeavyOrBig && (Math.random() < 0.65 || a2.id === D.ACTIONS.SCISSORS.id || p1.hp <= 0));
    const p2ToothPop = Boolean(p2HeavyOrBig && (Math.random() < 0.65 || a1.id === D.ACTIONS.SCISSORS.id || p2.hp <= 0));

    // 決定性港式旁白文案（零 Emoji）
    const lines = [];
    if (out.isMutualScissors) {
      lines.push(D.say("mutualScissorsPinwheel", { p1: p1.name, p2: p2.name }));
    } else if (out.isClash) {
      lines.push(D.say("sameAttackClash", { move: a1.name }));
    } else if (out.p1DodgedScissors) {
      lines.push(D.say("scissorsWhiffPillar", { atk: p2.name, def: p1.name }));
    } else if (out.p2DodgedScissors) {
      lines.push(D.say("scissorsWhiffPillar", { atk: p1.name, def: p2.name }));
    } else if (a1.id === D.ACTIONS.CHARGE.id && a2.id === D.ACTIONS.CHARGE.id) {
      lines.push(D.say("mutualCharge", { p1: p1.name, p2: p2.name }));
    } else if (a1.id === D.ACTIONS.GUARD.id && a2.id === D.ACTIONS.GUARD.id) {
      lines.push(D.say("mutualGuard"));
    } else if (a1.id === D.ACTIONS.DUCK.id && a2.id === D.ACTIONS.DUCK.id) {
      lines.push(D.say("mutualDuck"));
    } else if (a1.id === D.ACTIONS.IDLE.id && a2.id === D.ACTIONS.IDLE.id) {
      lines.push(D.say("mutualIdle"));
    } else {
      if (out.p2DmgTaken > 0) {
        if (out.p2GuardBroken) lines.push(D.say("guardBreak", { atk: p1.name, def: p2.name, dmg: out.p2DmgTaken }));
        else if (out.p2ChargeBroken) lines.push(D.say("chargeBroken", { atk: p1.name, def: p2.name }));
        else if (out.p2ChargeKeptOnJab) lines.push(D.say("chargeWithJab", { atk: p1.name, def: p2.name }));
        else if (a1.id === D.ACTIONS.SCISSORS.id) lines.push(D.say("scissorsHit", { atk: p1.name, def: p2.name }));
        else if (a1.id === D.ACTIONS.UPPERCUT.id) lines.push(D.say("uppercutHit", { atk: p1.name, def: p2.name, dmg: out.p2DmgTaken }));
        else if (a1.id === D.ACTIONS.HEAVY.id) lines.push(D.say("heavyHit", { atk: p1.name, def: p2.name, dmg: out.p2DmgTaken }));
        else lines.push(D.say("jabHit", { atk: p1.name, def: p2.name, dmg: out.p2DmgTaken }));
      }
      if (out.p1DmgTaken > 0) {
        if (out.p1GuardBroken) lines.push(D.say("guardBreak", { atk: p2.name, def: p1.name, dmg: out.p1DmgTaken }));
        else if (out.p1ChargeBroken) lines.push(D.say("chargeBroken", { atk: p2.name, def: p1.name }));
        else if (out.p1ChargeKeptOnJab) lines.push(D.say("chargeWithJab", { atk: p2.name, def: p1.name }));
        else if (a2.id === D.ACTIONS.SCISSORS.id) lines.push(D.say("scissorsHit", { atk: p2.name, def: p1.name }));
        else if (a2.id === D.ACTIONS.UPPERCUT.id) lines.push(D.say("uppercutHit", { atk: p2.name, def: p1.name, dmg: out.p1DmgTaken }));
        else if (a2.id === D.ACTIONS.HEAVY.id) lines.push(D.say("heavyHit", { atk: p2.name, def: p1.name, dmg: out.p1DmgTaken }));
        else lines.push(D.say("jabHit", { atk: p2.name, def: p1.name, dmg: out.p1DmgTaken }));
      }
      if (out.p1Defended && a2.id !== D.ACTIONS.IDLE.id && a2.type === "attack" && !out.p1DodgedScissors) {
        if (a1.id === D.ACTIONS.GUARD.id) lines.push(D.say("guardBlock", { atk: p2.name, def: p1.name }));
      }
      if (out.p2Defended && a1.id !== D.ACTIONS.IDLE.id && a1.type === "attack" && !out.p2DodgedScissors) {
        if (a2.id === D.ACTIONS.GUARD.id) lines.push(D.say("guardBlock", { atk: p1.name, def: p2.name }));
      }
      if (lines.length === 0) {
        if (a1.id === D.ACTIONS.CHARGE.id) lines.push(D.say("chargeNormal", { atk: p1.name }));
        if (a2.id === D.ACTIONS.CHARGE.id) lines.push(D.say("chargeNormal", { atk: p2.name }));
        if (a1.id === D.ACTIONS.IDLE.id) lines.push(D.say("idleSingle", { def: p1.name }));
        if (a2.id === D.ACTIONS.IDLE.id) lines.push(D.say("idleSingle", { def: p2.name }));
      }
    }

    if (out.p1GuardCrackWarn) lines.push(D.say("guardCrackWarn", { def: p1.name }));
    if (out.p2GuardCrackWarn) lines.push(D.say("guardCrackWarn", { def: p2.name }));
    if (out.p1GuardBroken && out.p1DmgTaken === 0) lines.push(`${p1.name} 連防 3 回合手軟破防，護盾爆碎！`);
    if (out.p2GuardBroken && out.p2DmgTaken === 0) lines.push(`${p2.name} 連防 3 回合手軟破防，護盾爆碎！`);
    if (p1HatKnocked) lines.push(D.say("hatKnockedOff", { def: p1.name, hat: D.HEADWEAR_MAP[p1.hatId]?.name || "頭飾" }));
    if (p2HatKnocked) lines.push(D.say("hatKnockedOff", { def: p2.name, hat: D.HEADWEAR_MAP[p2.hatId]?.name || "頭飾" }));

    if (willKo) {
      if (p1.hp <= 0) {
        p1.isDead = true;
        p1.koStyle = isScissorsFinisher && winnerSide === 2 ? "planted" : "fall";
      }
      if (p2.hp <= 0) {
        p2.isDead = true;
        p2.koStyle = isScissorsFinisher && winnerSide === 1 ? "planted" : "fall";
      }
    }

    const p1Outcome = !willKo ? null : winnerSide === 1 ? "win" : winnerSide === 2 ? "lose" : "draw";
    const p2Outcome = !willKo ? null : winnerSide === 2 ? "win" : winnerSide === 1 ? "lose" : "draw";
    const p1TitleObj = willKo ? D.evaluateMatchTitle(p1.stats, p1Outcome) : null;
    const p2TitleObj = willKo ? D.evaluateMatchTitle(p2.stats, p2Outcome) : null;

    return {
      matchIndex: matchIdx || 1,
      round: roundNum,
      a1Id: a1.id,
      a2Id: a2.id,
      out,
      lines,
      p1HatKnocked,
      p2HatKnocked,
      p1ToothPop,
      p2ToothPop,
      willKo,
      winnerSide,
      isScissorsFinisher,
      resolveMs,
      p1Title: p1TitleObj ? p1TitleObj.title : "",
      p1TitleSub: p1TitleObj ? p1TitleObj.subtitle : "",
      p2Title: p2TitleObj ? p2TitleObj.title : "",
      p2TitleSub: p2TitleObj ? p2TitleObj.subtitle : "",
      nextState: { p1, p2 }
    };
  }

  function resolveTurn() {
    const a1 = state.p1.action;
    const a2 = state.p2.action;
    // 記錄玩家最近出招習慣供「九龍城讀心王」追蹤
    state.p1History.push({
      actionId: a1.id,
      p1EnergyBefore: state.p1.energy,
      p1GuardStreakBefore: state.p1.guardStreak
    });
    if (state.p1History.length > 6) state.p1History.shift();

    const packet = buildResolvedTurnPacket(state.p1, state.p2, a1, a2, state.round, 1);
    playResolvedTurnPacket(packet);
  }

  function playResolvedTurnPacket(packet, onComplete) {
    state.isResolving = true;
    const token = state.matchSessionId;
    const a1 = D.ACTION_BY_ID[packet.a1Id] || D.ACTIONS.IDLE;
    const a2 = D.ACTION_BY_ID[packet.a2Id] || D.ACTIONS.IDLE;
    const out = packet.out;
    const lines = Array.isArray(packet.lines) ? packet.lines : [];
    const willKo = Boolean(packet.willKo);
    const hasScissors = a1.id === D.ACTIONS.SCISSORS.id || a2.id === D.ACTIONS.SCISSORS.id;
    const isScissorsFinisher = Boolean(packet.isScissorsFinisher);
    const resolveMs = Number(packet.resolveMs) || 780;

    // 喺鏡頭拉近或受擊位移前量好雙方中心，供鉸剪腳、裂紋同錯開飄字精準對位
    updateFighterTargetDistances();
    const preCenter1 = getFighterCenter(1);
    const preCenter2 = getFighterCenter(2);

    if (state.mode === "pvp" || state.mode === "online") {
      clearMoveButtonFocus();
      setPanelLocked(1, true, "開牌結算中");
      setPanelLocked(2, true, "開牌結算中");
    }

    // 套用房主／本地計算好嘅回合數值（絕無殘血加傷）
    state.p1.energy = packet.nextState.p1.energy;
    state.p2.energy = packet.nextState.p2.energy;
    state.p1.guardStreak = packet.nextState.p1.guardStreak;
    state.p2.guardStreak = packet.nextState.p2.guardStreak;
    state.p1.hp = packet.nextState.p1.hp;
    state.p2.hp = packet.nextState.p2.hp;
    state.p1.stats = { ...createEmptyStats(), ...(packet.nextState.p1.stats || {}) };
    state.p2.stats = { ...createEmptyStats(), ...(packet.nextState.p2.stats || {}) };

    if (willKo) {
      stopTurnTimer(true);
      stopOnlineTurnTimer();
    }

    const stageEl = $("boxing-stage");
    const floorY = stageEl ? stageEl.clientHeight - 24 : 300;
    const renderRevealHeader = (subLine) => {
      logMsg(
        `<div class="action-reveal">${escHtml(state.p1.name)}［${a1.name}］ 對決 ${escHtml(state.p2.name)}［${a2.name}］</div>` +
        `<div class="commentary-line">${escHtml(subLine || "出招！")}</div>`
      );
    };
    const renderTurnLog = () => {
      logMsg(
        `<div class="action-reveal">${escHtml(state.p1.name)}［${a1.name}］ 對決 ${escHtml(state.p2.name)}［${a2.name}］</div>` +
        `<div class="commentary-line">${escHtml(lines.join(" "))}</div>`
      );
    };
    const syncDisplayedHpAndUi = () => {
      displayedHp.p1 = state.p1.hp;
      displayedHp.p2 = state.p2.hp;
      updateUI();
    };

    const spawnChargeFx = (side) => {
      const c = side === 1 ? preCenter1 : preCenter2;
      for (let i = 0; i < 7; i++) {
        spawnProp("pebble", c.x + (Math.random() - 0.5) * 96, floorY - 4, {
          vx: (Math.random() - 0.5) * 28,
          vy: -70 - Math.random() * 75,
          gravity: -230,
          vr: (Math.random() - 0.5) * 240,
          scale: 0.72 + Math.random() * 0.55,
          bounce: false,
          life: 0.58
        });
      }
      for (let i = 0; i < 5; i++) {
        spawnProp("ki_orb", c.x + (Math.random() - 0.5) * 78, floorY - 14, {
          vx: (Math.random() - 0.5) * 38,
          vy: -125 - Math.random() * 80,
          gravity: -230,
          vr: 0,
          scale: 0.75 + Math.random() * 0.5,
          bounce: false,
          life: 0.54
        });
      }
      triggerStageShake("micro");
    };

    const spawnJabStreak = (side) => {
      const c = side === 1 ? preCenter1 : preCenter2;
      const dir = side === 1 ? 1 : -1;
      spawnProp("jab_streak", c.x + dir * 34, c.y - 6, {
        vx: dir * 560,
        vy: 0,
        gravity: 0,
        vr: 0,
        rot: side === 2 ? 180 : 0,
        scale: 1,
        bounce: false,
        life: 0.22
      });
    };

    const spawnHeavyArc = (side) => {
      const c = side === 1 ? preCenter1 : preCenter2;
      const dir = side === 1 ? 1 : -1;
      spawnProp("heavy_arc", c.x + dir * 64, c.y - 8, {
        vx: dir * 65,
        vy: 0,
        gravity: 0,
        vr: 0,
        rot: side === 2 ? 180 : 0,
        scale: 1.05,
        bounce: false,
        life: 0.28
      });
    };

    const spawnImpactProps = (side, atk, isLethalHit, centerOverride) => {
      const c = centerOverride || (side === 1 ? preCenter1 : preCenter2);
      const dir = side === 1 ? -1 : 1;
      const shouldTooth = side === 1 ? packet.p1ToothPop : packet.p2ToothPop;
      const shouldHat = side === 1 ? packet.p1HatKnocked : packet.p2HatKnocked;
      if (atk.id === D.ACTIONS.UPPERCUT.id || atk.id === D.ACTIONS.SCISSORS.id || isLethalHit) {
        spawnProp("mouthguard", c.x, c.y, { vx: dir * 180, vy: -240, life: 1.8 });
      }
      if (shouldTooth) {
        spawnProp("tooth", c.x, c.y, { vx: dir * 140, vy: -280, life: 1.6 });
      }
      if (shouldHat) {
        knockOffHeadwear(side);
      }
    };

    // ---------- 奪命鉸剪腳絕殺 KO 專屬特寫演出（約 2.7s） ----------
    if (isScissorsFinisher) {
      const winnerSide = out.p2DmgTaken > 0 && state.p2.hp <= 0 ? 1 : 2;
      const victimSide = winnerSide === 1 ? 2 : 1;
      const victimCenter = victimSide === 1 ? preCenter1 : preCenter2;
      const dmgVal = victimSide === 1 ? out.p1DmgTaken : out.p2DmgTaken;
      const speedEl = $("speedlines-overlay");
      const crackEl = $("floor-crack-overlay");
      const finisherBanner = $("finisher-banner");

      stopTurnTimer(true);
      setReadyBadge(1, "", false);
      setReadyBadge(2, "", false);
      F.setGuardVisual($("char-p1"), "none");
      F.setGuardVisual($("char-p2"), "none");

      if (stageEl) stageEl.classList.add("is-camera-zoom", victimSide === 1 ? "zoom-p1" : "zoom-p2");
      if (speedEl) speedEl.classList.add("is-active");
      showCutIn("絕殺！奪命鉸剪腳！", 900);
      A.playScissorsLaunch();
      renderRevealHeader("全場屏息，奪命鉸剪腳出手！");

      schedule(token, () => {
        setFighterPose(winnerSide, "anim-scissors-finisher", "attack");
        setFighterPose(victimSide, "anim-hurt", "hurt");
      }, 320);

      schedule(token, () => {
        spawnProp("clamp_ring", victimCenter.x, victimCenter.y - 18, {
          vx: 0, vy: 0, gravity: 0, vr: 240, scale: 1.25, bounce: false, life: 0.45
        });
        spawnComicSfx(victimSide, "夾！", "sfx-clash", { anchor: victimCenter, dy: -46 });
        spawnBurst(victimSide, 6, "spark", "#ffcc00");
        A.playScissorsClamp();
      }, 830);

      schedule(token, () => {
        enterDeadState(victimSide, "planted");
        if (crackEl) {
          crackEl.style.left = `${victimCenter.x}px`;
          crackEl.classList.add("is-active");
        }
        [-42, 0, 42].forEach((ox) => {
          spawnProp("smoke_puff", victimCenter.x + ox, floorY - 6, {
            vx: ox * 1.9, vy: -38 - Math.random() * 28, gravity: -40, vr: (Math.random() - 0.5) * 40,
            scale: ox === 0 ? 1.35 : 0.95, bounce: false, life: 0.85
          });
        });
        spawnBurst(victimSide, 12, "spark", "#ffcc00");
        spawnBurst(victimSide, 8, "star", "#ffcc00");
        spawnImpactProps(victimSide, D.ACTIONS.SCISSORS, true, victimCenter);
        const stageW = stageEl ? stageEl.clientWidth : 640;
        const slamDx = Math.round(Math.min(76, stageW * 0.08));
        const dmgDx = Math.round(Math.min(156, stageW * 0.22));
        spawnComicSfx(victimSide, "轟！", "sfx-slam", { anchor: victimCenter, dx: victimSide === 1 ? -slamDx : slamDx, dy: -32, withBurst: true, burstColor: "#ff6b00", burstScale: 1.25 });
        spawnFloatText(victimSide, `-${dmgVal} 絕殺！`, "crit", { anchor: victimCenter, dx: victimSide === 1 ? dmgDx : -dmgDx, dy: 44 });
        triggerStageShake("mega");
        triggerCrowdCheer(2200);
        A.playScissorsSlam();
        A.playBell(3);
        A.playCrowd("cheer", 1.4);
        renderTurnLog();
        syncDisplayedHpAndUi();
      }, 1340);

      schedule(token, () => {
        if (finisherBanner) finisherBanner.classList.add("is-active");
      }, 1600);

      schedule(token, () => {
        if (stageEl) stageEl.classList.remove("is-camera-zoom", "zoom-p1", "zoom-p2");
        if (speedEl) speedEl.classList.remove("is-active");
        setFighterPose(winnerSide, "anim-win", "win");
      }, 2050);

      schedule(token, () => {
        if (finisherBanner) finisherBanner.classList.remove("is-active");
        setReadyBadge(1, "", false);
        setReadyBadge(2, "", false);
        state.p1.action = null;
        state.p2.action = null;
        setPanelLocked(1, false);
        setPanelLocked(2, false);
        document.querySelectorAll(".move-btn").forEach((btn) => {
          btn.classList.remove("is-selected", "shake-denied");
        });
        clearMoveButtonFocus();
        state.isResolving = false;
        if (typeof onComplete === "function") {
          onComplete(packet);
        } else {
          finishMatch(winnerSide, { isScissorsFinisher: true });
        }
      }, 2760);
      return;
    }

    // ---------- 一般與非絕殺大招演出（先出招，命中幀先同步扣血＋表情＋旁白） ----------
    const playImpactFx = () => {
      setReadyBadge(1, "", false);
      setReadyBadge(2, "", false);
      renderRevealHeader("埋身過招！");

      if (out.isMutualScissors) {
        setFighterPose(1, "anim-pinwheel", "attack");
        setFighterPose(2, "anim-pinwheel", "attack");
        schedule(token, () => {
          spawnBurst(1, 10, "spark", "#ffcc00");
          spawnBurst(2, 10, "spark", "#ffcc00");
          spawnComicSfx(1, "噹！", "sfx-clash", { anchor: { x: (preCenter1.x + preCenter2.x) / 2, y: preCenter1.y - 24 }, withBurst: true });
          spawnFloatText(1, "0 傷害！", "info", { anchor: preCenter1 });
          spawnFloatText(2, "風火輪！", "crit", { anchor: preCenter2 });
          triggerStageShake("heavy");
          triggerCrowdCheer(1300);
          A.playPinwheel();
          renderTurnLog();
          syncDisplayedHpAndUi();
        }, 160);
        return;
      }

      if (out.isClash) {
        setFighterPose(1, animForAction(a1), "attack");
        setFighterPose(2, animForAction(a2), "attack");
        if (a1.id === D.ACTIONS.JAB.id) {
          spawnJabStreak(1);
          spawnJabStreak(2);
        }
        const clashDelay = a1.id === D.ACTIONS.HEAVY.id ? 390 : a1.id === D.ACTIONS.UPPERCUT.id ? 220 : 120;
        schedule(token, () => {
          if (a1.id === D.ACTIONS.HEAVY.id) {
            spawnHeavyArc(1);
            spawnHeavyArc(2);
          }
          spawnBurst(1, 7, "spark", "#ffcc00");
          spawnBurst(2, 7, "spark", "#ffcc00");
          spawnComicSfx(1, "噹！", "sfx-clash", { anchor: { x: (preCenter1.x + preCenter2.x) / 2, y: preCenter1.y - 18 }, withBurst: a1.id !== D.ACTIONS.JAB.id });
          spawnFloatText(1, "互撞！", "crit", { anchor: preCenter1 });
          spawnFloatText(2, "抵消！", "crit", { anchor: preCenter2 });
          triggerStageShake(a1.id === D.ACTIONS.HEAVY.id ? "heavy" : "med");
          if (a1.id !== D.ACTIONS.JAB.id) triggerCrowdCheer(800);
          A.playClash();
          renderTurnLog();
          syncDisplayedHpAndUi();
        }, clashDelay);
        return;
      }

      if (out.p1DodgedScissors || out.p2DodgedScissors) {
        const dodger = out.p1DodgedScissors ? 1 : 2;
        const whiffer = dodger === 1 ? 2 : 1;
        setFighterPose(dodger, "anim-duck", "win");
        setFighterPose(whiffer, "anim-whiff-pillar", "hurt");
        spawnFloatText(dodger, "閃開！", "heal", { anchor: dodger === 1 ? preCenter1 : preCenter2 });
        schedule(token, () => {
          flashPillar(dodger);
          spawnBurst(dodger, 6, "star", "#ffcc00");
          spawnComicSfx(whiffer, "哐！", "sfx-bonk", { anchor: dodger === 1 ? preCenter1 : preCenter2, dy: -26, withBurst: true, burstColor: "#7cc4ff" });
          spawnFloatText(whiffer, "撞柱！", "crit", { anchor: dodger === 1 ? preCenter1 : preCenter2, dy: 12 });
          triggerCrowdCheer(1000);
          A.playPillarBonk();
          renderTurnLog();
          syncDisplayedHpAndUi();
        }, 420);
        return;
      }

      // 標準／混合招式：先播放主動動作，再喺命中幀同步受擊／KO／扣血／旁白
      setFighterPose(1, animForAction(a1), exprForAction(a1));
      setFighterPose(2, animForAction(a2), exprForAction(a2));

      if (a1.id === D.ACTIONS.JAB.id) spawnJabStreak(1);
      if (a2.id === D.ACTIONS.JAB.id) spawnJabStreak(2);

      // 彩蛋向量氣泡
      if (a1.id === D.ACTIONS.CHARGE.id && a2.id === D.ACTIONS.CHARGE.id) {
        spawnBubbleCallout(1, "bubble_ki", "齊齊谷氣");
        spawnBubbleCallout(2, "bubble_ki", "齊齊谷氣");
      } else if (a1.id === D.ACTIONS.GUARD.id && a2.id === D.ACTIONS.GUARD.id) {
        spawnBubbleCallout(1, "bubble_turtle", "雙重龜縮");
        spawnBubbleCallout(2, "bubble_turtle", "雙重龜縮");
      } else if (a1.id === D.ACTIONS.DUCK.id && a2.id === D.ACTIONS.DUCK.id) {
        spawnBubbleCallout(1, "bubble_what", "一齊蹲低？");
        spawnBubbleCallout(2, "bubble_what", "一齊蹲低？");
      }

      // 護盾初步顯示（若即將破防，於命中幀爆碎）
      F.setGuardVisual($("char-p1"), a1.id === D.ACTIONS.GUARD.id ? (out.p1GuardCrackWarn ? "cracked" : "normal") : "none");
      F.setGuardVisual($("char-p2"), a2.id === D.ACTIONS.GUARD.id ? (out.p2GuardCrackWarn ? "cracked" : "normal") : "none");

      // 集氣動畫特效立即啟動
      if (a1.id === D.ACTIONS.CHARGE.id && !out.p1ChargeBroken) {
        A.playCharge(state.p1.energy);
        spawnChargeFx(1);
      }
      if (a2.id === D.ACTIONS.CHARGE.id && !out.p2ChargeBroken) {
        A.playCharge(state.p2.energy);
        spawnChargeFx(2);
      }

      const p1HitByHeavy = out.p1DmgTaken > 0 && a2.id === D.ACTIONS.HEAVY.id;
      const p2HitByHeavy = out.p2DmgTaken > 0 && a1.id === D.ACTIONS.HEAVY.id;
      const p1HitByUpper = out.p1DmgTaken > 0 && a2.id === D.ACTIONS.UPPERCUT.id;
      const p2HitByUpper = out.p2DmgTaken > 0 && a1.id === D.ACTIONS.UPPERCUT.id;
      const heavyBlock = (out.p1Defended && a2.id === D.ACTIONS.HEAVY.id) || (out.p2Defended && a1.id === D.ACTIONS.HEAVY.id);

      const impactDelay = (p1HitByHeavy || p2HitByHeavy || heavyBlock) ? 390 : (p1HitByUpper || p2HitByUpper) ? 240 : 120;

      schedule(token, () => {
        if (out.p1GuardBroken) F.setGuardVisual($("char-p1"), "broken");
        if (out.p2GuardBroken) F.setGuardVisual($("char-p2"), "broken");
        if (out.p1GuardBroken || out.p2GuardBroken) {
          A.playGuardBreak();
          triggerCrowdCheer(950);
        }

        // 套用受擊／擊倒／永久死亡表情與動作
        if (state.p1.hp <= 0) enterDeadState(1, "fall");
        else if (out.p1DmgTaken > 0) setFighterPose(1, a2.knockdown ? "anim-fall" : "anim-hurt", "hurt");

        if (state.p2.hp <= 0) enterDeadState(2, "fall");
        else if (out.p2DmgTaken > 0) setFighterPose(2, a1.knockdown ? "anim-fall" : "anim-hurt", "hurt");

        // 刺拳打中集氣對手時，確保「-15」同「+1 氣」兩個飄浮字同時並錯開顯示！
        if (a1.id === D.ACTIONS.CHARGE.id && !out.p1ChargeBroken) {
          spawnFloatText(
            1,
            "+1 氣",
            "heal",
            out.p1DmgTaken > 0 ? { dx: -44, dy: -26, delay: 180, anchor: preCenter1 } : { anchor: preCenter1 }
          );
        }
        if (a2.id === D.ACTIONS.CHARGE.id && !out.p2ChargeBroken) {
          spawnFloatText(
            2,
            "+1 氣",
            "heal",
            out.p2DmgTaken > 0 ? { dx: 44, dy: -26, delay: 180, anchor: preCenter2 } : { anchor: preCenter2 }
          );
        }

        [
          { side: 1, atkSide: 2, dmg: out.p1DmgTaken, atk: a2, myAct: a1, myG: out.p1GuardStreak, broke: out.p1GuardBroken, defended: out.p1Defended, chargeBroken: out.p1ChargeBroken, keptCharge: out.p1ChargeKeptOnJab, anchor: preCenter1 },
          { side: 2, atkSide: 1, dmg: out.p2DmgTaken, atk: a1, myAct: a2, myG: out.p2GuardStreak, broke: out.p2GuardBroken, defended: out.p2Defended, chargeBroken: out.p2ChargeBroken, keptCharge: out.p2ChargeKeptOnJab, anchor: preCenter2 }
        ].forEach((r) => {
          if (r.dmg > 0) {
            const isCrit = r.atk.id === D.ACTIONS.UPPERCUT.id || r.atk.id === D.ACTIONS.SCISSORS.id || r.broke;
            const dmgOpts = r.keptCharge
              ? { dx: r.side === 1 ? 42 : -42, dy: 10, anchor: r.anchor }
              : { anchor: r.anchor };
            const isLethal = (r.side === 1 ? state.p1.hp : state.p2.hp) <= 0;

            spawnFloatText(r.side, `-${r.dmg}${r.broke ? " 破防！" : ""}`, isCrit ? "crit" : "dmg", dmgOpts);
            if (r.chargeBroken) {
              spawnFloatText(r.side, "斷氣！", "info", { dx: r.side === 1 ? -40 : 40, dy: -28, delay: 180, anchor: r.anchor });
            }

            if (r.broke) {
              spawnComicSfx(r.side, "破！", "sfx-break", { anchor: r.anchor, dy: -36, withBurst: true, burstColor: "#ff4747" });
            }

            if (r.atk.id === D.ACTIONS.HEAVY.id) {
              spawnHeavyArc(r.atkSide);
              if (!r.broke) spawnComicSfx(r.side, "咚！", "sfx-heavy", { anchor: r.anchor, dy: -32, withBurst: true, burstColor: "#ff6b00" });
              spawnBurst(r.side, 6, "spark", "#ff6b00");
              spawnBurst(r.side, 5, "sweat", "#4fc3f7");
              A.playHeavy();
              triggerStageShake("heavy");
              triggerCrowdCheer(900);
              spawnImpactProps(r.side, r.atk, isLethal, r.anchor);
            } else if (r.atk.id === D.ACTIONS.UPPERCUT.id) {
              if (!r.broke) spawnComicSfx(r.side, "轟！", "sfx-upper", { anchor: r.anchor, dy: -38, withBurst: true, burstColor: "#ffcc00", burstScale: 1.15 });
              spawnBurst(r.side, 8, "star", "#ffcc00");
              A.playUppercut();
              triggerStageShake("heavy");
              triggerCrowdCheer(1100);
              A.playCrowd("cheer", 0.9);
              spawnImpactProps(r.side, r.atk, isLethal, r.anchor);
            } else if (r.atk.id === D.ACTIONS.SCISSORS.id) {
              spawnComicSfx(r.side, "轟！", "sfx-slam", { anchor: r.anchor, dy: -34, withBurst: true, burstColor: "#ff6b00" });
              spawnBurst(r.side, 8, "star", "#ffcc00");
              A.playScissorsSlam();
              triggerStageShake("heavy");
              triggerCrowdCheer(1200);
              spawnImpactProps(r.side, r.atk, isLethal, r.anchor);
            } else {
              if (!r.broke) spawnComicSfx(r.side, "啪！", "sfx-jab", { anchor: r.anchor, dy: -40 });
              spawnBurst(r.side, 4, "sweat", "#4fc3f7");
              A.playJab();
              if (isLethal) spawnImpactProps(r.side, r.atk, true, r.anchor);
            }
          } else if (r.defended && r.atk.type === "attack") {
            if (r.atk.id === D.ACTIONS.HEAVY.id) spawnHeavyArc(r.atkSide);
            const label = r.myAct.id === D.ACTIONS.GUARD.id ? "擋住！" : r.myAct.id === D.ACTIONS.DUCK.id ? "閃開！" : "壓制！";
            spawnFloatText(r.side, label, "info", { anchor: r.anchor });
            if (r.myAct.id === D.ACTIONS.GUARD.id) A.playGuard(r.myG);
            else A.playDodge();
          }
        });

        F.setLowHp($("char-p1"), state.p1.hp > 0 && state.p1.hp <= D.LOW_HP_THRESHOLD);
        F.setLowHp($("char-p2"), state.p2.hp > 0 && state.p2.hp <= D.LOW_HP_THRESHOLD);
        renderTurnLog();
        syncDisplayedHpAndUi();
      }, impactDelay);
    };

    if (hasScissors) {
      A.playScissorsLaunch();
      showCutIn(out.isMutualScissors ? "雙鉸剪腳・風火輪！" : "奪命鉸剪腳！", 540);
      schedule(token, playImpactFx, 170);
    } else {
      playImpactFx();
    }

    // 回合收尾
    schedule(token, () => {
      setReadyBadge(1, "", false);
      setReadyBadge(2, "", false);
      state.p1.action = null;
      state.p2.action = null;
      setPanelLocked(1, false);
      setPanelLocked(2, false);
      document.querySelectorAll(".move-btn").forEach((btn) => {
        btn.classList.remove("is-selected", "shake-denied");
      });
      clearMoveButtonFocus();

      if (typeof onComplete === "function") {
        state.isResolving = false;
        if (!willKo) resetFighterVisuals();
        onComplete(packet);
        return;
      }

      if (checkWin()) {
        state.isResolving = false;
        return;
      }

      resetFighterVisuals();
      state.round += 1;
      state.isResolving = false;
      updateUI();
      logMsg(`<div class="action-reveal">準備回合 ${state.round}</div><div class="commentary-line">揀招啦，睇邊個估中對方。</div>`);
      startTurnTimer();
    }, resolveMs);
  }

  function animForAction(act) {
    switch (act.id) {
      case D.ACTIONS.CHARGE.id: return "anim-charge";
      case D.ACTIONS.JAB.id: return "anim-jab";
      case D.ACTIONS.HEAVY.id: return "anim-heavy";
      case D.ACTIONS.UPPERCUT.id: return "anim-uppercut";
      case D.ACTIONS.SCISSORS.id: return "anim-scissors";
      case D.ACTIONS.GUARD.id: return "anim-guard";
      case D.ACTIONS.DUCK.id: return "anim-duck";
      default: return "anim-idle-stun";
    }
  }

  function exprForAction(act) {
    switch (act.id) {
      case D.ACTIONS.CHARGE.id: return "charge";
      case D.ACTIONS.JAB.id:
      case D.ACTIONS.HEAVY.id:
      case D.ACTIONS.UPPERCUT.id:
      case D.ACTIONS.SCISSORS.id: return "attack";
      case D.ACTIONS.GUARD.id:
      case D.ACTIONS.DUCK.id: return "guard";
      default: return "hurt";
    }
  }

  // ---------- 勝負與賽後戰績卡 ----------
  function checkWin() {
    if (state.p1.hp <= 0 && state.p2.hp <= 0) {
      finishMatch(0);
      return true;
    }
    if (state.p1.hp <= 0) {
      finishMatch(2);
      return true;
    }
    if (state.p2.hp <= 0) {
      finishMatch(1);
      return true;
    }
    return false;
  }

  function finishMatch(winnerSide, opts) {
    const options = opts || {};
    const isScissorsFinisher = Boolean(options.isScissorsFinisher);
    const isForfeit = options.reason === "forfeit";
    const isOnlineMode = state.mode === "online";
    state.isGameOver = true;
    stopTurnTimer(true);
    stopOnlineTurnTimer();
    displayedHp.p1 = state.p1.hp;
    displayedHp.p2 = state.p2.hp;
    updateUI();
    updateMoveButtonStates();
    if (!isScissorsFinisher) A.playKO();

    if (winnerSide === 1) {
      setFighterPose(1, "anim-win", "win");
      if (!isForfeit) enterDeadState(2, state.p2.koStyle || "fall");
      sessionLossStreak.p1 = 0;
      sessionLossStreak.p2 += 1;
    } else if (winnerSide === 2) {
      setFighterPose(2, "anim-win", "win");
      if (!isForfeit) enterDeadState(1, state.p1.koStyle || "fall");
      sessionLossStreak.p2 = 0;
      sessionLossStreak.p1 += 1;
    } else {
      enterDeadState(1, state.p1.koStyle || "fall");
      enterDeadState(2, state.p2.koStyle || "fall");
    }

    // 場邊飛白毛巾彩蛋：連續輸局 >= 2 或俾鉸剪腳秒殺 KO
    const loserSide = winnerSide === 1 ? 2 : winnerSide === 2 ? 1 : 0;
    const loserTakenScissors = loserSide === 1 ? state.p1.stats.scissorsTaken > 0 : loserSide === 2 ? state.p2.stats.scissorsTaken > 0 : false;
    const loserStreakHit = loserSide === 1 ? sessionLossStreak.p1 >= 2 : loserSide === 2 ? sessionLossStreak.p2 >= 2 : false;
    let towelMsg = "";
    if (!isForfeit && loserSide && (loserTakenScissors || loserStreakHit)) {
      schedule(state.matchSessionId, () => tossWhiteTowel(loserSide), 260);
      towelMsg = " " + D.say("whiteTowel");
    }

    const p1Outcome = winnerSide === 1 ? "win" : winnerSide === 2 ? "lose" : "draw";
    const p2Outcome = winnerSide === 2 ? "win" : winnerSide === 1 ? "lose" : "draw";
    const p1TitleObj = D.evaluateMatchTitle(state.p1.stats, p1Outcome);
    const p2TitleObj = D.evaluateMatchTitle(state.p2.stats, p2Outcome);

    let streaks = options.overrideStreaks || { p1Streak: 0, p2Streak: 0 };
    if (!options.skipRecord) {
      streaks = recordMatchResult({
        mode: state.mode,
        p1Name: state.p1.name,
        p2Name: state.p2.name,
        winnerSide,
        p1Title: p1TitleObj.title,
        p2Title: p2TitleObj.title
      });
    }

    const isDraw = winnerSide === 0;
    const winnerName = winnerSide === 1 ? state.p1.name : state.p2.name;
    const loserName = winnerSide === 1 ? state.p2.name : state.p1.name;

    // 單人與線上模式統一顯示「你」本人戰績與稱號
    const isAiMode = state.mode === "ai";
    const personalMode = isAiMode || isOnlineMode;
    const mySide = isOnlineMode ? online.side : 1;
    const playerLost = personalMode && winnerSide !== 0 && winnerSide !== mySide;
    const cardTitleObj = personalMode
      ? (mySide === 2 ? p2TitleObj : p1TitleObj)
      : (winnerSide === 2 ? p2TitleObj : p1TitleObj);
    const cardStats = personalMode
      ? (mySide === 2 ? state.p2.stats : state.p1.stats)
      : (winnerSide === 2 ? state.p2.stats : state.p1.stats);
    const cardStreak = personalMode
      ? (mySide === 2 ? streaks.p2Streak : streaks.p1Streak)
      : (winnerSide === 2 ? streaks.p2Streak : streaks.p1Streak);

    if (isForfeit) {
      logMsg(`<div class="action-reveal">對手斷線逾時・${escHtml(winnerName)} 勝出</div><div class="commentary-line">${escHtml(loserName)} 超過 60 秒未重連，系統判定棄權。</div>`);
    } else {
      logMsg(
        isDraw
          ? `<div class="action-reveal">不分勝負・和局</div><div class="commentary-line">${escHtml(D.say("drawKo", { p1: state.p1.name, p2: state.p2.name }))}</div>`
          : `<div class="action-reveal">${escHtml(winnerName)} 勝出</div><div class="commentary-line">${escHtml(D.say("winKo", { winner: winnerName, loser: loserName }) + towelMsg)}</div>`
      );
    }

    const goFinisherBadge = $("go-finisher-badge");
    if (goFinisherBadge) {
      goFinisherBadge.textContent = isForfeit ? "對手斷線棄權" : "鉸剪腳絕殺";
      goFinisherBadge.classList.toggle("hidden", !isScissorsFinisher && !isForfeit);
    }

    const goWinText = $("go-win-text");
    goWinText.classList.toggle("is-defeat", playerLost);
    if (isDraw) {
      goWinText.textContent = "雙雙瞓低・和局！";
    } else if (isForfeit && !playerLost) {
      goWinText.textContent = `對手棄權！${winnerName} 獲勝`;
    } else if (playerLost) {
      goWinText.textContent = `敗陣！${winnerName} 贏咗你`;
    } else {
      goWinText.textContent = `${winnerName} 勝利！`;
    }

    $("go-title-main").textContent = cardTitleObj.title;
    $("go-title-sub").textContent = personalMode
      ? `${mySide === 2 ? state.p2.name : state.p1.name} · ${cardTitleObj.subtitle}`
      : cardTitleObj.subtitle;

    const statsGrid = $("go-stats-grid");
    const statItems = personalMode
      ? [
          { l: "你的目前連勝", v: `${cardStreak} 連勝` },
          { l: "本局回合數", v: `${state.round} 回合` },
          { l: "你的讀心成功", v: `${cardStats.mindReadHits} 次` },
          { l: "你的閃避鉸剪腳", v: `${cardStats.scissorsDodged} 次` },
          { l: "你的總集氣", v: `${cardStats.charges} 次` },
          { l: "你的總傷害", v: `${cardStats.dmgDealt} HP` }
        ]
      : isDraw
        ? [
            { l: "本局結果", v: "和局" },
            { l: "本局回合數", v: `${state.round} 回合` },
            { l: "互撞次數", v: `${state.p1.stats.clashes} 次` },
            { l: `${state.p1.name} 傷害`, v: `${state.p1.stats.dmgDealt} HP` },
            { l: `${state.p2.name} 傷害`, v: `${state.p2.stats.dmgDealt} HP` },
            { l: "雙方總集氣", v: `${state.p1.stats.charges + state.p2.stats.charges} 次` }
          ]
        : [
            { l: `${winnerName} 連勝`, v: `${cardStreak} 連勝` },
            { l: "本局回合數", v: `${state.round} 回合` },
            { l: "勝方讀心成功", v: `${cardStats.mindReadHits} 次` },
            { l: "勝方閃避鉸剪腳", v: `${cardStats.scissorsDodged} 次` },
            { l: "勝方總集氣", v: `${cardStats.charges} 次` },
            { l: "勝方總傷害", v: `${cardStats.dmgDealt} HP` }
          ];
    statsGrid.innerHTML = statItems
      .map((s) => `<div class="go-stat-box"><span class="go-stat-label">${escHtml(s.l)}</span><span class="go-stat-val">${escHtml(s.v)}</span></div>`)
      .join("");

    lastShareText = D.buildShareText({
      mode: state.mode,
      aiName: isAiMode ? state.p2.name : "",
      playerLost,
      isDraw,
      p1Name: state.p1.name,
      p2Name: state.p2.name,
      winnerName,
      loserName,
      title: cardTitleObj.title,
      winnerStreak: cardStreak,
      turns: state.round,
      stats: cardStats,
      winnerStats: cardStats
    });

    const rematchBtn = $("btn-go-rematch");
    const rematchStatus = $("go-rematch-status");
    if (rematchBtn) {
      rematchBtn.disabled = isOnlineMode && isForfeit;
      rematchBtn.textContent = "再打一局";
    }
    if (rematchStatus) {
      if (isOnlineMode && isForfeit) {
        rematchStatus.textContent = "對手已棄權離場，返回主介面再開新房啦。";
        rematchStatus.classList.remove("hidden");
      } else if (isOnlineMode) {
        rematchStatus.textContent = "撳「再打一局」，兩邊確認後即刻原房開新局。";
        rematchStatus.classList.remove("hidden");
      } else {
        rematchStatus.classList.add("hidden");
      }
    }

    $("share-toast").textContent = "";
    schedule(state.matchSessionId, () => showOverlay("game-over"), isScissorsFinisher || isForfeit ? 260 : 820);
  }

  function copyShareText() {
    if (!lastShareText) return;
    const toast = $("share-toast");
    const onDone = () => {
      A.playLock();
      toast.textContent = "已複製戰績文字，快啲貼出去串朋友啦。";
    };
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(lastShareText).then(onDone).catch(() => fallbackCopy(lastShareText, onDone));
    } else {
      fallbackCopy(lastShareText, onDone);
    }
  }

  function fallbackCopy(text, cb) {
    const ta = document.createElement("textarea");
    ta.value = text;
    ta.style.position = "fixed";
    ta.style.opacity = "0";
    document.body.appendChild(ta);
    ta.select();
    try { document.execCommand("copy"); } catch (_) {}
    ta.remove();
    cb();
  }

  // ---------- UI 更新 ----------
  function logMsg(html) {
    $("combat-log").innerHTML = html;
  }

  function renderEnergyInto(containerId, currentEnergy) {
    const el = $(containerId);
    if (!el) return;
    el.innerHTML = "";
    for (let i = 0; i < D.MAX_ENERGY; i++) {
      const pip = document.createElement("div");
      pip.className = "energy-box" + (i < currentEnergy ? " filled" : "");
      el.appendChild(pip);
    }
  }

  function updateHpBar(barId, trailId, textId, hp, instant) {
    const clamped = Math.max(0, hp);
    const pct = (clamped / D.MAX_HP) * 100;
    const bar = $(barId);
    const trail = $(trailId);
    const txt = $(textId);
    const color = pct > 50 ? "#1db954" : pct > 30 ? "#ffcc00" : "#e12d2d";

    if (bar) {
      if (instant) bar.classList.add("no-transition");
      bar.style.width = `${pct}%`;
      bar.style.backgroundColor = color;
      if (instant) {
        void bar.offsetWidth;
        bar.classList.remove("no-transition");
      }
    }
    if (trail) {
      if (instant) trail.classList.add("no-transition");
      trail.style.width = `${pct}%`;
      if (instant) {
        void trail.offsetWidth;
        trail.classList.remove("no-transition");
      }
    }
    if (txt) {
      txt.textContent = `${clamped}/${D.MAX_HP}HP`;
    }
  }

  function updateMoveButtonStates() {
    const isKoLock = state.isGameOver || state.p1.hp <= 0 || state.p2.hp <= 0;
    if (isKoLock) clearMoveButtonFocus();
    document.querySelectorAll(".move-btn").forEach((btn) => {
      const pNum = Number(btn.getAttribute("data-player"));
      const aId = Number(btn.getAttribute("data-action-id"));
      const act = D.ACTION_BY_ID[aId];
      const actor = pNum === 1 ? state.p1 : state.p2;
      if (!act || !actor) return;
      if (isKoLock) {
        btn.disabled = true;
        btn.classList.add("is-insufficient");
        btn.classList.remove("is-ready-ult", "is-selected", "shake-denied");
        return;
      }
      const block = $(pNum === 1 ? "p1-control-block" : "p2-control-block");
      const panelLocked = Boolean(block && block.classList.contains("is-locked"));
      const enough = actor.energy >= act.cost;
      btn.disabled = panelLocked;
      btn.classList.toggle("is-insufficient", !enough);
      btn.classList.toggle("is-ready-ult", !panelLocked && act.id === D.ACTIONS.SCISSORS.id && enough);
      btn.classList.toggle("is-selected", state.mode === "ai" && Boolean(actor.action && actor.action.id === act.id));
    });
  }

  function updateUI(instant) {
    $("round-display").textContent = `R${state.round}`;
    if (state.isGameOver || state.p1.hp <= 0 || state.p2.hp <= 0) {
      stopTurnTimer(true);
    }

    updateHpBar("p1-hp-bar", "p1-hp-trail", "p1-hp-text", displayedHp.p1, instant);
    updateHpBar("p2-hp-bar", "p2-hp-trail", "p2-hp-text", displayedHp.p2, instant);
    updateHpBar("p1-dock-hp-bar", "p1-dock-hp-trail", "p1-dock-hp-text", displayedHp.p1, instant);
    updateHpBar("p2-dock-hp-bar", "p2-dock-hp-trail", "p2-dock-hp-text", displayedHp.p2, instant);

    renderEnergyInto("p1-energy", state.p1.energy);
    renderEnergyInto("p2-energy", state.p2.energy);
    renderEnergyInto("p1-dock-energy", state.p1.energy);
    renderEnergyInto("p2-dock-energy", state.p2.energy);

    $("p1-stats-card").classList.toggle("is-low-hp", displayedHp.p1 > 0 && displayedHp.p1 <= D.LOW_HP_THRESHOLD);
    $("p2-stats-card").classList.toggle("is-low-hp", displayedHp.p2 > 0 && displayedHp.p2 <= D.LOW_HP_THRESHOLD);

    $("p1-guard-warn").textContent = state.p1.guardStreak === 2 ? "護盾有裂紋" : state.p1.guardStreak >= 3 ? "已破防" : "";
    $("p2-guard-warn").textContent = state.p2.guardStreak === 2 ? "護盾有裂紋" : state.p2.guardStreak >= 3 ? "已破防" : "";

    updateMoveButtonStates();
  }

  // ---------- 雙分頁龍虎榜（稱號疊加累積＋隱藏管理員後門） ----------
  const ADMIN_HASH_SALT = "boxing-duel-admin-v1::";
  const ADMIN_PWD_HASH = "cf79cad53aa22b4acb1d3c14da7573ff593f621e73601286b81dca7facce2a1f";

  let isAdminUnlocked = false;
  let adminTapTimes = [];
  let pendingAdminAction = null;
  let expandedTitlesSet = new Set();

  // 標準純 JS SHA-256（確保離線 file:// 與 HTTP 皆可用，免明文密碼）
  function sha256Hex(ascii) {
    function rightRotate(val, amt) {
      return (val >>> amt) | (val << (32 - amt));
    }
    const utf8 = unescape(encodeURIComponent(String(ascii)));
    const maxWord = Math.pow(2, 32);
    const words = [];
    const lenBits = utf8.length * 8;
    const hash = [];
    const k = [];
    let primeCounter = 0;
    const isComposite = {};
    for (let candidate = 2; primeCounter < 64; candidate++) {
      if (!isComposite[candidate]) {
        for (let i = 0; i < 313; i += candidate) isComposite[i] = candidate;
        hash[primeCounter] = (Math.pow(candidate, 0.5) * maxWord) | 0;
        k[primeCounter++] = (Math.pow(candidate, 1 / 3) * maxWord) | 0;
      }
    }
    let str = utf8 + "\x80";
    while (str.length % 64 - 56) str += "\x00";
    for (let i = 0; i < str.length; i++) {
      const j = str.charCodeAt(i);
      words[i >> 2] |= j << (((3 - i) % 4) * 8);
    }
    words[words.length] = (lenBits / maxWord) | 0;
    words[words.length] = lenBits;
    for (let j = 0; j < words.length; ) {
      const w = words.slice(j, (j += 16));
      const oldHash = hash.slice(0);
      for (let i = 0; i < 64; i++) {
        const w15 = w[i - 15], w2 = w[i - 2];
        const a = hash[0], e = hash[4];
        const temp1 =
          hash[7] +
          (rightRotate(e, 6) ^ rightRotate(e, 11) ^ rightRotate(e, 25)) +
          ((e & hash[5]) ^ (~e & hash[6])) +
          k[i] +
          (w[i] =
            i < 16
              ? w[i]
              : (w[i - 16] +
                  (rightRotate(w15, 7) ^ rightRotate(w15, 18) ^ (w15 >>> 3)) +
                  w[i - 7] +
                  (rightRotate(w2, 17) ^ rightRotate(w2, 19) ^ (w2 >>> 10))) |
                0);
        const temp2 =
          (rightRotate(a, 2) ^ rightRotate(a, 13) ^ rightRotate(a, 22)) +
          ((a & hash[1]) ^ (a & hash[2]) ^ (hash[1] & hash[2]));
        hash.unshift((temp1 + temp2) | 0);
        hash[4] = (hash[4] + temp1) | 0;
        hash.pop();
      }
      for (let i = 0; i < 8; i++) hash[i] = (hash[i] + oldHash[i]) | 0;
    }
    let out = "";
    for (let i = 0; i < 8; i++) {
      for (let j = 3; j >= 0; j--) {
        const b = (hash[i] >> (j * 8)) & 255;
        out += (b < 16 ? "0" : "") + b.toString(16);
      }
    }
    return out;
  }

  function verifyAdminPassword(rawInput) {
    const digest = sha256Hex(ADMIN_HASH_SALT + String(rawInput || ""));
    return digest === ADMIN_PWD_HASH;
  }

  function clearAdminConfirm() {
    pendingAdminAction = null;
    const bar = $("lb-confirm-bar");
    if (bar) bar.classList.add("hidden");
  }

  function requestAdminConfirm(message, onConfirm) {
    pendingAdminAction = onConfirm;
    const textEl = $("lb-confirm-text");
    const bar = $("lb-confirm-bar");
    if (textEl) textEl.textContent = message;
    if (bar) bar.classList.remove("hidden");
  }

  function lockAdminMode() {
    isAdminUnlocked = false;
    adminTapTimes = [];
    clearAdminConfirm();
    const adminBar = $("lb-admin-bar");
    if (adminBar) {
      adminBar.classList.add("hidden");
      adminBar.setAttribute("aria-hidden", "true");
    }
    const pwdInput = $("input-admin-pwd");
    if (pwdInput) pwdInput.value = "";
    const pwdErr = $("admin-auth-error");
    if (pwdErr) pwdErr.classList.add("hidden");
    hideOverlay("admin-auth-modal");
  }

  function openAdminAuthModal() {
    const pwdInput = $("input-admin-pwd");
    const pwdErr = $("admin-auth-error");
    if (pwdInput) pwdInput.value = "";
    if (pwdErr) pwdErr.classList.add("hidden");
    showOverlay("admin-auth-modal");
    window.setTimeout(() => {
      if (pwdInput) pwdInput.focus();
    }, 40);
  }

  function submitAdminAuth() {
    const pwdInput = $("input-admin-pwd");
    const pwdErr = $("admin-auth-error");
    const val = pwdInput ? pwdInput.value : "";
    if (verifyAdminPassword(val)) {
      isAdminUnlocked = true;
      hideOverlay("admin-auth-modal");
      if (pwdInput) pwdInput.value = "";
      A.playLock();
      renderLeaderboard();
    } else {
      if (pwdErr) {
        pwdErr.textContent = "密碼錯誤！";
        pwdErr.classList.remove("hidden");
      }
      if (pwdInput) pwdInput.select();
      A.playError();
    }
  }

  function setFormulaPopoverOpen(open) {
    const pop = $("lb-formula-popover");
    const btn = $("btn-lb-formula");
    if (pop) pop.classList.toggle("hidden", !open);
    if (btn) {
      btn.setAttribute("aria-expanded", open ? "true" : "false");
      if (!open && document.activeElement === btn) btn.blur();
    }
  }

  function stopLeaderboardSubscription() {
    if (typeof unsubLb === "function") {
      try { unsubLb(); } catch (_) {}
      unsubLb = null;
    }
  }

  function openLeaderboard(mode) {
    currentLbTab = mode === "ai" ? "ai" : "pvp";
    expandedFoeRow = null;
    expandedTitlesSet = new Set();
    setFormulaPopoverOpen(false);
    lockAdminMode();
    stopLeaderboardSubscription();

    if (cloud) {
      cloudSyncState = cloudLbCache ? "online" : "connecting";
      updateLbSyncStatusUI();
      unsubLb = cloud.subscribeLeaderboard(
        (data) => {
          cloudLbCache = data;
          cloudSyncState = "online";
          lastCloudLbError = null;
          updateLbSyncStatusUI();
          if ($("leaderboard-modal") && $("leaderboard-modal").classList.contains("active")) {
            renderLeaderboard();
          }
        },
        (err) => {
          lastCloudLbError = err;
          cloudSyncState = "offline";
          updateLbSyncStatusUI();
          if ($("leaderboard-modal") && $("leaderboard-modal").classList.contains("active")) {
            renderLeaderboard();
          }
        }
      );
    } else {
      cloudSyncState = "offline";
      updateLbSyncStatusUI();
    }

    renderLeaderboard();
    showOverlay("leaderboard-modal");
  }

  function closeLeaderboard() {
    stopLeaderboardSubscription();
    setFormulaPopoverOpen(false);
    lockAdminMode();
    hideOverlay("leaderboard-modal");
  }

  function renderLeaderboard() {
    $("lb-tab-pvp").classList.toggle("is-active", currentLbTab === "pvp");
    $("lb-tab-ai").classList.toggle("is-active", currentLbTab === "ai");
    $("lb-tab-pvp").setAttribute("aria-selected", currentLbTab === "pvp" ? "true" : "false");
    $("lb-tab-ai").setAttribute("aria-selected", currentLbTab === "ai" ? "true" : "false");

    const adminBar = $("lb-admin-bar");
    if (adminBar) {
      adminBar.classList.toggle("hidden", !isAdminUnlocked);
      adminBar.setAttribute("aria-hidden", isAdminUnlocked ? "false" : "true");
    }

    const isAiTab = currentLbTab === "ai";
    const foeColLabel = isAiTab ? "擊敗 AI" : "擊敗對手";
    const foeDetailLabel = isAiTab ? "曾擊敗 AI：" : "曾擊敗對手：";

    const rows = getRankedLeaderboard(currentLbTab);
    const wrap = $("lb-content");
    const colCount = isAdminUnlocked ? 8 : 7;

    if (rows.length === 0) {
      wrap.innerHTML = `<div class="lb-empty">${isAiTab ? "暫時未有挑戰 AI 紀錄，去搵屋邨阿伯試吓身手。" : "暫時未有真人 PK 紀錄，叫朋友一齊開打。"}</div>`;
      return;
    }

    const bodyRows = rows.map((r, i) => {
      // 0 勝絕不派發金／銀／銅牌
      let rankHtml;
      if (r.wins > 0 && i < 3) {
        rankHtml = `<span class="lb-rank-inner">${F.getUiIconSvg(`medal-${i + 1}`)}<span>#${i + 1}</span></span>`;
      } else {
        rankHtml = `<span class="lb-rank-num${r.wins === 0 ? " is-muted" : ""}">#${i + 1}</span>`;
      }

      const foeCount = r.defeatedOpponents.length;
      const foeList = foeCount > 0 ? r.defeatedOpponents.join("、") : (isAiTab ? "暫未擊敗任何 AI" : "暫未擊敗任何對手");
      const isExpanded = expandedFoeRow === r.name;

      const allTitles = Array.isArray(r.titles) && r.titles.length > 0 ? r.titles : [r.latestTitle || "新紮拳手"];
      const titlesExpanded = expandedTitlesSet.has(r.name);
      const visibleTitles = titlesExpanded ? allTitles : allTitles.slice(0, 3);
      const hiddenCount = Math.max(0, allTitles.length - 3);
      const titleBadgesHtml = visibleTitles
        .map((t) => `<span class="lb-title-pill">${escHtml(t)}</span>`)
        .join("");
      const moreBtnHtml =
        allTitles.length > 3
          ? `<button type="button" class="lb-title-more" data-toggle-titles="${escHtml(r.name)}">${titlesExpanded ? "收起" : `+${hiddenCount}`}</button>`
          : "";

      const adminCellHtml = isAdminUnlocked
        ? `<td><button type="button" class="lb-del-btn" data-del-player="${escHtml(r.name)}">刪除</button></td>`
        : "";

      return `
        <tr>
          <td class="lb-rank">${rankHtml}</td>
          <td class="lb-name">${escHtml(r.name)}</td>
          <td>${r.wins}勝 / ${r.losses}負${r.draws > 0 ? ` / ${r.draws}和` : ""}</td>
          <td>${r.winRatePct}%</td>
          <td>
            <button type="button" class="lb-foe-btn" data-toggle-foe="${escHtml(r.name)}" title="${escHtml(foeList)}">
              擊敗 ${foeCount} 位 ${isExpanded ? "▴" : "▾"}
            </button>
          </td>
          <td>${r.bestStreak} 連勝</td>
          <td><div class="lb-titles-wrap">${titleBadgesHtml}${moreBtnHtml}</div></td>
          ${adminCellHtml}
        </tr>
        ${isExpanded ? `<tr class="lb-foe-detail"><td colspan="${colCount}"><b>${foeDetailLabel}</b>${escHtml(foeList)}</td></tr>` : ""}
      `;
    }).join("");

    wrap.innerHTML = `
      <table class="lb-table">
        <thead>
          <tr>
            <th>排名</th>
            <th>玩家</th>
            <th>戰績</th>
            <th>勝率</th>
            <th>${foeColLabel}</th>
            <th>最高連勝</th>
            <th>獲得稱號</th>
            ${isAdminUnlocked ? "<th>管理</th>" : ""}
          </tr>
        </thead>
        <tbody>${bodyRows}</tbody>
      </table>
    `;

    wrap.querySelectorAll("[data-toggle-foe]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const name = btn.getAttribute("data-toggle-foe");
        expandedFoeRow = expandedFoeRow === name ? null : name;
        renderLeaderboard();
      });
    });

    wrap.querySelectorAll("[data-toggle-titles]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const name = btn.getAttribute("data-toggle-titles");
        if (expandedTitlesSet.has(name)) expandedTitlesSet.delete(name);
        else expandedTitlesSet.add(name);
        renderLeaderboard();
      });
    });

    wrap.querySelectorAll("[data-del-player]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const name = btn.getAttribute("data-del-player");
        const modeLabel = currentLbTab === "pvp" ? "真人 PK 榜" : "挑戰 AI 榜";
        requestAdminConfirm(`確定只刪除「${name}」喺【${modeLabel}】嘅紀錄？（無法復原）`, () => {
          deletePlayerFromTab(name, currentLbTab);
          expandedFoeRow = null;
          expandedTitlesSet.delete(name);
          clearAdminConfirm();
          renderLeaderboard();
          A.playClick();
        });
      });
    });
  }

  // ---------- 線上雙機對戰（開房 PK、10 秒倒數、60 秒斷線重連、房主單一結算、同房再戰） ----------
  const ONLINE_DC_GRACE_MS = 60000;

  function getOrCreateClientId() {
    if (online.clientId) return online.clientId;
    try {
      let id = sessionStorage.getItem(SS_CLIENT_ID);
      if (!id) {
        id = `c_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 9)}`;
        sessionStorage.setItem(SS_CLIENT_ID, id);
      }
      online.clientId = id;
      return id;
    } catch (_) {
      online.clientId = `c_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 9)}`;
      return online.clientId;
    }
  }

  function saveOnlineSession() {
    try {
      sessionStorage.setItem(
        SS_ONLINE_SESSION,
        JSON.stringify({
          roomId: online.roomId,
          side: online.side,
          name: online.side === 2 ? state.p2.name : state.p1.name,
          clientId: getOrCreateClientId(),
          ts: Date.now()
        })
      );
    } catch (_) {}
  }

  function loadOnlineSession() {
    try {
      const raw = sessionStorage.getItem(SS_ONLINE_SESSION);
      if (!raw) return null;
      const parsed = JSON.parse(raw);
      if (!parsed || !/^\d{4}$/.test(String(parsed.roomId || ""))) return null;
      return parsed;
    } catch (_) {
      return null;
    }
  }

  function clearOnlineSession() {
    try {
      sessionStorage.removeItem(SS_ONLINE_SESSION);
    } catch (_) {}
  }

  function setRoomQueryParam(roomId) {
    try {
      const url = new URL(window.location.href);
      if (roomId && /^\d{4}$/.test(String(roomId))) url.searchParams.set("room", String(roomId));
      else url.searchParams.delete("room");
      window.history.replaceState({}, "", url.toString());
    } catch (_) {}
  }

  function getRoomQueryParam() {
    try {
      const raw = new URL(window.location.href).searchParams.get("room") || "";
      const clean = raw.replace(/\D/g, "").slice(0, 4);
      return /^\d{4}$/.test(clean) ? clean : "";
    } catch (_) {
      return "";
    }
  }

  function serializeFighter(f) {
    return {
      name: f.name,
      hatId: f.hatId || "none",
      hatIntact: f.hatIntact !== false,
      hp: f.hp,
      energy: f.energy,
      guardStreak: f.guardStreak || 0,
      isDead: Boolean(f.isDead),
      koStyle: f.koStyle || null,
      stats: { ...createEmptyStats(), ...(f.stats || {}) }
    };
  }

  function applySerializedFighter(target, src) {
    if (!src) return;
    target.name = src.name || target.name;
    target.hatId = src.hatId || "none";
    target.hatIntact = src.hatIntact !== false;
    target.hp = typeof src.hp === "number" ? src.hp : D.MAX_HP;
    target.energy = typeof src.energy === "number" ? src.energy : 0;
    target.guardStreak = Number(src.guardStreak) || 0;
    target.isDead = Boolean(src.isDead);
    target.koStyle = src.koStyle || null;
    target.stats = { ...createEmptyStats(), ...(src.stats || {}) };
  }

  function createInitialOnlineMatchState(p1Name, p1Hat, p2Name, p2Hat) {
    return {
      p1: serializeFighter(createFighterState(p1Name || "Player 1", p1Hat || "sunglasses")),
      p2: serializeFighter(createFighterState(p2Name || "Player 2", p2Hat || "towel"))
    };
  }

  function stopOnlineTurnTimer() {
    if (online.turnInterval) {
      window.clearInterval(online.turnInterval);
      online.turnInterval = null;
    }
  }

  function stopDisconnectGraceTimer() {
    if (online.dcInterval) {
      window.clearInterval(online.dcInterval);
      online.dcInterval = null;
    }
  }

  function stopOnlineTimers() {
    stopOnlineTurnTimer();
    stopDisconnectGraceTimer();
  }

  function formatCloudError(err) {
    if (!err) return "";
    const code = err.code ? String(err.code).trim() : "";
    const msg = err.message ? String(err.message).trim() : (typeof err === "string" ? err.trim() : String(err));
    if (code && msg && !msg.includes(code)) return `${code}: ${msg}`;
    return code || msg;
  }

  function setOnlineError(msg) {
    const el = $("online-error");
    if (!el) return;
    if (!msg) {
      el.textContent = "";
      el.classList.add("hidden");
    } else {
      el.textContent = msg;
      el.classList.remove("hidden");
    }
  }

  function setOnlineModalView(view) {
    const isWaiting = view === "waiting";
    const tabs = $("online-tabs");
    const profile = $("online-profile-box");
    const pCreate = $("online-panel-create");
    const pJoin = $("online-panel-join");
    const pWait = $("online-panel-waiting");
    const tabCreate = $("online-tab-create");
    const tabJoin = $("online-tab-join");

    if (tabs) tabs.classList.toggle("hidden", isWaiting);
    if (profile) profile.classList.toggle("hidden", isWaiting);
    if (pWait) pWait.classList.toggle("hidden", !isWaiting);
    if (pCreate) pCreate.classList.toggle("hidden", view !== "create");
    if (pJoin) pJoin.classList.toggle("hidden", view !== "join");

    if (tabCreate) {
      tabCreate.classList.toggle("is-active", view === "create");
      tabCreate.setAttribute("aria-selected", view === "create" ? "true" : "false");
    }
    if (tabJoin) {
      tabJoin.classList.toggle("is-active", view === "join");
      tabJoin.setAttribute("aria-selected", view === "join" ? "true" : "false");
    }
    if (view === "create" || view === "join") onlineTab = view;
  }

  function openOnlineModal(initialTab, prefillRoom) {
    setOnlineError("");
    const toast = $("online-copy-toast");
    if (toast) toast.textContent = "";

    const pastNames = getPastPlayerNames();
    const datalist = $("past-players-list");
    if (datalist) {
      datalist.innerHTML = pastNames.map((n) => `<option value="${escHtml(n)}"></option>`).join("");
    }
    const nameInput = $("input-online-name");
    if (nameInput) {
      nameInput.value = setupDraft.onlineName || setupDraft.p1Name || pastNames[0] || "";
    }
    renderNameChips("online-name-chips", pastNames, "input-online-name");
    renderHatSelector("online-hat-grid", setupDraft.onlineHat || setupDraft.p1Hat || "sunglasses", (id) => {
      setupDraft.onlineHat = id;
    });

    const timerCheck = $("toggle-online-timer");
    if (timerCheck) timerCheck.checked = setupDraft.onlineTimerEnabled !== false;

    const roomInput = $("input-online-room-id");
    if (roomInput && prefillRoom) {
      roomInput.value = String(prefillRoom).replace(/\D/g, "").slice(0, 4);
    }

    const tab = prefillRoom ? "join" : initialTab === "join" ? "join" : "create";
    setOnlineModalView(tab);
    showOverlay("online-modal");
  }

  function closeOnlineModal() {
    if (online.active && online.wasWaiting && !online.hasEnteredGame) {
      leaveOnlineSession(true);
    }
    hideOverlay("online-modal");
    setOnlineError("");
  }

  function leaveOnlineSession(clearUrl) {
    const roomId = online.roomId;
    const side = online.side;
    const wasWaiting = online.wasWaiting;
    const unsub = online.unsubRoom;

    online.active = false;
    online.roomId = "";
    online.unsubRoom = null;
    online.lastRoom = null;
    online.lastAnimatedKey = "";
    online.resolvingRoundKey = "";
    online.forfeitClaimedKey = "";
    online.lbRecordedKey = "";
    online.mySubmittedRound = 0;
    online.hasEnteredGame = false;
    online.wasWaiting = false;

    stopOnlineTimers();
    if (typeof unsub === "function") {
      try { unsub(); } catch (_) {}
    }
    clearOnlineSession();
    if (clearUrl) setRoomQueryParam("");
    if (cloud && roomId) {
      cloud.leaveRoom(roomId, side, wasWaiting).catch(() => {});
    }
  }

  async function handleCreateOnlineRoom() {
    setOnlineError("");
    if (!cloud) {
      setOnlineError("雲端模組載入失敗，請重新整理網頁再試。");
      return;
    }
    const nameInput = $("input-online-name");
    const name = (nameInput ? nameInput.value : "").trim() || "Player 1";
    const hatId = setupDraft.onlineHat || "sunglasses";
    const timerEnabled = $("toggle-online-timer") ? $("toggle-online-timer").checked : true;

    setupDraft.onlineName = name;
    setupDraft.onlineHat = hatId;
    setupDraft.onlineTimerEnabled = timerEnabled;
    saveLastSetup(setupDraft);

    const btn = $("btn-online-create");
    if (btn) btn.disabled = true;
    const res = await cloud.createRoom({
      clientId: getOrCreateClientId(),
      name,
      hatId,
      timerEnabled,
      turnDurationSec: D.ONLINE_TURN_SECONDS || 10,
      initialState: createInitialOnlineMatchState(name, hatId, "等待對手", "towel")
    });
    if (btn) btn.disabled = false;

    if (!res || !res.ok) {
      const code = res && res.code;
      const detail = formatCloudError(res && res.error);
      if (code === "OFFLINE") {
        setOnlineError(`未能連接 Firebase 雲端伺服器${detail ? `（${detail}）` : "，請檢查網絡後再試。"}`);
      } else if (code === "NO_FREE_ROOM") {
        setOnlineError("暫時搵唔到空房號，請再試一次。");
      } else {
        setOnlineError(`建立房間失敗${detail ? `：${detail}` : "，請稍後再試。"}`);
      }
      A.playError();
      return;
    }

    cloudSyncState = "online";
    online.active = true;
    online.roomId = res.roomId;
    online.side = 1;
    online.matchIndex = 1;
    online.timerEnabled = timerEnabled;
    online.turnDurationSec = D.ONLINE_TURN_SECONDS || 10;
    online.wasWaiting = true;
    online.hasEnteredGame = false;
    online.lastAnimatedKey = "";
    online.resolvingRoundKey = "";
    online.forfeitClaimedKey = "";
    online.lbRecordedKey = "";
    online.mySubmittedRound = 0;
    state.p1 = createFighterState(name, hatId);
    saveOnlineSession();
    setRoomQueryParam(res.roomId);

    const codeEl = $("online-wait-code");
    if (codeEl) codeEl.textContent = res.roomId;
    const waitStatus = $("online-wait-status");
    if (waitStatus) waitStatus.textContent = "等緊對手入房開打…";
    const toast = $("online-copy-toast");
    if (toast) toast.textContent = "";
    setOnlineModalView("waiting");
    A.playLock();

    if (typeof online.unsubRoom === "function") online.unsubRoom();
    online.unsubRoom = cloud.watchRoom(res.roomId, onRoomSnapshot, (err) => {
      const detail = formatCloudError(err);
      setOnlineError(`房間連線中斷${detail ? `：${detail}` : "，請檢查網絡。"}`);
    });
  }

  async function handleJoinOnlineRoom() {
    setOnlineError("");
    if (!cloud) {
      setOnlineError("雲端模組載入失敗，請重新整理網頁再試。");
      return;
    }
    const nameInput = $("input-online-name");
    const roomInput = $("input-online-room-id");
    const name = (nameInput ? nameInput.value : "").trim() || "Player 2";
    const roomId = (roomInput ? roomInput.value : "").replace(/\D/g, "").slice(0, 4);
    const hatId = setupDraft.onlineHat || "towel";

    if (!/^\d{4}$/.test(roomId)) {
      setOnlineError("請輸入正確嘅 4 位數字房號。");
      A.playError();
      return;
    }

    setupDraft.onlineName = name;
    setupDraft.onlineHat = hatId;
    saveLastSetup(setupDraft);

    const btn = $("btn-online-join");
    if (btn) btn.disabled = true;
    const res = await cloud.joinRoom({
      roomId,
      clientId: getOrCreateClientId(),
      name,
      hatId,
      initialState: createInitialOnlineMatchState("Player 1", "sunglasses", name, hatId)
    });
    if (btn) btn.disabled = false;

    if (!res || !res.ok) {
      const code = res && res.code;
      const detail = formatCloudError(res && res.error);
      if (code === "NOT_FOUND") setOnlineError(`搵唔到房號 ${roomId}，請確認房號係咪打錯。`);
      else if (code === "SAME_NAME") setOnlineError("房主已經用咗呢個名，請改另一個名再入房。");
      else if (code === "ROOM_BUSY") setOnlineError("房間已滿或已開始，請搵房主開新房。");
      else if (code === "INVALID_ID") setOnlineError("請輸入正確嘅 4 位數字房號。");
      else if (code === "OFFLINE") setOnlineError(`未能連接 Firebase 雲端伺服器${detail ? `（${detail}）` : "，請檢查網絡後再試。"}`);
      else setOnlineError(`入房失敗${detail ? `：${detail}` : "，請稍後再試。"}`);
      A.playError();
      return;
    }

    cloudSyncState = "online";
    online.active = true;
    online.roomId = roomId;
    online.side = res.side;
    online.wasWaiting = false;
    online.hasEnteredGame = false;
    online.lastAnimatedKey = "";
    online.resolvingRoundKey = "";
    online.forfeitClaimedKey = "";
    online.lbRecordedKey = "";
    online.mySubmittedRound = 0;

    if (res.side === 2) state.p2 = createFighterState(name, hatId);
    else state.p1 = createFighterState(name, hatId);
    saveOnlineSession();
    setRoomQueryParam(roomId);
    A.playLock();

    if (typeof online.unsubRoom === "function") online.unsubRoom();
    online.unsubRoom = cloud.watchRoom(roomId, onRoomSnapshot, (err) => {
      const detail = formatCloudError(err);
      setOnlineError(`房間連線中斷${detail ? `：${detail}` : "，請檢查網絡。"}`);
    });
    onRoomSnapshot(res.room, res.reconnected ? "已重新連回原位，繼續對戰！" : "");
  }

  function copyRoomInviteLink() {
    if (!online.roomId) return;
    const toast = $("online-copy-toast");
    let link = "";
    try {
      const url = new URL(window.location.href);
      url.searchParams.set("room", online.roomId);
      link = url.toString();
    } catch (_) {
      link = `${window.location.href.split("?")[0]}?room=${online.roomId}`;
    }
    const text = `《拳擊手大對決》線上開房 PK！房號：${online.roomId}\n一撳入嚟打：${link}`;
    const done = () => {
      A.playLock();
      if (toast) toast.textContent = "已複製邀請連結，貼落 WhatsApp 即刻約戰！";
    };
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(done).catch(() => fallbackCopy(text, done));
    } else {
      fallbackCopy(text, done);
    }
  }

  function handleCancelWaitingRoom() {
    const roomId = online.roomId;
    leaveOnlineSession(true);
    if (cloud && roomId) cloud.cancelWaitingRoom(roomId).catch(() => {});
    hideOverlay("online-modal");
    A.playClick();
  }

  function enterOnlineMatchFromRoom(room, toastLine) {
    state.matchSessionId += 1;
    clearScheduledTimers();
    clearFx();
    resetFinisherOverlays();

    online.hasEnteredGame = true;
    online.wasWaiting = false;
    online.matchIndex = Number(room.matchIndex) || 1;
    online.timerEnabled = Boolean(room.timerEnabled);
    online.turnDurationSec = Number(room.turnDurationSec) || (D.ONLINE_TURN_SECONDS || 10);
    online.mySubmittedRound = 0;

    state.mode = "online";
    state.timerEnabled = online.timerEnabled;
    state.faceToFace = false;
    state.isPaused = false;
    state.isGameOver = false;
    state.isResolving = false;
    state.round = Number(room.currentRound) || 1;

    const s = room.state || {};
    state.p1 = createFighterState(room.p1?.name || "Player 1", room.p1?.hatId || "sunglasses");
    state.p2 = createFighterState(room.p2?.name || "Player 2", room.p2?.hatId || "towel");
    applySerializedFighter(state.p1, s.p1);
    applySerializedFighter(state.p2, s.p2);
    displayedHp = { p1: state.p1.hp, p2: state.p2.hp };

    saveOnlineSession();
    if (cloud) cloud.attachPresence(online.roomId, online.side, "playing");

    hideOverlay("online-modal");
    hideOverlay("setup-modal");
    hideOverlay("pause-menu");
    hideOverlay("game-over");
    hideOverlay("instructions");

    applyLayoutMode();
    switchScreen("game-screen");
    mountGameFighters();
    if (!state.p1.hatIntact) F.setHeadwear($("char-p1"), "p1", state.p1.hatId, false);
    if (!state.p2.hatIntact) F.setHeadwear($("char-p2"), "p2", state.p2.hatId, false);
    if (state.p1.isDead) enterDeadState(1, state.p1.koStyle || "fall");
    if (state.p2.isDead) enterDeadState(2, state.p2.koStyle || "fall");

    setReadyBadge(1, "", false);
    setReadyBadge(2, "", false);
    setPanelLocked(1, false);
    setPanelLocked(2, false);
    clearMoveButtonFocus();
    updateUI(true);

    const dcBanner = $("online-disconnect-banner");
    if (dcBanner) dcBanner.classList.add("hidden");

    if (room.status === "finished" && room.matchResult) {
      const mr = room.matchResult;
      online.lastAnimatedKey = `${online.matchIndex}:${state.round}`;
      finishMatch(Number(mr.winnerSide) || 0, {
        isScissorsFinisher: Boolean(mr.isScissorsFinisher),
        reason: mr.reason,
        skipRecord: true,
        overrideStreaks: {
          p1Streak: mr.p1Streak || 0,
          p2Streak: mr.p2Streak || 0
        }
      });
      updateOnlineRematchUI(room);
      return;
    }

    const subText = toastLine || D.say("roundStart", { p1: state.p1.name, p2: state.p2.name });
    logMsg(`<div class="action-reveal">回合 ${state.round} · 線上開打</div><div class="commentary-line">${escHtml(subText)}</div>`);
    if (state.round === 1) A.playBell(2);
  }

  function updateOnlineRematchUI(room) {
    const btn = $("btn-go-rematch");
    const statusEl = $("go-rematch-status");
    if (!btn || !statusEl || !room) return;
    if (room.matchResult && room.matchResult.reason === "forfeit") {
      btn.disabled = true;
      btn.textContent = "再打一局";
      statusEl.textContent = "對手已棄權離場，返回主介面再開新房啦。";
      statusEl.classList.remove("hidden");
      return;
    }
    const myKey = online.side === 2 ? "p2" : "p1";
    const oppKey = online.side === 2 ? "p1" : "p2";
    const myReady = Boolean(room[myKey]?.rematchReady);
    const oppReady = Boolean(room[oppKey]?.rematchReady);
    const oppConnected = room[oppKey]?.connected !== false;

    if (!oppConnected) {
      btn.disabled = true;
      btn.textContent = "對手已離開";
      statusEl.textContent = "對手暫時離線或已離開房間。";
      statusEl.classList.remove("hidden");
    } else if (myReady && !oppReady) {
      btn.disabled = true;
      btn.textContent = "已確認再戰";
      statusEl.textContent = "已準備好！等緊對手撳「再打一局」…";
      statusEl.classList.remove("hidden");
    } else if (!myReady && oppReady) {
      btn.disabled = false;
      btn.textContent = "接受再打一局";
      statusEl.textContent = "對手想同你再打一局，撳掣即刻原房開打！";
      statusEl.classList.remove("hidden");
    } else if (myReady && oppReady) {
      btn.disabled = true;
      btn.textContent = "準備開新局…";
      statusEl.textContent = "兩邊都確認晒，即刻開新局！";
      statusEl.classList.remove("hidden");
    } else {
      btn.disabled = false;
      btn.textContent = "再打一局";
      statusEl.textContent = "撳「再打一局」，兩邊確認後即刻原房開新局。";
      statusEl.classList.remove("hidden");
    }
  }

  async function handleOnlineRematchClick() {
    if (!online.active || !cloud || !online.roomId) return;
    const btn = $("btn-go-rematch");
    if (btn) btn.disabled = true;
    await cloud.setRematchReady(online.roomId, online.side, true);
  }

  function startOnlineTurnTimer(room) {
    stopOnlineTurnTimer();
    const badge = $("timer-badge");
    const valEl = $("timer-value");
    if (
      !room ||
      !room.timerEnabled ||
      room.status !== "playing" ||
      room.pausedByDisconnect ||
      state.isGameOver ||
      state.isResolving
    ) {
      if (badge && (!room || !room.timerEnabled || state.isGameOver || room.status !== "playing")) {
        badge.classList.add("hidden");
      }
      return;
    }

    const roundNum = Number(room.currentRound) || 1;
    const totalMs = Number(room.remainingTurnMs) || (online.turnDurationSec * 1000);
    const startTs = Number(room.roundStartedAt) || (cloud ? cloud.getServerNow() : Date.now());
    let lastWhole = Math.ceil(totalMs / 1000);
    if (badge) {
      badge.classList.remove("hidden", "is-urgent");
    }

    online.turnInterval = window.setInterval(() => {
      if (!online.active || state.isGameOver || state.isResolving) {
        stopOnlineTurnTimer();
        return;
      }
      const latest = online.lastRoom;
      if (!latest || latest.status !== "playing" || latest.pausedByDisconnect || Number(latest.currentRound) !== roundNum) {
        stopOnlineTurnTimer();
        return;
      }
      const now = cloud ? cloud.getServerNow() : Date.now();
      const remMs = Math.max(0, totalMs - Math.max(0, now - startTs));
      if (valEl) valEl.textContent = (remMs / 1000).toFixed(1);
      const whole = Math.ceil(remMs / 1000);
      if (whole < lastWhole && whole > 0) {
        lastWhole = whole;
        A.playCountdownTick(whole === 1);
      }
      if (badge) badge.classList.toggle("is-urgent", remMs <= 2500);

      if (remMs <= 0) {
        stopOnlineTurnTimer();
        if (online.mySubmittedRound !== roundNum) {
          setPanelLocked(online.side, true, "夠鐘！判定發呆");
        }
        if (online.side === 1) {
          const targetRoomId = online.roomId;
          const targetMatchIdx = Number(latest.matchIndex) || 1;
          window.setTimeout(() => {
            if (!online.active || online.roomId !== targetRoomId || state.isGameOver) return;
            const cur = online.lastRoom;
            if (!cur || cur.status !== "playing" || cur.pausedByDisconnect) return;
            if (Number(cur.matchIndex) !== targetMatchIdx || Number(cur.currentRound) !== roundNum) return;
            resolveOnlineRoundAsHost(cur, true);
          }, 250);
        }
      }
    }, 100);
  }

  function startDisconnectGraceMonitor(room, oppSide) {
    stopDisconnectGraceTimer();
    const banner = $("online-disconnect-banner");
    const titleEl = $("online-dc-title");
    const oppKey = oppSide === 2 ? "p2" : "p1";
    const opp = room && room[oppKey];
    if (!opp || opp.connected !== false || !opp.disconnectedAt || room.status !== "playing") {
      if (banner) banner.classList.add("hidden");
      return;
    }

    if (banner) banner.classList.remove("hidden");
    const tick = () => {
      const latest = online.lastRoom;
      if (!online.active || !latest || latest.status !== "playing") {
        stopDisconnectGraceTimer();
        if (banner) banner.classList.add("hidden");
        return;
      }
      const curOpp = latest[oppKey];
      if (!curOpp || curOpp.connected !== false || !curOpp.disconnectedAt) {
        stopDisconnectGraceTimer();
        if (banner) banner.classList.add("hidden");
        return;
      }
      const now = cloud ? cloud.getServerNow() : Date.now();
      const leftMs = Math.max(0, ONLINE_DC_GRACE_MS - (now - Number(curOpp.disconnectedAt)));
      const leftSec = Math.ceil(leftMs / 1000);
      if (titleEl) titleEl.textContent = `對手暫時斷線，等待重連中… ${leftSec} 秒`;

      if (leftMs <= 0) {
        stopDisconnectGraceTimer();
        const fKey = `${latest.matchIndex}:forfeit`;
        if (online.forfeitClaimedKey === fKey) return;
        online.forfeitClaimedKey = fKey;
        const p1Out = online.side === 1 ? "win" : "lose";
        const p2Out = online.side === 2 ? "win" : "lose";
        const p1Title = D.evaluateMatchTitle(state.p1.stats, p1Out).title;
        const p2Title = D.evaluateMatchTitle(state.p2.stats, p2Out).title;
        cloud.declareForfeitTx(online.roomId, online.side, oppSide, { p1Title, p2Title });
      }
    };
    tick();
    online.dcInterval = window.setInterval(tick, 250);
  }

  async function recordOnlineMatchOnce(room) {
    if (!cloud || !room || !room.matchResult) return { p1Streak: 0, p2Streak: 0 };
    const mr = room.matchResult;
    const matchIdx = Number(mr.matchIndex) || Number(room.matchIndex) || 1;
    const key = `${online.roomId}:${matchIdx}`;
    if (online.lbRecordedKey === key) {
      return { p1Streak: mr.p1Streak || 0, p2Streak: mr.p2Streak || 0 };
    }
    online.lbRecordedKey = key;

    const claim = await cloud.claimLeaderboardRecordTx(online.roomId, matchIdx);
    if (!claim || !claim.claimed) {
      return { p1Streak: mr.p1Streak || 0, p2Streak: mr.p2Streak || 0 };
    }

    const synced = await syncMatchToCloud({
      mode: "online",
      p1Name: state.p1.name,
      p2Name: state.p2.name,
      winnerSide: Number(mr.winnerSide) || 0,
      p1Title: mr.p1Title || "",
      p2Title: mr.p2Title || ""
    });
    // 同時更新本地快取方便離線檢視
    recordMatchResult({
      mode: "online",
      p1Name: state.p1.name,
      p2Name: state.p2.name,
      winnerSide: Number(mr.winnerSide) || 0,
      p1Title: mr.p1Title || "",
      p2Title: mr.p2Title || "",
      skipCloud: true
    });
    await cloud.patchMatchStreaks(online.roomId, matchIdx, synced.p1Streak, synced.p2Streak);
    return synced;
  }

  async function resolveOnlineRoundAsHost(room, timedOut) {
    if (!online.active || online.side !== 1 || !cloud || !room) return;
    if (room.status !== "playing" || room.pausedByDisconnect) return;
    const roundNum = Number(room.currentRound) || 1;
    const matchIdx = Number(room.matchIndex) || 1;
    const key = `${matchIdx}:${roundNum}`;
    if (online.resolvingRoundKey === key) return;

    const rData = (room.rounds && room.rounds[roundNum]) || {};
    if (rData.result) return;

    const hasP1 = rData.p1Move !== undefined && rData.p1Move !== null;
    const hasP2 = rData.p2Move !== undefined && rData.p2Move !== null;
    if (!hasP1 || !hasP2) {
      if (!timedOut) return;
    }

    online.resolvingRoundKey = key;
    const rawA1 = hasP1 ? (D.ACTION_BY_ID[rData.p1Move] || D.ACTIONS.IDLE) : D.ACTIONS.IDLE;
    const rawA2 = hasP2 ? (D.ACTION_BY_ID[rData.p2Move] || D.ACTIONS.IDLE) : D.ACTIONS.IDLE;

    const p1Snap = room.state && room.state.p1 ? room.state.p1 : state.p1;
    const p2Snap = room.state && room.state.p2 ? room.state.p2 : state.p2;
    const a1 = rawA1.cost <= (Number(p1Snap.energy) || 0) ? rawA1 : D.ACTIONS.IDLE;
    const a2 = rawA2.cost <= (Number(p2Snap.energy) || 0) ? rawA2 : D.ACTIONS.IDLE;
    const packet = buildResolvedTurnPacket(p1Snap, p2Snap, a1, a2, roundNum, matchIdx);
    const res = await cloud.writeRoundResultTx(online.roomId, roundNum, matchIdx, packet);
    if (!res || !res.ok) {
      online.resolvingRoundKey = "";
    }
  }

  function onRoomSnapshot(room, enterToast) {
    if (!online.active) return;
    if (!room) {
      leaveOnlineSession(true);
      goHome();
      return;
    }

    online.lastRoom = room;
    const roomMatchIdx = Number(room.matchIndex) || 1;
    const roomRound = Number(room.currentRound) || 1;

    // 仍在等待對手加入
    if (room.status === "waiting") {
      online.wasWaiting = true;
      return;
    }

    // 對手已加入或同房再戰開新局
    const isRematchBump = online.hasEnteredGame && roomMatchIdx !== online.matchIndex;
    if (!online.hasEnteredGame || isRematchBump) {
      online.lastAnimatedKey = "";
      online.resolvingRoundKey = "";
      online.forfeitClaimedKey = "";
      online.lbRecordedKey = "";
      enterOnlineMatchFromRoom(room, enterToast || (isRematchBump ? "原房再開新局，敲鐘！" : ""));
    }

    // 處理斷線寬限期（60 秒暫停倒數）
    const oppSide = online.side === 1 ? 2 : 1;
    const oppKey = oppSide === 2 ? "p2" : "p1";
    const opp = room[oppKey];
    const oppDisconnected = Boolean(opp && opp.connected === false && opp.disconnectedAt && room.status === "playing");

    if (oppDisconnected) {
      stopOnlineTurnTimer();
      startDisconnectGraceMonitor(room, oppSide);
      if (online.side === 1 && !room.pausedByDisconnect) {
        const startTs = Number(room.roundStartedAt) || (cloud ? cloud.getServerNow() : Date.now());
        const baseRem = Number(room.remainingTurnMs) || (online.turnDurationSec * 1000);
        const now = cloud ? cloud.getServerNow() : Date.now();
        const frozenRem = Math.max(1000, baseRem - Math.max(0, now - startTs));
        cloud.setDisconnectPause(online.roomId, true, frozenRem);
      }
    } else {
      stopDisconnectGraceTimer();
      const banner = $("online-disconnect-banner");
      if (banner) banner.classList.add("hidden");
      if (online.side === 1 && room.pausedByDisconnect && room.status === "playing") {
        cloud.setDisconnectPause(online.roomId, false, Number(room.remainingTurnMs) || (online.turnDurationSec * 1000));
      }
    }

    // 同步結束／棄權狀態
    if (room.status === "finished" && room.matchResult) {
      stopOnlineTurnTimer();
      const mr = room.matchResult;
      const isForfeit = mr.reason === "forfeit";

      if (isForfeit && !state.isGameOver) {
        // 棄權只由留喺房內嘅勝方負責寫入龍虎榜一次
        if (Number(mr.winnerSide) === online.side) {
          recordOnlineMatchOnce(room).then((streaks) => {
            finishMatch(Number(mr.winnerSide) || 0, {
              reason: "forfeit",
              skipRecord: true,
              overrideStreaks: streaks
            });
            updateOnlineRematchUI(online.lastRoom);
          });
        } else {
          finishMatch(Number(mr.winnerSide) || 0, {
            reason: "forfeit",
            skipRecord: true,
            overrideStreaks: { p1Streak: mr.p1Streak || 0, p2Streak: mr.p2Streak || 0 }
          });
        }
      } else if (!isForfeit) {
        // KO 動畫播放期間即由房主率先寫入雲端，縮短 Guest 等候連勝數字時間
        if (online.side === 1 && !mr.leaderboardRecorded) {
          recordOnlineMatchOnce(room);
        }
        if (state.isGameOver && mr.leaderboardRecorded) {
          const myStreak = online.side === 2 ? (mr.p2Streak || 0) : (mr.p1Streak || 0);
          const firstStatVal = document.querySelector("#go-stats-grid .go-stat-val");
          if (firstStatVal && typeof myStreak === "number") {
            firstStatVal.textContent = `${myStreak} 連勝`;
          }
          updateOnlineRematchUI(room);
        }
      }

      // 雙方確認「再打一局」-> 房主原子開新局
      if (
        online.side === 1 &&
        !isForfeit &&
        room.p1?.rematchReady &&
        room.p2?.rematchReady &&
        room.p1?.connected !== false &&
        room.p2?.connected !== false
      ) {
        const fresh = createInitialOnlineMatchState(room.p1.name, room.p1.hatId, room.p2.name, room.p2.hatId);
        cloud.startRematchTx(online.roomId, roomMatchIdx, fresh);
      }

      if (state.isGameOver) {
        updateOnlineRematchUI(room);
      }
    }

    // 同步當前回合結果播放（若啱啱有新 result 尚未播放，先播動畫）
    const rData = (room.rounds && room.rounds[roomRound]) || {};
    const animKey = `${roomMatchIdx}:${roomRound}`;
    if (rData.result && online.lastAnimatedKey !== animKey && !state.isResolving) {
      online.lastAnimatedKey = animKey;
      stopOnlineTurnTimer();
      playResolvedTurnPacket(rData.result, async (pkt) => {
        if (pkt.willKo) {
          const latestRoom = online.lastRoom || room;
          let streaks = {
            p1Streak: latestRoom.matchResult?.p1Streak || 0,
            p2Streak: latestRoom.matchResult?.p2Streak || 0
          };
          if (online.side === 1) {
            streaks = await recordOnlineMatchOnce(latestRoom);
          }
          finishMatch(Number(pkt.winnerSide) || 0, {
            isScissorsFinisher: Boolean(pkt.isScissorsFinisher),
            skipRecord: true,
            overrideStreaks: streaks
          });
          updateOnlineRematchUI(online.lastRoom || latestRoom);
        } else if (online.side === 1) {
          cloud.advanceNextRound(online.roomId, roomMatchIdx, roomRound + 1, online.turnDurationSec);
        }
      });
      return;
    }

    // 若尚未進入結算，同步下一回合與「對手已鎖定」提示
    if (room.status === "playing" && !state.isResolving) {
      if (state.round !== roomRound) {
        state.round = roomRound;
        online.mySubmittedRound = 0;
        state.p1.action = null;
        state.p2.action = null;
        setPanelLocked(1, false);
        setPanelLocked(2, false);
        setReadyBadge(1, "", false);
        setReadyBadge(2, "", false);
        clearMoveButtonFocus();
        updateUI();
        logMsg(`<div class="action-reveal">準備回合 ${state.round}</div><div class="commentary-line">揀招啦，睇邊個估中對方。</div>`);
      }

      const mySubmitted = online.side === 1
        ? rData.p1Move !== undefined && rData.p1Move !== null
        : rData.p2Move !== undefined && rData.p2Move !== null;
      const oppSubmitted = online.side === 1
        ? rData.p2Move !== undefined && rData.p2Move !== null
        : rData.p1Move !== undefined && rData.p1Move !== null;

      if (mySubmitted) {
        online.mySubmittedRound = roomRound;
        setPanelLocked(online.side, true, oppSubmitted ? "開牌結算中" : "已送出，等緊對手出招");
        setReadyBadge(online.side, "已鎖定", true);
      } else {
        setReadyBadge(online.side, "", false);
        if (!oppDisconnected) setPanelLocked(online.side, false);
      }
      setReadyBadge(oppSide, oppSubmitted ? "對手已鎖定" : "", oppSubmitted);

      if (!rData.result) {
        if (mySubmitted && oppSubmitted && online.side === 1) {
          resolveOnlineRoundAsHost(room, false);
        } else if (!oppDisconnected) {
          startOnlineTurnTimer(room);
        }
      }
    }
  }

  async function checkUrlAndReconnectOnline() {
    if (!cloud) return;
    const urlRoom = getRoomQueryParam();
    const saved = loadOnlineSession();

    // 若 sessionStorage 留有上一局房間（且網址無指向另一間新房），嘗試 60 秒內自動重連
    if (saved && (!urlRoom || urlRoom === saved.roomId)) {
      const res = await cloud.reconnectRoom({
        roomId: saved.roomId,
        side: saved.side,
        clientId: saved.clientId || getOrCreateClientId(),
        name: saved.name
      });
      if (res && res.ok && res.room) {
        cloudSyncState = "online";
        online.active = true;
        online.roomId = res.roomId;
        online.side = res.side;
        online.wasWaiting = res.room.status === "waiting";
        online.hasEnteredGame = false;
        setRoomQueryParam(res.roomId);
        if (typeof online.unsubRoom === "function") online.unsubRoom();
        online.unsubRoom = cloud.watchRoom(res.roomId, onRoomSnapshot);
        if (res.room.status === "waiting" && res.side === 1) {
          openOnlineModal("create");
          $("online-wait-code").textContent = res.roomId;
          setOnlineModalView("waiting");
        } else {
          onRoomSnapshot(res.room, `重連成功！繼續第 ${res.room.currentRound || 1} 回合！`);
        }
        return;
      }
      clearOnlineSession();
    }

    // 網址帶 ?room=XXXX -> 自動彈出「加入房間」視窗並預填房號
    if (urlRoom) {
      openOnlineModal("join", urlRoom);
    }
  }

  // ---------- 鍵盤與事件綁定 ----------
  function isInputFocused() {
    const el = document.activeElement;
    if (!el) return false;
    const tag = (el.tagName || "").toLowerCase();
    return tag === "input" || tag === "textarea" || tag === "select" || el.isContentEditable;
  }

  function bindEvents() {
    // 音效切換
    ["menu-audio-btn", "btn-game-audio"].forEach((id) => {
      $(id).addEventListener("click", () => {
        A.toggleMute();
        syncAudioButtons();
        if (!A.isMuted()) A.playClick();
      });
    });

    // 主選單
    $("btn-open-ai").addEventListener("click", () => { A.unlock(); A.playClick(); openSetupModal("ai"); });
    $("btn-open-pvp").addEventListener("click", () => { A.unlock(); A.playClick(); openSetupModal("pvp"); });
    $("btn-open-online").addEventListener("click", () => { A.unlock(); A.playClick(); openOnlineModal(onlineTab); });
    $("btn-open-leaderboard").addEventListener("click", () => { A.unlock(); A.playClick(); openLeaderboard(currentLbTab); });
    $("btn-open-instructions").addEventListener("click", () => { A.unlock(); A.playClick(); showOverlay("instructions"); });

    // 線上對戰彈窗
    $("online-tab-create").addEventListener("click", () => { A.playClick(); setOnlineError(""); setOnlineModalView("create"); });
    $("online-tab-join").addEventListener("click", () => { A.playClick(); setOnlineError(""); setOnlineModalView("join"); });
    $("btn-online-create").addEventListener("click", () => { A.unlock(); handleCreateOnlineRoom(); });
    $("btn-online-join").addEventListener("click", () => { A.unlock(); handleJoinOnlineRoom(); });
    $("btn-copy-room-link").addEventListener("click", () => { A.unlock(); copyRoomInviteLink(); });
    $("btn-online-cancel-room").addEventListener("click", handleCancelWaitingRoom);
    $("input-online-room-id").addEventListener("input", (e) => {
      e.target.value = String(e.target.value || "").replace(/\D/g, "").slice(0, 4);
    });
    $("input-online-room-id").addEventListener("keydown", (e) => {
      if (e.key === "Enter") {
        e.preventDefault();
        A.unlock();
        handleJoinOnlineRoom();
      }
    });

    // AI 對手卡片事件委派（確保點擊文字／頭像／空白位皆可選中）
    $("ai-persona-grid").addEventListener("click", (e) => {
      const card = e.target.closest(".ai-card[data-ai-id]");
      if (!card) return;
      const aiId = card.getAttribute("data-ai-id");
      if (!aiId || !D.AI_PERSONA_MAP[aiId]) return;
      A.playClick();
      setupDraft.aiId = aiId;
      renderAiCards();
    });

    // 關閉彈窗按鈕（關閉龍虎榜時自動重新鎖定管理員模式；關閉等待中線上房時自動刪除空房）
    document.querySelectorAll("[data-close]").forEach((btn) => {
      btn.addEventListener("click", () => {
        A.playClick();
        const targetId = btn.getAttribute("data-close");
        if (targetId === "leaderboard-modal") closeLeaderboard();
        else if (targetId === "online-modal") closeOnlineModal();
        else hideOverlay(targetId);
      });
    });

    // 龍虎榜排序公式 ? 提示框切換
    $("btn-lb-formula").addEventListener("click", (e) => {
      e.stopPropagation();
      const pop = $("lb-formula-popover");
      const isHidden = pop ? pop.classList.contains("hidden") : true;
      setFormulaPopoverOpen(isHidden);
    });
    const btnFormulaClose = $("btn-lb-formula-close");
    if (btnFormulaClose) {
      btnFormulaClose.addEventListener("click", (e) => {
        e.stopPropagation();
        setFormulaPopoverOpen(false);
      });
    }
    document.addEventListener("click", (e) => {
      const pop = $("lb-formula-popover");
      if (!pop || pop.classList.contains("hidden")) return;
      if (e.target.closest(".lb-formula-wrap")) return;
      setFormulaPopoverOpen(false);
    });

    // 隱藏管理員後門：3 秒內連續點擊「龍虎榜」標題 5 次
    $("lb-title").addEventListener("click", () => {
      if (isAdminUnlocked) return;
      const now = Date.now();
      adminTapTimes = adminTapTimes.filter((t) => now - t <= 3000);
      adminTapTimes.push(now);
      if (adminTapTimes.length >= 5) {
        adminTapTimes = [];
        openAdminAuthModal();
      }
    });

    $("btn-admin-auth-submit").addEventListener("click", submitAdminAuth);
    $("input-admin-pwd").addEventListener("keydown", (e) => {
      if (e.key === "Enter") {
        e.preventDefault();
        submitAdminAuth();
      }
    });
    $("btn-lock-admin").addEventListener("click", () => {
      lockAdminMode();
      renderLeaderboard();
      A.playClick();
    });
    $("btn-lb-confirm-yes").addEventListener("click", () => {
      if (typeof pendingAdminAction === "function") {
        const fn = pendingAdminAction;
        pendingAdminAction = null;
        fn();
      }
    });
    $("btn-lb-confirm-no").addEventListener("click", () => {
      clearAdminConfirm();
      A.playClick();
    });

    // 開戰設定確認
    $("btn-confirm-start").addEventListener("click", () => {
      A.unlock();
      confirmStartFromSetup();
    });

    // 對戰頂部列
    $("btn-game-home").addEventListener("click", goHome);
    $("btn-game-pause").addEventListener("click", pauseGame);
    $("btn-toggle-f2f").addEventListener("click", toggleFaceToFace);

    // 暫停選單
    $("btn-resume").addEventListener("click", resumeGame);
    $("btn-pause-restart").addEventListener("click", restartGame);
    $("btn-pause-instructions").addEventListener("click", () => showOverlay("instructions"));
    $("btn-pause-home").addEventListener("click", goHome);

    // 賽後結算
    $("btn-copy-share").addEventListener("click", copyShareText);
    $("btn-go-rematch").addEventListener("click", restartGame);
    $("btn-go-lb").addEventListener("click", () => {
      openLeaderboard(state.mode === "ai" ? "ai" : "pvp");
    });
    $("btn-go-home").addEventListener("click", goHome);

    // 龍虎榜分頁與管理員二次確認清除
    $("lb-tab-pvp").addEventListener("click", () => { setFormulaPopoverOpen(false); currentLbTab = "pvp"; expandedFoeRow = null; clearAdminConfirm(); renderLeaderboard(); });
    $("lb-tab-ai").addEventListener("click", () => { setFormulaPopoverOpen(false); currentLbTab = "ai"; expandedFoeRow = null; clearAdminConfirm(); renderLeaderboard(); });

    $("btn-clear-lb-tab").addEventListener("click", () => {
      const label = currentLbTab === "pvp" ? "真人 PK 榜" : "挑戰 AI 榜";
      requestAdminConfirm(`二次確認：清除「${label}」所有紀錄後無法復原，確定繼續？`, () => {
        clearLeaderboardTab(currentLbTab);
        expandedFoeRow = null;
        expandedTitlesSet.clear();
        clearAdminConfirm();
        renderLeaderboard();
        A.playClick();
      });
    });

    $("btn-clear-lb-all").addEventListener("click", () => {
      requestAdminConfirm("最後確認：永久清空【真人 PK 榜】與【挑戰 AI 榜】全部紀錄？", () => {
        clearAllLeaderboard();
        expandedFoeRow = null;
        expandedTitlesSet.clear();
        clearAdminConfirm();
        renderLeaderboard();
        A.playClick();
      });
    });

    // 鍵盤快捷鍵（忽略輸入框焦點）
    window.addEventListener("keydown", (e) => {
      if (e.key === "Escape") {
        if ($("admin-auth-modal").classList.contains("active")) { hideOverlay("admin-auth-modal"); return; }
        if ($("online-modal").classList.contains("active")) { closeOnlineModal(); return; }
        if ($("setup-modal").classList.contains("active")) { hideOverlay("setup-modal"); return; }
        if ($("leaderboard-modal").classList.contains("active")) { closeLeaderboard(); return; }
        if ($("instructions").classList.contains("active")) { hideOverlay("instructions"); return; }
        if ($("game-screen").classList.contains("active")) {
          if ($("pause-menu").classList.contains("active") || state.isPaused) resumeGame();
          else pauseGame();
        }
        return;
      }

      if (isInputFocused()) return;
      if (e.key === "Enter" && $("setup-modal").classList.contains("active")) {
        confirmStartFromSetup();
        return;
      }
      if (
        $("admin-auth-modal").classList.contains("active") ||
        $("online-modal").classList.contains("active") ||
        $("setup-modal").classList.contains("active") ||
        $("leaderboard-modal").classList.contains("active") ||
        $("instructions").classList.contains("active") ||
        !$("game-screen").classList.contains("active")
      ) {
        return;
      }
      if (state.isGameOver || state.isResolving) return;
      if (state.mode !== "online" && state.isPaused) return;

      const hit = D.KEY_MAP[String(e.key || "").toLowerCase()];
      if (hit) {
        A.unlock();
        if (state.mode === "online") {
          // 線上對戰：P1（藍方）同 P2（紅方）喺各自裝置統一使用 Q W E R A S D
          if (hit.p === 1) handlePlayerInput(online.side, hit.a);
        } else {
          handlePlayerInput(hit.p, hit.a);
        }
      }
    });
  }

  function attachCloud(cloudInstance) {
    if (!cloudInstance || cloud === cloudInstance) return;
    cloud = cloudInstance;
    cloudSyncState = "connecting";
    updateLbSyncStatusUI();

    cloud.fetchLeaderboardSnapshot().then((res) => {
      if (res && res.ok) {
        cloudLbCache = { pvp: res.pvp || {}, ai: res.ai || {} };
        cloudSyncState = "online";
        lastCloudLbError = null;
      } else {
        cloudSyncState = "offline";
        lastCloudLbError = res && res.error ? res.error : null;
      }
      updateLbSyncStatusUI();
      if ($("leaderboard-modal") && $("leaderboard-modal").classList.contains("active")) {
        renderLeaderboard();
      }
    });

    checkUrlAndReconnectOnline();
  }

  function init() {
    syncAudioButtons();
    mountCrowdSvgs();
    mountMenuFighters();
    buildMoveButtons();
    buildInstructionsMoves();
    bindEvents();
    if (window.BoxingCloud) {
      attachCloud(window.BoxingCloud);
    }
  }

  init();

  window.BoxingGame = {
    attachCloud,
    computeTurnOutcome,
    buildResolvedTurnPacket,
    recordMatchResult,
    syncMatchToCloud,
    getRankedLeaderboard,
    getPastPlayerNames,
    deletePlayerFromTab,
    clearLeaderboardTab,
    clearAllLeaderboard,
    openOnlineModal,
    openLeaderboard,
    sha256Hex,
    verifyAdminPassword,
    getCloudStatus: () => ({ state: cloudSyncState, hasCache: Boolean(cloudLbCache), error: lastCloudLbError ? String(lastCloudLbError) : "" }),
    getState: () => state,
    getOnlineState: () => online,
    _keys: { LS_LEADERBOARD_KEY, LS_SETUP_KEY, SS_ONLINE_SESSION, SS_CLIENT_ID }
  };
})();
