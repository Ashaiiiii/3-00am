/* ==========================================================================
   《街頭爆破：炸彈人》 — 核心遊戲引擎、實體炸彈碰撞、操控與響應式 UI
   ========================================================================== */
(function () {
  "use strict";

  const M = window.BombermanMaps;
  const R = window.BombermanRenderer;
  const AI = window.BombermanAI;
  const AudioFX = window.BombermanAudio;

  const { COLS, ROWS, TSIZE, TOP_PAD, CANVAS_W, CANVAS_H, TILE, ITEM_TYPES, SPAWNS } = M;

  const STATS_KEY = "bomberman_stats";
  const PREFS_KEY = "bomberman_prefs";

  const PLAYER_HALF = 17; // 34px hitbox = 60.7% of TSIZE (56px)
  const BOMB_HALF = TSIZE / 2 - 2; // 26px
  const BASE_SPEED = 156; // px/s (~2.78 tiles/s)
  const SPEED_STEP = 28; // px/s per speed item (max 4 levels)
  const MAX_SPEED_LEVEL = 4;
  const BOMB_FUSE = 2.5;
  const BOMB_SLIDE_SPEED = 9.5 * TSIZE; // 532 px/s
  const EXPLOSION_CORE = 0.3;
  const EXPLOSION_TOTAL = 0.55;
  const ITEM_PROTECT_TIME = 0.6;
  const MATCH_DURATION = 120.0;
  const SUDDEN_DEATH_START = 45.0;
  const SD_INTERVAL = 0.42;
  const SD_WARNING_DUR = 1.1;
  const SD_FALL_DUR = 0.22;
  const CORNER_SLIDE_MAX = TSIZE * 0.48;
  const RESULT_REVEAL_DELAY = 0.85;

  const DIR_VEC = {
    up: { dx: 0, dy: -1 },
    down: { dx: 0, dy: 1 },
    left: { dx: -1, dy: 0 },
    right: { dx: 1, dy: 0 }
  };

  // DOM References
  const canvas = document.getElementById("game-canvas");
  const ctx = canvas.getContext("2d");
  const stageWrap = document.getElementById("stage-wrap");
  const canvasFrame = document.getElementById("canvas-frame");

  const mainMenuEl = document.getElementById("main-menu");
  const pauseModalEl = document.getElementById("pause-modal");
  const helpModalEl = document.getElementById("help-modal");
  const resultModalEl = document.getElementById("result-modal");

  const hudTimerEl = document.getElementById("hud-timer");
  const hudTimerBox = document.getElementById("hud-timer-box");
  const hudModeLabel = document.getElementById("hud-mode-label");
  const hudPlayersLeft = document.getElementById("hud-players-left");
  const hudPlayersRight = document.getElementById("hud-players-right");

  const onlineSetupSection = document.getElementById("online-setup-section");
  const inputOnlineName = document.getElementById("input-online-name");
  const inputRoomCode = document.getElementById("input-room-code");
  const btnCreateRoom = document.getElementById("btn-create-room");
  const btnJoinRoom = document.getElementById("btn-join-room");
  const onlineStatusMsg = document.getElementById("online-status-msg");
  const menuActionsRow = document.getElementById("menu-actions-row");
  const btnStart = document.getElementById("btn-start");

  const onlineLobbyModal = document.getElementById("online-lobby-modal");
  const lobbyRoomTypeBadge = document.getElementById("lobby-room-type-badge");
  const lobbyConnBadge = document.getElementById("lobby-conn-badge");
  const lobbyRoomCode = document.getElementById("lobby-room-code");
  const btnCopyCode = document.getElementById("btn-copy-code");
  const btnCopyLink = document.getElementById("btn-copy-link");
  const lobbyCopyToast = document.getElementById("lobby-copy-toast");
  const lobbyPlayersGrid = document.getElementById("lobby-players-grid");
  const lobbyMapLabel = document.getElementById("lobby-map-label");
  const lobbyMapRow = document.getElementById("lobby-map-row");
  const lobbyAiToggleLabel = document.getElementById("lobby-ai-toggle-label");
  const btnLobbyFillAi = document.getElementById("btn-lobby-fill-ai");
  const lobbyFillAiState = document.getElementById("lobby-fill-ai-state");
  const lobbyAiDiffSection = document.getElementById("lobby-ai-diff-section");
  const lobbyAiDiffLabel = document.getElementById("lobby-ai-diff-label");
  const lobbyHint = document.getElementById("lobby-hint");
  const btnOnlineStart = document.getElementById("btn-online-start");
  const btnOnlineReady = document.getElementById("btn-online-ready");
  const btnLeaveRoom = document.getElementById("btn-leave-room");

  const btnPauseRestart = document.getElementById("btn-pause-restart");
  const btnPauseLeaveRoom = document.getElementById("btn-pause-leave-room");
  const btnPauseMenu = document.getElementById("btn-pause-menu");

  const resultWaitHint = document.getElementById("result-wait-hint");
  const btnRematch = document.getElementById("btn-rematch");
  const btnResultLobby = document.getElementById("btn-result-lobby");
  const btnResultLeaveRoom = document.getElementById("btn-result-leave-room");
  const btnResultMenu = document.getElementById("btn-result-menu");

  const btnAudioHud = document.getElementById("btn-audio-hud");
  const btnAudioMenu = document.getElementById("btn-audio-menu");
  const btnTouchToggle = document.getElementById("btn-touch-toggle");
  const btnPause = document.getElementById("btn-pause");

  const menuStatsEl = document.getElementById("menu-stats-line");
  const resultTitleEl = document.getElementById("result-title");
  const resultSubEl = document.getElementById("result-sub");
  const resultStatsEl = document.getElementById("result-stats-grid");

  const touchControlsEl = document.getElementById("touch-controls");
  const dpadEl = document.getElementById("virtual-dpad");
  const dpadKnobEl = document.getElementById("dpad-knob");
  const btnTouchBomb = document.getElementById("btn-touch-bomb");
  const touchBombPips = document.getElementById("touch-bomb-pips");

  // Preferences & Stats persistence
  function loadJSON(key, fallback) {
    try {
      const raw = localStorage.getItem(key);
      if (!raw) return fallback;
      const parsed = JSON.parse(raw);
      return parsed && typeof parsed === "object" ? parsed : fallback;
    } catch (_) {
      return fallback;
    }
  }

  function saveJSON(key, obj) {
    try {
      localStorage.setItem(key, JSON.stringify(obj));
    } catch (_) {}
  }

  const defaultPrefs = {
    mode: "ai",
    difficulty: "advanced",
    mapId: "classic",
    touchMode: "auto", // "auto" | "on" | "off"
    roomType: "1v1" // "1v1" | "ffa"
  };
  let prefs = Object.assign({}, defaultPrefs, loadJSON(PREFS_KEY, {}));
  if (!["ai", "local", "online"].includes(prefs.mode)) prefs.mode = "ai";
  if (!["rookie", "advanced", "master"].includes(prefs.difficulty)) prefs.difficulty = "advanced";
  if (!M.MAPS.some((m) => m.id === prefs.mapId)) prefs.mapId = "classic";
  if (!["auto", "on", "off"].includes(prefs.touchMode)) prefs.touchMode = "auto";
  if (!["1v1", "ffa"].includes(prefs.roomType)) prefs.roomType = "1v1";

  const defaultStats = {
    ai: {
      rookie: { wins: 0, losses: 0, draws: 0 },
      advanced: { wins: 0, losses: 0, draws: 0 },
      master: { wins: 0, losses: 0, draws: 0 }
    },
    pvp: { p1Wins: 0, p2Wins: 0, draws: 0 },
    currentStreak: 0,
    bestStreak: 0,
    bricksBroken: 0
  };

  function loadStats() {
    const s = loadJSON(STATS_KEY, {});
    return {
      ai: {
        rookie: Object.assign({ wins: 0, losses: 0, draws: 0 }, s.ai && s.ai.rookie),
        advanced: Object.assign({ wins: 0, losses: 0, draws: 0 }, s.ai && s.ai.advanced),
        master: Object.assign({ wins: 0, losses: 0, draws: 0 }, s.ai && s.ai.master)
      },
      pvp: Object.assign({ p1Wins: 0, p2Wins: 0, draws: 0 }, s.pvp),
      currentStreak: Number(s.currentStreak) || 0,
      bestStreak: Number(s.bestStreak) || 0,
      bricksBroken: Number(s.bricksBroken) || 0
    };
  }
  let stats = loadStats();

  // Game State
  let state = {
    scene: "MENU", // MENU | COUNTDOWN | PLAYING | PAUSED | RESULT
    mode: prefs.mode,
    difficulty: prefs.difficulty,
    mapId: prefs.mapId,
    mapDef: M.getMapById(prefs.mapId),
    localSlotId: null,
    grid: [],
    brickVariants: [],
    players: [],
    bombs: [],
    explosions: [],
    items: [],
    particles: [],
    popups: [],
    scorches: [],
    sdSpiral: [],
    sdIndex: 0,
    sdTimer: 0,
    sdWarnings: [],
    fallingBlocks: [],
    suddenDeathActive: false,
    matchTime: MATCH_DURATION,
    countdownTimer: 0,
    countdownStage: 0,
    resultRevealTimer: 0,
    resultRecorded: false,
    winnerId: null,
    winReason: "",
    bricksBySlot: { P1: 0, P2: 0, P3: 0, P4: 0, AI: 0 },
    p1BricksBroken: 0,
    p2BricksBroken: 0,
    aiBricksBroken: 0,
    matchBricksTotal: 0,
    maxChain: 0,
    shakeMag: 0,
    animTime: 0,
    banner: null
  };

  // Online room runtime context (Host-authoritative over Firebase RTDB)
  const onlineCtx = {
    active: false,
    isHost: false,
    roomCode: null,
    localSlotId: null,
    mapSeed: 1,
    roomData: null,
    remoteInputs: {},
    lastBombSeqBySlot: { P1: 0, P2: 0, P3: 0, P4: 0 },
    nextEventId: 0,
    pendingEvents: [],
    lastSnapSentAt: 0,
    lastAppliedEventId: 0,
    lastRoundNum: 0,
    clientBombSeq: 0,
    hostDisconnectShown: false
  };

  // Input state (Last-Key Priority via dirStacks)
  const dirStacks = { P1: [], P2: [], P3: [], P4: [] };
  const touchDirState = { active: false, pointerId: null, touchId: null, dir: null };
  let bombTouchPointerId = null;
  let lastHudSignature = "";
  let helpReturnScene = "MENU";
  let lastTs = 0;

  function isTouchDevice() {
    return (
      window.matchMedia("(pointer: coarse)").matches ||
      navigator.maxTouchPoints > 0 ||
      "ontouchstart" in window
    );
  }

  function shouldShowTouchControls() {
    if (prefs.touchMode === "on") return true;
    if (prefs.touchMode === "off") return false;
    return isTouchDevice();
  }

  function updateTouchVisibility() {
    const show = shouldShowTouchControls() && state.scene !== "MENU";
    touchControlsEl.classList.toggle("is-visible", show);
    document.body.classList.toggle("touch-controls-active", show);
    const labelMap = {
      auto: "觸控:自動",
      on: "觸控:開",
      off: "觸控:關"
    };
    btnTouchToggle.querySelector(".btn-text").textContent = labelMap[prefs.touchMode];
    btnTouchToggle.classList.toggle("is-active", shouldShowTouchControls());
    resizeCanvas();
    requestAnimationFrame(resizeCanvas);
  }

  function updateAudioButtons() {
    const muted = AudioFX.isMuted();
    [btnAudioHud, btnAudioMenu].forEach((btn) => {
      if (!btn) return;
      btn.classList.toggle("is-muted", muted);
      btn.setAttribute("aria-label", muted ? "開啟音效" : "靜音");
      const txt = btn.querySelector(".btn-text");
      if (txt) txt.textContent = muted ? "靜音" : "音效";
    });
  }

  // DPR-aware responsive canvas fitting exact 840x740 aspect ratio without clipping
  function resizeCanvas() {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.round(CANVAS_W * dpr);
    canvas.height = Math.round(CANVAS_H * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    if (!stageWrap || !canvasFrame) return;

    const topHud = document.querySelector(".top-hud");
    const hudH = topHud ? topHud.getBoundingClientRect().height : 58;
    const isDockedTouch =
      touchControlsEl.classList.contains("is-visible") &&
      window.getComputedStyle(touchControlsEl).position === "static";
    const dockH = isDockedTouch ? touchControlsEl.getBoundingClientRect().height : 0;

    const stageStyle = window.getComputedStyle(stageWrap);
    const padX =
      (parseFloat(stageStyle.paddingLeft) || 0) +
      (parseFloat(stageStyle.paddingRight) || 0);
    const padY =
      (parseFloat(stageStyle.paddingTop) || 0) +
      (parseFloat(stageStyle.paddingBottom) || 0);

    // Account for canvasFrame 3px border on each side + safety buffer
    const borderPx = 6;
    const vw = document.documentElement.clientWidth || window.innerWidth;
    const vh = window.visualViewport ? window.visualViewport.height : window.innerHeight;

    const availW = Math.max(220, vw - padX - borderPx - 4);
    const availH = Math.max(194, vh - hudH - dockH - padY - borderPx - 4);
    const aspect = CANVAS_W / CANVAS_H;

    let displayW = availW;
    let displayH = displayW / aspect;
    if (displayH > availH) {
      displayH = availH;
      displayW = displayH * aspect;
    }

    canvasFrame.style.width = `${Math.floor(displayW)}px`;
    canvasFrame.style.height = `${Math.floor(displayH)}px`;
  }

  // Entity Factories
  function createCharacter(id, label, gx, gy, isAI, aiDifficulty) {
    return {
      id,
      label,
      isAI,
      aiDifficulty: aiDifficulty || "advanced",
      gx,
      gy,
      x: gx * TSIZE + TSIZE / 2,
      y: TOP_PAD + gy * TSIZE + TSIZE / 2,
      vx: 0,
      vy: 0,
      facing: id === "P1" ? "down" : "up",
      facingX: 0,
      facingY: id === "P1" ? 1 : -1,
      walkPhase: 0,
      lives: 3,
      maxBombs: 1,
      curBombs: 0,
      power: 2,
      speedLevel: 0,
      speed: isAI
        ? BASE_SPEED * AI.getConfig(aiDifficulty).speedMult
        : BASE_SPEED,
      canKick: false,
      hasShield: false,
      invinc: 0,
      hitFlashTimer: 0,
      placeSquash: 0,
      kickAnim: 0,
      knockVx: 0,
      knockVy: 0,
      dead: false,
      deathCause: null,
      killedBy: null,
      targetCell: null,
      aiThinkTimer: 0.15,
      stuckTimer: 0,
      lastCheckX: gx * TSIZE + TSIZE / 2,
      lastCheckY: TOP_PAD + gy * TSIZE + TSIZE / 2
    };
  }

  function worldToGridX(x) {
    return Math.max(0, Math.min(COLS - 1, Math.floor(x / TSIZE)));
  }

  function worldToGridY(y) {
    return Math.max(0, Math.min(ROWS - 1, Math.floor((y - TOP_PAD) / TSIZE)));
  }

  function boxOverlaps(ax, ay, aHalf, bx, by, bHalf) {
    return (
      Math.abs(ax - bx) < aHalf + bHalf &&
      Math.abs(ay - by) < aHalf + bHalf
    );
  }

  function isSolidTile(gx, gy) {
    if (gx < 0 || gx >= COLS || gy < 0 || gy >= ROWS) return true;
    const t = state.grid[gy][gx];
    return t === TILE.WALL || t === TILE.BRICK || t === TILE.IRON;
  }

  function findBombAtTile(gx, gy, excludeBomb) {
    for (let i = 0; i < state.bombs.length; i++) {
      const b = state.bombs[i];
      if (b === excludeBomb || b.exploded) continue;
      if (b.gx === gx && b.gy === gy) return b;
    }
    return null;
  }

  function isPointBlockedForActor(px, py, actor) {
    const gx = Math.floor(px / TSIZE);
    const gy = Math.floor((py - TOP_PAD) / TSIZE);
    if (isSolidTile(gx, gy)) return { type: "terrain", gx, gy };

    for (let i = 0; i < state.bombs.length; i++) {
      const b = state.bombs[i];
      if (b.exploded) continue;
      if (b.passThroughIds.has(actor.id)) continue;
      if (Math.abs(px - b.x) < BOMB_HALF && Math.abs(py - b.y) < BOMB_HALF) {
        return { type: "bomb", bomb: b };
      }
    }
    return null;
  }

  function isBlockedForActor(nx, ny, actor) {
    // Check 4 corners of collision box against solid terrain
    const corners = [
      [nx - PLAYER_HALF, ny - PLAYER_HALF],
      [nx + PLAYER_HALF, ny - PLAYER_HALF],
      [nx - PLAYER_HALF, ny + PLAYER_HALF],
      [nx + PLAYER_HALF, ny + PLAYER_HALF]
    ];
    for (let i = 0; i < corners.length; i++) {
      const gx = Math.floor(corners[i][0] / TSIZE);
      const gy = Math.floor((corners[i][1] - TOP_PAD) / TSIZE);
      if (isSolidTile(gx, gy)) return { type: "terrain", gx, gy };
    }

    // Check solid bomb collision (unless actor is still inside passThroughIds)
    for (let i = 0; i < state.bombs.length; i++) {
      const b = state.bombs[i];
      if (b.exploded) continue;
      if (b.passThroughIds.has(actor.id)) continue;
      if (boxOverlaps(nx, ny, PLAYER_HALF, b.x, b.y, BOMB_HALF)) {
        return { type: "bomb", bomb: b };
      }
    }
    return null;
  }

  function tryKickBomb(actor, bomb, moveDx, moveDy) {
    if (!actor.canKick || bomb.sliding || bomb.exploded) return false;
    // Choose dominant cardinal push axis
    let dx = 0;
    let dy = 0;
    if (Math.abs(moveDx) >= Math.abs(moveDy)) {
      dx = Math.sign(moveDx);
    } else {
      dy = Math.sign(moveDy);
    }
    if (dx === 0 && dy === 0) return false;

    // Require decent alignment along the push axis so accidental brushes don't misfire kicks
    if (dx !== 0 && Math.abs(actor.y - bomb.y) > TSIZE * 0.44) return false;
    if (dy !== 0 && Math.abs(actor.x - bomb.x) > TSIZE * 0.44) return false;

    // Check tile directly behind bomb
    const nx = bomb.gx + dx;
    const ny = bomb.gy + dy;
    if (isSolidTile(nx, ny)) return false;
    if (findBombAtTile(nx, ny, bomb)) return false;
    const ncx = nx * TSIZE + TSIZE / 2;
    const ncy = TOP_PAD + ny * TSIZE + TSIZE / 2;
    const playerBlocking = state.players.some(
      (p) => !p.dead && boxOverlaps(p.x, p.y, PLAYER_HALF, ncx, ncy, BOMB_HALF * 0.85)
    );
    if (playerBlocking) return false;

    bomb.sliding = true;
    bomb.slideDx = dx;
    bomb.slideDy = dy;
    bomb.slideSpeed = BOMB_SLIDE_SPEED;
    // Kick sender is no longer overlapping anyway, ensure clean solid state
    bomb.passThroughIds.delete(actor.id);
    actor.kickAnim = 0.16;
    AudioFX.playKick();
    spawnDustBurst(bomb.x, bomb.y + 10, 6);
    pushNetEvent({ t: "kick", x: Math.round(bomb.x * 10) / 10, y: Math.round(bomb.y * 10) / 10 });
    return true;
  }

  // Authentic single-corner push (horizontal movement blocked on exactly one vertical corner)
  function tryCornerSlideX(actor, stepX) {
    const dirX = Math.sign(stepX);
    if (dirX === 0) return false;
    const leadX = actor.x + stepX + dirX * PLAYER_HALF;
    const topHit = isPointBlockedForActor(leadX, actor.y - PLAYER_HALF, actor);
    const botHit = isPointBlockedForActor(leadX, actor.y + PLAYER_HALF, actor);

    if (!topHit && botHit) {
      const boundaryY =
        botHit.type === "bomb"
          ? botHit.bomb.y - BOMB_HALF
          : TOP_PAD + botHit.gy * TSIZE;
      const pushNeeded = actor.y + PLAYER_HALF - boundaryY;
      if (pushNeeded > 0 && pushNeeded <= CORNER_SLIDE_MAX) {
        const slideStep = Math.min(Math.abs(stepX), pushNeeded + 0.5);
        if (!isBlockedForActor(actor.x, actor.y - slideStep, actor)) {
          actor.y -= slideStep;
          if (!isBlockedForActor(actor.x + stepX, actor.y, actor)) {
            actor.x += stepX;
          }
          return true;
        }
      }
    } else if (topHit && !botHit) {
      const boundaryY =
        topHit.type === "bomb"
          ? topHit.bomb.y + BOMB_HALF
          : TOP_PAD + (topHit.gy + 1) * TSIZE;
      const pushNeeded = boundaryY - (actor.y - PLAYER_HALF);
      if (pushNeeded > 0 && pushNeeded <= CORNER_SLIDE_MAX) {
        const slideStep = Math.min(Math.abs(stepX), pushNeeded + 0.5);
        if (!isBlockedForActor(actor.x, actor.y + slideStep, actor)) {
          actor.y += slideStep;
          if (!isBlockedForActor(actor.x + stepX, actor.y, actor)) {
            actor.x += stepX;
          }
          return true;
        }
      }
    }
    return false;
  }

  // Authentic single-corner push (vertical movement blocked on exactly one horizontal corner)
  function tryCornerSlideY(actor, stepY) {
    const dirY = Math.sign(stepY);
    if (dirY === 0) return false;
    const leadY = actor.y + stepY + dirY * PLAYER_HALF;
    const leftHit = isPointBlockedForActor(actor.x - PLAYER_HALF, leadY, actor);
    const rightHit = isPointBlockedForActor(actor.x + PLAYER_HALF, leadY, actor);

    if (!leftHit && rightHit) {
      const boundaryX =
        rightHit.type === "bomb"
          ? rightHit.bomb.x - BOMB_HALF
          : rightHit.gx * TSIZE;
      const pushNeeded = actor.x + PLAYER_HALF - boundaryX;
      if (pushNeeded > 0 && pushNeeded <= CORNER_SLIDE_MAX) {
        const slideStep = Math.min(Math.abs(stepY), pushNeeded + 0.5);
        if (!isBlockedForActor(actor.x - slideStep, actor.y, actor)) {
          actor.x -= slideStep;
          if (!isBlockedForActor(actor.x, actor.y + stepY, actor)) {
            actor.y += stepY;
          }
          return true;
        }
      }
    } else if (leftHit && !rightHit) {
      const boundaryX =
        leftHit.type === "bomb"
          ? leftHit.bomb.x + BOMB_HALF
          : (leftHit.gx + 1) * TSIZE;
      const pushNeeded = boundaryX - (actor.x - PLAYER_HALF);
      if (pushNeeded > 0 && pushNeeded <= CORNER_SLIDE_MAX) {
        const slideStep = Math.min(Math.abs(stepY), pushNeeded + 0.5);
        if (!isBlockedForActor(actor.x + slideStep, actor.y, actor)) {
          actor.x += slideStep;
          if (!isBlockedForActor(actor.x, actor.y + stepY, actor)) {
            actor.y += stepY;
          }
          return true;
        }
      }
    }
    return false;
  }

  function moveActor(actor, inputDx, inputDy, dt) {
    if (actor.dead) return;
    actor.vx = inputDx;
    actor.vy = inputDy;

    if (Math.abs(inputDx) > 0.01 || Math.abs(inputDy) > 0.01) {
      if (Math.abs(inputDx) >= Math.abs(inputDy)) {
        actor.facing = inputDx > 0 ? "right" : "left";
        actor.facingX = Math.sign(inputDx);
        actor.facingY = 0;
      } else {
        actor.facing = inputDy > 0 ? "down" : "up";
        actor.facingX = 0;
        actor.facingY = Math.sign(inputDy);
      }
      actor.walkPhase += dt * (11 + actor.speedLevel * 1.6);
    }

    const stepX = inputDx * actor.speed * dt;
    const stepY = inputDy * actor.speed * dt;

    // Horizontal move + corner sliding + bomb kick
    if (stepX !== 0) {
      const hitX = isBlockedForActor(actor.x + stepX, actor.y, actor);
      if (!hitX) {
        actor.x += stepX;
      } else if (hitX.type === "bomb") {
        const kicked = tryKickBomb(actor, hitX.bomb, stepX, 0);
        if (!kicked && inputDy === 0) tryCornerSlideX(actor, stepX);
      } else if (inputDy === 0) {
        tryCornerSlideX(actor, stepX);
      }
    }

    // Vertical move + corner sliding + bomb kick
    if (stepY !== 0) {
      const hitY = isBlockedForActor(actor.x, actor.y + stepY, actor);
      if (!hitY) {
        actor.y += stepY;
      } else if (hitY.type === "bomb") {
        const kicked = tryKickBomb(actor, hitY.bomb, 0, stepY);
        if (!kicked && inputDx === 0) tryCornerSlideY(actor, stepY);
      } else if (inputDx === 0) {
        tryCornerSlideY(actor, stepY);
      }
    }

    actor.gx = worldToGridX(actor.x);
    actor.gy = worldToGridY(actor.y);
  }

  function updateBombPassThroughs() {
    for (let i = 0; i < state.bombs.length; i++) {
      const b = state.bombs[i];
      if (b.passThroughIds.size === 0) continue;
      for (let j = 0; j < state.players.length; j++) {
        const p = state.players[j];
        if (!b.passThroughIds.has(p.id)) continue;
        if (p.dead || !boxOverlaps(p.x, p.y, PLAYER_HALF, b.x, b.y, BOMB_HALF)) {
          b.passThroughIds.delete(p.id);
        }
      }
    }
  }

  function placeBomb(actor) {
    if (actor.dead || state.scene !== "PLAYING") return false;
    if (actor.curBombs >= actor.maxBombs) return false;
    const gx = worldToGridX(actor.x);
    const gy = worldToGridY(actor.y);
    if (isSolidTile(gx, gy)) return false;
    if (findBombAtTile(gx, gy)) return false;

    const bx = gx * TSIZE + TSIZE / 2;
    const by = TOP_PAD + gy * TSIZE + TSIZE / 2;
    const passThroughIds = new Set();

    // Any alive character overlapping this bomb at drop time may walk out cleanly
    for (let i = 0; i < state.players.length; i++) {
      const p = state.players[i];
      if (!p.dead && boxOverlaps(p.x, p.y, PLAYER_HALF, bx, by, BOMB_HALF)) {
        passThroughIds.add(p.id);
      }
    }

    state.bombs.push({
      gx,
      gy,
      x: bx,
      y: by,
      owner: actor,
      ownerId: actor.id,
      power: actor.power,
      timer: BOMB_FUSE,
      maxTimer: BOMB_FUSE,
      exploded: false,
      chainLevel: 0,
      passThroughIds,
      sliding: false,
      slideDx: 0,
      slideDy: 0,
      slideSpeed: BOMB_SLIDE_SPEED,
      sparkAccum: 0,
      seed: Math.random() * 10
    });

    actor.curBombs++;
    actor.placeSquash = 1.0;
    AudioFX.playPlaceBomb();
    spawnDustBurst(bx, by + 12, 4);
    pushNetEvent({ t: "place", x: Math.round(bx * 10) / 10, y: Math.round(by * 10) / 10 });
    maybePublishSnapshot(true);
    return true;
  }

  function rollItemDrop() {
    // 46% drop chance across 6 tactical items
    const r = Math.random();
    if (r >= 0.46) return null;
    const table = [
      { type: ITEM_TYPES.BOMB, w: 0.24 },
      { type: ITEM_TYPES.POWER, w: 0.24 },
      { type: ITEM_TYPES.SPEED, w: 0.16 },
      { type: ITEM_TYPES.KICK, w: 0.16 },
      { type: ITEM_TYPES.SHIELD, w: 0.12 },
      { type: ITEM_TYPES.HEAL, w: 0.08 }
    ];
    let acc = 0;
    const pick = Math.random();
    for (let i = 0; i < table.length; i++) {
      acc += table[i].w;
      if (pick <= acc) return table[i].type;
    }
    return ITEM_TYPES.BOMB;
  }

  function createExplosion(gx, gy, power, chainLevel, ownerId) {
    const cells = [{ x: gx, y: gy }];
    const arms = [];
    const dirs = [
      [0, -1],
      [0, 1],
      [-1, 0],
      [1, 0]
    ];
    let brokeBrick = false;

    for (let d = 0; d < dirs.length; d++) {
      const [dx, dy] = dirs[d];
      let armLen = 0;
      for (let i = 1; i <= power; i++) {
        const nx = gx + dx * i;
        const ny = gy + dy * i;
        if (nx < 0 || nx >= COLS || ny < 0 || ny >= ROWS) break;
        const tile = state.grid[ny][nx];
        if (tile === TILE.WALL || tile === TILE.IRON) break;

        cells.push({ x: nx, y: ny });
        armLen = i;

        if (tile === TILE.BRICK) {
          state.grid[ny][nx] = TILE.EMPTY;
          state.matchBricksTotal++;
          if (ownerId) {
            state.bricksBySlot[ownerId] = (state.bricksBySlot[ownerId] || 0) + 1;
          }
          if (ownerId === "P1") state.p1BricksBroken++;
          else if (ownerId === "P2") state.p2BricksBroken++;
          else if (ownerId === "AI") state.aiBricksBroken++;
          brokeBrick = true;
          spawnBrickShards(nx, ny);
          pushNetEvent({ t: "brick", gx: nx, gy: ny });

          const dropped = rollItemDrop();
          if (dropped) {
            state.items.push({
              gx: nx,
              gy: ny,
              type: dropped,
              protectTimer: ITEM_PROTECT_TIME
            });
          }
          break;
        }
      }
      arms.push({ dx, dy, len: armLen });
    }

    // Leave fading scorch decals on floor
    for (let i = 0; i < cells.length; i++) {
      const c = cells[i];
      const existing = state.scorches.find((s) => s.x === c.x && s.y === c.y);
      if (existing) {
        existing.life = existing.maxLife;
      } else {
        state.scorches.push({ x: c.x, y: c.y, life: 7.0, maxLife: 7.0 });
      }
    }

    state.explosions.push({
      gx,
      gy,
      cells,
      arms,
      ownerId: ownerId || null,
      chainLevel,
      elapsed: 0,
      coreDuration: EXPLOSION_CORE,
      totalDuration: EXPLOSION_TOTAL
    });

    state.maxChain = Math.max(state.maxChain, chainLevel + 1);
    // Escalating screen shake & audio pitch on chain explosions
    const shakeBoost = Math.min(18, 6.5 + chainLevel * 3.0 + power * 0.55);
    state.shakeMag = Math.max(state.shakeMag, shakeBoost);
    AudioFX.playExplosion(chainLevel, power);
    if (brokeBrick) AudioFX.playBrickBreak();

    spawnExplosionSparks(gx, gy, cells);
    pushNetEvent({ t: "exp", gx, gy, chain: chainLevel, pwr: power, broke: brokeBrick, cells });
    maybePublishSnapshot(true);
  }

  function detonateBomb(bomb) {
    if (bomb.exploded) return;
    bomb.exploded = true;
    if (bomb.owner) {
      bomb.owner.curBombs = Math.max(0, bomb.owner.curBombs - 1);
    }
    createExplosion(bomb.gx, bomb.gy, bomb.power, bomb.chainLevel || 0, bomb.ownerId);
  }

  function isTileInActiveCoreFlame(gx, gy) {
    for (let i = 0; i < state.explosions.length; i++) {
      const ex = state.explosions[i];
      if (ex.elapsed >= ex.coreDuration) continue;
      if (ex.cells.some((c) => c.x === gx && c.y === gy)) return true;
    }
    return false;
  }

  function applyExplosionHit(p, exCenterX, exCenterY, attackerId) {
    if (p.dead) return;

    if (p.hasShield) {
      p.hasShield = false;
      p.invinc = 1.05;
      p.hitFlashTimer = 0.14;
      AudioFX.playShieldBreak();
      spawnPopup(p.x, p.y - 26, "護盾格擋!", "#67e8f9");
      spawnShieldShatter(p.x, p.y);
      pushNetEvent({ t: "shield", x: Math.round(p.x * 10) / 10, y: Math.round(p.y * 10) / 10 });
      return;
    }

    if (p.invinc > 0) return;

    p.lives--;
    p.hitFlashTimer = 0.18;
    AudioFX.playPlayerHit();

    // Brief knockback impulse away from blast center
    const dx = p.x - exCenterX;
    const dy = p.y - exCenterY;
    const len = Math.hypot(dx, dy) || 1;
    p.knockVx = (dx / len) * 140;
    p.knockVy = (dy / len) * 140;
    state.shakeMag = Math.max(state.shakeMag, 11);

    if (p.lives <= 0) {
      p.dead = true;
      p.invinc = 0;
      p.killedBy = attackerId || null;
      p.deathCause = attackerId === p.id ? "self_bomb" : "enemy_bomb";
      spawnPopup(p.x, p.y - 28, "KO!", "#f87171");
      spawnConfettiOrSparks(p.x, p.y, "#f87171", 16);
      pushNetEvent({ t: "ko", x: Math.round(p.x * 10) / 10, y: Math.round(p.y * 10) / 10, txt: "KO!" });
    } else {
      p.invinc = 1.8;
      spawnPopup(p.x, p.y - 26, "-1 HP", "#fca5a5");
      pushNetEvent({ t: "hit", x: Math.round(p.x * 10) / 10, y: Math.round(p.y * 10) / 10 });
    }
  }

  function checkItemPickups(p) {
    if (p.dead) return;
    for (let i = state.items.length - 1; i >= 0; i--) {
      const it = state.items[i];
      if (it.gx === p.gx && it.gy === p.gy) {
        let text = "";
        let color = "#fef08a";
        if (it.type === ITEM_TYPES.BOMB) {
          p.maxBombs = Math.min(p.maxBombs + 1, 8);
          text = "+1 炸彈";
          color = "#7dd3fc";
        } else if (it.type === ITEM_TYPES.POWER) {
          p.power = Math.min(p.power + 1, 8);
          text = "火力 +1";
          color = "#fdba74";
        } else if (it.type === ITEM_TYPES.SPEED) {
          p.speedLevel = Math.min(p.speedLevel + 1, MAX_SPEED_LEVEL);
          const mult = p.isAI ? AI.getConfig(p.aiDifficulty).speedMult : 1;
          p.speed = (BASE_SPEED + p.speedLevel * SPEED_STEP) * mult;
          text = p.speedLevel >= MAX_SPEED_LEVEL ? "極速!" : "速度 +";
          color = "#fef08a";
        } else if (it.type === ITEM_TYPES.HEAL) {
          if (p.lives < 3) {
            p.lives++;
            text = "+1 生命";
          } else {
            text = "生命已滿";
          }
          color = "#fda4af";
        } else if (it.type === ITEM_TYPES.KICK) {
          p.canKick = true;
          text = "踢彈解鎖!";
          color = "#86efac";
        } else if (it.type === ITEM_TYPES.SHIELD) {
          p.hasShield = true; // Does not stack
          text = "護盾啟動!";
          color = "#67e8f9";
        }

        AudioFX.playItemPickup(it.type);
        spawnPopup(p.x, p.y - 24, text, color);
        const rx = it.gx * TSIZE + TSIZE / 2;
        const ry = TOP_PAD + it.gy * TSIZE + TSIZE / 2;
        spawnRing(rx, ry, color);
        pushNetEvent({ t: "pickup", item: it.type, x: Math.round(rx * 10) / 10, y: Math.round(ry * 10) / 10, txt: text, col: color });
        state.items.splice(i, 1);
      }
    }
  }

  // Particle Helpers
  function spawnDustBurst(x, y, count) {
    for (let i = 0; i < count; i++) {
      const ang = Math.random() * Math.PI * 2;
      const spd = 25 + Math.random() * 55;
      state.particles.push({
        x,
        y,
        z: 2,
        vx: Math.cos(ang) * spd,
        vy: Math.sin(ang) * spd,
        vz: 20 + Math.random() * 25,
        size: 3 + Math.random() * 3,
        color: "#d6d3d1",
        life: 0.25 + Math.random() * 0.16,
        maxLife: 0.41,
        fade: true,
        shrink: true
      });
    }
  }

  function spawnBrickShards(gx, gy) {
    const cx = gx * TSIZE + TSIZE / 2;
    const cy = TOP_PAD + gy * TSIZE + TSIZE / 2;
    const pal = state.mapDef.palette;
    for (let i = 0; i < 11; i++) {
      const ang = Math.random() * Math.PI * 2;
      const spd = 55 + Math.random() * 145;
      state.particles.push({
        shape: "shard",
        x: cx + (Math.random() - 0.5) * 18,
        y: cy + (Math.random() - 0.5) * 18,
        z: 8 + Math.random() * 10,
        vx: Math.cos(ang) * spd,
        vy: Math.sin(ang) * spd * 0.75,
        vz: 95 + Math.random() * 120,
        gravity: 480,
        rot: Math.random() * Math.PI,
        vrot: (Math.random() - 0.5) * 14,
        size: 6 + Math.random() * 6,
        color: i % 2 === 0 ? pal.brickTop : pal.brickFront,
        life: 0.55 + Math.random() * 0.25,
        maxLife: 0.8,
        fade: true
      });
    }
  }

  function spawnExplosionSparks(gx, gy, cells) {
    const cx = gx * TSIZE + TSIZE / 2;
    const cy = TOP_PAD + gy * TSIZE + TSIZE / 2;
    spawnRing(cx, cy, "#fde047");
    const count = Math.min(24, 6 + cells.length * 3);
    for (let i = 0; i < count; i++) {
      const cell = cells[Math.floor(Math.random() * cells.length)];
      const px = cell.x * TSIZE + TSIZE / 2 + (Math.random() - 0.5) * 20;
      const py = TOP_PAD + cell.y * TSIZE + TSIZE / 2 + (Math.random() - 0.5) * 20;
      const ang = Math.random() * Math.PI * 2;
      const spd = 40 + Math.random() * 130;
      state.particles.push({
        x: px,
        y: py,
        z: 6,
        vx: Math.cos(ang) * spd,
        vy: Math.sin(ang) * spd,
        vz: 45 + Math.random() * 90,
        gravity: 220,
        size: 2.5 + Math.random() * 2.5,
        color: i % 3 === 0 ? "#fef9c3" : i % 3 === 1 ? "#fb923c" : "#ef4444",
        life: 0.28 + Math.random() * 0.22,
        maxLife: 0.5,
        fade: true,
        shrink: true
      });
    }
  }

  function spawnShieldShatter(x, y) {
    spawnRing(x, y, "#22d3ee");
    for (let i = 0; i < 14; i++) {
      const ang = (Math.PI * 2 * i) / 14 + Math.random() * 0.2;
      const spd = 85 + Math.random() * 80;
      state.particles.push({
        shape: "shard",
        x,
        y,
        z: 10,
        vx: Math.cos(ang) * spd,
        vy: Math.sin(ang) * spd,
        vz: 50 + Math.random() * 50,
        gravity: 240,
        rot: ang,
        vrot: 10,
        size: 7,
        color: i % 2 === 0 ? "#a5f3fc" : "#06b6d4",
        life: 0.45 + Math.random() * 0.15,
        maxLife: 0.6,
        fade: true
      });
    }
  }

  function spawnConfettiOrSparks(x, y, mainColor, count) {
    const palette = [mainColor, "#fde047", "#38bdf8", "#f8fafc", "#fb923c"];
    for (let i = 0; i < count; i++) {
      const ang = Math.random() * Math.PI * 2;
      const spd = 70 + Math.random() * 160;
      state.particles.push({
        shape: "shard",
        x,
        y,
        z: 12,
        vx: Math.cos(ang) * spd,
        vy: Math.sin(ang) * spd * 0.8,
        vz: 110 + Math.random() * 110,
        gravity: 340,
        rot: Math.random() * Math.PI,
        vrot: (Math.random() - 0.5) * 16,
        size: 7,
        color: palette[i % palette.length],
        life: 0.8 + Math.random() * 0.5,
        maxLife: 1.3,
        fade: true
      });
    }
  }

  function spawnRing(x, y, color) {
    state.particles.push({
      shape: "ring",
      x,
      y,
      z: 4,
      vx: 0,
      vy: 0,
      vz: 0,
      size: 14,
      color,
      life: 0.3,
      maxLife: 0.3,
      fade: true
    });
  }

  function spawnPopup(x, y, text, color) {
    state.popups.push({
      x,
      y,
      text,
      color,
      life: 0.95,
      maxLife: 0.95
    });
  }

  // Updates
  function updateParticlesAndEffects(dt) {
    state.animTime += dt;
    state.shakeMag = Math.max(0, state.shakeMag - dt * 42);

    if (state.banner) {
      state.banner.timer -= dt;
      if (state.banner.timer <= 0) state.banner = null;
    }

    for (let i = state.particles.length - 1; i >= 0; i--) {
      const pt = state.particles[i];
      pt.life -= dt;
      if (pt.life <= 0) {
        state.particles.splice(i, 1);
        continue;
      }
      pt.x += (pt.vx || 0) * dt;
      pt.y += (pt.vy || 0) * dt;
      if (pt.gravity) {
        pt.vz -= pt.gravity * dt;
        pt.z += pt.vz * dt;
        if (pt.z < 0) {
          pt.z = 0;
          pt.vz = -pt.vz * 0.42;
          pt.vx *= 0.72;
          pt.vy *= 0.72;
        }
      } else {
        pt.z += (pt.vz || 0) * dt;
      }
      if (pt.vrot) pt.rot += pt.vrot * dt;
    }

    for (let i = state.popups.length - 1; i >= 0; i--) {
      const pop = state.popups[i];
      pop.life -= dt;
      pop.y -= dt * 34;
      if (pop.life <= 0) state.popups.splice(i, 1);
    }

    for (let i = state.scorches.length - 1; i >= 0; i--) {
      state.scorches[i].life -= dt;
      if (state.scorches[i].life <= 0) state.scorches.splice(i, 1);
    }
  }

  function updateExplosionsVisualOnly(dt) {
    for (let i = state.explosions.length - 1; i >= 0; i--) {
      const ex = state.explosions[i];
      ex.elapsed += dt;
      if (ex.elapsed >= ex.totalDuration) {
        state.explosions.splice(i, 1);
      }
    }
  }

  function updateBombs(dt) {
    for (let i = state.bombs.length - 1; i >= 0; i--) {
      const b = state.bombs[i];
      if (b.exploded) {
        state.bombs.splice(i, 1);
        continue;
      }

      // Fuse countdown
      b.timer -= dt;
      b.sparkAccum += dt;
      if (b.sparkAccum >= (b.timer <= 0.85 ? 0.05 : 0.11)) {
        b.sparkAccum = 0;
        const fuseLen = 0.25 + Math.max(0, b.timer / b.maxTimer) * 0.75;
        state.particles.push({
          x: b.x + 3 + 12 * fuseLen,
          y: b.y - 20 - 11 * fuseLen,
          z: 0,
          vx: (Math.random() - 0.5) * 65,
          vy: -25 - Math.random() * 45,
          vz: 0,
          size: b.timer <= 0.85 ? 2.8 : 2.1,
          color: Math.random() < 0.5 ? "#fef08a" : "#fb923c",
          life: 0.22,
          maxLife: 0.22,
          fade: true,
          shrink: true
        });
        if (b.timer <= 0.85) AudioFX.playFuseTick(true);
      }

      // Sliding bomb movement
      if (b.sliding) {
        const moveDist = b.slideSpeed * dt;
        const nextX = b.x + b.slideDx * moveDist;
        const nextY = b.y + b.slideDy * moveDist;

        // Determine the front edge tile we are entering
        const probeX = nextX + b.slideDx * (BOMB_HALF - 2);
        const probeY = nextY + b.slideDy * (BOMB_HALF - 2);
        const nextGx = Math.floor(probeX / TSIZE);
        const nextGy = Math.floor((probeY - TOP_PAD) / TSIZE);

        const hitTerrain = isSolidTile(nextGx, nextGy);
        const hitBomb =
          (nextGx !== b.gx || nextGy !== b.gy) && !!findBombAtTile(nextGx, nextGy, b);
        const hitPlayer = state.players.some(
          (p) =>
            !p.dead &&
            !b.passThroughIds.has(p.id) &&
            boxOverlaps(p.x, p.y, PLAYER_HALF * 0.9, nextX, nextY, BOMB_HALF * 0.85)
        );

        if (hitTerrain || hitBomb || hitPlayer) {
          // Snap cleanly to current tile center
          b.x = b.gx * TSIZE + TSIZE / 2;
          b.y = TOP_PAD + b.gy * TSIZE + TSIZE / 2;
          b.sliding = false;
          b.slideDx = 0;
          b.slideDy = 0;
          AudioFX.playBombStop();
          pushNetEvent({ t: "bstop" });
          spawnDustBurst(b.x, b.y + 10, 4);
        } else {
          b.x = nextX;
          b.y = nextY;
          b.gx = worldToGridX(b.x);
          b.gy = worldToGridY(b.y);
          // Detonate immediately if kicked into active core flames!
          if (isTileInActiveCoreFlame(b.gx, b.gy)) {
            b.timer = 0;
          }
        }
      }

      if (b.timer <= 0) {
        detonateBomb(b);
        state.bombs.splice(i, 1);
      }
    }
  }

  function updateExplosionsGameplay(dt) {
    for (let i = state.explosions.length - 1; i >= 0; i--) {
      const ex = state.explosions[i];
      ex.elapsed += dt;

      // ONLY core flame phase deals damage, chains bombs, or destroys unprotected items
      if (ex.elapsed < ex.coreDuration) {
        const cx = ex.gx * TSIZE + TSIZE / 2;
        const cy = TOP_PAD + ex.gy * TSIZE + TSIZE / 2;

        // Chain unexploded bombs caught in flame
        for (let j = 0; j < state.bombs.length; j++) {
          const b = state.bombs[j];
          if (b.exploded) continue;
          if (ex.cells.some((c) => c.x === b.gx && c.y === b.gy)) {
            b.timer = Math.min(b.timer, 0.08);
            b.chainLevel = Math.max(b.chainLevel, (ex.chainLevel || 0) + 1);
          }
        }

        // Destroy items ONLY after 0.6s protection period expires
        for (let j = state.items.length - 1; j >= 0; j--) {
          const it = state.items[j];
          if (it.protectTimer > 0) continue;
          if (ex.cells.some((c) => c.x === it.gx && c.y === it.gy)) {
            spawnDustBurst(it.gx * TSIZE + TSIZE / 2, TOP_PAD + it.gy * TSIZE + TSIZE / 2, 5);
            state.items.splice(j, 1);
          }
        }

        // Damage overlapping players
        for (let j = 0; j < state.players.length; j++) {
          const p = state.players[j];
          if (p.dead) continue;
          const hit = ex.cells.some((c) => {
            const cellX = c.x * TSIZE + TSIZE / 2;
            const cellY = TOP_PAD + c.y * TSIZE + TSIZE / 2;
            return boxOverlaps(p.x, p.y, PLAYER_HALF - 4, cellX, cellY, TSIZE * 0.42);
          });
          if (hit) applyExplosionHit(p, cx, cy, ex.ownerId);
        }
      }

      if (ex.elapsed >= ex.totalDuration) {
        state.explosions.splice(i, 1);
      }
    }
  }

  function updateItems(dt) {
    for (let i = 0; i < state.items.length; i++) {
      if (state.items[i].protectTimer > 0) {
        state.items[i].protectTimer = Math.max(0, state.items[i].protectTimer - dt);
      }
    }
  }

  function updateSuddenDeath(dt) {
    if (!state.suddenDeathActive) {
      if (state.matchTime <= SUDDEN_DEATH_START) {
        state.suddenDeathActive = true;
        state.sdTimer = 0;
        AudioFX.playSuddenDeathAlarm();
        pushNetEvent({ t: "sd_alarm" });
        state.banner = { text: "SUDDEN DEATH · 鐵塊縮圈！", color: "#ef4444", timer: 2.0 };
        state.shakeMag = Math.max(state.shakeMag, 8);
      }
    }

    if (state.suddenDeathActive) {
      state.sdTimer -= dt;
      if (state.sdTimer <= 0 && state.sdIndex < state.sdSpiral.length) {
        state.sdTimer = SD_INTERVAL;
        const nextTile = state.sdSpiral[state.sdIndex++];
        if (state.grid[nextTile.y][nextTile.x] !== TILE.WALL && state.grid[nextTile.y][nextTile.x] !== TILE.IRON) {
          state.sdWarnings.push({
            x: nextTile.x,
            y: nextTile.y,
            timer: SD_WARNING_DUR,
            duration: SD_WARNING_DUR
          });
        }
      }
    }

    // Countdown warning reticles -> launch falling iron blocks
    for (let i = state.sdWarnings.length - 1; i >= 0; i--) {
      const w = state.sdWarnings[i];
      w.timer -= dt;
      if (w.timer <= 0) {
        state.fallingBlocks.push({
          x: w.x,
          y: w.y,
          timer: SD_FALL_DUR,
          duration: SD_FALL_DUR
        });
        state.sdWarnings.splice(i, 1);
      }
    }

    // Impact falling iron blocks
    for (let i = state.fallingBlocks.length - 1; i >= 0; i--) {
      const fb = state.fallingBlocks[i];
      fb.timer -= dt;
      if (fb.timer <= 0) {
        const { x, y } = fb;
        state.grid[y][x] = TILE.IRON;
        AudioFX.playIronDrop();
        pushNetEvent({ t: "iron_drop", x, y });
        state.shakeMag = Math.max(state.shakeMag, 6.5);
        spawnDustBurst(x * TSIZE + TSIZE / 2, TOP_PAD + y * TSIZE + TSIZE / 2, 10);

        // Crush items
        for (let j = state.items.length - 1; j >= 0; j--) {
          if (state.items[j].gx === x && state.items[j].gy === y) {
            state.items.splice(j, 1);
          }
        }
        // Crush bombs cleanly (refund owner's curBombs!)
        for (let j = state.bombs.length - 1; j >= 0; j--) {
          const b = state.bombs[j];
          if (b.gx === x && b.gy === y) {
            b.exploded = true;
            if (b.owner) b.owner.curBombs = Math.max(0, b.owner.curBombs - 1);
            state.bombs.splice(j, 1);
          }
        }
        // Instant crush death ignoring shield & invincibility
        for (let j = 0; j < state.players.length; j++) {
          const p = state.players[j];
          if (p.dead) continue;
          const cellX = x * TSIZE + TSIZE / 2;
          const cellY = TOP_PAD + y * TSIZE + TSIZE / 2;
          if (boxOverlaps(p.x, p.y, PLAYER_HALF - 2, cellX, cellY, TSIZE * 0.45)) {
            p.lives = 0;
            p.hasShield = false;
            p.dead = true;
            p.killedBy = "IRON";
            p.deathCause = "iron_crush";
            spawnPopup(p.x, p.y - 26, "壓扁!", "#f87171");
            pushNetEvent({ t: "ko", x: p.x, y: p.y, txt: "壓扁!" });
          }
        }
        state.fallingBlocks.splice(i, 1);
      }
    }
  }

  function getActiveDirVector(playerId) {
    const localPlayer = getLocalControlledPlayer();
    const localId = localPlayer ? localPlayer.id : "P1";
    // Touch D-Pad drives the locally controlled player when actively held
    if (playerId === localId && touchDirState.active && touchDirState.dir) {
      return DIR_VEC[touchDirState.dir];
    }
    const stack = dirStacks[playerId];
    if (stack && stack.length > 0) {
      return DIR_VEC[stack[stack.length - 1]];
    }
    return { dx: 0, dy: 0 };
  }

  function updatePlayers(dt) {
    const aiActions = { moveActor, placeBomb };

    for (let i = 0; i < state.players.length; i++) {
      const p = state.players[i];
      if (p.dead) continue;

      if (p.invinc > 0) p.invinc = Math.max(0, p.invinc - dt);
      if (p.hitFlashTimer > 0) p.hitFlashTimer = Math.max(0, p.hitFlashTimer - dt);
      if (p.placeSquash > 0) p.placeSquash = Math.max(0, p.placeSquash - dt * 6);
      if (p.kickAnim > 0) p.kickAnim = Math.max(0, p.kickAnim - dt);

      // Apply knockback decay
      if (Math.hypot(p.knockVx, p.knockVy) > 8) {
        const kx = p.knockVx * dt;
        const ky = p.knockVy * dt;
        if (!isBlockedForActor(p.x + kx, p.y, p)) p.x += kx;
        if (!isBlockedForActor(p.x, p.y + ky, p)) p.y += ky;
        p.knockVx *= Math.pow(0.002, dt);
        p.knockVy *= Math.pow(0.002, dt);
        p.gx = worldToGridX(p.x);
        p.gy = worldToGridY(p.y);
      } else {
        p.knockVx = 0;
        p.knockVy = 0;
      }

      if (p.isAI) {
        AI.updateAI(p, dt, state, aiActions);
      } else if (state.mode === "online" && onlineCtx.isHost && p.id !== state.localSlotId) {
        // Consume remote guest input from RTDB inputs channel
        const rIn = onlineCtx.remoteInputs[p.id];
        if (rIn) {
          const dx = Math.max(-1, Math.min(1, Number(rIn.dx) || 0));
          const dy = Math.max(-1, Math.min(1, Number(rIn.dy) || 0));
          moveActor(p, dx, dy, dt);
          const bSeq = Number(rIn.bombSeq) || 0;
          if (bSeq > (onlineCtx.lastBombSeqBySlot[p.id] || 0)) {
            onlineCtx.lastBombSeqBySlot[p.id] = bSeq;
            placeBomb(p);
          }
        } else {
          moveActor(p, 0, 0, dt);
        }
      } else {
        const vec = getActiveDirVector(p.id);
        moveActor(p, vec.dx, vec.dy, dt);
      }

      checkItemPickups(p);
    }

    updateBombPassThroughs();
  }

  function recordMatchResult() {
    if (state.resultRecorded) return;
    state.resultRecorded = true;

    if (state.mode === "online") {
      // Keep online matches isolated from offline AI / local PVP records
      const mySlot = state.localSlotId || "P1";
      stats.bricksBroken += state.bricksBySlot[mySlot] || 0;
      saveJSON(STATS_KEY, stats);
      refreshMenuStats();
      return;
    }

    // Career brick total strictly counts only P1's own broken bricks
    stats.bricksBroken += state.p1BricksBroken;

    if (state.mode === "ai") {
      const bucket = stats.ai[state.difficulty] || stats.ai.advanced;
      if (state.winnerId === "P1") {
        bucket.wins++;
        stats.currentStreak++;
        stats.bestStreak = Math.max(stats.bestStreak, stats.currentStreak);
      } else if (state.winnerId === null) {
        bucket.draws++;
      } else {
        bucket.losses++;
        stats.currentStreak = 0;
      }
    } else {
      if (state.winnerId === "P1") stats.pvp.p1Wins++;
      else if (state.winnerId === "P2") stats.pvp.p2Wins++;
      else stats.pvp.draws++;
    }

    saveJSON(STATS_KEY, stats);
    refreshMenuStats();
  }

  function checkMatchEnd() {
    const alive = state.players.filter((p) => !p.dead);
    if (alive.length <= 1) {
      enterResult(alive.length === 1 ? alive[0].id : null, "elimination");
      return true;
    }
    if (state.matchTime <= 0) {
      // Tiebreak across all alive players by remaining lives
      let bestLives = -1;
      let leaders = [];
      alive.forEach((p) => {
        if (p.lives > bestLives) {
          bestLives = p.lives;
          leaders = [p];
        } else if (p.lives === bestLives) {
          leaders.push(p);
        }
      });
      enterResult(leaders.length === 1 ? leaders[0].id : null, "timeout");
      return true;
    }
    return false;
  }

  function enterResult(winnerId, reason) {
    state.scene = "RESULT";
    state.winnerId = winnerId;
    state.winReason = reason;
    state.resultRevealTimer = RESULT_REVEAL_DELAY;
    clearAllDirStacks();
    resetTouchInputs();
    recordMatchResult();

    if (winnerId) {
      const winner = state.players.find((p) => p.id === winnerId);
      if (winner) {
        spawnConfettiOrSparks(winner.x, winner.y - 10, "#fde047", 28);
      }
      AudioFX.playVictory();
      pushNetEvent({ t: "win", id2: winnerId });
    } else {
      AudioFX.playDraw();
      pushNetEvent({ t: "draw" });
    }

    if (state.mode === "online" && onlineCtx.isHost) {
      const api = getOnlineAPI();
      if (api) api.setRoomStatus("result");
      maybePublishSnapshot(true);
    }
  }

  function showResultModal() {
    const winner = state.winnerId
      ? state.players.find((p) => p.id === state.winnerId)
      : null;
    const loser = winner && state.players.length === 2
      ? state.players.find((p) => p.id !== winner.id)
      : null;

    if (winner) {
      resultTitleEl.textContent = `${winner.label} 獲勝`;
      resultTitleEl.className = "result-title is-win";
      if (state.winReason === "timeout") {
        resultSubEl.textContent = "時間結束，以剩餘生命勝出！";
      } else if (loser && loser.deathCause === "self_bomb") {
        if (state.mode === "ai" && loser.id === "P1") {
          resultSubEl.textContent = "自己炸自己？下次記得走快兩步！";
        } else if (state.mode === "ai" && loser.id === "AI") {
          resultSubEl.textContent = "對手自己炸死自己，不戰而勝！";
        } else {
          resultSubEl.textContent = `${loser.label} 自己炸自己？下次記得走快兩步！`;
        }
      } else if (loser && loser.deathCause === "iron_crush") {
        if (state.mode === "ai" && loser.id === "P1") {
          resultSubEl.textContent = "走唔切俾縮圈鐵塊壓成薄餅！";
        } else {
          resultSubEl.textContent = `${loser.label} 俾縮圈鐵塊壓扁！`;
        }
      } else if (loser && loser.deathCause === "disconnect") {
        resultSubEl.textContent = `${loser.label} 中途離線，直接勝出！`;
      } else if (state.mode === "ai" && winner.id === "P1") {
        resultSubEl.textContent = `擊敗 ${AI.getConfig(state.difficulty).label}！連勝 ${stats.currentStreak} 場`;
      } else if (state.mode === "online" && winner.id === state.localSlotId) {
        resultSubEl.textContent = "全場最後生還者，爆破王！";
      } else if (state.mode === "online" && winner.isAI) {
        resultSubEl.textContent = `${winner.label} 主宰全場，成功奪勝！`;
      } else {
        resultSubEl.textContent = "精準爆破，主宰全場！";
      }
    } else {
      resultTitleEl.textContent = "平手 — 同歸於盡";
      resultTitleEl.className = "result-title is-draw";
      const allSelf = state.players.every((p) => p.deathCause === "self_bomb");
      const anyIron = state.players.some((p) => p.deathCause === "iron_crush");
      if (state.winReason === "timeout") {
        resultSubEl.textContent = "時間耗盡，雙方生命相同！";
      } else if (allSelf) {
        resultSubEl.textContent = "雙雙自己炸自己？呢局真係攬炒大師！";
      } else if (anyIron) {
        resultSubEl.textContent = "縮圈鐵塊無情清空全場！";
      } else {
        resultSubEl.textContent = "最後一刻雙方同時倒下！";
      }
    }

    const elapsedSec = Math.max(0, Math.round(MATCH_DURATION - state.matchTime));
    const mm = Math.floor(elapsedSec / 60);
    const ss = String(elapsedSec % 60).padStart(2, "0");

    const isOnline = state.mode === "online";
    const brickLabel = state.mode === "ai" || isOnline ? "你的拆磚數" : "總拆磚數";
    const mySlot = state.localSlotId || "P1";
    const brickCount = isOnline
      ? (state.bricksBySlot[mySlot] || 0)
      : state.mode === "ai"
      ? state.p1BricksBroken
      : state.matchBricksTotal;

    const fourthLabel = isOnline ? "總拆磚數" : "目前連勝";
    const fourthVal = isOnline ? state.matchBricksTotal : stats.currentStreak;

    resultStatsEl.innerHTML = `
      <div class="stat-box"><span class="stat-label">對戰時間</span><strong class="stat-value">${mm}:${ss}</strong></div>
      <div class="stat-box"><span class="stat-label">${brickLabel}</span><strong class="stat-value">${brickCount}</strong></div>
      <div class="stat-box"><span class="stat-label">最高連爆</span><strong class="stat-value">${state.maxChain}x</strong></div>
      <div class="stat-box"><span class="stat-label">${fourthLabel}</span><strong class="stat-value">${fourthVal}</strong></div>
    `;

    // Configure Result modal buttons for Offline vs Online Host vs Online Guest
    if (isOnline) {
      const host = onlineCtx.isHost;
      btnRematch.classList.toggle("hidden", !host);
      btnResultLobby.classList.toggle("hidden", !host);
      btnResultLeaveRoom.classList.remove("hidden");
      btnResultMenu.classList.add("hidden");
      resultWaitHint.classList.toggle("hidden", host);
    } else {
      btnRematch.classList.remove("hidden");
      btnResultLobby.classList.add("hidden");
      btnResultLeaveRoom.classList.add("hidden");
      btnResultMenu.classList.remove("hidden");
      resultWaitHint.classList.add("hidden");
    }

    resultModalEl.classList.remove("hidden");
  }

  // HUD Sync (only writes DOM when signature changes)
  function formatTime(sec) {
    const s = Math.max(0, Math.ceil(sec));
    const mm = Math.floor(s / 60);
    const ss = String(s % 60).padStart(2, "0");
    return `${mm}:${ss}`;
  }

  function renderPlayerHudMarkup(p) {
    const hearts = Array.from({ length: 3 }, (_, idx) => {
      const filled = idx < p.lives;
      return `<svg class="hud-heart ${filled ? "is-full" : "is-empty"}" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 21s-7.5-4.8-9.5-9.2C.9 8.2 3.1 4.5 7 4.5c2.1 0 3.7 1.1 5 2.7 1.3-1.6 2.9-2.7 5-2.7 3.9 0 6.1 3.7 4.5 7.3C19.5 16.2 12 21 12 21z"/></svg>`;
    }).join("");

    const kickChip = p.canKick ? `<span class="hud-perk is-kick" title="可踢炸彈">踢</span>` : "";
    const shieldChip = p.hasShield ? `<span class="hud-perk is-shield" title="防爆護盾啟動">盾</span>` : "";

    return `
      <div class="hud-player-top">
        <span class="hud-name">${escapeHtml(p.label)}</span>
        <span class="hud-hearts" aria-label="生命 ${p.lives}">${hearts}</span>
      </div>
      <div class="hud-player-stats">
        <span class="hud-stat" title="炸彈數量"><svg viewBox="0 0 16 16" aria-hidden="true"><circle cx="7.5" cy="9.5" r="5" fill="currentColor"/><rect x="6" y="3" width="3" height="2" fill="currentColor"/><circle cx="11.5" cy="3" r="1.5" fill="#fbbf24"/></svg>${p.maxBombs - p.curBombs}/${p.maxBombs}</span>
        <span class="hud-stat" title="爆炸威力"><svg viewBox="0 0 16 16" aria-hidden="true"><path d="M8 1.5c2.8 3 4.5 5.4 3.4 8.5-.7 2-2.1 3.5-3.4 3.5s-2.7-1.5-3.4-3.5C3.5 6.9 5.2 4.5 8 1.5z" fill="currentColor"/></svg>${p.power}</span>
        <span class="hud-stat" title="移動速度"><svg viewBox="0 0 16 16" aria-hidden="true"><path d="M9.5 1L3 9h4.2l-.8 6L13 7H8.8z" fill="currentColor"/></svg>${p.speedLevel + 1}</span>
        ${kickChip}${shieldChip}
      </div>
    `;
  }

  function buildHudCardHtml(p) {
    const slotCls = p.id === "P1" ? "is-p1" : p.id === "P3" ? "is-p3" : p.id === "P4" ? "is-p4" : "is-p2";
    const meCls = state.mode === "online" && p.id === state.localSlotId ? " is-me" : "";
    const deadCls = p.dead ? " is-dead" : "";
    return `<div class="hud-player-card ${slotCls}${meCls}${deadCls}">${renderPlayerHudMarkup(p)}</div>`;
  }

  function updateHUD() {
    if (state.players.length < 2) return;
    const timeStr = formatTime(state.matchTime);
    const sigParts = [timeStr, state.suddenDeathActive ? 1 : 0, state.localSlotId || ""];
    state.players.forEach((p) => {
      sigParts.push(
        p.id, p.label, p.lives, p.maxBombs, p.curBombs, p.power, p.speedLevel,
        p.canKick ? 1 : 0, p.hasShield ? 1 : 0, p.dead ? 1 : 0
      );
    });
    const sig = sigParts.join("|");
    if (sig === lastHudSignature) return;
    lastHudSignature = sig;

    hudTimerEl.textContent = timeStr;
    hudTimerBox.classList.toggle("is-urgent", state.suddenDeathActive);

    const isFour = state.players.length > 2;
    hudPlayersLeft.classList.toggle("is-compact", isFour);
    hudPlayersRight.classList.toggle("is-compact", isFour);

    const leftPlayers = [];
    const rightPlayers = [];
    state.players.forEach((p, idx) => {
      if (p.id === "P1" || p.id === "P3" || (idx % 2 === 0 && p.id !== "P2" && p.id !== "P4")) {
        leftPlayers.push(p);
      } else {
        rightPlayers.push(p);
      }
    });
    hudPlayersLeft.innerHTML = leftPlayers.map(buildHudCardHtml).join("");
    hudPlayersRight.innerHTML = rightPlayers.map(buildHudCardHtml).join("");

    // Update touch bomb button available bomb pips for local controlled player
    const me = getLocalControlledPlayer();
    if (touchBombPips && me) {
      const avail = Math.max(0, me.maxBombs - me.curBombs);
      touchBombPips.textContent = `${avail}/${me.maxBombs}`;
      btnTouchBomb.classList.toggle("is-empty", avail <= 0 || me.dead);
    }
  }

  function refreshMenuStats() {
    if (!menuStatsEl) return;
    const a = stats.ai[prefs.difficulty] || stats.ai.advanced;
    if (prefs.mode === "ai") {
      const diffName = AI.getConfig(prefs.difficulty).shortLabel;
      menuStatsEl.textContent = `${diffName}戰績：${a.wins}勝 ${a.losses}敗 ${a.draws}和 · 最佳連勝 ${stats.bestStreak} · 累積拆磚 ${stats.bricksBroken}`;
    } else if (prefs.mode === "local") {
      menuStatsEl.textContent = `雙人戰績：P1 ${stats.pvp.p1Wins}勝 · P2 ${stats.pvp.p2Wins}勝 · ${stats.pvp.draws}和`;
    } else {
      menuStatsEl.textContent = "支援跨裝置連線：1v1 單挑房或 2–4 人大亂鬥開房";
    }
  }

  function syncMenuSelections() {
    const isAi = prefs.mode === "ai";
    const isOnline = prefs.mode === "online";

    document.querySelectorAll("[data-mode]").forEach((btn) => {
      btn.classList.toggle("is-selected", btn.dataset.mode === prefs.mode);
    });
    document.querySelectorAll("[data-diff]").forEach((btn) => {
      btn.classList.toggle("is-selected", btn.dataset.diff === prefs.difficulty);
      btn.disabled = !isAi;
      btn.tabIndex = isAi ? 0 : -1;
    });
    document.querySelectorAll("[data-room-type]").forEach((btn) => {
      btn.classList.toggle("is-selected", btn.dataset.roomType === prefs.roomType);
    });
    document.querySelectorAll("[data-map]").forEach((btn) => {
      btn.classList.toggle("is-selected", btn.dataset.map === prefs.mapId);
    });

    const diffSection = document.getElementById("difficulty-section");
    if (diffSection) {
      diffSection.classList.toggle("hidden", isOnline);
      diffSection.classList.toggle("is-disabled", !isAi);
      diffSection.setAttribute("aria-disabled", isAi ? "false" : "true");
    }
    const diffLabel = document.getElementById("difficulty-label");
    if (diffLabel) {
      diffLabel.textContent = isAi ? "AI 強度" : "AI 強度（雙人模式已停用）";
    }
    if (onlineSetupSection) {
      onlineSetupSection.classList.toggle("hidden", !isOnline);
    }
    if (btnStart) {
      btnStart.classList.toggle("hidden", isOnline);
    }
    if (menuActionsRow) {
      menuActionsRow.classList.toggle("is-single", isOnline);
    }
    refreshMenuStats();
  }

  function startMatch() {
    blurActiveElement();
    AudioFX.unlock();
    AudioFX.playUiClick();

    const gen = M.generateMapState(prefs.mapId);
    R.invalidateCache();

    onlineCtx.active = false;
    onlineCtx.isHost = false;
    state.scene = "COUNTDOWN";
    state.mode = prefs.mode === "local" ? "local" : "ai";
    state.localSlotId = null;
    state.difficulty = prefs.difficulty;
    state.mapId = gen.mapDef.id;
    state.mapDef = gen.mapDef;
    state.grid = gen.grid;
    state.brickVariants = gen.brickVariants;
    state.bombs = [];
    state.explosions = [];
    state.items = [];
    state.particles = [];
    state.popups = [];
    state.scorches = [];
    state.sdSpiral = M.generateSuddenDeathSpiral(gen.grid);
    state.sdIndex = 0;
    state.sdTimer = 0;
    state.sdWarnings = [];
    state.fallingBlocks = [];
    state.suddenDeathActive = false;
    state.matchTime = MATCH_DURATION;
    state.countdownTimer = 0.85;
    state.countdownStage = 0;
    state.resultRevealTimer = 0;
    state.resultRecorded = false;
    state.winnerId = null;
    state.winReason = "";
    state.bricksBySlot = { P1: 0, P2: 0, P3: 0, P4: 0, AI: 0 };
    state.p1BricksBroken = 0;
    state.p2BricksBroken = 0;
    state.aiBricksBroken = 0;
    state.matchBricksTotal = 0;
    state.maxChain = 0;
    state.shakeMag = 0;
    state.banner = { text: "READY", color: "#fbbf24", timer: 0.45 };

    const p1 = createCharacter("P1", "P1", SPAWNS.p1.gx, SPAWNS.p1.gy, false);
    const p2 =
      state.mode === "ai"
        ? createCharacter("AI", AI.getConfig(state.difficulty).shortLabel + "AI", SPAWNS.p2.gx, SPAWNS.p2.gy, true, state.difficulty)
        : createCharacter("P2", "P2", SPAWNS.p2.gx, SPAWNS.p2.gy, false);

    state.players = [p1, p2];
    clearAllDirStacks();
    resetTouchInputs();
    lastHudSignature = "";
    lastTs = 0;

    hudModeLabel.textContent =
      state.mode === "ai"
        ? `${state.mapDef.name} · ${AI.getConfig(state.difficulty).label}`
        : `${state.mapDef.name} · 雙人對決`;

    mainMenuEl.classList.add("hidden");
    onlineLobbyModal.classList.add("hidden");
    pauseModalEl.classList.add("hidden");
    helpModalEl.classList.add("hidden");
    resultModalEl.classList.add("hidden");

    updateTouchVisibility();
    updateHUD();
    AudioFX.playCountdown(false);
  }

  function resetToMenu() {
    blurActiveElement();
    AudioFX.playUiClick();
    state.scene = "MENU";
    state.mode = prefs.mode;
    state.localSlotId = null;
    clearAllDirStacks();
    resetTouchInputs();

    // Generate preview background arena
    const gen = M.generateMapState(prefs.mapId);
    R.invalidateCache();
    state.mapDef = gen.mapDef;
    state.grid = gen.grid;
    state.brickVariants = gen.brickVariants;
    state.bombs = [];
    state.explosions = [];
    state.items = [];
    state.particles = [];
    state.popups = [];
    state.scorches = [];
    state.sdWarnings = [];
    state.fallingBlocks = [];
    state.players = [
      createCharacter("P1", "P1", SPAWNS.p1.gx, SPAWNS.p1.gy, false),
      prefs.mode === "ai"
        ? createCharacter("AI", AI.getConfig(prefs.difficulty).shortLabel + "AI", SPAWNS.p2.gx, SPAWNS.p2.gy, true, prefs.difficulty)
        : createCharacter("P2", "P2", SPAWNS.p2.gx, SPAWNS.p2.gy, false)
    ];
    state.banner = null;

    mainMenuEl.classList.remove("hidden");
    onlineLobbyModal.classList.add("hidden");
    pauseModalEl.classList.add("hidden");
    helpModalEl.classList.add("hidden");
    resultModalEl.classList.add("hidden");
    syncMenuSelections();
    updateTouchVisibility();
  }

  function togglePause() {
    if (state.mode === "online") {
      // Non-blocking overlay during online matches so world stays live
      if (pauseModalEl.classList.contains("hidden")) {
        if (state.scene !== "PLAYING" && state.scene !== "COUNTDOWN") return;
        clearAllDirStacks();
        resetTouchInputs();
        if (!onlineCtx.isHost) sendLocalOnlineInput(true);
        btnPauseRestart.classList.add("hidden");
        btnPauseLeaveRoom.classList.remove("hidden");
        btnPauseMenu.classList.add("hidden");
        pauseModalEl.classList.remove("hidden");
      } else {
        pauseModalEl.classList.add("hidden");
      }
      blurActiveElement();
      AudioFX.playUiClick();
      return;
    }

    btnPauseRestart.classList.remove("hidden");
    btnPauseLeaveRoom.classList.add("hidden");
    btnPauseMenu.classList.remove("hidden");

    if (state.scene === "PLAYING") {
      state.scene = "PAUSED";
      clearAllDirStacks();
      resetTouchInputs();
      pauseModalEl.classList.remove("hidden");
      blurActiveElement();
      AudioFX.playUiClick();
    } else if (state.scene === "PAUSED") {
      blurActiveElement();
      state.scene = "PLAYING";
      lastTs = 0;
      pauseModalEl.classList.add("hidden");
      helpModalEl.classList.add("hidden");
      AudioFX.playUiClick();
    }
  }

  function openHelp() {
    blurActiveElement();
    AudioFX.playUiClick();
    helpReturnScene = state.scene;
    if (state.scene === "PLAYING" && state.mode !== "online") {
      state.scene = "PAUSED";
      clearAllDirStacks();
      resetTouchInputs();
    }
    helpModalEl.classList.remove("hidden");
  }

  function closeHelp() {
    blurActiveElement();
    AudioFX.playUiClick();
    helpModalEl.classList.add("hidden");
    if (helpReturnScene === "PLAYING" && state.mode !== "online") {
      state.scene = "PLAYING";
      lastTs = 0;
    }
  }

  // Keyboard Controls (strictly e.code + Last-Key Priority + preventDefault)
  function pushDir(playerId, dir) {
    const stack = dirStacks[playerId];
    const idx = stack.indexOf(dir);
    if (idx !== -1) stack.splice(idx, 1);
    stack.push(dir);
  }

  function removeDir(playerId, dir) {
    const stack = dirStacks[playerId];
    const idx = stack.indexOf(dir);
    if (idx !== -1) stack.splice(idx, 1);
  }

  const P1_DIR_CODES = {
    KeyW: "up",
    KeyS: "down",
    KeyA: "left",
    KeyD: "right"
  };

  const ARROW_DIR_CODES = {
    ArrowUp: "up",
    ArrowDown: "down",
    ArrowLeft: "left",
    ArrowRight: "right"
  };

  function blurActiveElement() {
    if (document.activeElement && typeof document.activeElement.blur === "function") {
      document.activeElement.blur();
    }
  }

  function isEditableTarget(target) {
    return !!(target && target.closest && target.closest("input, textarea"));
  }

  function getLocalControlledPlayer() {
    if (state.mode === "online" && state.localSlotId) {
      return state.players.find((p) => p.id === state.localSlotId) || null;
    }
    return state.players[0] || null;
  }

  function triggerLocalBomb() {
    if (state.scene !== "PLAYING") return;
    if (state.mode === "online" && !onlineCtx.isHost) {
      const me = getLocalControlledPlayer();
      if (!me || me.dead) return;
      onlineCtx.clientBombSeq++;
      sendLocalOnlineInput(true);
      return;
    }
    const me = getLocalControlledPlayer();
    if (me) placeBomb(me);
  }

  window.addEventListener("keydown", (e) => {
    if (isEditableTarget(e.target)) return;
    const code = e.code;

    // Prevent browser scrolling or button activation on Arrow keys and Space during active play / countdown / pause
    const isScrollKey =
      code === "Space" ||
      code === "ArrowUp" ||
      code === "ArrowDown" ||
      code === "ArrowLeft" ||
      code === "ArrowRight";

    if (isScrollKey && (state.scene === "PLAYING" || state.scene === "COUNTDOWN")) {
      e.preventDefault();
      blurActiveElement();
    } else if (isScrollKey && state.scene === "PAUSED") {
      const inModalBtn =
        document.activeElement &&
        document.activeElement.closest &&
        document.activeElement.closest(".modal-backdrop");
      if (!inModalBtn) {
        e.preventDefault();
      }
    }

    if (e.repeat) return;

    if (code === "KeyM") {
      AudioFX.toggleMute();
      updateAudioButtons();
      return;
    }

    if (code === "Escape" || code === "KeyP") {
      if (!helpModalEl.classList.contains("hidden")) {
        closeHelp();
      } else if (state.scene === "PLAYING" || state.scene === "PAUSED") {
        togglePause();
      }
      return;
    }

    if (state.scene !== "PLAYING" && state.scene !== "COUNTDOWN") return;

    const mySlot = state.mode === "online" ? (state.localSlotId || "P1") : "P1";

    // WASD -> local player (P1 offline, or mySlot online)
    if (P1_DIR_CODES[code]) {
      pushDir(mySlot, P1_DIR_CODES[code]);
      if (state.mode === "online" && !onlineCtx.isHost) sendLocalOnlineInput(false);
      return;
    }
    if (code === "Space") {
      triggerLocalBomb();
      return;
    }

    // Arrow keys + Enter: control self in AI/online modes, P2 in local 2P mode
    if (ARROW_DIR_CODES[code]) {
      const targetSlot = state.mode === "local" ? "P2" : mySlot;
      pushDir(targetSlot, ARROW_DIR_CODES[code]);
      if (state.mode === "online" && !onlineCtx.isHost) sendLocalOnlineInput(false);
      return;
    }
    if (code === "Enter" || code === "NumpadEnter") {
      if (state.mode === "local") {
        if (state.scene === "PLAYING" && state.players[1]) placeBomb(state.players[1]);
      } else {
        triggerLocalBomb();
      }
    }
  });

  window.addEventListener("keyup", (e) => {
    const code = e.code;
    const mySlot = state.mode === "online" ? (state.localSlotId || "P1") : "P1";
    if (P1_DIR_CODES[code]) {
      removeDir(mySlot, P1_DIR_CODES[code]);
      removeDir("P1", P1_DIR_CODES[code]);
      if (state.mode === "online" && !onlineCtx.isHost) sendLocalOnlineInput(false);
    }
    if (ARROW_DIR_CODES[code]) {
      removeDir(mySlot, ARROW_DIR_CODES[code]);
      removeDir("P1", ARROW_DIR_CODES[code]);
      removeDir("P2", ARROW_DIR_CODES[code]);
      if (state.mode === "online" && !onlineCtx.isHost) sendLocalOnlineInput(false);
    }
  });

  function clearAllDirStacks() {
    Object.keys(dirStacks).forEach((k) => {
      dirStacks[k].length = 0;
    });
  }

  window.addEventListener("blur", () => {
    clearAllDirStacks();
    resetTouchInputs();
    if (state.mode === "online" && !onlineCtx.isHost) sendLocalOnlineInput(true);
  });

  document.addEventListener("visibilitychange", () => {
    if (document.hidden) {
      clearAllDirStacks();
      resetTouchInputs();
      if (state.mode === "online" && !onlineCtx.isHost) {
        sendLocalOnlineInput(true);
      } else if (state.scene === "PLAYING" && state.mode !== "online") {
        togglePause();
      }
    } else {
      lastTs = 0;
    }
  });

  // iPad / Phone Safari Anti-Zoom, Anti-Selection & Anti-Highlight Protections
  ["gesturestart", "gesturechange", "gestureend"].forEach((ev) => {
    document.addEventListener(
      ev,
      (e) => {
        e.preventDefault();
      },
      { passive: false }
    );
  });

  ["contextmenu", "selectstart", "dragstart"].forEach((ev) => {
    document.addEventListener(
      ev,
      (e) => {
        if (isEditableTarget(e.target)) return;
        e.preventDefault();
      },
      { passive: false }
    );
  });

  let lastTouchEndMs = 0;
  document.addEventListener(
    "touchend",
    (e) => {
      if (isEditableTarget(e.target)) return;
      const nowMs = Date.now();
      const target = e.target;
      const isInteractiveChrome =
        target &&
        target.closest &&
        target.closest(".modal-backdrop button, .modal-backdrop a, .top-hud button, .top-hud a");
      if (nowMs - lastTouchEndMs < 300 && !isInteractiveChrome) {
        e.preventDefault();
      }
      lastTouchEndMs = nowMs;
    },
    { passive: false }
  );

  // Stop Safari rubber-band dragging outside scrollable modals during gameplay
  document.addEventListener(
    "touchmove",
    (e) => {
      if (state.scene !== "PLAYING" && state.scene !== "COUNTDOWN") return;
      if (e.target && e.target.closest && e.target.closest(".arcade-card")) return;
      e.preventDefault();
    },
    { passive: false }
  );

  ["touchstart", "touchmove"].forEach((ev) => {
    canvas.addEventListener(
      ev,
      (e) => {
        if (state.scene === "PLAYING" || state.scene === "COUNTDOWN") {
          e.preventDefault();
        }
      },
      { passive: false }
    );
  });

  // iPad / Touch Virtual Controls (Multi-Touch via independent touch.identifier + mouse pointer fallback)
  let bombTouchId = null;

  function resetTouchInputs() {
    touchDirState.active = false;
    touchDirState.pointerId = null;
    touchDirState.touchId = null;
    touchDirState.dir = null;
    bombTouchPointerId = null;
    bombTouchId = null;
    if (dpadKnobEl) {
      dpadKnobEl.style.transform = "translate(-50%, -50%)";
    }
    if (dpadEl) {
      dpadEl.removeAttribute("data-dir");
    }
    if (btnTouchBomb) {
      btnTouchBomb.classList.remove("is-pressed");
    }
  }

  function handleDpadPoint(clientX, clientY) {
    if (!dpadEl) return;
    const rect = dpadEl.getBoundingClientRect();
    const cx = rect.left + rect.width / 2;
    const cy = rect.top + rect.height / 2;
    const dx = clientX - cx;
    const dy = clientY - cy;
    const dist = Math.hypot(dx, dy);
    const maxKnob = rect.width * 0.28;
    const clamped = Math.min(dist, maxKnob);
    const ang = Math.atan2(dy, dx);

    if (dpadKnobEl) {
      const kx = Math.cos(ang) * clamped;
      const ky = Math.sin(ang) * clamped;
      dpadKnobEl.style.transform = `translate(calc(-50% + ${kx.toFixed(1)}px), calc(-50% + ${ky.toFixed(1)}px))`;
    }

    const deadzone = Math.max(14, rect.width * 0.13);
    if (dist < deadzone) {
      touchDirState.dir = null;
      dpadEl.removeAttribute("data-dir");
      return;
    }

    // Strict cardinal 4-direction lock with 18% hysteresis to eliminate diagonal wobble
    const ax = Math.abs(dx);
    const ay = Math.abs(dy);
    const prev = touchDirState.dir;
    let dir;
    if (prev === "left" || prev === "right") {
      dir = ay > ax * 1.18 ? (dy > 0 ? "down" : "up") : dx > 0 ? "right" : "left";
    } else if (prev === "up" || prev === "down") {
      dir = ax > ay * 1.18 ? (dx > 0 ? "right" : "left") : dy > 0 ? "down" : "up";
    } else {
      dir = ax >= ay ? (dx > 0 ? "right" : "left") : dy > 0 ? "down" : "up";
    }

    touchDirState.dir = dir;
    dpadEl.setAttribute("data-dir", dir);
  }

  function findTouchById(touchList, id) {
    if (!touchList || id === null) return null;
    for (let i = 0; i < touchList.length; i++) {
      if (touchList[i].identifier === id) return touchList[i];
    }
    return null;
  }

  if (dpadEl) {
    dpadEl.addEventListener(
      "touchstart",
      (e) => {
        e.preventDefault();
        AudioFX.unlock();
        if (touchDirState.touchId !== null) return;
        const t = e.changedTouches[0];
        if (!t) return;
        touchDirState.active = true;
        touchDirState.touchId = t.identifier;
        handleDpadPoint(t.clientX, t.clientY);
      },
      { passive: false }
    );
    dpadEl.addEventListener(
      "touchmove",
      (e) => {
        const t = findTouchById(e.touches, touchDirState.touchId);
        if (!t) return;
        e.preventDefault();
        handleDpadPoint(t.clientX, t.clientY);
      },
      { passive: false }
    );
    const endDpadTouch = (e) => {
      if (touchDirState.touchId === null) return;
      if (!findTouchById(e.changedTouches, touchDirState.touchId)) return;
      e.preventDefault();
      touchDirState.active = false;
      touchDirState.touchId = null;
      touchDirState.dir = null;
      if (dpadKnobEl) dpadKnobEl.style.transform = "translate(-50%, -50%)";
      dpadEl.removeAttribute("data-dir");
    };
    dpadEl.addEventListener("touchend", endDpadTouch, { passive: false });
    dpadEl.addEventListener("touchcancel", endDpadTouch, { passive: false });

    dpadEl.addEventListener("pointerdown", (e) => {
      if (e.pointerType === "touch") return;
      e.preventDefault();
      if (touchDirState.pointerId !== null) return;
      dpadEl.setPointerCapture(e.pointerId);
      touchDirState.active = true;
      touchDirState.pointerId = e.pointerId;
      handleDpadPoint(e.clientX, e.clientY);
    });
    dpadEl.addEventListener("pointermove", (e) => {
      if (e.pointerType === "touch" || e.pointerId !== touchDirState.pointerId) return;
      e.preventDefault();
      handleDpadPoint(e.clientX, e.clientY);
    });
    const endDpadPointer = (e) => {
      if (e.pointerType === "touch" || e.pointerId !== touchDirState.pointerId) return;
      touchDirState.active = false;
      touchDirState.pointerId = null;
      touchDirState.dir = null;
      if (dpadKnobEl) dpadKnobEl.style.transform = "translate(-50%, -50%)";
      dpadEl.removeAttribute("data-dir");
    };
    dpadEl.addEventListener("pointerup", endDpadPointer);
    dpadEl.addEventListener("pointercancel", endDpadPointer);
  }

  if (btnTouchBomb) {
    btnTouchBomb.addEventListener(
      "touchstart",
      (e) => {
        e.preventDefault();
        AudioFX.unlock();
        const t = e.changedTouches[0];
        if (!t) return;
        bombTouchId = t.identifier;
        btnTouchBomb.classList.add("is-pressed");
        triggerLocalBomb();
      },
      { passive: false }
    );
    btnTouchBomb.addEventListener(
      "touchmove",
      (e) => {
        if (findTouchById(e.touches, bombTouchId)) {
          e.preventDefault();
        }
      },
      { passive: false }
    );
    const endBombTouch = (e) => {
      if (bombTouchId === null) return;
      if (!findTouchById(e.changedTouches, bombTouchId)) return;
      e.preventDefault();
      bombTouchId = null;
      btnTouchBomb.classList.remove("is-pressed");
    };
    btnTouchBomb.addEventListener("touchend", endBombTouch, { passive: false });
    btnTouchBomb.addEventListener("touchcancel", endBombTouch, { passive: false });

    btnTouchBomb.addEventListener("pointerdown", (e) => {
      if (e.pointerType === "touch") return;
      e.preventDefault();
      AudioFX.unlock();
      bombTouchPointerId = e.pointerId;
      btnTouchBomb.setPointerCapture(e.pointerId);
      btnTouchBomb.classList.add("is-pressed");
      triggerLocalBomb();
    });
    const endBombPointer = (e) => {
      if (e.pointerType === "touch" || e.pointerId !== bombTouchPointerId) return;
      bombTouchPointerId = null;
      btnTouchBomb.classList.remove("is-pressed");
    };
    btnTouchBomb.addEventListener("pointerup", endBombPointer);
    btnTouchBomb.addEventListener("pointercancel", endBombPointer);
  }

  // ---------------- Online Multiplayer Helpers (Firebase RTDB) ----------------
  function getOnlineAPI() {
    return window.BombermanOnline || null;
  }

  function showOnlineStatus(msg, isInfo) {
    if (!onlineStatusMsg) return;
    if (!msg) {
      onlineStatusMsg.classList.add("hidden");
      onlineStatusMsg.textContent = "";
      return;
    }
    onlineStatusMsg.textContent = msg;
    onlineStatusMsg.classList.toggle("is-info", !!isInfo);
    onlineStatusMsg.classList.remove("hidden");
  }

  let copyToastTimer = null;
  function showCopyToast(msg) {
    if (!lobbyCopyToast) return;
    lobbyCopyToast.textContent = msg;
    lobbyCopyToast.classList.remove("hidden");
    if (copyToastTimer) clearTimeout(copyToastTimer);
    copyToastTimer = setTimeout(() => {
      lobbyCopyToast.classList.add("hidden");
    }, 1800);
  }

  async function copyText(text, okMsg) {
    try {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        await navigator.clipboard.writeText(text);
        showCopyToast(okMsg);
        return;
      }
    } catch (_) {}
    // Fallback
    try {
      const ta = document.createElement("textarea");
      ta.value = text;
      ta.style.position = "fixed";
      ta.style.opacity = "0";
      document.body.appendChild(ta);
      ta.select();
      document.execCommand("copy");
      document.body.removeChild(ta);
      showCopyToast(okMsg);
    } catch (_) {
      showCopyToast("複製失敗，請手動選取");
    }
  }

  function pushNetEvent(ev) {
    if (state.mode !== "online" || !onlineCtx.isHost) return;
    onlineCtx.pendingEvents.push(Object.assign({ id: ++onlineCtx.nextEventId }, ev));
    if (onlineCtx.pendingEvents.length > 24) {
      onlineCtx.pendingEvents.shift();
    }
  }

  function buildHostSnapshot() {
    return {
      scene: state.scene,
      roundNum: onlineCtx.lastRoundNum,
      mapId: state.mapId,
      mapSeed: onlineCtx.mapSeed || 1,
      matchTime: Math.round(state.matchTime * 100) / 100,
      suddenDeathActive: !!state.suddenDeathActive,
      gridStr: M.encodeGrid(state.grid),
      winnerId: state.winnerId || null,
      winReason: state.winReason || "",
      maxChain: state.maxChain || 0,
      bricksBySlot: Object.assign({}, state.bricksBySlot),
      matchBricksTotal: state.matchBricksTotal || 0,
      banner: state.banner
        ? { text: state.banner.text, color: state.banner.color, timer: Math.round(state.banner.timer * 100) / 100 }
        : null,
      players: state.players.map((p) => ({
        id: p.id,
        label: p.label,
        isAI: !!p.isAI,
        aiDifficulty: p.isAI ? (p.aiDifficulty || "advanced") : null,
        x: Math.round(p.x * 10) / 10,
        y: Math.round(p.y * 10) / 10,
        gx: p.gx,
        gy: p.gy,
        vx: Math.round(p.vx * 10) / 10,
        vy: Math.round(p.vy * 10) / 10,
        facing: p.facing,
        lives: p.lives,
        maxBombs: p.maxBombs,
        curBombs: p.curBombs,
        power: p.power,
        speedLevel: p.speedLevel,
        canKick: !!p.canKick,
        hasShield: !!p.hasShield,
        invinc: Math.round(p.invinc * 100) / 100,
        hitFlashTimer: Math.round(p.hitFlashTimer * 100) / 100,
        placeSquash: Math.round(p.placeSquash * 100) / 100,
        kickAnim: Math.round(p.kickAnim * 100) / 100,
        dead: !!p.dead,
        deathCause: p.deathCause || null
      })),
      bombs: state.bombs.map((b) => ({
        gx: b.gx,
        gy: b.gy,
        x: Math.round(b.x * 10) / 10,
        y: Math.round(b.y * 10) / 10,
        ownerId: b.ownerId,
        power: b.power,
        timer: Math.round(b.timer * 100) / 100,
        maxTimer: b.maxTimer,
        sliding: !!b.sliding,
        slideDx: b.slideDx || 0,
        slideDy: b.slideDy || 0,
        seed: Math.round((b.seed || 0) * 100) / 100,
        pt: b.passThroughIds ? Array.from(b.passThroughIds) : []
      })),
      items: state.items.map((it) => ({
        gx: it.gx,
        gy: it.gy,
        type: it.type,
        protectTimer: Math.round(it.protectTimer * 100) / 100
      })),
      explosions: state.explosions.map((ex) => ({
        gx: ex.gx,
        gy: ex.gy,
        cells: ex.cells,
        arms: ex.arms,
        ownerId: ex.ownerId,
        chainLevel: ex.chainLevel || 0,
        elapsed: Math.round(ex.elapsed * 100) / 100,
        coreDuration: ex.coreDuration,
        totalDuration: ex.totalDuration
      })),
      sdWarnings: state.sdWarnings.map((w) => ({
        x: w.x,
        y: w.y,
        timer: Math.round(w.timer * 100) / 100,
        duration: w.duration
      })),
      fallingBlocks: state.fallingBlocks.map((fb) => ({
        x: fb.x,
        y: fb.y,
        timer: Math.round(fb.timer * 100) / 100,
        duration: fb.duration
      })),
      ev: onlineCtx.pendingEvents.slice()
    };
  }

  function maybePublishSnapshot(force) {
    const api = getOnlineAPI();
    if (!api || state.mode !== "online" || !onlineCtx.isHost || !onlineCtx.active) return;
    const now = performance.now();
    if (!force && now - onlineCtx.lastSnapSentAt < 50) return;
    onlineCtx.lastSnapSentAt = now;
    api.publishSnapshot(buildHostSnapshot(), force);
  }

  function sendLocalOnlineInput(force) {
    const api = getOnlineAPI();
    if (!api || state.mode !== "online" || onlineCtx.isHost || !onlineCtx.active) return;
    const slotId = state.localSlotId;
    if (!slotId) return;
    const vec = getActiveDirVector(slotId);
    api.sendInput({
      dx: vec.dx,
      dy: vec.dy,
      bombSeq: onlineCtx.clientBombSeq,
      force: !!force
    });
  }

  function replayNetEvents(events) {
    if (!events || !events.length) return;
    for (let i = 0; i < events.length; i++) {
      const ev = events[i];
      if (!ev || !ev.id || ev.id <= onlineCtx.lastAppliedEventId) continue;
      onlineCtx.lastAppliedEventId = ev.id;

      if (ev.t === "place") {
        AudioFX.playPlaceBomb();
        spawnDustBurst(ev.x, ev.y + 12, 4);
      } else if (ev.t === "exp") {
        AudioFX.playExplosion(ev.chain || 0, ev.pwr || 2);
        const shakeBoost = Math.min(18, 6.5 + (ev.chain || 0) * 3.0 + (ev.pwr || 2) * 0.55);
        state.shakeMag = Math.max(state.shakeMag, shakeBoost);
        const cx = ev.gx * TSIZE + TSIZE / 2;
        const cy = TOP_PAD + ev.gy * TSIZE + TSIZE / 2;
        spawnRing(cx, cy, "#fde047");
        if (ev.cells) {
          ev.cells.forEach((c) => {
            const existing = state.scorches.find((s) => s.x === c.x && s.y === c.y);
            if (existing) existing.life = existing.maxLife;
            else state.scorches.push({ x: c.x, y: c.y, life: 7.0, maxLife: 7.0 });
          });
          spawnExplosionSparks(ev.gx, ev.gy, ev.cells);
        }
        if (ev.broke) AudioFX.playBrickBreak();
      } else if (ev.t === "brick") {
        spawnBrickShards(ev.gx, ev.gy);
      } else if (ev.t === "kick") {
        AudioFX.playKick();
        spawnDustBurst(ev.x, ev.y + 10, 6);
      } else if (ev.t === "bstop") {
        AudioFX.playBombStop();
      } else if (ev.t === "pickup") {
        AudioFX.playItemPickup(ev.item);
        spawnPopup(ev.x, ev.y - 24, ev.txt || "", ev.col || "#fef08a");
        spawnRing(ev.x, ev.y, ev.col || "#fef08a");
      } else if (ev.t === "shield") {
        AudioFX.playShieldBreak();
        spawnPopup(ev.x, ev.y - 26, "護盾格擋!", "#67e8f9");
        spawnShieldShatter(ev.x, ev.y);
      } else if (ev.t === "hit") {
        AudioFX.playPlayerHit();
        state.shakeMag = Math.max(state.shakeMag, 10);
        spawnPopup(ev.x, ev.y - 26, "-1 HP", "#fca5a5");
      } else if (ev.t === "ko") {
        AudioFX.playPlayerHit();
        state.shakeMag = Math.max(state.shakeMag, 12);
        spawnPopup(ev.x, ev.y - 28, ev.txt || "KO!", "#f87171");
        spawnConfettiOrSparks(ev.x, ev.y, "#f87171", 14);
      } else if (ev.t === "sd_alarm") {
        AudioFX.playSuddenDeathAlarm();
        state.shakeMag = Math.max(state.shakeMag, 8);
      } else if (ev.t === "iron_drop") {
        AudioFX.playIronDrop();
        state.shakeMag = Math.max(state.shakeMag, 6.5);
        spawnDustBurst(ev.x * TSIZE + TSIZE / 2, TOP_PAD + ev.y * TSIZE + TSIZE / 2, 10);
      } else if (ev.t === "cd_go") {
        AudioFX.playCountdown(true);
      } else if (ev.t === "win") {
        const w = state.players.find((p) => p.id === ev.id2);
        if (w) spawnConfettiOrSparks(w.x, w.y - 10, "#fde047", 28);
        AudioFX.playVictory();
      } else if (ev.t === "draw") {
        AudioFX.playDraw();
      }
    }
  }

  function applyClientSnapshot(snap) {
    if (!snap || !onlineCtx.active || onlineCtx.isHost) return;
    if (snap.roundNum && snap.roundNum !== onlineCtx.lastRoundNum) return;
    const api = getOnlineAPI();

    if (snap.mapId && (snap.mapId !== state.mapId || snap.mapSeed !== onlineCtx.mapSeed)) {
      const seeded = M.generateMapState(snap.mapId, M.createSeededRng(snap.mapSeed || 1));
      R.invalidateCache();
      state.mapId = snap.mapId;
      state.mapDef = seeded.mapDef;
      state.brickVariants = seeded.brickVariants;
      onlineCtx.mapSeed = snap.mapSeed || 1;
    }

    if (snap.gridStr) {
      state.grid = M.decodeGrid(snap.gridStr);
    }

    state.matchTime = typeof snap.matchTime === "number" ? snap.matchTime : state.matchTime;
    state.suddenDeathActive = !!snap.suddenDeathActive;
    state.maxChain = snap.maxChain || 0;
    state.matchBricksTotal = snap.matchBricksTotal || 0;
    state.bricksBySlot = Object.assign({ P1: 0, P2: 0, P3: 0, P4: 0, AI: 0 }, snap.bricksBySlot || {});
    state.banner = snap.banner || null;

    // Smoothly reconcile players by slot id
    const snapPlayers = api ? api.toArray(snap.players) : (snap.players || []);
    const rosterChanged =
      state.players.length !== snapPlayers.length ||
      snapPlayers.some((sp, idx) => !state.players[idx] || state.players[idx].id !== sp.id);
    if (rosterChanged) {
      state.players = snapPlayers.map((sp) => {
        const ch = createCharacter(sp.id, sp.label, sp.gx, sp.gy, !!sp.isAI, sp.aiDifficulty || "advanced");
        ch.x = sp.x;
        ch.y = sp.y;
        ch.targetX = sp.x;
        ch.targetY = sp.y;
        return ch;
      });
    }
    snapPlayers.forEach((sp) => {
      const p = state.players.find((x) => x.id === sp.id);
      if (!p) return;
      p.label = sp.label;
      p.isAI = !!sp.isAI;
      if (sp.aiDifficulty) p.aiDifficulty = sp.aiDifficulty;
      p.targetX = sp.x;
      p.targetY = sp.y;
      if (Math.hypot(p.x - sp.x, p.y - sp.y) > TSIZE * 2) {
        p.x = sp.x;
        p.y = sp.y;
      }
      p.gx = sp.gx;
      p.gy = sp.gy;
      p.vx = sp.vx;
      p.vy = sp.vy;
      p.facing = sp.facing;
      p.lives = sp.lives;
      p.maxBombs = sp.maxBombs;
      p.curBombs = sp.curBombs;
      p.power = sp.power;
      p.speedLevel = sp.speedLevel;
      p.canKick = !!sp.canKick;
      p.hasShield = !!sp.hasShield;
      p.invinc = sp.invinc || 0;
      p.hitFlashTimer = sp.hitFlashTimer || 0;
      p.placeSquash = sp.placeSquash || 0;
      p.kickAnim = sp.kickAnim || 0;
      p.dead = !!sp.dead;
      p.deathCause = sp.deathCause || null;
    });

    const snapBombs = api ? api.toArray(snap.bombs) : (snap.bombs || []);
    state.bombs = snapBombs.map((b) => ({
      gx: b.gx,
      gy: b.gy,
      x: b.x,
      y: b.y,
      ownerId: b.ownerId,
      power: b.power,
      timer: b.timer,
      maxTimer: b.maxTimer || BOMB_FUSE,
      sliding: !!b.sliding,
      slideDx: b.slideDx || 0,
      slideDy: b.slideDy || 0,
      seed: b.seed || 0,
      exploded: false,
      passThroughIds: new Set(api ? api.toArray(b.pt) : (b.pt || []))
    }));

    state.items = api ? api.toArray(snap.items) : (snap.items || []);
    const snapExps = api ? api.toArray(snap.explosions) : (snap.explosions || []);
    state.explosions = snapExps.map((ex) => ({
      gx: ex.gx,
      gy: ex.gy,
      cells: api ? api.toArray(ex.cells) : (ex.cells || []),
      arms: api ? api.toArray(ex.arms) : (ex.arms || []),
      ownerId: ex.ownerId || null,
      chainLevel: ex.chainLevel || 0,
      elapsed: ex.elapsed || 0,
      coreDuration: ex.coreDuration || EXPLOSION_CORE,
      totalDuration: ex.totalDuration || EXPLOSION_TOTAL
    }));
    state.sdWarnings = api ? api.toArray(snap.sdWarnings) : (snap.sdWarnings || []);
    state.fallingBlocks = api ? api.toArray(snap.fallingBlocks) : (snap.fallingBlocks || []);

    const snapEvents = api ? api.toArray(snap.ev) : (snap.ev || []);
    replayNetEvents(snapEvents);

    if (
      snap.scene === "RESULT" &&
      (state.scene === "COUNTDOWN" || state.scene === "PLAYING")
    ) {
      state.scene = "RESULT";
      state.winnerId = snap.winnerId || null;
      state.winReason = snap.winReason || "";
      state.resultRevealTimer = RESULT_REVEAL_DELAY;
      clearAllDirStacks();
      resetTouchInputs();
      recordMatchResult();
    } else if (snap.scene === "PLAYING" || snap.scene === "COUNTDOWN") {
      if (state.scene !== "PAUSED") {
        state.scene = snap.scene;
      }
      if (!onlineLobbyModal.classList.contains("hidden")) {
        onlineLobbyModal.classList.add("hidden");
      }
      mainMenuEl.classList.add("hidden");
      resultModalEl.classList.add("hidden");
    }

    updateTouchVisibility();
    updateHUD();
  }

  const ONLINE_AI_META_MAP = {
    easy: { aiKey: "rookie", short: "新手" },
    medium: { aiKey: "advanced", short: "進階" },
    hard: { aiKey: "master", short: "大師" }
  };

  function getRoomMeta(room) {
    const api = getOnlineAPI();
    if (api && typeof api.normalizeRoomMeta === "function") {
      return api.normalizeRoomMeta(room);
    }
    const m = room && room.meta;
    const diff = m && ONLINE_AI_META_MAP[m.aiDifficulty] ? m.aiDifficulty : "medium";
    return {
      fillAI: !!(m && m.fillAI),
      aiDifficulty: diff
    };
  }

  function getOnlineAiInfo(diffKey) {
    return ONLINE_AI_META_MAP[diffKey] || ONLINE_AI_META_MAP.medium;
  }

  function buildOnlinePlayersFromRoom(room, isHostSide) {
    const api = getOnlineAPI();
    const meta = getRoomMeta(room);
    const aiInfo = getOnlineAiInfo(meta.aiDifficulty);
    const maxP = Math.min(4, Math.max(2, Number(room.maxPlayers) || 2));
    const connected = api ? api.getConnectedPlayers(room) : [];
    const bySlot = new Map();
    connected.forEach((rp) => {
      if (rp && typeof rp.slot === "number") bySlot.set(rp.slot, rp);
    });

    const list = [];
    for (let s = 0; s < maxP; s++) {
      const slotId = M.SLOT_IDS[s];
      const sp = M.SPAWN_LIST[s] || M.SPAWNS.p1;
      const rp = bySlot.get(s);
      if (rp) {
        const ch = createCharacter(slotId, rp.name || slotId, sp.gx, sp.gy, false);
        ch.clientId = rp.clientId;
        ch.facing = slotId === "P1" || slotId === "P3" ? "down" : "up";
        if (!isHostSide) {
          ch.targetX = ch.x;
          ch.targetY = ch.y;
        }
        list.push(ch);
      } else if (meta.fillAI) {
        const label = `${aiInfo.short}AI #${s + 1}`;
        const ch = createCharacter(slotId, label, sp.gx, sp.gy, true, aiInfo.aiKey);
        ch.clientId = null;
        ch.aiThinkTimer = 0.12 + s * 0.04;
        ch.facing = slotId === "P1" || slotId === "P3" ? "down" : "up";
        if (!isHostSide) {
          ch.targetX = ch.x;
          ch.targetY = ch.y;
        }
        list.push(ch);
      }
    }
    return list;
  }

  function renderOnlineLobby(room) {
    if (!room) return;
    const api = getOnlineAPI();
    const myCid = api.getClientId();
    const host = room.hostId === myCid;
    const maxP = Math.min(4, Math.max(2, Number(room.maxPlayers) || 2));
    const meta = getRoomMeta(room);
    const aiInfo = getOnlineAiInfo(meta.aiDifficulty);
    const playersArr = Object.values(room.players || {}).filter((p) => p && p.connected !== false);
    const bySlot = new Map();
    playersArr.forEach((p) => bySlot.set(p.slot, p));

    const humanCount = playersArr.length;
    const emptyCount = Math.max(0, maxP - humanCount);
    const aiCount = meta.fillAI ? emptyCount : 0;
    const modeTitle = room.roomType === "ffa" ? "大亂鬥" : "1v1 單挑房";
    lobbyRoomTypeBadge.textContent =
      meta.fillAI && aiCount > 0
        ? `${modeTitle} (${humanCount}真人 + ${aiCount} AI)`
        : `${modeTitle} (${humanCount}/${maxP}人)`;
    lobbyRoomCode.textContent = room.code || api.getRoomCode() || "-----";

    const slotsHtml = [];
    for (let s = 0; s < maxP; s++) {
      const slotId = M.SLOT_IDS[s];
      const p = bySlot.get(s);
      if (p) {
        const isMe = p.clientId === myCid;
        const isSlotHost = p.clientId === room.hostId;
        const pills = [
          isSlotHost ? `<span class="slot-pill is-host">房主</span>` : "",
          isMe ? `<span class="slot-pill">你</span>` : "",
          isSlotHost
            ? `<span class="slot-pill is-ready">就緒</span>`
            : p.ready
            ? `<span class="slot-pill is-ready">已準備</span>`
            : `<span class="slot-pill is-wait">未準備</span>`
        ].join("");
        slotsHtml.push(`
          <div class="lobby-slot is-${slotId.toLowerCase()}">
            <div class="lobby-slot-top">
              <span class="lobby-slot-id">${slotId}</span>
              <div class="lobby-slot-tags">${pills}</div>
            </div>
            <div class="lobby-slot-name">${escapeHtml(p.name || slotId)}</div>
          </div>
        `);
      } else if (meta.fillAI) {
        slotsHtml.push(`
          <div class="lobby-slot is-ai-fill is-${slotId.toLowerCase()}">
            <div class="lobby-slot-top">
              <span class="lobby-slot-id">${slotId}</span>
              <div class="lobby-slot-tags">
                <span class="slot-pill is-ai">AI 補位</span>
                <span class="slot-pill is-ready">就緒</span>
              </div>
            </div>
            <div class="lobby-slot-name">AI（${aiInfo.short}）#${s + 1}</div>
          </div>
        `);
      } else {
        slotsHtml.push(`
          <div class="lobby-slot is-empty is-${slotId.toLowerCase()}">
            <div class="lobby-slot-top">
              <span class="lobby-slot-id">${slotId}</span>
              <span class="slot-pill is-wait">空位</span>
            </div>
            <div class="lobby-slot-name">等待玩家加入...</div>
          </div>
        `);
      }
    }
    lobbyPlayersGrid.innerHTML = slotsHtml.join("");

    // Map selector buttons (Host clickable, Guests read-only)
    document.querySelectorAll("[data-lobby-map]").forEach((btn) => {
      btn.classList.toggle("is-selected", btn.dataset.lobbyMap === room.mapId);
      btn.disabled = !host;
    });
    lobbyMapLabel.textContent = host ? "對戰地圖（點擊切換）" : "對戰地圖（房主選擇中）";

    // AI fill-in switch & difficulty selector (Host clickable, Guests synced read-only)
    if (lobbyAiToggleLabel) {
      lobbyAiToggleLabel.textContent = host ? "空位補 AI（點擊切換）" : "空位補 AI（房主設定）";
    }
    if (btnLobbyFillAi) {
      btnLobbyFillAi.classList.toggle("is-on", meta.fillAI);
      btnLobbyFillAi.setAttribute("aria-checked", meta.fillAI ? "true" : "false");
      btnLobbyFillAi.disabled = !host;
    }
    if (lobbyFillAiState) {
      lobbyFillAiState.textContent = meta.fillAI ? "開啟" : "關閉";
    }
    const diffLocked = !meta.fillAI;
    if (lobbyAiDiffSection) {
      lobbyAiDiffSection.classList.toggle("is-disabled", diffLocked);
      lobbyAiDiffSection.setAttribute("aria-disabled", diffLocked ? "true" : "false");
    }
    if (lobbyAiDiffLabel) {
      lobbyAiDiffLabel.textContent = diffLocked
        ? "補位 AI 難度（補位關閉中）"
        : host
        ? "補位 AI 難度（點擊切換）"
        : "補位 AI 難度（房主設定）";
    }
    document.querySelectorAll("[data-lobby-ai-diff]").forEach((btn) => {
      btn.classList.toggle("is-selected", btn.dataset.lobbyAiDiff === meta.aiDifficulty);
      btn.disabled = !host || diffLocked;
      btn.tabIndex = !host || diffLocked ? -1 : 0;
    });

    const nonHostPlayers = playersArr.filter((p) => p.clientId !== room.hostId);
    const allGuestsReady = nonHostPlayers.every((p) => !!p.ready);
    const minHumans = meta.fillAI ? 1 : 2;
    const canStart = host && humanCount >= minHumans && allGuestsReady;

    btnOnlineStart.classList.toggle("hidden", !host);
    btnOnlineStart.disabled = !canStart;
    btnOnlineReady.classList.toggle("hidden", host);

    if (!host) {
      const me = room.players && room.players[myCid];
      btnOnlineReady.textContent = me && me.ready ? "取消準備" : "點擊準備";
      btnOnlineReady.classList.toggle("is-primary", !(me && me.ready));
      btnOnlineReady.classList.toggle("is-amber", !!(me && me.ready));
      lobbyHint.textContent =
        !meta.fillAI && humanCount < 2
          ? "等待更多玩家加入..."
          : me && me.ready
          ? meta.fillAI && aiCount > 0
            ? `已準備，開戰後剩餘 ${aiCount} 個空位將由 ${aiInfo.short} AI 補位...`
            : "已準備，等待房主開戰..."
          : "請按「點擊準備」";
    } else {
      if (!meta.fillAI && humanCount < 2) {
        lobbyHint.textContent = "至少 2 位玩家即可開戰（或開啟「空位補 AI」立即開打）";
      } else if (!allGuestsReady) {
        lobbyHint.textContent = "等待其他玩家準備完成...";
      } else if (meta.fillAI && aiCount > 0) {
        lobbyHint.textContent = `已就緒！開戰將補上 ${aiCount} 名 ${aiInfo.short} AI（有朋友加入會優先取代空位）`;
      } else {
        lobbyHint.textContent = "所有玩家已就緒，可以開戰！";
      }
    }
  }

  function escapeHtml(str) {
    return String(str || "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function startOnlineHostMatch(room) {
    const api = getOnlineAPI();
    const mapSeed = Math.floor(Math.random() * 2147483647) || 1;
    const chosenMap = room.mapId || prefs.mapId || "classic";
    const gen = M.generateMapState(chosenMap, M.createSeededRng(mapSeed));
    R.invalidateCache();

    onlineCtx.active = true;
    onlineCtx.isHost = true;
    onlineCtx.roomCode = room.code;
    onlineCtx.localSlotId = api.getMySlotId(room) || "P1";
    onlineCtx.mapSeed = mapSeed;
    onlineCtx.lastRoundNum = (room.roundNum || 0) + 1;
    onlineCtx.pendingEvents = [];
    onlineCtx.nextEventId = 0;
    onlineCtx.lastAppliedEventId = 0;
    onlineCtx.lastBombSeqBySlot = { P1: 0, P2: 0, P3: 0, P4: 0 };
    onlineCtx.remoteInputs = {};
    onlineCtx.hostDisconnectShown = false;

    state.scene = "COUNTDOWN";
    state.mode = "online";
    state.localSlotId = onlineCtx.localSlotId;
    state.mapId = gen.mapDef.id;
    state.mapDef = gen.mapDef;
    state.grid = gen.grid;
    state.brickVariants = gen.brickVariants;
    state.bombs = [];
    state.explosions = [];
    state.items = [];
    state.particles = [];
    state.popups = [];
    state.scorches = [];
    state.sdSpiral = M.generateSuddenDeathSpiral(gen.grid);
    state.sdIndex = 0;
    state.sdTimer = 0;
    state.sdWarnings = [];
    state.fallingBlocks = [];
    state.suddenDeathActive = false;
    state.matchTime = MATCH_DURATION;
    state.countdownTimer = 0.85;
    state.countdownStage = 0;
    state.resultRevealTimer = 0;
    state.resultRecorded = false;
    state.winnerId = null;
    state.winReason = "";
    state.bricksBySlot = { P1: 0, P2: 0, P3: 0, P4: 0, AI: 0 };
    state.p1BricksBroken = 0;
    state.p2BricksBroken = 0;
    state.aiBricksBroken = 0;
    state.matchBricksTotal = 0;
    state.maxChain = 0;
    state.shakeMag = 0;
    state.banner = { text: "READY", color: "#fbbf24", timer: 0.45 };

    state.players = buildOnlinePlayersFromRoom(room, true);

    clearAllDirStacks();
    resetTouchInputs();
    lastHudSignature = "";
    lastTs = 0;

    hudModeLabel.textContent = `${state.mapDef.name} · 房號 ${room.code}`;
    mainMenuEl.classList.add("hidden");
    onlineLobbyModal.classList.add("hidden");
    pauseModalEl.classList.add("hidden");
    helpModalEl.classList.add("hidden");
    resultModalEl.classList.add("hidden");

    updateTouchVisibility();
    updateHUD();
    AudioFX.playCountdown(false);

    const initialSnap = buildHostSnapshot();
    onlineCtx.lastSnapSentAt = performance.now();
    api.startMatch({ mapId: state.mapId, mapSeed, initialSnap }).catch((err) => {
      console.warn("[BombermanOnline] startMatch failed:", err);
    });
  }

  function startOnlineClientMatch(room) {
    const api = getOnlineAPI();
    onlineCtx.active = true;
    onlineCtx.isHost = false;
    onlineCtx.roomCode = room.code;
    onlineCtx.localSlotId = api.getMySlotId(room);
    onlineCtx.mapSeed = room.mapSeed || 1;
    onlineCtx.lastRoundNum = room.roundNum || 0;
    onlineCtx.lastAppliedEventId = 0;
    onlineCtx.clientBombSeq = 0;
    onlineCtx.hostDisconnectShown = false;

    const gen = M.generateMapState(room.mapId || "classic", M.createSeededRng(onlineCtx.mapSeed));
    R.invalidateCache();

    state.scene = "COUNTDOWN";
    state.mode = "online";
    state.localSlotId = onlineCtx.localSlotId;
    state.mapId = gen.mapDef.id;
    state.mapDef = gen.mapDef;
    state.grid = gen.grid;
    state.brickVariants = gen.brickVariants;
    state.bombs = [];
    state.explosions = [];
    state.items = [];
    state.particles = [];
    state.popups = [];
    state.scorches = [];
    state.sdWarnings = [];
    state.fallingBlocks = [];
    state.suddenDeathActive = false;
    state.matchTime = MATCH_DURATION;
    state.resultRevealTimer = 0;
    state.resultRecorded = false;
    state.winnerId = null;
    state.winReason = "";
    state.bricksBySlot = { P1: 0, P2: 0, P3: 0, P4: 0, AI: 0 };
    state.matchBricksTotal = 0;
    state.maxChain = 0;
    state.shakeMag = 0;
    state.banner = { text: "READY", color: "#fbbf24", timer: 0.45 };

    state.players = buildOnlinePlayersFromRoom(room, false);

    clearAllDirStacks();
    resetTouchInputs();
    lastHudSignature = "";
    lastTs = 0;

    hudModeLabel.textContent = `${state.mapDef.name} · 房號 ${room.code}`;
    mainMenuEl.classList.add("hidden");
    onlineLobbyModal.classList.add("hidden");
    pauseModalEl.classList.add("hidden");
    helpModalEl.classList.add("hidden");
    resultModalEl.classList.add("hidden");

    updateTouchVisibility();
    updateHUD();
    AudioFX.playCountdown(false);
    sendLocalOnlineInput(true);
    if (room.snap && (!room.snap.roundNum || room.snap.roundNum === onlineCtx.lastRoundNum)) {
      applyClientSnapshot(room.snap);
    }
  }

  function handleRoomUpdate(room) {
    const api = getOnlineAPI();
    if (!room) {
      if (onlineCtx.active) {
        onlineCtx.active = false;
        onlineCtx.isHost = false;
        onlineCtx.roomCode = null;
        onlineCtx.roomData = null;
        onlineCtx.localSlotId = null;
        state.localSlotId = null;
        onlineLobbyModal.classList.add("hidden");
        showOnlineStatus("房間已關閉或已離開。", true);
        resetToMenu();
      }
      return;
    }

    onlineCtx.roomData = room;
    onlineCtx.roomCode = room.code;
    onlineCtx.isHost = api.isHost(room);
    onlineCtx.localSlotId = api.getMySlotId(room);
    state.localSlotId = onlineCtx.localSlotId;

    // Preview the selected map behind the waiting lobby
    if (room.status === "lobby") {
      onlineCtx.lastRoundNum = room.roundNum || 0;
      if (room.mapId && room.mapId !== state.mapId) {
        const gen = M.generateMapState(room.mapId);
        R.invalidateCache();
        state.mapId = gen.mapDef.id;
        state.mapDef = gen.mapDef;
        state.grid = gen.grid;
        state.brickVariants = gen.brickVariants;
      }
      state.scene = "MENU";
      mainMenuEl.classList.add("hidden");
      pauseModalEl.classList.add("hidden");
      helpModalEl.classList.add("hidden");
      resultModalEl.classList.add("hidden");
      onlineLobbyModal.classList.remove("hidden");
      renderOnlineLobby(room);
      updateTouchVisibility();
      return;
    }

    // Host/Client match launch triggered by roundNum advancing
    if (
      (room.status === "countdown" || room.status === "playing") &&
      !onlineCtx.isHost &&
      (room.roundNum || 0) !== onlineCtx.lastRoundNum
    ) {
      startOnlineClientMatch(room);
    }

    // Check host disconnect during active online match for clients
    if (
      !onlineCtx.isHost &&
      (state.scene === "COUNTDOWN" || state.scene === "PLAYING") &&
      room.players &&
      room.players[room.hostId] &&
      room.players[room.hostId].connected === false &&
      !onlineCtx.hostDisconnectShown
    ) {
      onlineCtx.hostDisconnectShown = true;
      state.scene = "RESULT";
      state.winnerId = null;
      resultTitleEl.textContent = "房主已斷線";
      resultTitleEl.className = "result-title is-draw";
      resultSubEl.textContent = "連線中斷，對戰已結束。";
      resultStatsEl.innerHTML = "";
      resultWaitHint.classList.add("hidden");
      btnRematch.classList.add("hidden");
      btnResultLobby.classList.add("hidden");
      btnResultLeaveRoom.classList.remove("hidden");
      btnResultMenu.classList.add("hidden");
      resultModalEl.classList.remove("hidden");
    }

    // Mark disconnected players out during Host simulation so match always resolves
    if (onlineCtx.isHost && state.scene === "PLAYING" && room.players) {
      state.players.forEach((p) => {
        if (p.dead || !p.clientId) return;
        const rp = room.players[p.clientId];
        if (!rp || rp.connected === false) {
          p.lives = 0;
          p.hasShield = false;
          p.dead = true;
          p.deathCause = "disconnect";
          spawnPopup(p.x, p.y - 26, "離線", "#94a3b8");
          pushNetEvent({ t: "ko", x: p.x, y: p.y, txt: "離線" });
        }
      });
    }

    if (onlineLobbyModal && !onlineLobbyModal.classList.contains("hidden")) {
      renderOnlineLobby(room);
    }
  }

  async function leaveOnlineRoom() {
    const api = getOnlineAPI();
    onlineCtx.active = false;
    onlineCtx.isHost = false;
    onlineCtx.roomCode = null;
    onlineCtx.roomData = null;
    onlineCtx.localSlotId = null;
    state.localSlotId = null;
    onlineLobbyModal.classList.add("hidden");
    if (api) {
      await api.leaveRoom();
    }
    resetToMenu();
  }

  function bindOnlineModule() {
    const api = getOnlineAPI();
    if (!api) return;
    if (inputOnlineName && !inputOnlineName.value) {
      inputOnlineName.value = api.getSavedNickname();
    }
    api.onRoomChange(handleRoomUpdate);
    api.onInputsChange((inputs) => {
      onlineCtx.remoteInputs = inputs || {};
    });
    api.onSnapChange(applyClientSnapshot);
    api.onError((errObj) => {
      showOnlineStatus(errObj.message || "連線發生錯誤", false);
    });
    checkUrlRoomParam();
  }

  function checkUrlRoomParam() {
    try {
      const params = new URLSearchParams(window.location.search);
      const roomParam = params.get("room");
      if (roomParam) {
        const api = getOnlineAPI();
        const cleaned = api
          ? api.sanitizeRoomCode(roomParam)
          : String(roomParam).trim().toUpperCase().replace(/[^A-Z0-9]/g, "").slice(0, 6);
        if (cleaned) {
          prefs.mode = "online";
          if (inputRoomCode) inputRoomCode.value = cleaned;
          syncMenuSelections();
          showOnlineStatus(`已自動填入房號 ${cleaned}，輸入暱稱後即可加入。`, true);
        }
      }
    } catch (_) {}
  }

  // UI Event Bindings
  document.querySelectorAll("[data-mode]").forEach((btn) => {
    btn.addEventListener("click", () => {
      prefs.mode = btn.dataset.mode;
      saveJSON(PREFS_KEY, prefs);
      AudioFX.playUiClick();
      showOnlineStatus("");
      syncMenuSelections();
      blurActiveElement();
    });
  });

  document.querySelectorAll("[data-diff]").forEach((btn) => {
    btn.addEventListener("click", () => {
      if (prefs.mode !== "ai") return;
      prefs.difficulty = btn.dataset.diff;
      saveJSON(PREFS_KEY, prefs);
      AudioFX.playUiClick();
      syncMenuSelections();
      blurActiveElement();
    });
  });

  document.querySelectorAll("[data-room-type]").forEach((btn) => {
    btn.addEventListener("click", () => {
      prefs.roomType = btn.dataset.roomType === "ffa" ? "ffa" : "1v1";
      saveJSON(PREFS_KEY, prefs);
      AudioFX.playUiClick();
      syncMenuSelections();
      blurActiveElement();
    });
  });

  document.querySelectorAll("[data-map]").forEach((btn) => {
    btn.addEventListener("click", () => {
      prefs.mapId = btn.dataset.map;
      saveJSON(PREFS_KEY, prefs);
      AudioFX.playUiClick();
      const gen = M.generateMapState(prefs.mapId);
      R.invalidateCache();
      state.mapDef = gen.mapDef;
      state.grid = gen.grid;
      state.brickVariants = gen.brickVariants;
      syncMenuSelections();
      blurActiveElement();
    });
  });

  if (btnCreateRoom) {
    btnCreateRoom.addEventListener("click", async () => {
      const api = getOnlineAPI();
      if (!api || !api.isAvailable()) {
        showOnlineStatus("Firebase 尚未載入或無法連線，請檢查網絡。", false);
        return;
      }
      btnCreateRoom.disabled = true;
      showOnlineStatus("建立房間中...", true);
      AudioFX.unlock();
      try {
        const room = await api.createRoom({
          nickname: inputOnlineName ? inputOnlineName.value : "",
          roomType: prefs.roomType,
          mapId: prefs.mapId
        });
        onlineCtx.active = true;
        onlineCtx.roomCode = room.code;
        onlineCtx.roomData = room;
        onlineCtx.isHost = true;
        onlineCtx.localSlotId = "P1";
        showOnlineStatus("");
        mainMenuEl.classList.add("hidden");
        onlineLobbyModal.classList.remove("hidden");
        renderOnlineLobby(room);
      } catch (err) {
        const msg = err?.message || "建立房間失敗";
        const detail = err?.code && !msg.includes(err.code) ? `[${err.code}] ${msg}` : msg;
        showOnlineStatus(detail, false);
      } finally {
        btnCreateRoom.disabled = false;
        blurActiveElement();
      }
    });
  }

  if (btnJoinRoom) {
    btnJoinRoom.addEventListener("click", async () => {
      const api = getOnlineAPI();
      if (!api || !api.isAvailable()) {
        showOnlineStatus("Firebase 尚未載入或無法連線，請檢查網絡。", false);
        return;
      }
      btnJoinRoom.disabled = true;
      showOnlineStatus("加入房間中...", true);
      AudioFX.unlock();
      try {
        const code = inputRoomCode ? inputRoomCode.value : "";
        const room = await api.joinRoom({
          roomCode: code,
          nickname: inputOnlineName ? inputOnlineName.value : ""
        });
        onlineCtx.active = true;
        onlineCtx.roomCode = room.code;
        onlineCtx.roomData = room;
        onlineCtx.isHost = api.isHost(room);
        onlineCtx.localSlotId = api.getMySlotId(room);
        showOnlineStatus("");
        mainMenuEl.classList.add("hidden");
        onlineLobbyModal.classList.remove("hidden");
        renderOnlineLobby(room);
      } catch (err) {
        console.error("[joinRoom error]", err);
        const text = err?.isUserMessage
          ? err.message
          : `加入失敗：${err?.code || err?.message || "未知錯誤"}`;
        showOnlineStatus(text, false);
      } finally {
        btnJoinRoom.disabled = false;
        blurActiveElement();
      }
    });
  }

  if (inputRoomCode) {
    inputRoomCode.addEventListener("input", () => {
      inputRoomCode.value = String(inputRoomCode.value || "").trim().toUpperCase().replace(/[^A-Z0-9]/g, "").slice(0, 6);
    });
    inputRoomCode.addEventListener("keydown", (e) => {
      if (e.key === "Enter" && btnJoinRoom) btnJoinRoom.click();
    });
  }

  if (btnCopyCode) {
    btnCopyCode.addEventListener("click", () => {
      const code = onlineCtx.roomCode || "";
      if (code) copyText(code, `已複製房號：${code}`);
      blurActiveElement();
    });
  }

  if (btnCopyLink) {
    btnCopyLink.addEventListener("click", () => {
      const code = onlineCtx.roomCode || "";
      if (code) {
        const base = window.location.href.split("?")[0].split("#")[0];
        copyText(`${base}?room=${code}`, "已複製邀請連結");
      }
      blurActiveElement();
    });
  }

  document.querySelectorAll("[data-lobby-map]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const api = getOnlineAPI();
      if (!api || !onlineCtx.isHost) return;
      AudioFX.playUiClick();
      api.setMap(btn.dataset.lobbyMap);
      blurActiveElement();
    });
  });

  if (btnLobbyFillAi) {
    btnLobbyFillAi.addEventListener("click", () => {
      const api = getOnlineAPI();
      if (!api || !onlineCtx.isHost || !onlineCtx.roomData) return;
      const meta = getRoomMeta(onlineCtx.roomData);
      AudioFX.playUiClick();
      api.setFillAI(!meta.fillAI);
      blurActiveElement();
    });
  }

  document.querySelectorAll("[data-lobby-ai-diff]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const api = getOnlineAPI();
      if (!api || !onlineCtx.isHost || !onlineCtx.roomData) return;
      if (!getRoomMeta(onlineCtx.roomData).fillAI) return;
      AudioFX.playUiClick();
      api.setAIDifficulty(btn.dataset.lobbyAiDiff);
      blurActiveElement();
    });
  });

  if (btnOnlineStart) {
    btnOnlineStart.addEventListener("click", () => {
      if (!onlineCtx.isHost || !onlineCtx.roomData) return;
      AudioFX.unlock();
      AudioFX.playUiClick();
      startOnlineHostMatch(onlineCtx.roomData);
      blurActiveElement();
    });
  }

  if (btnOnlineReady) {
    btnOnlineReady.addEventListener("click", () => {
      const api = getOnlineAPI();
      if (!api || !onlineCtx.roomData) return;
      const me = api.getMyPlayer(onlineCtx.roomData);
      AudioFX.unlock();
      AudioFX.playUiClick();
      api.setReady(!(me && me.ready));
      blurActiveElement();
    });
  }

  if (btnLeaveRoom) btnLeaveRoom.addEventListener("click", leaveOnlineRoom);
  if (btnPauseLeaveRoom) btnPauseLeaveRoom.addEventListener("click", leaveOnlineRoom);
  if (btnResultLeaveRoom) btnResultLeaveRoom.addEventListener("click", leaveOnlineRoom);

  if (btnResultLobby) {
    btnResultLobby.addEventListener("click", () => {
      const api = getOnlineAPI();
      if (api && onlineCtx.isHost) {
        AudioFX.playUiClick();
        api.returnToLobby();
      }
      blurActiveElement();
    });
  }

  document.getElementById("btn-start").addEventListener("click", startMatch);
  document.getElementById("btn-help-menu").addEventListener("click", openHelp);
  document.getElementById("btn-help-close").addEventListener("click", closeHelp);
  document.getElementById("btn-help-pause").addEventListener("click", () => {
    helpReturnScene = "PAUSED";
    helpModalEl.classList.remove("hidden");
    blurActiveElement();
  });

  btnPause.addEventListener("click", () => {
    togglePause();
    blurActiveElement();
  });
  document.getElementById("btn-resume").addEventListener("click", togglePause);
  document.getElementById("btn-pause-restart").addEventListener("click", startMatch);
  document.getElementById("btn-pause-menu").addEventListener("click", resetToMenu);

  document.getElementById("btn-rematch").addEventListener("click", () => {
    if (state.mode === "online") {
      if (onlineCtx.isHost && onlineCtx.roomData) {
        startOnlineHostMatch(onlineCtx.roomData);
      }
      return;
    }
    startMatch();
  });
  document.getElementById("btn-result-menu").addEventListener("click", resetToMenu);

  [btnAudioHud, btnAudioMenu].forEach((btn) => {
    if (!btn) return;
    btn.addEventListener("click", () => {
      AudioFX.toggleMute();
      updateAudioButtons();
      blurActiveElement();
    });
  });

  btnTouchToggle.addEventListener("click", () => {
    const order = ["auto", "on", "off"];
    const next = order[(order.indexOf(prefs.touchMode) + 1) % order.length];
    prefs.touchMode = next;
    saveJSON(PREFS_KEY, prefs);
    AudioFX.playUiClick();
    updateTouchVisibility();
    blurActiveElement();
  });

  window.addEventListener("resize", resizeCanvas);
  window.addEventListener("orientationchange", () => setTimeout(resizeCanvas, 120));
  if (window.visualViewport) {
    window.visualViewport.addEventListener("resize", resizeCanvas);
  }

  // Main Fixed-Capped Delta-Time Loop
  function tick(ts) {
    if (lastTs === 0) lastTs = ts;
    const dt = Math.min(Math.max((ts - lastTs) / 1000, 0), 0.05);
    lastTs = ts;

    const isOnlineClient = state.mode === "online" && !onlineCtx.isHost;

    if (isOnlineClient) {
      if (state.scene === "COUNTDOWN" || state.scene === "PLAYING") {
        // Send local input & smoothly interpolate remote player positions
        sendLocalOnlineInput(false);
        const lerpAlpha = Math.min(1, dt * 20);
        for (let i = 0; i < state.players.length; i++) {
          const p = state.players[i];
          if (typeof p.targetX === "number" && typeof p.targetY === "number") {
            p.x += (p.targetX - p.x) * lerpAlpha;
            p.y += (p.targetY - p.y) * lerpAlpha;
          }
          if (!p.dead && Math.hypot(p.vx, p.vy) > 0.05) {
            p.walkPhase += dt * (11 + p.speedLevel * 1.6);
          }
        }
        updateParticlesAndEffects(dt);
        updateHUD();
      } else if (state.scene === "RESULT") {
        updateExplosionsVisualOnly(dt);
        updateParticlesAndEffects(dt);
        if (state.resultRevealTimer > 0) {
          state.resultRevealTimer -= dt;
          if (state.resultRevealTimer <= 0) showResultModal();
        }
      } else if (state.scene === "MENU") {
        state.animTime += dt;
      }
    } else if (state.scene === "COUNTDOWN") {
      state.countdownTimer -= dt;
      updateParticlesAndEffects(dt);
      if (state.countdownStage === 0 && state.countdownTimer <= 0.36) {
        state.countdownStage = 1;
        state.banner = { text: "BLAST!", color: "#f97316", timer: 0.42 };
        AudioFX.playCountdown(true);
        pushNetEvent({ t: "cd_go" });
        maybePublishSnapshot(true);
      }
      if (state.countdownTimer <= 0) {
        state.scene = "PLAYING";
        if (state.mode === "online" && onlineCtx.isHost) {
          const api = getOnlineAPI();
          if (api) api.setRoomStatus("playing");
          maybePublishSnapshot(true);
        }
      } else if (state.mode === "online" && onlineCtx.isHost) {
        maybePublishSnapshot(false);
      }
      updateHUD();
    } else if (state.scene === "PLAYING") {
      state.matchTime = Math.max(0, state.matchTime - dt);
      updateItems(dt);
      updatePlayers(dt);
      updateBombs(dt);
      updateExplosionsGameplay(dt);
      updateSuddenDeath(dt);
      updateParticlesAndEffects(dt);
      updateHUD();
      const ended = checkMatchEnd();
      if (state.mode === "online" && onlineCtx.isHost) {
        maybePublishSnapshot(ended);
      }
    } else if (state.scene === "RESULT") {
      // Strictly frozen gameplay logic! Visual polish only:
      updateExplosionsVisualOnly(dt);
      updateParticlesAndEffects(dt);
      if (state.resultRevealTimer > 0) {
        state.resultRevealTimer -= dt;
        if (state.resultRevealTimer <= 0) {
          showResultModal();
        }
      }
    } else if (state.scene === "MENU") {
      state.animTime += dt;
    }

    R.render(ctx, state);
    requestAnimationFrame(tick);
  }

  // Listen for Firebase ESM module initialization
  if (window.BombermanOnline) {
    bindOnlineModule();
  } else {
    window.addEventListener("bomberman-online-ready", bindOnlineModule, { once: true });
  }

  // Boot
  updateAudioButtons();
  resetToMenu();
  checkUrlRoomParam();
  resizeCanvas();
  requestAnimationFrame(tick);
})();
