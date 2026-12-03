/**
 * SIMMATHS Interactive AI Math Lab (Trig, Algebra, Vedic) & 3D Polyhedra
 */
import { SIMMATHS_IS_MOBILE } from '../core/config.js';
import { observeViewportActive } from '../core/viewport.js';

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

export { initAiMathLab, initInteractive3DObjects };
