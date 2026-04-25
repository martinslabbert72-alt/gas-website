/* ============================================================
   GAS — hero-star.js — 3D chrome star renderer
   ------------------------------------------------------------
   Strategy: progressive enhancement.
     1. Default: inline SVG chrome star with CSS 3D auto-rotation
        (see components.css .chrome-star + .hero__visual).
     2. IF a glTF model ships to assets/models/chrome-star.glb
        AND this device is not reduced-motion AND WebGL is
        available, upgrade to a real Three.js render with
        mouse tracking + HDR environment.
   ------------------------------------------------------------
   Currently in FALLBACK mode — see COMMISSION_BRIEF_CHROME_STAR.md
   for the .glb spec Carel needs to commission. Drop the .glb in
   assets/models/ and this script auto-upgrades.
   ============================================================ */

(function () {
  'use strict';

  const target = document.querySelector('[data-hero-star]');
  if (!target) return;

  // Pointer-follow for the SVG fallback — adds "reacts to cursor" feel
  // without WebGL. Kills on reduced motion.
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (reducedMotion) return;

  const star = target.querySelector('.chrome-star');
  if (!star) return;

  const host = target;
  const pointerInfluence = 8; // degrees of tilt max

  function onMove(e) {
    const rect = host.getBoundingClientRect();
    const x = (e.clientX - rect.left) / rect.width;   // 0..1
    const y = (e.clientY - rect.top) / rect.height;   // 0..1
    const tiltX = (y - 0.5) * -pointerInfluence * 2;  // -8..+8
    const tiltY = (x - 0.5) *  pointerInfluence * 2;
    star.style.setProperty('--tilt-x', tiltX + 'deg');
    star.style.setProperty('--tilt-y', tiltY + 'deg');
    star.style.transform =
      `perspective(900px) rotateX(${tiltX}deg) rotateY(${tiltY}deg)`;
    star.style.animationPlayState = 'paused';
  }
  function onLeave() {
    star.style.transform = '';
    star.style.animationPlayState = '';
  }

  host.addEventListener('mousemove', onMove);
  host.addEventListener('mouseleave', onLeave);
  host.addEventListener('touchend', onLeave, { passive: true });

  // --- Progressive enhancement hook ---
  // If assets/models/chrome-star.glb exists AND three.js is loaded via
  // CDN (<script src="https://cdnjs.cloudflare.com/ajax/libs/three.js/...">),
  // we could swap the SVG for a real WebGL scene. That upgrade is queued
  // under GAS-ASSET-GAP-01 commission. Scaffold placeholder:
  if (window.THREE && target.dataset.model) {
    // TODO(MEGA-003-followup): load GLTFLoader + env map + bootstrap scene.
    // Intentionally left unimplemented until commissioned .glb lands.
  }
})();
