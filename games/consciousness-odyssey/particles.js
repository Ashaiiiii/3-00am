/* ==========================================================================
   《意識之途：無盡命運》 — 動態狀態粒子星界背景
   根據當前狀態平順切換色調：mortal / demon / immortal / danger
   ========================================================================== */

const PALETTES = {
  mortal: {
    bgTop: [10, 9, 28],
    bgBottom: [6, 5, 16],
    glow: [124, 58, 237, 0.16],
    particles: [
      [196, 181, 253],
      [251, 191, 36],
      [147, 197, 253]
    ],
    line: [167, 139, 250, 0.12],
    speed: 0.32,
    driftY: -0.06
  },
  demon: {
    bgTop: [34, 8, 16],
    bgBottom: [12, 4, 9],
    glow: [225, 29, 72, 0.2],
    particles: [
      [251, 113, 133],
      [249, 115, 22],
      [244, 63, 94]
    ],
    line: [244, 63, 94, 0.11],
    speed: 0.45,
    driftY: -0.35
  },
  immortal: {
    bgTop: [7, 20, 44],
    bgBottom: [4, 10, 24],
    glow: [56, 189, 248, 0.2],
    particles: [
      [186, 230, 253],
      [56, 189, 248],
      [224, 242, 254]
    ],
    line: [125, 211, 252, 0.16],
    speed: 0.26,
    driftY: -0.03
  },
  danger: {
    bgTop: [40, 10, 14],
    bgBottom: [16, 4, 8],
    glow: [239, 68, 68, 0.24],
    particles: [
      [252, 165, 165],
      [239, 68, 68],
      [251, 191, 36]
    ],
    line: [248, 113, 113, 0.14],
    speed: 0.62,
    driftY: -0.45
  }
};

function lerp(a, b, t) {
  return a + (b - a) * t;
}

export class ParticleField {
  constructor(canvas) {
    this.canvas = canvas;
    this.ctx = canvas ? canvas.getContext("2d") : null;
    this.theme = "mortal";
    this.particles = [];
    this.rafId = null;
    this.width = 0;
    this.height = 0;
    this.dpr = 1;
    this.time = 0;
    this.currentGlow = [...PALETTES.mortal.glow];
    this.reducedMotion =
      typeof window !== "undefined" &&
      window.matchMedia &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    this._onResize = () => this.resize();
    this._onVis = () => {
      if (document.hidden) {
        this.stop();
      } else {
        this.start();
      }
    };
  }

  init() {
    if (!this.canvas || !this.ctx) return;
    this.resize();
    this._seedParticles();
    window.addEventListener("resize", this._onResize, { passive: true });
    document.addEventListener("visibilitychange", this._onVis);
    if (this.reducedMotion) {
      this._renderFrame();
    } else {
      this.start();
    }
  }

  destroy() {
    this.stop();
    window.removeEventListener("resize", this._onResize);
    document.removeEventListener("visibilitychange", this._onVis);
  }

  setTheme(theme) {
    const next = PALETTES[theme] ? theme : "mortal";
    if (this.theme === next) return;
    this.theme = next;
    const pal = PALETTES[next];
    this.particles.forEach((p, idx) => {
      p.color = pal.particles[idx % pal.particles.length];
    });
    if (this.reducedMotion) this._renderFrame();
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
    if (this.ctx) {
      this.ctx.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);
    }
  }

  _seedParticles() {
    const pal = PALETTES[this.theme];
    const count = Math.min(72, Math.max(32, Math.floor((this.width * this.height) / 18000)));
    this.particles = [];
    for (let i = 0; i < count; i++) {
      this.particles.push({
        x: Math.random() * this.width,
        y: Math.random() * this.height,
        vx: (Math.random() - 0.5) * 0.45,
        vy: (Math.random() - 0.5) * 0.4,
        r: 1.0 + Math.random() * 2.2,
        phase: Math.random() * Math.PI * 2,
        twinkle: 0.4 + Math.random() * 0.6,
        color: pal.particles[i % pal.particles.length]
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
    const pal = PALETTES[this.theme];
    for (let i = 0; i < 4; i++) {
      this.currentGlow[i] = lerp(this.currentGlow[i], pal.glow[i], 0.05);
    }

    ctx.clearRect(0, 0, this.width, this.height);

    // Subtle central radial nebula glow
    const pulse = this.theme === "danger" ? 1 + Math.sin(this.time * 3.2) * 0.14 : 1 + Math.sin(this.time * 0.8) * 0.06;
    const gx = this.width * 0.5;
    const gy = this.height * 0.34;
    const gr = Math.max(this.width, this.height) * 0.55 * pulse;
    const grad = ctx.createRadialGradient(gx, gy, 0, gx, gy, gr);
    grad.addColorStop(
      0,
      `rgba(${Math.round(this.currentGlow[0])},${Math.round(this.currentGlow[1])},${Math.round(this.currentGlow[2])},${this.currentGlow[3].toFixed(3)})`
    );
    grad.addColorStop(1, "rgba(0,0,0,0)");
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, this.width, this.height);

    // Update & draw particles
    const maxDist = Math.min(130, this.width * 0.18);
    const pts = this.particles;
    for (let i = 0; i < pts.length; i++) {
      const p = pts[i];
      if (!this.reducedMotion) {
        p.x += p.vx * pal.speed + Math.sin(this.time * 0.4 + p.phase) * 0.12;
        p.y += p.vy * pal.speed + pal.driftY;
        if (p.x < -12) p.x = this.width + 12;
        if (p.x > this.width + 12) p.x = -12;
        if (p.y < -12) p.y = this.height + 12;
        if (p.y > this.height + 12) p.y = -12;
      }

      const alpha = (0.3 + 0.55 * (0.5 + 0.5 * Math.sin(this.time * 1.4 + p.phase))) * p.twinkle;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(${p.color[0]},${p.color[1]},${p.color[2]},${alpha.toFixed(3)})`;
      ctx.fill();
    }

    // Starlight connection lines
    ctx.lineWidth = 0.75;
    for (let i = 0; i < pts.length; i++) {
      for (let j = i + 1; j < pts.length; j++) {
        const dx = pts[i].x - pts[j].x;
        const dy = pts[i].y - pts[j].y;
        const dist = Math.hypot(dx, dy);
        if (dist < maxDist) {
          const op = (1 - dist / maxDist) * pal.line[3];
          ctx.strokeStyle = `rgba(${pal.line[0]},${pal.line[1]},${pal.line[2]},${op.toFixed(3)})`;
          ctx.beginPath();
          ctx.moveTo(pts[i].x, pts[i].y);
          ctx.lineTo(pts[j].x, pts[j].y);
          ctx.stroke();
        }
      }
    }
  }
}
