/* ==========================================================================
   《意識之途：無盡命運》 — 電影感動態環境粒子與天氣濾鏡引擎
   支援 10 種場景氛圍（星塵／灰燼／紅月／雨絲／風沙／金葉／火山／光柱／海霧／裂隙）
   以及第一人稱行進時嘅景深流速加速
   ========================================================================== */

const WEATHER_PRESETS = {
  stardust: {
    colors: [[196, 181, 253], [186, 230, 253], [254, 240, 138]],
    mode: "float",
    count: 54,
    speedX: 0.14,
    speedY: -0.18,
    size: [1.0, 2.5],
    glow: [124, 58, 237, 0.12]
  },
  embers: {
    colors: [[251, 146, 60], [253, 224, 71], [239, 68, 68]],
    mode: "float",
    count: 48,
    speedX: 0.25,
    speedY: -0.65,
    size: [1.2, 2.8],
    glow: [234, 88, 12, 0.14]
  },
  bloodmoon: {
    colors: [[251, 113, 133], [244, 63, 94], [251, 146, 60]],
    mode: "float",
    count: 58,
    speedX: 0.28,
    speedY: -0.58,
    size: [1.3, 3.0],
    glow: [225, 29, 72, 0.22]
  },
  rain: {
    colors: [[186, 230, 253], [148, 163, 184]],
    mode: "rain",
    count: 76,
    speedX: -2.0,
    speedY: 9.5,
    size: [1.0, 1.4],
    glow: [30, 64, 175, 0.1]
  },
  sandstorm: {
    colors: [[253, 230, 138], [217, 178, 124], [180, 140, 92]],
    mode: "drift",
    count: 64,
    speedX: 2.2,
    speedY: 0.25,
    size: [1.0, 2.4],
    glow: [180, 130, 60, 0.12]
  },
  golden_leaves: {
    colors: [[253, 224, 71], [134, 239, 172], [251, 191, 36]],
    mode: "leaf",
    count: 42,
    speedX: 0.45,
    speedY: 0.55,
    size: [2.2, 4.2],
    glow: [16, 185, 129, 0.12]
  },
  volcano: {
    colors: [[249, 115, 22], [251, 191, 36], [220, 38, 38]],
    mode: "float",
    count: 66,
    speedX: 0.36,
    speedY: -1.1,
    size: [1.3, 3.2],
    glow: [234, 88, 12, 0.2]
  },
  holy_beams: {
    colors: [[241, 245, 249], [224, 242, 254], [254, 249, 195]],
    mode: "beam",
    count: 44,
    speedX: 0.08,
    speedY: 0.16,
    size: [1.0, 2.2],
    glow: [186, 230, 253, 0.16]
  },
  abyss_sea: {
    colors: [[125, 211, 252], [56, 189, 248], [165, 243, 252]],
    mode: "bubble",
    count: 48,
    speedX: 0.16,
    speedY: -0.45,
    size: [1.6, 3.8],
    glow: [14, 116, 144, 0.18]
  },
  time_rift: {
    colors: [[196, 181, 253], [125, 211, 252], [254, 243, 199]],
    mode: "rift",
    count: 58,
    speedX: 0.22,
    speedY: -0.15,
    size: [1.0, 2.6],
    glow: [99, 102, 241, 0.2]
  }
};

const THEME_GLOW_OVERRIDE = {
  danger: [239, 68, 68, 0.24],
  demon: [225, 29, 72, 0.2],
  immortal: [56, 189, 248, 0.2],
  mortal: null
};

function lerp(a, b, t) {
  return a + (b - a) * t;
}

export class ParticleField {
  constructor(canvas) {
    this.canvas = canvas;
    this.ctx = canvas ? canvas.getContext("2d") : null;
    this.theme = "mortal";
    this.weather = "stardust";
    this.traveling = false;
    this.particles = [];
    this.rafId = null;
    this.width = 0;
    this.height = 0;
    this.dpr = 1;
    this.time = 0;
    this.initialized = false;
    this.currentGlow = [...WEATHER_PRESETS.stardust.glow];
    this.reducedMotion =
      typeof window !== "undefined" &&
      window.matchMedia &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    this._onResize = () => this.resize();
    this._onVis = () => {
      if (document.hidden) this.stop();
      else this.start();
    };
  }

  setReducedMotion(flag) {
    this.reducedMotion = Boolean(flag);
    if (!this.initialized || !this.ctx) return;
    if (this.reducedMotion) {
      this.stop();
      if (this.width > 0 && this.height > 0) this._renderFrame();
    } else if (typeof document === "undefined" || !document.hidden) {
      this.start();
    }
  }

  init() {
    if (!this.canvas || !this.ctx) return;
    this.resize();
    this._seedParticles();
    this.initialized = true;
    window.addEventListener("resize", this._onResize, { passive: true });
    document.addEventListener("visibilitychange", this._onVis);
    if (this.reducedMotion) this._renderFrame();
    else this.start();
  }

  destroy() {
    this.stop();
    window.removeEventListener("resize", this._onResize);
    document.removeEventListener("visibilitychange", this._onVis);
  }

  setTheme(theme) {
    this.theme = THEME_GLOW_OVERRIDE[theme] !== undefined ? theme : "mortal";
  }

  setWeather(weather) {
    const next = WEATHER_PRESETS[weather] ? weather : "stardust";
    if (this.weather === next) return;
    this.weather = next;
    this._seedParticles();
    if (this.reducedMotion) this._renderFrame();
  }

  setTraveling(flag) {
    this.traveling = Boolean(flag);
  }

  resize() {
    if (!this.canvas) return;
    this.dpr = Math.min(window.devicePixelRatio || 1, 2);
    this.width = window.innerWidth;
    this.height = window.innerHeight;
    this.canvas.width = Math.max(1, Math.floor(this.width * this.dpr));
    this.canvas.height = Math.max(1, Math.floor(this.height * this.dpr));
    this.canvas.style.width = `${this.width}px`;
    this.canvas.style.height = `${this.height}px`;
    if (this.ctx) this.ctx.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);
  }

  _seedParticles() {
    const preset = WEATHER_PRESETS[this.weather] || WEATHER_PRESETS.stardust;
    const scaleCount = Math.max(24, Math.min(preset.count, Math.floor((this.width * this.height) / 14000) + 18));
    this.particles = [];
    for (let i = 0; i < scaleCount; i++) {
      this.particles.push({
        x: Math.random() * this.width,
        y: Math.random() * this.height,
        r: preset.size[0] + Math.random() * (preset.size[1] - preset.size[0]),
        speedMul: 0.55 + Math.random() * 0.9,
        phase: Math.random() * Math.PI * 2,
        alpha: 0.25 + Math.random() * 0.65,
        color: preset.colors[i % preset.colors.length]
      });
    }
  }

  start() {
    if (this.reducedMotion || this.rafId !== null || !this.ctx) return;
    const tick = () => {
      this._renderFrame();
      this.rafId = requestAnimationFrame(tick);
    };
    this.rafId = requestAnimationFrame(tick);
  }

  stop() {
    if (this.rafId !== null) {
      cancelAnimationFrame(this.rafId);
      this.rafId = null;
    }
  }

  _renderFrame() {
    const ctx = this.ctx;
    if (!ctx) return;
    this.time += 0.016;
    const preset = WEATHER_PRESETS[this.weather] || WEATHER_PRESETS.stardust;
    const targetGlow = THEME_GLOW_OVERRIDE[this.theme] || preset.glow;
    for (let i = 0; i < 4; i++) {
      this.currentGlow[i] = lerp(this.currentGlow[i], targetGlow[i], 0.05);
    }

    ctx.clearRect(0, 0, this.width, this.height);

    // Subtle radial mood glow
    const pulse = this.theme === "danger" ? 1 + Math.sin(this.time * 3.4) * 0.14 : 1 + Math.sin(this.time * 0.8) * 0.06;
    const gx = this.width * 0.5;
    const gy = this.height * 0.36;
    const gr = Math.max(this.width, this.height) * 0.58 * pulse;
    const grad = ctx.createRadialGradient(gx, gy, 0, gx, gy, gr);
    grad.addColorStop(
      0,
      `rgba(${Math.round(this.currentGlow[0])},${Math.round(this.currentGlow[1])},${Math.round(this.currentGlow[2])},${this.currentGlow[3].toFixed(3)})`
    );
    grad.addColorStop(1, "rgba(0,0,0,0)");
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, this.width, this.height);

    // Cathedral holy shafts
    if (preset.mode === "beam") {
      ctx.save();
      for (let i = 0; i < 3; i++) {
        const bx = this.width * (0.2 + i * 0.3) + Math.sin(this.time * 0.3 + i) * 18;
        const beamGrad = ctx.createLinearGradient(bx, 0, bx + 90, this.height * 0.85);
        beamGrad.addColorStop(0, "rgba(224,242,254,0.09)");
        beamGrad.addColorStop(1, "rgba(224,242,254,0)");
        ctx.fillStyle = beamGrad;
        ctx.beginPath();
        ctx.moveTo(bx - 36, 0);
        ctx.lineTo(bx + 36, 0);
        ctx.lineTo(bx + 150, this.height * 0.88);
        ctx.lineTo(bx - 20, this.height * 0.88);
        ctx.closePath();
        ctx.fill();
      }
      ctx.restore();
    }

    // Subtle radial depth streaks while walking forward
    if (this.traveling && !this.reducedMotion) {
      ctx.save();
      ctx.strokeStyle = "rgba(226,232,240,0.14)";
      ctx.lineWidth = 1.2;
      const cx = this.width * 0.5;
      const cy = this.height * 0.42;
      for (let i = 0; i < 16; i++) {
        const ang = (i / 16) * Math.PI * 2 + this.time * 0.4;
        const r1 = 120 + ((this.time * 260 + i * 47) % (this.width * 0.38));
        const r2 = r1 + 42;
        ctx.beginPath();
        ctx.moveTo(cx + Math.cos(ang) * r1, cy + Math.sin(ang) * r1 * 0.72);
        ctx.lineTo(cx + Math.cos(ang) * r2, cy + Math.sin(ang) * r2 * 0.72);
        ctx.stroke();
      }
      ctx.restore();
    }

    const boost = this.traveling ? 2.6 : 1;
    const pts = this.particles;
    for (let i = 0; i < pts.length; i++) {
      const p = pts[i];
      if (!this.reducedMotion) {
        if (this.traveling) {
          const dx = p.x - this.width * 0.5;
          const dy = p.y - this.height * 0.42;
          p.x += dx * 0.018;
          p.y += dy * 0.018;
        }
        p.x += (preset.speedX * p.speedMul + Math.sin(this.time * 0.9 + p.phase) * 0.18) * boost;
        p.y += preset.speedY * p.speedMul * boost;
        if (p.x < -20) p.x = this.width + 20;
        if (p.x > this.width + 20) p.x = -20;
        if (p.y < -20) p.y = this.height + 20;
        if (p.y > this.height + 20) p.y = -20;
      }

      const twinkle = 0.55 + 0.45 * Math.sin(this.time * 1.8 + p.phase);
      const a = Math.min(0.92, p.alpha * twinkle);
      const col = `rgba(${p.color[0]},${p.color[1]},${p.color[2]},${a.toFixed(3)})`;

      if (preset.mode === "rain") {
        ctx.strokeStyle = col;
        ctx.lineWidth = p.r;
        ctx.beginPath();
        ctx.moveTo(p.x, p.y);
        ctx.lineTo(p.x - 4.5, p.y + 18);
        ctx.stroke();
      } else if (preset.mode === "leaf") {
        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate(this.time + p.phase);
        ctx.fillStyle = col;
        ctx.beginPath();
        ctx.ellipse(0, 0, p.r * 1.6, p.r * 0.72, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      } else if (preset.mode === "bubble") {
        ctx.strokeStyle = col;
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.stroke();
      } else {
        ctx.fillStyle = col;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  }
}
