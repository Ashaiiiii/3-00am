/* ==========================================================================
   《街頭爆破：炸彈人》 — 地圖配置、色票與 Sudden Death 螺旋縮圈
   window.BombermanMaps
   ========================================================================== */
(function () {
  "use strict";

  const COLS = 15;
  const ROWS = 13;
  const TSIZE = 56;
  const TOP_PAD = 12;
  const CANVAS_W = COLS * TSIZE; // 840
  const CANVAS_H = ROWS * TSIZE + TOP_PAD; // 740

  const TILE = Object.freeze({
    EMPTY: 0,
    WALL: 1,
    BRICK: 2,
    IRON: 3
  });

  const ITEM_TYPES = Object.freeze({
    BOMB: "bomb",
    POWER: "power",
    SPEED: "speed",
    HEAL: "heal",
    KICK: "kick",
    SHIELD: "shield"
  });

  const SPAWNS = Object.freeze({
    p1: { gx: 1, gy: 1 },
    p2: { gx: COLS - 2, gy: ROWS - 2 },
    p3: { gx: COLS - 2, gy: 1 },
    p4: { gx: 1, gy: ROWS - 2 }
  });

  const SPAWN_LIST = Object.freeze([SPAWNS.p1, SPAWNS.p2, SPAWNS.p3, SPAWNS.p4]);
  const SLOT_IDS = Object.freeze(["P1", "P2", "P3", "P4"]);

  // L-shaped safe pockets around all 4 corner spawns so players are never boxed in
  function isSpawnPocket(x, y) {
    const p1Pocket =
      (x === 1 && y === 1) || (x === 2 && y === 1) || (x === 1 && y === 2);
    const p2Pocket =
      (x === COLS - 2 && y === ROWS - 2) ||
      (x === COLS - 3 && y === ROWS - 2) ||
      (x === COLS - 2 && y === ROWS - 3);
    const p3Pocket =
      (x === COLS - 2 && y === 1) ||
      (x === COLS - 3 && y === 1) ||
      (x === COLS - 2 && y === 2);
    const p4Pocket =
      (x === 1 && y === ROWS - 2) ||
      (x === 2 && y === ROWS - 2) ||
      (x === 1 && y === ROWS - 3);
    return p1Pocket || p2Pocket || p3Pocket || p4Pocket;
  }

  function isPerimeter(x, y) {
    return x === 0 || x === COLS - 1 || y === 0 || y === ROWS - 1;
  }

  const MAPS = [
    {
      id: "classic",
      name: "經典標準場",
      tag: "街頭磚場",
      desc: "均衡石柱與磚牆配置，攻守兼備",
      brickChance: 0.64,
      palette: {
        outerBg: "#12151a",
        floorBase: "#323b37",
        floorAlt: "#2b3330",
        floorGrout: "#202724",
        floorHighlight: "rgba(255, 250, 235, 0.035)",
        floorAccent: "#44524a",
        wallTop: "#525d6c",
        wallInner: "#414b59",
        wallFront: "#2c3440",
        wallStroke: "#181d25",
        wallHighlight: "rgba(226, 232, 240, 0.22)",
        wallRivet: "#8593a6",
        brickStyle: "masonry",
        brickTop: "#b8552f",
        brickAlt: "#a84a27",
        brickFront: "#763218",
        brickMortar: "#421d0f",
        brickHighlight: "rgba(255, 224, 194, 0.24)"
      },
      buildBaseGrid() {
        const grid = [];
        for (let y = 0; y < ROWS; y++) {
          const row = [];
          for (let x = 0; x < COLS; x++) {
            if (isPerimeter(x, y) || (x % 2 === 0 && y % 2 === 0)) {
              row.push(TILE.WALL);
            } else {
              row.push(TILE.EMPTY);
            }
          }
          grid.push(row);
        }
        return grid;
      },
      shouldPlaceBrick(x, y, rand) {
        return rand() < this.brickChance;
      }
    },
    {
      id: "crossfire",
      name: "十字快攻場",
      tag: "夜光廣場",
      desc: "中央開闊少磚，節奏極快正面交鋒",
      brickChance: 0.38,
      palette: {
        outerBg: "#141418",
        floorBase: "#3c3b42",
        floorAlt: "#34333a",
        floorGrout: "#25242b",
        floorHighlight: "rgba(255, 244, 214, 0.04)",
        floorAccent: "#56534f",
        wallTop: "#5c6068",
        wallInner: "#494d55",
        wallFront: "#30333a",
        wallStroke: "#191b20",
        wallHighlight: "rgba(241, 245, 249, 0.24)",
        wallRivet: "#9aa0ab",
        brickStyle: "crate",
        brickTop: "#c2803a",
        brickAlt: "#b07130",
        brickFront: "#7a4a1c",
        brickMortar: "#47290e",
        brickHighlight: "rgba(254, 243, 199, 0.26)"
      },
      buildBaseGrid() {
        const grid = [];
        for (let y = 0; y < ROWS; y++) {
          const row = [];
          for (let x = 0; x < COLS; x++) {
            if (isPerimeter(x, y)) {
              row.push(TILE.WALL);
            } else {
              row.push(TILE.EMPTY);
            }
          }
          grid.push(row);
        }
        // Sparse 180-degree symmetric tactical corner/flank pillars leaving central cross open
        const pillars = [
          [2, 2], [4, 2], [2, 4], [4, 4],
          [12, 2], [10, 2], [12, 4], [10, 4],
          [2, 10], [4, 10], [2, 8], [4, 8],
          [12, 10], [10, 10], [12, 8], [10, 8]
        ];
        pillars.forEach(([px, py]) => {
          grid[py][px] = TILE.WALL;
        });
        return grid;
      },
      shouldPlaceBrick(x, y, rand) {
        // Keep central cross highway mostly clear for fast skirmishes
        const inCenterCross = x === 7 || y === 6;
        if (inCenterCross) {
          return rand() < 0.14;
        }
        // Slightly denser flank pockets near corners
        const nearFlank = x <= 5 || x >= COLS - 6;
        if (nearFlank && (y <= 4 || y >= ROWS - 5)) {
          return rand() < 0.56;
        }
        return rand() < 0.3;
      }
    },
    {
      id: "worksite",
      name: "工地迷宮場",
      tag: "鐵骨工地",
      desc: "鋼樑走廊與死角埋伏，最適合踢彈封路",
      brickChance: 0.56,
      palette: {
        outerBg: "#151411",
        floorBase: "#423e36",
        floorAlt: "#39352e",
        floorGrout: "#27241f",
        floorHighlight: "rgba(255, 232, 184, 0.04)",
        floorAccent: "#d97706",
        wallTop: "#4f565e",
        wallInner: "#3d434a",
        wallFront: "#262a2f",
        wallStroke: "#14161a",
        wallHighlight: "rgba(253, 224, 71, 0.14)",
        wallRivet: "#b08d57",
        brickStyle: "masonry",
        brickTop: "#a63d2d",
        brickAlt: "#943527",
        brickFront: "#662319",
        brickMortar: "#38120c",
        brickHighlight: "rgba(254, 215, 170, 0.2)"
      },
      buildBaseGrid() {
        const grid = [];
        for (let y = 0; y < ROWS; y++) {
          const row = [];
          for (let x = 0; x < COLS; x++) {
            row.push(isPerimeter(x, y) ? TILE.WALL : TILE.EMPTY);
          }
          grid.push(row);
        }
        // 180° point-symmetric steel girder corridor layout
        const halfWalls = [
          [2, 2], [3, 2], [2, 4], [2, 5],
          [5, 2], [6, 2], [4, 4], [5, 4],
          [4, 6], [6, 6], [7, 4], [7, 2],
          [2, 8], [2, 9], [4, 8], [5, 9],
          [3, 10], [6, 9], [7, 8]
        ];
        halfWalls.forEach(([wx, wy]) => {
          const mx = COLS - 1 - wx;
          const my = ROWS - 1 - wy;
          if (!isSpawnPocket(wx, wy) && !isSpawnPocket(mx, my)) {
            grid[wy][wx] = TILE.WALL;
            grid[my][mx] = TILE.WALL;
          }
        });
        return grid;
      },
      shouldPlaceBrick(x, y, rand) {
        return rand() < this.brickChance;
      }
    }
  ];

  function getMapById(id) {
    return MAPS.find((m) => m.id === id) || MAPS[0];
  }

  function generateMapState(mapId, rng) {
    const mapDef = getMapById(mapId);
    const rand = typeof rng === "function" ? rng : Math.random;
    const grid = mapDef.buildBaseGrid();
    const brickVariants = [];

    // Ensure spawn pockets are strictly clear
    for (let y = 0; y < ROWS; y++) {
      const vRow = [];
      for (let x = 0; x < COLS; x++) {
        vRow.push(rand());
        if (isSpawnPocket(x, y)) {
          grid[y][x] = TILE.EMPTY;
          continue;
        }
        if (grid[y][x] === TILE.EMPTY && mapDef.shouldPlaceBrick(x, y, rand)) {
          grid[y][x] = TILE.BRICK;
        }
      }
      brickVariants.push(vRow);
    }

    // Double-check all 4 spawn pockets are clean
    [
      [1, 1], [2, 1], [1, 2],
      [COLS - 2, ROWS - 2], [COLS - 3, ROWS - 2], [COLS - 2, ROWS - 3],
      [COLS - 2, 1], [COLS - 3, 1], [COLS - 2, 2],
      [1, ROWS - 2], [2, ROWS - 2], [1, ROWS - 3]
    ].forEach(([sx, sy]) => {
      grid[sy][sx] = TILE.EMPTY;
    });

    return { mapDef, grid, brickVariants };
  }

  // Mulberry32 deterministic PRNG so Host & Clients share identical brickVariants from mapSeed
  function createSeededRng(seed) {
    let t = (Number(seed) || 1) >>> 0;
    return function () {
      t += 0x6d2b79f5;
      let r = Math.imul(t ^ (t >>> 15), 1 | t);
      r ^= r + Math.imul(r ^ (r >>> 7), 61 | r);
      return ((r ^ (r >>> 14)) >>> 0) / 4294967296;
    };
  }

  // Compact 195-char string encoding for Firebase Realtime Database sync
  function encodeGrid(grid) {
    let out = "";
    for (let y = 0; y < ROWS; y++) {
      const row = grid[y] || [];
      for (let x = 0; x < COLS; x++) {
        out += String(row[x] || 0);
      }
    }
    return out;
  }

  function decodeGrid(str) {
    const grid = [];
    const s = String(str || "");
    for (let y = 0; y < ROWS; y++) {
      const row = [];
      for (let x = 0; x < COLS; x++) {
        const ch = s.charCodeAt(y * COLS + x);
        row.push(ch >= 48 && ch <= 51 ? ch - 48 : 0);
      }
      grid.push(row);
    }
    return grid;
  }

  /**
   * Generate clockwise inward spiral of all non-wall interior tiles
   * starting at (1, 1) -> right -> down -> left -> up -> inward to center.
   */
  function generateSuddenDeathSpiral(grid) {
    const order = [];
    let left = 1;
    let right = COLS - 2;
    let top = 1;
    let bottom = ROWS - 2;

    while (left <= right && top <= bottom) {
      // Top edge: left -> right
      for (let x = left; x <= right; x++) {
        if (grid[top][x] !== TILE.WALL) order.push({ x, y: top });
      }
      top++;

      // Right edge: top -> bottom
      for (let y = top; y <= bottom; y++) {
        if (grid[y][right] !== TILE.WALL) order.push({ x: right, y });
      }
      right--;

      // Bottom edge: right -> left
      if (top <= bottom) {
        for (let x = right; x >= left; x--) {
          if (grid[bottom][x] !== TILE.WALL) order.push({ x, y: bottom });
        }
        bottom--;
      }

      // Left edge: bottom -> top
      if (left <= right) {
        for (let y = bottom; y >= top; y--) {
          if (grid[y][left] !== TILE.WALL) order.push({ x: left, y });
        }
        left++;
      }
    }
    return order;
  }

  window.BombermanMaps = {
    COLS,
    ROWS,
    TSIZE,
    TOP_PAD,
    CANVAS_W,
    CANVAS_H,
    TILE,
    ITEM_TYPES,
    SPAWNS,
    SPAWN_LIST,
    SLOT_IDS,
    MAPS,
    isSpawnPocket,
    getMapById,
    generateMapState,
    createSeededRng,
    encodeGrid,
    decodeGrid,
    generateSuddenDeathSpiral
  };
})();
