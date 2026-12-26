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

  const PLAYER_HALF = 17.5;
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
  const CORNER_SLIDE_THRESH = 28;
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
  const hudP1Card = document.getElementById("hud-p1");
  const hudP2Card = document.getElementById("hud-p2");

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
    touchMode: "auto" // "auto" | "on" | "off"
  };
  let prefs = Object.assign({}, defaultPrefs, loadJSON(PREFS_KEY, {}));
  if (!["ai", "local"].includes(prefs.mode)) prefs.mode = "ai";
  if (!["rookie", "advanced", "master"].includes(prefs.difficulty)) prefs.difficulty = "advanced";
  if (!M.MAPS.some((m) => m.id === prefs.mapId)) prefs.mapId = "classic";
  if (!["auto", "on", "off"].includes(prefs.touchMode)) prefs.touchMode = "auto";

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
    matchBricksBroken: 0,
    maxChain: 0,
    shakeMag: 0,
    animTime: 0,
    banner: null
  };

  // Input state (Last-Key Priority via dirStacks)
  const dirStacks = { P1: [], P2: [] };
  const touchDirState = { active: false, pointerId: null, dir: null };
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
    return true;
  }

  function tryCornerSlideX(actor, stepX) {
    // Player wanted to move horizontally by stepX, blocked ahead
    const targetX = actor.x + stepX;
    const checkTop = isBlockedForActor(targetX, actor.y - PLAYER_HALF - 4, actor);
    const checkBot = isBlockedForActor(targetX, actor.y + PLAYER_HALF + 4, actor);
    const slideAmt = Math.abs(stepX) * 0.92;
    const gx = worldToGridX(actor.x);
    const gy = worldToGridY(actor.y);
    const rowCenter = TOP_PAD + gy * TSIZE + TSIZE / 2;

    if (!checkTop && checkBot) {
      // Shift gently toward the row above if close to the corner
      const targetRowY = TOP_PAD + (gy - 1) * TSIZE + TSIZE / 2;
      const distToOpen = Math.abs(actor.y - targetRowY);
      if (distToOpen <= TSIZE + CORNER_SLIDE_THRESH) {
        const ny = actor.y - Math.min(slideAmt, Math.max(0.5, actor.y - targetRowY));
        if (!isBlockedForActor(actor.x, ny, actor)) {
          actor.y = ny;
          return true;
        }
      }
    } else if (!checkBot && checkTop) {
      const targetRowY = TOP_PAD + (gy + 1) * TSIZE + TSIZE / 2;
      const distToOpen = Math.abs(targetRowY - actor.y);
      if (distToOpen <= TSIZE + CORNER_SLIDE_THRESH) {
        const ny = actor.y + Math.min(slideAmt, Math.max(0.5, targetRowY - actor.y));
        if (!isBlockedForActor(actor.x, ny, actor)) {
          actor.y = ny;
          return true;
        }
      }
    } else if (!checkTop && !checkBot) {
      // Center-align inside current corridor row when grazing a pillar edge
      const dy = rowCenter - actor.y;
      if (Math.abs(dy) > 1 && Math.abs(dy) <= CORNER_SLIDE_THRESH) {
        const ny = actor.y + Math.sign(dy) * Math.min(slideAmt, Math.abs(dy));
        if (!isBlockedForActor(actor.x, ny, actor)) {
          actor.y = ny;
          return true;
        }
      }
    }

    // Fallback: direct snap toward nearest open neighboring tile within CORNER_SLIDE_THRESH
    const probes = [-1, 1];
    for (let i = 0; i < probes.length; i++) {
      const py = gy + probes[i];
      const probeX = worldToGridX(actor.x + Math.sign(stepX) * (PLAYER_HALF + 6));
      if (!isSolidTile(probeX, py) && !findBombAtTile(probeX, py)) {
        const openCenterY = TOP_PAD + py * TSIZE + TSIZE / 2;
        const delta = openCenterY - actor.y;
        if (Math.abs(delta) <= TSIZE * 0.9 && Math.abs(actor.y - rowCenter) > 4) {
          const ny = actor.y + Math.sign(delta) * Math.min(slideAmt, Math.abs(delta));
          if (!isBlockedForActor(actor.x, ny, actor)) {
            actor.y = ny;
            return true;
          }
        }
      }
    }
    return false;
  }

  function tryCornerSlideY(actor, stepY) {
    const targetY = actor.y + stepY;
    const checkLeft = isBlockedForActor(actor.x - PLAYER_HALF - 4, targetY, actor);
    const checkRight = isBlockedForActor(actor.x + PLAYER_HALF + 4, targetY, actor);
    const slideAmt = Math.abs(stepY) * 0.92;
    const gx = worldToGridX(actor.x);
    const gy = worldToGridY(actor.y);
    const colCenter = gx * TSIZE + TSIZE / 2;

    if (!checkLeft && checkRight) {
      const targetColX = (gx - 1) * TSIZE + TSIZE / 2;
      if (Math.abs(actor.x - targetColX) <= TSIZE + CORNER_SLIDE_THRESH) {
        const nx = actor.x - Math.min(slideAmt, Math.max(0.5, actor.x - targetColX));
        if (!isBlockedForActor(nx, actor.y, actor)) {
          actor.x = nx;
          return true;
        }
      }
    } else if (!checkRight && checkLeft) {
      const targetColX = (gx + 1) * TSIZE + TSIZE / 2;
      if (Math.abs(targetColX - actor.x) <= TSIZE + CORNER_SLIDE_THRESH) {
        const nx = actor.x + Math.min(slideAmt, Math.max(0.5, targetColX - actor.x));
        if (!isBlockedForActor(nx, actor.y, actor)) {
          actor.x = nx;
          return true;
        }
      }
    } else if (!checkLeft && !checkRight) {
      const dx = colCenter - actor.x;
      if (Math.abs(dx) > 1 && Math.abs(dx) <= CORNER_SLIDE_THRESH) {
        const nx = actor.x + Math.sign(dx) * Math.min(slideAmt, Math.abs(dx));
        if (!isBlockedForActor(nx, actor.y, actor)) {
          actor.x = nx;
          return true;
        }
      }
    }

    const probes = [-1, 1];
    for (let i = 0; i < probes.length; i++) {
      const px = gx + probes[i];
      const probeY = worldToGridY(actor.y + Math.sign(stepY) * (PLAYER_HALF + 6));
      if (!isSolidTile(px, probeY) && !findBombAtTile(px, probeY)) {
        const openCenterX = px * TSIZE + TSIZE / 2;
        const delta = openCenterX - actor.x;
        if (Math.abs(delta) <= TSIZE * 0.9 && Math.abs(actor.x - colCenter) > 4) {
          const nx = actor.x + Math.sign(delta) * Math.min(slideAmt, Math.abs(delta));
          if (!isBlockedForActor(nx, actor.y, actor)) {
            actor.x = nx;
            return true;
          }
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
        tryKickBomb(actor, hitX.bomb, stepX, 0);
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
        tryKickBomb(actor, hitY.bomb, 0, stepY);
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

  function createExplosion(gx, gy, power, chainLevel) {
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
          state.matchBricksBroken++;
          brokeBrick = true;
          spawnBrickShards(nx, ny);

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
  }

  function detonateBomb(bomb) {
    if (bomb.exploded) return;
    bomb.exploded = true;
    if (bomb.owner) {
      bomb.owner.curBombs = Math.max(0, bomb.owner.curBombs - 1);
    }
    createExplosion(bomb.gx, bomb.gy, bomb.power, bomb.chainLevel || 0);
  }

  function isTileInActiveCoreFlame(gx, gy) {
    for (let i = 0; i < state.explosions.length; i++) {
      const ex = state.explosions[i];
      if (ex.elapsed >= ex.coreDuration) continue;
      if (ex.cells.some((c) => c.x === gx && c.y === gy)) return true;
    }
    return false;
  }

  function applyExplosionHit(p, exCenterX, exCenterY) {
    if (p.dead) return;

    if (p.hasShield) {
      p.hasShield = false;
      p.invinc = 1.05;
      p.hitFlashTimer = 0.14;
      AudioFX.playShieldBreak();
      spawnPopup(p.x, p.y - 26, "護盾格擋!", "#67e8f9");
      spawnShieldShatter(p.x, p.y);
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
      spawnPopup(p.x, p.y - 28, "KO!", "#f87171");
      spawnConfettiOrSparks(p.x, p.y, "#f87171", 16);
    } else {
      p.invinc = 1.8;
      spawnPopup(p.x, p.y - 26, "-1 HP", "#fca5a5");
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
        spawnRing(it.gx * TSIZE + TSIZE / 2, TOP_PAD + it.gy * TSIZE + TSIZE / 2, color);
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
          if (hit) applyExplosionHit(p, cx, cy);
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
            spawnPopup(p.x, p.y - 26, "壓扁!", "#f87171");
          }
        }
        state.fallingBlocks.splice(i, 1);
      }
    }
  }

  function getActiveDirVector(playerId) {
    // Touch D-Pad takes priority for P1 when actively held
    if (playerId === "P1" && touchDirState.active && touchDirState.dir) {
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
    stats.bricksBroken += state.matchBricksBroken;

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
      // Tiebreak by remaining lives
      const p1 = state.players[0];
      const p2 = state.players[1];
      if (p1.lives > p2.lives) enterResult(p1.id, "timeout");
      else if (p2.lives > p1.lives) enterResult(p2.id, "timeout");
      else enterResult(null, "timeout");
      return true;
    }
    return false;
  }

  function enterResult(winnerId, reason) {
    state.scene = "RESULT";
    state.winnerId = winnerId;
    state.winReason = reason;
    state.resultRevealTimer = RESULT_REVEAL_DELAY;
    dirStacks.P1.length = 0;
    dirStacks.P2.length = 0;
    resetTouchInputs();
    recordMatchResult();

    if (winnerId) {
      const winner = state.players.find((p) => p.id === winnerId);
      if (winner) {
        spawnConfettiOrSparks(winner.x, winner.y - 10, "#fde047", 28);
      }
      AudioFX.playVictory();
    } else {
      AudioFX.playDraw();
    }
  }

  function showResultModal() {
    const winner = state.winnerId
      ? state.players.find((p) => p.id === state.winnerId)
      : null;

    if (winner) {
      resultTitleEl.textContent = `${winner.label} 獲勝`;
      resultTitleEl.className = "result-title is-win";
      resultSubEl.textContent =
        state.winReason === "timeout"
          ? "時間結束，以剩餘生命勝出！"
          : state.mode === "ai" && winner.id === "P1"
          ? `擊敗 ${AI.getConfig(state.difficulty).label}！連勝 ${stats.currentStreak} 場`
          : "精準爆破，主宰全場！";
    } else {
      resultTitleEl.textContent = "平手 — 同歸於盡";
      resultTitleEl.className = "result-title is-draw";
      resultSubEl.textContent =
        state.winReason === "timeout"
          ? "時間耗盡，雙方生命相同！"
          : "最後一刻雙方同時倒下！";
    }

    const elapsedSec = Math.max(0, Math.round(MATCH_DURATION - state.matchTime));
    const mm = Math.floor(elapsedSec / 60);
    const ss = String(elapsedSec % 60).padStart(2, "0");

    resultStatsEl.innerHTML = `
      <div class="stat-box"><span class="stat-label">對戰時間</span><strong class="stat-value">${mm}:${ss}</strong></div>
      <div class="stat-box"><span class="stat-label">拆磚數</span><strong class="stat-value">${state.matchBricksBroken}</strong></div>
      <div class="stat-box"><span class="stat-label">最高連爆</span><strong class="stat-value">${state.maxChain}x</strong></div>
      <div class="stat-box"><span class="stat-label">目前連勝</span><strong class="stat-value">${stats.currentStreak}</strong></div>
    `;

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
        <span class="hud-name">${p.label}</span>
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

  function updateHUD() {
    if (state.players.length < 2) return;
    const p1 = state.players[0];
    const p2 = state.players[1];
    const timeStr = formatTime(state.matchTime);
    const sig = [
      timeStr,
      state.suddenDeathActive ? 1 : 0,
      p1.lives, p1.maxBombs, p1.curBombs, p1.power, p1.speedLevel, p1.canKick ? 1 : 0, p1.hasShield ? 1 : 0,
      p2.lives, p2.maxBombs, p2.curBombs, p2.power, p2.speedLevel, p2.canKick ? 1 : 0, p2.hasShield ? 1 : 0
    ].join("|");

    if (sig === lastHudSignature) return;
    lastHudSignature = sig;

    hudTimerEl.textContent = timeStr;
    hudTimerBox.classList.toggle("is-urgent", state.suddenDeathActive);
    hudP1Card.innerHTML = renderPlayerHudMarkup(p1);
    hudP2Card.innerHTML = renderPlayerHudMarkup(p2);

    // Update touch bomb button available bomb pips
    if (touchBombPips) {
      const avail = p1.maxBombs - p1.curBombs;
      touchBombPips.textContent = `${avail}/${p1.maxBombs}`;
      btnTouchBomb.classList.toggle("is-empty", avail <= 0);
    }
  }

  function refreshMenuStats() {
    if (!menuStatsEl) return;
    const a = stats.ai[prefs.difficulty] || stats.ai.advanced;
    if (prefs.mode === "ai") {
      const diffName = AI.getConfig(prefs.difficulty).shortLabel;
      menuStatsEl.textContent = `${diffName}戰績：${a.wins}勝 ${a.losses}敗 ${a.draws}和 · 最佳連勝 ${stats.bestStreak} · 累積拆磚 ${stats.bricksBroken}`;
    } else {
      menuStatsEl.textContent = `雙人戰績：P1 ${stats.pvp.p1Wins}勝 · P2 ${stats.pvp.p2Wins}勝 · ${stats.pvp.draws}和`;
    }
  }

  function syncMenuSelections() {
    document.querySelectorAll("[data-mode]").forEach((btn) => {
      btn.classList.toggle("is-selected", btn.dataset.mode === prefs.mode);
    });
    document.querySelectorAll("[data-diff]").forEach((btn) => {
      btn.classList.toggle("is-selected", btn.dataset.diff === prefs.difficulty);
    });
    document.querySelectorAll("[data-map]").forEach((btn) => {
      btn.classList.toggle("is-selected", btn.dataset.map === prefs.mapId);
    });
    const diffSection = document.getElementById("difficulty-section");
    if (diffSection) {
      diffSection.classList.toggle("is-disabled", prefs.mode !== "ai");
    }
    refreshMenuStats();
  }

  function startMatch() {
    if (document.activeElement && document.activeElement.blur) {
      document.activeElement.blur();
    }
    AudioFX.unlock();
    AudioFX.playUiClick();

    const gen = M.generateMapState(prefs.mapId);
    R.invalidateCache();

    state.scene = "COUNTDOWN";
    state.mode = prefs.mode;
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
    state.matchBricksBroken = 0;
    state.maxChain = 0;
    state.shakeMag = 0;
    state.banner = { text: "READY", color: "#fbbf24", timer: 0.45 };

    const p1 = createCharacter("P1", "P1", SPAWNS.p1.gx, SPAWNS.p1.gy, false);
    const p2 =
      state.mode === "ai"
        ? createCharacter("AI", AI.getConfig(state.difficulty).shortLabel + "AI", SPAWNS.p2.gx, SPAWNS.p2.gy, true, state.difficulty)
        : createCharacter("P2", "P2", SPAWNS.p2.gx, SPAWNS.p2.gy, false);

    state.players = [p1, p2];
    dirStacks.P1.length = 0;
    dirStacks.P2.length = 0;
    resetTouchInputs();
    lastHudSignature = "";
    lastTs = 0;

    hudModeLabel.textContent =
      state.mode === "ai"
        ? `${state.mapDef.name} · ${AI.getConfig(state.difficulty).label}`
        : `${state.mapDef.name} · 雙人對決`;

    mainMenuEl.classList.add("hidden");
    pauseModalEl.classList.add("hidden");
    helpModalEl.classList.add("hidden");
    resultModalEl.classList.add("hidden");

    updateTouchVisibility();
    updateHUD();
    AudioFX.playCountdown(false);
  }

  function resetToMenu() {
    AudioFX.playUiClick();
    state.scene = "MENU";
    dirStacks.P1.length = 0;
    dirStacks.P2.length = 0;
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
      state.mode === "ai"
        ? createCharacter("AI", AI.getConfig(prefs.difficulty).shortLabel + "AI", SPAWNS.p2.gx, SPAWNS.p2.gy, true, prefs.difficulty)
        : createCharacter("P2", "P2", SPAWNS.p2.gx, SPAWNS.p2.gy, false)
    ];
    state.banner = null;

    mainMenuEl.classList.remove("hidden");
    pauseModalEl.classList.add("hidden");
    helpModalEl.classList.add("hidden");
    resultModalEl.classList.add("hidden");
    syncMenuSelections();
    updateTouchVisibility();
  }

  function togglePause() {
    if (state.scene === "PLAYING") {
      state.scene = "PAUSED";
      dirStacks.P1.length = 0;
      dirStacks.P2.length = 0;
      resetTouchInputs();
      pauseModalEl.classList.remove("hidden");
      AudioFX.playUiClick();
    } else if (state.scene === "PAUSED") {
      if (document.activeElement && document.activeElement.blur) {
        document.activeElement.blur();
      }
      state.scene = "PLAYING";
      lastTs = 0;
      pauseModalEl.classList.add("hidden");
      helpModalEl.classList.add("hidden");
      AudioFX.playUiClick();
    }
  }

  function openHelp() {
    AudioFX.playUiClick();
    helpReturnScene = state.scene;
    if (state.scene === "PLAYING") {
      state.scene = "PAUSED";
      dirStacks.P1.length = 0;
      dirStacks.P2.length = 0;
      resetTouchInputs();
    }
    helpModalEl.classList.remove("hidden");
  }

  function closeHelp() {
    AudioFX.playUiClick();
    helpModalEl.classList.add("hidden");
    if (helpReturnScene === "PLAYING") {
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

  window.addEventListener("keydown", (e) => {
    const code = e.code;

    // Prevent browser scrolling on Arrow keys and Space during active play / countdown / pause
    const isScrollKey =
      code === "Space" ||
      code === "ArrowUp" ||
      code === "ArrowDown" ||
      code === "ArrowLeft" ||
      code === "ArrowRight";

    if (isScrollKey && state.scene !== "MENU") {
      e.preventDefault();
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

    // P1 WASD
    if (P1_DIR_CODES[code]) {
      pushDir("P1", P1_DIR_CODES[code]);
      return;
    }
    if (code === "Space") {
      if (state.scene === "PLAYING") placeBomb(state.players[0]);
      return;
    }

    // Arrow keys + Enter: control P1 in AI mode, P2 in local 2P mode
    if (ARROW_DIR_CODES[code]) {
      pushDir(state.mode === "ai" ? "P1" : "P2", ARROW_DIR_CODES[code]);
      return;
    }
    if (code === "Enter" || code === "NumpadEnter") {
      if (state.scene === "PLAYING") {
        const targetPlayer = state.mode === "ai" ? state.players[0] : state.players[1];
        if (targetPlayer) placeBomb(targetPlayer);
      }
    }
  });

  window.addEventListener("keyup", (e) => {
    const code = e.code;
    if (P1_DIR_CODES[code]) removeDir("P1", P1_DIR_CODES[code]);
    if (ARROW_DIR_CODES[code]) {
      removeDir("P1", ARROW_DIR_CODES[code]);
      removeDir("P2", ARROW_DIR_CODES[code]);
    }
  });

  window.addEventListener("blur", () => {
    dirStacks.P1.length = 0;
    dirStacks.P2.length = 0;
    resetTouchInputs();
  });

  document.addEventListener("visibilitychange", () => {
    if (document.hidden) {
      dirStacks.P1.length = 0;
      dirStacks.P2.length = 0;
      resetTouchInputs();
      if (state.scene === "PLAYING") {
        togglePause();
      }
    } else {
      lastTs = 0;
    }
  });

  // iPad / Touch Virtual Controls (Multi-Touch via independent pointerIds)
  function resetTouchInputs() {
    touchDirState.active = false;
    touchDirState.pointerId = null;
    touchDirState.dir = null;
    bombTouchPointerId = null;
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

  function handleDpadPointer(e) {
    if (!dpadEl) return;
    const rect = dpadEl.getBoundingClientRect();
    const cx = rect.left + rect.width / 2;
    const cy = rect.top + rect.height / 2;
    const dx = e.clientX - cx;
    const dy = e.clientY - cy;
    const dist = Math.hypot(dx, dy);
    const maxKnob = rect.width * 0.28;
    const clamped = Math.min(dist, maxKnob);
    const ang = Math.atan2(dy, dx);

    if (dpadKnobEl) {
      const kx = Math.cos(ang) * clamped;
      const ky = Math.sin(ang) * clamped;
      dpadKnobEl.style.transform = `translate(calc(-50% + ${kx.toFixed(1)}px), calc(-50% + ${ky.toFixed(1)}px))`;
    }

    if (dist < 14) {
      touchDirState.dir = null;
      dpadEl.removeAttribute("data-dir");
      return;
    }

    let dir;
    if (Math.abs(dx) >= Math.abs(dy)) {
      dir = dx > 0 ? "right" : "left";
    } else {
      dir = dy > 0 ? "down" : "up";
    }
    touchDirState.dir = dir;
    dpadEl.setAttribute("data-dir", dir);
  }

  if (dpadEl) {
    dpadEl.addEventListener("pointerdown", (e) => {
      e.preventDefault();
      if (touchDirState.pointerId !== null) return;
      dpadEl.setPointerCapture(e.pointerId);
      touchDirState.active = true;
      touchDirState.pointerId = e.pointerId;
      handleDpadPointer(e);
    });
    dpadEl.addEventListener("pointermove", (e) => {
      if (e.pointerId !== touchDirState.pointerId) return;
      e.preventDefault();
      handleDpadPointer(e);
    });
    const endDpad = (e) => {
      if (e.pointerId !== touchDirState.pointerId) return;
      touchDirState.active = false;
      touchDirState.pointerId = null;
      touchDirState.dir = null;
      dpadKnobEl.style.transform = "translate(-50%, -50%)";
      dpadEl.removeAttribute("data-dir");
    };
    dpadEl.addEventListener("pointerup", endDpad);
    dpadEl.addEventListener("pointercancel", endDpad);
  }

  if (btnTouchBomb) {
    btnTouchBomb.addEventListener("pointerdown", (e) => {
      e.preventDefault();
      AudioFX.unlock();
      bombTouchPointerId = e.pointerId;
      btnTouchBomb.setPointerCapture(e.pointerId);
      btnTouchBomb.classList.add("is-pressed");
      if (state.scene === "PLAYING" && state.players[0]) {
        placeBomb(state.players[0]);
      }
    });
    const endBomb = (e) => {
      if (e.pointerId !== bombTouchPointerId) return;
      bombTouchPointerId = null;
      btnTouchBomb.classList.remove("is-pressed");
    };
    btnTouchBomb.addEventListener("pointerup", endBomb);
    btnTouchBomb.addEventListener("pointercancel", endBomb);
  }

  // UI Event Bindings
  document.querySelectorAll("[data-mode]").forEach((btn) => {
    btn.addEventListener("click", () => {
      prefs.mode = btn.dataset.mode;
      saveJSON(PREFS_KEY, prefs);
      AudioFX.playUiClick();
      syncMenuSelections();
    });
  });

  document.querySelectorAll("[data-diff]").forEach((btn) => {
    btn.addEventListener("click", () => {
      prefs.difficulty = btn.dataset.diff;
      saveJSON(PREFS_KEY, prefs);
      AudioFX.playUiClick();
      syncMenuSelections();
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
    });
  });

  document.getElementById("btn-start").addEventListener("click", startMatch);
  document.getElementById("btn-help-menu").addEventListener("click", openHelp);
  document.getElementById("btn-help-close").addEventListener("click", closeHelp);
  document.getElementById("btn-help-pause").addEventListener("click", () => {
    helpReturnScene = "PAUSED";
    helpModalEl.classList.remove("hidden");
  });

  btnPause.addEventListener("click", togglePause);
  document.getElementById("btn-resume").addEventListener("click", togglePause);
  document.getElementById("btn-pause-restart").addEventListener("click", startMatch);
  document.getElementById("btn-pause-menu").addEventListener("click", resetToMenu);

  document.getElementById("btn-rematch").addEventListener("click", startMatch);
  document.getElementById("btn-result-menu").addEventListener("click", resetToMenu);

  [btnAudioHud, btnAudioMenu].forEach((btn) => {
    if (!btn) return;
    btn.addEventListener("click", () => {
      AudioFX.toggleMute();
      updateAudioButtons();
    });
  });

  btnTouchToggle.addEventListener("click", () => {
    const order = ["auto", "on", "off"];
    const next = order[(order.indexOf(prefs.touchMode) + 1) % order.length];
    prefs.touchMode = next;
    saveJSON(PREFS_KEY, prefs);
    AudioFX.playUiClick();
    updateTouchVisibility();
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

    if (state.scene === "COUNTDOWN") {
      state.countdownTimer -= dt;
      updateParticlesAndEffects(dt);
      if (state.countdownStage === 0 && state.countdownTimer <= 0.36) {
        state.countdownStage = 1;
        state.banner = { text: "BLAST!", color: "#f97316", timer: 0.42 };
        AudioFX.playCountdown(true);
      }
      if (state.countdownTimer <= 0) {
        state.scene = "PLAYING";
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
      checkMatchEnd();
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

  // Boot
  updateAudioButtons();
  resetToMenu();
  resizeCanvas();
  requestAnimationFrame(tick);
})();
