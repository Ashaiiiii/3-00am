/* ==========================================================================
   《街頭爆破：炸彈人》 — 3 級真人感 AI（新手 / 進階 / 大師）
   window.BombermanAI
   ========================================================================== */
(function () {
  "use strict";

  const M = window.BombermanMaps;
  const { COLS, ROWS, TSIZE, TOP_PAD, TILE, ITEM_TYPES } = M;

  const DIRS = [
    [0, -1],
    [0, 1],
    [-1, 0],
    [1, 0]
  ];

  const DIFFICULTY_CONFIGS = {
    rookie: {
      id: "rookie",
      label: "新手 AI",
      shortLabel: "新手",
      thinkInterval: 0.24,
      considerChains: false,
      itemSeekRange: 7,
      itemGreed: 0.45,
      brickChance: 0.58,
      useKickAmbush: false,
      useTrapping: false,
      safetyMargin: 0.45,
      speedMult: 0.88,
      sdInwardBias: false
    },
    advanced: {
      id: "advanced",
      label: "進階 AI",
      shortLabel: "進階",
      thinkInterval: 0.06,
      considerChains: true,
      itemSeekRange: 14,
      itemGreed: 0.85,
      brickChance: 0.82,
      useKickAmbush: false,
      useTrapping: false,
      safetyMargin: 0.34,
      speedMult: 0.96,
      sdInwardBias: true
    },
    master: {
      id: "master",
      label: "大師 AI",
      shortLabel: "大師",
      thinkInterval: 0.02,
      considerChains: true,
      itemSeekRange: 18,
      itemGreed: 0.95,
      brickChance: 0.9,
      useKickAmbush: true,
      useTrapping: true,
      safetyMargin: 0.26,
      speedMult: 1.0,
      sdInwardBias: true
    }
  };

  const DIFF_ALIASES = {
    easy: "rookie",
    medium: "advanced",
    hard: "master"
  };

  function getConfig(diffId) {
    const resolved = DIFF_ALIASES[diffId] || diffId;
    return DIFFICULTY_CONFIGS[resolved] || DIFFICULTY_CONFIGS.advanced;
  }

  function inBounds(x, y) {
    return x >= 0 && x < COLS && y >= 0 && y < ROWS;
  }

  function isSolidTerrain(grid, x, y) {
    if (!inBounds(x, y)) return true;
    const t = grid[y][x];
    return t === TILE.WALL || t === TILE.BRICK || t === TILE.IRON;
  }

  function getBombAt(bombs, x, y, ignoreBomb) {
    for (let i = 0; i < bombs.length; i++) {
      const b = bombs[i];
      if (b === ignoreBomb || b.exploded) continue;
      if (b.gx === x && b.gy === y) return b;
    }
    return null;
  }

  function isPassableForAI(x, y, ai, state, extraBlockedSet) {
    if (isSolidTerrain(state.grid, x, y)) return false;
    if (extraBlockedSet && extraBlockedSet.has(`${x},${y}`)) return false;

    const b = getBombAt(state.bombs, x, y);
    if (b) {
      // Treat solid bombs strictly as obstacles unless AI is still allowed to walk off it
      if (!b.passThroughIds || !b.passThroughIds.has(ai.id)) {
        return false;
      }
    }
    return true;
  }

  function hasClearLOS(grid, x1, y1, x2, y2) {
    if (x1 === x2) {
      const lo = Math.min(y1, y2) + 1;
      const hi = Math.max(y1, y2);
      for (let y = lo; y < hi; y++) {
        if (isSolidTerrain(grid, x1, y)) return false;
      }
      return true;
    }
    if (y1 === y2) {
      const lo = Math.min(x1, x2) + 1;
      const hi = Math.max(x1, x2);
      for (let x = lo; x < hi; x++) {
        if (isSolidTerrain(grid, x, y1)) return false;
      }
      return true;
    }
    return false;
  }

  function getBlastCells(grid, gx, gy, power) {
    const cells = [{ x: gx, y: gy }];
    for (let d = 0; d < DIRS.length; d++) {
      const [dx, dy] = DIRS[d];
      for (let i = 1; i <= power; i++) {
        const nx = gx + dx * i;
        const ny = gy + dy * i;
        if (!inBounds(nx, ny)) break;
        const t = grid[ny][nx];
        if (t === TILE.WALL || t === TILE.IRON) break;
        cells.push({ x: nx, y: ny });
        if (t === TILE.BRICK) break;
      }
    }
    return cells;
  }

  function projectSlideStop(grid, bombs, startX, startY, dx, dy, movingBomb) {
    let cx = startX;
    let cy = startY;
    const path = [{ x: cx, y: cy }];
    while (true) {
      const nx = cx + dx;
      const ny = cy + dy;
      if (isSolidTerrain(grid, nx, ny)) break;
      if (getBombAt(bombs, nx, ny, movingBomb)) break;
      cx = nx;
      cy = ny;
      path.push({ x: cx, y: cy });
      if (path.length > Math.max(COLS, ROWS)) break;
    }
    return { x: cx, y: cy, path };
  }

  /**
   * Build exact 2D danger arrival-time grid (seconds until tile becomes lethal).
   * Infinity = safe, 0 = active core flame.
   */
  function buildDangerMap(state, extraBomb, considerChains) {
    const map = Array.from({ length: ROWS }, () => new Array(COLS).fill(Infinity));
    const grid = state.grid;

    // 1. Active core flames (non-lethal smoke phase is safe!)
    for (let i = 0; i < state.explosions.length; i++) {
      const ex = state.explosions[i];
      if (ex.elapsed >= ex.coreDuration) continue;
      for (let j = 0; j < ex.cells.length; j++) {
        const c = ex.cells[j];
        if (inBounds(c.x, c.y)) map[c.y][c.x] = 0;
      }
    }

    // 2. Sudden Death warning reticles & falling blocks
    for (let i = 0; i < state.sdWarnings.length; i++) {
      const w = state.sdWarnings[i];
      if (inBounds(w.x, w.y)) {
        map[w.y][w.x] = Math.min(map[w.y][w.x], Math.max(0.05, w.timer + 0.15));
      }
    }
    for (let i = 0; i < state.fallingBlocks.length; i++) {
      const fb = state.fallingBlocks[i];
      if (inBounds(fb.x, fb.y)) {
        map[fb.y][fb.x] = Math.min(map[fb.y][fb.x], Math.max(0.02, fb.timer));
      }
    }

    // 3. Bombs (including sliding projected stops & extra virtual bomb)
    const simBombs = [];
    for (let i = 0; i < state.bombs.length; i++) {
      const b = state.bombs[i];
      if (b.exploded) continue;
      let bx = b.gx;
      let by = b.gy;
      if (b.sliding && (b.slideDx !== 0 || b.slideDy !== 0)) {
        const proj = projectSlideStop(grid, state.bombs, bx, by, b.slideDx, b.slideDy, b);
        bx = proj.x;
        by = proj.y;
        // Also softly caution tiles along the slide path
        for (let k = 1; k < proj.path.length; k++) {
          const pc = proj.path[k];
          map[pc.y][pc.x] = Math.min(map[pc.y][pc.x], Math.max(0.15, b.timer));
        }
      }
      simBombs.push({ gx: bx, gy: by, power: b.power, t: Math.max(0.04, b.timer) });
    }
    if (extraBomb) {
      simBombs.push({
        gx: extraBomb.gx,
        gy: extraBomb.gy,
        power: extraBomb.power,
        t: extraBomb.timer || 2.5
      });
    }

    // Propagate chain detonations iteratively
    if (considerChains && simBombs.length > 1) {
      let changed = true;
      let iter = 0;
      while (changed && iter < simBombs.length + 2) {
        changed = false;
        iter++;
        for (let i = 0; i < simBombs.length; i++) {
          const b1 = simBombs[i];
          for (let j = 0; j < simBombs.length; j++) {
            if (i === j) continue;
            const b2 = simBombs[j];
            if (b2.t <= b1.t + 0.08) continue;
            const sameCol = b1.gx === b2.gx && Math.abs(b1.gy - b2.gy) <= b1.power;
            const sameRow = b1.gy === b2.gy && Math.abs(b1.gx - b2.gx) <= b1.power;
            if ((sameCol || sameRow) && hasClearLOS(grid, b1.gx, b1.gy, b2.gx, b2.gy)) {
              b2.t = b1.t + 0.08;
              changed = true;
            }
          }
        }
      }
    }

    // Stamp blast cross timelines into danger map
    for (let i = 0; i < simBombs.length; i++) {
      const b = simBombs[i];
      const cells = getBlastCells(grid, b.gx, b.gy, b.power);
      for (let j = 0; j < cells.length; j++) {
        const c = cells[j];
        if (b.t < map[c.y][c.x]) {
          map[c.y][c.x] = b.t;
        }
      }
    }

    return map;
  }

  function tileSpeedTilesPerSec(ai) {
    return Math.max(1.8, (ai.speed || 156) / TSIZE);
  }

  function countReachableSafeTiles(startX, startY, actor, state, dangerMap, extraBlockedSet) {
    const visited = new Set([`${startX},${startY}`]);
    const queue = [{ x: startX, y: startY, steps: 0 }];
    let safeCount = 0;
    while (queue.length > 0 && visited.size < 36) {
      const curr = queue.shift();
      if (dangerMap[curr.y][curr.x] === Infinity) {
        safeCount++;
      }
      if (curr.steps >= 5) continue;
      for (let d = 0; d < DIRS.length; d++) {
        const nx = curr.x + DIRS[d][0];
        const ny = curr.y + DIRS[d][1];
        const key = `${nx},${ny}`;
        if (visited.has(key)) continue;
        if (isSolidTerrain(state.grid, nx, ny)) continue;
        if (extraBlockedSet && extraBlockedSet.has(key)) continue;
        const b = getBombAt(state.bombs, nx, ny);
        if (b && (!b.passThroughIds || !b.passThroughIds.has(actor.id))) continue;
        if (dangerMap[ny][nx] <= 0.1) continue;
        visited.add(key);
        queue.push({ x: nx, y: ny, steps: curr.steps + 1 });
      }
    }
    return safeCount;
  }

  /**
   * BFS to nearest completely safe cell (dangerTime === Infinity),
   * respecting arrival timing vs countdown and solid bombs.
   */
  function findSafePath(ai, state, dangerMap, margin, extraBlockedSet, preferCenter) {
    const startX = ai.gx;
    const startY = ai.gy;
    const tps = tileSpeedTilesPerSec(ai);
    const centerX = Math.floor(COLS / 2);
    const centerY = Math.floor(ROWS / 2);

    const queue = [{ x: startX, y: startY, path: [], steps: 0 }];
    const visited = new Set([`${startX},${startY}`]);

    let bestSafePath = null;
    let bestSafeScore = -Infinity;
    let bestDelayPath = null;
    let bestDelayTime = -1;

    while (queue.length > 0) {
      const curr = queue.shift();
      const dtAtTile = dangerMap[curr.y][curr.x];

      if (dtAtTile === Infinity) {
        const centerDist = Math.abs(curr.x - centerX) + Math.abs(curr.y - centerY);
        const score =
          100 -
          curr.steps * 4 -
          (preferCenter ? centerDist * 0.85 : 0);
        if (score > bestSafeScore) {
          bestSafeScore = score;
          bestSafePath = curr.path;
        }
        // Early stop once we have found a short safe path
        if (curr.steps <= 3 && !preferCenter) {
          return curr.path;
        }
        if (bestSafePath && curr.steps >= bestSafePath.length + 2) {
          return bestSafePath;
        }
        continue;
      } else if (curr.path.length > 0 && dtAtTile > bestDelayTime) {
        bestDelayTime = dtAtTile;
        bestDelayPath = curr.path;
      }

      if (curr.steps >= 14) continue;

      for (let d = 0; d < DIRS.length; d++) {
        const nx = curr.x + DIRS[d][0];
        const ny = curr.y + DIRS[d][1];
        const key = `${nx},${ny}`;
        if (visited.has(key)) continue;
        if (!isPassableForAI(nx, ny, ai, state, extraBlockedSet)) continue;

        const tArrive = (curr.steps + 1) / tps;
        const nextDanger = dangerMap[ny][nx];
        // Never walk into active flames or tiles about to explode before we cross them
        if (nextDanger <= 0) continue;
        if (nextDanger < Infinity && nextDanger <= tArrive + margin) continue;

        visited.add(key);
        queue.push({
          x: nx,
          y: ny,
          steps: curr.steps + 1,
          path: curr.path.concat([{ x: nx, y: ny }])
        });
      }
    }

    if (bestSafePath !== null) return bestSafePath;
    // Fallback: move toward whichever reachable tile survives longest (avoid freezing)
    if (bestDelayPath !== null && bestDelayPath.length > 0) return null; // caller can handle fallback carefully
    return null;
  }

  function itemValue(type, ai) {
    if (type === ITEM_TYPES.SHIELD) return ai.hasShield ? 10 : 95;
    if (type === ITEM_TYPES.KICK) return ai.canKick ? 10 : 90;
    if (type === ITEM_TYPES.HEAL) return ai.lives < 3 ? 110 : 8;
    if (type === ITEM_TYPES.BOMB) return ai.maxBombs < 5 ? 78 : 30;
    if (type === ITEM_TYPES.POWER) return ai.power < 6 ? 72 : 28;
    if (type === ITEM_TYPES.SPEED) return ai.speedLevel < 4 ? 64 : 20;
    return 40;
  }

  function getAliveEnemies(ai, state) {
    return state.players.filter((p) => p !== ai && !p.dead);
  }

  function findBestGoalPath(ai, state, dangerMap, cfg) {
    const startX = ai.gx;
    const startY = ai.gy;
    const enemies = getAliveEnemies(ai, state);
    const tps = tileSpeedTilesPerSec(ai);
    const centerX = Math.floor(COLS / 2);
    const centerY = Math.floor(ROWS / 2);

    const itemByPos = new Map();
    for (let i = 0; i < state.items.length; i++) {
      const it = state.items[i];
      itemByPos.set(`${it.gx},${it.gy}`, it);
    }

    const queue = [{ x: startX, y: startY, path: [], steps: 0 }];
    const visited = new Set([`${startX},${startY}`]);

    let bestItem = null; // { path, score }
    let bestBrickSpot = null; // { path, score }
    let bestEnemyPath = null;
    let bestCenterPath = null;
    let bestCenterDist = Math.abs(startX - centerX) + Math.abs(startY - centerY);

    while (queue.length > 0) {
      const curr = queue.shift();
      const key = `${curr.x},${curr.y}`;

      // Track safe inward tile for Sudden Death migration
      if (cfg.sdInwardBias && state.suddenDeathActive && curr.path.length > 0) {
        const d = Math.abs(curr.x - centerX) + Math.abs(curr.y - centerY);
        if (d < bestCenterDist && dangerMap[curr.y][curr.x] === Infinity) {
          bestCenterDist = d;
          bestCenterPath = curr.path;
        }
      }

      // Check item goal
      const it = itemByPos.get(key);
      if (it && curr.steps > 0 && curr.steps <= cfg.itemSeekRange) {
        if (dangerMap[curr.y][curr.x] === Infinity) {
          const score = itemValue(it.type, ai) - curr.steps * 5.2;
          if (!bestItem || score > bestItem.score) {
            bestItem = { path: curr.path, score };
          }
        }
      }

      // Check closest BFS-reachable alive enemy
      if (
        !bestEnemyPath &&
        curr.path.length > 0 &&
        enemies.some((en) => curr.x === en.gx && curr.y === en.gy)
      ) {
        bestEnemyPath = curr.path;
      }

      // Check adjacent brick spot (must be safe tile to stand & plant)
      if (curr.steps > 0 && dangerMap[curr.y][curr.x] === Infinity) {
        let adjBricks = 0;
        for (let d = 0; d < DIRS.length; d++) {
          const bx = curr.x + DIRS[d][0];
          const by = curr.y + DIRS[d][1];
          if (inBounds(bx, by) && state.grid[by][bx] === TILE.BRICK) adjBricks++;
        }
        if (adjBricks > 0) {
          const bScore = adjBricks * 18 - curr.steps * 4.5;
          if (!bestBrickSpot || bScore > bestBrickSpot.score) {
            bestBrickSpot = { path: curr.path, score: bScore };
          }
        }
      }

      if (curr.steps >= 18) continue;

      for (let d = 0; d < DIRS.length; d++) {
        const nx = curr.x + DIRS[d][0];
        const ny = curr.y + DIRS[d][1];
        const nkey = `${nx},${ny}`;
        if (visited.has(nkey)) continue;
        if (!isPassableForAI(nx, ny, ai, state)) continue;

        const tArrive = (curr.steps + 1) / tps;
        const nextDanger = dangerMap[ny][nx];
        // When roaming/attacking, avoid stepping into threatened tiles entirely
        if (nextDanger < Infinity && nextDanger <= tArrive + cfg.safetyMargin + 0.35) continue;
        if (nextDanger <= 0) continue;

        visited.add(nkey);
        queue.push({
          x: nx,
          y: ny,
          steps: curr.steps + 1,
          path: curr.path.concat([{ x: nx, y: ny }])
        });
      }
    }

    if (bestItem && Math.random() < cfg.itemGreed) {
      // If enemy is right next to us, master prioritizes fighting over low-value items
      if (!(cfg.id === "master" && bestEnemyPath && bestEnemyPath.length <= 2 && bestItem.score < 55)) {
        return bestItem.path;
      }
    }
    if (cfg.sdInwardBias && state.suddenDeathActive && bestCenterPath && Math.random() < 0.72) {
      return bestCenterPath;
    }
    if (bestEnemyPath && bestEnemyPath.length > 0 && bestEnemyPath.length <= 9) {
      return bestEnemyPath;
    }
    if (bestBrickSpot && bestBrickSpot.path.length > 0) {
      return bestBrickSpot.path;
    }
    return bestEnemyPath || bestCenterPath || null;
  }

  function tryKickAmbush(ai, state, enemiesOrEnemy) {
    const enemies = Array.isArray(enemiesOrEnemy)
      ? enemiesOrEnemy
      : enemiesOrEnemy
      ? [enemiesOrEnemy]
      : [];
    if (!ai.canKick || enemies.length === 0) return null;
    for (let d = 0; d < DIRS.length; d++) {
      const [dx, dy] = DIRS[d];
      const bx = ai.gx + dx;
      const by = ai.gy + dy;
      const bomb = getBombAt(state.bombs, bx, by);
      if (!bomb || bomb.sliding) continue;

      const proj = projectSlideStop(state.grid, state.bombs, bx, by, dx, dy, bomb);
      if (proj.path.length < 2) continue;

      // Does the kicked bomb travel into or blast-cross any alive enemy?
      const stopBlast = getBlastCells(state.grid, proj.x, proj.y, bomb.power);
      const hitsEnemy = enemies.some(
        (en) =>
          proj.path.some((c) => c.x === en.gx && c.y === en.gy) ||
          stopBlast.some((c) => c.x === en.gx && c.y === en.gy)
      );
      const hitsSelf = stopBlast.some((c) => c.x === ai.gx && c.y === ai.gy);

      if (hitsEnemy && !hitsSelf) {
        return { x: bx, y: by, kickDir: { dx, dy } };
      }
    }
    return null;
  }

  function canEscapeOwnBomb(ai, state, cfg) {
    const virtualBomb = {
      gx: ai.gx,
      gy: ai.gy,
      power: ai.power,
      timer: 2.5
    };
    const hypotheticalDanger = buildDangerMap(state, virtualBomb, cfg.considerChains);
    // Once AI steps off its own bomb tile, it cannot walk back through it
    const escape = findSafePath(ai, state, hypotheticalDanger, cfg.safetyMargin, null, cfg.sdInwardBias);
    return escape && escape.length > 0 ? escape : null;
  }

  function evaluateTrapBomb(ai, enemiesOrEnemy, state, cfg) {
    if (!cfg.useTrapping) return false;
    const enemies = Array.isArray(enemiesOrEnemy)
      ? enemiesOrEnemy
      : enemiesOrEnemy
      ? [enemiesOrEnemy]
      : [];
    const maxDist = Math.max(ai.power + 2, 5);
    const nearby = enemies.filter(
      (en) => Math.abs(en.gx - ai.gx) + Math.abs(en.gy - ai.gy) <= maxDist
    );
    if (nearby.length === 0) return false;

    const virtualBomb = { gx: ai.gx, gy: ai.gy, power: ai.power, timer: 2.5 };
    const hypoDanger = buildDangerMap(state, virtualBomb, true);
    const nowDanger = buildDangerMap(state, null, true);
    const blockedSet = new Set([`${ai.gx},${ai.gy}`]);

    return nearby.some((en) => {
      const enemySafeNow = countReachableSafeTiles(en.gx, en.gy, en, state, nowDanger);
      const enemySafeAfter = countReachableSafeTiles(
        en.gx,
        en.gy,
        en,
        state,
        hypoDanger,
        blockedSet
      );
      return enemySafeAfter <= 2 && enemySafeAfter < enemySafeNow;
    });
  }

  function think(ai, state, actions) {
    const cfg = getConfig(ai.aiDifficulty);
    const enemies = getAliveEnemies(ai, state);
    const dangerMap = buildDangerMap(state, null, cfg.considerChains);
    const standingDanger = dangerMap[ai.gy][ai.gx];

    // 1. In danger right now -> escape immediately!
    if (standingDanger < Infinity) {
      const safePath = findSafePath(ai, state, dangerMap, cfg.safetyMargin, null, cfg.sdInwardBias);
      if (safePath && safePath.length > 0) {
        ai.targetCell = safePath[0];
        return;
      }
      // Emergency best-effort step away from active flames / earliest blast
      let bestStep = null;
      let bestVal = standingDanger;
      for (let d = 0; d < DIRS.length; d++) {
        const nx = ai.gx + DIRS[d][0];
        const ny = ai.gy + DIRS[d][1];
        if (!isPassableForAI(nx, ny, ai, state)) continue;
        if (dangerMap[ny][nx] > bestVal) {
          bestVal = dangerMap[ny][nx];
          bestStep = { x: nx, y: ny };
        }
      }
      if (bestStep) ai.targetCell = bestStep;
      return;
    }

    // 2. Master: offensive Kick Bomb ambush if adjacent bomb can slam an enemy
    if (cfg.useKickAmbush) {
      const ambush = tryKickAmbush(ai, state, enemies);
      if (ambush) {
        ai.targetCell = { x: ambush.x, y: ambush.y, isKick: true, dx: ambush.kickDir.dx, dy: ambush.kickDir.dy };
        return;
      }
    }

    // 3. Evaluate placing a bomb at current safe tile
    const alreadyBombHere = !!getBombAt(state.bombs, ai.gx, ai.gy);
    if (!alreadyBombHere && ai.curBombs < ai.maxBombs) {
      const hitsEnemy = enemies.some(
        (en) =>
          ((ai.gx === en.gx && Math.abs(ai.gy - en.gy) <= ai.power) ||
            (ai.gy === en.gy && Math.abs(ai.gx - en.gx) <= ai.power)) &&
          hasClearLOS(state.grid, ai.gx, ai.gy, en.gx, en.gy)
      );

      const hitsBrick = DIRS.some(([dx, dy]) => {
        const bx = ai.gx + dx;
        const by = ai.gy + dy;
        return inBounds(bx, by) && state.grid[by][bx] === TILE.BRICK;
      });

      const trapOpportunity = !hitsEnemy && evaluateTrapBomb(ai, enemies, state, cfg);

      if (hitsEnemy || trapOpportunity || (hitsBrick && Math.random() < cfg.brickChance)) {
        const escapePath = canEscapeOwnBomb(ai, state, cfg);
        if (escapePath) {
          actions.placeBomb(ai);
          ai.targetCell = escapePath[0];
          return;
        }
      }
    }

    // 4. Seek items, enemy, bricks, or inward Sudden Death tiles
    const goalPath = findBestGoalPath(ai, state, dangerMap, cfg);
    if (goalPath && goalPath.length > 0) {
      ai.targetCell = goalPath[0];
      return;
    }

    // 5. Fallback safe wander (never step into immediate danger)
    const safeAdj = [];
    for (let d = 0; d < DIRS.length; d++) {
      const nx = ai.gx + DIRS[d][0];
      const ny = ai.gy + DIRS[d][1];
      if (!isPassableForAI(nx, ny, ai, state)) continue;
      if (dangerMap[ny][nx] === Infinity) {
        safeAdj.push({ x: nx, y: ny });
      }
    }
    if (safeAdj.length > 0) {
      ai.targetCell = safeAdj[Math.floor(Math.random() * safeAdj.length)];
    }
  }

  function updateAI(ai, dt, state, actions) {
    if (ai.dead) return;
    const cfg = getConfig(ai.aiDifficulty);
    ai.aiThinkTimer -= dt;

    // Anti-stuck watchdog
    const movedDist = Math.hypot(ai.x - (ai.lastCheckX || ai.x), ai.y - (ai.lastCheckY || ai.y));
    if (ai.targetCell) {
      ai.stuckTimer = (ai.stuckTimer || 0) + dt;
      if (ai.stuckTimer >= 0.32) {
        if (movedDist < 4) {
          ai.targetCell = null;
          ai.aiThinkTimer = 0;
        }
        ai.lastCheckX = ai.x;
        ai.lastCheckY = ai.y;
        ai.stuckTimer = 0;
      }
    } else {
      ai.lastCheckX = ai.x;
      ai.lastCheckY = ai.y;
      ai.stuckTimer = 0;
    }

    // Re-evaluate immediately if target cell became invalid or lethal
    if (ai.targetCell && !ai.targetCell.isKick) {
      const tx = ai.targetCell.x;
      const ty = ai.targetCell.y;
      if (!isPassableForAI(tx, ty, ai, state)) {
        ai.targetCell = null;
      }
    }

    // Steer toward current targetCell
    if (ai.targetCell) {
      if (ai.targetCell.isKick) {
        // Attempt kicking adjacent bomb directly
        actions.moveActor(ai, ai.targetCell.dx, ai.targetCell.dy, dt);
        ai.targetCell = null;
        ai.aiThinkTimer = 0.08;
        return;
      }

      const targetX = ai.targetCell.x * TSIZE + TSIZE / 2;
      const targetY = TOP_PAD + ai.targetCell.y * TSIZE + TSIZE / 2;
      const dx = targetX - ai.x;
      const dy = targetY - ai.y;
      const dist = Math.hypot(dx, dy);

      if (dist <= Math.max(3, ai.speed * dt * 1.15)) {
        ai.x = targetX;
        ai.y = targetY;
        ai.gx = ai.targetCell.x;
        ai.gy = ai.targetCell.y;
        ai.targetCell = null;
        ai.vx = 0;
        ai.vy = 0;
      } else {
        // Pick primary axis cleanly toward tile center
        let mdx = 0;
        let mdy = 0;
        if (Math.abs(dx) >= Math.abs(dy)) {
          mdx = Math.sign(dx);
          // Align secondary axis gently to tile center
          if (Math.abs(dy) > 2) mdy = Math.sign(dy) * Math.min(1, Math.abs(dy) / 14);
        } else {
          mdy = Math.sign(dy);
          if (Math.abs(dx) > 2) mdx = Math.sign(dx) * Math.min(1, Math.abs(dx) / 14);
        }
        actions.moveActor(ai, mdx, mdy, dt);
      }
    }

    // Think when idle or when reaction cadence expires
    if (!ai.targetCell && ai.aiThinkTimer <= 0) {
      ai.aiThinkTimer = cfg.thinkInterval;
      think(ai, state, actions);
    }
  }

  window.BombermanAI = {
    DIFFICULTY_CONFIGS,
    getConfig,
    buildDangerMap,
    updateAI
  };
})();
