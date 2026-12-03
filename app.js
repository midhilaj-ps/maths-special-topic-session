// SIMMATHS Universal Website Bundle (compiled from modular js/ sources)
(function () {

// --- js\core\config.js ---
/**
 * SIMMATHS Public Website - Shared Configuration, Security & UI Helpers
 */
const API_ENDPOINTS = {
  publicSummary: '/api/public/summary',
  enrollments: '/api/public/enrollments',
};

const WHATSAPP_HELPLINE = '918590987327';

const SIMMATHS_WAF = {
  lastBookingMs: 0,
  escapeHTML(str) {
    return String(str || '').replace(/[&<>"'`/]/g, (c) => ({
      '&': '&amp;',
      '<': '&lt;',
      '>': '&gt;',
      '"': '&quot;',
      "'": '&#39;',
      '`': '&#96;',
      '/': '&#x2F;'
    }[c]));
  },
  hasAttackPayload(str) {
    return /<\s*script|javascript:|vbscript:|on(?:error|load|click|mouseover)\s*=|union\s+select|document\.cookie/i.test(String(str || ''));
  },
  cleanField(str, maxLen = 120) {
    return String(str || '').replace(/[<>]/g, '').trim().slice(0, maxLen);
  }
};

// Lightweight viewport + tab visibility helper so off-screen canvases pause automatically (prevents mobile & laptop lag)
const SIMMATHS_IS_MOBILE = () => window.innerWidth < 768;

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

window.showToast = showToast;

// --- js\core\api-client.js ---
/**
 * SIMMATHS Website -> Decoupled Backend API Client
 * Connects the marketing site to the independent Portal/Admin SQLite API.
 */
async function fetchPublicSummary() {
  try {
    const res = await fetch(API_ENDPOINTS.publicSummary, {
      method: 'GET',
      headers: { Accept: 'application/json' },
    });
    if (!res.ok) return null;
    return await res.json();
  } catch {
    return null;
  }
}

async function submitPublicEnrollment(payload) {
  try {
    const res = await fetch(API_ENDPOINTS.enrollments, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Accept: 'application/json',
      },
      body: JSON.stringify(payload),
    });
    if (!res.ok) return { success: false };
    return await res.json();
  } catch {
    return { success: false };
  }
}

// --- js\core\viewport.js ---
/**
 * SIMMATHS Viewport Visibility Manager, Reactive Cards & Depth Parallax
 */
function observeViewportActive(el, onStateChange) {
  let inView = true;
  const notify = () => onStateChange(inView && !document.hidden);

  if (el && 'IntersectionObserver' in window) {
    const io = new IntersectionObserver((entries) => {
      for (const entry of entries) {
        if (entry.target === el) {
          inView = entry.isIntersecting;
          notify();
        }
      }
    }, { rootMargin: '140px 0px' });
    io.observe(el);
  }

  document.addEventListener('visibilitychange', notify);
  notify();
}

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

// Smooth Video-Style Scroll Reveal for Cards (guarantees cards never remain stuck invisible on fast scroll or link jumps)
function initScrollReveal() {
  const revealEls = Array.from(document.querySelectorAll('.reveal-card'));
  if (!revealEls.length) return;

  const revealVisibleOrPassed = () => {
    const cutoff = (window.innerHeight || 800) * 1.45;
    revealEls.forEach((el) => {
      if (el.classList.contains('is-visible')) return;
      const rect = el.getBoundingClientRect();
      if (rect.top < cutoff) {
        el.classList.add('is-visible');
      }
    });
  };

  if ('IntersectionObserver' in window) {
    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry, idx) => {
        if (entry.isIntersecting) {
          setTimeout(() => {
            entry.target.classList.add('is-visible');
          }, (idx % 4) * 55);
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.01, rootMargin: '200px 0px 200px 0px' });

    revealEls.forEach((el) => observer.observe(el));
  } else {
    revealEls.forEach((el) => el.classList.add('is-visible'));
  }

  window.addEventListener('scroll', revealVisibleOrPassed, { passive: true });
  window.addEventListener('hashchange', () => setTimeout(revealVisibleOrPassed, 60));
  revealVisibleOrPassed();

  // Hard fallback: guarantee every section becomes visible even after fast scroll / jump
  setTimeout(revealVisibleOrPassed, 450);
  setTimeout(() => {
    revealEls.forEach((el) => el.classList.add('is-visible'));
  }, 1600);
}

function initCursorReactiveCards() {
  if (window.innerWidth < 768 || (window.matchMedia && window.matchMedia('(hover: none)').matches)) return;
  const cards = document.querySelectorAll('.reactive-card, .story-card, .glass-card, .topic-card, .blended-glass-card');
  if (!cards.length) return;
  const reducedMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  cards.forEach((card) => {
    card.classList.add('reactive-card');

    card.addEventListener('pointerenter', (e) => {
      if (e.pointerType === 'touch') return;
      card.classList.add('card-hovered');
    });

    card.addEventListener('pointermove', (e) => {
      if (e.pointerType === 'touch') return;
      const rect = card.getBoundingClientRect();
      if (!rect.width || !rect.height) return;

      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;
      card.style.setProperty('--mx', `${x.toFixed(1)}px`);
      card.style.setProperty('--my', `${y.toFixed(1)}px`);

      if (!reducedMotion) {
        const nx = (x / rect.width - 0.5) * 2;
        const ny = (y / rect.height - 0.5) * 2;
        const rotY = Math.max(-5, Math.min(5, nx * 4.5));
        const rotX = Math.max(-5, Math.min(5, -ny * 4.5));
        card.style.transform = `perspective(950px) rotateX(${rotX.toFixed(2)}deg) rotateY(${rotY.toFixed(2)}deg) translateY(-4px)`;
      }
    });

    card.addEventListener('pointerleave', () => {
      card.classList.remove('card-hovered');
      card.style.transform = '';
    });
  });
}

/* ============================================================================
   3. INTERACTIVE 3D POLYHEDRA CANVAS (SCROLL & DRAG 360°)
   ============================================================================ */

function initPixelRevealContent() {
  if (window.innerWidth < 768) return;
  const hosts = document.querySelectorAll('[data-pixel-reveal="true"]');
  if (!hosts.length) return;
  const reducedMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (reducedMotion) return;

  hosts.forEach((host) => {
    host.classList.add('pixel-reveal-host');
    const grid = document.createElement('div');
    grid.className = 'pixel-reveal-grid';
    grid.setAttribute('aria-hidden', 'true');

    // 8 cols x 5 rows = 40 tiles with staggered reveal
    for (let i = 0; i < 40; i++) {
      const cell = document.createElement('div');
      cell.className = 'pixel-reveal-cell';
      const delay = ((i * 37) % 13) * 28 + Math.floor(i / 8) * 32;
      cell.style.transitionDelay = `${delay}ms`;
      grid.appendChild(cell);
    }
    host.appendChild(grid);
  });

  const revealHost = (el) => {
    if (el.dataset.pixelDone) return;
    el.dataset.pixelDone = '1';
    el.classList.add('pixel-revealed');
    setTimeout(() => {
      const g = el.querySelector('.pixel-reveal-grid');
      if (g && g.parentNode) g.parentNode.removeChild(g);
    }, 850);
  };

  const revealVisiblePixels = () => {
    const cutoff = (window.innerHeight || 800) * 1.4;
    hosts.forEach((h) => {
      if (h.dataset.pixelDone) return;
      const rect = h.getBoundingClientRect();
      if (rect.top < cutoff) {
        revealHost(h);
      }
    });
  };

  if ('IntersectionObserver' in window) {
    const obs = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          revealHost(entry.target);
          obs.unobserve(entry.target);
        }
      });
    }, { threshold: 0.01, rootMargin: '180px 0px 180px 0px' });

    hosts.forEach((h) => obs.observe(h));
  } else {
    hosts.forEach(revealHost);
  }

  window.addEventListener('scroll', revealVisiblePixels, { passive: true });
  window.addEventListener('hashchange', () => setTimeout(revealVisiblePixels, 60));
  revealVisiblePixels();
  setTimeout(() => {
    hosts.forEach(revealHost);
  }, 1900);
}

/* ============================================================================
   5. SMALL RESPONSE TO EVERY HOVER & CLICK (RIPPLE BURST + TACTILE NUDGE)
   ============================================================================ */
function initMicroHoverClickFX() {
  document.addEventListener('pointerdown', (e) => {
    const trigger = e.target.closest('button, a, .story-card, .topic-card, .faq-toggle, canvas');
    if (!trigger) return;

    const ripple = document.createElement('span');
    ripple.className = 'sim-click-ripple';
    ripple.style.left = `${e.clientX}px`;
    ripple.style.top = `${e.clientY}px`;
    document.body.appendChild(ripple);

    setTimeout(() => {
      if (ripple.parentNode) ripple.parentNode.removeChild(ripple);
    }, 540);
  }, { passive: true });
}

/* ============================================================================
   6. MULTI-LAYER DEPTH PARALLAX (DIFFERENT SPEEDS = REAL DEPTH)
   ============================================================================ */
function initMultiLayerDepthParallax() {
  const layers = Array.from(document.querySelectorAll('[data-parallax-speed]'));
  if (!layers.length) return;
  const reducedMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (reducedMotion) return;

  let mouseNormX = 0;
  let mouseNormY = 0;
  let smoothMouseX = 0;
  let smoothMouseY = 0;
  let rafId = 0;
  let needsMouseEase = false;

  const applyParallaxFrame = () => {
    rafId = 0;
    const isDesktop = window.innerWidth >= 768;
    const vh = window.innerHeight || 800;

    if (isDesktop) {
      const dx = mouseNormX - smoothMouseX;
      const dy = mouseNormY - smoothMouseY;
      smoothMouseX += dx * 0.14;
      smoothMouseY += dy * 0.14;
      needsMouseEase = Math.abs(dx) > 0.005 || Math.abs(dy) > 0.005;
    } else {
      needsMouseEase = false;
    }

    layers.forEach((el) => {
      const speed = parseFloat(el.getAttribute('data-parallax-speed')) || 0;
      const mouseDepth = parseFloat(el.getAttribute('data-parallax-mouse')) || 0;
      const rect = el.getBoundingClientRect();
      if (rect.bottom < -160 || rect.top > vh + 160) return;
      const centerOffset = rect.top + rect.height * 0.5 - vh * 0.5;

      const shiftY = Math.max(-44, Math.min(44, centerOffset * speed * -0.18));
      const shiftX = isDesktop ? Math.max(-20, Math.min(20, smoothMouseX * mouseDepth)) : 0;
      const mouseY = isDesktop ? Math.max(-16, Math.min(16, smoothMouseY * (mouseDepth * 0.6))) : 0;

      el.style.transform = `translate3d(${shiftX.toFixed(1)}px, ${(shiftY + mouseY).toFixed(1)}px, 0)`;
    });

    if (needsMouseEase && !document.hidden) {
      rafId = requestAnimationFrame(applyParallaxFrame);
    }
  };

  const scheduleParallax = () => {
    if (!rafId && !document.hidden) {
      rafId = requestAnimationFrame(applyParallaxFrame);
    }
  };

  window.addEventListener('scroll', scheduleParallax, { passive: true });
  window.addEventListener('pointermove', (e) => {
    if (e.pointerType === 'touch' || window.innerWidth < 768) return;
    mouseNormX = (e.clientX / Math.max(1, window.innerWidth) - 0.5) * 2;
    mouseNormY = (e.clientY / Math.max(1, window.innerHeight) - 0.5) * 2;
    scheduleParallax();
  }, { passive: true });

  scheduleParallax();
}


// --- js\modules\intro-preloader.js ---
/**
 * SIMMATHS Branded Preloader Intro Module
 */
function initBrandedIntro() {
  const curtain = document.getElementById('simmaths-branded-intro');
  if (!curtain) return;

  let dismissed = false;
  const dismissIntro = () => {
    if (dismissed) return;
    dismissed = true;
    curtain.classList.add('intro-exit');
    setTimeout(() => {
      if (curtain.parentNode) curtain.parentNode.removeChild(curtain);
    }, 620);
  };

  const skipBtn = document.getElementById('intro-skip-btn');
  if (skipBtn) skipBtn.addEventListener('click', dismissIntro);
  curtain.addEventListener('click', dismissIntro);

  setTimeout(dismissIntro, 920);
}

/* ============================================================================
   2. INSTANT CURSOR-REACTIVE CARDS (SPOTLIGHT GLARE + 3D MICRO-TILT)
   ============================================================================ */


// --- js\modules\hero-canvases.js ---
/**
 * SIMMATHS Hero Harmonic Sine Wave, Particle Field & Story Flow
 */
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



// --- js\modules\tuttu-hero-rig.js ---
/**
 * SIMMATHS 7-Part Articulated Maths Tuttu Hero Rig & Combat Engine
 */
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
  const heroSection = document.getElementById('hero-section');
  const stage = document.getElementById('ninja-hero-stage');
  const fallbackImg = document.getElementById('ninja-hero-img');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');

  let W = 0, H = 0, dpr = 2;
  let stageBox = { left: 0, top: 0, width: 420, height: 320 };

  function resize() {
    const targetEl = heroSection || canvas;
    const rect = targetEl.getBoundingClientRect();
    dpr = Math.min(window.devicePixelRatio || 1, SIMMATHS_IS_MOBILE() ? 1.15 : 2); // Adaptive HiDPI clarity (prevents 3x mobile lag)
    W = rect.width || window.innerWidth || 1280;
    H = rect.height || 700;
    canvas.width = Math.floor(W * dpr);
    canvas.height = Math.floor(H * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    if (stage && rect) {
      const sRect = stage.getBoundingClientRect();
      if (sRect.width > 0 && sRect.height > 0) {
        stageBox = {
          left: sRect.left - rect.left,
          top: sRect.top - rect.top,
          width: sRect.width,
          height: sRect.height
        };
      }
    } else {
      stageBox = {
        left: W >= 1024 ? W * 0.48 : 16,
        top: W >= 1024 ? 40 : H * 0.45,
        width: W >= 1024 ? W * 0.46 : W - 32,
        height: W >= 1024 ? H * 0.72 : Math.max(220, H * 0.38)
      };
    }
  }
  window.addEventListener('resize', resize);
  if (typeof ResizeObserver !== 'undefined') {
    const ro = new ResizeObserver(resize);
    if (heroSection) ro.observe(heroSection);
    if (stage) ro.observe(stage);
  }
  resize();
  setTimeout(resize, 150);

  // Load all 7 cleanly separated, hip-joint connected RGBA rig parts
  const rigPaths = {
    body: 'assets/rig/tuttu-body.png?v=4',
    head: 'assets/rig/tuttu-head.png?v=2',
    rArm: 'assets/rig/tuttu-right-arm-sword.png?v=4',
    lArm: 'assets/rig/tuttu-left-arm.png?v=4',
    lLeg: 'assets/rig/tuttu-left-leg.png?v=4',
    rLeg: 'assets/rig/tuttu-right-leg.png?v=4',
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
    { q: '15% × 400', a: '= 60 ⚡' },
    { q: '√625 = ?', a: '25 ✓' },
    { q: 'sin²θ + cos²θ', a: '= 1 ✓' },
    { q: '99 × 98 = ?', a: '9702 ⚡' },
    { q: '12 × 15 = ?', a: '180 ✓' },
    { q: '25² = ?', a: '625 ⚡' }
  ];

  let eqIdx = 0;
  let globalTime = 0;
  let blinkTimer = 0;
  let cursorNorm = { x: 0, y: 0 };

  const pointerTarget = heroSection || stage;
  if (pointerTarget) {
    pointerTarget.addEventListener('mousemove', (e) => {
      const r = pointerTarget.getBoundingClientRect();
      cursorNorm.x = ((e.clientX - r.left) / r.width - 0.5) * 2;
      cursorNorm.y = ((e.clientY - r.top) / r.height - 0.5) * 2;
    });
    pointerTarget.addEventListener('mouseleave', () => {
      cursorNorm.x = 0;
      cursorNorm.y = 0;
    });
  }

  // Timeline & Question-Monster Wave state machine:
  // 1) Intro Fly-In: "Hi! I'm Maths Tuttu!" -> First Enemy Slice
  // 2) Infinite 3D Combat Waves: Turn, Flip Upside-Down, Spin & Slice 3 Question Enemies per wave!
  const LOOP_DURATION = 10.2;
  let loopT = 0;
  let lastLoopSlashAct = -1;

  const ENEMY_SLOTS = [
    { nx: 0.21, ny: 0.40, phase: 0.0, tint: 'rose' },
    { nx: 0.79, ny: 0.28, phase: 2.1, tint: 'amber' },
    { nx: 0.24, ny: 0.65, phase: 4.2, tint: 'indigo' }
  ];
  let waveEnemies = [];

  function spawnEnemyWave() {
    waveEnemies = ENEMY_SLOTS.map((slot, idx) => {
      const eq = EQUATIONS[(eqIdx + idx) % EQUATIONS.length];
      return {
        slotIdx: idx,
        nx: slot.nx,
        ny: slot.ny,
        phase: slot.phase,
        tint: slot.tint,
        eq,
        state: 'active',
        splitP: 0,
        enterP: 0
      };
    });
    eqIdx = (eqIdx + 3) % EQUATIONS.length;
  }

  const seq = {
    active: true,
    t: 0,
    slashTriggered: false,
    lockRingTriggered: false,
    slashProgress: 0,
    slashActive: false,
    slashStyle: 'down', // 'down' | 'up' | 'power' | 'whirl'
    slashFacing: 1,
    activeTargetIdx: 0,
    slicedCurrentEnemy: false,
    calloutText: '',
    calloutTimer: 0
  };

  const lockRings = [];
  const sparks = [];
  const windStreaks = [];

  function spawnSparkBurst(cx, cy, count = 34) {
    const palette = ['#4ade80', '#22c55e', '#10b981', '#ffffff', '#fbbf24'];
    for (let i = 0; i < count; i++) {
      const angle = Math.random() * Math.PI * 2;
      const speed = 2.8 + Math.random() * 9.5;
      sparks.push({
        x: cx,
        y: cy,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - 1.4,
        size: 1.8 + Math.random() * 3.8,
        alpha: 1,
        decay: 0.015 + Math.random() * 0.02,
        color: palette[Math.floor(Math.random() * palette.length)]
      });
    }
  }

  function triggerSlashFX(style, targetIdx, facing = 1, callout = '') {
    seq.slashActive = true;
    seq.slashProgress = 0;
    seq.slashStyle = style;
    seq.slashFacing = facing >= 0 ? 1 : -1;
    seq.activeTargetIdx = targetIdx;
    seq.slicedCurrentEnemy = false;
    if (callout) {
      seq.calloutText = callout;
      seq.calloutTimer = 1.25;
    }
  }

  function startSequence(fullFlyIn = true) {
    seq.active = true;
    seq.t = fullFlyIn ? 0.0 : 0.45;
    seq.slashTriggered = false;
    seq.lockRingTriggered = !fullFlyIn;
    seq.slashActive = false;
    seq.slashProgress = 0;
    seq.slicedCurrentEnemy = false;
    seq.activeTargetIdx = 0;
    seq.calloutText = "Hi! I'm Maths Tuttu! 👋";
    seq.calloutTimer = 1.95;
    spawnEnemyWave();
  }

  window.launchTuttuCinematicSequence = startSequence;

  // Trigger initial "Hi! I'm Maths Tuttu!" entrance + Question-Enemy wave immediately
  startSequence(true);

  // Smooth easing helpers
  function easeOutCubic(x) { return 1 - Math.pow(1 - x, 3); }
  function easeInOutCubic(x) { return x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2; }
  function clamp01(x) { return Math.max(0, Math.min(1, x)); }

  function drawCrescentKatanaArc(p, centerX, centerY, spriteSize, style = 'down', facing = -1) {
    const cx = centerX;
    const cy = centerY;
    const radius = spriteSize * 0.38;

    // Clean world-angle sweep centered on angle 0 (+X right) when facing right (-1), or PI (-X left)
    let startAngle = -1.75;
    let endAngle = 1.25;
    if (style === 'up') {
      startAngle = 1.45;
      endAngle = -1.55;
    } else if (style === 'power') {
      startAngle = -2.05;
      endAngle = 1.35;
    } else if (style === 'whirl') {
      startAngle = -Math.PI;
      endAngle = Math.PI * 1.35;
    }

    const headAngle = startAngle + (endAngle - startAngle) * Math.min(1, p);
    const tailAngle = startAngle + (endAngle - startAngle) * Math.max(0, p - 0.58);

    const fade = p > 0.72 ? Math.max(0, 1 - (p - 0.72) / 0.28) : 1;
    if (fade <= 0.01) return;

    ctx.save();
    ctx.translate(cx, cy);
    if (facing > 0) ctx.scale(-1, 1);
    ctx.globalAlpha = fade;

    const steps = 32;
    ctx.beginPath();
    for (let i = 0; i <= steps; i++) {
      const t = i / steps;
      const ang = tailAngle + (headAngle - tailAngle) * t;
      const rOuter = radius + Math.sin(t * Math.PI) * (spriteSize * 0.065);
      const x = Math.cos(ang) * rOuter;
      const y = Math.sin(ang) * rOuter * 0.88;
      if (i === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    for (let i = steps; i >= 0; i--) {
      const t = i / steps;
      const ang = tailAngle + (headAngle - tailAngle) * t;
      const rInner = radius - Math.sin(t * Math.PI) * (spriteSize * 0.036);
      const x = Math.cos(ang) * rInner;
      const y = Math.sin(ang) * rInner * 0.88;
      ctx.lineTo(x, y);
    }
    ctx.closePath();

    const grad = ctx.createLinearGradient(
      Math.cos(tailAngle) * radius,
      Math.sin(tailAngle) * radius,
      Math.cos(headAngle) * radius,
      Math.sin(headAngle) * radius
    );
    grad.addColorStop(0, 'rgba(34, 197, 94, 0)');
    grad.addColorStop(0.45, 'rgba(34, 197, 94, 0.84)');
    grad.addColorStop(0.85, 'rgba(74, 222, 128, 0.96)');
    grad.addColorStop(1, 'rgba(255, 255, 255, 1)');

    if (!SIMMATHS_IS_MOBILE()) {
      ctx.shadowColor = 'rgba(16, 185, 129, 0.8)';
      ctx.shadowBlur = 18;
    }
    ctx.fillStyle = grad;
    ctx.fill();

    // Specular white core line
    ctx.beginPath();
    for (let i = 0; i <= steps; i++) {
      const t = i / steps;
      const ang = tailAngle + (headAngle - tailAngle) * t;
      const rCore = radius + Math.sin(t * Math.PI) * (spriteSize * 0.024);
      const x = Math.cos(ang) * rCore;
      const y = Math.sin(ang) * rCore * 0.88;
      if (i === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.98)';
    ctx.lineWidth = 3.5;
    ctx.lineCap = 'round';
    ctx.stroke();

    // Starburst lens flare at tip
    if (p < 0.86) {
      const tipX = Math.cos(headAngle) * (radius + 6);
      const tipY = Math.sin(headAngle) * (radius + 6) * 0.88;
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

  function getEnemyCoords(enemy) {
    const bobX = Math.sin(globalTime * 2.1 + enemy.phase) * (W < 640 ? 4.5 : 7);
    const bobY = Math.cos(globalTime * 2.6 + enemy.phase) * (W < 640 ? 4.5 : 7);
    const isDesktop = W >= 1024;
    const desktopSpots = [
      { rx: 0.72, ry: 0.22 },
      { rx: 0.90, ry: 0.46 },
      { rx: 0.74, ry: 0.72 }
    ];
    const compactSpots = [
      { rx: 0.74, ry: 0.22 },
      { rx: 0.86, ry: 0.50 },
      { rx: 0.68, ry: 0.76 }
    ];
    const sp = (isDesktop ? desktopSpots : compactSpots)[enemy.slotIdx % 3];
    const rawX = stageBox.left + stageBox.width * sp.rx + bobX;
    const rawY = stageBox.top + stageBox.height * sp.ry + bobY;
    const minY = Math.max(46, stageBox.top + 28);
    const maxY = Math.min(H - 90, stageBox.top + stageBox.height - 34);
    return {
      x: Math.max(Math.max(54, stageBox.left + 40), Math.min(W - 58, rawX)),
      y: Math.max(minY, Math.min(Math.max(minY + 10, maxY), rawY))
    };
  }

  function drawQuestionMonsterHalf(r, palette, isTargeted) {
    // 3D Enemy horns
    ctx.fillStyle = palette.horn;
    ctx.beginPath();
    ctx.moveTo(-r * 0.52, -r * 0.62);
    ctx.lineTo(-r * 0.88, -r * 1.18);
    ctx.lineTo(-r * 0.14, -r * 0.84);
    ctx.closePath();
    ctx.fill();

    ctx.beginPath();
    ctx.moveTo(r * 0.52, -r * 0.62);
    ctx.lineTo(r * 0.88, -r * 1.18);
    ctx.lineTo(r * 0.14, -r * 0.84);
    ctx.closePath();
    ctx.fill();

    // 3D Shaded Villain Orb Body
    const bodyGrad = ctx.createRadialGradient(-r * 0.3, -r * 0.32, r * 0.12, 0, 0, r);
    bodyGrad.addColorStop(0, palette.hi);
    bodyGrad.addColorStop(0.55, palette.mid);
    bodyGrad.addColorStop(1, palette.dark);
    ctx.fillStyle = bodyGrad;
    ctx.beginPath();
    ctx.arc(0, 0, r, 0, Math.PI * 2);
    ctx.fill();

    ctx.strokeStyle = isTargeted ? 'rgba(250, 204, 21, 0.95)' : palette.rim;
    ctx.lineWidth = isTargeted ? 2.4 : 1.5;
    ctx.stroke();

    // Angry glowing enemy eyes
    ctx.fillStyle = '#fef08a';
    ctx.beginPath();
    ctx.ellipse(-r * 0.32, -r * 0.06, r * 0.18, r * 0.13, 0.25, 0, Math.PI * 2);
    ctx.ellipse(r * 0.32, -r * 0.06, r * 0.18, r * 0.13, -0.25, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#0f172a';
    ctx.beginPath();
    ctx.arc(-r * 0.30, -r * 0.05, r * 0.06, 0, Math.PI * 2);
    ctx.arc(r * 0.30, -r * 0.05, r * 0.06, 0, Math.PI * 2);
    ctx.fill();

    // Zig-zag mischief grin
    ctx.strokeStyle = 'rgba(255,255,255,0.85)';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(-r * 0.36, r * 0.28);
    ctx.lineTo(-r * 0.14, r * 0.18);
    ctx.lineTo(0, r * 0.30);
    ctx.lineTo(r * 0.16, r * 0.18);
    ctx.lineTo(r * 0.36, r * 0.28);
    ctx.stroke();
  }

  function drawQuestionEnemy(enemy, isTargeted) {
    if (!enemy || !enemy.eq) return;
    const { x, y } = getEnemyCoords(enemy);
    const popIn = Math.min(1, enemy.enterP);
    const r = Math.max(15, Math.min(22, W * 0.032));

    const palettes = {
      rose:   { hi: '#fb7185', mid: '#e11d48', dark: '#881337', horn: '#f43f5e', rim: 'rgba(251,113,133,0.75)', glow: 'rgba(225,29,72,0.32)' },
      amber:  { hi: '#fbbf24', mid: '#d97706', dark: '#78350f', horn: '#f59e0b', rim: 'rgba(252,211,77,0.75)', glow: 'rgba(217,119,6,0.32)' },
      indigo: { hi: '#818cf8', mid: '#4f46e5', dark: '#312e81', horn: '#6366f1', rim: 'rgba(165,180,252,0.75)', glow: 'rgba(79,70,229,0.32)' }
    };
    const pal = palettes[enemy.tint] || palettes.rose;

    ctx.save();
    ctx.translate(x, y);
    ctx.scale(popIn, popIn);

    if (enemy.state === 'active') {
      // Subtle target crosshair aura when Tuttu locks onto this enemy
      if (isTargeted) {
        ctx.save();
        ctx.strokeStyle = 'rgba(16, 185, 129, 0.72)';
        ctx.lineWidth = 2;
        ctx.setLineDash([5, 4]);
        ctx.rotate(globalTime * 1.8);
        ctx.beginPath();
        ctx.arc(0, 0, r * 1.55, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();
      }

      // Danger shadow glow behind enemy orb
      ctx.save();
      if (!SIMMATHS_IS_MOBILE()) {
        ctx.shadowColor = pal.glow;
        ctx.shadowBlur = 14;
      }
      drawQuestionMonsterHalf(r, pal, isTargeted);
      ctx.restore();

      // Attached Enemy Question Shield below monster
      ctx.font = '800 12px "Outfit", sans-serif';
      const txt = enemy.eq.q;
      const tw = ctx.measureText(txt).width;
      const pw = tw + 22;
      const ph = 26;
      const by = r + 17;

      if (!SIMMATHS_IS_MOBILE()) {
        ctx.shadowColor = 'rgba(15, 23, 42, 0.14)';
        ctx.shadowBlur = 8;
      }
      ctx.fillStyle = 'rgba(255, 255, 255, 0.96)';
      ctx.strokeStyle = pal.rim;
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.roundRect(-pw / 2, by - ph / 2, pw, ph, 13);
      ctx.fill();
      ctx.stroke();

      ctx.shadowBlur = 0;
      ctx.fillStyle = '#0f172a';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(txt, 0, by);
    } else {
      // SLICED! Monster splits in half and dissolves into an Emerald Solved Answer Pill!
      const sp = enemy.splitP;
      if (sp < 0.42) {
        const halfAlpha = Math.max(0, 1 - sp / 0.42);
        const sep = sp * 46;
        [-1, 1].forEach((dir) => {
          ctx.save();
          ctx.globalAlpha = halfAlpha;
          ctx.translate(dir * sep, dir * sep * 0.45);
          ctx.rotate(dir * sp * 1.2);
          ctx.beginPath();
          if (dir < 0) ctx.rect(-r * 2, -r * 2, r * 2, r * 4);
          else ctx.rect(0, -r * 2, r * 2, r * 4);
          ctx.clip();
          drawQuestionMonsterHalf(r, pal, false);
          ctx.restore();
        });
      }

      // Pop solved Answer Badge cleanly upward!
      const ansAlpha = sp > 0.80 ? Math.max(0, 1 - (sp - 0.80) / 0.20) : Math.min(1, sp * 6);
      const popScale = sp < 0.16 ? 0.65 + (sp / 0.16) * 0.48 : (sp < 0.30 ? 1.13 - ((sp - 0.16) / 0.14) * 0.13 : 1);
      ctx.save();
      ctx.globalAlpha = ansAlpha;
      ctx.translate(0, -sp * 14);
      ctx.scale(popScale, popScale);

      const ansTxt = enemy.eq.a;
      ctx.font = '900 13.5px "Outfit", sans-serif';
      const tw = ctx.measureText(ansTxt).width;
      const pw = tw + 28;
      const ph = 32;

      if (!SIMMATHS_IS_MOBILE()) {
        ctx.shadowColor = 'rgba(22, 163, 74, 0.35)';
        ctx.shadowBlur = 12;
      }
      const bgGrad = ctx.createLinearGradient(-pw / 2, 0, pw / 2, 0);
      bgGrad.addColorStop(0, '#16a34a');
      bgGrad.addColorStop(1, '#10b981');
      ctx.fillStyle = bgGrad;
      ctx.beginPath();
      ctx.roundRect(-pw / 2, -ph / 2, pw, ph, 16);
      ctx.fill();

      ctx.shadowBlur = 0;
      ctx.fillStyle = '#ffffff';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(ansTxt, 0, 0);
      ctx.restore();
    }

    ctx.restore();
  }

  function drawTuttuSpeechBubble(anchorX, anchorY, text, alpha) {
    if (!text || alpha <= 0.02) return;
    ctx.save();
    ctx.globalAlpha = Math.min(1, alpha);
    const compactFont = W < 640;
    ctx.font = compactFont ? '800 11px "Outfit", sans-serif' : '800 12.5px "Outfit", sans-serif';
    const tw = ctx.measureText(text).width;
    const pw = tw + (compactFont ? 20 : 26);
    const ph = compactFont ? 28 : 32;
    const bx = Math.max(pw * 0.5 + 10, Math.min(W - pw * 0.5 - 10, anchorX));
    const minBubbleY = Math.max(24, stageBox.top + 14);
    const by = Math.max(minBubbleY, Math.min(H - 60, anchorY));

    if (!SIMMATHS_IS_MOBILE()) {
      ctx.shadowColor = 'rgba(6, 78, 59, 0.16)';
      ctx.shadowBlur = 10;
    }
    ctx.fillStyle = 'rgba(255, 255, 255, 0.97)';
    ctx.strokeStyle = 'rgba(16, 185, 129, 0.75)';
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.roundRect(bx - pw / 2, by - ph / 2, pw, ph, 16);
    ctx.fill();
    ctx.stroke();

    // Speech pointer tail
    ctx.beginPath();
    ctx.moveTo(bx - 7, by + ph / 2 - 1);
    ctx.lineTo(bx, by + ph / 2 + 8);
    ctx.lineTo(bx + 7, by + ph / 2 - 1);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    ctx.shadowBlur = 0;
    ctx.fillStyle = '#065f46';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(text, bx, by);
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

  let prevPosX = 0;
  let prevPosY = 0;

  function emitMotionTrail(cx, cy, vx, vy, chance = 0.45) {
    if (Math.random() > chance) return;
    const speed = Math.hypot(vx, vy);
    const nx = speed > 0.2 ? -vx / speed : 1;
    const ny = speed > 0.2 ? -vy / speed : -0.3;
    windStreaks.push({
      x: cx + (Math.random() - 0.5) * 68,
      y: cy + (Math.random() - 0.5) * 68,
      vx: nx * (3.5 + Math.random() * 5),
      vy: ny * (3.5 + Math.random() * 5),
      len: 24 + Math.min(34, speed * 2.2) + Math.random() * 14,
      alpha: 0.72
    });
  }

  function draw3DOrbitHelix(cx, cy, radius, tiltXRad, spinAngle, rollRad, alpha, half) {
    if (alpha <= 0.02) return;
    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(rollRad);
    ctx.globalAlpha = alpha;

    const startA = half === 'back' ? Math.PI : 0;
    const endA = half === 'back' ? Math.PI * 2 : Math.PI;
    const flatten = Math.max(0.18, Math.abs(Math.sin(tiltXRad)) * 0.55 + 0.22);

    ctx.beginPath();
    const steps = 28;
    for (let i = 0; i <= steps; i++) {
      const a = startA + ((endA - startA) * i) / steps;
      const x = Math.cos(a + spinAngle * 0.2) * radius;
      const y = Math.sin(a) * radius * flatten;
      if (i === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }

    const grad = ctx.createLinearGradient(-radius, 0, radius, 0);
    grad.addColorStop(0, 'rgba(16, 185, 129, 0.05)');
    grad.addColorStop(0.5, half === 'front' ? 'rgba(74, 222, 128, 0.85)' : 'rgba(16, 185, 129, 0.35)');
    grad.addColorStop(1, 'rgba(34, 197, 94, 0.05)');

    ctx.strokeStyle = grad;
    ctx.lineWidth = half === 'front' ? 4.2 : 2.6;
    ctx.lineCap = 'round';
    if (!SIMMATHS_IS_MOBILE()) {
      ctx.shadowColor = 'rgba(34, 197, 94, 0.55)';
      ctx.shadowBlur = half === 'front' ? 12 : 5;
    }
    ctx.stroke();
    ctx.restore();
  }

  function damp(curVal, targetVal, speed, dt) {
    return curVal + (targetVal - curVal) * (1 - Math.exp(-speed * dt));
  }

  // Persistent physically-connected spring state (starts Left-to-Right behind left text!)
  const cur = {
    posX: -460, posY: -40, posZ: -200,
    scaleX: 1, scaleY: 1, alpha: 0.45,
    yaw: 0, pitch: 0, rollBase: 0, flipAngle: 0,
    headRot: 0, rArmRot: 0.75, lArmRot: -0.35,
    lLegRot: 0, rLegRot: 0, ribbonRot: 0.35,
    gazeX: 0.45, gazeY: 0, squint: 0, orbitAlpha: 0.5,
    vx: 0, vy: 0
  };
  let flipStartAngle = 0;

  let tuttuHeroActive = true;
  let tuttuHeroRaf = 0;
  let lastFrameMs = performance.now();

  function frame(now) {
    tuttuHeroRaf = 0;
    if (!tuttuHeroActive) return;
    tuttuHeroRaf = requestAnimationFrame(frame);
    const curMs = now || performance.now();
    const dt = Math.min(0.045, Math.max(0.008, (curMs - lastFrameMs) / 1000));
    lastFrameMs = curMs;
    globalTime += dt;
    blinkTimer += dt;

    ctx.clearRect(0, 0, W, H);

    const isDesktop = W >= 1024;
    // Dynamic Arena-Locked Proportions (Seamless alignment across Mobile, Tablet & Laptop!)
    const baseSpriteSize = isDesktop
      ? Math.min(395, Math.max(275, stageBox.height * 0.72))
      : Math.min(245, Math.max(168, Math.min(stageBox.width * 0.54, stageBox.height * 0.80)));
    const anchorX = isDesktop
      ? stageBox.left + stageBox.width * 0.42
      : stageBox.left + stageBox.width * 0.36;
    const anchorY = stageBox.top + stageBox.height * 0.50;
    const baseOffsetX = anchorX - baseSpriteSize * 0.52;
    const baseOffsetY = anchorY - baseSpriteSize * 0.52;

    // Safe full-screen roaming extents tied cleanly to Hero Arena stage bounds
    const roamLeftX = -(anchorX - baseSpriteSize * 0.36);   // Enters Left -> Right smoothly!
    const roamRightX = Math.min(W - baseSpriteSize * 0.32, stageBox.left + stageBox.width - baseSpriteSize * 0.25) - anchorX;
    const roamUpY = Math.max(baseSpriteSize * 0.38, stageBox.top + baseSpriteSize * 0.32) - anchorY;
    const roamDownY = Math.min(H - 110 - baseSpriteSize * 0.35, stageBox.top + stageBox.height - baseSpriteSize * 0.28) - anchorY;
    const focalDist = Math.max(540, Math.min(W, H) * 1.45);
    const strikeReach = baseSpriteSize * 0.32;

    function getStrikePos(idx) {
      const en = waveEnemies[idx];
      if (!en) return { x: 0, y: 0 };
      const ec = getEnemyCoords(en);
      return {
        x: Math.max(roamLeftX, Math.min(roamRightX, ec.x - strikeReach - anchorX)),
        y: Math.max(roamUpY, Math.min(roamDownY, ec.y + baseSpriteSize * 0.03 - anchorY))
      };
    }

    // Default target pose updated smoothly each frame
    let tgt = {
      posX: 0, posY: 0, posZ: 0,
      scaleX: 1.0, scaleY: 1.0, alpha: 1.0,
      yaw: 0, pitch: 0, rollBase: 0,
      headRot: cursorNorm.x * 0.06,
      rArmRot: Math.sin(globalTime * 3.0) * 0.14,
      lArmRot: -Math.sin(globalTime * 3.0) * 0.10,
      lLegRot: Math.sin(globalTime * 3.5) * 0.14,
      rLegRot: -Math.sin(globalTime * 3.5) * 0.12,
      squint: 0,
      orbitAlpha: 0.35
    };
    let followSpeed = 8.5; // Continuous smooth gliding spring

    // Clear natural eyelid blink every 2.1s
    const blinkPhase = blinkTimer % 2.1;
    let blinkAmt = 0;
    if (blinkPhase < 0.21) {
      blinkAmt = Math.sin((blinkPhase / 0.21) * Math.PI);
    }

    if (seq.calloutTimer > 0) {
      seq.calloutTimer = Math.max(0, seq.calloutTimer - dt);
    }

    // Update Question-Monster Enemies wave animations smoothly
    waveEnemies.forEach((en) => {
      en.enterP = Math.min(1, en.enterP + 0.055);
      if (en.state === 'sliced') {
        en.splitP = Math.min(1, en.splitP + 0.015);
      }
    });

    if (seq.active) {
      // ================================================================
      // LEFT-TO-RIGHT HERO ENTRANCE ("Hi! I'm Maths Tuttu! 👋")
      // Glides smoothly from Left behind Headline out to Center-Right!
      // ================================================================
      seq.t += dt;
      const t = seq.t;
      followSpeed = 10.5;
      seq.slashActive = false;

      if (t < 0.78) {
        const p = easeOutCubic(t / 0.78);
        tgt.posX = roamLeftX * (0.95 - p * 0.55); // Sweeps Left -> Right across text!
        tgt.posY = (1 - p) * (roamUpY * 0.35) + Math.sin(p * Math.PI) * 12;
        tgt.posZ = -(1 - p) * focalDist * 0.35 + Math.sin(p * Math.PI) * 28;
        tgt.alpha = Math.min(1, 0.45 + p * 0.85);
        tgt.rollBase = (1 - p) * 0.12;
        tgt.rArmRot = 0.76;
        tgt.lLegRot = Math.sin(t * 16) * 0.28;
        tgt.rLegRot = -Math.sin(t * 16) * 0.26;
        tgt.orbitAlpha = 0.42;
      } else if (t < 1.25) {
        const p = easeInOutCubic((t - 0.78) / 0.47);
        const s0 = getStrikePos(0);
        tgt.posX = roamLeftX * 0.40 * (1 - p) + (s0.x - 45) * p;
        tgt.posY = Math.sin(p * Math.PI) * 8 + s0.y * p;
        tgt.posZ = 45;
        tgt.rollBase = 0.08 * (1 - p);
        tgt.rArmRot = 0.72 + p * 0.20;
        tgt.lLegRot = -0.14 * p;
        tgt.rLegRot = 0.14 * p;
        tgt.orbitAlpha = 0.30;

        if (!seq.lockRingTriggered) {
          seq.lockRingTriggered = true;
          lockRings.push({
            x: anchorX + cur.posX,
            y: anchorY + baseSpriteSize * 0.16 + cur.posY,
            r: baseSpriteSize * 0.06,
            maxR: baseSpriteSize * 0.36,
            alpha: 0.75
          });
        }
      } else {
        cur.flipAngle = 0;
        seq.active = false;
        loopT = 1.05; // Hands straight into Phase 1 strike on Enemy #0!
        lastLoopSlashAct = -1;
      }
    } else {
      // ================================================================
      // LEFT-TO-RIGHT DIRECT-CONTACT BATTLE LOOP VS QUESTION ENEMIES
      // Synchronized Sword Swing + Crescent Katana Arc + Round Impact Ring
      // ================================================================
      const prevLoopT = loopT;
      loopT = (loopT + dt) % LOOP_DURATION;
      if (loopT < prevLoopT) {
        lastLoopSlashAct = -1;
        spawnEnemyWave();
        seq.calloutText = "Hi! I'm Maths Tuttu! 👋";
        seq.calloutTimer = 1.65;
      }

      if (loopT < 3.0) {
        // PHASE 1: Glide Left -> Right onto Enemy #0 Strike Spot & Slice Directly!
        const u = loopT / 3.0;
        const s0 = getStrikePos(0);
        const rushP = easeInOutCubic(clamp01(u / 0.50));
        const startX = isDesktop ? roamLeftX * 0.85 : -W * 0.25;
        const startY = isDesktop ? roamUpY * 0.28 : roamUpY * 0.65;

        tgt.posX = startX * (1 - rushP) + s0.x * rushP;
        tgt.posY = startY * (1 - rushP) + s0.y * rushP - Math.sin(rushP * Math.PI) * 18;
        tgt.posZ = Math.sin(u * Math.PI) * 45;
        tgt.rollBase = (1 - rushP) * 0.12 + rushP * 0.06;
        tgt.orbitAlpha = 0.30;

        if (u < 0.50) {
          seq.activeTargetIdx = 0;
          seq.slashActive = false;
          tgt.rArmRot = 0.92 * rushP;
          tgt.lLegRot = 0.22 * Math.sin(u * Math.PI * 3);
          tgt.rLegRot = -0.20 * Math.sin(u * Math.PI * 3);
        } else if (u < 0.92) {
          // EXACT SYNCHRONIZED STRIKE: Arm Swing + Crescent Arc + Enemy Hit + Round Ring!
          const su = clamp01((u - 0.50) / 0.40);
          const sw = easeOutCubic(su);
          tgt.posX = s0.x + Math.sin(sw * Math.PI) * 16;
          tgt.rArmRot = 0.92 - Math.sin(sw * Math.PI) * 2.02;
          tgt.lLegRot = -Math.sin(sw * Math.PI) * 0.30;
          tgt.rLegRot = Math.sin(sw * Math.PI) * 0.28;
          tgt.squint = Math.sin(sw * Math.PI) * 0.42;

          if (lastLoopSlashAct !== 1) {
            lastLoopSlashAct = 1;
            triggerSlashFX('down', 0, -1, 'Solved! ⚡');
          }
          seq.slashActive = true;
          seq.slashProgress = su * 1.05;
        } else {
          seq.slashActive = false;
          tgt.rArmRot = 0.18;
        }
      } else if (loopT < 6.2) {
        // PHASE 2: Glide Right across Sky onto Enemy #1 Strike Spot & Uppercut Slice!
        const u = (loopT - 3.0) / 3.2;
        const s0 = getStrikePos(0);
        const s1 = getStrikePos(1);
        const rushP = easeInOutCubic(clamp01(u / 0.50));

        tgt.posX = s0.x * (1 - rushP) + s1.x * rushP;
        tgt.posY = s0.y * (1 - rushP) + s1.y * rushP - Math.sin(rushP * Math.PI) * 26;
        tgt.posZ = Math.sin(u * Math.PI * 2) * 40;
        tgt.rollBase = Math.sin(rushP * Math.PI) * 0.11;
        tgt.orbitAlpha = 0.34;

        if (u < 0.50) {
          seq.activeTargetIdx = 1;
          seq.slashActive = false;
          tgt.rArmRot = -0.65 * rushP;
          tgt.lLegRot = 0.20 * Math.sin(u * Math.PI * 4);
          tgt.rLegRot = -0.18 * Math.sin(u * Math.PI * 4);
        } else if (u < 0.92) {
          const su = clamp01((u - 0.50) / 0.40);
          const sw = easeOutCubic(su);
          tgt.posX = s1.x + Math.sin(sw * Math.PI) * 14;
          tgt.rArmRot = -0.65 + Math.sin(sw * Math.PI) * 1.75;
          tgt.lLegRot = -Math.sin(sw * Math.PI) * 0.28;
          tgt.rLegRot = Math.sin(sw * Math.PI) * 0.30;
          tgt.squint = Math.sin(sw * Math.PI) * 0.42;

          if (lastLoopSlashAct !== 2) {
            lastLoopSlashAct = 2;
            triggerSlashFX('up', 1, -1, 'Got it! ✓');
          }
          seq.slashActive = true;
          seq.slashProgress = su * 1.05;
        } else {
          seq.slashActive = false;
          tgt.rArmRot = 0.20;
        }
      } else if (loopT < 9.0) {
        // PHASE 3: Arc Left behind CTAs -> Charge Right onto Enemy #2 & Power Cleave!
        const u = (loopT - 6.2) / 2.8;
        const s1 = getStrikePos(1);
        const s2 = getStrikePos(2);
        const arcLeft = Math.sin(clamp01(u / 0.52) * Math.PI);
        const rushP = easeInOutCubic(clamp01(u / 0.52));

        tgt.posX = (s1.x * (1 - rushP) + s2.x * rushP) - arcLeft * (isDesktop ? W * 0.34 : W * 0.22);
        tgt.posY = s1.y * (1 - rushP) + s2.y * rushP + arcLeft * 18;
        tgt.posZ = Math.sin(u * Math.PI) * 50;
        tgt.rollBase = arcLeft * -0.10 + rushP * 0.08;
        tgt.orbitAlpha = 0.36;

        if (u < 0.52) {
          seq.activeTargetIdx = 2;
          seq.slashActive = false;
          tgt.rArmRot = 0.94 * clamp01(u / 0.45);
          tgt.lLegRot = Math.sin(u * Math.PI * 4) * 0.24;
          tgt.rLegRot = -Math.sin(u * Math.PI * 4) * 0.22;
        } else if (u < 0.92) {
          const su = clamp01((u - 0.52) / 0.38);
          const sw = easeOutCubic(su);
          tgt.posX = s2.x + Math.sin(sw * Math.PI) * 18;
          tgt.rArmRot = 0.94 - Math.sin(sw * Math.PI) * 2.04;
          tgt.lLegRot = -Math.sin(sw * Math.PI) * 0.32;
          tgt.rLegRot = Math.sin(sw * Math.PI) * 0.28;
          tgt.squint = Math.sin(sw * Math.PI) * 0.42;

          if (lastLoopSlashAct !== 3) {
            lastLoopSlashAct = 3;
            triggerSlashFX('power', 2, -1, 'All Solved! ⚡');
          }
          seq.slashActive = true;
          seq.slashProgress = su * 1.05;
        } else {
          seq.slashActive = false;
          tgt.rArmRot = 0.16;
        }
      } else {
        // PHASE 4: Smooth Return Behind Left Headline Ready to Burst Left -> Right Again!
        const u = (loopT - 9.0) / 1.2;
        const s2 = getStrikePos(2);
        const retP = easeInOutCubic(u);
        const nextStartX = isDesktop ? roamLeftX * 0.85 : -W * 0.25;
        const nextStartY = isDesktop ? roamUpY * 0.28 : roamUpY * 0.65;
        seq.slashActive = false;
        tgt.posX = s2.x * (1 - retP) + nextStartX * retP;
        tgt.posY = s2.y * (1 - retP) + nextStartY * retP - Math.sin(u * Math.PI) * 28;
        tgt.posZ = Math.sin(u * Math.PI) * 25;
        tgt.rollBase = Math.sin(u * Math.PI) * 0.08;
        tgt.rArmRot = 0.45 * retP;
        tgt.lLegRot = Math.sin(u * Math.PI * 2) * 0.20;
        tgt.rLegRot = -Math.sin(u * Math.PI * 2) * 0.18;
        tgt.orbitAlpha = 0.24;
      }
    }

    // Physical Coupling: Arm swings counter-balance left arm, body banks gently, eyes track enemy!
    tgt.lArmRot = -0.58 * tgt.rArmRot + Math.sin(globalTime * 4.2) * 0.08;
    const prevX = cur.posX;
    const prevY = cur.posY;

    cur.posX = damp(cur.posX, tgt.posX, followSpeed, dt);
    cur.posY = damp(cur.posY, tgt.posY, followSpeed, dt);
    cur.posZ = damp(cur.posZ, tgt.posZ, followSpeed * 0.85, dt);
    cur.vx = (cur.posX - prevX) / dt;
    cur.vy = (cur.posY - prevY) / dt;

    // Gentle upright velocity-coupled banking (zero spinning/flipping!)
    const speedMag = Math.hypot(cur.vx, cur.vy);
    const velLean = Math.max(-0.10, Math.min(0.10, cur.vx * 0.00022));
    cur.rollBase = damp(cur.rollBase, tgt.rollBase + velLean, 10, dt);
    cur.flipAngle = 0;
    cur.yaw = 0;
    cur.pitch = 0;
    cur.scaleX = damp(cur.scaleX, tgt.scaleX, 10, dt);
    cur.scaleY = damp(cur.scaleY, tgt.scaleY, 10, dt);
    cur.alpha = damp(cur.alpha, tgt.alpha, 10, dt);
    cur.rArmRot = damp(cur.rArmRot, tgt.rArmRot, 14, dt);
    cur.lArmRot = damp(cur.lArmRot, tgt.lArmRot, 12, dt);
    cur.lLegRot = damp(cur.lLegRot, tgt.lLegRot + Math.max(-0.10, Math.min(0.10, cur.vy * 0.0002)), 12, dt);
    cur.rLegRot = damp(cur.rLegRot, tgt.rLegRot - Math.max(-0.10, Math.min(0.10, cur.vy * 0.0002)), 12, dt);
    cur.squint = damp(cur.squint, tgt.squint, 14, dt);
    cur.orbitAlpha = damp(cur.orbitAlpha, tgt.orbitAlpha, 6, dt);

    // Physical wind drag on headband ribbon + smooth head/eye aim toward targeted Enemy!
    const activeEnemy = waveEnemies[seq.activeTargetIdx];
    const pivotCharXPreview = anchorX + cur.posX;
    const pivotCharYPreview = anchorY + cur.posY;
    if (activeEnemy && activeEnemy.state === 'active') {
      const ec = getEnemyCoords(activeEnemy);
      const dx = ec.x - pivotCharXPreview;
      const dy = ec.y - pivotCharYPreview;
      const aimX = Math.max(-0.95, Math.min(0.95, dx / (W * 0.25)));
      const aimY = Math.max(-0.65, Math.min(0.65, dy / (H * 0.25)));
      cur.gazeX = damp(cur.gazeX, aimX, 9, dt);
      cur.gazeY = damp(cur.gazeY, aimY, 9, dt);
      cur.headRot = damp(cur.headRot, aimX * 0.12, 8, dt);
    } else {
      cur.gazeX = damp(cur.gazeX, Math.sin(globalTime * 1.4) * 0.45 + cursorNorm.x * 0.45, 7, dt);
      cur.gazeY = damp(cur.gazeY, Math.cos(globalTime * 1.1) * 0.18 + cursorNorm.y * 0.30, 7, dt);
      cur.headRot = damp(cur.headRot, cursorNorm.x * 0.08 + velLean * 0.4, 7, dt);
    }
    const targetRibbon = Math.max(-0.35, Math.min(0.50, cur.vx * 0.0005 + Math.sin(globalTime * 7.5) * (0.12 + Math.min(0.16, speedMag * 0.00025))));
    cur.ribbonRot = damp(cur.ribbonRot, targetRibbon, 11, dt);

    const bodyRot = cur.rollBase;

    // Gentle Z-depth scale with zero CSS tilt blur
    const perspScale = Math.max(0.72, Math.min(1.10, focalDist / Math.max(300, focalDist - cur.posZ)));
    const spriteSize = baseSpriteSize * perspScale;
    if (canvas.style.transform) canvas.style.transform = '';

    const pivotCharX = anchorX + cur.posX;
    const pivotCharY = anchorY + cur.posY;

    // Subtle soft ambient shadow below Tuttu above the wave
    const floorY = Math.min(H - 175, anchorY + baseSpriteSize * 0.48);
    const heightAboveFloor = Math.max(20, floorY - pivotCharY);
    const shadowAlpha = Math.max(0.03, Math.min(0.18, 0.20 - heightAboveFloor / (H * 1.2)));
    const shadowW = spriteSize * 0.28;
    ctx.save();
    const shadowGrad = ctx.createRadialGradient(pivotCharX, floorY, 2, pivotCharX, floorY, shadowW);
    shadowGrad.addColorStop(0, `rgba(6, 78, 59, ${shadowAlpha})`);
    shadowGrad.addColorStop(1, 'rgba(6, 78, 59, 0)');
    ctx.fillStyle = shadowGrad;
    ctx.beginPath();
    ctx.ellipse(pivotCharX, floorY, shadowW, shadowW * 0.24, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    // Emit wind trails continuously from real physical speed
    if (speedMag > 95 || Math.abs(cur.flipAngle) > 0.3) {
      emitMotionTrail(pivotCharX, pivotCharY, cur.vx * dt, cur.vy * dt, 0.45);
    }

    // Draw wind streaks behind Tuttu
    for (let i = windStreaks.length - 1; i >= 0; i--) {
      const ws = windStreaks[i];
      ws.x += ws.vx;
      ws.y += ws.vy;
      ws.alpha -= 0.036;
      if (ws.alpha <= 0) {
        windStreaks.splice(i, 1);
        continue;
      }
      ctx.save();
      ctx.strokeStyle = `rgba(34, 197, 94, ${ws.alpha})`;
      ctx.lineWidth = 2.3;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(ws.x, ws.y);
      ctx.lineTo(ws.x + ws.vx * 3.8, ws.y + ws.vy * 3.8);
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

    // Back-half of 3D orbital energy helix (drawn BEHIND Tuttu!)
    draw3DOrbitHelix(pivotCharX, pivotCharY, spriteSize * 0.46, cur.pitch, globalTime * 4, bodyRot * 0.35, cur.orbitAlpha, 'back');

    // Draw Question-Monster Enemies behind Tuttu when he surges close
    if (cur.posZ >= 35) {
      waveEnemies.forEach((en, idx) => drawQuestionEnemy(en, idx === seq.activeTargetIdx));
    }

    // RENDER UNIFIED ANATOMICALLY-LOCKED 7-PART RIGGED MATHS TUTTU (Zero detached limbs!)
    if (rigReady) {
      ctx.save();
      ctx.globalAlpha = cur.alpha;

      ctx.translate(pivotCharX, pivotCharY);
      ctx.rotate(bodyRot);
      // Mirror horizontally (-cur.scaleX) so Tuttu faces RIGHT and marches Left -> Right!
      ctx.scale(-cur.scaleX, cur.scaleY);
      ctx.translate(-spriteSize * 0.52, -spriteSize * 0.52);

      // Layer 1 (Back): Headband Ribbons pinned to head neck/knot
      ctx.save();
      ctx.translate(0.515 * spriteSize, 0.435 * spriteSize);
      ctx.rotate(cur.headRot);
      ctx.translate(-0.515 * spriteSize, -0.435 * spriteSize);
      drawRotatedPart(rigImgs.ribbon, spriteSize, 0.655, 0.220, cur.ribbonRot);
      ctx.restore();

      // Layer 2: Left Balancing Arm pinned cleanly inside left shoulder socket
      drawRotatedPart(rigImgs.lArm, spriteSize, 0.648, 0.465, cur.lArmRot);

      // Layer 3: Clean Rebuilt Left & Right Legs pinned cleanly inside hip sockets under tunic!
      drawRotatedPart(rigImgs.rLeg, spriteSize, 0.619, 0.627, cur.rLegRot);
      drawRotatedPart(rigImgs.lLeg, spriteSize, 0.500, 0.631, cur.lLegRot);

      // Layer 4: Core Torso + Repaired Green-Trimmed Skirt (overlaps hip caps seamlessly!)
      ctx.drawImage(rigImgs.body, 0, 0, spriteSize, spriteSize);

      // Layer 5: Head + Live Enemy-Tracking Eyes + Natural Blinking Eyelids
      ctx.save();
      ctx.translate(0.515 * spriteSize, 0.435 * spriteSize);
      ctx.rotate(cur.headRot);
      ctx.translate(-0.515 * spriteSize, -0.435 * spriteSize);
      ctx.drawImage(rigImgs.head, 0, 0, spriteSize, spriteSize);
      drawAnimatedEyes(spriteSize, -cur.gazeX, cur.gazeY, blinkAmt, cur.squint);
      ctx.restore();

      // Layer 6 (Front): Right Sword Arm + Glowing Emerald Ruler-Sword pinned in right shoulder!
      drawRotatedPart(rigImgs.rArm, spriteSize, 0.392, 0.448, cur.rArmRot);

      ctx.restore();
    }

    // Draw Question-Monster Enemies & Solved Answers cleanly in foreground when Tuttu orbits back
    if (cur.posZ < 35) {
      waveEnemies.forEach((en, idx) => drawQuestionEnemy(en, idx === seq.activeTargetIdx));
    }

    // Front-half of 3D orbital energy helix (drawn IN FRONT OF Tuttu!)
    draw3DOrbitHelix(pivotCharX, pivotCharY, spriteSize * 0.46, cur.pitch, globalTime * 4, bodyRot * 0.35, cur.orbitAlpha, 'front');

    // "Hi! I'm Maths Tuttu!" / Battle Speech Callout Bubble
    if (seq.calloutTimer > 0 && seq.calloutText) {
      const bubbleAlpha = Math.min(1, seq.calloutTimer * 3.5);
      drawTuttuSpeechBubble(pivotCharX, pivotCharY - spriteSize * 0.44, seq.calloutText, bubbleAlpha);
    }

    // SYNCHRONIZED Sword Swing Crescent Arc + Round Impact Shockwave Ring + Direct Enemy Slice!
    if (seq.slashActive) {
      const targetEnemy = waveEnemies[seq.activeTargetIdx];
      const ec = targetEnemy ? getEnemyCoords(targetEnemy) : { x: pivotCharX + strikeReach, y: pivotCharY };
      if (seq.slashProgress >= 0.38 && !seq.slicedCurrentEnemy && targetEnemy) {
        seq.slicedCurrentEnemy = true;
        targetEnemy.state = 'sliced';
        targetEnemy.splitP = 0;
        spawnSparkBurst(ec.x, ec.y, 40);
        // Round impact shockwave rings bursting directly at exact blade-enemy contact point!
        lockRings.push({ x: ec.x, y: ec.y, r: 8, maxR: baseSpriteSize * 0.30, alpha: 0.95 });
        lockRings.push({ x: ec.x, y: ec.y, r: 4, maxR: baseSpriteSize * 0.18, alpha: 0.90 });
      }
      drawCrescentKatanaArc(seq.slashProgress, pivotCharX + spriteSize * 0.04, pivotCharY, spriteSize, seq.slashStyle, -1);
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
      if (!SIMMATHS_IS_MOBILE()) {
        ctx.shadowColor = s.color;
        ctx.shadowBlur = 8;
      }
      ctx.fillStyle = s.color;
      ctx.beginPath();
      ctx.arc(s.x, s.y, s.size, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
  }

  observeViewportActive(heroSection || canvas, (active) => {
    tuttuHeroActive = active;
    if (tuttuHeroActive && !tuttuHeroRaf) {
      lastFrameMs = performance.now();
      tuttuHeroRaf = requestAnimationFrame(frame);
    }
  });
}

// Cinematic Flowing Scroll Progress & Story Step Sequencer


// --- js\modules\ai-math-lab.js ---
/**
 * SIMMATHS Interactive AI Math Lab (Trig, Algebra, Vedic) & 3D Polyhedra
 */
function initAiMathLab() {
  const labTabs = document.querySelectorAll('.math-lab-tab');
  const labPanels = document.querySelectorAll('.math-lab-panel');

  if (!labTabs.length) return;

  const redrawTrig = initTrigLab();
  const redrawAlgebra = initAlgebraLab();
  initVedicLab();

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

      // Redraw newly revealed canvas immediately after layout (fixes 0x0 blank Algebra/Trig tab canvas!)
      requestAnimationFrame(() => {
        if (target === 'algebra' && typeof redrawAlgebra === 'function') redrawAlgebra();
        if (target === 'trig' && typeof redrawTrig === 'function') redrawTrig();
      });
    });
  });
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

    if (isAutoPlaying && trigInView) {
      angleDeg = (angleDeg + 0.6) % 360;
      if (slider) slider.value = Math.round(angleDeg);
      trigRafId = requestAnimationFrame(draw);
    } else {
      trigRafId = 0;
    }
  }

  let trigInView = false;
  let trigRafId = 0;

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
      if (isAutoPlaying && trigInView && !trigRafId) draw();
    });
  }

  draw();
  observeViewportActive(document.getElementById('lab-trig') || canvas, (active) => {
    trigInView = active;
    if (trigInView && isAutoPlaying && !trigRafId) {
      trigRafId = requestAnimationFrame(draw);
    }
  });
  return draw;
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
  window.addEventListener('resize', renderParabola);
  if (typeof ResizeObserver !== 'undefined') {
    new ResizeObserver(renderParabola).observe(canvas);
  }

  renderParabola();
  return renderParabola;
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

function initInteractive3DObjects() {
  const canvas = document.getElementById('interactive-3d-canvas');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  const phi = (1 + Math.sqrt(5)) / 2;
  const SOLIDS = {
    icosahedron: {
      meta: 'V: 12 • E: 30 • F: 20',
      verts: [
        [-1, phi, 0], [1, phi, 0], [-1, -phi, 0], [1, -phi, 0],
        [0, -1, phi], [0, 1, phi], [0, -1, -phi], [0, 1, -phi],
        [phi, 0, -1], [phi, 0, 1], [-phi, 0, -1], [-phi, 0, 1]
      ].map(([x, y, z]) => {
        const l = Math.hypot(x, y, z);
        return [x / l, y / l, z / l];
      }),
      faces: [
        [0, 11, 5], [0, 5, 1], [0, 1, 7], [0, 7, 10], [0, 10, 11],
        [1, 5, 9], [5, 11, 4], [11, 10, 2], [10, 7, 6], [7, 1, 8],
        [3, 9, 4], [3, 4, 2], [3, 2, 6], [3, 6, 8], [3, 8, 9],
        [4, 9, 5], [2, 4, 11], [6, 2, 10], [8, 6, 7], [9, 8, 1]
      ]
    },
    cube: {
      meta: 'V: 8 • E: 12 • F: 6',
      verts: [
        [-1, -1, -1], [1, -1, -1], [1, 1, -1], [-1, 1, -1],
        [-1, -1, 1], [1, -1, 1], [1, 1, 1], [-1, 1, 1]
      ].map(([x, y, z]) => [x * 0.62, y * 0.62, z * 0.62]),
      faces: [
        [0, 1, 2, 3], [4, 5, 6, 7], [0, 1, 5, 4],
        [2, 3, 7, 6], [1, 2, 6, 5], [0, 3, 7, 4]
      ]
    },
    octahedron: {
      meta: 'V: 6 • E: 12 • F: 8',
      verts: [
        [0, 1.05, 0], [0, -1.05, 0], [1.05, 0, 0],
        [-1.05, 0, 0], [0, 0, 1.05], [0, 0, -1.05]
      ],
      faces: [
        [0, 2, 4], [0, 4, 3], [0, 3, 5], [0, 5, 2],
        [1, 4, 2], [1, 3, 4], [1, 5, 3], [1, 2, 5]
      ]
    },
    pyramid: {
      meta: 'V: 4 • E: 6 • F: 4',
      verts: [
        [0, 1.05, 0],
        [-0.95, -0.62, 0.55],
        [0.95, -0.62, 0.55],
        [0, -0.62, -1.05]
      ],
      faces: [
        [0, 1, 2], [0, 2, 3], [0, 3, 1], [1, 3, 2]
      ]
    }
  };

  let currentKey = 'icosahedron';
  let rotX = 0.42;
  let rotY = 0.65;
  let velX = 0.0025;
  let velY = 0.008;
  let dragging = false;
  let lastPx = 0;
  let lastPy = 0;
  let lastScrollY = window.scrollY || 0;

  const resizeCanvas = () => {
    const dpr = Math.min(window.devicePixelRatio || 1, SIMMATHS_IS_MOBILE() ? 1.5 : 2);
    const rect = canvas.getBoundingClientRect();
    const w = Math.max(240, Math.round(rect.width));
    const h = Math.max(200, Math.round(rect.height));
    if (canvas.width !== w * dpr || canvas.height !== h * dpr) {
      canvas.width = w * dpr;
      canvas.height = h * dpr;
    }
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  };
  resizeCanvas();
  window.addEventListener('resize', resizeCanvas);

  // Selector Pills
  const readout = document.getElementById('solid-readout');
  const shapeBtns = document.querySelectorAll('.solid-shape-btn[data-solid]');
  shapeBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      const key = btn.getAttribute('data-solid');
      if (!SOLIDS[key]) return;
      currentKey = key;
      velY += 0.06;
      velX += 0.02;

      shapeBtns.forEach((b) => {
        const active = b === btn;
        b.className = active
          ? 'solid-shape-btn px-3.5 py-1.5 rounded-full text-xs font-extrabold bg-emerald-600 text-white shadow-sm'
          : 'solid-shape-btn px-3.5 py-1.5 rounded-full text-xs font-extrabold bg-emerald-50 text-emerald-800 border border-emerald-200 hover:bg-emerald-100';
      });
      if (readout) {
        readout.innerHTML = `<span>${SOLIDS[key].meta}</span><span class="text-slate-400">|</span><span class="text-slate-500">Euler V - E + F = 2</span>`;
      }
    });
  });

  // Pointer 360° Drag Controls
  canvas.addEventListener('pointerdown', (e) => {
    dragging = true;
    lastPx = e.clientX;
    lastPy = e.clientY;
    if (canvas.setPointerCapture) {
      try { canvas.setPointerCapture(e.pointerId); } catch (_) {}
    }
  });

  canvas.addEventListener('pointermove', (e) => {
    if (!dragging) return;
    const dx = e.clientX - lastPx;
    const dy = e.clientY - lastPy;
    lastPx = e.clientX;
    lastPy = e.clientY;
    velY = dx * 0.014;
    velX = dy * 0.014;
    rotY += velY;
    rotX += velX;
  });

  const endDrag = (e) => {
    dragging = false;
    if (e && canvas.releasePointerCapture) {
      try { canvas.releasePointerCapture(e.pointerId); } catch (_) {}
    }
  };
  canvas.addEventListener('pointerup', endDrag);
  canvas.addEventListener('pointercancel', endDrag);

  // Page Scroll Reactivity
  window.addEventListener('scroll', () => {
    const sy = window.scrollY || 0;
    const delta = sy - lastScrollY;
    lastScrollY = sy;
    velY += Math.max(-0.08, Math.min(0.08, delta * 0.0009));
    velX += Math.max(-0.04, Math.min(0.04, delta * 0.00035));
  }, { passive: true });

  let solidActive = false;
  let solidRafId = 0;
  let lastSolidMs = performance.now();

  const renderLoop = (now) => {
    solidRafId = 0;
    if (!solidActive) return;
    const curMs = now || performance.now();
    const dt = Math.min(0.05, Math.max(0.008, (curMs - lastSolidMs) / 1000));
    lastSolidMs = curMs;
    const stepScale = dt * 60;
    const rect = canvas.getBoundingClientRect();
    const w = rect.width || 320;
    const h = rect.height || 260;

    if (!dragging) {
      rotY += velY * stepScale;
      rotX += velX * stepScale;
      const decay = Math.pow(0.94, stepScale);
      velY = velY * decay + 0.0055 * (1 - decay);
      velX = velX * decay + 0.0018 * (1 - decay);
    }

    ctx.clearRect(0, 0, w, h);

    // Subtle soft ambient radial aura under solid
    const cx = w * 0.5;
    const cy = h * 0.5;
    const radius = Math.min(w, h) * 0.34;

    const glow = ctx.createRadialGradient(cx, cy, 4, cx, cy, radius * 1.45);
    glow.addColorStop(0, 'rgba(74, 222, 128, 0.22)');
    glow.addColorStop(0.6, 'rgba(16, 185, 129, 0.06)');
    glow.addColorStop(1, 'rgba(255, 255, 255, 0)');
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(cx, cy, radius * 1.45, 0, Math.PI * 2);
    ctx.fill();

    const solid = SOLIDS[currentKey];
    const cosY = Math.cos(rotY);
    const sinY = Math.sin(rotY);
    const cosX = Math.cos(rotX);
    const sinX = Math.sin(rotX);

    const projected = solid.verts.map(([vx, vy, vz]) => {
      const x1 = vx * cosY - vz * sinY;
      const z1 = vx * sinY + vz * cosY;
      const y2 = vy * cosX - z1 * sinX;
      const z2 = vy * sinX + z1 * cosX;
      const perspective = 3.2 / (3.2 - z2);
      return {
        x: cx + x1 * radius * perspective,
        y: cy + y2 * radius * perspective,
        z: z2
      };
    });

    // Painter depth sort faces back-to-front
    const sortedFaces = solid.faces.map((idxs, faceIdx) => {
      const avgZ = idxs.reduce((sum, idx) => sum + projected[idx].z, 0) / idxs.length;
      return { idxs, avgZ, faceIdx };
    }).sort((a, b) => a.avgZ - b.avgZ);

    sortedFaces.forEach(({ idxs, avgZ, faceIdx }) => {
      const shade = Math.max(0.14, Math.min(0.82, (avgZ + 1.1) * 0.38));
      const hueShift = faceIdx % 2 === 0;
      ctx.beginPath();
      idxs.forEach((idx, i) => {
        const pt = projected[idx];
        if (i === 0) ctx.moveTo(pt.x, pt.y);
        else ctx.lineTo(pt.x, pt.y);
      });
      ctx.closePath();

      ctx.fillStyle = hueShift
        ? `rgba(16, 185, 129, ${(0.12 + shade * 0.38).toFixed(2)})`
        : `rgba(74, 222, 128, ${(0.10 + shade * 0.32).toFixed(2)})`;
      ctx.fill();

      ctx.lineWidth = avgZ > 0 ? 1.8 : 1.05;
      ctx.strokeStyle = avgZ > 0
        ? 'rgba(5, 150, 105, 0.88)'
        : 'rgba(16, 185, 129, 0.35)';
      ctx.stroke();
    });

    // Vertex nodes for futuristic geometric sharpness
    projected.forEach((pt) => {
      if (pt.z < -0.5) return;
      ctx.beginPath();
      ctx.arc(pt.x, pt.y, pt.z > 0.2 ? 3.2 : 2.1, 0, Math.PI * 2);
      ctx.fillStyle = pt.z > 0.2 ? '#059669' : 'rgba(16, 185, 129, 0.65)';
      ctx.fill();
    });

    solidRafId = requestAnimationFrame(renderLoop);
  };

  observeViewportActive(document.getElementById('interactive-3d-solids') || canvas, (active) => {
    solidActive = active;
    if (solidActive && !solidRafId) {
      lastSolidMs = performance.now();
      solidRafId = requestAnimationFrame(renderLoop);
    }
  });
}

/* ============================================================================
   4. CONTENT ARRIVES WITH A PIXEL MOSAIC REVEAL
   ============================================================================ */


// --- js\modules\topics-booking.js ---
/**
 * SIMMATHS Topics Filter, Booking Lead API Integration, FAQ & Modals
 */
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
  const honeypotInput = document.getElementById('hp-company-website');
  if (honeypotInput && honeypotInput.value.trim() !== '') {
    // Silent drop for automated spam bots filling hidden fields
    return;
  }

  const nowMs = Date.now();
  if (nowMs - SIMMATHS_WAF.lastBookingMs < 8000) {
    showToast('🛡️ Security Cooldown: Please wait a few seconds before submitting again.', 'warning');
    return;
  }

  const nameInput = document.getElementById('form-name');
  const phoneInput = document.getElementById('form-phone');
  const emailInput = document.getElementById('form-email');
  const userTypeInput = document.getElementById('form-category');
  const topicInput = document.getElementById('form-topic');
  const customTopicInput = document.getElementById('custom-topic-text');
  const preferredTimeInput = document.getElementById('form-time');

  const rawValues = [
    nameInput?.value, phoneInput?.value, emailInput?.value, customTopicInput?.value
  ];
  if (rawValues.some((v) => SIMMATHS_WAF.hasAttackPayload(v))) {
    showToast('🛡️ Blocked by Security Firewall: Invalid characters detected.', 'warning');
    return;
  }

  const name = SIMMATHS_WAF.cleanField(nameInput ? nameInput.value : '', 80);
  const phone = SIMMATHS_WAF.cleanField(phoneInput ? phoneInput.value : '', 20);
  const email = SIMMATHS_WAF.cleanField(emailInput ? emailInput.value : '', 100);
  const userType = SIMMATHS_WAF.cleanField(userTypeInput ? userTypeInput.value : 'School Student / Aspirant', 60);
  let topic = SIMMATHS_WAF.cleanField(topicInput ? topicInput.value : 'Algebra', 80);
  const customTopic = SIMMATHS_WAF.cleanField(customTopicInput ? customTopicInput.value : '', 80);
  const preferredTime = SIMMATHS_WAF.cleanField(preferredTimeInput ? preferredTimeInput.value : 'This Weekend (Morning 10 AM - 12 PM)', 80);

  if (topic === 'Other / Specific Topic' && customTopic) {
    topic = customTopic;
  }

  if (!name || !phone) {
    showToast('⚠️ Please enter your Name and WhatsApp/Phone number.', 'warning');
    if (!name && nameInput) nameInput.focus();
    else if (!phone && phoneInput) phoneInput.focus();
    return;
  }

  const digits = phone.replace(/\D/g, '');
  if (digits.length < 7 || digits.length > 15) {
    showToast('⚠️ Please enter a valid WhatsApp / Phone number.', 'warning');
    if (phoneInput) phoneInput.focus();
    return;
  }

  SIMMATHS_WAF.lastBookingMs = nowMs;

  // Sync enrollment lead asynchronously to the Decoupled SIMMATHS Portal API
  submitPublicEnrollment({
    name,
    phone,
    email,
    userType,
    topic,
    preferredTime,
  }).then((res) => {
    if (res && res.success) {
      showToast('Enrollment saved to SIMMATHS Portal! Opening WhatsApp ticket...', 'info');
    }
  });

  const waNumber = WHATSAPP_HELPLINE;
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
        <div>👤 <strong class="text-white">${SIMMATHS_WAF.escapeHTML(data.name)}</strong> (${SIMMATHS_WAF.escapeHTML(data.phone)})</div>
        <div>🎓 <span class="text-sky-300">${SIMMATHS_WAF.escapeHTML(data.userType)}</span></div>
        <div>🎯 Topic: <span class="text-amber-300 font-bold">${SIMMATHS_WAF.escapeHTML(data.topic)}</span></div>
        <div>⏰ Slot: <span class="text-emerald-300">${SIMMATHS_WAF.escapeHTML(data.preferredTime)}</span></div>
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


async function initLiveSlotCounter() {
  const counterEl = document.getElementById('live-slots-counter');
  if (!counterEl) return;
  const summary = await fetchPublicSummary();
  const availableSlots = (summary && typeof summary.slotsLeft === 'number') ? summary.slotsLeft : 3;
  counterEl.textContent = `${availableSlots} Slots Left`;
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


window.toggleMobileNavMenu = toggleMobileNavMenu;


// --- js\main.js ---
/**
 * SIMMATHS Public Website - Clean Modular Entry Point
 */
window.toggleMobileNavMenu = toggleMobileNavMenu;

function bootstrapSimmathsSite() {
  initBrandedIntro();
  initLucideIcons();
  initScrollReveal();
  initPixelRevealContent();
  initCinematicFlow();
  initTuttuSwordCinematicFX();
  initTopicFilter();
  initBookingForm();
  initFaqAccordion();
  initPosterModal();
  initCopyButtons();
  initFloatingCta();
  initLiveSlotCounter();
  initMicroHoverClickFX();

  const bootSecondary = () => {
    initLivingMathWaveCanvas();
    initMathHeroCanvas();
    initAiMathLab();
    initInteractive3DObjects();
    initMultiLayerDepthParallax();
    initCursorReactiveCards();
  };

  if ('requestIdleCallback' in window) {
    requestIdleCallback(bootSecondary, { timeout: 120 });
  } else {
    setTimeout(bootSecondary, 35);
  }
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', bootstrapSimmathsSite);
} else {
  bootstrapSimmathsSite();
}

})();
