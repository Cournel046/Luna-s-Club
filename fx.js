(function (global) {
  'use strict';

  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  let skyCanvas, skyCtx, fxCanvas, fxCtx;
  let W = window.innerWidth, H = window.innerHeight;
  let reducedMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // Parallax pointer target
  let ptrX = 0.5, ptrY = 0.5, curX = 0.5, curY = 0.5;

  // Living Sky entities
  const stars = [];
  const motes = [];
  const shootingStars = [];
  let nextShoot = 2.5;
  let zoomiesUntil = 0;

  // Foreground FX entities
  const confetti = [];
  const sparks = [];
  const rings = [];
  const trail = [];

  function init() {
    skyCanvas = document.getElementById('sky-canvas');
    fxCanvas = document.getElementById('fx-canvas');
    if (!skyCanvas || !fxCanvas) return;
    skyCtx = skyCanvas.getContext('2d');
    fxCtx = fxCanvas.getContext('2d');

    resize();
    window.addEventListener('resize', resize);

    // Generate 135 multi-depth stars
    stars.length = 0;
    for (let i = 0; i < 135; i++) {
      const layer = Math.random();
      stars.push({
        x: Math.random(),
        y: Math.random(),
        r: 0.7 + layer * 1.9,
        depth: 0.4 + layer * 1.4,
        phase: Math.random() * Math.PI * 2,
        speed: 0.9 + Math.random() * 2.2,
        tint: i % 9 === 0 ? '#ffe599' : i % 11 === 0 ? '#ffc2dc' : '#ffffff'
      });
    }

    // Generate 28 gentle floating ambient stardust motes
    motes.length = 0;
    for (let i = 0; i < 28; i++) {
      motes.push({
        x: Math.random() * W,
        y: Math.random() * H,
        r: 1.5 + Math.random() * 3.2,
        vx: (Math.random() - 0.5) * 14,
        vy: -8 - Math.random() * 14,
        a: 0.14 + Math.random() * 0.25,
        hue: i % 2 === 0 ? '#ffe27a' : '#ff9cc2'
      });
    }

    // Track pointer for subtle parallax & fairy stardust cursor trail
    let lastTrail = 0;
    window.addEventListener('pointermove', (e) => {
      ptrX = e.clientX / Math.max(1, W);
      ptrY = e.clientY / Math.max(1, H);
      if (reducedMotion || e.pointerType === 'touch') return;
      const now = performance.now();
      if (now - lastTrail > 26) {
        lastTrail = now;
        spawnTrailSpark(e.clientX, e.clientY);
      }
    }, { passive: true });

    let lastTime = performance.now();
    function loop(now) {
      const dt = Math.min(0.05, (now - lastTime) / 1000 || 0.016);
      lastTime = now;
      drawSky(dt, now / 1000);
      drawFX(dt);
      requestAnimationFrame(loop);
    }
    requestAnimationFrame(loop);
  }

  function resize() {
    W = window.innerWidth;
    H = window.innerHeight;
    [skyCanvas, fxCanvas].forEach(c => {
      if (!c) return;
      c.width = Math.floor(W * dpr);
      c.height = Math.floor(H * dpr);
      c.style.width = W + 'px';
      c.style.height = H + 'px';
    });
    if (skyCtx) skyCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
    if (fxCtx) fxCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  const NEON_SHOOT = ['rgba(0, 240, 255,', 'rgba(255, 78, 198,', 'rgba(255, 232, 102,', 'rgba(180, 120, 255,'];

  function spawnShootingStar(neon = false) {
    const startX = W * (neon ? (0.05 + Math.random() * 0.9) : (0.15 + Math.random() * 0.7));
    const startY = H * (neon ? (0.02 + Math.random() * 0.52) : (0.04 + Math.random() * 0.28));
    const angle = (Math.PI * 0.14) + Math.random() * 0.26;
    const speed = (neon ? 740 : 560) + Math.random() * 360;
    shootingStars.push({
      x: startX,
      y: startY,
      vx: Math.cos(angle) * speed * (Math.random() < 0.5 ? 1 : -1),
      vy: Math.sin(angle) * speed,
      life: 1,
      len: (neon ? 105 : 75) + Math.random() * 75,
      rgbaPrefix: neon ? NEON_SHOOT[Math.floor(Math.random() * NEON_SHOOT.length)] : 'rgba(255, 250, 224,',
      width: neon ? 3.2 : 2.2
    });
  }

  function drawSky(dt, t) {
    if (!skyCtx) return;
    skyCtx.clearRect(0, 0, W, H);

    // Smooth parallax interpolation
    curX += (ptrX - curX) * Math.min(1, dt * 3.5);
    curY += (ptrY - curY) * Math.min(1, dt * 3.5);
    const offX = (curX - 0.5) * 24;
    const offY = (curY - 0.5) * 18;

    // 1. Twinkling parallax stars
    for (let i = 0; i < stars.length; i++) {
      const s = stars[i];
      const tw = reducedMotion ? 0.75 : (0.3 + 0.7 * (0.5 + 0.5 * Math.sin(t * s.speed + s.phase)));
      const x = (s.x * W - offX * s.depth + W) % W;
      const y = (s.y * H - offY * s.depth + H) % H;
      skyCtx.globalAlpha = tw;
      skyCtx.fillStyle = s.tint;
      skyCtx.beginPath();
      skyCtx.arc(x, y, s.r * (0.85 + tw * 0.3), 0, Math.PI * 2);
      skyCtx.fill();

      // Occasional 4-point star sparkle on brightest stars
      if (s.r > 2.1 && tw > 0.85) {
        skyCtx.globalAlpha = (tw - 0.85) * 4;
        skyCtx.strokeStyle = s.tint;
        skyCtx.lineWidth = 0.8;
        skyCtx.beginPath();
        skyCtx.moveTo(x - s.r * 3, y); skyCtx.lineTo(x + s.r * 3, y);
        skyCtx.moveTo(x, y - s.r * 3); skyCtx.lineTo(x, y + s.r * 3);
        skyCtx.stroke();
      }
    }

    // 2. Soft floating stardust motes
    if (!reducedMotion) {
      for (let i = 0; i < motes.length; i++) {
        const m = motes[i];
        m.x += m.vx * dt;
        m.y += m.vy * dt;
        if (m.y < -15) { m.y = H + 15; m.x = Math.random() * W; }
        if (m.x < -15) m.x = W + 15;
        if (m.x > W + 15) m.x = -15;
        skyCtx.globalAlpha = m.a;
        skyCtx.fillStyle = m.hue;
        skyCtx.beginPath();
        skyCtx.arc(m.x, m.y, m.r, 0, Math.PI * 2);
        skyCtx.fill();
      }

      // 3. Shooting stars (rapid neon meteor shower during 3 AM Zoomies!)
      const isZoomies = performance.now() < zoomiesUntil;
      nextShoot -= dt;
      if (nextShoot <= 0) {
        spawnShootingStar(isZoomies);
        if (isZoomies && Math.random() < 0.55) spawnShootingStar(true);
        nextShoot = isZoomies ? (0.14 + Math.random() * 0.16) : (4.2 + Math.random() * 6.5);
      }
      for (let i = shootingStars.length - 1; i >= 0; i--) {
        const ss = shootingStars[i];
        ss.x += ss.vx * dt;
        ss.y += ss.vy * dt;
        ss.life -= dt * 1.15;
        if (ss.life <= 0) { shootingStars.splice(i, 1); continue; }
        const mag = Math.hypot(ss.vx, ss.vy) || 1;
        const tx = ss.x - (ss.vx / mag) * ss.len;
        const ty = ss.y - (ss.vy / mag) * ss.len;
        const g = skyCtx.createLinearGradient(ss.x, ss.y, tx, ty);
        const pref = ss.rgbaPrefix || 'rgba(255, 250, 224,';
        g.addColorStop(0, pref + ' ' + (ss.life * 0.98).toFixed(2) + ')');
        g.addColorStop(1, pref + ' 0)');
        skyCtx.globalAlpha = 1;
        skyCtx.strokeStyle = g;
        skyCtx.lineWidth = ss.width || 2.2;
        skyCtx.lineCap = 'round';
        skyCtx.beginPath();
        skyCtx.moveTo(ss.x, ss.y);
        skyCtx.lineTo(tx, ty);
        skyCtx.stroke();
      }
    }
    skyCtx.globalAlpha = 1;
  }

  function spawnTrailSpark(x, y) {
    if (trail.length > 48) trail.shift();
    trail.push({
      x: x + (Math.random() - 0.5) * 8,
      y: y + (Math.random() - 0.5) * 8,
      vx: (Math.random() - 0.5) * 26,
      vy: 10 + Math.random() * 24,
      r: 1.8 + Math.random() * 2.4,
      life: 1,
      color: Math.random() < 0.5 ? '#ffe27a' : '#ff9cc2'
    });
  }

  function drawFX(dt) {
    if (!fxCtx) return;
    if (!confetti.length && !sparks.length && !rings.length && !trail.length) {
      fxCtx.clearRect(0, 0, W, H);
      return;
    }
    fxCtx.clearRect(0, 0, W, H);

    // 1. Cursor stardust trail
    for (let i = trail.length - 1; i >= 0; i--) {
      const p = trail[i];
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.life -= dt * 2.1;
      if (p.life <= 0) { trail.splice(i, 1); continue; }
      fxCtx.globalAlpha = p.life * 0.85;
      fxCtx.fillStyle = p.color;
      fxCtx.beginPath();
      fxCtx.arc(p.x, p.y, p.r * p.life, 0, Math.PI * 2);
      fxCtx.fill();
    }

    // 2. Expanding magic shockwave rings
    for (let i = rings.length - 1; i >= 0; i--) {
      const r = rings[i];
      r.rad += (r.maxRad - r.rad) * Math.min(1, dt * 8);
      r.life -= dt * 2.1;
      if (r.life <= 0) { rings.splice(i, 1); continue; }
      fxCtx.globalAlpha = r.life * 0.85;
      fxCtx.strokeStyle = r.color;
      fxCtx.lineWidth = 3 * r.life;
      fxCtx.beginPath();
      fxCtx.arc(r.x, r.y, r.rad, 0, Math.PI * 2);
      fxCtx.stroke();
    }

    // 3. Firework / magic sparks
    for (let i = sparks.length - 1; i >= 0; i--) {
      const s = sparks[i];
      s.px = s.x; s.py = s.y;
      s.x += s.vx * dt;
      s.y += s.vy * dt;
      s.vy += s.grav * dt;
      s.vx *= 0.965;
      s.vy *= 0.965;
      s.life -= dt * s.decay;
      if (s.life <= 0) { sparks.splice(i, 1); continue; }
      fxCtx.globalAlpha = Math.max(0, s.life);
      fxCtx.strokeStyle = s.color;
      fxCtx.lineWidth = s.size * s.life;
      fxCtx.lineCap = 'round';
      fxCtx.beginPath();
      fxCtx.moveTo(s.px, s.py);
      fxCtx.lineTo(s.x, s.y);
      fxCtx.stroke();
    }

    // 4. 3D Tumbling Confetti Ribbons
    for (let i = confetti.length - 1; i >= 0; i--) {
      const c = confetti[i];
      c.x += c.vx * dt + Math.sin(c.wobble) * 32 * dt;
      c.y += c.vy * dt;
      c.vy += 310 * dt;
      c.vx *= 0.988;
      c.wobble += dt * c.wobbleSpd;
      c.rot += c.vrot * dt;
      c.tilt += c.vtilt * dt;
      c.life -= dt * c.decay;
      if (c.life <= 0 || c.y > H + 40) { confetti.splice(i, 1); continue; }

      fxCtx.save();
      fxCtx.globalAlpha = Math.min(1, c.life * 1.4);
      fxCtx.translate(c.x, c.y);
      fxCtx.rotate(c.rot);
      const scaleY = Math.cos(c.tilt);
      fxCtx.scale(1, Math.abs(scaleY) < 0.15 ? 0.15 : scaleY);
      fxCtx.fillStyle = c.color;
      if (c.shape === 'circle') {
        fxCtx.beginPath();
        fxCtx.arc(0, 0, c.w * 0.48, 0, Math.PI * 2);
        fxCtx.fill();
      } else {
        fxCtx.fillRect(-c.w / 2, -c.h / 2, c.w, c.h);
      }
      fxCtx.restore();
    }
    fxCtx.globalAlpha = 1;
  }

  // ---- Public Particle Emitters ----
  const PALETTE = ['#ff7ab6', '#ffe27a', '#8ae3ff', '#c79eff', '#7be8a5', '#ffffff', '#ff9e68'];

  function launchConfetti(count = 110, x = null, y = null, spread = 1) {
    const cx = x !== null ? x : W * 0.5;
    const cy = y !== null ? y : H * 0.42;
    for (let i = 0; i < count; i++) {
      const ang = -Math.PI / 2 + (Math.random() - 0.5) * Math.PI * 1.45 * spread;
      const spd = 220 + Math.random() * 520;
      confetti.push({
        x: cx + (Math.random() - 0.5) * 60,
        y: cy + (Math.random() - 0.5) * 30,
        vx: Math.cos(ang) * spd,
        vy: Math.sin(ang) * spd - 90,
        w: 7 + Math.random() * 7,
        h: 5 + Math.random() * 7,
        rot: Math.random() * Math.PI * 2,
        vrot: (Math.random() - 0.5) * 9,
        tilt: Math.random() * Math.PI,
        vtilt: 5 + Math.random() * 7,
        wobble: Math.random() * Math.PI * 2,
        wobbleSpd: 3 + Math.random() * 4,
        color: PALETTE[i % PALETTE.length],
        shape: i % 5 === 0 ? 'circle' : 'rect',
        life: 1,
        decay: 0.28 + Math.random() * 0.28
      });
    }
  }

  function fireworkBurst(x = null, y = null, count = 48) {
    const cx = x !== null ? x : W * (0.2 + Math.random() * 0.6);
    const cy = y !== null ? y : H * (0.18 + Math.random() * 0.34);
    const baseColor = PALETTE[Math.floor(Math.random() * PALETTE.length)];
    rings.push({ x: cx, y: cy, rad: 8, maxRad: 95, life: 0.9, color: baseColor });

    for (let i = 0; i < count; i++) {
      const ang = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.16;
      const spd = 110 + Math.random() * 290;
      sparks.push({
        x: cx, y: cy, px: cx, py: cy,
        vx: Math.cos(ang) * spd,
        vy: Math.sin(ang) * spd,
        grav: 185,
        size: 2.2 + Math.random() * 2.4,
        color: i % 3 === 0 ? '#ffffff' : (i % 2 === 0 ? baseColor : '#ffe27a'),
        life: 1,
        decay: 0.95 + Math.random() * 0.55
      });
    }
  }

  function sparkleRing(x, y, color = '#ffe27a', count = 18) {
    rings.push({ x, y, rad: 6, maxRad: 68, life: 0.95, color });
    for (let i = 0; i < count; i++) {
      const ang = (Math.PI * 2 * i) / count + Math.random() * 0.2;
      const spd = 75 + Math.random() * 145;
      sparks.push({
        x, y, px: x, py: y,
        vx: Math.cos(ang) * spd,
        vy: Math.sin(ang) * spd,
        grav: 80,
        size: 2 + Math.random() * 1.8,
        color: i % 2 === 0 ? color : '#ff9cc2',
        life: 0.9,
        decay: 1.5 + Math.random() * 0.7
      });
    }
  }

  function partyFireworksShow() {
    launchConfetti(140, W * 0.5, H * 0.55);
    fireworkBurst(W * 0.24, H * 0.24, 46);
    setTimeout(() => fireworkBurst(W * 0.76, H * 0.22, 46), 240);
    setTimeout(() => {
      fireworkBurst(W * 0.5, H * 0.18, 56);
      launchConfetti(85, W * 0.2, H * 0.6);
      launchConfetti(85, W * 0.8, H * 0.6);
    }, 520);
    setTimeout(() => fireworkBurst(W * 0.32, H * 0.3, 42), 860);
    setTimeout(() => fireworkBurst(W * 0.68, H * 0.28, 42), 1120);
  }

  function startZoomiesMode(durationMs = 7600) {
    zoomiesUntil = performance.now() + durationMs;
    nextShoot = 0;
    for (let i = 0; i < 4; i++) spawnShootingStar(true);
  }

  function stopZoomiesMode() {
    zoomiesUntil = 0;
  }

  global.LunaFX = {
    init,
    launchConfetti,
    fireworkBurst,
    sparkleRing,
    partyFireworksShow,
    startZoomiesMode,
    stopZoomiesMode
  };
})(window);
