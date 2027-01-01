/**
 * DEV-VERSE 3D SPATIAL ENGINE
 * Custom 60fps perspective-projected starfield + interactive geodesic astrolabe
 */

const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

class DevVerseEngine {
  constructor(canvas) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');
    this.width = 0;
    this.height = 0;
    this.dpr = Math.min(window.devicePixelRatio || 1, 2);

    this.mouse = { x: 0, y: 0, tx: 0, ty: 0 };
    this.scrollY = window.scrollY;
    this.scrollVel = 0;
    this.lastScrollY = window.scrollY;
    this.warpBoost = false;

    this.stars = [];
    this.starCount = prefersReducedMotion ? 110 : 320;

    // 3D Geodesic Polyhedron vertices (Octahedron + Icosahedron-inspired orbital core)
    this.coreVertices = [];
    this.coreEdges = [];
    this.orbitNodes = [
      { label: 'JAVA', angle: 0, radius: 1.55, tiltX: 0.45, tiltZ: 0.2 },
      { label: 'SPRING', angle: 1.25, radius: 1.55, tiltX: 0.45, tiltZ: 0.2 },
      { label: 'RAILS', angle: 2.5, radius: 1.85, tiltX: -0.55, tiltZ: -0.3 },
      { label: 'REACT', angle: 3.75, radius: 1.85, tiltX: -0.55, tiltZ: -0.3 },
      { label: 'PGSQL', angle: 5.0, radius: 1.55, tiltX: 0.45, tiltZ: 0.2 }
    ];

    this.rotX = 0.35;
    this.rotY = 0;

    this.initGeometry();
    this.resize();
    this.initStars();
    this.bindEvents();

    if (!prefersReducedMotion) {
      this.animate();
    } else {
      this.renderFrame(0);
    }
  }

  initGeometry() {
    // Golden ratio icosahedron vertices
    const phi = (1 + Math.sqrt(5)) / 2;
    const raw = [
      [-1, phi, 0], [1, phi, 0], [-1, -phi, 0], [1, -phi, 0],
      [0, -1, phi], [0, 1, phi], [0, -1, -phi], [0, 1, -phi],
      [phi, 0, -1], [phi, 0, 1], [-phi, 0, -1], [-phi, 0, 1]
    ];
    this.coreVertices = raw.map(([x, y, z]) => {
      const len = Math.hypot(x, y, z);
      return { x: x / len, y: y / len, z: z / len };
    });

    // Connect vertices within edge threshold
    for (let i = 0; i < this.coreVertices.length; i++) {
      for (let j = i + 1; j < this.coreVertices.length; j++) {
        const a = this.coreVertices[i];
        const b = this.coreVertices[j];
        const d = Math.hypot(a.x - b.x, a.y - b.y, a.z - b.z);
        if (d < 1.15) {
          this.coreEdges.push([i, j]);
        }
      }
    }
  }

  initStars() {
    this.stars = [];
    for (let i = 0; i < this.starCount; i++) {
      this.stars.push(this.createStar(true));
    }
  }

  createStar(randomZ = false) {
    const spread = Math.max(this.width, this.height) * 1.15;
    return {
      x: (Math.random() - 0.5) * spread,
      y: (Math.random() - 0.5) * spread,
      z: randomZ ? Math.random() * 1400 + 50 : 1450,
      pz: 1450,
      size: Math.random() * 1.5 + 0.4,
      warm: Math.random() > 0.78
    };
  }

  resize() {
    this.width = window.innerWidth;
    this.height = window.innerHeight;
    this.canvas.width = Math.floor(this.width * this.dpr);
    this.canvas.height = Math.floor(this.height * this.dpr);
    this.ctx.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);
  }

  bindEvents() {
    window.addEventListener('resize', () => this.resize());
    window.addEventListener('mousemove', (e) => {
      this.mouse.tx = (e.clientX / this.width - 0.5) * 2;
      this.mouse.ty = (e.clientY / this.height - 0.5) * 2;
    }, { passive: true });

    window.addEventListener('scroll', () => {
      this.scrollY = window.scrollY;
    }, { passive: true });
  }

  setWarpBoost(active) {
    this.warpBoost = active;
  }

  rotatePoint(p, rx, ry) {
    // Rotate Y
    const cosY = Math.cos(ry);
    const sinY = Math.sin(ry);
    const x1 = p.x * cosY - p.z * sinY;
    const z1 = p.z * cosY + p.x * sinY;

    // Rotate X
    const cosX = Math.cos(rx);
    const sinX = Math.sin(rx);
    const y2 = p.y * cosX - z1 * sinX;
    const z2 = z1 * cosX + p.y * sinX;

    return { x: x1, y: y2, z: z2 };
  }

  renderFrame(time) {
    const ctx = this.ctx;
    const w = this.width;
    const h = this.height;

    ctx.clearRect(0, 0, w, h);

    // Smooth mouse & scroll velocity
    this.mouse.x += (this.mouse.tx - this.mouse.x) * 0.06;
    this.mouse.y += (this.mouse.ty - this.mouse.y) * 0.06;

    const deltaScroll = Math.abs(this.scrollY - this.lastScrollY);
    this.lastScrollY = this.scrollY;
    this.scrollVel += (Math.min(deltaScroll, 60) - this.scrollVel) * 0.14;

    const baseSpeed = this.warpBoost ? 14 : 1.1;
    const speed = prefersReducedMotion ? 0 : baseSpeed + this.scrollVel * 0.55;

    const cx = w * 0.5 + this.mouse.x * -28;
    const cy = h * 0.5 + this.mouse.y * -20;
    const fov = 520;

    // 1. Render 3D Starfield
    for (let i = 0; i < this.stars.length; i++) {
      const s = this.stars[i];
      s.pz = s.z;
      s.z -= speed;

      if (s.z <= 10) {
        Object.assign(s, this.createStar(false));
        s.pz = s.z;
      }

      const sx = cx + (s.x / s.z) * fov;
      const sy = cy + (s.y / s.z) * fov;
      const px = cx + (s.x / s.pz) * fov;
      const py = cy + (s.y / s.pz) * fov;

      if (sx < -40 || sx > w + 40 || sy < -40 || sy > h + 40) continue;

      const verse = document.documentElement.getAttribute('data-verse') || 'obsidian';
      const pal = ({
        obsidian: { ink: '244, 242, 237', accent: '255, 77, 28', warm: '255, 130, 75', ring: '212, 168, 83' },
        nebula:   { ink: '242, 240, 255', accent: '168, 85, 247', warm: '34, 211, 238', ring: '34, 211, 238' },
        solaris:  { ink: '248, 241, 231', accent: '245, 158, 11', warm: '255, 107, 53', ring: '255, 107, 53' }
      })[verse] || { ink: '244, 242, 237', accent: '255, 77, 28', warm: '255, 130, 75', ring: '212, 168, 83' };

      const depthAlpha = Math.max(0, Math.min(1, 1 - s.z / 1450));
      const color = s.warm
        ? `rgba(${pal.warm}, ${depthAlpha * 0.72})`
        : `rgba(${pal.ink}, ${depthAlpha * 0.65})`;

      if (speed > 3.5) {
        ctx.strokeStyle = color;
        ctx.lineWidth = s.size * depthAlpha * 1.1;
        ctx.beginPath();
        ctx.moveTo(px, py);
        ctx.lineTo(sx, sy);
        ctx.stroke();
      } else {
        ctx.fillStyle = color;
        ctx.beginPath();
        ctx.arc(sx, sy, s.size * (0.4 + depthAlpha * 0.8), 0, Math.PI * 2);
        ctx.fill();
      }
    }

    // 2. Render 3D Geodesic Astrolabe (fades gracefully as user scrolls past hero)
    const heroFade = Math.max(0.08, 1 - this.scrollY / (h * 1.15));
    const astrolabeCenterX = w > 960 ? w * 0.74 : w * 0.5;
    const astrolabeCenterY = w > 960 ? h * 0.44 : h * 0.28;
    const radius = Math.min(w, h) * (w > 960 ? 0.17 : 0.14);

    if (!prefersReducedMotion) {
      this.rotY += 0.0032 + this.scrollVel * 0.0008;
      this.rotX = 0.35 + this.mouse.y * 0.28;
    }
    const targetRotY = this.rotY + this.mouse.x * 0.35;

    // Project vertices
    const projected = this.coreVertices.map((v) => {
      const r = this.rotatePoint(v, this.rotX, targetRotY);
      const scale = 3.2 / (3.2 - r.z);
      return {
        x: astrolabeCenterX + r.x * radius * scale,
        y: astrolabeCenterY + r.y * radius * scale,
        z: r.z
      };
    });

    const verse = document.documentElement.getAttribute('data-verse') || 'obsidian';
    const pal = ({
      obsidian: { ink: '244, 242, 237', accent: '255, 77, 28', ring: '212, 168, 83' },
      nebula:   { ink: '242, 240, 255', accent: '168, 85, 247', ring: '34, 211, 238' },
      solaris:  { ink: '248, 241, 231', accent: '245, 158, 11', ring: '255, 107, 53' }
    })[verse] || { ink: '244, 242, 237', accent: '255, 77, 28', ring: '212, 168, 83' };

    // Draw geodesic edges
    ctx.lineWidth = 1;
    for (const [i, j] of this.coreEdges) {
      const a = projected[i];
      const b = projected[j];
      const avgZ = (a.z + b.z) * 0.5;
      const alpha = (0.12 + (avgZ + 1) * 0.16) * heroFade;
      ctx.strokeStyle = `rgba(${pal.ink}, ${alpha})`;
      ctx.beginPath();
      ctx.moveTo(a.x, a.y);
      ctx.lineTo(b.x, b.y);
      ctx.stroke();
    }

    // Draw vertices
    for (const p of projected) {
      const alpha = (0.2 + (p.z + 1) * 0.35) * heroFade;
      ctx.fillStyle = p.z > 0.35
        ? `rgba(${pal.accent}, ${alpha})`
        : `rgba(${pal.ink}, ${alpha})`;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.z > 0 ? 2.2 : 1.4, 0, Math.PI * 2);
      ctx.fill();
    }

    // Draw orbital ring & stack telemetry nodes
    ctx.save();
    ctx.strokeStyle = `rgba(${pal.ring}, ${(verse === 'glacier' ? 0.28 : 0.14) * heroFade})`;
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.ellipse(astrolabeCenterX, astrolabeCenterY, radius * 1.55, radius * 0.52, -0.25, 0, Math.PI * 2);
    ctx.stroke();

    ctx.font = '500 10px "JetBrains Mono", monospace';
    ctx.textAlign = 'center';

    for (const node of this.orbitNodes) {
      if (!prefersReducedMotion) {
        node.angle += 0.0045;
      }
      const nx = Math.cos(node.angle) * radius * node.radius;
      const ny = Math.sin(node.angle) * radius * 0.52;
      const cosR = Math.cos(-0.25);
      const sinR = Math.sin(-0.25);
      const px = astrolabeCenterX + (nx * cosR - ny * sinR);
      const py = astrolabeCenterY + (nx * sinR + ny * cosR);

      ctx.fillStyle = `rgba(${pal.accent}, ${0.75 * heroFade})`;
      ctx.beginPath();
      ctx.arc(px, py, 2.5, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = `rgba(${pal.ink}, ${(verse === 'glacier' ? 0.68 : 0.55) * heroFade})`;
      ctx.fillText(node.label, px, py - 9);
    }
    ctx.restore();
  }

  animate(time = 0) {
    this.renderFrame(time);
    requestAnimationFrame((t) => this.animate(t));
  }
}

const canvas = document.getElementById('devverse-canvas');
if (canvas) {
  window.devVerseEngine = new DevVerseEngine(canvas);
}
