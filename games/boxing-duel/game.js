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

  // ---------- 雙分頁龍虎榜持久化 ----------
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

  function recordMatchResult({ mode, p1Name, p2Name, winnerSide, p1Title, p2Title }) {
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
    return nowOut;
  }

  function getRankedLeaderboard(mode) {
    const lb = loadLeaderboard();
    const key = mode === "ai" ? "ai" : "pvp";
    const rows = [];
    Object.values(lb.players).forEach((entry) => {
      const b = entry && entry[key];
      if (!b) return;
      const total = (b.wins || 0) + (b.losses || 0) + (b.draws || 0);
      if (total <= 0) return;
      const decided = (b.wins || 0) + (b.losses || 0);
      const winRate = decided > 0 ? b.wins / decided : 0;
      const score = b.wins * winRate;
      const titles = normalizeBucketTitles(b);
      rows.push({
        name: entry.name,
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

  function getPastPlayerNames() {
    const lb = loadLeaderboard();
    return Object.keys(lb.players)
      .filter((k) => k.trim().length > 0)
      .sort((a, b) => {
        const ea = lb.players[a];
        const eb = lb.players[b];
        const ta = Math.max(ea.pvp?.updatedAt || 0, ea.ai?.updatedAt || 0);
        const tb = Math.max(eb.pvp?.updatedAt || 0, eb.ai?.updatedAt || 0);
        return tb - ta;
      });
  }

  function deletePlayerFromTab(playerName, mode) {
    const name = String(playerName || "").trim();
    if (!name) return;
    const lb = loadLeaderboard();
    const p = lb.players[name];
    if (!p) return;
    const key = mode === "ai" ? "ai" : "pvp";
    p[key] = createEmptyModeRecord();
    const hasPvp = (p.pvp?.wins || 0) + (p.pvp?.losses || 0) + (p.pvp?.draws || 0) > 0;
    const hasAi = (p.ai?.wins || 0) + (p.ai?.losses || 0) + (p.ai?.draws || 0) > 0;
    if (!hasPvp && !hasAi) delete lb.players[name];
    saveLeaderboard(lb);
  }

  function clearLeaderboardTab(mode) {
    const lb = loadLeaderboard();
    const key = mode === "ai" ? "ai" : "pvp";
    Object.keys(lb.players).forEach((name) => {
      if (lb.players[name]) lb.players[name][key] = createEmptyModeRecord();
      const p = lb.players[name];
      const hasPvp = (p.pvp?.wins || 0) + (p.pvp?.losses || 0) + (p.pvp?.draws || 0) > 0;
      const hasAi = (p.ai?.wins || 0) + (p.ai?.losses || 0) + (p.ai?.draws || 0) > 0;
      if (!hasPvp && !hasAi) delete lb.players[name];
    });
    saveLeaderboard(lb);
  }

  function clearAllLeaderboard() {
    try {
      localStorage.removeItem(LS_LEADERBOARD_KEY);
    } catch (_) {}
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
      faceToFace: false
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

  function applyLayoutMode() {
    const screen = $("game-screen");
    const panel = $("controls-panel");
    const p1Block = $("p1-control-block");
    const p2Block = $("p2-control-block");
    const f2fBtn = $("btn-toggle-f2f");

    const isPvp = state.mode === "pvp";
    panel.classList.toggle("single-player", !isPvp);
    p1Block.classList.toggle("is-pvp", isPvp);
    p2Block.classList.toggle("is-pvp", isPvp);
    p2Block.classList.toggle("hidden", !isPvp);
    f2fBtn.classList.toggle("hidden", !isPvp);
    f2fBtn.classList.toggle("is-active", state.faceToFace);
    screen.classList.toggle("face-to-face", state.faceToFace);

    $("p1-name-display").textContent = state.p1.name;
    $("p2-name-display").textContent = state.p2.name;
    $("p1-control-title").textContent = `${state.p1.name}（藍方）`;
    $("p2-control-title").textContent = `${state.p2.name}（紅方）`;
  }

  function restartGame() {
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
    state.matchSessionId += 1;
    clearScheduledTimers();
    stopTurnTimer(true);
    clearFx();
    resetFinisherOverlays();
    lockAdminMode();
    const crowd = $("stage-crowd");
    if (crowd) crowd.classList.remove("is-cheering");
    state.isPaused = false;
    setReadyBadge(1, "", false);
    setReadyBadge(2, "", false);
    setPanelLocked(1, false);
    setPanelLocked(2, false);
    clearMoveButtonFocus();
    hideOverlay("pause-menu");
    hideOverlay("game-over");
    hideOverlay("instructions");
    hideOverlay("setup-modal");
    switchScreen("menu-screen");
  }

  function pauseGame() {
    if (!$("game-screen").classList.contains("active")) return;
    state.isPaused = true;
    stopTurnTimer(state.isGameOver);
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
    if (!state.isResolving && (!state.p1.action || !state.p2.action)) {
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
    if (state.isPaused || state.isGameOver || state.isResolving) return;
    if (playerNum === 2 && state.mode !== "pvp") return;

    const actor = playerNum === 1 ? state.p1 : state.p2;
    if (state.mode === "pvp" && actor.action) return;

    if (action.cost > actor.energy) {
      const btn = sourceBtn || document.querySelector(`.move-btn[data-player="${playerNum}"][data-action-id="${action.id}"]`);
      flashInsufficient(btn);
      spawnFloatText(playerNum, "氣唔夠！", "info");
      return;
    }

    A.playLock();
    actor.action = action;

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
  function resolveTurn() {
    state.isResolving = true;
    const token = state.matchSessionId;
    const a1 = state.p1.action;
    const a2 = state.p2.action;

    // 喺鏡頭拉近或受擊位移前量好雙方中心，供鉸剪腳、裂紋同錯開飄字精準對位
    updateFighterTargetDistances();
    const preCenter1 = getFighterCenter(1);
    const preCenter2 = getFighterCenter(2);

    if (state.mode === "pvp") {
      clearMoveButtonFocus();
      setPanelLocked(1, true, "開牌結算中");
      setPanelLocked(2, true, "開牌結算中");
    }

    // 記錄玩家最近出招習慣供「九龍城讀心王」追蹤
    state.p1History.push({
      actionId: a1.id,
      p1EnergyBefore: state.p1.energy,
      p1GuardStreakBefore: state.p1.guardStreak
    });
    if (state.p1History.length > 6) state.p1History.shift();

    const out = computeTurnOutcome({
      a1,
      a2,
      p1Energy: state.p1.energy,
      p2Energy: state.p2.energy,
      p1GuardStreak: state.p1.guardStreak,
      p2GuardStreak: state.p2.guardStreak
    });

    // 套用數值（無任何殘血加成）
    state.p1.energy = out.p1Energy;
    state.p2.energy = out.p2Energy;
    state.p1.guardStreak = out.p1GuardStreak;
    state.p2.guardStreak = out.p2GuardStreak;
    state.p1.hp = Math.max(0, state.p1.hp - out.p1DmgTaken);
    state.p2.hp = Math.max(0, state.p2.hp - out.p2DmgTaken);

    // 統計資料累積
    state.p1.stats.turns = state.round;
    state.p2.stats.turns = state.round;
    state.p1.stats.maxGuardStreak = Math.max(state.p1.stats.maxGuardStreak, out.p1GuardStreak);
    state.p2.stats.maxGuardStreak = Math.max(state.p2.stats.maxGuardStreak, out.p2GuardStreak);
    state.p1.stats.dmgDealt += out.p2DmgTaken;
    state.p2.stats.dmgDealt += out.p1DmgTaken;
    if (state.p1.hp > 0 && state.p1.hp <= D.LOW_HP_THRESHOLD) state.p1.stats.wasLowHp = true;
    if (state.p2.hp > 0 && state.p2.hp <= D.LOW_HP_THRESHOLD) state.p2.stats.wasLowHp = true;

    if (a1.id === D.ACTIONS.CHARGE.id) state.p1.stats.charges += 1;
    if (a2.id === D.ACTIONS.CHARGE.id) state.p2.stats.charges += 1;
    if (out.p1ChargeBroken) state.p1.stats.chargesBroken += 1;
    if (out.p2ChargeBroken) state.p2.stats.chargesBroken += 1;
    if (a1.id === D.ACTIONS.IDLE.id) state.p1.stats.idleTurns += 1;
    if (a2.id === D.ACTIONS.IDLE.id) state.p2.stats.idleTurns += 1;
    if (out.isClash) {
      state.p1.stats.clashes += 1;
      state.p2.stats.clashes += 1;
    }
    if (out.isMutualScissors) {
      state.p1.stats.mutualScissors += 1;
      state.p2.stats.mutualScissors += 1;
    }
    if (out.p2DmgTaken > 0 && a1.id === D.ACTIONS.UPPERCUT.id) state.p1.stats.uppercutsLanded += 1;
    if (out.p1DmgTaken > 0 && a2.id === D.ACTIONS.UPPERCUT.id) state.p2.stats.uppercutsLanded += 1;
    if (out.p2DmgTaken > 0 && a1.id === D.ACTIONS.SCISSORS.id) {
      state.p1.stats.scissorsLanded += 1;
      state.p2.stats.scissorsTaken += 1;
    }
    if (out.p1DmgTaken > 0 && a2.id === D.ACTIONS.SCISSORS.id) {
      state.p2.stats.scissorsLanded += 1;
      state.p1.stats.scissorsTaken += 1;
    }
    if (out.p1DodgedScissors) {
      state.p1.stats.scissorsDodged += 1;
      state.p2.stats.scissorsWhiffed += 1;
      state.p1.stats.mindReadHits += 1;
    }
    if (out.p2DodgedScissors) {
      state.p2.stats.scissorsDodged += 1;
      state.p1.stats.scissorsWhiffed += 1;
      state.p2.stats.mindReadHits += 1;
    }
    if (out.p1Defended && a2.type === "attack" && a2.cost >= 1) state.p1.stats.mindReadHits += 1;
    if (out.p2Defended && a1.type === "attack" && a1.cost >= 1) state.p2.stats.mindReadHits += 1;
    if (out.p2GuardBroken && out.p2DmgTaken > 0) {
      state.p2.stats.guardBreaksTaken += 1;
      state.p1.stats.guardBreakCaused += 1;
    }
    if (out.p1GuardBroken && out.p1DmgTaken > 0) {
      state.p1.stats.guardBreaksTaken += 1;
      state.p2.stats.guardBreakCaused += 1;
    }

    const willKo = state.p1.hp <= 0 || state.p2.hp <= 0;
    if (willKo) stopTurnTimer(true);

    const hasHeavy = a1.id === D.ACTIONS.HEAVY.id || a2.id === D.ACTIONS.HEAVY.id;
    const hasUpper = a1.id === D.ACTIONS.UPPERCUT.id || a2.id === D.ACTIONS.UPPERCUT.id;
    const hasScissors = a1.id === D.ACTIONS.SCISSORS.id || a2.id === D.ACTIONS.SCISSORS.id;
    const isScissorsFinisher =
      !out.isMutualScissors &&
      ((out.p2DmgTaken > 0 && a1.id === D.ACTIONS.SCISSORS.id && state.p2.hp <= 0) ||
        (out.p1DmgTaken > 0 && a2.id === D.ACTIONS.SCISSORS.id && state.p1.hp <= 0));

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

    // 旁白文案組裝（零 Emoji）
    const lines = [];
    if (out.isMutualScissors) {
      lines.push(D.say("mutualScissorsPinwheel", { p1: state.p1.name, p2: state.p2.name }));
    } else if (out.isClash) {
      lines.push(D.say("sameAttackClash", { move: a1.name }));
    } else if (out.p1DodgedScissors) {
      lines.push(D.say("scissorsWhiffPillar", { atk: state.p2.name, def: state.p1.name }));
    } else if (out.p2DodgedScissors) {
      lines.push(D.say("scissorsWhiffPillar", { atk: state.p1.name, def: state.p2.name }));
    } else if (a1.id === D.ACTIONS.CHARGE.id && a2.id === D.ACTIONS.CHARGE.id) {
      lines.push(D.say("mutualCharge", { p1: state.p1.name, p2: state.p2.name }));
    } else if (a1.id === D.ACTIONS.GUARD.id && a2.id === D.ACTIONS.GUARD.id) {
      lines.push(D.say("mutualGuard"));
    } else if (a1.id === D.ACTIONS.DUCK.id && a2.id === D.ACTIONS.DUCK.id) {
      lines.push(D.say("mutualDuck"));
    } else if (a1.id === D.ACTIONS.IDLE.id && a2.id === D.ACTIONS.IDLE.id) {
      lines.push(D.say("mutualIdle"));
    } else {
      if (out.p2DmgTaken > 0) {
        if (out.p2GuardBroken) lines.push(D.say("guardBreak", { atk: state.p1.name, def: state.p2.name, dmg: out.p2DmgTaken }));
        else if (out.p2ChargeBroken) lines.push(D.say("chargeBroken", { atk: state.p1.name, def: state.p2.name }));
        else if (out.p2ChargeKeptOnJab) lines.push(D.say("chargeWithJab", { atk: state.p1.name, def: state.p2.name }));
        else if (a1.id === D.ACTIONS.SCISSORS.id) lines.push(D.say("scissorsHit", { atk: state.p1.name, def: state.p2.name }));
        else if (a1.id === D.ACTIONS.UPPERCUT.id) lines.push(D.say("uppercutHit", { atk: state.p1.name, def: state.p2.name, dmg: out.p2DmgTaken }));
        else if (a1.id === D.ACTIONS.HEAVY.id) lines.push(D.say("heavyHit", { atk: state.p1.name, def: state.p2.name, dmg: out.p2DmgTaken }));
        else lines.push(D.say("jabHit", { atk: state.p1.name, def: state.p2.name, dmg: out.p2DmgTaken }));
      }
      if (out.p1DmgTaken > 0) {
        if (out.p1GuardBroken) lines.push(D.say("guardBreak", { atk: state.p2.name, def: state.p1.name, dmg: out.p1DmgTaken }));
        else if (out.p1ChargeBroken) lines.push(D.say("chargeBroken", { atk: state.p2.name, def: state.p1.name }));
        else if (out.p1ChargeKeptOnJab) lines.push(D.say("chargeWithJab", { atk: state.p2.name, def: state.p1.name }));
        else if (a2.id === D.ACTIONS.SCISSORS.id) lines.push(D.say("scissorsHit", { atk: state.p2.name, def: state.p1.name }));
        else if (a2.id === D.ACTIONS.UPPERCUT.id) lines.push(D.say("uppercutHit", { atk: state.p2.name, def: state.p1.name, dmg: out.p1DmgTaken }));
        else if (a2.id === D.ACTIONS.HEAVY.id) lines.push(D.say("heavyHit", { atk: state.p2.name, def: state.p1.name, dmg: out.p1DmgTaken }));
        else lines.push(D.say("jabHit", { atk: state.p2.name, def: state.p1.name, dmg: out.p1DmgTaken }));
      }
      if (out.p1Defended && a2.id !== D.ACTIONS.IDLE.id && a2.type === "attack" && !out.p1DodgedScissors) {
        if (a1.id === D.ACTIONS.GUARD.id) lines.push(D.say("guardBlock", { atk: state.p2.name, def: state.p1.name }));
      }
      if (out.p2Defended && a1.id !== D.ACTIONS.IDLE.id && a1.type === "attack" && !out.p2DodgedScissors) {
        if (a2.id === D.ACTIONS.GUARD.id) lines.push(D.say("guardBlock", { atk: state.p1.name, def: state.p2.name }));
      }
      if (lines.length === 0) {
        if (a1.id === D.ACTIONS.CHARGE.id) lines.push(D.say("chargeNormal", { atk: state.p1.name }));
        if (a2.id === D.ACTIONS.CHARGE.id) lines.push(D.say("chargeNormal", { atk: state.p2.name }));
        if (a1.id === D.ACTIONS.IDLE.id) lines.push(D.say("idleSingle", { def: state.p1.name }));
        if (a2.id === D.ACTIONS.IDLE.id) lines.push(D.say("idleSingle", { def: state.p2.name }));
      }
    }

    if (out.p1GuardCrackWarn) lines.push(D.say("guardCrackWarn", { def: state.p1.name }));
    if (out.p2GuardCrackWarn) lines.push(D.say("guardCrackWarn", { def: state.p2.name }));
    if (out.p1GuardBroken && out.p1DmgTaken === 0) lines.push(`${state.p1.name} 連防 3 回合手軟破防，護盾爆碎！`);
    if (out.p2GuardBroken && out.p2DmgTaken === 0) lines.push(`${state.p2.name} 連防 3 回合手軟破防，護盾爆碎！`);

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
      const victim = side === 1 ? state.p1 : state.p2;
      const c = centerOverride || (side === 1 ? preCenter1 : preCenter2);
      const dir = side === 1 ? -1 : 1;
      if (atk.id === D.ACTIONS.UPPERCUT.id || atk.id === D.ACTIONS.SCISSORS.id || isLethalHit) {
        spawnProp("mouthguard", c.x, c.y, { vx: dir * 180, vy: -240, life: 1.8 });
      }
      if (Math.random() < 0.65 || atk.id === D.ACTIONS.SCISSORS.id || isLethalHit) {
        spawnProp("tooth", c.x, c.y, { vx: dir * 140, vy: -280, life: 1.6 });
      }
      if (knockOffHeadwear(side)) {
        const hatName = D.HEADWEAR_MAP[victim.hatId]?.name || "頭飾";
        lines.push(D.say("hatKnockedOff", { def: victim.name, hat: hatName }));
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
        finishMatch(winnerSide, { isScissorsFinisher: true });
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
    state.isGameOver = true;
    stopTurnTimer(true);
    displayedHp.p1 = state.p1.hp;
    displayedHp.p2 = state.p2.hp;
    updateUI();
    updateMoveButtonStates();
    if (!isScissorsFinisher) A.playKO();

    if (winnerSide === 1) {
      setFighterPose(1, "anim-win", "win");
      enterDeadState(2, state.p2.koStyle || "fall");
      sessionLossStreak.p1 = 0;
      sessionLossStreak.p2 += 1;
    } else if (winnerSide === 2) {
      setFighterPose(2, "anim-win", "win");
      enterDeadState(1, state.p1.koStyle || "fall");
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
    if (loserSide && (loserTakenScissors || loserStreakHit)) {
      schedule(state.matchSessionId, () => tossWhiteTowel(loserSide), 260);
      towelMsg = " " + D.say("whiteTowel");
    }

    const p1Outcome = winnerSide === 1 ? "win" : winnerSide === 2 ? "lose" : "draw";
    const p2Outcome = winnerSide === 2 ? "win" : winnerSide === 1 ? "lose" : "draw";
    const p1TitleObj = D.evaluateMatchTitle(state.p1.stats, p1Outcome);
    const p2TitleObj = D.evaluateMatchTitle(state.p2.stats, p2Outcome);

    const streaks = recordMatchResult({
      mode: state.mode,
      p1Name: state.p1.name,
      p2Name: state.p2.name,
      winnerSide,
      p1Title: p1TitleObj.title,
      p2Title: p2TitleObj.title
    });

    const isDraw = winnerSide === 0;
    const winnerName = winnerSide === 1 ? state.p1.name : state.p2.name;
    const loserName = winnerSide === 1 ? state.p2.name : state.p1.name;

    // 單人模式統一顯示玩家本人戰績與稱號
    const isAiMode = state.mode === "ai";
    const playerLostToAi = isAiMode && winnerSide === 2;
    const cardTitleObj = isAiMode ? p1TitleObj : (winnerSide === 2 ? p2TitleObj : p1TitleObj);
    const cardStats = isAiMode ? state.p1.stats : (winnerSide === 2 ? state.p2.stats : state.p1.stats);
    const cardStreak = isAiMode ? streaks.p1Streak : (winnerSide === 2 ? streaks.p2Streak : streaks.p1Streak);

    logMsg(
      isDraw
        ? `<div class="action-reveal">不分勝負・和局</div><div class="commentary-line">${escHtml(D.say("drawKo", { p1: state.p1.name, p2: state.p2.name }))}</div>`
        : `<div class="action-reveal">${escHtml(winnerName)} 勝出</div><div class="commentary-line">${escHtml(D.say("winKo", { winner: winnerName, loser: loserName }) + towelMsg)}</div>`
    );

    const goFinisherBadge = $("go-finisher-badge");
    if (goFinisherBadge) goFinisherBadge.classList.toggle("hidden", !isScissorsFinisher);

    const goWinText = $("go-win-text");
    goWinText.classList.toggle("is-defeat", playerLostToAi);
    if (isDraw) {
      goWinText.textContent = "雙雙瞓低・和局！";
    } else if (playerLostToAi) {
      goWinText.textContent = `敗陣！${winnerName} 贏咗你`;
    } else {
      goWinText.textContent = `${winnerName} 勝利！`;
    }

    $("go-title-main").textContent = cardTitleObj.title;
    $("go-title-sub").textContent = isAiMode
      ? `${state.p1.name} · ${cardTitleObj.subtitle}`
      : cardTitleObj.subtitle;

    const statsGrid = $("go-stats-grid");
    const statItems = isAiMode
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
      playerLost: playerLostToAi,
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

    $("share-toast").textContent = "";
    schedule(state.matchSessionId, () => showOverlay("game-over"), isScissorsFinisher ? 350 : 820);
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

  function openLeaderboard(mode) {
    currentLbTab = mode === "ai" ? "ai" : "pvp";
    expandedFoeRow = null;
    expandedTitlesSet = new Set();
    setFormulaPopoverOpen(false);
    lockAdminMode();
    renderLeaderboard();
    showOverlay("leaderboard-modal");
  }

  function closeLeaderboard() {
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
    $("btn-open-leaderboard").addEventListener("click", () => { A.unlock(); A.playClick(); openLeaderboard(currentLbTab); });
    $("btn-open-instructions").addEventListener("click", () => { A.unlock(); A.playClick(); showOverlay("instructions"); });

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

    // 關閉彈窗按鈕（關閉龍虎榜時自動重新鎖定管理員模式）
    document.querySelectorAll("[data-close]").forEach((btn) => {
      btn.addEventListener("click", () => {
        A.playClick();
        const targetId = btn.getAttribute("data-close");
        if (targetId === "leaderboard-modal") closeLeaderboard();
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
        if ($("setup-modal").classList.contains("active")) { hideOverlay("setup-modal"); return; }
        if ($("leaderboard-modal").classList.contains("active")) { closeLeaderboard(); return; }
        if ($("instructions").classList.contains("active")) { hideOverlay("instructions"); return; }
        if ($("game-screen").classList.contains("active")) {
          if (state.isPaused) resumeGame();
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
        $("setup-modal").classList.contains("active") ||
        $("leaderboard-modal").classList.contains("active") ||
        $("instructions").classList.contains("active") ||
        !$("game-screen").classList.contains("active")
      ) {
        return;
      }
      if (state.isPaused || state.isGameOver || state.isResolving) return;

      const hit = D.KEY_MAP[String(e.key || "").toLowerCase()];
      if (hit) {
        A.unlock();
        handlePlayerInput(hit.p, hit.a);
      }
    });
  }

  function init() {
    syncAudioButtons();
    mountCrowdSvgs();
    mountMenuFighters();
    buildMoveButtons();
    buildInstructionsMoves();
    bindEvents();
  }

  init();

  window.BoxingGame = {
    computeTurnOutcome,
    recordMatchResult,
    getRankedLeaderboard,
    deletePlayerFromTab,
    clearLeaderboardTab,
    clearAllLeaderboard,
    sha256Hex,
    verifyAdminPassword,
    getState: () => state,
    _keys: { LS_LEADERBOARD_KEY, LS_SETUP_KEY }
  };
})();
