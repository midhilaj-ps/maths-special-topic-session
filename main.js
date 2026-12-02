/**
 * SIMMATHS Public Website - Clean Modular Entry Point
 */
import { initBrandedIntro } from './modules/intro-preloader.js';
import {
  initLucideIcons,
  initScrollReveal,
  initPixelRevealContent,
  initCursorReactiveCards,
  initMicroHoverClickFX,
  initMultiLayerDepthParallax,
} from './core/viewport.js';
import { initTuttuSwordCinematicFX } from './modules/tuttu-hero-rig.js';
import {
  initLivingMathWaveCanvas,
  initMathHeroCanvas,
  initCinematicFlow,
} from './modules/hero-canvases.js';
import { initAiMathLab, initInteractive3DObjects } from './modules/ai-math-lab.js';
import {
  initTopicFilter,
  initBookingForm,
  initFaqAccordion,
  initPosterModal,
  initCopyButtons,
  initFloatingCta,
  initLiveSlotCounter,
  toggleMobileNavMenu,
} from './modules/topics-booking.js';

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
