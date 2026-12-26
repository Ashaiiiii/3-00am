/* ==========================================================================
   《街頭爆破：炸彈人》 — 2.5D 程序化街機 Canvas 渲染引擎
   window.BombermanRenderer（零系統 Emoji，離屏快取地板，支援 120Hz 流暢繪製）
   ========================================================================== */
(function () {
  "use strict";

  const M = window.BombermanMaps;
  const { COLS, ROWS, TSIZE, TOP_PAD, CANVAS_W, CANVAS_H, TILE, ITEM_TYPES } = M;

  const EXTRUDE = 8;
  const FRONT_H = 14;
  const TOP_H = TSIZE - FRONT_H + EXTRUDE; // 50px

  let cachedMapId = null;
  let floorCacheCanvas = null;

  function clamp(v, lo, hi) {
    return v < lo ? lo : v > hi ? hi : v;
  }

  function roundedRectPath(ctx, x, y, w, h, r) {
    const rad = Math.min(r, w / 2, h / 2);
    ctx.beginPath();
    ctx.moveTo(x + rad, y);
    ctx.lineTo(x + w - rad, y);
    ctx.quadraticCurveTo(x + w, y, x + w, y + rad);
    ctx.lineTo(x + w, y + h - rad);
    ctx.quadraticCurveTo(x + w, y + h, x + w - rad, y + h);
    ctx.lineTo(x + rad, y + h);
    ctx.quadraticCurveTo(x, y + h, x, y + h - rad);
    ctx.lineTo(x, y + rad);
    ctx.quadraticCurveTo(x, y, x + rad, y);
    ctx.closePath();
  }

  function pseudoRand(seed) {
    const s = Math.sin(seed * 127.1 + 311.7) * 43758.5453123;
    return s - Math.floor(s);
  }

  function buildFloorCache(mapDef, slotCount) {
    const countKey = slotCount > 2 ? 4 : 2;
    const cacheKey = `${mapDef.id}_${countKey}`;
    if (cachedMapId === cacheKey && floorCacheCanvas) {
      return floorCacheCanvas;
    }

    const off = document.createElement("canvas");
    off.width = CANVAS_W;
    off.height = CANVAS_H;
    const c = off.getContext("2d");
    const pal = mapDef.palette;

    // Outer base
    c.fillStyle = pal.outerBg;
    c.fillRect(0, 0, CANVAS_W, CANVAS_H);

    // Subtle stone/concrete floor grid
    for (let gy = 0; gy < ROWS; gy++) {
      for (let gx = 0; gx < COLS; gx++) {
        const px = gx * TSIZE;
        const py = TOP_PAD + gy * TSIZE;
        const checker = (gx + gy) % 2 === 0;

        c.fillStyle = checker ? pal.floorBase : pal.floorAlt;
        c.fillRect(px, py, TSIZE, TSIZE);

        // Grout border
        c.strokeStyle = pal.floorGrout;
        c.lineWidth = 1.5;
        c.strokeRect(px + 0.75, py + 0.75, TSIZE - 1.5, TSIZE - 1.5);

        // Subtle inner top-left bevel highlight
        c.fillStyle = pal.floorHighlight;
        c.fillRect(px + 2, py + 2, TSIZE - 4, 2);
        c.fillRect(px + 2, py + 2, 2, TSIZE - 4);

        // Micro surface speckle grain (deterministic)
        const nDots = 6;
        for (let i = 0; i < nDots; i++) {
          const rx = pseudoRand(gx * 37 + gy * 91 + i * 13);
          const ry = pseudoRand(gx * 53 + gy * 29 + i * 19);
          const dark = i % 2 === 0;
          c.fillStyle = dark ? "rgba(0,0,0,0.09)" : "rgba(255,255,255,0.045)";
          c.fillRect(px + 4 + rx * (TSIZE - 10), py + 4 + ry * (TSIZE - 10), 2, 2);
        }

        // Crossfire map: subtle central lane markings
        if (mapDef.id === "crossfire") {
          if (gx === 7 && gy >= 1 && gy <= ROWS - 2) {
            c.fillStyle = "rgba(251, 191, 36, 0.08)";
            c.fillRect(px + TSIZE / 2 - 2, py + 6, 4, TSIZE - 12);
          }
          if (gy === 6 && gx >= 1 && gx <= COLS - 2) {
            c.fillStyle = "rgba(251, 191, 36, 0.08)";
            c.fillRect(px + 6, py + TSIZE / 2 - 2, TSIZE - 12, 4);
          }
          if (gx === 7 && gy === 6) {
            c.strokeStyle = "rgba(251, 191, 36, 0.22)";
            c.lineWidth = 2;
            c.beginPath();
            c.arc(px + TSIZE / 2, py + TSIZE / 2, 18, 0, Math.PI * 2);
            c.stroke();
          }
        }

        // Worksite map: faint caution stripe hints along spawn bays and border lane
        if (mapDef.id === "worksite") {
          const nearBorder =
            (gx === 1 || gx === COLS - 2 || gy === 1 || gy === ROWS - 2) &&
            gx >= 1 && gx <= COLS - 2 && gy >= 1 && gy <= ROWS - 2;
          if (nearBorder) {
            c.fillStyle = "rgba(217, 119, 6, 0.05)";
            c.fillRect(px + 3, py + 3, TSIZE - 6, TSIZE - 6);
          }
        }
      }
    }

    // Corner bay floor decals
    drawSpawnPad(c, 1 * TSIZE + TSIZE / 2, TOP_PAD + 1 * TSIZE + TSIZE / 2, "rgba(59, 130, 246, 0.28)");
    drawSpawnPad(
      c,
      (COLS - 2) * TSIZE + TSIZE / 2,
      TOP_PAD + (ROWS - 2) * TSIZE + TSIZE / 2,
      "rgba(239, 68, 68, 0.28)"
    );
    if (countKey > 2) {
      drawSpawnPad(
        c,
        (COLS - 2) * TSIZE + TSIZE / 2,
        TOP_PAD + 1 * TSIZE + TSIZE / 2,
        "rgba(16, 185, 129, 0.30)"
      );
      drawSpawnPad(
        c,
        1 * TSIZE + TSIZE / 2,
        TOP_PAD + (ROWS - 2) * TSIZE + TSIZE / 2,
        "rgba(245, 158, 11, 0.30)"
      );
    }

    // Subtle ambient edge shadow inside the outer wall ring
    const gradTop = c.createLinearGradient(0, TOP_PAD + TSIZE, 0, TOP_PAD + TSIZE + 20);
    gradTop.addColorStop(0, "rgba(0,0,0,0.28)");
    gradTop.addColorStop(1, "rgba(0,0,0,0)");
    c.fillStyle = gradTop;
    c.fillRect(TSIZE, TOP_PAD + TSIZE, (COLS - 2) * TSIZE, 20);

    cachedMapId = cacheKey;
    floorCacheCanvas = off;
    return off;
  }

  function drawSpawnPad(c, cx, cy, color) {
    c.save();
    c.strokeStyle = color;
    c.lineWidth = 2;
    c.setLineDash([6, 4]);
    c.beginPath();
    c.arc(cx, cy, 18, 0, Math.PI * 2);
    c.stroke();
    c.setLineDash([]);
    c.restore();
  }

  function drawGroundShadows(ctx, state) {
    const { grid } = state;
    ctx.fillStyle = "rgba(0, 0, 0, 0.28)";
    for (let gy = 0; gy < ROWS; gy++) {
      for (let gx = 0; gx < COLS; gx++) {
        if (grid[gy][gx] !== TILE.EMPTY) continue;
        const x = gx * TSIZE;
        const y = TOP_PAD + gy * TSIZE;
        const leftSolid = gx > 0 && grid[gy][gx - 1] !== TILE.EMPTY;
        const topSolid = gy > 0 && grid[gy - 1][gx] !== TILE.EMPTY;
        const tlSolid = gx > 0 && gy > 0 && grid[gy - 1][gx - 1] !== TILE.EMPTY;

        if (topSolid) {
          ctx.fillRect(x, y, TSIZE, 9);
        }
        if (leftSolid) {
          ctx.fillRect(x, y, 7, TSIZE);
        }
        if (tlSolid && !topSolid && !leftSolid) {
          ctx.fillRect(x, y, 7, 9);
        }
      }
    }
  }

  function drawScorchMarks(ctx, scorches) {
    for (let i = 0; i < scorches.length; i++) {
      const s = scorches[i];
      const alpha = clamp(s.life / s.maxLife, 0, 1) * 0.56;
      const cx = s.x * TSIZE + TSIZE / 2;
      const cy = TOP_PAD + s.y * TSIZE + TSIZE / 2;

      const grad = ctx.createRadialGradient(cx, cy, 3, cx, cy, TSIZE * 0.48);
      grad.addColorStop(0, `rgba(12, 10, 9, ${alpha})`);
      grad.addColorStop(0.55, `rgba(28, 22, 19, ${alpha * 0.72})`);
      grad.addColorStop(1, "rgba(28, 22, 19, 0)");
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.arc(cx, cy, TSIZE * 0.48, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  function drawWallBlock(ctx, gx, gy, pal, mapId) {
    const x = gx * TSIZE;
    const y = TOP_PAD + gy * TSIZE;
    const topY = y - EXTRUDE;
    const frontY = y + TSIZE - FRONT_H;

    // Front thickness face
    ctx.fillStyle = pal.wallFront;
    ctx.fillRect(x, frontY, TSIZE, FRONT_H);
    ctx.fillStyle = "rgba(0,0,0,0.22)";
    ctx.fillRect(x, y + TSIZE - 3, TSIZE, 3);
    ctx.strokeStyle = pal.wallStroke;
    ctx.lineWidth = 1.5;
    ctx.strokeRect(x + 0.75, frontY + 0.75, TSIZE - 1.5, FRONT_H - 1.5);

    // Top face
    ctx.fillStyle = pal.wallTop;
    ctx.fillRect(x, topY, TSIZE, TOP_H);

    // Recessed inner plate
    ctx.fillStyle = pal.wallInner;
    roundedRectPath(ctx, x + 6, topY + 6, TSIZE - 12, TOP_H - 12, 3);
    ctx.fill();
    ctx.strokeStyle = pal.wallStroke;
    ctx.lineWidth = 1.5;
    ctx.stroke();

    // Subtle top specular bevel
    ctx.fillStyle = pal.wallHighlight;
    ctx.fillRect(x + 2, topY + 1.5, TSIZE - 4, 2.5);
    ctx.fillRect(x + 1.5, topY + 2, 2, TOP_H - 4);

    // Inner diagonal cross brace on worksite interior pillars
    if (mapId === "worksite" && gx > 0 && gx < COLS - 1 && gy > 0 && gy < ROWS - 1) {
      ctx.strokeStyle = "rgba(217, 119, 6, 0.25)";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(x + 10, topY + 10);
      ctx.lineTo(x + TSIZE - 10, topY + TOP_H - 10);
      ctx.moveTo(x + TSIZE - 10, topY + 10);
      ctx.lineTo(x + 10, topY + TOP_H - 10);
      ctx.stroke();
    }

    // Corner rivets
    ctx.fillStyle = pal.wallRivet;
    const rivets = [
      [x + 10, topY + 10],
      [x + TSIZE - 10, topY + 10],
      [x + 10, topY + TOP_H - 10],
      [x + TSIZE - 10, topY + TOP_H - 10]
    ];
    for (let i = 0; i < rivets.length; i++) {
      ctx.beginPath();
      ctx.arc(rivets[i][0], rivets[i][1], 1.9, 0, Math.PI * 2);
      ctx.fill();
    }

    // Outer frame stroke
    ctx.strokeStyle = pal.wallStroke;
    ctx.lineWidth = 1.5;
    ctx.strokeRect(x + 0.75, topY + 0.75, TSIZE - 1.5, TOP_H - 1.5);
  }

  function drawBrickBlock(ctx, gx, gy, pal, variant) {
    const x = gx * TSIZE + 1;
    const w = TSIZE - 2;
    const y = TOP_PAD + gy * TSIZE;
    const topY = y - EXTRUDE + 1;
    const topH = TOP_H - 1;
    const frontY = y + TSIZE - FRONT_H;
    const altTint = variant > 0.52;

    if (pal.brickStyle === "crate") {
      // Reinforced timber/composite crate style for Crossfire map
      ctx.fillStyle = pal.brickFront;
      ctx.fillRect(x, frontY, w, FRONT_H - 1);
      ctx.fillStyle = altTint ? pal.brickAlt : pal.brickTop;
      ctx.fillRect(x, topY, w, topH);

      // Slats
      ctx.fillStyle = pal.brickMortar;
      for (let sy = 12; sy < topH - 4; sy += 12) {
        ctx.fillRect(x + 5, topY + sy, w - 10, 2);
      }
      // Frame border & diagonal brace
      ctx.strokeStyle = pal.brickMortar;
      ctx.lineWidth = 2.5;
      ctx.strokeRect(x + 2, topY + 2, w - 4, topH - 4);
      ctx.beginPath();
      ctx.moveTo(x + 5, topY + 5);
      ctx.lineTo(x + w - 5, topY + topH - 5);
      ctx.stroke();

      // Corner metal caps
      ctx.fillStyle = "rgba(255, 240, 200, 0.25)";
      ctx.fillRect(x + 3, topY + 2, w - 6, 3);
      ctx.strokeStyle = pal.brickMortar;
      ctx.lineWidth = 1.6;
      ctx.strokeRect(x + 0.5, frontY + 0.5, w - 1, FRONT_H - 1.5);
      return;
    }

    // Standard terracotta masonry brick block
    ctx.fillStyle = pal.brickFront;
    ctx.fillRect(x, frontY, w, FRONT_H - 1);

    // Front mortar courses
    ctx.fillStyle = pal.brickMortar;
    ctx.fillRect(x, frontY + 6, w, 1.8);
    ctx.fillRect(x + w * 0.34, frontY, 1.8, 6);
    ctx.fillRect(x + w * 0.72, frontY, 1.8, 6);
    ctx.fillRect(x + w * 0.52, frontY + 7, 1.8, FRONT_H - 8);

    // Top masonry face
    ctx.fillStyle = altTint ? pal.brickAlt : pal.brickTop;
    ctx.fillRect(x, topY, w, topH);

    // Slight per-brick shade variation
    ctx.fillStyle = "rgba(255, 200, 160, 0.08)";
    ctx.fillRect(x + 2, topY + 2, w * 0.46, topH * 0.31);
    ctx.fillStyle = "rgba(0, 0, 0, 0.08)";
    ctx.fillRect(x + w * 0.54, topY + topH * 0.35, w * 0.44, topH * 0.3);

    // Staggered top mortar seams
    ctx.fillStyle = pal.brickMortar;
    const r1 = topY + Math.floor(topH * 0.34);
    const r2 = topY + Math.floor(topH * 0.68);
    ctx.fillRect(x, r1, w, 2);
    ctx.fillRect(x, r2, w, 2);
    ctx.fillRect(x + Math.floor(w * 0.48), topY, 2, r1 - topY);
    ctx.fillRect(x + Math.floor(w * 0.24), r1, 2, r2 - r1);
    ctx.fillRect(x + Math.floor(w * 0.76), r1, 2, r2 - r1);
    ctx.fillRect(x + Math.floor(w * 0.54), r2, 2, topY + topH - r2);

    // Top lip highlight
    ctx.fillStyle = pal.brickHighlight;
    ctx.fillRect(x + 2, topY + 1.5, w - 4, 2.5);

    // Outline
    ctx.strokeStyle = pal.brickMortar;
    ctx.lineWidth = 1.6;
    ctx.strokeRect(x + 0.5, topY + 0.5, w - 1, topH - 0.5);
    ctx.strokeRect(x + 0.5, frontY + 0.5, w - 1, FRONT_H - 1.5);
  }

  function drawIronBlock(ctx, x, y, scale) {
    ctx.save();
    const s = scale || 1;
    if (s !== 1) {
      const cx = x + TSIZE / 2;
      const cy = y + TSIZE / 2;
      ctx.translate(cx, cy);
      ctx.scale(s, s);
      ctx.translate(-cx, -cy);
    }

    const topY = y - EXTRUDE;
    const frontY = y + TSIZE - FRONT_H;

    // Front steel skirt
    ctx.fillStyle = "#1c222b";
    ctx.fillRect(x, frontY, TSIZE, FRONT_H);
    ctx.fillStyle = "#333c4a";
    ctx.fillRect(x + 4, frontY + 3, TSIZE - 8, 4);
    ctx.strokeStyle = "#0b0d12";
    ctx.lineWidth = 1.8;
    ctx.strokeRect(x + 0.9, frontY + 0.9, TSIZE - 1.8, FRONT_H - 1.8);

    // Top gunmetal plate
    ctx.fillStyle = "#363f4e";
    ctx.fillRect(x, topY, TSIZE, TOP_H);

    // Inner recessed plate with diagonal X-girder
    ctx.fillStyle = "#262d38";
    ctx.fillRect(x + 6, topY + 6, TSIZE - 12, TOP_H - 12);

    ctx.strokeStyle = "#4c586b";
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(x + 8, topY + 8);
    ctx.lineTo(x + TSIZE - 8, topY + TOP_H - 8);
    ctx.moveTo(x + TSIZE - 8, topY + 8);
    ctx.lineTo(x + 8, topY + TOP_H - 8);
    ctx.stroke();

    // Caution amber rim stripe
    ctx.fillStyle = "rgba(245, 158, 11, 0.72)";
    ctx.fillRect(x + 2, topY + 2, 10, 3);
    ctx.fillRect(x + TSIZE - 12, topY + 2, 10, 3);
    ctx.fillRect(x + 2, topY + TOP_H - 5, 10, 3);
    ctx.fillRect(x + TSIZE - 12, topY + TOP_H - 5, 10, 3);

    // Corner steel bolts
    const bolts = [
      [x + 8, topY + 8],
      [x + TSIZE - 8, topY + 8],
      [x + 8, topY + TOP_H - 8],
      [x + TSIZE - 8, topY + TOP_H - 8]
    ];
    bolts.forEach(([bx, by]) => {
      ctx.fillStyle = "#94a3b8";
      ctx.beginPath();
      ctx.arc(bx, by, 2.4, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "#1e293b";
      ctx.fillRect(bx - 1.2, by - 0.5, 2.4, 1);
    });

    ctx.strokeStyle = "#0b0d12";
    ctx.lineWidth = 2;
    ctx.strokeRect(x + 1, topY + 1, TSIZE - 2, TOP_H - 2);
    ctx.restore();
  }

  function drawSuddenDeathWarnings(ctx, warnings, now) {
    for (let i = 0; i < warnings.length; i++) {
      const w = warnings[i];
      const cx = w.x * TSIZE + TSIZE / 2;
      const cy = TOP_PAD + w.y * TSIZE + TSIZE / 2;
      const progress = clamp(1 - w.timer / w.duration, 0, 1);
      const pulse = 0.55 + Math.sin(now * 22 + i) * 0.35;

      // Danger fill pulse
      ctx.fillStyle = `rgba(220, 38, 38, ${0.14 + progress * 0.24})`;
      ctx.fillRect(w.x * TSIZE + 2, TOP_PAD + w.y * TSIZE + 2, TSIZE - 4, TSIZE - 4);

      // Outer shrinking reticle ring
      ctx.save();
      ctx.strokeStyle = `rgba(248, 113, 113, ${0.55 + pulse * 0.45})`;
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.arc(cx, cy, 24 - progress * 10, 0, Math.PI * 2);
      ctx.stroke();

      // Inner crosshair target
      ctx.strokeStyle = "rgba(254, 202, 202, 0.85)";
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.moveTo(cx - 10, cy);
      ctx.lineTo(cx + 10, cy);
      ctx.moveTo(cx, cy - 10);
      ctx.lineTo(cx, cy + 10);
      ctx.stroke();

      // Exclamation mark center pip
      ctx.fillStyle = "#fef2f2";
      ctx.beginPath();
      ctx.arc(cx, cy, 2.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
  }

  const ITEM_COLORS = {
    [ITEM_TYPES.BOMB]: { glow: "#38bdf8", bg: "#0c2538", rim: "#7dd3fc" },
    [ITEM_TYPES.POWER]: { glow: "#f97316", bg: "#3b1708", rim: "#fdba74" },
    [ITEM_TYPES.SPEED]: { glow: "#facc15", bg: "#352807", rim: "#fef08a" },
    [ITEM_TYPES.HEAL]: { glow: "#f43f5e", bg: "#3b0d19", rim: "#fda4af" },
    [ITEM_TYPES.KICK]: { glow: "#4ade80", bg: "#0f2e1b", rim: "#86efac" },
    [ITEM_TYPES.SHIELD]: { glow: "#22d3ee", bg: "#08303b", rim: "#a5f3fc" }
  };

  function drawItem(ctx, item, now) {
    const meta = ITEM_COLORS[item.type] || ITEM_COLORS[ITEM_TYPES.BOMB];
    const cx = item.gx * TSIZE + TSIZE / 2;
    const baseY = TOP_PAD + item.gy * TSIZE + TSIZE / 2;
    const bob = Math.sin(now * 4.8 + item.gx * 1.3 + item.gy * 0.9) * 3.5;
    const cy = baseY - 2 + bob;
    const pulse = 0.7 + Math.sin(now * 6 + item.gx) * 0.3;

    ctx.save();

    // Glowing floor aura ring
    const aura = ctx.createRadialGradient(cx, baseY + 6, 4, cx, baseY + 6, 22);
    aura.addColorStop(0, meta.glow + "77");
    aura.addColorStop(1, meta.glow + "00");
    ctx.fillStyle = aura;
    ctx.beginPath();
    ctx.ellipse(cx, baseY + 6, 22, 14, 0, 0, Math.PI * 2);
    ctx.fill();

    // Protection shield sparkle ring while item.protectTimer > 0
    if (item.protectTimer > 0) {
      ctx.save();
      ctx.translate(cx, cy);
      ctx.rotate(now * 5.2);
      ctx.strokeStyle = "rgba(255, 255, 255, 0.9)";
      ctx.lineWidth = 2;
      ctx.setLineDash([6, 5]);
      ctx.beginPath();
      ctx.arc(0, 0, 21, 0, Math.PI * 2);
      ctx.stroke();
      ctx.setLineDash([]);
      ctx.restore();
    }

    // Contact shadow
    ctx.fillStyle = "rgba(0,0,0,0.34)";
    ctx.beginPath();
    ctx.ellipse(cx, baseY + 11, 13 - bob * 0.4, 5.5, 0, 0, Math.PI * 2);
    ctx.fill();

    // Octagonal metallic arcade badge
    ctx.translate(cx, cy);
    const r = 16.5;
    ctx.beginPath();
    for (let i = 0; i < 8; i++) {
      const a = (Math.PI / 4) * i + Math.PI / 8;
      const vx = Math.cos(a) * r;
      const vy = Math.sin(a) * r;
      if (i === 0) ctx.moveTo(vx, vy);
      else ctx.lineTo(vx, vy);
    }
    ctx.closePath();
    ctx.fillStyle = meta.bg;
    ctx.fill();
    ctx.lineWidth = 2.4;
    ctx.strokeStyle = meta.rim;
    ctx.stroke();

    // Inner gleam highlight
    ctx.strokeStyle = `rgba(255,255,255,${0.25 * pulse})`;
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.arc(0, 0, 12, Math.PI * 1.1, Math.PI * 1.8);
    ctx.stroke();

    // Bespoke Canvas icon per item type
    if (item.type === ITEM_TYPES.BOMB) {
      ctx.fillStyle = "#0f172a";
      ctx.strokeStyle = "#e2e8f0";
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.arc(-1, 2, 7.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = "#38bdf8";
      ctx.fillRect(-3.5, -6.5, 5, 3);
      // Spark
      ctx.fillStyle = "#fef08a";
      ctx.beginPath();
      ctx.arc(4, -7.5, 2.2, 0, Math.PI * 2);
      ctx.fill();
      // Small + sign badge
      ctx.fillStyle = "#7dd3fc";
      ctx.fillRect(5, 4, 7, 2.2);
      ctx.fillRect(7.4, 1.6, 2.2, 7);
    } else if (item.type === ITEM_TYPES.POWER) {
      // Layered flame icon
      ctx.fillStyle = "#f97316";
      ctx.beginPath();
      ctx.moveTo(0, -10.5);
      ctx.bezierCurveTo(6, -5, 9.5, 1, 6.5, 6.5);
      ctx.quadraticCurveTo(0, 11.5, -6.5, 6.5);
      ctx.bezierCurveTo(-9.5, 1, -6, -4, -2.5, -7);
      ctx.quadraticCurveTo(-1, -4.5, 0, -10.5);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = "#fef08a";
      ctx.beginPath();
      ctx.moveTo(0, -4);
      ctx.quadraticCurveTo(5, 2.5, 0, 8);
      ctx.quadraticCurveTo(-5, 2.5, 0, -4);
      ctx.closePath();
      ctx.fill();
    } else if (item.type === ITEM_TYPES.SPEED) {
      // Winged lightning bolt
      ctx.fillStyle = "#facc15";
      ctx.strokeStyle = "#713f12";
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.moveTo(2, -10);
      ctx.lineTo(-6.5, 1.5);
      ctx.lineTo(-0.5, 1.5);
      ctx.lineTo(-2.5, 10.5);
      ctx.lineTo(7, -1.5);
      ctx.lineTo(0.8, -1.5);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    } else if (item.type === ITEM_TYPES.HEAL) {
      // Crossed heart
      ctx.fillStyle = "#f43f5e";
      ctx.beginPath();
      ctx.moveTo(0, 8.5);
      ctx.bezierCurveTo(-10, 2, -10, -7, -4.5, -7.5);
      ctx.bezierCurveTo(-1.5, -7.8, 0, -5, 0, -3.5);
      ctx.bezierCurveTo(0, -5, 1.5, -7.8, 4.5, -7.5);
      ctx.bezierCurveTo(10, -7, 10, 2, 0, 8.5);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = "#ffffff";
      ctx.fillRect(-1.3, -2.5, 2.6, 6.8);
      ctx.fillRect(-3.4, -0.4, 6.8, 2.6);
    } else if (item.type === ITEM_TYPES.KICK) {
      // Armored boot + directional chevron arrows
      ctx.fillStyle = "#4ade80";
      ctx.strokeStyle = "#052e16";
      ctx.lineWidth = 1.3;
      ctx.beginPath();
      ctx.moveTo(-7.5, -7);
      ctx.lineTo(-1, -7);
      ctx.lineTo(-1, 1);
      ctx.lineTo(8, 2.5);
      ctx.quadraticCurveTo(9.5, 6.5, 6, 7.5);
      ctx.lineTo(-7.5, 7.5);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      // Cleat line
      ctx.fillStyle = "#ecfdf5";
      ctx.fillRect(-6, -4.5, 4, 2);
      // Motion chevrons
      ctx.strokeStyle = "#bbf7d0";
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.moveTo(3, -7);
      ctx.lineTo(6.5, -4);
      ctx.lineTo(3, -1);
      ctx.stroke();
    } else if (item.type === ITEM_TYPES.SHIELD) {
      // Hex energy shield emblem
      ctx.fillStyle = "#06b6d4";
      ctx.strokeStyle = "#ecfeff";
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.moveTo(0, -9.5);
      ctx.lineTo(8.5, -5.5);
      ctx.lineTo(7, 3);
      ctx.quadraticCurveTo(0, 10, 0, 10);
      ctx.quadraticCurveTo(0, 10, -7, 3);
      ctx.lineTo(-8.5, -5.5);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = "rgba(255,255,255,0.65)";
      ctx.beginPath();
      ctx.moveTo(0, -6);
      ctx.lineTo(-4.5, -3.8);
      ctx.lineTo(-3.5, 2.2);
      ctx.lineTo(0, 5.5);
      ctx.closePath();
      ctx.fill();
    }

    ctx.restore();
  }

  function drawBomb(ctx, bomb, now) {
    const cx = bomb.x;
    const cy = bomb.y - 2;
    const maxFuse = bomb.maxTimer || 2.5;
    const urgent = bomb.timer <= 0.85;
    const ratio = clamp(bomb.timer / maxFuse, 0, 1);

    const pulseFreq = urgent ? 24 : 7;
    const pulseAmp = urgent ? 0.14 : 0.05;
    const scale = 1 + Math.sin(now * pulseFreq + bomb.seed) * pulseAmp;
    const hotFlash = urgent && Math.sin(now * 28) > 0.15;

    ctx.save();

    // Motion lines if sliding
    if (bomb.sliding) {
      ctx.strokeStyle = "rgba(255, 255, 255, 0.5)";
      ctx.lineWidth = 2.5;
      ctx.lineCap = "round";
      for (let i = -1; i <= 1; i++) {
        const ox = -bomb.slideDx * (18 + Math.abs(i) * 5);
        const oy = -bomb.slideDy * (18 + Math.abs(i) * 5);
        const px = -bomb.slideDy * i * 9;
        const py = bomb.slideDx * i * 9;
        ctx.beginPath();
        ctx.moveTo(cx + px + ox * 0.65, cy + py + oy * 0.65);
        ctx.lineTo(cx + px + ox * 1.45, cy + py + oy * 1.45);
        ctx.stroke();
      }
    }

    // Ground shadow
    ctx.fillStyle = "rgba(0, 0, 0, 0.42)";
    ctx.beginPath();
    ctx.ellipse(cx, cy + 16, 17 * scale, 7 * scale, 0, 0, Math.PI * 2);
    ctx.fill();

    // Urgent warning glow on floor
    if (urgent) {
      const urgGlow = ctx.createRadialGradient(cx, cy + 8, 4, cx, cy + 8, 28);
      urgGlow.addColorStop(0, "rgba(239, 68, 68, 0.48)");
      urgGlow.addColorStop(1, "rgba(239, 68, 68, 0)");
      ctx.fillStyle = urgGlow;
      ctx.beginPath();
      ctx.arc(cx, cy + 8, 28, 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.translate(cx, cy + 2);
    ctx.scale(scale, scale);

    // Metallic brass collar
    ctx.fillStyle = "#b45309";
    ctx.strokeStyle = "#451a03";
    ctx.lineWidth = 1.6;
    roundedRectPath(ctx, -7, -21, 14, 7, 2);
    ctx.fill();
    ctx.stroke();

    // 3D radial bomb sphere
    const bodyR = 17.5;
    const grad = ctx.createRadialGradient(-6, -8, 2, 0, 0, bodyR + 2);
    if (hotFlash) {
      grad.addColorStop(0, "#fca5a5");
      grad.addColorStop(0.35, "#dc2626");
      grad.addColorStop(0.85, "#7f1d1d");
      grad.addColorStop(1, "#3a0b0b");
    } else {
      grad.addColorStop(0, "#64748b");
      grad.addColorStop(0.32, "#28313f");
      grad.addColorStop(0.78, "#10141c");
      grad.addColorStop(1, "#06070a");
    }

    ctx.fillStyle = grad;
    ctx.strokeStyle = "#080a0e";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(0, -1, bodyR, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Owner tint band around bomb equator for clear tactical reading
    const bandColor =
      bomb.ownerId === "P1"
        ? "rgba(59, 130, 246, 0.78)"
        : bomb.ownerId === "P2"
        ? "rgba(239, 68, 68, 0.78)"
        : bomb.ownerId === "P3"
        ? "rgba(16, 185, 129, 0.80)"
        : "rgba(245, 158, 11, 0.78)";
    ctx.strokeStyle = hotFlash ? "#fef08a" : bandColor;
    ctx.lineWidth = 2.6;
    ctx.beginPath();
    ctx.arc(0, -1, bodyR - 4.5, Math.PI * 0.15, Math.PI * 0.85);
    ctx.stroke();

    // Specular crescent highlight
    ctx.strokeStyle = "rgba(241, 245, 249, 0.55)";
    ctx.lineWidth = 3;
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.arc(-1, -2, 11.5, Math.PI * 1.12, Math.PI * 1.48);
    ctx.stroke();

    // Dynamic shrinking fuse cord
    const fuseLen = 0.25 + ratio * 0.75;
    const fx1 = 3;
    const fy1 = -20;
    const fx2 = 3 + 12 * fuseLen;
    const fy2 = -20 - 11 * fuseLen + Math.sin(now * 16 + bomb.seed) * 1.5;

    ctx.strokeStyle = "#d6d3d1";
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(fx1, fy1);
    ctx.quadraticCurveTo(fx1 + 2, fy1 - 12 * fuseLen, fx2, fy2);
    ctx.stroke();

    // Glowing fuse spark starburst
    const sparkR = (urgent ? 6.5 : 4.8) + Math.sin(now * 32) * 1.8;
    ctx.fillStyle = urgent ? "#fb923c" : "#facc15";
    ctx.beginPath();
    ctx.arc(fx2, fy2, sparkR, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#ffffff";
    ctx.beginPath();
    ctx.arc(fx2, fy2, sparkR * 0.48, 0, Math.PI * 2);
    ctx.fill();

    ctx.restore();
  }

  function getCharacterColors(p) {
    if (p.id === "P1") {
      return {
        suit: "#2563eb",
        suitDark: "#1d4ed8",
        helmet: "#3b82f6",
        helmetDark: "#1e40af",
        trim: "#93c5fd",
        visor: "#e0f2fe",
        glove: "#f8fafc"
      };
    }
    if (p.id === "P2") {
      return {
        suit: "#dc2626",
        suitDark: "#991b1b",
        helmet: "#ef4444",
        helmetDark: "#b91c1c",
        trim: "#fca5a5",
        visor: "#fef2f2",
        glove: "#fef3c7"
      };
    }
    if (p.id === "P3") {
      return {
        suit: "#059669",
        suitDark: "#047857",
        helmet: "#10b981",
        helmetDark: "#065f46",
        trim: "#6ee7b7",
        visor: "#ecfdf5",
        glove: "#f8fafc"
      };
    }
    if (p.id === "P4") {
      return {
        suit: "#d97706",
        suitDark: "#b45309",
        helmet: "#f59e0b",
        helmetDark: "#92400e",
        trim: "#fde68a",
        visor: "#fffbeb",
        glove: "#fef3c7"
      };
    }
    // AI tint by difficulty
    if (p.aiDifficulty === "master") {
      return {
        suit: "#1e293b",
        suitDark: "#0f172a",
        helmet: "#334155",
        helmetDark: "#0f172a",
        trim: "#f59e0b",
        visor: "#fb923c",
        glove: "#fbbf24"
      };
    }
    if (p.aiDifficulty === "rookie") {
      return {
        suit: "#16a34a",
        suitDark: "#166534",
        helmet: "#22c55e",
        helmetDark: "#15803d",
        trim: "#bbf7d0",
        visor: "#ecfdf5",
        glove: "#fef9c3"
      };
    }
    return {
      suit: "#d97706",
      suitDark: "#92400e",
      helmet: "#f59e0b",
      helmetDark: "#b45309",
      trim: "#fde68a",
      visor: "#1c1917",
      glove: "#fef3c7"
    };
  }

  function drawPlayer(ctx, p, now, isWinner, underfootBomb, isLocalOnline) {
    const colors = getCharacterColors(p);
    const moving = Math.hypot(p.vx, p.vy) > 0.05;

    ctx.save();

    // Invincibility strobe after taking damage (don't strobe while dead)
    if (!p.dead && p.invinc > 0 && Math.floor(now * 16) % 2 === 0) {
      ctx.globalAlpha = 0.42;
    }

    // Contact shadow on floor
    const hopOffset = isWinner ? Math.abs(Math.sin(now * 10)) * 13 : 0;
    const shadowScale = clamp(1 - hopOffset * 0.025, 0.65, 1);
    ctx.fillStyle = "rgba(0, 0, 0, 0.36)";
    ctx.beginPath();
    ctx.ellipse(p.x, p.y + 15, 16 * shadowScale, 6.5 * shadowScale, 0, 0, Math.PI * 2);
    ctx.fill();

    // Red pulsing warning halo when standing on the same tile as an active bomb
    if (!p.dead && underfootBomb) {
      const maxFuse = underfootBomb.maxTimer || 2.5;
      const elapsed = clamp(maxFuse - underfootBomb.timer, 0, maxFuse);
      const urgency = clamp(elapsed / maxFuse, 0, 1);
      // Smoothly accelerating oscillation frequency as fuse burns down
      const phase = elapsed * 8 + elapsed * elapsed * 7.5;
      const pulse = 0.5 + 0.5 * Math.sin(phase);

      ctx.save();
      ctx.globalAlpha = 1;
      const glowRx = 26 + pulse * 6;
      const glowRy = 12 + pulse * 3;
      const glowGrad = ctx.createRadialGradient(p.x, p.y + 13, 4, p.x, p.y + 13, glowRx);
      glowGrad.addColorStop(0, `rgba(239, 68, 68, ${0.28 + pulse * 0.38})`);
      glowGrad.addColorStop(0.7, `rgba(220, 38, 38, ${0.14 + pulse * 0.22})`);
      glowGrad.addColorStop(1, "rgba(220, 38, 38, 0)");
      ctx.fillStyle = glowGrad;
      ctx.beginPath();
      ctx.ellipse(p.x, p.y + 13, glowRx, glowRy, 0, 0, Math.PI * 2);
      ctx.fill();

      ctx.strokeStyle = `rgba(248, 113, 113, ${0.58 + pulse * 0.42})`;
      ctx.lineWidth = 2.4 + urgency * 1.4;
      ctx.beginPath();
      ctx.ellipse(p.x, p.y + 13, 20 + pulse * 5.5, 9 + pulse * 2.8, 0, 0, Math.PI * 2);
      ctx.stroke();

      if (underfootBomb.timer <= 1.0) {
        ctx.strokeStyle = `rgba(254, 202, 202, ${0.35 + pulse * 0.55})`;
        ctx.lineWidth = 1.8;
        ctx.beginPath();
        ctx.ellipse(p.x, p.y + 13, 14 + pulse * 3.5, 6.2 + pulse * 1.6, 0, 0, Math.PI * 2);
        ctx.stroke();
      }
      ctx.restore();
    }

    // Shield outer aura on ground if active
    if (!p.dead && p.hasShield) {
      const sp = 0.6 + Math.sin(now * 7) * 0.25;
      ctx.strokeStyle = `rgba(34, 211, 238, ${sp})`;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.ellipse(p.x, p.y + 12, 22, 10, 0, 0, Math.PI * 2);
      ctx.stroke();
    }

    // Base transform at character feet/body anchor
    const walkPhase = p.walkPhase || 0;
    const bobY = moving && !p.dead ? Math.abs(Math.sin(walkPhase)) * -3.5 : 0;
    const leanX = p.kickAnim > 0 ? p.facingX * 6 : 0;
    const leanY = p.kickAnim > 0 ? p.facingY * 4 : 0;

    ctx.translate(p.x + leanX, p.y + leanY - hopOffset + bobY);

    // Defeat tumble pose
    if (p.dead) {
      ctx.translate(0, 8);
      ctx.rotate(p.id === "P1" || p.id === "P4" ? -Math.PI * 0.42 : Math.PI * 0.42);
      ctx.scale(1.04, 0.72);
    } else if (p.placeSquash > 0) {
      const sq = Math.sin(p.placeSquash * Math.PI) * 0.2;
      ctx.scale(1 + sq, 1 - sq);
    }

    const facing = p.facing || "down";
    const footStride = moving && !p.dead ? Math.sin(walkPhase) * 6 : 0;

    // 1. Feet / boots
    ctx.fillStyle = "#1f2937";
    ctx.strokeStyle = "#090a0d";
    ctx.lineWidth = 1.6;
    const leftFootY = 11 + (facing === "left" || facing === "right" ? footStride * 0.35 : -footStride * 0.45);
    const rightFootY = 11 + (facing === "left" || facing === "right" ? -footStride * 0.35 : footStride * 0.45);
    const leftFootX = -7 + (facing === "left" || facing === "right" ? footStride : 0);
    const rightFootX = 7 + (facing === "left" || facing === "right" ? -footStride : 0);

    ctx.beginPath();
    ctx.ellipse(leftFootX, leftFootY, 5.5, 4.2, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    ctx.beginPath();
    ctx.ellipse(rightFootX, rightFootY, 5.5, 4.2, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // 2. Torso jacket
    const bodyGrad = ctx.createLinearGradient(-12, -4, 12, 12);
    bodyGrad.addColorStop(0, colors.suit);
    bodyGrad.addColorStop(1, colors.suitDark);
    ctx.fillStyle = bodyGrad;
    ctx.strokeStyle = "#0b0d12";
    ctx.lineWidth = 2;
    roundedRectPath(ctx, -11.5, -5, 23, 17, 7);
    ctx.fill();
    ctx.stroke();

    // Belt buckle
    ctx.fillStyle = "#111827";
    ctx.fillRect(-10.5, 5.5, 21, 3.8);
    ctx.fillStyle = "#fbbf24";
    ctx.fillRect(-3.5, 4.8, 7, 5);

    // 3. Swinging gloved hands (raised if winner!)
    const armSwing = moving && !p.dead ? Math.sin(walkPhase) * 4.5 : 0;
    const armY = isWinner ? -14 : 2;
    ctx.fillStyle = colors.glove;
    ctx.strokeStyle = "#0b0d12";
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.arc(-14, armY + (isWinner ? 0 : armSwing), 4.6, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(14, armY + (isWinner ? 0 : -armSwing), 4.6, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // 4. Helmet & head (slightly oversized arcade silhouette)
    const helmY = -13 + (moving && !p.dead ? Math.sin(walkPhase * 2) * 1.1 : 0);
    const helmGrad = ctx.createRadialGradient(-5, helmY - 7, 2, 0, helmY, 17);
    helmGrad.addColorStop(0, colors.trim);
    helmGrad.addColorStop(0.32, colors.helmet);
    helmGrad.addColorStop(1, colors.helmetDark);

    ctx.fillStyle = helmGrad;
    ctx.strokeStyle = "#090b10";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.ellipse(0, helmY, 15, 13.5, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Helmet antenna/crest pom
    ctx.strokeStyle = "#090b10";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(0, helmY - 12);
    ctx.lineTo(0, helmY - 18);
    ctx.stroke();
    ctx.fillStyle = colors.trim;
    ctx.beginPath();
    ctx.arc(0, helmY - 19, 3.6, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Face / visor oriented by 4 directions
    if (facing === "up") {
      // Back of helmet plate & utility strip
      ctx.fillStyle = colors.helmetDark;
      roundedRectPath(ctx, -9, helmY - 5, 18, 9, 3);
      ctx.fill();
      ctx.fillStyle = "rgba(255,255,255,0.22)";
      ctx.fillRect(-6, helmY - 2, 12, 2);
    } else {
      const fxOffset = facing === "left" ? -5 : facing === "right" ? 5 : 0;
      const fw = facing === "down" ? 19 : 14;
      // Faceplate skin/warm shell
      const isBot = !!(p.isAI || p.id === "AI");
      ctx.fillStyle = isBot ? "#1e293b" : "#fde6d2";
      ctx.strokeStyle = "#090b10";
      ctx.lineWidth = 1.5;
      roundedRectPath(ctx, fxOffset - fw / 2, helmY - 3, fw, 12, 4.5);
      ctx.fill();
      ctx.stroke();

      // Eyes or tactical cyber visor
      if (isBot) {
        ctx.fillStyle = colors.visor;
        const glowX = fxOffset - (facing === "down" ? 6 : 4.5);
        const glowW = facing === "down" ? 12 : 9;
        ctx.fillRect(glowX, helmY + 1, glowW, 3.5);
      } else if (p.dead) {
        // X dizzy eyes
        ctx.strokeStyle = "#1f2937";
        ctx.lineWidth = 1.8;
        [-3.8, 3.8].forEach((ex) => {
          const cx = fxOffset + ex;
          const cy = helmY + 2.5;
          ctx.beginPath();
          ctx.moveTo(cx - 2, cy - 2);
          ctx.lineTo(cx + 2, cy + 2);
          ctx.moveTo(cx + 2, cy - 2);
          ctx.lineTo(cx - 2, cy + 2);
          ctx.stroke();
        });
      } else {
        ctx.fillStyle = "#111827";
        const exShift = facing === "left" ? -1.5 : facing === "right" ? 1.5 : 0;
        const sep = facing === "down" ? 4.2 : 3.2;
        ctx.beginPath();
        ctx.ellipse(fxOffset + exShift - sep, helmY + 2.4, 2, 3.2, 0, 0, Math.PI * 2);
        ctx.ellipse(fxOffset + exShift + sep, helmY + 2.4, 2, 3.2, 0, 0, Math.PI * 2);
        ctx.fill();
        // Eye glints
        ctx.fillStyle = "#ffffff";
        ctx.fillRect(fxOffset + exShift - sep - 0.8, helmY + 0.2, 1.4, 1.4);
        ctx.fillRect(fxOffset + exShift + sep - 0.8, helmY + 0.2, 1.4, 1.4);
      }

      // Glossy helmet rim highlight
      ctx.strokeStyle = "rgba(255,255,255,0.4)";
      ctx.lineWidth = 2;
      ctx.lineCap = "round";
      ctx.beginPath();
      ctx.arc(0, helmY - 1, 11.5, Math.PI * 1.15, Math.PI * 1.55);
      ctx.stroke();
    }

    // White impact flash overlay on hit
    if (p.hitFlashTimer > 0 && !p.dead) {
      ctx.fillStyle = `rgba(255, 255, 255, ${clamp(p.hitFlashTimer / 0.16, 0, 0.85)})`;
      ctx.beginPath();
      ctx.ellipse(0, -4, 17, 22, 0, 0, Math.PI * 2);
      ctx.fill();
    }

    // Active energy shield dome
    if (!p.dead && p.hasShield) {
      ctx.save();
      ctx.translate(0, -3);
      const shieldGrad = ctx.createRadialGradient(-6, -8, 4, 0, 0, 24);
      shieldGrad.addColorStop(0, "rgba(165, 243, 252, 0.18)");
      shieldGrad.addColorStop(0.75, "rgba(34, 211, 238, 0.12)");
      shieldGrad.addColorStop(1, "rgba(6, 182, 212, 0.45)");
      ctx.fillStyle = shieldGrad;
      ctx.strokeStyle = `rgba(103, 232, 249, ${0.72 + Math.sin(now * 8) * 0.22})`;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(0, 0, 23, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      ctx.rotate(now * 2.4);
      ctx.strokeStyle = "rgba(255,255,255,0.65)";
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.arc(0, 0, 20, -0.6, 0.4);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(0, 0, 20, Math.PI - 0.6, Math.PI + 0.4);
      ctx.stroke();
      ctx.restore();
    }

    // Orbiting dizzy stars when dead
    if (p.dead) {
      ctx.rotate(p.id === "P1" || p.id === "P4" ? Math.PI * 0.42 : -Math.PI * 0.42);
      for (let i = 0; i < 3; i++) {
        const ang = now * 4.5 + (i * Math.PI * 2) / 3;
        const sx = Math.cos(ang) * 14;
        const sy = -24 + Math.sin(ang) * 5;
        ctx.fillStyle = "#fde047";
        ctx.beginPath();
        ctx.arc(sx, sy, 2.8, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    // Tiny crisp overhead player tag
    if (!p.dead) {
      const baseLabel = p.label || p.id;
      const label = isLocalOnline ? `◆ ${baseLabel}` : baseLabel;
      const tagY = helmY - 29;
      ctx.font = '700 9.5px "SF Mono", "Noto Sans HK", Menlo, Consolas, monospace';
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      const tw = ctx.measureText(label).width + (isLocalOnline ? 10 : 8);
      ctx.fillStyle = isLocalOnline ? "rgba(24, 18, 8, 0.92)" : "rgba(10, 12, 16, 0.78)";
      roundedRectPath(ctx, -tw / 2, tagY - 6.5, tw, 13, 4);
      ctx.fill();
      if (isLocalOnline) {
        ctx.strokeStyle = "#fde047";
        ctx.lineWidth = 1.4;
        ctx.stroke();
      }
      ctx.fillStyle = isLocalOnline ? "#fef08a" : colors.trim;
      ctx.fillText(label, 0, tagY + 0.5);
    }

    ctx.restore();
  }

  function drawFallingBlocks(ctx, fallingBlocks) {
    for (let i = 0; i < fallingBlocks.length; i++) {
      const fb = fallingBlocks[i];
      const progress = clamp(1 - fb.timer / fb.duration, 0, 1);
      const easeIn = progress * progress;
      const altitude = (1 - easeIn) * 260;

      const x = fb.x * TSIZE;
      const baseY = TOP_PAD + fb.y * TSIZE;
      const cx = x + TSIZE / 2;
      const cy = baseY + TSIZE / 2;

      // Ground shadow growing as iron block descends
      ctx.fillStyle = `rgba(0, 0, 0, ${0.14 + easeIn * 0.42})`;
      ctx.beginPath();
      ctx.ellipse(cx, cy + 4, 14 + easeIn * 14, 7 + easeIn * 8, 0, 0, Math.PI * 2);
      ctx.fill();

      // Descending 2.5D iron block
      drawIronBlock(ctx, x, baseY - altitude, 1 + (1 - easeIn) * 0.14);
    }
  }

  function drawExplosions(ctx, explosions, now) {
    for (let i = 0; i < explosions.length; i++) {
      const ex = explosions[i];
      const isCore = ex.elapsed < ex.coreDuration;

      if (isCore) {
        const p = ex.elapsed / ex.coreDuration;
        // Snappy expansion -> hold -> slight shrink
        const widthScale = p < 0.18 ? 0.55 + (p / 0.18) * 0.45 : 1 - Math.max(0, p - 0.58) * 0.6;
        const alpha = clamp(1 - Math.max(0, p - 0.72) / 0.28, 0, 1);
        const flicker = 0.94 + Math.sin(now * 60 + i * 3) * 0.06;

        ctx.save();
        ctx.globalAlpha = alpha;
        ctx.lineCap = "round";
        ctx.lineJoin = "round";

        const cx = ex.gx * TSIZE + TSIZE / 2;
        const cy = TOP_PAD + ex.gy * TSIZE + TSIZE / 2;

        // Pass 1: wide outer ember glow
        ctx.strokeStyle = "rgba(234, 88, 12, 0.42)";
        ctx.lineWidth = TSIZE * 0.96 * widthScale * flicker;
        strokeCrossArms(ctx, cx, cy, ex.arms);

        // Pass 2: vibrant orange-red shell
        ctx.strokeStyle = "#f97316";
        ctx.lineWidth = TSIZE * 0.72 * widthScale * flicker;
        strokeCrossArms(ctx, cx, cy, ex.arms);

        // Pass 3: molten golden body
        ctx.strokeStyle = "#facc15";
        ctx.lineWidth = TSIZE * 0.46 * widthScale;
        strokeCrossArms(ctx, cx, cy, ex.arms);

        // Pass 4: incandescent white-hot core
        ctx.strokeStyle = "#fffbe6";
        ctx.lineWidth = TSIZE * 0.22 * widthScale;
        strokeCrossArms(ctx, cx, cy, ex.arms);

        // Center blast bloom
        ctx.fillStyle = "#fffbe6";
        ctx.beginPath();
        ctx.arc(cx, cy, TSIZE * 0.24 * widthScale, 0, Math.PI * 2);
        ctx.fill();

        ctx.restore();
      } else {
        // Non-lethal smoke fade phase (clearly visually distinct from core flame!)
        const sp = clamp((ex.elapsed - ex.coreDuration) / (ex.totalDuration - ex.coreDuration), 0, 1);
        const alpha = (1 - sp) * 0.56;
        ctx.save();
        for (let j = 0; j < ex.cells.length; j++) {
          const cell = ex.cells[j];
          const px = cell.x * TSIZE + TSIZE / 2;
          const py = TOP_PAD + cell.y * TSIZE + TSIZE / 2 - sp * 14;
          const r = TSIZE * (0.28 + sp * 0.22);

          ctx.fillStyle = `rgba(52, 48, 46, ${alpha})`;
          ctx.beginPath();
          ctx.arc(px + Math.sin(j * 4.1) * 5, py, r, 0, Math.PI * 2);
          ctx.fill();

          if (sp < 0.45) {
            ctx.fillStyle = `rgba(251, 146, 60, ${(0.45 - sp) * 0.7})`;
            ctx.beginPath();
            ctx.arc(px - Math.cos(j * 2.7) * 6, py + 4, r * 0.35, 0, Math.PI * 2);
            ctx.fill();
          }
        }
        ctx.restore();
      }
    }
  }

  function strokeCrossArms(ctx, cx, cy, arms) {
    ctx.beginPath();
    // Ensure zero-length center dot renders cleanly with round cap
    ctx.moveTo(cx, cy);
    ctx.lineTo(cx + 0.01, cy);
    for (let i = 0; i < arms.length; i++) {
      const a = arms[i];
      if (a.len <= 0) continue;
      ctx.moveTo(cx, cy);
      ctx.lineTo(cx + a.dx * a.len * TSIZE, cy + a.dy * a.len * TSIZE);
    }
    ctx.stroke();
  }

  function drawParticles(ctx, particles) {
    for (let i = 0; i < particles.length; i++) {
      const pt = particles[i];
      const alpha = clamp(pt.life / pt.maxLife, 0, 1);
      ctx.save();
      ctx.globalAlpha = pt.fade ? alpha : Math.min(1, alpha * 2);
      ctx.translate(pt.x, pt.y - pt.z);
      ctx.rotate(pt.rot || 0);

      if (pt.shape === "shard") {
        ctx.fillStyle = pt.color;
        ctx.fillRect(-pt.size / 2, -pt.size / 2, pt.size, pt.size * 0.72);
        ctx.fillStyle = "rgba(0,0,0,0.28)";
        ctx.fillRect(-pt.size / 2, pt.size * 0.06, pt.size, pt.size * 0.25);
      } else if (pt.shape === "ring") {
        const rr = pt.size * (1 + (1 - alpha) * 2.2);
        ctx.strokeStyle = pt.color;
        ctx.lineWidth = Math.max(1, 3.5 * alpha);
        ctx.beginPath();
        ctx.arc(0, 0, rr, 0, Math.PI * 2);
        ctx.stroke();
      } else {
        ctx.fillStyle = pt.color;
        ctx.beginPath();
        ctx.arc(0, 0, pt.size * (pt.shrink ? alpha : 1), 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }
  }

  function drawPopups(ctx, popups) {
    ctx.save();
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    for (let i = 0; i < popups.length; i++) {
      const pop = popups[i];
      const ratio = clamp(pop.life / pop.maxLife, 0, 1);
      const alpha = ratio < 0.35 ? ratio / 0.35 : 1;
      ctx.globalAlpha = alpha;
      ctx.font = '800 13px "Noto Sans HK", "PingFang TC", sans-serif';
      ctx.lineWidth = 4;
      ctx.strokeStyle = "rgba(9, 10, 13, 0.9)";
      ctx.strokeText(pop.text, pop.x, pop.y);
      ctx.fillStyle = pop.color || "#fef08a";
      ctx.fillText(pop.text, pop.x, pop.y);
    }
    ctx.restore();
  }

  function drawScreenVignetteAndBanners(ctx, state, now) {
    // Subtle Sudden Death crimson pulse vignette
    if (state.suddenDeathActive && state.scene === "PLAYING") {
      const pulse = 0.14 + Math.sin(now * 6) * 0.08;
      const vig = ctx.createRadialGradient(
        CANVAS_W / 2,
        CANVAS_H / 2,
        CANVAS_H * 0.35,
        CANVAS_W / 2,
        CANVAS_H / 2,
        CANVAS_W * 0.62
      );
      vig.addColorStop(0, "rgba(220, 38, 38, 0)");
      vig.addColorStop(1, `rgba(220, 38, 38, ${pulse})`);
      ctx.fillStyle = vig;
      ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);
    }

    // Center transient banner (READY / BLAST / SUDDEN DEATH)
    if (state.banner && state.banner.timer > 0) {
      const b = state.banner;
      const alpha = clamp(b.timer < 0.25 ? b.timer / 0.25 : 1, 0, 1);
      ctx.save();
      ctx.globalAlpha = alpha;
      const bw = Math.min(CANVAS_W - 80, Math.max(220, b.text.length * 26 + 56));
      const bh = 58;
      const bx = (CANVAS_W - bw) / 2;
      const by = CANVAS_H * 0.44 - bh / 2;

      ctx.fillStyle = "rgba(11, 13, 18, 0.88)";
      roundedRectPath(ctx, bx, by, bw, bh, 12);
      ctx.fill();
      ctx.lineWidth = 2.5;
      ctx.strokeStyle = b.color || "#f59e0b";
      ctx.stroke();

      ctx.font = '900 28px "Noto Sans HK", "SF Mono", sans-serif';
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillStyle = b.color || "#fbbf24";
      ctx.fillText(b.text, CANVAS_W / 2, CANVAS_H * 0.44 + 1);
      ctx.restore();
    }
  }

  function render(ctx, state) {
    const now = state.animTime || 0;
    const mapDef = state.mapDef || M.MAPS[0];
    const pal = mapDef.palette;

    // 1. Static cached floor
    const floor = buildFloorCache(mapDef, state.players.length);
    ctx.save();

    // Screen shake offset
    if (state.shakeMag > 0.2) {
      const sx = (Math.random() * 2 - 1) * state.shakeMag;
      const sy = (Math.random() * 2 - 1) * state.shakeMag;
      ctx.translate(sx, sy);
    }

    ctx.drawImage(floor, 0, 0);

    // 2. Scorch marks, wall shadows & sudden death warning reticles
    drawScorchMarks(ctx, state.scorches);
    drawGroundShadows(ctx, state);
    drawSuddenDeathWarnings(ctx, state.sdWarnings, now);

    // 3. Y-sorted row painter's pass for authentic 2.5D overlap
    const playersByRow = Array.from({ length: ROWS }, () => []);
    for (let i = 0; i < state.players.length; i++) {
      const p = state.players[i];
      const ry = clamp(Math.floor((p.y - TOP_PAD) / TSIZE), 0, ROWS - 1);
      playersByRow[ry].push(p);
    }
    const bombsByRow = Array.from({ length: ROWS }, () => []);
    for (let i = 0; i < state.bombs.length; i++) {
      const b = state.bombs[i];
      const ry = clamp(Math.floor((b.y - TOP_PAD) / TSIZE), 0, ROWS - 1);
      bombsByRow[ry].push(b);
    }
    const itemsByRow = Array.from({ length: ROWS }, () => []);
    for (let i = 0; i < state.items.length; i++) {
      const it = state.items[i];
      if (it.gy >= 0 && it.gy < ROWS) itemsByRow[it.gy].push(it);
    }

    const winnerId = state.winnerId || null;
    const localSlotId = state.localSlotId || null;

    for (let gy = 0; gy < ROWS; gy++) {
      // Blocks in this row
      for (let gx = 0; gx < COLS; gx++) {
        const tile = state.grid[gy][gx];
        if (tile === TILE.WALL) {
          drawWallBlock(ctx, gx, gy, pal, mapDef.id);
        } else if (tile === TILE.BRICK) {
          const variant = state.brickVariants[gy] ? state.brickVariants[gy][gx] : 0;
          drawBrickBlock(ctx, gx, gy, pal, variant);
        } else if (tile === TILE.IRON) {
          drawIronBlock(ctx, gx * TSIZE, TOP_PAD + gy * TSIZE, 1);
        }
      }

      // Items on floor in this row
      const rowItems = itemsByRow[gy];
      for (let i = 0; i < rowItems.length; i++) {
        drawItem(ctx, rowItems[i], now);
      }

      // Bombs in this row
      const rowBombs = bombsByRow[gy];
      rowBombs.sort((a, b) => a.y - b.y);
      for (let i = 0; i < rowBombs.length; i++) {
        drawBomb(ctx, rowBombs[i], now);
      }

      // Players in this row
      const rowPlayers = playersByRow[gy];
      rowPlayers.sort((a, b) => a.y - b.y);
      for (let i = 0; i < rowPlayers.length; i++) {
        const p = rowPlayers[i];
        let underfootBomb = null;
        if (!p.dead) {
          for (let k = 0; k < state.bombs.length; k++) {
            const b = state.bombs[k];
            if (
              !b.exploded &&
              ((b.gx === p.gx && b.gy === p.gy) ||
                (b.passThroughIds && b.passThroughIds.has(p.id)))
            ) {
              underfootBomb = b;
              break;
            }
          }
        }
        drawPlayer(
          ctx,
          p,
          now,
          state.scene === "RESULT" && p.id === winnerId,
          underfootBomb,
          !!(localSlotId && p.id === localSlotId)
        );
      }
    }

    // 4. Falling Sudden Death iron blocks
    drawFallingBlocks(ctx, state.fallingBlocks);

    // 5. Layered explosions & smoke
    drawExplosions(ctx, state.explosions, now);

    // 6. Particles & floating combat callouts
    drawParticles(ctx, state.particles);
    drawPopups(ctx, state.popups);

    ctx.restore();

    // 7. Unshaken HUD vignette & transient banners
    drawScreenVignetteAndBanners(ctx, state, now);
  }

  window.BombermanRenderer = {
    invalidateCache: () => {
      cachedMapId = null;
      floorCacheCanvas = null;
    },
    render
  };
})();
