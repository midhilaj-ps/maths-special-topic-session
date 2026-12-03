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

export {
  observeViewportActive,
  initLucideIcons,
  initScrollReveal,
  initCursorReactiveCards,
  initPixelRevealContent,
  initMicroHoverClickFX,
  initMultiLayerDepthParallax,
};
