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

export { initBrandedIntro };
