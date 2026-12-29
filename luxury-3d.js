/* ==========================================================================
   VOCABAI ATELIER — LIGHTWEIGHT 3D INTERACTIVE ENGINE
   - High-DPI Canvas 3D Orbital Rings & Champagne Light Motes
   - Multi-plane Cursor Parallax for 3D Hero Sculpture
   - GPU Specular Tilt Engine for Cards & Hero Showcase
   - Mobile Horizontal Nav Sync & Section Title Sync
   ========================================================================== */
(function () {
  'use strict';

  const prefersReducedMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const isTouchOnly = window.matchMedia && window.matchMedia('(pointer: coarse)').matches;

  /* ------------------------------------------------------------------------
     1. MIRROR DESKTOP NAV BUTTONS INTO MOBILE HORIZONTAL STRIP
     Note: Clicking a mirror button triggers the real .nav-tab button so all
     existing app.js bindings remain the single source of truth.
     ------------------------------------------------------------------------ */
  function setupMobileNavMirror() {
    const mirror = document.getElementById('mobile-nav-mirror');
    const desktopTabs = document.querySelectorAll('.atelier-rail .nav-tab');
    if (!mirror || desktopTabs.length === 0) return;

    mirror.innerHTML = '';
    desktopTabs.forEach((srcBtn) => {
      const clone = srcBtn.cloneNode(true);
      clone.removeAttribute('id');
      clone.classList.remove('nav-tab');
      clone.classList.add('nav-tab-mirror', 'nav-tab-mobile');
      clone.dataset.mirrorTab = srcBtn.dataset.tab;
      // Avoid duplicate #nav-notebook-count ID in DOM
      const pill = clone.querySelector('#nav-notebook-count');
      if (pill) {
        pill.removeAttribute('id');
        pill.dataset.mirrorBadge = 'notebook';
      }
      clone.addEventListener('click', () => {
        srcBtn.click();
        syncActiveState();
      });
      mirror.appendChild(clone);
    });

    // Keep mobile quick-action triggers wired to desktop modal buttons
    const mobileAi = document.getElementById('btn-mobile-ai');
    const desktopAi = document.getElementById('btn-open-ai-settings');
    if (mobileAi && desktopAi) {
      mobileAi.addEventListener('click', () => desktopAi.click());
    }

    const mobileAuth = document.getElementById('btn-mobile-auth');
    const desktopAuth = document.getElementById('btn-open-auth-modal');
    if (mobileAuth && desktopAuth) {
      mobileAuth.addEventListener('click', () => desktopAuth.click());
    }
  }

  function syncActiveState() {
    const activeDesktop = document.querySelector('.atelier-rail .nav-tab.active');
    const activeTab = activeDesktop ? activeDesktop.dataset.tab : 'dashboard';

    // Update topbar section title
    const titleEl = document.getElementById('active-tab-title');
    if (titleEl && activeDesktop) {
      const label = activeDesktop.querySelector('.nav-label');
      titleEl.textContent = label ? label.textContent.trim() : 'VocabAI Atelier';
    }

    // Mirror active class + notebook count badge
    const realCount = document.getElementById('nav-notebook-count');
    document.querySelectorAll('.nav-tab-mirror').forEach((btn) => {
      const isActive = btn.dataset.mirrorTab === activeTab;
      btn.classList.toggle('active', isActive);
      // Use shared mobile pill look by toggling nav-tab styling via class
      btn.classList.add('nav-tab');
      if (isActive && window.innerWidth < 1080) {
        const scroller = btn.parentElement;
        if (activeTab === 'dashboard' && scroller) {
          scroller.scrollTo({ left: 0, behavior: 'smooth' });
        } else if (btn.scrollIntoView) {
          btn.scrollIntoView({ behavior: 'smooth', inline: 'center', block: 'nearest' });
        }
      }
      const mirrorPill = btn.querySelector('[data-mirror-badge="notebook"]');
      if (mirrorPill && realCount) {
        mirrorPill.textContent = realCount.textContent;
      }
    });
  }

  /* ------------------------------------------------------------------------
     2. HERO JUMP SHORTCUTS ([data-jump-tab])
     ------------------------------------------------------------------------ */
  function setupJumpButtons() {
    document.addEventListener('click', (e) => {
      const jumpBtn = e.target.closest('[data-jump-tab]');
      if (!jumpBtn) return;
      const targetTab = jumpBtn.dataset.jumpTab;
      const navBtn = document.querySelector(`.atelier-rail .nav-tab[data-tab="${targetTab}"]`);
      if (navBtn) {
        navBtn.click();
        window.scrollTo({ top: 0, behavior: 'smooth' });
      }
    });
  }

  /* ------------------------------------------------------------------------
     3. SPECULAR 3D CARD TILT & CURSOR HOTSPOT ENGINE
     ------------------------------------------------------------------------ */
  function setupSpecularTilt() {
    if (prefersReducedMotion || isTouchOnly) return;

    const SELECTOR = '.vocab-card, .tense-card, .atelier-hero';
    let currentEl = null;

    document.addEventListener('pointermove', (e) => {
      const el = e.target.closest(SELECTOR);
      if (currentEl && currentEl !== el) {
        currentEl.style.setProperty('--rx', '0deg');
        currentEl.style.setProperty('--ry', '0deg');
        currentEl.style.removeProperty('--px');
        currentEl.style.removeProperty('--py');
      }
      currentEl = el;
      if (!el) return;

      const rect = el.getBoundingClientRect();
      if (rect.width === 0 || rect.height === 0) return;

      const nx = (e.clientX - rect.left) / rect.width;   // 0..1
      const ny = (e.clientY - rect.top) / rect.height;   // 0..1
      const maxDeg = el.classList.contains('atelier-hero') ? 2.2 : 3.8;

      const rx = ((0.5 - ny) * maxDeg * 2).toFixed(2);
      const ry = ((nx - 0.5) * maxDeg * 2).toFixed(2);

      el.style.setProperty('--rx', `${rx}deg`);
      el.style.setProperty('--ry', `${ry}deg`);
      el.style.setProperty('--mx', `${(nx * 100).toFixed(1)}%`);
      el.style.setProperty('--my', `${(ny * 100).toFixed(1)}%`);

      if (el.classList.contains('atelier-hero')) {
        const px = ((0.5 - nx) * 14).toFixed(1);
        const py = ((0.5 - ny) * 10).toFixed(1);
        el.style.setProperty('--px', `${px}px`);
        el.style.setProperty('--py', `${py}px`);
      }
    }, { passive: true });

    document.addEventListener('pointerleave', () => {
      if (currentEl) {
        currentEl.style.setProperty('--rx', '0deg');
        currentEl.style.setProperty('--ry', '0deg');
        currentEl.style.removeProperty('--px');
        currentEl.style.removeProperty('--py');
        currentEl = null;
      }
    });
  }

  /* ------------------------------------------------------------------------
     4. HIGH-DPI 3D ORBITAL RING & CHAMPAGNE DUST CANVAS
     ------------------------------------------------------------------------ */
  function setupHero3DCanvas() {
    const canvas = document.getElementById('atelier-3d-canvas');
    const hero = document.getElementById('atelier-hero-banner');
    if (!canvas || !hero) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let width = 0;
    let height = 0;
    let dpr = Math.min(window.devicePixelRatio || 1, 2);
    let rafId = null;
    let isVisible = true;
    let targetMx = 0;
    let targetMy = 0;
    let mx = 0;
    let my = 0;
    let t = 0;

    // 32 delicate gold light dust particles in 3D spherical orbit
    const motes = Array.from({ length: 32 }, (_, i) => ({
      angle: (i / 32) * Math.PI * 2 + Math.random() * 0.4,
      radius: 78 + Math.random() * 68,
      yOff: (Math.random() - 0.5) * 90,
      speed: 0.0028 + Math.random() * 0.0045,
      size: 0.9 + Math.random() * 1.4,
      tilt: (Math.random() - 0.5) * 0.7
    }));

    function resize() {
      const rect = canvas.getBoundingClientRect();
      width = Math.max(10, rect.width);
      height = Math.max(10, rect.height);
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }

    function project(x, y, z, cx, cy) {
      const fov = 420;
      const scale = fov / (fov + z);
      return { x: cx + x * scale, y: cy + y * scale, scale, z };
    }

    function drawRing(cx, cy, radiusX, radiusY, rotX, rotY, rotZ, alpha, lineWidth) {
      const segs = 96;
      ctx.beginPath();
      for (let i = 0; i <= segs; i++) {
        const a = (i / segs) * Math.PI * 2;
        let x = Math.cos(a) * radiusX;
        let y = Math.sin(a) * radiusY;
        let z = 0;

        // Rotate Z
        const xz = x * Math.cos(rotZ) - y * Math.sin(rotZ);
        const yz = x * Math.sin(rotZ) + y * Math.cos(rotZ);
        x = xz;
        y = yz;

        // Rotate X
        const yx = y * Math.cos(rotX) - z * Math.sin(rotX);
        const zx = y * Math.sin(rotX) + z * Math.cos(rotX);
        y = yx;
        z = zx;

        // Rotate Y
        const xy = x * Math.cos(rotY) + z * Math.sin(rotY);
        const zy = -x * Math.sin(rotY) + z * Math.cos(rotY);
        x = xy;
        z = zy;

        const p = project(x, y, z, cx, cy);
        if (i === 0) ctx.moveTo(p.x, p.y);
        else ctx.lineTo(p.x, p.y);
      }

      const grad = ctx.createLinearGradient(cx - radiusX, cy - radiusY, cx + radiusX, cy + radiusY);
      grad.addColorStop(0, `rgba(246, 226, 178, ${alpha * 0.95})`);
      grad.addColorStop(0.5, `rgba(212, 175, 104, ${alpha * 0.35})`);
      grad.addColorStop(1, `rgba(170, 128, 56, ${alpha * 0.78})`);

      ctx.strokeStyle = grad;
      ctx.lineWidth = lineWidth;
      ctx.stroke();
    }

    function renderFrame() {
      ctx.clearRect(0, 0, width, height);
      const cx = width * 0.5 + mx * 6;
      const cy = height * 0.5 + my * 4;

      // Ambient warm caustic glow behind crystal
      const glow = ctx.createRadialGradient(cx, cy, 8, cx, cy, Math.min(width, height) * 0.58);
      glow.addColorStop(0, 'rgba(212, 175, 104, 0.16)');
      glow.addColorStop(0.55, 'rgba(168, 128, 58, 0.05)');
      glow.addColorStop(1, 'rgba(9, 10, 13, 0)');
      ctx.fillStyle = glow;
      ctx.fillRect(0, 0, width, height);

      // Subtle precessing 3D elliptical gold rings
      drawRing(cx, cy, 108, 108, 1.12 + my * 0.15, t * 0.25 + mx * 0.25, 0.32, 0.38, 1.0);
      drawRing(cx, cy, 126, 98, 0.78 + my * 0.1, -t * 0.18 + mx * 0.2, -0.48, 0.24, 0.8);

      // Depth-sorted champagne dust motes
      motes.forEach((m) => {
        m.angle += m.speed;
        const rawX = Math.cos(m.angle) * m.radius;
        const rawZ = Math.sin(m.angle) * m.radius;
        const rawY = m.yOff * 0.45 + Math.sin(m.angle * 2 + m.tilt) * 14;
        const p = project(rawX, rawY, rawZ, cx, cy);
        const depthAlpha = Math.max(0.12, Math.min(0.72, (1 - (p.z + 150) / 300) * 0.78));

        ctx.beginPath();
        ctx.arc(p.x, p.y, m.size * p.scale, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(244, 222, 172, ${depthAlpha})`;
        ctx.fill();
      });

      if (!prefersReducedMotion) {
        t += 0.009;
        mx += (targetMx - mx) * 0.06;
        my += (targetMy - my) * 0.06;
      }
    }

    function loop() {
      if (!isVisible || document.hidden) {
        rafId = null;
        return;
      }
      renderFrame();
      if (!prefersReducedMotion) {
        rafId = requestAnimationFrame(loop);
      }
    }

    function startLoop() {
      if (rafId !== null || document.hidden || !isVisible) return;
      rafId = requestAnimationFrame(loop);
    }

    hero.addEventListener('pointermove', (e) => {
      const rect = hero.getBoundingClientRect();
      targetMx = ((e.clientX - rect.left) / rect.width - 0.5) * 2;
      targetMy = ((e.clientY - rect.top) / rect.height - 0.5) * 2;
    }, { passive: true });

    hero.addEventListener('pointerleave', () => {
      targetMx = 0;
      targetMy = 0;
    });

    if ('IntersectionObserver' in window) {
      const io = new IntersectionObserver((entries) => {
        isVisible = entries[0]?.isIntersecting ?? true;
        if (isVisible) startLoop();
      }, { threshold: 0.05 });
      io.observe(hero);
    }

    document.addEventListener('visibilitychange', () => {
      if (!document.hidden && isVisible) startLoop();
    });

    window.addEventListener('resize', () => {
      resize();
      if (prefersReducedMotion) renderFrame();
    }, { passive: true });

    resize();
    renderFrame();
    if (!prefersReducedMotion) startLoop();
  }

  /* ------------------------------------------------------------------------
     BOOT
     ------------------------------------------------------------------------ */
  function initAtelier() {
    setupMobileNavMirror();
    setupJumpButtons();
    setupSpecularTilt();
    setupHero3DCanvas();
    syncActiveState();

    window.addEventListener('vocabai:ui-updated', syncActiveState);

    // Observe notebook count updates cleanly
    const nbCount = document.getElementById('nav-notebook-count');
    if (nbCount && 'MutationObserver' in window) {
      const mo = new MutationObserver(() => {
        document.querySelectorAll('[data-mirror-badge="notebook"]').forEach((el) => {
          el.textContent = nbCount.textContent;
        });
      });
      mo.observe(nbCount, { childList: true, characterData: true, subtree: true });
    }
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initAtelier);
  } else {
    initAtelier();
  }
})();
