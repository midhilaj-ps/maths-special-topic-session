// Maths Special Topic Session - Interactive Application Logic & AI Mathematical Animations

document.addEventListener('DOMContentLoaded', () => {
  initLucideIcons();
  initScrollReveal();
  initCinematicFlow();
  initTuttuSwordCinematicFX();
  initLivingMathWaveCanvas();
  initMathHeroCanvas();
  initAiMathLab();
  initTopicFilter();
  initBookingForm();
  initFaqAccordion();
  initPosterModal();
  initCopyButtons();
  initFloatingCta();
  initLiveSlotCounter();
});

// Initialize Lucide icons if available
function initLucideIcons() {
  if (window.lucide) {
    window.lucide.createIcons();
  }
}

/* ==========================================================================
   0. AI MATHEMATICAL 3D HOLOGRAPHIC CORE ANIMATION (HERO WIDGET)
   ========================================================================== */
/* ==========================================================================
   0. CINEMATIC AI MATHEMATICAL ENGINE: COMPLEX MATHS IN REAL DAILY LIFE
   ========================================================================== */

/* ==========================================================================
   0. LIVING MATHEMATICS OF DAILY LIFE: HARMONIC SOUND WAVES & FIBONACCI
   100% Full-Viewport-Width (Edge-to-Edge) & Seamless Background Blend
   ========================================================================== */
function initLivingMathWaveCanvas() {
  const canvas = document.getElementById('living-math-wave-canvas');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');

  let W = 0;
  let H = 0;
  let time = 0;

  function resize() {
    const rect = canvas.getBoundingClientRect();
    W = canvas.width = rect.width || window.innerWidth;
    H = canvas.height = rect.height || 240;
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

  function render() {
    requestAnimationFrame(render);

    time += 0.018;

    // Smooth mouse interpolation
    mouse.x += (mouse.targetX - mouse.x) * 0.08;
    mouse.y += (mouse.targetY - mouse.y) * 0.08;

    // 100% Transparent clear: fully blends with hero background gradient!
    ctx.clearRect(0, 0, W, H);

    const centerY = H / 2;
    const mouseDy = (mouse.y - centerY) / (centerY || 1);

    // 1. Subtle Golden Ratio Fibonacci Spiral in Center
    drawFibonacciCenterSpiral(ctx, W / 2, centerY, time);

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

  requestAnimationFrame(render);
}

// Function to draw fluid sine wave ribbon with full screen horizontal fade and zero hard edges
function drawSineWaveLayer(ctx, W, H, opts) {
  const centerY = H / 2;
  const points = [];

  ctx.save();
  ctx.beginPath();

  // Horizontal edge-to-edge fade gradient: smooth seamless entry and exit at screen borders
  const strokeGrad = ctx.createLinearGradient(0, 0, W, 0);
  strokeGrad.addColorStop(0, `rgba(${opts.colorR}, ${opts.colorG}, ${opts.colorB}, 0)`);
  strokeGrad.addColorStop(0.04, `rgba(${opts.colorR}, ${opts.colorG}, ${opts.colorB}, ${opts.alpha})`);
  strokeGrad.addColorStop(0.96, `rgba(${opts.colorR}, ${opts.colorG}, ${opts.colorB}, ${opts.alpha})`);
  strokeGrad.addColorStop(1, `rgba(${opts.colorR}, ${opts.colorG}, ${opts.colorB}, 0)`);

  if (opts.glow) {
    ctx.shadowColor = `rgba(${opts.colorR}, ${opts.colorG}, ${opts.colorB}, 0.5)`;
    ctx.shadowBlur = 10;
  }

  ctx.strokeStyle = strokeGrad;
  ctx.lineWidth = opts.lineWidth;

  for (let x = 0; x <= W; x += 4) {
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
    ctx.shadowColor = 'rgba(16, 185, 129, 0.45)';
    ctx.shadowBlur = 8;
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
  const particleCount = Math.min(Math.floor((width * height) / 18000), 45);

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
        const dist = Math.sqrt(dx * dx + dy * dy);

        if (dist < 110) {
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
        const dist = Math.sqrt(dx * dx + dy * dy);
        if (dist < 130) {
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

  function animate() {
    ctx.clearRect(0, 0, width, height);
    for (let i = 0; i < particles.length; i++) {
      particles[i].update();
      particles[i].draw();
    }
    connectParticles();
    requestAnimationFrame(animate);
  }

  animate();
}

/* ==========================================================================
   2. INTERACTIVE AI MATH LAB (TRIGONOMETRY, ALGEBRA, SPEED MATHS)
   ========================================================================== */
function initAiMathLab() {
  const labTabs = document.querySelectorAll('.math-lab-tab');
  const labPanels = document.querySelectorAll('.math-lab-panel');

  if (!labTabs.length) return;

  labTabs.forEach(tab => {
    tab.addEventListener('click', () => {
      const target = tab.getAttribute('data-tab');
      labTabs.forEach(t => {
        t.classList.remove('bg-green-600', 'text-white', 'shadow-md', 'shadow-green-600/25');
        t.classList.add('bg-white', 'text-slate-700', 'hover:bg-green-50');
      });
      tab.classList.add('bg-green-600', 'text-white', 'shadow-md', 'shadow-green-600/25');
      tab.classList.remove('bg-white', 'text-slate-700', 'hover:bg-green-50');

      labPanels.forEach(panel => {
        if (panel.id === `lab-${target}`) {
          panel.classList.remove('hidden');
        } else {
          panel.classList.add('hidden');
        }
      });
    });
  });

  initTrigLab();
  initAlgebraLab();
  initVedicLab();
}

// A. Trigonometry Unit Circle & Wave Visualizer
function initTrigLab() {
  const canvas = document.getElementById('trig-canvas');
  const slider = document.getElementById('trig-angle-slider');
  const angleDisplay = document.getElementById('trig-angle-val');
  const sinDisplay = document.getElementById('trig-sin-val');
  const cosDisplay = document.getElementById('trig-cos-val');
  const autoPlayBtn = document.getElementById('trig-auto-btn');

  if (!canvas || !slider) return;
  const ctx = canvas.getContext('2d');

  let angleDeg = 45;
  let isAutoPlaying = true;

  function draw() {
    const w = (canvas.width = canvas.offsetWidth);
    const h = (canvas.height = canvas.offsetHeight);
    ctx.clearRect(0, 0, w, h);

    const rad = (angleDeg * Math.PI) / 180;
    const sinVal = Math.sin(rad);
    const cosVal = Math.cos(rad);

    if (angleDisplay) angleDisplay.textContent = `${Math.round(angleDeg)}°`;
    if (sinDisplay) sinDisplay.textContent = sinVal.toFixed(3);
    if (cosDisplay) cosDisplay.textContent = cosVal.toFixed(3);

    // Left Unit Circle Center
    const circleCenterX = Math.min(130, w * 0.3);
    const circleCenterY = h / 2;
    const radius = Math.min(75, h * 0.38);

    // Coordinate grid axes
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.15)';
    ctx.lineWidth = 1;

    // Circle Axes
    ctx.beginPath();
    ctx.moveTo(circleCenterX - radius - 15, circleCenterY);
    ctx.lineTo(circleCenterX + radius + 15, circleCenterY);
    ctx.moveTo(circleCenterX, circleCenterY - radius - 15);
    ctx.lineTo(circleCenterX, circleCenterY + radius + 15);
    ctx.stroke();

    // Circle
    ctx.strokeStyle = 'rgba(56, 189, 248, 0.4)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(circleCenterX, circleCenterY, radius, 0, Math.PI * 2);
    ctx.stroke();

    // Point on Circle
    const px = circleCenterX + radius * cosVal;
    const py = circleCenterY - radius * sinVal;

    // Radius Hypotenuse Line
    ctx.strokeStyle = '#f59e0b';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.moveTo(circleCenterX, circleCenterY);
    ctx.lineTo(px, py);
    ctx.stroke();

    // Sin Vertical Line (green)
    ctx.strokeStyle = '#10b981';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.moveTo(px, circleCenterY);
    ctx.lineTo(px, py);
    ctx.stroke();

    // Cos Horizontal Line (cyan)
    ctx.strokeStyle = '#38bdf8';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.moveTo(circleCenterX, circleCenterY);
    ctx.lineTo(px, circleCenterY);
    ctx.stroke();

    // Dot at P
    ctx.fillStyle = '#f59e0b';
    ctx.beginPath();
    ctx.arc(px, py, 5, 0, Math.PI * 2);
    ctx.fill();

    // Right Sine Wave Projection
    const waveStartX = circleCenterX + radius + 35;
    const waveEndX = w - 20;

    // Midline for wave
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.15)';
    ctx.beginPath();
    ctx.moveTo(waveStartX, circleCenterY);
    ctx.lineTo(waveEndX, circleCenterY);
    ctx.stroke();

    // Draw Sine Wave
    ctx.strokeStyle = '#10b981';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    const waveWidth = waveEndX - waveStartX;
    for (let x = 0; x < waveWidth; x++) {
      const waveRad = (x / waveWidth) * Math.PI * 2 + rad;
      const y = circleCenterY - Math.sin(waveRad) * radius;
      if (x === 0) ctx.moveTo(waveStartX + x, y);
      else ctx.lineTo(waveStartX + x, y);
    }
    ctx.stroke();

    // Dotted projection line from circle to wave start
    ctx.setLineDash([3, 3]);
    ctx.strokeStyle = 'rgba(245, 158, 11, 0.6)';
    ctx.beginPath();
    ctx.moveTo(px, py);
    const startWaveY = circleCenterY - radius * sinVal;
    ctx.lineTo(waveStartX, startWaveY);
    ctx.stroke();
    ctx.setLineDash([]);

    // Glowing Lead Dot on wave
    ctx.fillStyle = '#10b981';
    ctx.beginPath();
    ctx.arc(waveStartX, startWaveY, 5, 0, Math.PI * 2);
    ctx.fill();

    if (isAutoPlaying) {
      angleDeg = (angleDeg + 0.6) % 360;
      if (slider) slider.value = Math.round(angleDeg);
      requestAnimationFrame(draw);
    }
  }

  slider.addEventListener('input', (e) => {
    isAutoPlaying = false;
    if (autoPlayBtn) autoPlayBtn.textContent = '▶ Auto Play';
    angleDeg = parseFloat(e.target.value);
    draw();
  });

  if (autoPlayBtn) {
    autoPlayBtn.addEventListener('click', () => {
      isAutoPlaying = !isAutoPlaying;
      autoPlayBtn.textContent = isAutoPlaying ? '⏸ Pause' : '▶ Auto Play';
      if (isAutoPlaying) draw();
    });
  }

  draw();
}

// B. Algebra Quadratic Parabola Explorer
function initAlgebraLab() {
  const canvas = document.getElementById('algebra-canvas');
  const sliderA = document.getElementById('quad-a');
  const sliderB = document.getElementById('quad-b');
  const sliderC = document.getElementById('quad-c');
  const eqDisplay = document.getElementById('quad-eq-display');
  const rootDisplay = document.getElementById('quad-roots-display');
  const vertexDisplay = document.getElementById('quad-vertex-display');

  if (!canvas || !sliderA) return;
  const ctx = canvas.getContext('2d');

  function renderParabola() {
    const w = (canvas.width = canvas.offsetWidth);
    const h = (canvas.height = canvas.offsetHeight);
    ctx.clearRect(0, 0, w, h);

    const a = parseFloat(sliderA.value) || 1;
    const b = parseFloat(sliderB.value) || 0;
    const c = parseFloat(sliderC.value) || -4;

    document.getElementById('val-a').textContent = a;
    document.getElementById('val-b').textContent = b;
    document.getElementById('val-c').textContent = c;

    // Equation string
    const bSign = b >= 0 ? `+ ${b}x` : `- ${Math.abs(b)}x`;
    const cSign = c >= 0 ? `+ ${c}` : `- ${Math.abs(c)}`;
    if (eqDisplay) eqDisplay.innerHTML = `y = <strong>${a}x² ${bSign} ${cSign}</strong>`;

    // Discriminant & Roots
    const D = b * b - 4 * a * c;
    const vx = -b / (2 * a);
    const vy = a * vx * vx + b * vx + c;
    if (vertexDisplay) vertexDisplay.textContent = `(${vx.toFixed(2)}, ${vy.toFixed(2)})`;

    if (rootDisplay) {
      if (D > 0) {
        const r1 = (-b + Math.sqrt(D)) / (2 * a);
        const r2 = (-b - Math.sqrt(D)) / (2 * a);
        rootDisplay.innerHTML = `<span class="text-emerald-400 font-bold">Two Real Roots:</span> x₁ = ${r1.toFixed(2)}, x₂ = ${r2.toFixed(2)}`;
      } else if (D === 0) {
        const r = -b / (2 * a);
        rootDisplay.innerHTML = `<span class="text-amber-400 font-bold">One Repeated Root:</span> x = ${r.toFixed(2)}`;
      } else {
        rootDisplay.innerHTML = `<span class="text-rose-400 font-bold">No Real Roots</span> (D = ${D.toFixed(1)} < 0, complex roots)`;
      }
    }

    // Coordinate System
    const originX = w / 2;
    const originY = h / 2 + 30;
    const scale = 18;

    // Axes
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.2)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(0, originY);
    ctx.lineTo(w, originY);
    ctx.moveTo(originX, 0);
    ctx.lineTo(originX, h);
    ctx.stroke();

    // Draw Parabola curve
    ctx.strokeStyle = '#f59e0b';
    ctx.lineWidth = 3;
    ctx.beginPath();

    for (let px = 0; px <= w; px += 2) {
      const xMath = (px - originX) / scale;
      const yMath = a * xMath * xMath + b * xMath + c;
      const py = originY - yMath * scale;
      if (px === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.stroke();

    // Plot Vertex
    const vpx = originX + vx * scale;
    const vpy = originY - vy * scale;
    ctx.fillStyle = '#38bdf8';
    ctx.beginPath();
    ctx.arc(vpx, vpy, 6, 0, Math.PI * 2);
    ctx.fill();

    // Plot Real Roots
    if (D >= 0) {
      const r1 = (-b + Math.sqrt(D)) / (2 * a);
      const r2 = (-b - Math.sqrt(D)) / (2 * a);
      ctx.fillStyle = '#10b981';
      ctx.beginPath();
      ctx.arc(originX + r1 * scale, originY, 6, 0, Math.PI * 2);
      ctx.arc(originX + r2 * scale, originY, 6, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  sliderA.addEventListener('input', renderParabola);
  sliderB.addEventListener('input', renderParabola);
  sliderC.addEventListener('input', renderParabola);

  renderParabola();
}

// C. Vedic Speed Maths Mental Calculator
function initVedicLab() {
  const num1Input = document.getElementById('vedic-n1');
  const num2Input = document.getElementById('vedic-n2');
  const outputContainer = document.getElementById('vedic-steps-output');
  if (!num1Input || !num2Input || !outputContainer) return;

  function calculateVedic() {
    const n1 = parseInt(num1Input.value) || 42;
    const n2 = parseInt(num2Input.value) || 36;

    const a = Math.floor(n1 / 10);
    const b = n1 % 10;
    const c = Math.floor(n2 / 10);
    const d = n2 % 10;

    // Step 1: Vertical Units (b * d)
    const step1 = b * d;
    const unitDigit = step1 % 10;
    const carry1 = Math.floor(step1 / 10);

    // Step 2: Cross Multiply & Add ((a * d) + (b * c) + carry1)
    const crossProduct = a * d + b * c;
    const step2 = crossProduct + carry1;
    const tenDigit = step2 % 10;
    const carry2 = Math.floor(step2 / 10);

    // Step 3: Vertical Tens (a * c + carry2)
    const step3 = a * c + carry2;

    const finalAnswer = n1 * n2;

    outputContainer.innerHTML = `
      <div class="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
        <div class="bg-emerald-50 p-3 rounded-xl border border-green-200">
          <div class="text-emerald-800 font-bold mb-1">Step 1: Vertical (Units)</div>
          <div class="text-slate-700 font-mono">${b} × ${d} = <strong class="text-emerald-900">${step1}</strong></div>
          <div class="text-slate-600 mt-1">Write: <span class="text-green-700 font-bold">${unitDigit}</span> | Carry: <span class="text-emerald-600">${carry1}</span></div>
        </div>
        <div class="bg-emerald-50 p-3 rounded-xl border border-green-200">
          <div class="text-emerald-800 font-bold mb-1">Step 2: Criss-Cross</div>
          <div class="text-slate-700 font-mono">(${a}×${d}) + (${b}×${c}) + ${carry1} = <strong class="text-emerald-900">${step2}</strong></div>
          <div class="text-slate-600 mt-1">Write: <span class="text-green-700 font-bold">${tenDigit}</span> | Carry: <span class="text-emerald-600">${carry2}</span></div>
        </div>
        <div class="bg-emerald-50 p-3 rounded-xl border border-green-200">
          <div class="text-emerald-800 font-bold mb-1">Step 3: Vertical (Tens)</div>
          <div class="text-slate-700 font-mono">(${a} × ${c}) + ${carry2} = <strong class="text-emerald-900">${step3}</strong></div>
          <div class="text-slate-600 mt-1">Write: <span class="text-green-700 font-bold">${step3}</span></div>
        </div>
      </div>
      <div class="mt-3 p-3 bg-emerald-100/70 rounded-xl border border-green-300 flex items-center justify-between">
        <span class="text-xs font-semibold text-emerald-900">⚡ Instant 3-Second Mental Answer:</span>
        <span class="text-xl font-black font-mono text-emerald-800">${n1} × ${n2} = ${finalAnswer}</span>
      </div>
    `;
  }

  num1Input.addEventListener('input', calculateVedic);
  num2Input.addEventListener('input', calculateVedic);
  calculateVedic();
}

/* ==========================================================================
   3. TOPIC FILTERS & CATALOGUE
   ========================================================================== */
const topicsData = [
  {
    id: 'algebra',
    name: 'Algebra',
    category: 'school',
    desc: 'Linear & quadratic equations, polynomials, algebraic identities, factorization shortcuts.',
    badge: 'High Scoring',
    icon: 'variable',
    highlights: ['Zero-to-Hero Quadratic Formula', 'Instant Factorization tricks', 'Word problem decoding']
  },
  {
    id: 'geometry',
    name: 'Geometry & Mensuration',
    category: 'school',
    desc: 'Circle theorems, triangle congruence, 2D & 3D surface areas, volumes & coordinate geometry.',
    badge: 'Concept Heavy',
    icon: 'triangle',
    highlights: ['Visual geometric proofs', 'Formula memory map (2D & 3D)', 'Circle angle shortcuts']
  },
  {
    id: 'trigonometry',
    name: 'Trigonometry',
    category: 'school',
    desc: 'Sin/Cos/Tan identities, complementary angles, heights & distances, unit circle mastery.',
    badge: 'Board Favorite',
    icon: 'compass',
    highlights: ['Value table in 30 seconds', 'Tough identities simplified', 'Heights & distance visual method']
  },
  {
    id: 'time-work',
    name: 'Time & Work / Pipes',
    category: 'competitive',
    desc: 'LCM efficiency method, alternating days, pipes & cisterns, work-wages relation.',
    badge: '100% Exam Guarantee',
    icon: 'clock',
    highlights: ['The 15-second LCM hack', 'Zero fraction calculation method', 'Negative work (leakage) solved']
  },
  {
    id: 'percentages-ratio',
    name: 'Percentage & Ratio-Proportion',
    category: 'competitive',
    desc: 'Fraction to % chart, successive change, profit & loss, mixtures & alligation.',
    badge: 'Foundation Core',
    icon: 'percent',
    highlights: ['1/1 to 1/20 fraction cheat sheet', 'Ratio multiplier method', 'Alligation cross trick']
  },
  {
    id: 'speed-maths',
    name: 'Speed Maths & Mental Tricks',
    category: 'speed',
    desc: 'Vedic multiplication, square roots in 3 secs, cube roots, split-and-merge additions.',
    badge: 'Super Fast',
    icon: 'zap',
    highlights: ['Instant 2-digit multiplication', 'Cube root by inspection', '50% faster calculation in exams']
  },
  {
    id: 'data-interpretation',
    name: 'Data Interpretation (DI)',
    category: 'competitive',
    desc: 'Bar graphs, pie charts, tabular DI, line charts, fast percentage difference estimation.',
    badge: 'Banking & SSC',
    icon: 'bar-chart-3',
    highlights: ['Approximation tactics', 'Ratio comparison without division', 'Average calculations in 10s']
  },
  {
    id: 'number-systems',
    name: 'Number Systems & Divisibility',
    category: 'competitive',
    desc: 'Divisibility rules, unit digit cyclicity, remainder theorem, HCF & LCM patterns.',
    badge: 'PSC & MTS Special',
    icon: 'hash',
    highlights: ['Unit digit cyclicity trick', 'Prime factor count secrets', 'Remainder theorem shortcuts']
  }
];

function initTopicFilter() {
  const container = document.getElementById('topics-grid');
  const filterButtons = document.querySelectorAll('.topic-filter-btn');
  if (!container) return;

  function renderTopics(filter = 'all') {
    container.innerHTML = '';
    const filtered = filter === 'all' 
      ? topicsData 
      : topicsData.filter(t => t.category === filter || (filter === 'school' && t.category === 'school'));

    filtered.forEach(topic => {
      const card = document.createElement('div');
      card.className = 'bg-white rounded-2xl p-6 shadow-sm border border-green-200 card-hover flex flex-col justify-between transition-all';
      card.innerHTML = `
        <div>
          <div class="flex items-center justify-between mb-4">
            <span class="inline-flex items-center px-3 py-1 rounded-full text-xs font-semibold bg-emerald-50 text-emerald-800 border border-green-200">
              ${topic.badge}
            </span>
            <span class="text-xs uppercase tracking-wider text-slate-400 font-bold">${topic.category.toUpperCase()}</span>
          </div>
          <h3 class="text-xl font-bold text-slate-900 mb-2">${topic.name}</h3>
          <p class="text-slate-600 text-sm mb-4 leading-relaxed">${topic.desc}</p>
          <div class="space-y-1.5 mb-6">
            ${topic.highlights.map(h => `
              <div class="flex items-center text-xs font-medium text-slate-700">
                <span class="text-emerald-600 mr-2 font-bold">✓</span>
                <span>${h}</span>
              </div>
            `).join('')}
          </div>
        </div>
        <button 
          onclick="selectTopicForBooking('${topic.name}')"
          class="w-full py-2.5 px-4 bg-gradient-to-r from-green-600 to-emerald-500 hover:from-green-500 hover:to-emerald-400 text-white font-bold rounded-xl text-sm transition-all shadow-md shadow-green-600/20 flex items-center justify-center gap-2 group">
          <span>Lock This Topic</span>
          <span class="group-hover:translate-x-1 transition-transform">→</span>
        </button>
      `;
      container.appendChild(card);
    });

    initLucideIcons();
  }

  filterButtons.forEach(btn => {
    btn.addEventListener('click', () => {
      filterButtons.forEach(b => {
        b.classList.remove('bg-emerald-600', 'text-white', 'shadow-md');
        b.classList.add('bg-white', 'text-slate-600', 'hover:bg-emerald-50', 'hover:text-emerald-800');
      });
      btn.classList.add('bg-emerald-600', 'text-white', 'shadow-md');
      btn.classList.remove('bg-white', 'text-slate-600', 'hover:bg-emerald-50', 'hover:text-emerald-800');
      renderTopics(btn.getAttribute('data-filter'));
    });
  });

  renderTopics('all');
}

window.selectTopicForBooking = function(topicName) {
  const topicSelect = document.getElementById('form-topic');
  const bookingSection = document.getElementById('book-slot');
  
  if (topicSelect) {
    let found = false;
    for (let i = 0; i < topicSelect.options.length; i++) {
      if (topicSelect.options[i].value === topicName || topicSelect.options[i].text.includes(topicName)) {
        topicSelect.selectedIndex = i;
        found = true;
        break;
      }
    }
    if (!found) {
      topicSelect.value = 'Other / Specific Topic';
      const customTopicWrapper = document.getElementById('custom-topic-wrapper');
      if (customTopicWrapper) {
        customTopicWrapper.classList.remove('hidden');
        document.getElementById('custom-topic-text').value = topicName;
      }
    }
  }

  if (bookingSection) {
    bookingSection.scrollIntoView({ behavior: 'smooth' });
    showToast(`Topic selected: "${topicName}". Fill your details below to confirm!`);
  }
};

/* ==========================================================================
   4. BOOKING FORM & AI WHATSAPP MESSAGE GENERATOR
   ========================================================================== */
function initBookingForm() {
  const form = document.getElementById('session-booking-form');
  const topicSelect = document.getElementById('form-topic');
  const customTopicWrapper = document.getElementById('custom-topic-wrapper');
  const whatsappSubmitBtn = document.getElementById('btn-whatsapp-booking');

  if (topicSelect && customTopicWrapper) {
    topicSelect.addEventListener('change', () => {
      if (topicSelect.value === 'Other / Specific Topic') {
        customTopicWrapper.classList.remove('hidden');
      } else {
        customTopicWrapper.classList.add('hidden');
      }
    });
  }

  if (form) {
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      handleBookingSubmission();
    });
  }

  if (whatsappSubmitBtn) {
    whatsappSubmitBtn.addEventListener('click', (e) => {
      e.preventDefault();
      handleBookingSubmission();
    });
  }
}

function generateAiAgentMessage(name, phone, userType, topic, preferredTime, email) {
  let aiFocus = "Mastering foundational concepts, speed formulas, and solving handpicked past-year questions.";
  const topicLower = topic.toLowerCase();
  
  if (topicLower.includes('algebra')) {
    aiFocus = "Quadratic factorization shortcuts, linear systems, and algebraic identities without rote memorization.";
  } else if (topicLower.includes('geometry') || topicLower.includes('mensuration')) {
    aiFocus = "Circle theorems visualization, 2D/3D surface area & volume formulas, and step-marking proof methods.";
  } else if (topicLower.includes('trigonometry')) {
    aiFocus = "30-second angle-value table mastery, standard identity transformations, and heights & distances shortcuts.";
  } else if (topicLower.includes('time') || topicLower.includes('work') || topicLower.includes('pipe')) {
    aiFocus = "15-second LCM efficiency technique, alternating work days, and zero-fraction calculation hacks.";
  } else if (topicLower.includes('percent') || topicLower.includes('ratio')) {
    aiFocus = "Fraction-to-percentage conversion chart, profit/loss multiplier logic, and mixture alligation cross-methods.";
  } else if (topicLower.includes('speed') || topicLower.includes('mental')) {
    aiFocus = "Vedic fast multiplication, mental square/cube roots in 3 seconds, and rapid arithmetic shortcuts.";
  } else if (topicLower.includes('interpretation') || topicLower.includes('di')) {
    aiFocus = "Fast table & graph approximation, percentage difference estimation, and rapid ratio comparison.";
  } else if (topicLower.includes('number') || topicLower.includes('divisibility')) {
    aiFocus = "Divisibility rules, unit digit cyclicity, remainder theorem, and HCF/LCM patterns.";
  }

  const emailLine = email ? `• *Email Address:* ${email}` : null;

  const messageLines = [
    "⚡ *SIMMATHS BY EEYES | MATHS TUTTU ENROLLMENT*",
    "━━━━━━━━━━━━━━━━━━━━━━━━━━━",
    "👋 *Greetings Tutor!*",
    "A new learner has registered via the *SIMMATHS (Online Maths Training by EEYES)* Maths Tuttu portal.",
    "",
    "📋 *STUDENT PROFILE & ENROLLMENT DOSSIER:*",
    `• *Student / Parent Name:* ${name}`,
    `• *Contact Number:* +91 ${phone}`,
    ...(emailLine ? [emailLine] : []),
    `• *Track / Learning Level:* ${userType}`,
    `• *Target Topic to Master:* ${topic}`,
    `• *Requested Timing Slot:* ${preferredTime}`,
    "",
    "🧠 *AI LEARNING BLUEPRINT & FOCUS:*",
    `• *Target Objective:* 100% Concept Clarity in 1 Focused Sitting`,
    `• *Curriculum Focus:* ${aiFocus}`,
    `• *Pedagogy:* First-principles breakdown + Speed Shortcuts + PYQ Trap Elimination`,
    `• *Doubt Clearing:* 1-on-1 personalized doubt solving`,
    "",
    "⚡ *REQUESTED TUTOR ACTION:*",
    `Please confirm the earliest available slot for *${name}* to lock in the session timing.`,
    "",
    "Thank you! 🚀",
    "━━━━━━━━━━━━━━━━━━━━━━━━━━━"
  ];

  return messageLines.join("\n");
}

function handleBookingSubmission() {
  const nameInput = document.getElementById('form-name');
  const phoneInput = document.getElementById('form-phone');
  const emailInput = document.getElementById('form-email');
  const userTypeInput = document.getElementById('form-category');
  const topicInput = document.getElementById('form-topic');
  const customTopicInput = document.getElementById('custom-topic-text');
  const preferredTimeInput = document.getElementById('form-time');

  const name = nameInput ? nameInput.value.trim() : '';
  const phone = phoneInput ? phoneInput.value.trim() : '';
  const email = emailInput ? emailInput.value.trim() : '';
  const userType = userTypeInput ? userTypeInput.value : 'School Student / Aspirant';
  let topic = topicInput ? topicInput.value : 'Algebra';
  const customTopic = customTopicInput ? customTopicInput.value.trim() : '';
  const preferredTime = preferredTimeInput ? preferredTimeInput.value : 'This Weekend (Morning 10 AM - 12 PM)';

  if (topic === 'Other / Specific Topic' && customTopic) {
    topic = customTopic;
  }

  if (!name || !phone) {
    showToast('⚠️ Please enter your Name and WhatsApp/Phone number.', 'warning');
    if (!name && nameInput) nameInput.focus();
    else if (!phone && phoneInput) phoneInput.focus();
    return;
  }

  const waNumber = '918590987327';
  const rawAiMessage = generateAiAgentMessage(name, phone, userType, topic, preferredTime, email);
  const waUrl = `https://wa.me/${waNumber}?text=${encodeURIComponent(rawAiMessage)}`;

  window.open(waUrl, '_blank');

  showConfirmationTicket({
    name,
    phone,
    email,
    userType,
    topic,
    preferredTime,
    waUrl,
    rawAiMessage
  });
}

function showConfirmationTicket(data) {
  const modal = document.getElementById('ticket-modal');
  const ticketContent = document.getElementById('ticket-details');
  if (!modal || !ticketContent) {
    window.location.href = data.waUrl;
    return;
  }

  ticketContent.innerHTML = `
    <div class="bg-slate-900 text-slate-100 border border-slate-700 rounded-2xl p-4 text-left space-y-2 mb-4 text-xs font-mono shadow-inner">
      <div class="flex items-center justify-between text-amber-400 font-bold border-b border-slate-800 pb-2">
        <span class="flex items-center gap-1.5">
          <span class="w-2 h-2 rounded-full bg-emerald-400 animate-ping"></span>
          AI AGENT DOSSIER COMPILED
        </span>
        <span class="text-[10px] text-slate-400">READY TO SEND</span>
      </div>
      <div class="pt-1 text-slate-300">
        <div>👤 <strong class="text-white">${data.name}</strong> (${data.phone})</div>
        <div>🎓 <span class="text-sky-300">${data.userType}</span></div>
        <div>🎯 Topic: <span class="text-amber-300 font-bold">${data.topic}</span></div>
        <div>⏰ Slot: <span class="text-emerald-300">${data.preferredTime}</span></div>
      </div>
    </div>
  `;

  const directWaBtn = document.getElementById('modal-wa-btn');
  if (directWaBtn) {
    directWaBtn.href = data.waUrl;
  }

  modal.classList.add('active');
  triggerConfetti();
  showToast('🚀 WhatsApp booking opened with AI Agent details!');
}

window.closeTicketModal = function() {
  const modal = document.getElementById('ticket-modal');
  if (modal) {
    modal.classList.remove('active');
  }
};

/* ==========================================================================
   5. POSTER LIGHTBOX, FAQ, TOAST & HELPERS
   ========================================================================== */
function initPosterModal() {
  const posterModal = document.getElementById('poster-modal');
  const openButtons = document.querySelectorAll('.open-poster-btn');
  const closeBtn = document.getElementById('close-poster-btn');

  if (!posterModal) return;

  openButtons.forEach(btn => {
    btn.addEventListener('click', (e) => {
      e.preventDefault();
      posterModal.classList.add('active');
    });
  });

  if (closeBtn) {
    closeBtn.addEventListener('click', () => {
      posterModal.classList.remove('active');
    });
  }

  posterModal.addEventListener('click', (e) => {
    if (e.target === posterModal) {
      posterModal.classList.remove('active');
    }
  });
}

function initFaqAccordion() {
  const faqItems = document.querySelectorAll('.faq-item');
  faqItems.forEach(item => {
    const header = item.querySelector('.faq-question');
    const answer = item.querySelector('.faq-answer');
    const icon = item.querySelector('.faq-icon');

    if (header && answer) {
      header.addEventListener('click', () => {
        const isOpen = !answer.classList.contains('hidden');
        document.querySelectorAll('.faq-answer').forEach(ans => ans.classList.add('hidden'));
        document.querySelectorAll('.faq-icon').forEach(ic => {
          ic.classList.remove('rotate-180');
        });

        if (!isOpen) {
          answer.classList.remove('hidden');
          if (icon) icon.classList.add('rotate-180');
        }
      });
    }
  });
}

function initCopyButtons() {
  const copyBtns = document.querySelectorAll('.copy-phone-btn');
  copyBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      navigator.clipboard.writeText('8590987327').then(() => {
        showToast('📞 Phone number 8590987327 copied to clipboard!');
      }).catch(() => {
        showToast('📞 Contact: 8590987327');
      });
    });
  });
}

function showToast(message, type = 'info') {
  let toast = document.getElementById('custom-toast');
  if (!toast) {
    toast = document.createElement('div');
    toast.id = 'custom-toast';
    toast.className = 'fixed top-5 right-5 z-50 px-5 py-3 rounded-xl shadow-xl text-sm font-semibold transition-all transform duration-300 translate-y-[-20px] opacity-0 pointer-events-none flex items-center gap-3';
    document.body.appendChild(toast);
  }

  if (type === 'warning') {
    toast.className = 'fixed top-5 right-5 z-50 px-5 py-3 rounded-xl shadow-xl text-sm font-semibold transition-all transform duration-300 bg-amber-500 text-slate-950 border border-amber-400';
  } else {
    toast.className = 'fixed top-5 right-5 z-50 px-5 py-3 rounded-xl shadow-xl text-sm font-semibold transition-all transform duration-300 bg-slate-900 text-white border border-slate-700';
  }

  toast.textContent = message;
  toast.classList.remove('opacity-0', 'translate-y-[-20px]', 'pointer-events-none');

  setTimeout(() => {
    toast.classList.add('opacity-0', 'translate-y-[-20px]', 'pointer-events-none');
  }, 3500);
}

function initLiveSlotCounter() {
  const counterEl = document.getElementById('live-slots-counter');
  if (!counterEl) return;
  const availableSlots = 3;
  counterEl.textContent = `${availableSlots} Slots Left`;
}

// Smooth Video-Style Scroll Reveal for Cards
function initScrollReveal() {
  const revealEls = document.querySelectorAll('.reveal-card');
  if (!revealEls.length) return;

  if (!('IntersectionObserver' in window)) {
    revealEls.forEach(el => el.classList.add('is-visible'));
    return;
  }

  const observer = new IntersectionObserver((entries) => {
    entries.forEach((entry, idx) => {
      if (entry.isIntersecting) {
        setTimeout(() => {
          entry.target.classList.add('is-visible');
        }, (idx % 4) * 70);
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.08, rootMargin: '0px 0px -30px 0px' });

  revealEls.forEach(el => observer.observe(el));

  // Safety fallback in case any section doesn't trigger intersection
  setTimeout(() => {
    revealEls.forEach(el => {
      const rect = el.getBoundingClientRect();
      if (rect.top < window.innerHeight * 1.4) {
        el.classList.add('is-visible');
      }
    });
  }, 600);
}

// Interactive Maths Tuttu Hero Slice Effect
const NINJA_TIPS = [
  '⚡ Tuttu Slice: 98 × 97 = 9506 in 2 seconds! (Base 100 shortcut)',
  '⚡ Tuttu Slice: 35² = 1225 instantaneously! (3×4 | 25)',
  '⚡ Tuttu Slice: sin²θ + cos²θ = 1 — Master Trigonometry visually!',
  '⚡ Tuttu Slice: Time & Work solved in 15s using the LCM Efficiency Method!'
];
let ninjaTipIndex = 0;

window.triggerNinjaSlice = function(el) {
  if (window.launchTuttuCinematicSequence) {
    window.launchTuttuCinematicSequence(true);
  }
  const msg = NINJA_TIPS[ninjaTipIndex % NINJA_TIPS.length];
  ninjaTipIndex++;
  showToast(msg);
};

/* ==========================================================================
   10. 4K HiDPI ARTICULATED SKELETAL MATHS TUTTU ANIMATION ENGINE
       Fly-In -> Lock Into Position -> Real Arm & Ruler-Sword Swing + Face Blink
   ========================================================================== */
function initTuttuSwordCinematicFX() {
  const canvas = document.getElementById('tuttu-sword-canvas');
  const stage = document.getElementById('ninja-hero-stage');
  const fallbackImg = document.getElementById('ninja-hero-img');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');

  let W = 0, H = 0, dpr = 2;

  function resize() {
    const rect = canvas.getBoundingClientRect();
    dpr = Math.min(window.devicePixelRatio || 2, 3); // Up to 3x 4K HiDPI clarity
    W = rect.width || 560;
    H = rect.height || 560;
    canvas.width = Math.floor(W * dpr);
    canvas.height = Math.floor(H * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }
  window.addEventListener('resize', resize);
  resize();

  // Load all 7 articulated 2048px RGBA rig parts (Body, Head, Arms, Legs, Ribbons)
  const rigPaths = {
    body: 'assets/rig/tuttu-body.png?v=3',
    head: 'assets/rig/tuttu-head.png?v=2',
    rArm: 'assets/rig/tuttu-right-arm-sword.png?v=2',
    lArm: 'assets/rig/tuttu-left-arm.png?v=2',
    lLeg: 'assets/rig/tuttu-left-leg.png?v=2',
    rLeg: 'assets/rig/tuttu-right-leg.png?v=2',
    ribbon: 'assets/rig/tuttu-ribbon.png?v=2'
  };
  const rigImgs = {};
  const totalParts = Object.keys(rigPaths).length;
  let loadedCount = 0;
  let rigReady = false;

  Object.keys(rigPaths).forEach((key) => {
    const img = new Image();
    img.onload = () => {
      loadedCount++;
      if (loadedCount === totalParts) {
        rigReady = true;
        if (fallbackImg) {
          fallbackImg.style.opacity = '0';
          fallbackImg.style.pointerEvents = 'none';
        }
      }
    };
    img.src = rigPaths[key];
    rigImgs[key] = img;
  });

  const EQUATIONS = [
    { q: '98 × 97 = ?', a: '9506 ⚡' },
    { q: 'x² − 9 = 0', a: 'x = ±3 ✓' },
    { q: '35² = ?', a: '1225 ⚡' },
    { q: 'sin²θ + cos²θ', a: '= 1 ✓' },
    { q: '15% × 400', a: '= 60 ⚡' }
  ];

  let eqIdx = 0;
  let globalTime = 0;
  let blinkTimer = 0;
  let cursorNorm = { x: 0, y: 0 };

  if (stage) {
    stage.addEventListener('mousemove', (e) => {
      const r = stage.getBoundingClientRect();
      cursorNorm.x = ((e.clientX - r.left) / r.width - 0.5) * 2;
      cursorNorm.y = ((e.clientY - r.top) / r.height - 0.5) * 2;
    });
    stage.addEventListener('mouseleave', () => {
      cursorNorm.x = 0;
      cursorNorm.y = 0;
    });
  }

  // Timeline state machine:
  // mode = 'full' (0.0 -> 2.3s: Fly-In -> Lock -> Sword Swing) or 'swing' (1.05 -> 2.3s: Windup -> Swing)
  const seq = {
    active: true,
    t: 0,
    startTime: 0, // 0 for full fly-in, 1.08 for pure sword swing
    slashTriggered: false,
    lockRingTriggered: false,
    sliced: false,
    sliceSplitProgress: 0,
    slashProgress: 0,
    slashActive: false,
    currentEq: EQUATIONS[0]
  };

  const lockRings = [];
  const sparks = [];
  const windStreaks = [];

  function spawnSparkBurst(cx, cy, count = 34) {
    const palette = ['#4ade80', '#22c55e', '#10b981', '#ffffff', '#fbbf24'];
    for (let i = 0; i < count; i++) {
      const angle = (Math.random() * Math.PI * 1.7) + Math.PI * 0.55;
      const speed = 2.8 + Math.random() * 9.0;
      sparks.push({
        x: cx,
        y: cy,
        vx: Math.cos(angle) * speed + (Math.random() - 0.5) * 4,
        vy: Math.sin(angle) * speed - 2.0,
        size: 1.8 + Math.random() * 3.8,
        alpha: 1,
        decay: 0.015 + Math.random() * 0.02,
        color: palette[Math.floor(Math.random() * palette.length)]
      });
    }
  }

  function startSequence(fullFlyIn = true) {
    seq.active = true;
    seq.t = fullFlyIn ? 0.0 : 1.08;
    seq.slashTriggered = false;
    seq.lockRingTriggered = !fullFlyIn;
    seq.sliced = false;
    seq.sliceSplitProgress = 0;
    seq.slashActive = false;
    seq.slashProgress = 0;
    seq.currentEq = EQUATIONS[eqIdx % EQUATIONS.length];
    eqIdx++;
  }

  window.launchTuttuCinematicSequence = startSequence;

  // Trigger initial full Fly-In -> Lock -> Swing immediately on load, and repeat heroically
  startSequence(true);
  setInterval(() => {
    if (!document.hidden && !seq.active) {
      startSequence(false); // Swing arm & sword every 4.6s
    }
  }, 4600);

  // Smooth easing helpers
  function easeOutCubic(x) { return 1 - Math.pow(1 - x, 3); }
  function easeInOutCubic(x) { return x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2; }
  function easeOutBack(x) {
    const c1 = 1.70158;
    const c3 = c1 + 1;
    return 1 + c3 * Math.pow(x - 1, 3) + c1 * Math.pow(x - 1, 2);
  }

  function drawCrescentKatanaArc(p, offsetX, offsetY, spriteSize) {
    const cx = offsetX + spriteSize * 0.45;
    const cy = offsetY + spriteSize * 0.48;
    const radius = spriteSize * 0.39;

    const startAngle = -1.05;
    const endAngle = 2.75;
    const headAngle = startAngle + (endAngle - startAngle) * Math.min(1, p);
    const tailAngle = startAngle + (endAngle - startAngle) * Math.max(0, p - 0.56);

    const fade = p > 0.72 ? Math.max(0, 1 - (p - 0.72) / 0.28) : 1;
    if (fade <= 0.01) return;

    ctx.save();
    ctx.globalAlpha = fade;

    const steps = 32;
    ctx.beginPath();
    for (let i = 0; i <= steps; i++) {
      const t = i / steps;
      const ang = tailAngle + (headAngle - tailAngle) * t;
      const rOuter = radius + Math.sin(t * Math.PI) * (spriteSize * 0.055);
      const x = cx + Math.cos(ang) * rOuter;
      const y = cy + Math.sin(ang) * rOuter * 0.88;
      if (i === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    for (let i = steps; i >= 0; i--) {
      const t = i / steps;
      const ang = tailAngle + (headAngle - tailAngle) * t;
      const rInner = radius - Math.sin(t * Math.PI) * (spriteSize * 0.032);
      const x = cx + Math.cos(ang) * rInner;
      const y = cy + Math.sin(ang) * rInner * 0.88;
      ctx.lineTo(x, y);
    }
    ctx.closePath();

    const grad = ctx.createLinearGradient(
      cx + Math.cos(tailAngle) * radius,
      cy + Math.sin(tailAngle) * radius,
      cx + Math.cos(headAngle) * radius,
      cy + Math.sin(headAngle) * radius
    );
    grad.addColorStop(0, 'rgba(34, 197, 94, 0)');
    grad.addColorStop(0.45, 'rgba(34, 197, 94, 0.82)');
    grad.addColorStop(0.85, 'rgba(74, 222, 128, 0.96)');
    grad.addColorStop(1, 'rgba(255, 255, 255, 1)');

    ctx.shadowColor = 'rgba(16, 185, 129, 0.9)';
    ctx.shadowBlur = 26;
    ctx.fillStyle = grad;
    ctx.fill();

    // Specular white core line
    ctx.beginPath();
    for (let i = 0; i <= steps; i++) {
      const t = i / steps;
      const ang = tailAngle + (headAngle - tailAngle) * t;
      const rCore = radius + Math.sin(t * Math.PI) * (spriteSize * 0.02);
      const x = cx + Math.cos(ang) * rCore;
      const y = cy + Math.sin(ang) * rCore * 0.88;
      if (i === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.98)';
    ctx.lineWidth = 3.5;
    ctx.lineCap = 'round';
    ctx.stroke();

    // Starburst lens flare at tip
    if (p < 0.86) {
      const tipX = cx + Math.cos(headAngle) * (radius + 6);
      const tipY = cy + Math.sin(headAngle) * (radius + 6) * 0.88;
      ctx.translate(tipX, tipY);
      const flareGrad = ctx.createRadialGradient(0, 0, 0, 0, 0, 38);
      flareGrad.addColorStop(0, 'rgba(255, 255, 255, 1)');
      flareGrad.addColorStop(0.32, 'rgba(134, 239, 172, 0.88)');
      flareGrad.addColorStop(1, 'rgba(34, 197, 94, 0)');
      ctx.fillStyle = flareGrad;
      ctx.beginPath();
      ctx.arc(0, 0, 38, 0, Math.PI * 2);
      ctx.fill();

      ctx.strokeStyle = 'rgba(255,255,255,0.92)';
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.moveTo(-24, 0); ctx.lineTo(24, 0);
      ctx.moveTo(0, -24); ctx.lineTo(0, 24);
      ctx.stroke();
    }

    ctx.restore();
  }

  function drawEquationTarget(targetX, targetY) {
    if (!seq.currentEq) return;
    const bob = Math.sin(globalTime * 2.5) * 4;
    const x = targetX;
    const y = targetY + bob;

    ctx.save();
    if (!seq.sliced) {
      ctx.font = '800 13px "Outfit", sans-serif';
      const txt = seq.currentEq.q;
      const tw = ctx.measureText(txt).width;
      const pw = tw + 26;
      const ph = 32;

      ctx.shadowColor = 'rgba(15, 23, 42, 0.14)';
      ctx.shadowBlur = 14;
      ctx.fillStyle = 'rgba(255, 255, 255, 0.95)';
      ctx.strokeStyle = 'rgba(16, 185, 129, 0.5)';
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.roundRect(x - pw / 2, y - ph / 2, pw, ph, 16);
      ctx.fill();
      ctx.stroke();

      ctx.shadowBlur = 0;
      ctx.fillStyle = '#0f172a';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(txt, x, y);
    } else {
      const sp = seq.sliceSplitProgress;
      const fadeOut = sp > 0.78 ? Math.max(0, 1 - (sp - 0.78) / 0.22) : 1;
      const popScale = sp < 0.18 ? 0.75 + (sp / 0.18) * 0.35 : (sp < 0.32 ? 1.1 - ((sp - 0.18) / 0.14) * 0.1 : 1);

      ctx.globalAlpha = fadeOut;
      ctx.translate(x, y - sp * 16);
      ctx.scale(popScale, popScale);

      const ansTxt = seq.currentEq.a;
      ctx.font = '900 14px "Outfit", sans-serif';
      const tw = ctx.measureText(ansTxt).width;
      const pw = tw + 30;
      const ph = 34;

      ctx.shadowColor = 'rgba(22, 163, 74, 0.4)';
      ctx.shadowBlur = 18;
      const bgGrad = ctx.createLinearGradient(-pw / 2, 0, pw / 2, 0);
      bgGrad.addColorStop(0, '#16a34a');
      bgGrad.addColorStop(1, '#10b981');
      ctx.fillStyle = bgGrad;
      ctx.beginPath();
      ctx.roundRect(-pw / 2, -ph / 2, pw, ph, 17);
      ctx.fill();

      ctx.shadowBlur = 0;
      ctx.fillStyle = '#ffffff';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(ansTxt, 0, 0);
    }
    ctx.restore();
  }

  function drawRotatedPart(img, spriteSize, px, py, angleRad) {
    if (!img || !img.complete) return;
    ctx.save();
    ctx.translate(px * spriteSize, py * spriteSize);
    ctx.rotate(angleRad);
    ctx.drawImage(img, -px * spriteSize, -py * spriteSize, spriteSize, spriteSize);
    ctx.restore();
  }

  function drawAnimatedEyes(spriteSize, gazeX, gazeY, blinkAmt, squintAmt) {
    // 1. Draw live moving glossy 3D irises + pupils + specular catchlights inside sclera openings
    const eyeConfigs = [
      {
        cx: 0.417 * spriteSize,
        cy: 0.351 * spriteSize,
        irisR: 0.0145 * spriteSize,
        poly: [
          [0.388, 0.348], [0.403, 0.337], [0.427, 0.340], [0.439, 0.353],
          [0.429, 0.365], [0.402, 0.365], [0.390, 0.356]
        ],
        lidBox: { cx: 0.414 * spriteSize, cy: 0.351 * spriteSize, rx: 0.030 * spriteSize, ry: 0.022 * spriteSize }
      },
      {
        cx: 0.514 * spriteSize,
        cy: 0.344 * spriteSize,
        irisR: 0.0165 * spriteSize,
        poly: [
          [0.491, 0.348], [0.506, 0.327], [0.530, 0.326], [0.548, 0.342],
          [0.542, 0.361], [0.505, 0.363], [0.492, 0.355]
        ],
        lidBox: { cx: 0.519 * spriteSize, cy: 0.344 * spriteSize, rx: 0.032 * spriteSize, ry: 0.024 * spriteSize }
      }
    ];

    const amt = Math.max(blinkAmt, squintAmt);
    const maxShiftX = 0.0085 * spriteSize;
    const maxShiftY = 0.0055 * spriteSize;

    eyeConfigs.forEach((eye) => {
      ctx.save();
      ctx.beginPath();
      eye.poly.forEach(([px, py], idx) => {
        if (idx === 0) ctx.moveTo(px * spriteSize, py * spriteSize);
        else ctx.lineTo(px * spriteSize, py * spriteSize);
      });
      ctx.closePath();
      ctx.clip();

      // Iris position shifted smoothly by active gaze vector
      const ix = eye.cx + gazeX * maxShiftX;
      const iy = eye.cy + gazeY * maxShiftY;

      // Rich warm brown-to-espresso iris gradient
      const irisGrad = ctx.createRadialGradient(ix, iy + eye.irisR * 0.2, eye.irisR * 0.15, ix, iy, eye.irisR);
      irisGrad.addColorStop(0, '#5a3825');
      irisGrad.addColorStop(0.55, '#3b2114');
      irisGrad.addColorStop(1, '#1a0e08');
      ctx.fillStyle = irisGrad;
      ctx.beginPath();
      ctx.arc(ix, iy, eye.irisR, 0, Math.PI * 2);
      ctx.fill();

      // Crisp dark pupil core
      ctx.fillStyle = '#090605';
      ctx.beginPath();
      ctx.arc(ix, iy, eye.irisR * 0.56, 0, Math.PI * 2);
      ctx.fill();

      // Primary glossy Pixar white catchlight (top-left of iris)
      ctx.fillStyle = 'rgba(255, 255, 255, 0.96)';
      ctx.beginPath();
      ctx.arc(ix - eye.irisR * 0.32, iy - eye.irisR * 0.36, eye.irisR * 0.25, 0, Math.PI * 2);
      ctx.fill();

      // Secondary tiny lower-right rim reflection
      ctx.fillStyle = 'rgba(255, 255, 255, 0.55)';
      ctx.beginPath();
      ctx.arc(ix + eye.irisR * 0.35, iy + eye.irisR * 0.34, eye.irisR * 0.11, 0, Math.PI * 2);
      ctx.fill();

      // Blinking / Squinting Eyelid Sweep inside exact eye socket
      if (amt > 0.02) {
        const b = eye.lidBox;
        const lidH = b.ry * 2.25 * amt;
        const skinGrad = ctx.createLinearGradient(b.cx, b.cy - b.ry, b.cx, b.cy + b.ry);
        skinGrad.addColorStop(0, '#da9a74');
        skinGrad.addColorStop(1, '#efb795');
        ctx.fillStyle = skinGrad;
        ctx.fillRect(b.cx - b.rx - 2, b.cy - b.ry - 2, b.rx * 2 + 4, lidH);

        ctx.strokeStyle = 'rgba(35, 18, 12, 0.9)';
        ctx.lineWidth = Math.max(2, spriteSize * 0.0045);
        ctx.beginPath();
        ctx.moveTo(b.cx - b.rx, b.cy - b.ry + lidH);
        ctx.quadraticCurveTo(b.cx, b.cy - b.ry + lidH + spriteSize * 0.004, b.cx + b.rx, b.cy - b.ry + lidH);
        ctx.stroke();
      }

      ctx.restore();
    });
  }

  function frame() {
    requestAnimationFrame(frame);
    const dt = 0.0167;
    globalTime += dt;
    blinkTimer += dt;

    ctx.clearRect(0, 0, W, H);

    // Base character frame size centered comfortably inside canvas (zero crown/boot clipping!)
    const spriteSize = Math.min(W, H) * 0.84;
    const baseOffsetX = (W - spriteSize) * 0.5;
    const baseOffsetY = (H - spriteSize) * 0.5;

    // Default alive hovering combat stance values
    let posX = 0;
    let posY = Math.sin(globalTime * 2.4) * 6;
    let scaleX = 1.0;
    let scaleY = 1.0;
    let charAlpha = 1.0;
    let bodyRot = Math.sin(globalTime * 1.5) * 0.03;
    let headRot = cursorNorm.x * 0.09 + Math.sin(globalTime * 1.9) * 0.035;
    let rArmRot = Math.sin(globalTime * 2.7) * 0.08;
    let lArmRot = -Math.sin(globalTime * 2.7) * 0.07;
    let lLegRot = Math.sin(globalTime * 2.9) * 0.11;  // Gentle kicking left leg hover!
    let rLegRot = -Math.sin(globalTime * 2.9) * 0.10; // Gentle counter-kick right leg hover!
    let ribbonRot = Math.sin(globalTime * 5.4) * 0.12 + Math.cos(globalTime * 8.2) * 0.06;
    let gazeX = Math.sin(globalTime * 1.15) * 0.55 + cursorNorm.x * 0.45;
    let gazeY = Math.cos(globalTime * 0.9) * 0.20 + cursorNorm.y * 0.35;
    let squintAmt = 0;

    // Clear, clearly visible natural eyelid blink every 2.2s (~220ms)
    const blinkPhase = blinkTimer % 2.2;
    let blinkAmt = 0;
    if (blinkPhase < 0.22) {
      blinkAmt = Math.sin((blinkPhase / 0.22) * Math.PI);
    }

    // Timeline choreography: FLY-IN -> LOCK -> FULL LIMB & SWORD SWING
    if (seq.active) {
      seq.t += dt;
      const t = seq.t;

      if (t < 0.85) {
        // ACT 1: Flying in cleanly inside safe bounds (full crown & full boots visible!)
        const p = easeOutCubic(t / 0.85);
        posX = (1 - p) * (W * 0.34);
        posY = (1 - p) * (-H * 0.05) + Math.sin(p * Math.PI) * 14;
        const flyScale = 0.16 + p * 0.86;
        scaleX = flyScale;
        scaleY = flyScale;
        charAlpha = Math.min(1, 0.28 + p * 0.88);
        bodyRot = (1 - p) * -0.32;
        headRot = (1 - p) * 0.14;
        rArmRot = 0.74; // Sword arm raised back during flight!
        lArmRot = -0.32;
        lLegRot = Math.sin(t * 24) * 0.36;  // Dynamic mid-air striding leg kicks!
        rLegRot = -Math.sin(t * 24) * 0.32;
        ribbonRot = 0.55 + Math.sin(t * 28) * 0.18;
        gazeX = -0.55;
        gazeY = 0.15;

        if (Math.random() < 0.75) {
          windStreaks.push({
            x: baseOffsetX + spriteSize * 0.5 + posX + (Math.random() - 0.5) * 70,
            y: baseOffsetY + spriteSize * 0.5 + posY + (Math.random() - 0.5) * 70,
            vx: 4 + Math.random() * 6,
            vy: -1.8 - Math.random() * 3.5,
            len: 28 + Math.random() * 40,
            alpha: 0.75
          });
        }
      } else if (t < 1.15) {
        // ACT 2: Locking cleanly into Hero Position with squash-and-stretch air brake!
        const p = (t - 0.85) / 0.30;
        posX = 0;
        posY = Math.sin(p * Math.PI) * 12;
        scaleX = 1.0 + Math.sin(p * Math.PI) * 0.08;
        scaleY = 1.0 - Math.sin(p * Math.PI) * 0.08;
        bodyRot = Math.sin(p * Math.PI) * 0.08;
        rArmRot = 0.74 * (1 - p * 0.25);
        lLegRot = -0.24 * (1 - p);
        rLegRot = 0.28 * (1 - p);
        ribbonRot = 0.55 * (1 - p) + Math.sin(globalTime * 7) * 0.15;
        gazeX = -0.2;
        gazeY = 0.05;

        if (!seq.lockRingTriggered) {
          seq.lockRingTriggered = true;
          lockRings.push({
            x: baseOffsetX + spriteSize * 0.52,
            y: baseOffsetY + spriteSize * 0.68,
            r: spriteSize * 0.06,
            maxR: spriteSize * 0.42,
            alpha: 0.85
          });
        }
      } else if (t < 1.38) {
        // ACT 3A: Coiled Wind-up (arm high, head turns, legs brace!)
        const p = easeInOutCubic((t - 1.15) / 0.23);
        posX = p * 18;
        posY = p * 8;
        bodyRot = p * 0.11;
        headRot = p * 0.14;
        rArmRot = 0.55 + p * 0.32; // +0.87 rad (~ +50 deg high overhead!)
        lArmRot = -p * 0.30;
        lLegRot = p * 0.22;  // Knees pull back coiled
        rLegRot = -p * 0.18;
        ribbonRot = 0.20 + Math.sin(t * 16) * 0.10;
        gazeX = -0.45;
        gazeY = -0.25;
        squintAmt = p * 0.36;
      } else if (t < 1.70) {
        // ACT 3B: EXPLOSIVE LUNGE, LEG KICK & FULL ARM/SWORD SLASH!
        const p = easeOutCubic((t - 1.38) / 0.32);
        posX = 18 - p * 40;
        posY = 8 - p * 14;
        scaleX = 1.0 + Math.sin(p * Math.PI) * 0.06;
        scaleY = 1.0 + Math.sin(p * Math.PI) * 0.04;
        bodyRot = 0.11 - p * 0.26;
        headRot = 0.14 - p * 0.28; // Head snaps forward/down onto equation!
        rArmRot = 0.87 - p * 1.88; // Swings cleanly +50 deg -> -58 deg!
        lArmRot = -0.30 + p * 0.68;
        lLegRot = 0.22 - p * 0.58; // Front knee kicks sharply forward (-0.36 rad)
        rLegRot = -0.18 + p * 0.48; // Back leg extends cleanly (+0.30 rad)
        ribbonRot = -0.24 + Math.sin(t * 22) * 0.15;
        gazeX = -0.95; // Eyes lock fiercely onto the target equation!
        gazeY = 0.18;
        squintAmt = 0.40;

        if (!seq.slashTriggered) {
          seq.slashTriggered = true;
          seq.slashActive = true;
          seq.slashProgress = 0;
        }
      } else if (t < 2.25) {
        // ACT 3C: Spring settle back into heroic hover stance
        const p = easeOutCubic((t - 1.70) / 0.55);
        posX = -22 * (1 - p);
        posY = -6 * (1 - p) + Math.sin(globalTime * 2.4) * 6 * p;
        bodyRot = -0.15 * (1 - p);
        headRot = -0.14 * (1 - p) + cursorNorm.x * 0.09 * p;
        rArmRot = -1.01 * (1 - p);
        lArmRot = 0.38 * (1 - p);
        lLegRot = -0.36 * (1 - p) + Math.sin(globalTime * 2.9) * 0.11 * p;
        rLegRot = 0.30 * (1 - p) - Math.sin(globalTime * 2.9) * 0.10 * p;
        ribbonRot = -0.24 * (1 - p) + Math.sin(globalTime * 5.4) * 0.12;
        gazeX = -0.95 * (1 - p);
        gazeY = 0.18 * (1 - p);
        squintAmt = 0.40 * (1 - p);
      } else {
        seq.active = false;
      }
    }

    // Draw wind streaks behind Tuttu
    for (let i = windStreaks.length - 1; i >= 0; i--) {
      const ws = windStreaks[i];
      ws.x += ws.vx;
      ws.y += ws.vy;
      ws.alpha -= 0.032;
      if (ws.alpha <= 0) {
        windStreaks.splice(i, 1);
        continue;
      }
      ctx.save();
      ctx.strokeStyle = `rgba(34, 197, 94, ${ws.alpha})`;
      ctx.lineWidth = 2.4;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(ws.x, ws.y);
      ctx.lineTo(ws.x + ws.len, ws.y - ws.len * 0.35);
      ctx.stroke();
      ctx.restore();
    }

    // Draw expanding landing lock rings
    for (let i = lockRings.length - 1; i >= 0; i--) {
      const lr = lockRings[i];
      lr.r += (lr.maxR - lr.r) * 0.14;
      lr.alpha -= 0.03;
      if (lr.alpha <= 0.02) {
        lockRings.splice(i, 1);
        continue;
      }
      ctx.save();
      ctx.strokeStyle = `rgba(16, 185, 129, ${lr.alpha})`;
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.ellipse(lr.x, lr.y, lr.r, lr.r * 0.32, 0, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }

    // Position equation cleanly to the LEFT of Tuttu's sword so wrist never hides it
    const targetX = baseOffsetX + spriteSize * 0.13;
    const targetY = baseOffsetY + spriteSize * 0.44;
    drawEquationTarget(targetX, targetY);

    // RENDER 7-PART ARTICULATED RIGGED MATHS TUTTU
    if (rigReady) {
      ctx.save();
      ctx.globalAlpha = charAlpha;
      const pivotCharX = baseOffsetX + spriteSize * 0.52 + posX;
      const pivotCharY = baseOffsetY + spriteSize * 0.52 + posY;

      ctx.translate(pivotCharX, pivotCharY);
      ctx.rotate(bodyRot);
      ctx.scale(scaleX, scaleY);
      ctx.translate(-spriteSize * 0.52, -spriteSize * 0.52);

      // Layer 1 (Back): Headband Ribbons attached to head + wind wave
      ctx.save();
      ctx.translate(0.515 * spriteSize, 0.435 * spriteSize);
      ctx.rotate(headRot);
      ctx.translate(-0.515 * spriteSize, -0.435 * spriteSize);
      drawRotatedPart(rigImgs.ribbon, spriteSize, 0.655, 0.220, ribbonRot);
      ctx.restore();

      // Layer 2: Left Balancing Arm behind shoulder
      drawRotatedPart(rigImgs.lArm, spriteSize, 0.648, 0.465, lArmRot);

      // Layer 3: Both Kicking Legs (Left & Right Hip Joints)
      drawRotatedPart(rigImgs.rLeg, spriteSize, 0.645, 0.650, rLegRot);
      drawRotatedPart(rigImgs.lLeg, spriteSize, 0.490, 0.655, lLegRot);

      // Layer 4: Core Torso + Waist Sash
      ctx.drawImage(rigImgs.body, 0, 0, spriteSize, spriteSize);

      // Layer 5: Head + Live Tracking Glossy Irises + Smooth Blinking Eyelids
      ctx.save();
      ctx.translate(0.515 * spriteSize, 0.435 * spriteSize);
      ctx.rotate(headRot);
      ctx.translate(-0.515 * spriteSize, -0.435 * spriteSize);
      ctx.drawImage(rigImgs.head, 0, 0, spriteSize, spriteSize);
      drawAnimatedEyes(spriteSize, gazeX, gazeY, blinkAmt, squintAmt);
      ctx.restore();

      // Layer 6 (Front): Right Sword Arm + Glowing Emerald Ruler-Sword!
      drawRotatedPart(rigImgs.rArm, spriteSize, 0.392, 0.448, rArmRot);

      ctx.restore();
    }

    // 4K Glowing Crescent Katana Slash Arc sweeping from Tuttu's Ruler-Sword
    if (seq.slashActive) {
      seq.slashProgress += 0.036;
      if (seq.slashProgress >= 0.40 && !seq.sliced) {
        seq.sliced = true;
        spawnSparkBurst(targetX, targetY, 34);
      }
      drawCrescentKatanaArc(seq.slashProgress, baseOffsetX + posX, baseOffsetY + posY, spriteSize);
      if (seq.slashProgress >= 1.05) {
        seq.slashActive = false;
      }
    }

    if (seq.sliced) {
      seq.sliceSplitProgress = Math.min(1, seq.sliceSplitProgress + 0.012);
    }

    // Spark particles
    for (let i = sparks.length - 1; i >= 0; i--) {
      const s = sparks[i];
      s.x += s.vx;
      s.y += s.vy;
      s.vy += 0.14;
      s.vx *= 0.96;
      s.alpha -= s.decay;
      if (s.alpha <= 0) {
        sparks.splice(i, 1);
        continue;
      }
      ctx.save();
      ctx.globalAlpha = s.alpha;
      ctx.shadowColor = s.color;
      ctx.shadowBlur = 10;
      ctx.fillStyle = s.color;
      ctx.beginPath();
      ctx.arc(s.x, s.y, s.size, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
  }

  requestAnimationFrame(frame);
}

// Cinematic Flowing Scroll Progress & Story Step Sequencer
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

function initFloatingCta() {
  const stickyBar = document.getElementById('sticky-bottom-bar');
  if (!stickyBar) return;

  window.addEventListener('scroll', () => {
    if (window.scrollY > 400) {
      stickyBar.classList.remove('translate-y-full');
    } else {
      stickyBar.classList.add('translate-y-full');
    }
  });
}

function triggerConfetti() {
  const colors = ['#f59e0b', '#0284c7', '#10b981', '#fbbf24', '#6366f1'];
  for (let i = 0; i < 35; i++) {
    const confetti = document.createElement('div');
    confetti.className = 'fixed z-50 pointer-events-none';
    confetti.style.width = `${Math.random() * 8 + 6}px`;
    confetti.style.height = `${Math.random() * 8 + 6}px`;
    confetti.style.backgroundColor = colors[Math.floor(Math.random() * colors.length)];
    confetti.style.top = '30%';
    confetti.style.left = `${Math.random() * 80 + 10}%`;
    confetti.style.borderRadius = '2px';
    confetti.style.opacity = '1';
    confetti.style.transition = 'all 1.2s cubic-bezier(0.25, 1, 0.5, 1)';
    document.body.appendChild(confetti);

    const destX = (Math.random() - 0.5) * 300;
    const destY = Math.random() * 400 + 100;
    const rotate = Math.random() * 720;

    setTimeout(() => {
      confetti.style.transform = `translate(${destX}px, ${destY}px) rotate(${rotate}deg)`;
      confetti.style.opacity = '0';
    }, 20);

    setTimeout(() => {
      confetti.remove();
    }, 1300);
  }
}

/* ==========================================================================
   9. HIGH-RES MATH GRAPHIC LIGHTBOX MODAL
   ========================================================================== */
window.openMathModal = function(imgSrc, title) {
  const modal = document.getElementById('math-image-modal');
  const modalImg = document.getElementById('math-modal-img');
  const modalTitle = document.getElementById('math-modal-title');
  if (modal && modalImg && modalTitle) {
    modalImg.src = imgSrc;
    modalTitle.textContent = title;
    modal.classList.remove('hidden');
    document.body.style.overflow = 'hidden';
  }
};

window.closeMathModal = function() {
  const modal = document.getElementById('math-image-modal');
  if (modal) {
    modal.classList.add('hidden');
    document.body.style.overflow = '';
  }
};

document.addEventListener('keydown', function(e) {
  if (e.key === 'Escape') window.closeMathModal();
});


// Mobile Navigation Toggle
function toggleMobileNavMenu() {
  const drawer = document.getElementById('mobile-nav-drawer');
  if (drawer) {
    drawer.classList.toggle('hidden');
    if (window.lucide) lucide.createIcons();
  }
}
