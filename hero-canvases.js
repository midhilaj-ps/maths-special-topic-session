/**
 * SIMMATHS Hero Harmonic Sine Wave, Particle Field & Story Flow
 */
import { SIMMATHS_IS_MOBILE } from '../core/config.js';
import { observeViewportActive } from '../core/viewport.js';

function initLivingMathWaveCanvas() {
  const canvas = document.getElementById('living-math-wave-canvas');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');

  let W = 0;
  let H = 0;
  let time = 0;

  function resize() {
    const rect = canvas.getBoundingClientRect();
    const dpr = SIMMATHS_IS_MOBILE() ? 1 : Math.min(window.devicePixelRatio || 1, 2);
    W = rect.width || window.innerWidth;
    H = rect.height || 240;
    canvas.width = Math.floor(W * dpr);
    canvas.height = Math.floor(H * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }
  window.addEventListener('resize', resize);
  resize();

  const mouse = {
    x: W / 2,
    y: H / 2,
    targetX: W / 2,
    targetY: H / 2,
    hover: false
  };

  canvas.addEventListener('mousemove', (e) => {
    const rect = canvas.getBoundingClientRect();
    mouse.targetX = e.clientX - rect.left;
    mouse.targetY = e.clientY - rect.top;
    mouse.hover = true;
  });

  canvas.addEventListener('mouseleave', () => {
    mouse.hover = false;
    mouse.targetX = W / 2;
    mouse.targetY = H / 2;
  });

  // Maths Ninja formula & speed pearls distributed gracefully across full screen width
  const pearls = [
    { xRatio: 0.10, label: 'π', phase: 0.2, size: 5 },
    { xRatio: 0.23, label: 'sin(θ)', phase: 1.1, size: 4.5 },
    { xRatio: 0.36, label: 'x²', phase: 2.0, size: 5.5 },
    { xRatio: 0.50, label: 'Φ = 1.618', phase: 3.1, size: 6.5 },
    { xRatio: 0.64, label: 'cos(θ)', phase: 4.2, size: 4.5 },
    { xRatio: 0.77, label: '√x', phase: 5.0, size: 5.5 },
    { xRatio: 0.90, label: '45s ⚡', phase: 5.9, size: 5 }
  ];

  let waveActive = true;
  let waveRafId = 0;
  let lastWaveMs = performance.now();

  function render(now) {
    waveRafId = 0;
    if (!waveActive) return;
    waveRafId = requestAnimationFrame(render);

    const curMs = now || performance.now();
    const dt = Math.min(0.05, Math.max(0.008, (curMs - lastWaveMs) / 1000));
    lastWaveMs = curMs;
    time += dt * 1.12;

    // Smooth mouse interpolation
    mouse.x += (mouse.targetX - mouse.x) * 0.08;
    mouse.y += (mouse.targetY - mouse.y) * 0.08;

    // 100% Transparent clear: fully blends with hero background gradient!
    ctx.clearRect(0, 0, W, H);

    const centerY = H / 2;
    const mouseDy = (mouse.y - centerY) / (centerY || 1);

    // 1. Subtle Golden Ratio Fibonacci Spiral in Center (skip on compact phone screens for 60fps wave)
    if (W >= 540) {
      drawFibonacciCenterSpiral(ctx, W / 2, centerY, time);
    }

    // 2. Multi-Layer Harmonic Sine Waves (Zero cut-off boxes, pure living ribbons)
    // Layer 1: Soft Translucent Base Silk Wave (Deep Emerald)
    drawSineWaveLayer(ctx, W, H, {
      amplitude: 24 + mouseDy * 6,
      frequency: 0.0035,
      phase: time * 1.0,
      colorR: 16, colorG: 185, colorB: 129,
      alpha: 0.40,
      lineWidth: 2.2,
      glow: true,
      mouse: mouse
    });

    // Layer 2: Harmonious 2nd Wave (Vibrant Parrot Green)
    drawSineWaveLayer(ctx, W, H, {
      amplitude: 32 - mouseDy * 8,
      frequency: 0.0055,
      phase: time * 1.5 + 1.2,
      colorR: 34, colorG: 197, colorB: 94,
      alpha: 0.70,
      lineWidth: 2.8,
      glow: true,
      mouse: mouse
    });

    // Layer 3: Crisp Lead Voice Wave (Glowing Emerald Ribbon with Pearls)
    const leadWavePoints = drawSineWaveLayer(ctx, W, H, {
      amplitude: 40 + Math.sin(time * 2.2) * 5,
      frequency: 0.0075,
      phase: time * 2.0 + 2.5,
      colorR: 16, colorG: 185, colorB: 129,
      alpha: 0.95,
      lineWidth: 3.4,
      glow: true,
      mouse: mouse,
      returnPoints: true
    });

    // Layer 4: Shimmering Golden Acoustic Overtones Ribbon
    drawSineWaveLayer(ctx, W, H, {
      amplitude: 16 + Math.cos(time * 2.8) * 4,
      frequency: 0.011,
      phase: time * 2.6 + 0.8,
      colorR: 245, colorG: 158, colorB: 11,
      alpha: 0.80,
      lineWidth: 1.8,
      glow: false,
      mouse: mouse
    });

    // 3. Floating Mathematical Note Pearls along the Lead Wave
    if (leadWavePoints && leadWavePoints.length > 0) {
      drawFloatingWavePearls(ctx, leadWavePoints, pearls, time);
    }
  }

  observeViewportActive(document.getElementById('hero-living-math-section') || canvas, (active) => {
    waveActive = active;
    if (waveActive && !waveRafId) {
      lastWaveMs = performance.now();
      waveRafId = requestAnimationFrame(render);
    }
  });
}

// Function to draw fluid sine wave ribbon with full screen horizontal fade and zero hard edges
function drawSineWaveLayer(ctx, W, H, opts) {
  const centerY = H / 2;
  const points = [];
  const compact = SIMMATHS_IS_MOBILE();

  ctx.save();
  ctx.beginPath();

  // Horizontal edge-to-edge fade gradient: smooth seamless entry and exit at screen borders
  const strokeGrad = ctx.createLinearGradient(0, 0, W, 0);
  strokeGrad.addColorStop(0, `rgba(${opts.colorR}, ${opts.colorG}, ${opts.colorB}, 0)`);
  strokeGrad.addColorStop(0.04, `rgba(${opts.colorR}, ${opts.colorG}, ${opts.colorB}, ${opts.alpha})`);
  strokeGrad.addColorStop(0.96, `rgba(${opts.colorR}, ${opts.colorG}, ${opts.colorB}, ${opts.alpha})`);
  strokeGrad.addColorStop(1, `rgba(${opts.colorR}, ${opts.colorG}, ${opts.colorB}, 0)`);

  if (opts.glow && !compact) {
    ctx.shadowColor = `rgba(${opts.colorR}, ${opts.colorG}, ${opts.colorB}, 0.45)`;
    ctx.shadowBlur = 8;
  }

  ctx.strokeStyle = strokeGrad;
  ctx.lineWidth = opts.lineWidth;

  const stepX = compact ? 12 : 4;
  for (let x = 0; x <= W; x += stepX) {
    // Distance from mouse for fluid ripple
    const distToMouse = Math.abs(x - opts.mouse.x);
    const mouseRipple = opts.mouse.hover ? Math.exp(-Math.pow(distToMouse / 140, 2)) * 18 * Math.sin(opts.phase * 2) : 0;

    // Harmonic equation: y = A * sin(kx - wt) + harmonic
    const y = centerY +
      Math.sin(x * opts.frequency - opts.phase) * opts.amplitude +
      Math.sin(x * opts.frequency * 2.2 - opts.phase * 1.5) * (opts.amplitude * 0.3) +
      mouseRipple;

    points.push({ x, y });

    if (x === 0) ctx.moveTo(x, y);
    else ctx.lineTo(x, y);
  }

  ctx.stroke();

  // Note: NO baseline rectangular fill! Zero bottom cutoff lines!
  // The waves float purely in the air, 100% seamlessly blended into the background.

  ctx.restore();

  if (opts.returnPoints) return points;
}

// Subtle golden spiral in the center
function drawFibonacciCenterSpiral(ctx, cx, cy, t) {
  ctx.save();
  ctx.strokeStyle = 'rgba(217, 119, 6, 0.35)'; // Warm Golden Ratio
  ctx.lineWidth = 1.4;
  ctx.setLineDash([4, 4]);

  const phi = 1.6180339887;
  const rot = t * 0.22;

  ctx.beginPath();
  for (let theta = 0; theta < Math.PI * 4; theta += 0.08) {
    const r = Math.pow(phi, (theta / Math.PI)) * 3.8;
    if (r > 75) break;
    const a = theta + rot;
    const x = cx + r * Math.cos(a);
    const y = cy + r * Math.sin(a);
    if (theta === 0) ctx.moveTo(x, y);
    else ctx.lineTo(x, y);
  }
  ctx.stroke();
  ctx.setLineDash([]);

  // Center Golden Seed
  ctx.fillStyle = 'rgba(245, 158, 11, 0.9)';
  ctx.beginPath();
  ctx.arc(cx, cy, 3, 0, Math.PI * 2);
  ctx.fill();

  ctx.restore();
}

// Floating pearls on wave peaks
function drawFloatingWavePearls(ctx, wavePoints, pearls, t) {
  for (let p of pearls) {
    const ptIndex = Math.min(Math.floor(p.xRatio * (wavePoints.length - 1)), wavePoints.length - 1);
    const pt = wavePoints[ptIndex];
    if (!pt) continue;

    // Bobbing offset clamped cleanly within canvas bounds so badges never clip
    const bob = Math.sin(t * 3 + p.phase) * 4;
    const px = pt.x;
    const rawPy = pt.y - 10 + bob;
    const py = Math.max(28, Math.min((ctx.canvas.height || 150) - 16, rawPy));

    ctx.save();
    if (!SIMMATHS_IS_MOBILE()) {
      ctx.shadowColor = 'rgba(16, 185, 129, 0.45)';
      ctx.shadowBlur = 8;
    }
    ctx.fillStyle = '#ffffff';
    ctx.strokeStyle = '#10b981';
    ctx.lineWidth = 1.8;

    ctx.beginPath();
    ctx.arc(px, py, p.size, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Pearl Core
    ctx.fillStyle = '#10b981';
    ctx.beginPath();
    ctx.arc(px, py, p.size * 0.45, 0, Math.PI * 2);
    ctx.fill();

    // Math Label with subtle translucent pill background
    ctx.font = 'bold 10px monospace';
    const textWidth = ctx.measureText(p.label).width;
    
    ctx.fillStyle = 'rgba(255, 255, 255, 0.88)';
    ctx.beginPath();
    if (ctx.roundRect) {
      ctx.roundRect(px - textWidth / 2 - 4, py - 21, textWidth + 8, 14, 3);
    } else {
      ctx.rect(px - textWidth / 2 - 4, py - 21, textWidth + 8, 14);
    }
    ctx.fill();

    ctx.fillStyle = '#065f46';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(p.label, px, py - 14);

    ctx.restore();
  }
}

function initMathHeroCanvas() {
  const canvas = document.getElementById('math-canvas');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');

  let width = (canvas.width = canvas.offsetWidth);
  let height = (canvas.height = canvas.offsetHeight);

  window.addEventListener('resize', () => {
    width = canvas.width = canvas.offsetWidth;
    height = canvas.height = canvas.offsetHeight;
  });

  const mathSymbols = ['∑', 'π', '√x', '∫', 'θ', 'e^{iπ}', 'dy/dx', 'x²', 'Δ', 'λ', '∞', 'sin θ', 'a²+b²=c²'];
  const particles = [];
  const isCompactHero = SIMMATHS_IS_MOBILE();
  const particleCount = isCompactHero ? 8 : Math.min(Math.floor((width * height) / 18000), 36);

  const mouse = { x: null, y: null, radius: 140 };

  window.addEventListener('mousemove', (e) => {
    const rect = canvas.getBoundingClientRect();
    if (e.clientY <= rect.bottom && e.clientY >= rect.top) {
      mouse.x = e.clientX - rect.left;
      mouse.y = e.clientY - rect.top;
    } else {
      mouse.x = null;
      mouse.y = null;
    }
  });

  window.addEventListener('mouseleave', () => {
    mouse.x = null;
    mouse.y = null;
  });

  class MathParticle {
    constructor() {
      this.x = Math.random() * width;
      this.y = Math.random() * height;
      this.vx = (Math.random() - 0.5) * 0.7;
      this.vy = (Math.random() - 0.5) * 0.7;
      this.size = Math.random() * 3 + 2;
      this.symbol = mathSymbols[Math.floor(Math.random() * mathSymbols.length)];
      this.hasSymbol = Math.random() > 0.55;
      this.baseAlpha = Math.random() * 0.4 + 0.2;
      this.color = Math.random() > 0.5 ? 'rgba(34, 197, 94,' : 'rgba(22, 163, 74,';
    }

    update() {
      this.x += this.vx;
      this.y += this.vy;

      if (this.x < 0 || this.x > width) this.vx *= -1;
      if (this.y < 0 || this.y > height) this.vy *= -1;

      // Mouse collision repulsion
      if (mouse.x !== null && mouse.y !== null) {
        const dx = mouse.x - this.x;
        const dy = mouse.y - this.y;
        const dist = Math.sqrt(dx * dx + dy * dy);
        if (dist < mouse.radius) {
          const force = (mouse.radius - dist) / mouse.radius;
          this.x -= (dx / dist) * force * 3;
          this.y -= (dy / dist) * force * 3;
        }
      }
    }

    draw() {
      ctx.fillStyle = `${this.color}${this.baseAlpha})`;
      if (this.hasSymbol) {
        ctx.font = '13px Outfit, sans-serif';
        ctx.fillText(this.symbol, this.x, this.y);
      } else {
        ctx.beginPath();
        ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  }

  for (let i = 0; i < particleCount; i++) {
    particles.push(new MathParticle());
  }

  function connectParticles() {
    for (let a = 0; a < particles.length; a++) {
      for (let b = a + 1; b < particles.length; b++) {
        const dx = particles[a].x - particles[b].x;
        const dy = particles[a].y - particles[b].y;
        const distSq = dx * dx + dy * dy;

        if (distSq < 12100) {
          const dist = Math.sqrt(distSq);
          const alpha = (1 - dist / 110) * 0.22;
          ctx.strokeStyle = `rgba(34, 197, 94, ${alpha})`;
          ctx.lineWidth = 0.8;
          ctx.beginPath();
          ctx.moveTo(particles[a].x, particles[a].y);
          ctx.lineTo(particles[b].x, particles[b].y);
          ctx.stroke();
        }
      }

      // Connect with mouse
      if (mouse.x !== null && mouse.y !== null) {
        const dx = mouse.x - particles[a].x;
        const dy = mouse.y - particles[a].y;
        const distSq = dx * dx + dy * dy;
        if (distSq < 16900) {
          const dist = Math.sqrt(distSq);
          const alpha = (1 - dist / 130) * 0.4;
          ctx.strokeStyle = `rgba(74, 222, 128, ${alpha})`;
          ctx.lineWidth = 1.2;
          ctx.beginPath();
          ctx.moveTo(particles[a].x, particles[a].y);
          ctx.lineTo(mouse.x, mouse.y);
          ctx.stroke();
        }
      }
    }
  }

  let heroParticlesActive = true;
  let heroParticlesRaf = 0;
  let lastParticleMs = performance.now();

  function animate(now) {
    heroParticlesRaf = 0;
    if (!heroParticlesActive) return;
    heroParticlesRaf = requestAnimationFrame(animate);

    const curMs = now || performance.now();
    // On mobile, cap background particles to ~25fps and skip O(n^2) lines so Tuttu & waves run at peak speed
    if (SIMMATHS_IS_MOBILE() && curMs - lastParticleMs < 38) return;
    lastParticleMs = curMs;

    ctx.clearRect(0, 0, width, height);
    for (let i = 0; i < particles.length; i++) {
      particles[i].update();
      particles[i].draw();
    }
    if (!SIMMATHS_IS_MOBILE()) {
      connectParticles();
    }
  }

  observeViewportActive(document.getElementById('hero-section') || canvas, (active) => {
    heroParticlesActive = active;
    if (heroParticlesActive && !heroParticlesRaf) {
      lastParticleMs = performance.now();
      heroParticlesRaf = requestAnimationFrame(animate);
    }
  });
}

/* ==========================================================================
   2. INTERACTIVE AI MATH LAB (TRIGONOMETRY, ALGEBRA, SPEED MATHS)
   ========================================================================== */

function initCinematicFlow() {
  const progressBar = document.getElementById('cinematic-scroll-progress');
  if (progressBar) {
    window.addEventListener('scroll', () => {
      const docHeight = document.documentElement.scrollHeight - window.innerHeight;
      const pct = docHeight > 0 ? Math.min(100, Math.max(0, (window.scrollY / docHeight) * 100)) : 0;
      progressBar.style.width = `${pct}%`;
    }, { passive: true });
  }

  // Auto-Flowing Story Progression Sequencer (#ninja-progression)
  const storyCards = document.querySelectorAll('.story-card');
  if (storyCards.length > 0) {
    let activeIdx = 0;
    let paused = false;

    function highlightStoryCard(index) {
      storyCards.forEach((c, i) => {
        if (i === index) c.classList.add('active-story-step');
        else c.classList.remove('active-story-step');
      });
    }

    highlightStoryCard(0);

    storyCards.forEach((card, idx) => {
      card.addEventListener('mouseenter', () => {
        paused = true;
        activeIdx = idx;
        highlightStoryCard(idx);
      });
      card.addEventListener('mouseleave', () => {
        paused = false;
      });
    });

    setInterval(() => {
      if (paused || document.hidden) return;
      activeIdx = (activeIdx + 1) % storyCards.length;
      highlightStoryCard(activeIdx);
    }, 3200);
  }
}


export { initLivingMathWaveCanvas, initMathHeroCanvas, initCinematicFlow };
