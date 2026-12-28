This file is a merged representation of the entire codebase, combined into a single document by Repomix.

# File Summary

## Purpose
This file contains a packed representation of the entire repository's contents.
It is designed to be easily consumable by AI systems for analysis, code review,
or other automated processes.

## File Format
The content is organized as follows:
1. This summary section
2. Repository information
3. Directory structure
4. Repository files (if enabled)
5. Multiple file entries, each consisting of:
  a. A header with the file path (## File: path/to/file)
  b. The full contents of the file in a code block

## Usage Guidelines
- This file should be treated as read-only. Any changes should be made to the
  original repository files, not this packed version.
- When processing this file, use the file path to distinguish
  between different files in the repository.
- Be aware that this file may contain sensitive information. Handle it with
  the same level of security as you would the original repository.

## Notes
- Some files may have been excluded based on .gitignore rules and Repomix's configuration
- Binary files are not included in this packed representation. Please refer to the Repository Structure section for a complete list of file paths, including binary files
- Files matching patterns in .gitignore are excluded
- Files matching default ignore patterns are excluded
- Files are sorted by Git change count (files with more changes are at the bottom)

# Directory Structure
```
photos/
  bw.jpg
  hearts.jpg
  kitten.jpg
  mouse.jpg
  owner.jpg
  peek.jpg
  pot-peek.webp
  stare.jpg
.nojekyll
app.js
apple-touch-icon.png
bgm.js
favicon.svg
fx.js
icon-192.png
icon-512.png
index.html
luna-rig.js
manifest.json
og-preview.jpg
QA-REPORT.md
README.md
style.css
wardrobe.js
```

# Files

## File: .nojekyll
```

```

## File: app.js
```javascript
(function () {
  'use strict';

  const $ = (s, ctx = document) => ctx.querySelector(s);
  const $$ = (s, ctx = document) => Array.from(ctx.querySelectorAll(s));
  const W = window.LunaWardrobe;
  const A = window.LunaAudio;
  const FX = window.LunaFX;
  const Rig = window.LunaRig;
  const Tw = window.LunaTween;

  if (FX) FX.init();

  // =========================================================================
  // EASY-TO-EDIT CONFIG: Star Captions & Future Real Meow/Purr Recordings
  // =========================================================================
  const STAR_MEMORIES = [
    { i: 'photos/peek.jpg',   t: 'Spotted: one very suspicious cat 👀' },
    { i: 'photos/kitten.jpg', t: 'Tiny paws, huge plans 🐾' },
    { i: 'photos/bw.jpg',     t: 'Her artistic black-and-white era 🎬' },
    { i: 'photos/mouse.jpg',  t: 'The Great Mouse Heist: she has the evidence 🖱️' },
    { i: 'photos/stare.jpg',  t: 'Staring straight into your soul ✨' },
    { i: 'photos/hearts.jpg', t: 'Hearts everywhere, because she is so loved 💗' },
    { i: 'photos/pot-peek.webp', t: 'The tiniest pot guardian in the kingdom 🏺👀 — may every sunbeam find the perfect nap spot ☀️' },
    { i: 'photos/owner.jpg',  t: 'Best Owner Award 🏆 Official snack dispenser, head scratcher and pillow. Luna says: 10/10, would nap on again!' },
    { e: '🐟',                t: 'Wish 9: may the treat bowl never be empty' },
    { e: '🧶',                t: 'Wish 10: endless yarn balls, cardboard boxes, and 3 AM zoomies' },
    { e: '👑',                t: 'Wish 11: one whole year of ruling the house like the queen she is' },
    {
      e: '🌙',
      t: 'You turned a year of ordinary little moments into a whole universe of joy. May every sunbeam find you, every bowl be full, and every nap be perfect. Happy first birthday, little moon.',
      sig: '— Karanvir Ghai'
    }
  ];

  // When ready with real recordings, drop files in `audio/` and uncomment:
  const AUDIO_FILES = {
    meow: null, // e.g. 'audio/meow.mp3'
    purr: null  // e.g. 'audio/purr.mp3'
  };

  // =========================================================================
  // PERSISTENT APP STATE
  // =========================================================================
  const store = {
    get(key, fallback) {
      try {
        const raw = localStorage.getItem(key);
        return raw !== null ? JSON.parse(raw) : fallback;
      } catch { return fallback; }
    },
    set(key, val) {
      try { localStorage.setItem(key, JSON.stringify(val)); } catch {}
    }
  };

  const savedOutfit = store.get('luna_wardrobe_v2', null) || {
    outfit: '', hat: '', face: '', neck: '', prop: '', stage: 'moonlit'
  };

  const state = {
    route: 'club',
    pets: store.get('luna_pets', 0),
    boops: 0,
    outfit: savedOutfit,
    seenStars: store.get('luna_stars', {}),
    activeGame: 'dress',
    activeCat: 'outfit',
    cakePartyEntered: false
  };

  // Microphone capture is a short-lived resource. Keep one session at a time
  // and stop it when the user leaves the cake view or resets the cake.
  let micSession = null;
  let micRequestToken = 0;
  let micRequestPending = false;

  function stopMicCapture() {
    micRequestToken++;
    micRequestPending = false;
    const session = micSession;
    micSession = null;

    if (session) {
      if (session.timeoutId) clearTimeout(session.timeoutId);
      if (session.rafId) cancelAnimationFrame(session.rafId);
      if (session.stream) session.stream.getTracks().forEach(track => track.stop());
      if (session.audioContext && session.audioContext.state !== 'closed') {
        session.audioContext.close().catch(() => {});
      }
    }

    const meterWrap = $('#mic-meter-wrap');
    const meterBar = $('#mic-meter');
    if (meterWrap) meterWrap.hidden = true;
    if (meterBar) meterBar.style.width = '0%';
  }

  const sounds = {};
  function playRealClip(name) {
    const src = AUDIO_FILES[name];
    if (!src) return false;
    if (!sounds[name]) {
      sounds[name] = new Audio(src);
      sounds[name].preload = 'auto';
    }
    try {
      sounds[name].currentTime = 0;
      sounds[name].play().catch(() => {});
      return true;
    } catch { return false; }
  }

  $$('[data-bgm-toggle]').forEach(btn => {
    btn.addEventListener('click', (e) => {
      e.stopPropagation();
      A.toggleBGM();
    });
  });

  // =========================================================================
  // FLOATING HEARTS & PINK-BEAN PAW TAP RIPPLES
  // =========================================================================
  function spawnHearts(x, y, count = 7) {
    const icons = ['❤', '💗', '✨', '🌙'];
    for (let i = 0; i < count; i++) {
      const h = document.createElement('span');
      h.className = 'heart';
      h.textContent = icons[i % icons.length];
      h.style.cssText =
        'left:' + (x - 10) + 'px;top:' + (y - 10) + 'px;' +
        '--x:' + ((Math.random() - 0.5) * 130).toFixed(0) + 'px;' +
        '--r:' + ((Math.random() - 0.5) * 44).toFixed(0) + 'deg;' +
        '--z:' + (16 + Math.random() * 14).toFixed(0) + 'px;' +
        'animation-delay:' + (i * 0.04) + 's';
      document.body.appendChild(h);
      setTimeout(() => h.remove(), 1500);
    }
  }

  const PAW_TAP_SVG =
    '<svg viewBox="0 0 32 32" width="28" height="28">' +
    '<circle cx="16" cy="19" r="8.5" fill="#fff" opacity=".9"/>' +
    '<circle cx="9.2" cy="11" r="3.8" fill="#fff" opacity=".9"/>' +
    '<circle cx="16" cy="8.2" r="4.1" fill="#fff" opacity=".9"/>' +
    '<circle cx="22.8" cy="11" r="3.8" fill="#fff" opacity=".9"/>' +
    '<ellipse cx="16" cy="20" rx="4.8" ry="3.8" fill="#ff9ebb"/>' +
    '<circle cx="9.4" cy="11.3" r="1.9" fill="#ff9ebb"/>' +
    '<circle cx="16" cy="8.5" r="2.1" fill="#ff9ebb"/>' +
    '<circle cx="22.6" cy="11.3" r="1.9" fill="#ff9ebb"/>' +
    '</svg>';

  let lastPawTime = 0;
  document.addEventListener('pointerdown', (e) => {
    const now = Date.now();
    if (now - lastPawTime < 130) return;
    lastPawTime = now;
    const p = document.createElement('div');
    p.className = 'paw-tap';
    p.style.left = e.clientX + 'px';
    p.style.top = e.clientY + 'px';
    p.style.setProperty('--rot', ((Math.random() - 0.5) * 34).toFixed(0) + 'deg');
    p.innerHTML = PAW_TAP_SVG;
    document.body.appendChild(p);
    setTimeout(() => p.remove(), 680);
  }, { passive: true });

  // =========================================================================
  // MOUNT SPRING + IK SKELETAL RIG ON EVERY LUNA INSTANCE
  // =========================================================================
  const clubLuna = $('#luna');
  const dressLuna = $('#dress-luna');
  const cakeLuna = $('#cake-luna');
  const introLuna = $('#intro-luna');
  const zoomieLuna = $('#zoomie-luna');

  [clubLuna, dressLuna, cakeLuna, introLuna, zoomieLuna].forEach(el => {
    if (el && Rig) Rig.mount(el);
  });

  function popSlotElastic(svg, sel, cx, cy) {
    const slot = svg && svg.querySelector(sel);
    if (!slot || !slot.children.length) return;
    Tw.tween(420, (e) => {
      const sc = 0.35 + e * 0.65;
      slot.setAttribute('transform', 'translate(' + cx + ',' + cy + ') scale(' + sc.toFixed(3) + ') translate(' + (-cx) + ',' + (-cy) + ')');
      slot.setAttribute('opacity', Math.min(1, e * 1.4).toFixed(2));
    }, {
      ease: 'outBack',
      onComplete: () => { slot.removeAttribute('transform'); slot.removeAttribute('opacity'); }
    });
  }

  function syncAllLunas(popCategory = null) {
    [clubLuna, dressLuna, cakeLuna, introLuna, zoomieLuna, $('#gl')].forEach(el => {
      if (el) W.applyWardrobeToSVG(el, state.outfit);
    });

    if (popCategory) {
      const cfgMap = {
        outfit: ['.slot-outfit', 120, 205],
        hat:    ['.slot-hat',    120, 55],
        face:   ['.slot-face',   120, 108],
        neck:   ['.slot-neck',   120, 165],
        prop:   ['.slot-prop',   52,  205]
      };
      const cfg = cfgMap[popCategory];
      if (cfg) {
        [clubLuna, dressLuna, cakeLuna].forEach(svg => popSlotElastic(svg, cfg[0], cfg[1], cfg[2]));
      }
    }

    $('#bParty').setAttribute('aria-pressed', String(state.outfit.hat === 'party'));
    $('#bCrown').setAttribute('aria-pressed', String(state.outfit.hat === 'crown'));
    $('#bShades').setAttribute('aria-pressed', String(state.outfit.face === 'shades'));
    $('#bBow').setAttribute('aria-pressed', String(state.outfit.neck === 'bow'));

    const stageObj = W.findItem('stage', state.outfit.stage) || W.STAGE_BACKDROPS[0];
    $('#dress-stage').style.background = stageObj.bg;
    $('#styleRating').textContent = W.getStyleRating(state.outfit);
    const equippedCount = ['outfit', 'hat', 'face', 'neck', 'prop'].filter(k => !!state.outfit[k]).length;
    $('#wardrobeCount').textContent = equippedCount + ' worn • ' + W.TOTAL_WEARABLES + ' items';

    store.set('luna_wardrobe_v2', state.outfit);
    renderItemGrid();
  }

  function performCuteAct(svgEl, actName = 'groom', opts = {}) {
    if (!svgEl || !Rig) return;
    if (actName === 'strut' && svgEl === dressLuna) {
      const fl = $('#dress-flash');
      if (fl) { fl.classList.remove('go'); void fl.offsetWidth; fl.classList.add('go'); }
    }
    const r = svgEl.getBoundingClientRect();
    if (!opts.noParticles && r.width > 0) {
      spawnHearts(r.left + r.width / 2, r.top + r.height * 0.38, actName === 'twirl' ? 10 : 6);
    }
    Rig.playAct(svgEl, actName, opts);
  }

  // =========================================================================
  // FULLSCREEN HELPERS (Mandatory Fullscreen on Cake Party)
  // =========================================================================
  let cakeTriggeredFs = false;

  function enterNativeFullscreen(el = document.documentElement) {
    const req = el.requestFullscreen || el.webkitRequestFullscreen || el.msRequestFullscreen;
    if (!req) return;
    try {
      const res = req.call(el);
      if (res && typeof res.catch === 'function') res.catch(() => {});
    } catch {}
  }

  function exitNativeFullscreen() {
    if (document.fullscreenElement && document.exitFullscreen) {
      document.exitFullscreen().catch(() => {});
    } else if (document.webkitFullscreenElement && document.webkitExitFullscreen) {
      document.webkitExitFullscreen();
    }
  }

  // =========================================================================
  // HASH ROUTER WITH SMOOTH STAGGERED ENTRANCES
  // =========================================================================
  const VALID_ROUTES = ['club', 'games', 'stars', 'cake'];

  function animateViewEntrance(viewEl) {
    if (!viewEl) return;
    $$('.anim-stagger', viewEl).forEach((el, idx) => {
      el.style.opacity = '0';
      el.style.transform = 'translateY(18px) scale(0.97)';
      Tw.tween(420, (e) => {
        el.style.opacity = Math.min(1, e * 1.25).toFixed(2);
        el.style.transform = 'translateY(' + ((1 - e) * 18).toFixed(1) + 'px) scale(' + (0.97 + e * 0.03).toFixed(3) + ')';
      }, {
        delay: idx * 55,
        ease: 'outBack',
        onComplete: () => { el.style.opacity = ''; el.style.transform = ''; }
      });
    });
  }

  function navigate(route, pushHash = true) {
    if (!VALID_ROUTES.includes(route)) route = 'club';
    const prevRoute = state.route;
    state.route = route;
    document.body.classList.toggle('cake-route', route === 'cake');

    if (route !== 'games') {
      // Arcade games do not have a pause overlay. Reset them to a playable
      // start screen when leaving the route so re-entry never shows a frozen run.
      stopCatchGame(true);
      stopLaserGame(true);
      exitGamesFullscreen();
    }
    if (route !== 'cake') {
      stopMicCapture();
      cancelCakeIntroTransition();
      if (A.isSinging()) {
        A.stopHappyBirthday();
        $('#bSing').textContent = '🎵 Sing Happy Birthday';
      }
      if (prevRoute === 'cake' && cakeTriggeredFs) {
        cakeTriggeredFs = false;
        exitNativeFullscreen();
      }
    }

    let activeView = null;
    $$('.view').forEach(v => {
      const on = v.dataset.route === route;
      v.classList.toggle('active', on);
      if (on) activeView = v;
    });
    $$('.nav-item').forEach(a => a.classList.toggle('active', a.dataset.route === route));

    if (pushHash && location.hash !== '#' + route) {
      history.replaceState(null, '', '#' + route);
    }
    window.scrollTo({ top: 0, behavior: 'instant' });

    if (route === 'cake') {
      prepareCakePartyView();
    } else {
      animateViewEntrance(activeView);
    }
  }

  $$('.nav-item').forEach(a => {
    a.addEventListener('click', (e) => {
      e.preventDefault();
      const target = a.dataset.route;
      if (location.hash !== '#' + target) location.hash = target;
      else navigate(target, false);
    });
  });

  window.addEventListener('hashchange', () => {
    navigate(location.hash.replace('#', '') || 'club', false);
  });

  // =========================================================================
  // VIEW 1: WELCOME TO LUNA'S CLUB (BODY-ZONE PETTING + AUTONOMOUS HABITS)
  // =========================================================================
  const msg = $('#msg');
  const countEl = $('#count');
  let lastActive = Date.now();
  let sleeping = false;

  const HEAD_PET_LINES = [
    'Purrrr... right between the ears! 💤💗',
    '*leans into your hand* More head scritches! 🐱',
    'Mrrrow! You found my favorite spot! ✨',
    'Twelve whole months of being spoiled! 🌙'
  ];

  countEl.textContent = 'Pets for Luna: ' + state.pets;

  function wakeLuna() {
    lastActive = Date.now();
    if (sleeping) {
      sleeping = false;
      Rig.setSleep(clubLuna, false);
      msg.textContent = "*big stretch & yawn* Oh, you're back! 🥱🐾";
    }
  }

  clubLuna.addEventListener('click', (e) => {
    wakeLuna();
    const zoneEl = e.target.closest && e.target.closest('[data-zone]');
    const zone = zoneEl ? zoneEl.getAttribute('data-zone') : 'head';

    if (zone === 'nose') {
      state.boops++;
      const played = playRealClip('meow');
      if (!played) A.sfx.boop();
      if (state.boops % 5 === 0) {
        msg.textContent = 'SUPER BOOP UNLOCKED! 🐽✨ Luna loves you!';
        spawnHearts(e.clientX, e.clientY, 16);
        if (FX) FX.fireworkBurst(e.clientX, e.clientY, 44);
        performCuteAct(clubLuna, 'twirl');
      } else {
        msg.textContent = 'Boop! That’s my pink nose! 🐽 (' + state.boops + ')';
        spawnHearts(e.clientX, e.clientY, 6);
        if (FX) FX.sparkleRing(e.clientX, e.clientY, '#ff9cc2', 14);
        performCuteAct(clubLuna, 'meow', { playedRealClip: played });
      }
      return;
    }

    state.pets++;
    store.set('luna_pets', state.pets);
    countEl.textContent = 'Pets for Luna: ' + state.pets;
    spawnHearts(e.clientX, e.clientY, 8);
    if (FX) FX.sparkleRing(e.clientX, e.clientY, '#ffe27a', 12);

    if (zone === 'chin') {
      const played = playRealClip('purr');
      msg.textContent = '*chin scritch bliss* Making fresh biscuits for you!! 🐾💗';
      performCuteAct(clubLuna, 'biscuits', { silent: played });
      return;
    }

    if (zone === 'paws' || zone === 'belly') {
      if (state.pets % 2 === 0) {
        msg.textContent = 'Hey!! Ticklish paws!! *bap bap* 😼🐾';
        performCuteAct(clubLuna, 'swat');
      } else {
        msg.textContent = '*licks paw delicately* Gotta fix my fur now! 👅🐾';
        performCuteAct(clubLuna, 'groom');
      }
      return;
    }

    const played = playRealClip(state.pets % 4 === 0 ? 'meow' : 'purr');
    if (state.pets % 5 === 0) {
      msg.textContent = '*happy ear scratch* Ooooh right behind the ear! 🐱✨';
      performCuteAct(clubLuna, 'earscratch');
    } else {
      if (!played) A.sfx.purr();
      Rig.playHeadPet(clubLuna);
      msg.textContent = HEAD_PET_LINES[state.pets % HEAD_PET_LINES.length];
    }
  });

  const ACT_LABELS = {};
  Rig.CAT_ACTS_CATALOG.forEach(a => { ACT_LABELS[a.id] = a.line; });

  $$('[data-cat-act]').forEach(btn => {
    btn.addEventListener('click', () => {
      wakeLuna();
      const act = btn.dataset.catAct;
      performCuteAct(clubLuna, act);
      msg.textContent = ACT_LABELS[act] || 'Purrrr! 🐾';
    });
  });

  $('#bParty').addEventListener('click', () => {
    state.outfit.hat = state.outfit.hat === 'party' ? '' : 'party';
    syncAllLunas(state.outfit.hat ? 'hat' : null); wakeLuna();
    performCuteAct(clubLuna, 'twirl');
    msg.textContent = state.outfit.hat ? 'Party mode activated! 🎉' : 'Hat off, ears free!';
  });

  $('#bCrown').addEventListener('click', () => {
    state.outfit.hat = state.outfit.hat === 'crown' ? '' : 'crown';
    syncAllLunas(state.outfit.hat ? 'hat' : null); wakeLuna();
    performCuteAct(clubLuna, 'meow');
    msg.textContent = state.outfit.hat ? 'Bow before Queen Luna 👑' : 'Back to my natural look!';
  });

  $('#bShades').addEventListener('click', () => {
    state.outfit.face = state.outfit.face === 'shades' ? '' : 'shades';
    syncAllLunas(state.outfit.face ? 'face' : null); wakeLuna();
    performCuteAct(clubLuna, 'swat');
    msg.textContent = state.outfit.face ? 'Too cool for cucumbers 😎' : 'Amber eyes are back!';
  });

  $('#bBow').addEventListener('click', () => {
    state.outfit.neck = state.outfit.neck === 'bow' ? '' : 'bow';
    syncAllLunas(state.outfit.neck ? 'neck' : null); wakeLuna();
    performCuteAct(clubLuna, 'groom');
    msg.textContent = state.outfit.neck ? 'Looking extra fancy! 🎀' : 'Casual fluff mode!';
  });

  window.addEventListener('pointermove', (e) => {
    wakeLuna();
    if (state.route === 'club') Rig.lookAt(clubLuna, e.clientX, e.clientY);
    else if (state.route === 'games' && state.activeGame === 'dress') Rig.lookAt(dressLuna, e.clientX, e.clientY);
    else if (state.route === 'cake') Rig.lookAt(cakeLuna, e.clientX, e.clientY);
  }, { passive: true });
  window.addEventListener('keydown', wakeLuna);
  window.addEventListener('touchstart', wakeLuna, { passive: true });

  // Autonomous Living Cat Habits (spontaneous paw-wash/ear-scratch/biscuits at ~10s, sleepy loaf at 24s)
  let idleHabitDone = false;
  setInterval(() => {
    if (state.route !== 'club') return;
    const idleMs = Date.now() - lastActive;
    if (idleMs < 3000) idleHabitDone = false;

    if (!sleeping && !idleHabitDone && idleMs > 10000 && idleMs < 20000 && !Rig.isBusy(clubLuna)) {
      idleHabitDone = true;
      const spontaneous = ['groom', 'earscratch', 'biscuits'][Math.floor(Math.random() * 3)];
      Rig.playAct(clubLuna, spontaneous, { silent: true, noParticles: true });
      msg.textContent = ACT_LABELS[spontaneous];
    }

    if (!sleeping && idleMs > 24000 && !Rig.isBusy(clubLuna)) {
      sleeping = true;
      Rig.setSleep(clubLuna, true);
      msg.textContent = 'Zzz... Luna curled into a sleepy loaf 😴🍞';
    }
  }, 1000);

  // =========================================================================
  // VIEW 2: GAMES ARCADE
  // =========================================================================
  const gamesShell = $('#games-shell');
  const btnFs = $('#btnFullscreen');
  const fsLabel = $('.fs-label', btnFs);
  const fsIcon = $('.fs-icon', btnFs);

  function updateGamesFsBtn() {
    const isNativeFs = !!(document.fullscreenElement || document.webkitFullscreenElement);
    const isFs = (isNativeFs && state.route === 'games') || document.body.classList.contains('is-fs');
    fsLabel.textContent = isFs ? 'Exit' : 'Full';
    fsIcon.textContent = isFs ? '✕' : '⛶';
    if (catchState.run) {
      catchState.W = catchArena.clientWidth;
      catchState.H = catchArena.clientHeight;
      catchState.tx = Math.max(46, Math.min(catchState.W - 46, catchState.tx));
    }
  }

  function exitGamesFullscreen() {
    document.body.classList.remove('is-fs');
    // navigate() updates state.route before calling this helper, so checking
    // the route here can miss a games fullscreen session when leaving Arcade.
    // Exit only when the games shell itself owns fullscreen; do not disturb
    // the separate birthday-cake fullscreen experience.
    const fsElement = document.fullscreenElement || document.webkitFullscreenElement;
    if (fsElement === gamesShell) exitNativeFullscreen();
    updateGamesFsBtn();
  }

  btnFs.addEventListener('click', () => {
    const isFs = document.body.classList.contains('is-fs') || !!(document.fullscreenElement || document.webkitFullscreenElement);
    if (isFs) return exitGamesFullscreen();
    document.body.classList.add('is-fs');
    enterNativeFullscreen(gamesShell);
    updateGamesFsBtn();
  });

  document.addEventListener('fullscreenchange', () => {
    if (!document.fullscreenElement) document.body.classList.remove('is-fs');
    updateGamesFsBtn();
  });
  document.addEventListener('webkitfullscreenchange', () => {
    if (!document.webkitFullscreenElement) document.body.classList.remove('is-fs');
    updateGamesFsBtn();
  });

  function selectGameTab(target) {
    state.activeGame = target;
    // Switching tabs should leave the previous timed game in a clean state.
    stopCatchGame(true);
    stopLaserGame(true);
    $$('.gtab').forEach(b => {
      const on = b.dataset.game === target;
      b.classList.toggle('active', on);
      b.setAttribute('aria-selected', String(on));
    });
    $$('.game-panel').forEach(p => {
      const on = p.id === 'panel-' + target;
      p.classList.toggle('active', on);
      if (on) {
        Tw.tween(280, (e) => {
          p.style.opacity = e.toFixed(2);
          p.style.transform = 'translateY(' + ((1 - e) * 12).toFixed(1) + 'px)';
        }, { ease: 'outCubic', onComplete: () => { p.style.opacity = ''; p.style.transform = ''; } });
      }
    });
  }

  $$('.gtab').forEach(tab => {
    tab.addEventListener('click', () => selectGameTab(tab.dataset.game));
  });

  // ---- GAME 1: DRESS UP LUNA ----
  const catTabsEl = $('#catTabs');
  const itemGridEl = $('#itemGrid');
  const dressComment = $('#dress-comment');

  W.CATEGORIES.forEach(cat => {
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'cat-btn' + (cat.id === state.activeCat ? ' active' : '');
    b.dataset.cat = cat.id;
    const total = cat.id === 'stage' ? W.STAGE_BACKDROPS.length : W.ITEMS[cat.id].length;
    b.textContent = cat.icon + ' ' + cat.label + ' (' + total + ')';
    b.addEventListener('click', () => {
      state.activeCat = cat.id;
      $$('.cat-btn', catTabsEl).forEach(x => x.classList.toggle('active', x.dataset.cat === cat.id));
      renderItemGrid(true);
    });
    catTabsEl.appendChild(b);
  });

  function renderItemGrid(animateCards = false) {
    const cat = state.activeCat;
    itemGridEl.innerHTML = '';

    if (cat === 'stage') {
      W.STAGE_BACKDROPS.forEach(st => {
        const card = document.createElement('button');
        card.type = 'button';
        card.className = 'item-card' + (state.outfit.stage === st.id ? ' equipped' : '');
        card.innerHTML = '<span class="ic">' + st.icon + '</span><span class="nm">' + st.name + '</span>';
        card.addEventListener('click', () => {
          state.outfit.stage = st.id;
          syncAllLunas();
          dressComment.textContent = st.comment;
          performCuteAct(dressLuna, 'twirl');
        });
        itemGridEl.appendChild(card);
      });
    } else {
      const noneBtn = document.createElement('button');
      noneBtn.type = 'button';
      noneBtn.className = 'item-card' + (!state.outfit[cat] ? ' equipped' : '');
      noneBtn.innerHTML = '<span class="ic">🚫</span><span class="nm">Take Off</span>';
      noneBtn.addEventListener('click', () => {
        state.outfit[cat] = '';
        syncAllLunas();
        dressComment.textContent = 'All natural white fluff! *licks paw* 🤍🐾';
        performCuteAct(dressLuna, 'groom');
      });
      itemGridEl.appendChild(noneBtn);

      W.ITEMS[cat].forEach(item => {
        const card = document.createElement('button');
        card.type = 'button';
        const isOn = state.outfit[cat] === item.id;
        card.className = 'item-card' + (isOn ? ' equipped' : '');
        card.innerHTML = '<span class="ic">' + item.icon + '</span><span class="nm">' + item.name + '</span>';
        card.addEventListener('click', () => {
          if (!state._bgmPrompted) {
            state._bgmPrompted = true;
            if (!A.isPlaying()) A.startBGM();
          }
          state.outfit[cat] = isOn ? '' : item.id;
          syncAllLunas(state.outfit[cat] ? cat : null);
          if (state.outfit[cat]) {
            dressComment.textContent = item.comment;
            performCuteAct(dressLuna, item.act || 'twirl');
          } else {
            dressComment.textContent = 'Took off ' + item.name + '! *scratches ear* 🐾';
            performCuteAct(dressLuna, 'earscratch');
          }
        });
        itemGridEl.appendChild(card);
      });
    }

    if (animateCards) {
      $$('.item-card', itemGridEl).forEach((el, idx) => {
        el.style.opacity = '0';
        el.style.transform = 'scale(0.86)';
        Tw.tween(260, (e) => {
          el.style.opacity = Math.min(1, e * 1.2).toFixed(2);
          el.style.transform = 'scale(' + (0.86 + e * 0.14).toFixed(3) + ')';
        }, { delay: Math.min(idx * 14, 180), ease: 'outBack', onComplete: () => { el.style.opacity = ''; el.style.transform = ''; } });
      });
    }
  }

  let poseIdx = 0;
  function triggerRandomPose() {
    const act = Rig.CAT_ACTS_CATALOG[poseIdx % Rig.CAT_ACTS_CATALOG.length];
    poseIdx++;
    dressComment.textContent = act.line;
    performCuteAct(dressLuna, act.id);
  }
  dressLuna.addEventListener('click', triggerRandomPose);
  $('#btnPose').addEventListener('click', triggerRandomPose);

  $('#btnSurprise').addEventListener('click', () => {
    const pick = (arr) => arr[Math.floor(Math.random() * arr.length)].id;
    state.outfit.outfit = pick(W.ITEMS.outfit);
    state.outfit.hat    = pick(W.ITEMS.hat);
    state.outfit.face   = Math.random() < 0.7 ? pick(W.ITEMS.face) : '';
    state.outfit.neck   = Math.random() < 0.75 ? pick(W.ITEMS.neck) : '';
    state.outfit.prop   = pick(W.ITEMS.prop);
    state.outfit.stage  = pick(W.STAGE_BACKDROPS);
    syncAllLunas('outfit');
    dressComment.textContent = 'Ta-da!! Surprise makeover complete! ✨😻';
    performCuteAct(dressLuna, 'twirl');
    if (FX) FX.launchConfetti(55);
  });

  $('#btnClearOutfit').addEventListener('click', () => {
    state.outfit = { outfit: '', hat: '', face: '', neck: '', prop: '', stage: 'moonlit' };
    syncAllLunas();
    dressComment.textContent = 'Fresh start! Let me wash my paw & face first 👅🐾';
    performCuteAct(dressLuna, 'groom');
  });

  // Polaroid Snapshot Exporter
  const snapModal = $('#snapModal');
  const snapPreview = $('#snapPreview');
  const btnDownloadSnap = $('#btnDownloadSnap');

  $('#btnSnap').addEventListener('click', () => {
    A.sfx.shutter();
    const fl = $('#dress-flash');
    fl.classList.remove('go'); void fl.offsetWidth; fl.classList.add('go');

    const canvas = document.createElement('canvas');
    canvas.width = 900; canvas.height = 1080;
    const ctx = canvas.getContext('2d');

    const stageObj = W.findItem('stage', state.outfit.stage) || W.STAGE_BACKDROPS[0];
    const grad = ctx.createRadialGradient(450, 260, 40, 450, 460, 720);
    grad.addColorStop(0, stageObj.canvasColors[0]);
    grad.addColorStop(0.55, stageObj.canvasColors[1]);
    grad.addColorStop(1, stageObj.canvasColors[2]);
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 900, 1080);

    ctx.fillStyle = 'rgba(255,255,255,0.75)';
    for (let i = 0; i < 45; i++) {
      ctx.beginPath();
      ctx.arc((i * 197 + 53) % 860 + 20, (i * 131 + 37) % 820 + 20, (i % 3) + 1.5, 0, Math.PI * 2);
      ctx.fill();
    }
    const mg = ctx.createRadialGradient(760, 130, 10, 760, 130, 62);
    mg.addColorStop(0, '#fffbe8'); mg.addColorStop(1, '#f6e7a8');
    ctx.fillStyle = mg; ctx.beginPath(); ctx.arc(760, 130, 58, 0, Math.PI * 2); ctx.fill();

    ctx.fillStyle = '#fff8e7';
    ctx.font = 'bold 42px "Trebuchet MS", sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText("Luna's 12-Month Style Card 🌙", 450, 88);

    const temp = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    temp.innerHTML = Rig.getCleanSnapshotInner();
    W.applyWardrobeToSVG(temp, state.outfit);
    // Position paws neatly at rest for static PNG export
    const pL = temp.querySelector('.ik-paw-l'); if (pL) pL.setAttribute('transform', 'translate(93,250)');
    const pR = temp.querySelector('.ik-paw-r'); if (pR) pR.setAttribute('transform', 'translate(147,250)');
    const zzz = temp.querySelector('.zzz'); if (zzz) zzz.setAttribute('opacity', '0');

    const defsMarkup = $('#shared-defs defs').outerHTML;
    const svgString =
      '<svg xmlns="http://www.w3.org/2000/svg" width="620" height="700" viewBox="0 0 240 270">' +
      defsMarkup + temp.innerHTML + '</svg>';
    const svgBlob = new Blob([svgString], { type: 'image/svg+xml;charset=utf-8' });
    const url = URL.createObjectURL(svgBlob);
    const img = new Image();

    img.onload = () => {
      ctx.drawImage(img, 140, 145, 620, 700);
      URL.revokeObjectURL(url);

      ctx.fillStyle = 'rgba(255, 248, 231, 0.96)';
      ctx.fillRect(46, 885, 808, 146);
      ctx.fillStyle = '#1d1647';
      ctx.font = 'bold 38px "Trebuchet MS", sans-serif';
      ctx.fillText(W.getStyleRating(state.outfit), 450, 948);
      ctx.fillStyle = '#685b8f';
      ctx.font = '26px "Trebuchet MS", sans-serif';
      ctx.fillText("Welcome to Luna's Club • Happy 12 Months!", 450, 998);

      const pngUrl = canvas.toDataURL('image/png');
      snapPreview.src = pngUrl;
      btnDownloadSnap.href = pngUrl;
      snapModal.hidden = false;
      const mc = $('.modal-card', snapModal);
      Tw.tween(380, (e) => {
        mc.style.opacity = Math.min(1, e * 1.2).toFixed(2);
        mc.style.transform = 'translateY(' + ((1 - e) * 24).toFixed(1) + 'px) scale(' + (0.8 + e * 0.2).toFixed(3) + ')';
      }, { ease: 'outBack', onComplete: () => { mc.style.opacity = ''; mc.style.transform = ''; } });
      dressComment.textContent = 'OMG I look SO good in this photo! 📸💖';
    };
    img.src = url;
  });

  $('#btnCloseSnap').addEventListener('click', () => { snapModal.hidden = true; });
  snapModal.addEventListener('click', (e) => { if (e.target === snapModal) snapModal.hidden = true; });

  // ---- GAME 2: TREAT CATCH ----
  const catchArena = $('#game');
  const catchOver = $('#over');
  const catchState = {
    L: null, W: 0, H: 0, x: 0, tx: 0,
    items: [], sc: 0, lives: 9, run: false,
    t0: 0, spawn: 0, raf: 0,
    best: store.get('lunaBest', 0)
  };
  $('#bs').textContent = 'Best: ' + catchState.best;

  function updCatchHud() {
    $('#sc').textContent = 'Score: ' + catchState.sc;
    $('#lv').textContent = 'Lives: ' + catchState.lives;
  }

  function rmCatchItem(i) {
    catchState.items[i].e.remove();
    catchState.items.splice(i, 1);
  }

  function stopCatchGame(resetView = false) {
    catchState.run = false;
    if (catchState.raf) cancelAnimationFrame(catchState.raf);
    catchState.raf = 0;

    if (resetView) {
      while (catchState.items.length) rmCatchItem(0);
      if (catchState.L) {
        catchState.L.remove();
        catchState.L = null;
      }
      catchState.sc = 0;
      catchState.lives = 9;
      $('#sc').textContent = 'Score: 0';
      $('#lv').textContent = 'Lives: 9';
      catchOver.innerHTML =
        '<strong class="ov-title">Treat Catch 🐟</strong>' +
        '<span class="ov-sub">Luna plays in her current Dress-Up outfit.</span>' +
        '<button class="primary-btn" id="btnStartCatch">Play</button>';
      catchOver.style.display = 'flex';
    }
  }

  function buildGameLuna() {
    const old = $('#gl');
    if (old) old.remove();
    const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    svg.setAttribute('viewBox', '0 0 240 270');
    svg.setAttribute('aria-hidden', 'true');
    svg.id = 'gl';
    svg.className.baseVal = 'luna-svg';
    catchArena.appendChild(svg);
    Rig.mount(svg);
    W.applyWardrobeToSVG(svg, state.outfit);
    return svg;
  }

  function startCatchGame() {
    stopCatchGame(true);
    catchState.W = catchArena.clientWidth;
    catchState.H = catchArena.clientHeight;
    catchState.sc = 0;
    catchState.lives = 9;
    catchState.spawn = 0.42;
    while (catchState.items.length) rmCatchItem(0);

    catchState.L = buildGameLuna();
    catchState.x = catchState.tx = catchState.W / 2;
    updCatchHud();
    catchOver.style.display = 'none';
    catchState.run = true;
    catchState.t0 = performance.now();
    catchState.raf = requestAnimationFrame(catchFrame);
  }

  function endCatchGame() {
    stopCatchGame();
    if (catchState.sc > catchState.best) {
      catchState.best = catchState.sc;
      $('#bs').textContent = 'Best: ' + catchState.best;
      store.set('lunaBest', catchState.best);
    }
    catchOver.innerHTML =
      '<strong class="ov-title">Game Over! 😹</strong>' +
      '<span class="ov-sub">Luna caught ' + catchState.sc + ' treats</span>' +
      '<button class="primary-btn" id="btnStartCatch">Play Again</button>';
    catchOver.style.display = 'flex';
  }

  function catchFrame(t) {
    if (!catchState.run) return;
    const dt = Math.min(0.05, (t - catchState.t0) / 1000 || 0.016);
    catchState.t0 = t;
    catchState.W = catchArena.clientWidth;
    catchState.H = catchArena.clientHeight;

    const prevX = catchState.x;
    catchState.x += (catchState.tx - catchState.x) * Math.min(1, dt * 15);
    const tilt = Math.max(-14, Math.min(14, (catchState.x - prevX) * 1.1));
    catchState.L.style.transform = 'translateX(' + (catchState.x - 48).toFixed(1) + 'px) rotate(' + tilt.toFixed(1) + 'deg)';

    catchState.spawn -= dt;
    if (catchState.spawn <= 0) {
      catchState.spawn = Math.max(0.32, 0.86 - catchState.sc * 0.012);
      const r = Math.random();
      const ty = r < 0.2 ? '🥒' : r < 0.34 ? '❤️' : '🐟';
      const el = document.createElement('span');
      el.className = 'it';
      el.textContent = ty;
      catchArena.appendChild(el);
      catchState.items.push({
        e: el,
        x: 16 + Math.random() * Math.max(40, catchState.W - 60),
        y: -34,
        v: 140 + catchState.sc * 3 + Math.random() * 68,
        ty
      });
    }

    for (let i = catchState.items.length - 1; i >= 0; i--) {
      const it = catchState.items[i];
      it.y += it.v * dt;
      it.e.style.transform = 'translate(' + it.x.toFixed(1) + 'px,' + it.y.toFixed(1) + 'px)';

      if (it.y > catchState.H - 86 && it.y < catchState.H - 18 && Math.abs(it.x + 15 - catchState.x) < 50) {
        const q = catchArena.getBoundingClientRect();
        if (it.ty === '🥒') {
          catchState.lives--;
          A.sfx.hit();
          catchArena.classList.add('hit');
          setTimeout(() => catchArena.classList.remove('hit'), 240);
          Tw.tween(280, (e, r) => {
            catchArena.style.transform = 'translateX(' + (Math.sin(r * Math.PI * 5) * (1 - r) * 8).toFixed(1) + 'px)';
          }, { onComplete: () => { catchArena.style.transform = ''; } });
        } else {
          catchState.sc += it.ty === '❤️' ? 3 : 1;
          A.sfx.catchTreat();
          Rig.playNom(catchState.L);
          spawnHearts(q.left + catchState.x, q.top + catchState.H - 85, 4);
          if (FX) FX.sparkleRing(q.left + catchState.x, q.top + catchState.H - 85, it.ty === '❤️' ? '#ff7ab6' : '#8ae3ff', 10);
        }
        rmCatchItem(i);
        updCatchHud();
      } else if (it.y > catchState.H + 10) {
        rmCatchItem(i);
      }
    }

    if (catchState.lives <= 0) return endCatchGame();
    catchState.raf = requestAnimationFrame(catchFrame);
  }

  catchOver.addEventListener('click', (e) => { if (e.target.tagName === 'BUTTON') startCatchGame(); });
  function moveCatchLuna(e) {
    const r = catchArena.getBoundingClientRect();
    catchState.tx = Math.max(48, Math.min(r.width - 48, e.clientX - r.left));
  }
  catchArena.addEventListener('pointermove', moveCatchLuna);
  catchArena.addEventListener('pointerdown', moveCatchLuna);
  window.addEventListener('keydown', (e) => {
    if (!catchState.run) return;
    if (e.key === 'ArrowLeft') catchState.tx = Math.max(48, catchState.tx - 50);
    if (e.key === 'ArrowRight') catchState.tx = Math.min(catchState.W - 48, catchState.tx + 50);
  });

  // ---- GAME 3: KNOCK IT OFF! (Parabolic Arc Physics) ----
  const KNOCK_ITEMS = ['☕', '🪴', '🥛', '🖊️', '📱', '🍎', '🏺'];
  const KNOCK_LINES = [
    'Not sorry. 😼', 'Gravity works!', 'It was in my way.',
    'Tested. Confirmed.', '*stares at you*', 'Oops. (Not oops.)', 'That one was loud!'
  ];
  const knockBox = $('#items');
  let knocked = 0;

  function buildKnockTable() {
    knockBox.innerHTML = '';
    knocked = 0;
    $('#kc').textContent = 'Knocked off: 0 / ' + KNOCK_ITEMS.length;
    $('#km').textContent = 'Tap things to help Luna bat them off the table 😼';

    KNOCK_ITEMS.forEach((emoji, idx) => {
      const b = document.createElement('button');
      b.className = 'k';
      b.textContent = emoji;
      b.setAttribute('aria-label', 'Knock off ' + emoji);
      b.style.opacity = '0';
      Tw.tween(380, (e) => {
        b.style.opacity = Math.min(1, e * 1.3).toFixed(2);
        b.style.transform = 'translateY(' + ((1 - e) * -28).toFixed(1) + 'px)';
      }, { delay: idx * 45, ease: 'outBack', onComplete: () => { b.style.opacity = ''; b.style.transform = ''; } });

      b.addEventListener('click', (e) => {
        if (b.classList.contains('fall')) return;
        b.classList.add('fall');
        A.sfx.swat();
        if (FX) FX.sparkleRing(e.clientX, e.clientY, '#ffe27a', 10);

        const dx = (Math.random() < 0.5 ? -1 : 1) * (50 + Math.random() * 65);
        const rot = (Math.random() < 0.5 ? -1 : 1) * (250 + Math.random() * 260);
        Tw.tween(740, (_, r) => {
          const x = dx * r;
          const y = -64 * r + 330 * r * r; // clean parabolic gravity curve!
          const op = r > 0.7 ? Math.max(0, 1 - (r - 0.7) / 0.3) : 1;
          b.style.transform = 'translate(' + x.toFixed(1) + 'px,' + y.toFixed(1) + 'px) rotate(' + (rot * r).toFixed(1) + 'deg)';
          b.style.opacity = op.toFixed(2);
        });

        knocked++;
        $('#kc').textContent = 'Knocked off: ' + knocked + ' / ' + KNOCK_ITEMS.length;
        $('#km').textContent = knocked === KNOCK_ITEMS.length
          ? 'Table cleared! Luna wins 🏆'
          : KNOCK_LINES[knocked % KNOCK_LINES.length];
        if (knocked === KNOCK_ITEMS.length) {
          A.sfx.fanfare();
          if (FX) FX.launchConfetti(90);
        }
      });
      knockBox.appendChild(b);
    });
  }
  $('#kr').addEventListener('click', buildKnockTable);
  buildKnockTable();

  // ---- GAME 4: LASER CHASE ----
  const laserArena = $('#laser-arena');
  const laserOver = $('#laser-over');
  const laserDot = $('#laser-dot');
  const laserPounce = $('#laser-pounce');
  const laserState = {
    run: false, sc: 0, time: 20, x: 50, y: 50,
    best: store.get('lunaLaserBest', 0),
    tickId: 0, jumpId: 0, cancelMove: null
  };
  $('#lbs').textContent = 'Best: ' + laserState.best;

  function moveLaserDot() {
    if (laserState.cancelMove) laserState.cancelMove();
    const sx = laserState.x, sy = laserState.y;
    const tx = 12 + Math.random() * 76;
    const ty = 14 + Math.random() * 72;
    laserState.cancelMove = Tw.tween(210, (e) => {
      laserState.x = sx + (tx - sx) * e;
      laserState.y = sy + (ty - sy) * e;
      laserDot.style.left = laserState.x.toFixed(1) + '%';
      laserDot.style.top = laserState.y.toFixed(1) + '%';
    }, { ease: 'outCubic' });
  }

  function stopLaserGame(resetView = false) {
    laserState.run = false;
    clearInterval(laserState.tickId);
    clearInterval(laserState.jumpId);
    if (laserState.cancelMove) laserState.cancelMove();
    laserState.cancelMove = null;
    laserDot.classList.remove('active');

    if (resetView) {
      laserState.sc = 0;
      laserState.time = 20;
      $('#lsc').textContent = 'Caught: 0';
      $('#ltm').textContent = 'Time: 20s';
      laserOver.innerHTML =
        '<strong class="ov-title">Laser Chase 🔴</strong>' +
        '<span class="ov-sub">Catch the moving laser dot before time runs out!</span>' +
        '<button class="primary-btn" id="btnStartLaser">Chase</button>';
      laserOver.style.display = 'flex';
    }
  }

  function startLaserGame() {
    stopLaserGame(false);
    laserState.run = true;
    laserState.sc = 0;
    laserState.time = 20;
    $('#lsc').textContent = 'Caught: 0';
    $('#ltm').textContent = 'Time: 20s';
    laserOver.style.display = 'none';
    laserDot.classList.add('active');
    moveLaserDot();

    laserState.jumpId = setInterval(() => { if (laserState.run) moveLaserDot(); }, 1100);
    laserState.tickId = setInterval(() => {
      laserState.time--;
      $('#ltm').textContent = 'Time: ' + laserState.time + 's';
      if (laserState.time <= 0) {
        stopLaserGame();
        if (laserState.sc > laserState.best) {
          laserState.best = laserState.sc;
          $('#lbs').textContent = 'Best: ' + laserState.best;
          store.set('lunaLaserBest', laserState.best);
        }
        laserOver.innerHTML =
          '<strong class="ov-title">Time’s Up! 🐾</strong>' +
          '<span class="ov-sub">Luna caught the dot ' + laserState.sc + ' times!</span>' +
          '<button class="primary-btn" id="btnStartLaser">Chase Again</button>';
        laserOver.style.display = 'flex';
      }
    }, 1000);
  }

  laserOver.addEventListener('click', (e) => { if (e.target.tagName === 'BUTTON') startLaserGame(); });
  laserDot.addEventListener('pointerdown', (e) => {
    e.stopPropagation();
    if (!laserState.run) return;
    laserState.sc++;
    A.sfx.catchTreat();
    $('#lsc').textContent = 'Caught: ' + laserState.sc;
    const r = laserArena.getBoundingClientRect();
    laserPounce.style.left = (e.clientX - r.left) + 'px';
    laserPounce.style.top = (e.clientY - r.top) + 'px';
    laserPounce.classList.remove('pop'); void laserPounce.offsetWidth; laserPounce.classList.add('pop');
    if (FX) FX.sparkleRing(e.clientX, e.clientY, '#ff456e', 14);
    moveLaserDot();
  });

  // =========================================================================
  // VIEW 3: 12-STAR CONSTELLATION MAP
  // =========================================================================
  const STAR_COORDS = [
    [10, 68], [20, 40], [32, 58], [43, 22], [55, 44], [67, 18],
    [80, 34], [90, 58], [79, 80], [61, 86], [42, 82], [23, 84]
  ];
  const constBox = $('#const');
  const constSvg = constBox.querySelector('svg');
  const card = $('#card');
  const cardBody = $('#card-body');
  const progEl = $('#prog');
  let activeStarIdx = -1;
  const starButtons = [];

  let linesMarkup = '';
  STAR_COORDS.forEach((p, i) => {
    if (i > 0) {
      linesMarkup += '<line data-seg="' + i + '" x1="' + STAR_COORDS[i - 1][0] + '" y1="' + STAR_COORDS[i - 1][1] +
        '" x2="' + p[0] + '" y2="' + p[1] + '"/>';
    }
    const b = document.createElement('button');
    b.className = 'st' + (state.seenStars[i] ? ' lit' : '');
    b.textContent = '⭐';
    b.setAttribute('aria-label', 'Star ' + (i + 1) + ' of 12');
    b.style.left = p[0] + '%';
    b.style.top = p[1] + '%';
    b.addEventListener('click', (e) => {
      if (FX) FX.sparkleRing(e.clientX, e.clientY, '#ffe27a', 14);
      openStar(i);
    });
    constBox.appendChild(b);
    starButtons.push(b);
  });
  constSvg.innerHTML = linesMarkup;

  function updateStarLines() {
    $$('line', constSvg).forEach(ln => {
      const seg = +ln.dataset.seg;
      ln.classList.toggle('lit-line', !!(state.seenStars[seg] && state.seenStars[seg - 1]));
    });
  }

  function updateStarProgress(justCompleted = false) {
    updateStarLines();
    const found = Object.keys(state.seenStars).length;
    if (found >= 12) {
      constBox.classList.add('done');
      progEl.textContent = 'Constellation complete! Happy 12 months (1st Birthday), Luna! 🌙✨';
      if (justCompleted) {
        A.sfx.fanfare();
        if (FX) FX.partyFireworksShow();
      }
    } else {
      progEl.textContent = 'Stars found: ' + found + ' / 12';
    }
  }
  updateStarProgress(false);

  function openStar(idx) {
    activeStarIdx = (idx + STAR_MEMORIES.length) % STAR_MEMORIES.length;
    const m = STAR_MEMORIES[activeStarIdx];
    A.sfx.equip();
    card.classList.add('show');
    const memoryNumber = String(activeStarIdx + 1).padStart(2, '0');
    const photoMarkup = m.i
      ? '<div class="memory-photo-wrap"><img class="memory-photo" src="' + m.i + '" alt="' + m.t.replace(/"/g, '') + '" loading="lazy"><span class="photo-stamp">LUNA • YEAR ONE</span></div>'
      : '<div class="memory-illustration"><span class="big">' + m.e + '</span><span class="illustration-caption">A little wish for Luna</span></div>';
    cardBody.innerHTML =
      '<div class="memory-card-kicker"><span>CHAPTER ' + memoryNumber + '</span><span>✦ A LUNA MEMORY</span></div>' +
      photoMarkup +
      '<div class="memory-copy"><p>' + m.t + '</p>' +
      (m.sig ? '<p class="star-sig">' + m.sig + '</p>' : '') + '</div>';
    const memoryPhoto = $('.memory-photo', cardBody);
    if (memoryPhoto) {
      memoryPhoto.addEventListener('load', () => memoryPhoto.classList.add('loaded'), { once: true });
      memoryPhoto.addEventListener('error', () => {
        const wrap = memoryPhoto.closest('.memory-photo-wrap');
        if (wrap) {
          wrap.classList.add('photo-missing');
          wrap.innerHTML = '<div class="memory-photo-fallback"><span>🐾</span><strong>This little memory is tucked away.</strong><small>Check that the photos folder was uploaded beside index.html.</small></div>';
        }
      }, { once: true });
    }
    $('#starIndex').textContent = (activeStarIdx + 1) + ' / ' + STAR_MEMORIES.length;
    starButtons.forEach((b, j) => b.classList.toggle('current', j === activeStarIdx));

    Tw.tween(340, (e) => {
      card.style.opacity = Math.min(1, e * 1.25).toFixed(2);
      card.style.transform = 'translateY(' + ((1 - e) * 14).toFixed(1) + 'px) scale(' + (0.93 + e * 0.07).toFixed(3) + ')';
    }, { ease: 'outBack', onComplete: () => { card.style.opacity = ''; card.style.transform = ''; } });

    if (!state.seenStars[activeStarIdx]) {
      state.seenStars[activeStarIdx] = 1;
      store.set('luna_stars', state.seenStars);
      starButtons[activeStarIdx].classList.add('lit');
      updateStarProgress(Object.keys(state.seenStars).length === 12);
    }
    // On compact screens the album already sits directly below the map.
    // Avoid auto-scrolling the page there: it hides the map heading and makes
    // the constellation feel like it disappeared after the first tap.
    if (!window.matchMedia('(max-width: 820px)').matches) {
      card.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    }
  }

  $('#starPrev').addEventListener('click', () => openStar(activeStarIdx - 1));
  $('#starNext').addEventListener('click', () => openStar(activeStarIdx + 1));

  // =========================================================================
  // VIEW 4: MANDATORY FULLSCREEN BIRTHDAY CAKE PARTY + THEATRICAL INTRO
  // =========================================================================
  const cakeIntro = $('#cake-intro');
  const curtainL = $('#curtainL');
  const curtainR = $('#curtainR');
  const introContent = $('#introContent');
  const introGift = $('#introGift');
  const giftLid = $('.gift-lid', introGift);
  const btnEnterParty = $('#btnEnterParty');

  const cakeStage = $('#cake-stage');
  const cakeWrap = $('#cake');
  const cn = $('#cn');
  const cm = $('#cmsg');
  const cakeBadge = $('#cakeBadge');
  const meterWrap = $('#mic-meter-wrap');
  const meterBar = $('#mic-meter');
  const bSing = $('#bSing');
  const bBlow = $('#bBlow');
  const bFeed = $('#bFeed');
  const bRelight = $('#bRelight');
  const flyingSlice = $('#flyingSlice');

  let litCount = 12;
  let slicesEaten = 0;
  const MAX_SLICES = 6;
  let swipingCandles = false;
  let cakeIntroToken = 0;
  let cakeIntroTweenCancels = [];
  let cakeStageTweenCancels = [];
  let cakeEntranceTimer = 0;

  function cancelTweenGroup(group) {
    group.forEach(cancel => { try { cancel(); } catch {} });
    group.length = 0;
  }

  function cancelCakeStageEntrance() {
    cancelTweenGroup(cakeStageTweenCancels);
    if (cakeEntranceTimer) clearTimeout(cakeEntranceTimer);
    cakeEntranceTimer = 0;
    const bunting = $('.bunting', cakeStage);
    if (bunting) { bunting.style.opacity = ''; bunting.style.transform = ''; }
    cakeWrap.style.opacity = '';
    cakeWrap.style.transform = '';
  }

  function cancelCakeIntroTransition() {
    cakeIntroToken++;
    cancelTweenGroup(cakeIntroTweenCancels);
    cancelCakeStageEntrance();
    cakeIntro.dataset.opening = '0';
    curtainL.style.transform = 'translateX(0%)';
    curtainR.style.transform = 'translateX(0%)';
    introContent.style.opacity = '';
    introContent.style.transform = '';
    giftLid.style.transform = '';
    giftLid.style.opacity = '1';
  }

  function prepareCakePartyView() {
    cancelCakeIntroTransition();
    const isAlreadyFs = !!(document.fullscreenElement || document.webkitFullscreenElement);
    if (state.cakePartyEntered && isAlreadyFs) {
      cakeIntro.hidden = true;
      choreographCakeStageIn();
      return;
    }

    cakeIntro.hidden = false;
    // An earlier entrance may have been interrupted by navigation. Re-arm it.
    cakeIntro.dataset.opening = '0';
    cakeIntroTweenCancels.push(Tw.tween(460, (e) => {
      introContent.style.opacity = Math.min(1, e * 1.2).toFixed(2);
      introContent.style.transform = 'translateY(' + ((1 - e) * 24).toFixed(1) + 'px) scale(' + (0.92 + e * 0.08).toFixed(3) + ')';
    }, { ease: 'outBack', onComplete: () => { introContent.style.opacity = ''; introContent.style.transform = ''; } }));
  }

  function choreographCakeStageIn() {
    cancelCakeStageEntrance();
    const bunting = $('.bunting', cakeStage);
    cakeStageTweenCancels.push(Tw.tween(560, (e) => {
      bunting.style.opacity = Math.min(1, e * 1.2).toFixed(2);
      bunting.style.transform = 'translateY(' + ((1 - e) * -40).toFixed(1) + 'px)';
    }, { ease: 'outBack', onComplete: () => { bunting.style.opacity = ''; bunting.style.transform = ''; } }));

    cakeStageTweenCancels.push(Tw.tween(620, (e) => {
      cakeWrap.style.opacity = Math.min(1, e * 1.2).toFixed(2);
      cakeWrap.style.transform = 'translateY(' + ((1 - e) * 44).toFixed(1) + 'px) scale(' + (0.84 + e * 0.16).toFixed(3) + ')';
    }, { delay: 90, ease: 'outBack', onComplete: () => { cakeWrap.style.opacity = ''; cakeWrap.style.transform = ''; } }));
  }

  function enterCakeParty(e) {
    if (cakeIntro.dataset.opening === '1') return;
    cancelCakeIntroTransition();
    const animationToken = cakeIntroToken;
    cakeIntro.dataset.opening = '1';
    state.cakePartyEntered = true;
    cakeTriggeredFs = true;

    // 1. Trigger MANDATORY fullscreen right inside the click gesture
    enterNativeFullscreen(document.documentElement);

    // 2. Fanfare + sparkle + confetti
    A.sfx.fanfare();
    const cx = e && e.clientX ? e.clientX : window.innerWidth / 2;
    const cy = e && e.clientY ? e.clientY : window.innerHeight / 2;
    if (FX) {
      FX.sparkleRing(cx, cy, '#ffe27a', 26);
      FX.launchConfetti(75, window.innerWidth / 2, window.innerHeight * 0.45);
    }

    // 3. Pop gift lid -> fade intro card -> part starry velvet curtains wide!
    cakeIntroTweenCancels.push(Tw.tween(320, (p) => {
      giftLid.style.transform = 'translateY(' + (-65 * p).toFixed(1) + 'px) rotate(' + (-24 * p).toFixed(1) + 'deg)';
      giftLid.style.opacity = (1 - p).toFixed(2);
    }, { ease: 'outCubic' }));

    cakeIntroTweenCancels.push(Tw.tween(260, (p) => {
      introContent.style.opacity = (1 - p).toFixed(2);
      introContent.style.transform = 'scale(' + (1 + p * 0.08).toFixed(3) + ')';
    }, { delay: 160, ease: 'inQuad' }));

    cakeIntroTweenCancels.push(Tw.tween(880, (p) => {
      curtainL.style.transform = 'translateX(' + (-108 * p).toFixed(1) + '%)';
      curtainR.style.transform = 'translateX(' + (108 * p).toFixed(1) + '%)';
    }, {
      delay: 220,
      ease: 'inOutQuart',
      onComplete: () => {
        if (animationToken !== cakeIntroToken || state.route !== 'cake') return;
        cakeIntro.hidden = true;
        cakeIntro.dataset.opening = '0';
        performCuteAct(cakeLuna, 'biscuits');
      }
    }));

    cakeEntranceTimer = setTimeout(() => {
      if (animationToken === cakeIntroToken && state.route === 'cake' && cakeIntro.dataset.opening === '1') {
        cakeEntranceTimer = 0;
        choreographCakeStageIn();
      }
    }, 420);
  }

  btnEnterParty.addEventListener('click', enterCakeParty);
  introGift.addEventListener('click', enterCakeParty);

  const SLICE_LINES = [
    '*nom nom* Best strawberry-tuna frosting ever!! 🍰😻',
    'Mmm!! 10/10 would turn 12 months again! 🐾✨',
    'Wait... save a tiny bite for my favorite human! 💗',
    '*licks whiskers* Got frosting on my pink nose! 🐽🍰',
    'More cake = more zoomies at 3 AM!! 😼🎉',
    'Burp... oops! *happy food coma* Best birthday EVER! 😴💖'
  ];

  const FLAVOR_LINES = {
    strawberry: 'Strawberry Cream Cake! Sweet like me 🍓💗',
    moonlit: 'Moonlit Velvet Cake! Named after Queen Luna 🌙✨',
    choco: 'Choco-Tuna Deluxe?! Secret cat recipe! 🍫🐟',
    funfetti: 'Funfetti Party Cake! Maximum sprinkles! 🌈🎉'
  };

  $$('.flv-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      const flv = btn.dataset.flavor;
      $$('.flv-btn').forEach(x => x.classList.toggle('active', x === btn));
      cakeStage.classList.remove('flavor-strawberry', 'flavor-moonlit', 'flavor-choco', 'flavor-funfetti');
      cakeStage.classList.add('flavor-' + flv);
      A.sfx.equip();
      Tw.tween(420, (e) => {
        cakeWrap.style.transform = 'scale(' + (0.92 + e * 0.08).toFixed(3) + ')';
      }, { ease: 'outElastic', onComplete: () => { cakeWrap.style.transform = ''; } });
      performCuteAct(cakeLuna, 'meow');
      cm.textContent = FLAVOR_LINES[flv] || 'Yummy new cake!';
    });
  });

  const BALLOON_LINES = [
    'POP! 🎉 Surprise birthday sparkle!',
    'POP! 🎈 Luna jumped 3 feet in the air! 😹',
    'POP! ✨ Make an extra wish!',
    'POP! 🐾 That one was super loud!',
    'POP! 💖 Confetti everywhere!',
    'POP! 🌙 Best 1st birthday party ever!'
  ];
  $$('.p-balloon').forEach((b, idx) => {
    b.addEventListener('click', (e) => {
      if (b.classList.contains('popped')) return;
      b.classList.add('popped');
      A.sfx.pop();
      if (FX) {
        FX.sparkleRing(e.clientX, e.clientY, b.dataset.color || '#ffe27a', 20);
        FX.launchConfetti(32, e.clientX, e.clientY, 0.7);
      }
      spawnHearts(e.clientX, e.clientY, 5);
      performCuteAct(cakeLuna, 'swat');
      cm.textContent = BALLOON_LINES[idx % BALLOON_LINES.length];
    });
  });

  $('#bConfetti').addEventListener('click', () => {
    A.sfx.fanfare();
    if (FX) FX.partyFireworksShow();
    performCuteAct(cakeLuna, 'twirl');
    cm.textContent = 'FIREWORKS TIME!! Happy 12 Months, Luna! 🎆🌙';
  });

  function updateCandleGlow() {
    const ratio = litCount / 12;
    cakeStage.style.setProperty('--glow', (0.16 + ratio * 0.84).toFixed(2));
    if (litCount > 0) {
      cakeBadge.textContent = '🕯️ ' + litCount + ' / 12 Candles Lit';
    } else if (slicesEaten < MAX_SLICES) {
      cakeBadge.textContent = '🍰 Slices Fed: ' + slicesEaten + ' / ' + MAX_SLICES;
    } else {
      cakeBadge.textContent = '💖 Cake Devoured! Happy 12 Months!';
    }
  }

  function buildCake() {
    stopMicCapture();
    cn.innerHTML = '';
    litCount = 12;
    slicesEaten = 0;
    cakeWrap.dataset.eaten = '0';
    cakeWrap.classList.remove('slice-ready');
    cakeStage.classList.remove('party-lit');
    bBlow.hidden = false;
    bFeed.hidden = true;
    bRelight.textContent = '🔥 Relight';

    $$('.p-balloon').forEach(b => b.classList.remove('popped'));

    for (let i = 0; i < 12; i++) {
      const b = document.createElement('button');
      b.className = 'cd';
      b.type = 'button';
      b.setAttribute('aria-label', 'Candle ' + (i + 1));
      b.innerHTML = '<i class="fl"></i><i class="smoke"></i>';
      b.addEventListener('click', (e) => {
        // The last candle's click must not bubble to #cake and feed a slice.
        e.stopPropagation();
        snuffCandle(b);
      });
      cn.appendChild(b);
    }
    updateCandleGlow();
    cm.textContent = 'Sing, make a wish, then swipe, tap, or blow out all 12 candles! ✨';
  }

  cn.addEventListener('pointerdown', (e) => {
    swipingCandles = true;
    const el = document.elementFromPoint(e.clientX, e.clientY);
    const cd = el && el.closest && el.closest('.cd');
    if (cd) snuffCandle(cd);
  });
  window.addEventListener('pointermove', (e) => {
    if (!swipingCandles || state.route !== 'cake') return;
    const el = document.elementFromPoint(e.clientX, e.clientY);
    const cd = el && el.closest && el.closest('.cd');
    if (cd) snuffCandle(cd);
  }, { passive: true });
  window.addEventListener('pointerup', () => { swipingCandles = false; });

  function snuffCandle(b) {
    if (b.classList.contains('off')) return;
    b.classList.add('off');
    litCount = Math.max(0, litCount - 1);
    A.sfx.blow();
    updateCandleGlow();

    if (litCount === 0) {
      cakeStage.classList.add('party-lit');
      cakeWrap.classList.add('slice-ready');
      bBlow.hidden = true;
      bFeed.hidden = false;
      bRelight.textContent = '🎂 Fresh Cake';
      cm.textContent = 'WISH GRANTED!! 🎉 Happy 12 months (1st Birthday), Luna! Now feed her a slice! 🍰';

      Tw.tween(480, (e) => {
        bFeed.style.transform = 'scale(' + (0.4 + e * 0.6).toFixed(3) + ')';
      }, { ease: 'outBack', onComplete: () => { bFeed.style.transform = ''; } });

      if (!playRealClip('meow')) A.sfx.fanfare();
      performCuteAct(cakeLuna, 'twirl');
      if (FX) FX.partyFireworksShow();
    }
  }

  function blowAllCandles() {
    $$('.cd:not(.off)', cn).forEach((b, i) => setTimeout(() => snuffCandle(b), i * 85));
  }

  function feedLunaSlice() {
    if (litCount > 0) {
      cm.textContent = 'Blow out all 12 candles first so Luna can make her wish! 🕯️';
      return;
    }
    if (slicesEaten >= MAX_SLICES) {
      cm.textContent = 'Luna’s tummy is full! Tap "🎂 Fresh Cake" to celebrate again! 😴💗';
      performCuteAct(cakeLuna, 'loaf');
      return;
    }

    slicesEaten++;
    cakeWrap.dataset.eaten = String(slicesEaten);
    A.sfx.nom();

    Tw.tween(380, (e) => {
      const sx = 1.07 - 0.07 * e;
      const sy = 0.92 + 0.08 * e;
      cakeWrap.style.transform = 'scale(' + sx.toFixed(3) + ',' + sy.toFixed(3) + ')';
    }, { ease: 'outElastic', onComplete: () => { cakeWrap.style.transform = ''; } });

    Tw.tween(580, (e, r) => {
      const y = 55 - 95 * e;
      const rot = -22 + 44 * e;
      const sc = 0.75 + 0.5 * Math.sin(r * Math.PI);
      const op = r > 0.72 ? Math.max(0, 1 - (r - 0.72) / 0.28) : 1;
      flyingSlice.style.opacity = op.toFixed(2);
      flyingSlice.style.transform = 'translate(-50%,' + y.toFixed(1) + 'px) scale(' + sc.toFixed(2) + ') rotate(' + rot.toFixed(1) + 'deg)';
    }, { ease: 'outCubic', onComplete: () => { flyingSlice.style.opacity = '0'; } });

    if (slicesEaten === MAX_SLICES) {
      performCuteAct(cakeLuna, 'stretch');
    } else if (slicesEaten === 4) {
      performCuteAct(cakeLuna, 'groom');
    } else {
      Rig.playNom(cakeLuna);
    }
    cm.textContent = SLICE_LINES[(slicesEaten - 1) % SLICE_LINES.length];
    updateCandleGlow();

    if (slicesEaten === MAX_SLICES) {
      bFeed.hidden = true;
      A.sfx.fanfare();
      if (FX) FX.partyFireworksShow();
    }
  }

  bFeed.addEventListener('click', feedLunaSlice);
  cakeWrap.addEventListener('click', () => {
    if (litCount === 0 && slicesEaten < MAX_SLICES) feedLunaSlice();
  });

  cakeLuna.addEventListener('click', () => {
    if (litCount === 0 && slicesEaten < MAX_SLICES) {
      feedLunaSlice();
    } else {
      performCuteAct(cakeLuna, 'biscuits');
      cm.textContent = 'Yay!! It’s my 12-month (1st) birthday party! 🎂🌙';
    }
  });

  function spawnMusicNote() {
    const r = cakeLuna.getBoundingClientRect();
    if (!r.width) return;
    const n = document.createElement('span');
    n.className = 'music-note';
    n.textContent = ['🎵', '🎶', '✨', '💗'][Math.floor(Math.random() * 4)];
    n.style.left = (r.left + r.width * (0.18 + Math.random() * 0.64)) + 'px';
    n.style.top = (r.top + r.height * 0.25) + 'px';
    n.style.setProperty('--nx', ((Math.random() - 0.5) * 90).toFixed(0) + 'px');
    n.style.setProperty('--nr', ((Math.random() - 0.5) * 44).toFixed(0) + 'deg');
    document.body.appendChild(n);
    setTimeout(() => n.remove(), 1500);
  }

  bSing.addEventListener('click', () => {
    if (A.isSinging()) {
      A.stopHappyBirthday();
      bSing.textContent = '🎵 Sing Happy Birthday';
      cm.textContent = 'Now make a wish and blow out the candles! ✨';
      return;
    }

    bSing.textContent = '⏹ Stop Song';
    A.playHappyBirthday(
      (lyric, idx) => {
        cm.textContent = '🎶 ' + lyric;
        Tw.tween(290, (_, r) => {
          const b = Math.sin(r * Math.PI);
          cakeLuna.style.transform = 'translateY(' + (-12 * b).toFixed(1) + 'px) rotate(' + ((idx % 2 === 0 ? 5 : -5) * b).toFixed(1) + 'deg)';
        }, { onComplete: () => { cakeLuna.style.transform = ''; } });
        if (idx % 2 === 0) spawnMusicNote();
      },
      (wasStopped) => {
        bSing.textContent = '🎵 Sing Happy Birthday';
        if (!wasStopped) {
          performCuteAct(cakeLuna, 'biscuits');
          if (FX) FX.launchConfetti(60);
          if (litCount > 0) cm.textContent = 'Yay!! Now blow out all 12 candles! 🌬️🕯️';
        }
      }
    );
  });

  bBlow.addEventListener('click', () => {
    if (micSession || micRequestPending) {
      stopMicCapture();
      cm.textContent = 'Microphone listening stopped. You can still swipe or tap the candles! 🕯️';
      return;
    }

    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
      cm.textContent = 'No mic detected — swipe or tap the candles to blow them out!';
      return;
    }

    const requestToken = ++micRequestToken;
    micRequestPending = true;
    cm.textContent = 'Allow microphone access, then blow gently toward your microphone. 🌬️';

    navigator.mediaDevices.getUserMedia({ audio: true }).then((stream) => {
      // The user may have navigated away or cancelled while the permission
      // prompt was open. Never leave a late-arriving stream running.
      if (requestToken !== micRequestToken || state.route !== 'cake') {
        stream.getTracks().forEach(track => track.stop());
        return;
      }
      micRequestPending = false;

      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) {
        stream.getTracks().forEach(track => track.stop());
        cm.textContent = 'Microphone audio is unsupported here — swipe or tap the candles instead!';
        return;
      }

      let ac;
      try {
        ac = new AC();
        const an = ac.createAnalyser();
        an.fftSize = 512;
        ac.createMediaStreamSource(stream).connect(an);
        const buf = new Uint8Array(an.fftSize);
        const session = { stream, audioContext: ac, analyser: an, buffer: buf, rafId: 0, timeoutId: 0 };
        micSession = session;
        meterWrap.hidden = false;
        cm.textContent = 'Take a deep breath and blow into the mic! 🌬️';

        function finishMic() {
          if (micSession !== session) return;
          micSession = null;
          if (session.timeoutId) clearTimeout(session.timeoutId);
          if (session.rafId) cancelAnimationFrame(session.rafId);
          meterWrap.hidden = true;
          meterBar.style.width = '0%';
          session.stream.getTracks().forEach(track => track.stop());
          if (session.audioContext.state !== 'closed') session.audioContext.close().catch(() => {});
        }

        session.timeoutId = setTimeout(() => {
          if (micSession !== session) return;
          finishMic();
          if (state.route === 'cake') cm.textContent = 'Mic timed out — swipe or tap the candles instead!';
        }, 15000);

        (function listenTick() {
          if (micSession !== session) return;
          session.analyser.getByteTimeDomainData(session.buffer);
          let sum = 0;
          for (let i = 0; i < session.buffer.length; i++) {
            const v = (session.buffer[i] - 128) / 128;
            sum += v * v;
          }
          const rms = Math.sqrt(sum / session.buffer.length);
          meterBar.style.width = Math.min(100, rms * 450).toFixed(0) + '%';
          if (rms > 0.19) {
            finishMic();
            blowAllCandles();
            return;
          }
          session.rafId = requestAnimationFrame(listenTick);
        })();
      } catch (err) {
        stream.getTracks().forEach(track => track.stop());
        if (ac && ac.state !== 'closed') ac.close().catch(() => {});
        cm.textContent = 'Microphone could not start — swipe or tap the candles instead!';
      }
    }).catch(() => {
      if (requestToken !== micRequestToken) return;
      micRequestPending = false;
      if (state.route === 'cake') cm.textContent = 'Mic permission is off — no worries, swipe or tap the candles!';
    });
  });

  bRelight.addEventListener('click', () => {
    A.sfx.equip();
    buildCake();
    performCuteAct(cakeLuna, 'meow');
    Tw.tween(420, (e) => {
      cakeWrap.style.transform = 'translateY(' + ((1 - e) * 14).toFixed(1) + 'px) scale(' + (0.9 + e * 0.1).toFixed(3) + ')';
    }, { ease: 'outBack', onComplete: () => { cakeWrap.style.transform = ''; } });
  });

  buildCake();

  // =========================================================================
  // SECRET "3 AM ZOOMIES" EASTER EGG (Tap the top-right glowing moon 3 times!)
  // =========================================================================
  const secretMoon = $('#secretMoon');
  const zoomiesLayer = $('#zoomies-layer');
  const zoomiesToast = $('#zoomies-toast');
  const zoomiesRunner = $('#zoomies-runner');

  let moonTaps = 0;
  let moonResetTimer = 0;
  let zoomiesActive = false;

  function spawnZoomieTrail(x, y) {
    const el = document.createElement('span');
    el.className = 'zoomie-trail';
    const icons = ['🐾', '⚡', '✨', '💨', '🌈'];
    el.textContent = icons[Math.floor(Math.random() * icons.length)];
    el.style.left = x.toFixed(0) + 'px';
    el.style.top = y.toFixed(0) + 'px';
    el.style.setProperty('--zr', ((Math.random() - 0.5) * 45).toFixed(0) + 'deg');
    document.body.appendChild(el);
    setTimeout(() => el.remove(), 650);
  }

  function triggerZoomiesEasterEgg() {
    if (zoomiesActive) return;
    zoomiesActive = true;
    wakeLuna();

    document.body.classList.add('zoomies-mode');
    zoomiesLayer.hidden = false;
    setTimeout(() => zoomiesToast.classList.add('show'), 20);

    if (zoomieLuna) {
      W.applyWardrobeToSVG(zoomieLuna, state.outfit);
      if (Rig && Rig.setZoomiesPose) Rig.setZoomiesPose(zoomieLuna, true);
    }

    if (A && A.sfx && A.sfx.zoomies) A.sfx.zoomies();
    if (FX) {
      FX.startZoomiesMode(7400);
      FX.partyFireworksShow();
    }

    if (state.route === 'club' && msg) {
      msg.textContent = "NYOOOOM!! IT'S 3:00 AM AND I HAVE INFINITE ENERGY!! ⚡🐱💨";
    }

    // 4 high-speed choreographed passes tearing across the entire viewport!
    const vw = window.innerWidth;
    const vh = window.innerHeight;
    const rw = zoomiesRunner.offsetWidth || 150;
    const passes = [
      // Pass 1: Left -> Right low sprint with bouncy hops
      { dur: 1450, delay: 120,  x0: -rw,      x1: vw + rw, y0: vh * 0.66, y1: vh * 0.58, hop: 48, hops: 3, dir: 1 },
      // Pass 2: Right -> Left high mid-air diagonal rocket leap!
      { dur: 1350, delay: 1650, x0: vw + rw,  x1: -rw,     y0: vh * 0.28, y1: vh * 0.42, hop: 68, hops: 2, dir: -1 },
      // Pass 3: Left -> Right turbo chaotic sprint across center!
      { dur: 1200, delay: 3120, x0: -rw,      x1: vw + rw, y0: vh * 0.50, y1: vh * 0.34, hop: 58, hops: 3, dir: 1 },
      // Pass 4: Right -> Left victory sprint with massive leaps!
      { dur: 1480, delay: 4480, x0: vw + rw,  x1: -rw,     y0: vh * 0.62, y1: vh * 0.54, hop: 78, hops: 3, dir: -1 }
    ];

    passes.forEach((p, idx) => {
      let lastTrailT = 0;
      if (idx === 2) {
        setTimeout(() => {
          if (FX) FX.fireworkBurst(vw * 0.5, vh * 0.32, 54);
          if (A && A.sfx) A.sfx.meow();
        }, p.delay + 450);
      }
      Tw.tween(p.dur, (_, r) => {
        const curX = p.x0 + (p.x1 - p.x0) * r;
        const baseY = p.y0 + (p.y1 - p.y0) * r;
        const arcY = -Math.abs(Math.sin(r * Math.PI * p.hops)) * p.hop;
        const curY = baseY + arcY;
        const lean = p.dir * (14 + Math.cos(r * Math.PI * p.hops * 2) * 8);
        zoomiesRunner.style.transform =
          'translate3d(' + (curX - rw / 2).toFixed(1) + 'px,' + (curY - rw / 2).toFixed(1) + 'px,0) ' +
          'rotate(' + lean.toFixed(1) + 'deg) scaleX(' + p.dir + ')';

        const now = performance.now();
        if (now - lastTrailT > 65 && curX > 0 && curX < vw) {
          lastTrailT = now;
          spawnZoomieTrail(curX - p.dir * (rw * 0.32), curY + rw * 0.25);
        }
      }, { delay: p.delay, ease: 'linear' });
    });

    // Cleanly land back into peaceful moonlit mode after the 4th pass
    setTimeout(() => {
      zoomiesToast.classList.remove('show');
      document.body.classList.remove('zoomies-mode');
      if (FX) FX.stopZoomiesMode();
      if (Rig && Rig.setZoomiesPose && zoomieLuna) Rig.setZoomiesPose(zoomieLuna, false);

      setTimeout(() => {
        zoomiesLayer.hidden = true;
        zoomiesActive = false;
        if (state.route === 'club') {
          performCuteAct(clubLuna, 'twirl');
          msg.textContent = '*pant pant* ...okay back to being an innocent little angel 😇🌙';
        }
      }, 380);
    }, 6350);
  }

  if (secretMoon) {
    secretMoon.addEventListener('click', (e) => {
      e.stopPropagation();
      if (zoomiesActive) return;

      clearTimeout(moonResetTimer);
      moonTaps++;
      secretMoon.classList.add('moon-tap');
      setTimeout(() => secretMoon.classList.remove('moon-tap'), 220);

      const r = secretMoon.getBoundingClientRect();
      const mx = r.left + r.width / 2;
      const my = r.top + r.height / 2;

      if (moonTaps < 3) {
        if (A && A.sfx && A.sfx.moonChime) A.sfx.moonChime(moonTaps);
        if (FX) FX.sparkleRing(mx, my, moonTaps === 1 ? '#ffe27a' : '#ff7ab6', moonTaps === 1 ? 14 : 22);
        moonResetTimer = setTimeout(() => { moonTaps = 0; }, 2600);
      } else {
        moonTaps = 0;
        triggerZoomiesEasterEgg();
      }
    });
  }

  // =========================================================================
  // BOOT
  // =========================================================================
  syncAllLunas();
  navigate(location.hash.replace('#', '') || 'club', true);
})();
```

## File: bgm.js
```javascript
(function (global) {
  'use strict';

  const AudioCtx = window.AudioContext || window.webkitAudioContext;
  let ctx = null;
  let master = null;
  let bgmGain = null;
  let sfxGain = null;
  let playing = false;
  let timer = null;
  let step = 0;

  let singing = false;
  let songTimeouts = [];
  let resumeBgmAfterSong = false;

  function ensureCtx() {
    if (!AudioCtx) return null;
    if (!ctx) {
      ctx = new AudioCtx();
      master = ctx.createGain();
      master.gain.value = 0.85;
      master.connect(ctx.destination);

      bgmGain = ctx.createGain();
      bgmGain.gain.value = 0.22;
      bgmGain.connect(master);

      sfxGain = ctx.createGain();
      sfxGain.gain.value = 0.38;
      sfxGain.connect(master);
    }
    if (ctx.state === 'suspended') {
      ctx.resume().catch(() => {});
    }
    return ctx;
  }

  const N = {
    C3: 130.81, D3: 146.83, E3: 164.81, F3: 174.61, G3: 196.00, A3: 220.00, B3: 246.94,
    C4: 261.63, D4: 293.66, E4: 329.63, F4: 349.23, G4: 392.00, A4: 440.00, Bb4: 466.16, B4: 493.88,
    C5: 523.25, D5: 587.33, E5: 659.25, F5: 698.46, G5: 783.99, A5: 880.00, Bb5: 932.33, B5: 987.77,
    C6: 1046.50, D6: 1174.66
  };

  const MELODY = [
    'E5', null, 'G5', 'C6', 'B5', null, 'G5', null,
    'A5', null, 'E5', 'G5', 'E5', null, null, null,
    'F5', null, 'A5', 'C6', 'B5', 'A5', 'G5', null,
    'E5', 'D5', 'C5', 'D5', 'E5', null, null, null,
    'E5', null, 'G5', 'C6', 'D6', null, 'A5', 'G5',
    'A5', null, 'C6', 'B5', 'G5', null, null, null,
    'F5', 'G5', 'A5', 'G5', 'E5', 'D5', 'C5', 'E5',
    'D5', null, 'G5', 'E5', 'C5', null, null, null
  ];

  const BASS = [
    'C3', null, 'G3', null, 'C4', null, 'G3', null,
    'A3', null, 'E3', null, 'A3', null, 'E3', null,
    'F3', null, 'C4', null, 'F3', null, 'C4', null,
    'G3', null, 'D4', null, 'G3', null, 'B3', null,
    'C3', null, 'G3', null, 'E3', null, 'G3', null,
    'A3', null, 'E4', null, 'C4', null, 'E3', null,
    'F3', null, 'C4', null, 'G3', null, 'D4', null,
    'G3', null, 'B3', null, 'C3', null, 'G3', null
  ];

  function playBell(freq, start, dur, vol, dest, type = 'triangle') {
    if (!ctx || !freq) return;
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, start);
    g.gain.setValueAtTime(0.0001, start);
    g.gain.linearRampToValueAtTime(vol, start + 0.014);
    g.gain.exponentialRampToValueAtTime(0.0001, start + dur);
    osc.connect(g); g.connect(dest);
    osc.start(start); osc.stop(start + dur + 0.03);
  }

  function tickBGM() {
    if (!playing || !ctx || singing) return;
    const now = ctx.currentTime + 0.02;
    const mNote = MELODY[step % MELODY.length];
    const bNote = BASS[step % BASS.length];
    if (mNote && N[mNote]) {
      playBell(N[mNote], now, 0.42, 0.32, bgmGain, 'triangle');
      playBell(N[mNote] * 2, now, 0.16, 0.06, bgmGain, 'sine');
    }
    if (bNote && N[bNote]) {
      playBell(N[bNote], now, 0.55, 0.24, bgmGain, 'sine');
    }
    step = (step + 1) % MELODY.length;
  }

  function startBGM() {
    const c = ensureCtx();
    if (!c) return false;
    if (playing) return true;
    playing = true;
    if (!singing) tickBGM();
    timer = setInterval(tickBGM, 260);
    syncButtons();
    return true;
  }

  function stopBGM() {
    playing = false;
    if (timer) { clearInterval(timer); timer = null; }
    syncButtons();
  }

  function toggleBGM() {
    if (playing) stopBGM(); else startBGM();
    return playing;
  }

  function syncButtons() {
    document.querySelectorAll('[data-bgm-toggle]').forEach(btn => {
      btn.setAttribute('aria-pressed', String(playing));
      const lbl = btn.querySelector('.bgm-label');
      if (lbl) lbl.textContent = playing ? 'BGM On' : 'BGM Off';
      const ic = btn.querySelector('.bgm-ic');
      if (ic) ic.textContent = playing ? '🎵' : '🔇';
    });
  }

  const HBD_SCORE = [
    ['G4', null, 0.75, 'Happy'],
    ['G4', null, 0.25, 'Happy'],
    ['A4', 'C4', 1.0,  'Happy Birth-'],
    ['G4', 'E4', 1.0,  'Happy Birthday'],
    ['C5', 'G4', 1.0,  'Happy Birthday to'],
    ['B4', 'D4', 2.0,  'Happy Birthday to you! 🎵'],

    ['G4', null, 0.75, 'Happy'],
    ['G4', null, 0.25, 'Happy'],
    ['A4', 'G3', 1.0,  'Happy Birth-'],
    ['G4', 'B3', 1.0,  'Happy Birthday'],
    ['D5', 'F4', 1.0,  'Happy Birthday to'],
    ['C5', 'E4', 2.0,  'Happy Birthday to you! 🎶'],

    ['G4', null, 0.75, 'Happy'],
    ['G4', null, 0.25, 'Happy'],
    ['G5', 'C4', 1.0,  'Happy Birth-'],
    ['E5', 'G4', 1.0,  'Happy Birthday'],
    ['C5', 'E4', 1.0,  'dear sweet'],
    ['B4', 'F4', 1.0,  'dear sweet Lu-'],
    ['A4', 'A3', 2.0,  'dear sweet Luna! 🌙💗'],

    ['F5', null, 0.75, 'Happy'],
    ['F5', null, 0.25, 'Happy'],
    ['E5', 'C4', 1.0,  'Happy Birth-'],
    ['C5', 'G4', 1.0,  'Happy Birthday'],
    ['D5', 'B3', 1.0,  'Happy Birthday to'],
    ['C5', 'C4', 2.5,  'Happy 12 Months, Luna!! 🎂✨']
  ];

  function stopHappyBirthday() {
    singing = false;
    songTimeouts.forEach(id => clearTimeout(id));
    songTimeouts = [];
    if (resumeBgmAfterSong) {
      resumeBgmAfterSong = false;
      if (!playing) startBGM();
    }
  }

  function playHappyBirthday(onNote, onDone) {
    const c = ensureCtx();
    if (!c) { if (onDone) onDone(); return false; }
    if (singing) { stopHappyBirthday(); if (onDone) onDone(true); return false; }

    singing = true;
    resumeBgmAfterSong = playing;
    const beatMs = 360;
    let offsetMs = 0;

    HBD_SCORE.forEach(([mel, harm, beats, lyric], idx) => {
      const id = setTimeout(() => {
        if (!singing || !ctx) return;
        const now = ctx.currentTime + 0.01;
        const durSec = (beats * beatMs) / 1000;
        if (mel && N[mel]) {
          playBell(N[mel], now, durSec * 1.15, 0.44, sfxGain, 'triangle');
          playBell(N[mel] * 2, now, durSec * 0.65, 0.1, sfxGain, 'sine');
        }
        if (harm && N[harm]) playBell(N[harm], now, durSec * 1.2, 0.22, sfxGain, 'sine');
        if (onNote) onNote(lyric, idx);
      }, offsetMs);
      songTimeouts.push(id);
      offsetMs += beats * beatMs;
    });

    const endId = setTimeout(() => {
      singing = false;
      songTimeouts = [];
      if (onDone) onDone(false);
    }, offsetMs + 220);
    songTimeouts.push(endId);
    return true;
  }

  document.addEventListener('visibilitychange', () => {
    if (document.hidden && ctx) ctx.suspend().catch(() => {});
    else if (!document.hidden && (playing || singing) && ctx) ctx.resume().catch(() => {});
  });

  // ---- Synthesized Cute Cat & Party SFX ----
  const sfx = {
    equip() {
      const c = ensureCtx(); if (!c) return;
      const t = c.currentTime;
      playBell(N.E5, t, 0.16, 0.34, sfxGain, 'triangle');
      playBell(N.A5, t + 0.065, 0.22, 0.36, sfxGain, 'triangle');
      playBell(N.C6, t + 0.125, 0.26, 0.28, sfxGain, 'sine');
    },
    twirl() {
      const c = ensureCtx(); if (!c) return;
      const t = c.currentTime;
      ['C5', 'E5', 'G5', 'B5', 'C6'].forEach((n, i) => {
        playBell(N[n], t + i * 0.048, 0.22, 0.26, sfxGain, 'sine');
      });
    },
    fanfare() {
      const c = ensureCtx(); if (!c) return;
      const t = c.currentTime;
      ['C5', 'E5', 'G5', 'C6', 'G5', 'C6'].forEach((n, i) => {
        playBell(N[n], t + i * 0.085, i === 5 ? 0.55 : 0.16, 0.36, sfxGain, 'triangle');
      });
    },
    meow() {
      // Soft rising-then-falling kitten "mrr-oww" formant synth
      const c = ensureCtx(); if (!c) return;
      const t = c.currentTime;
      const osc = c.createOscillator();
      const flt = c.createBiquadFilter();
      const g = c.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(520, t);
      osc.frequency.exponentialRampToValueAtTime(860, t + 0.14);
      osc.frequency.exponentialRampToValueAtTime(600, t + 0.38);

      flt.type = 'bandpass';
      flt.frequency.setValueAtTime(1100, t);
      flt.frequency.linearRampToValueAtTime(1750, t + 0.15);
      flt.frequency.linearRampToValueAtTime(950, t + 0.38);
      flt.Q.value = 2.4;

      g.gain.setValueAtTime(0.001, t);
      g.gain.linearRampToValueAtTime(0.42, t + 0.06);
      g.gain.exponentialRampToValueAtTime(0.001, t + 0.42);

      osc.connect(flt); flt.connect(g); g.connect(sfxGain);
      osc.start(t); osc.stop(t + 0.44);
    },
    purr() {
      // Gentle warm 26Hz amplitude-modulated cat purr rumble
      const c = ensureCtx(); if (!c) return;
      const t = c.currentTime;
      const osc = c.createOscillator();
      const lfo = c.createOscillator();
      const lfoGain = c.createGain();
      const g = c.createGain();

      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(68, t);
      const flt = c.createBiquadFilter();
      flt.type = 'lowpass';
      flt.frequency.value = 180;

      lfo.frequency.value = 25;
      lfoGain.gain.value = 0.14;
      lfo.connect(lfoGain);
      lfoGain.connect(g.gain);

      g.gain.setValueAtTime(0.001, t);
      g.gain.linearRampToValueAtTime(0.24, t + 0.12);
      g.gain.linearRampToValueAtTime(0.2, t + 0.8);
      g.gain.exponentialRampToValueAtTime(0.001, t + 1.15);

      osc.connect(flt); flt.connect(g); g.connect(sfxGain);
      osc.start(t); lfo.start(t);
      osc.stop(t + 1.18); lfo.stop(t + 1.18);
    },
    lick() {
      const c = ensureCtx(); if (!c) return;
      const t = c.currentTime;
      [0, 0.24, 0.48].forEach(off => {
        const osc = c.createOscillator();
        const g = c.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(420, t + off);
        osc.frequency.exponentialRampToValueAtTime(790, t + off + 0.09);
        g.gain.setValueAtTime(0.001, t + off);
        g.gain.linearRampToValueAtTime(0.2, t + off + 0.02);
        g.gain.exponentialRampToValueAtTime(0.001, t + off + 0.12);
        osc.connect(g); g.connect(sfxGain);
        osc.start(t + off); osc.stop(t + off + 0.13);
      });
    },
    knead() {
      const c = ensureCtx(); if (!c) return;
      const t = c.currentTime;
      this.purr();
      [0, 0.26, 0.52, 0.78].forEach((off, i) => {
        playBell(i % 2 === 0 ? 190 : 215, t + off, 0.1, 0.18, sfxGain, 'sine');
      });
    },
    yawn() {
      const c = ensureCtx(); if (!c) return;
      const t = c.currentTime;
      const osc = c.createOscillator();
      const g = c.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(520, t + 0.15);
      osc.frequency.exponentialRampToValueAtTime(340, t + 0.85);
      g.gain.setValueAtTime(0.001, t + 0.15);
      g.gain.linearRampToValueAtTime(0.18, t + 0.35);
      g.gain.exponentialRampToValueAtTime(0.001, t + 0.9);
      osc.connect(g); g.connect(sfxGain);
      osc.start(t + 0.15); osc.stop(t + 0.92);
    },
    scratch() {
      const c = ensureCtx(); if (!c) return;
      const t = c.currentTime;
      for (let k = 0; k < 5; k++) {
        const off = k * 0.12;
        const buf = c.createBuffer(1, c.sampleRate * 0.05, c.sampleRate);
        const d = buf.getChannelData(0);
        for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * Math.sin((i / d.length) * Math.PI);
        const src = c.createBufferSource();
        src.buffer = buf;
        const flt = c.createBiquadFilter();
        flt.type = 'bandpass'; flt.frequency.value = 1400 + k * 90;
        const g = c.createGain();
        g.gain.setValueAtTime(0.18, t + off);
        src.connect(flt); flt.connect(g); g.connect(sfxGain);
        src.start(t + off);
      }
    },
    swat() {
      const c = ensureCtx(); if (!c) return;
      const t = c.currentTime;
      [0, 0.24].forEach(off => {
        const buf = c.createBuffer(1, c.sampleRate * 0.11, c.sampleRate);
        const d = buf.getChannelData(0);
        for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * Math.sin((i / d.length) * Math.PI);
        const src = c.createBufferSource();
        src.buffer = buf;
        const flt = c.createBiquadFilter();
        flt.type = 'bandpass';
        flt.frequency.setValueAtTime(1600, t + off);
        flt.frequency.exponentialRampToValueAtTime(420, t + off + 0.11);
        const g = c.createGain();
        g.gain.setValueAtTime(0.32, t + off);
        src.connect(flt); flt.connect(g); g.connect(sfxGain);
        src.start(t + off);
      });
    },
    nom() {
      const c = ensureCtx(); if (!c) return;
      const t = c.currentTime;
      [0, 0.16, 0.32].forEach((off, idx) => {
        const osc = c.createOscillator();
        const g = c.createGain();
        osc.type = 'triangle';
        const base = idx === 2 ? 560 : 440;
        osc.frequency.setValueAtTime(base, t + off);
        osc.frequency.exponentialRampToValueAtTime(base * 1.45, t + off + 0.07);
        g.gain.setValueAtTime(0.001, t + off);
        g.gain.linearRampToValueAtTime(0.28, t + off + 0.015);
        g.gain.exponentialRampToValueAtTime(0.001, t + off + 0.1);
        osc.connect(g); g.connect(sfxGain);
        osc.start(t + off); osc.stop(t + off + 0.11);
      });
    },
    blow() {
      const c = ensureCtx(); if (!c) return;
      const t = c.currentTime;
      const buf = c.createBuffer(1, c.sampleRate * 0.14, c.sampleRate);
      const data = buf.getChannelData(0);
      for (let i = 0; i < data.length; i++) data[i] = (Math.random() * 2 - 1) * Math.sin((i / data.length) * Math.PI);
      const src = c.createBufferSource();
      src.buffer = buf;
      const filter = c.createBiquadFilter();
      filter.type = 'bandpass'; filter.frequency.setValueAtTime(900, t);
      const g = c.createGain();
      g.gain.setValueAtTime(0.24, t);
      g.gain.exponentialRampToValueAtTime(0.001, t + 0.14);
      src.connect(filter); filter.connect(g); g.connect(sfxGain);
      src.start(t);
    },
    pop() {
      const c = ensureCtx(); if (!c) return;
      const t = c.currentTime;
      const osc = c.createOscillator();
      const g = c.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(640, t);
      osc.frequency.exponentialRampToValueAtTime(120, t + 0.09);
      g.gain.setValueAtTime(0.42, t);
      g.gain.exponentialRampToValueAtTime(0.001, t + 0.095);
      osc.connect(g); g.connect(sfxGain);
      osc.start(t); osc.stop(t + 0.1);
    },
    boop() {
      const c = ensureCtx(); if (!c) return;
      const t = c.currentTime;
      const osc = c.createOscillator();
      const g = c.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(520, t);
      osc.frequency.exponentialRampToValueAtTime(980, t + 0.08);
      g.gain.setValueAtTime(0.001, t);
      g.gain.linearRampToValueAtTime(0.32, t + 0.015);
      g.gain.exponentialRampToValueAtTime(0.001, t + 0.13);
      osc.connect(g); g.connect(sfxGain);
      osc.start(t); osc.stop(t + 0.14);
    },
    shutter() {
      const c = ensureCtx(); if (!c) return;
      const t = c.currentTime;
      const buf = c.createBuffer(1, c.sampleRate * 0.09, c.sampleRate);
      const data = buf.getChannelData(0);
      for (let i = 0; i < data.length; i++) data[i] = (Math.random() * 2 - 1) * Math.exp(-i / (c.sampleRate * 0.018));
      const src = c.createBufferSource();
      const g = c.createGain();
      src.buffer = buf;
      g.gain.setValueAtTime(0.45, t);
      src.connect(g); g.connect(sfxGain);
      src.start(t);
      playBell(N.C6, t + 0.05, 0.18, 0.25, sfxGain, 'sine');
    },
    hit() {
      const c = ensureCtx(); if (!c) return;
      const t = c.currentTime;
      playBell(185, t, 0.18, 0.35, sfxGain, 'sawtooth');
      playBell(135, t + 0.07, 0.22, 0.3, sfxGain, 'sawtooth');
    },
    catchTreat() {
      const c = ensureCtx(); if (!c) return;
      const t = c.currentTime;
      playBell(N.G5, t, 0.14, 0.26, sfxGain, 'sine');
      playBell(N.C6, t + 0.05, 0.18, 0.28, sfxGain, 'sine');
    },
    moonChime(tapNum = 1) {
      const c = ensureCtx(); if (!c) return;
      const t = c.currentTime;
      const base = tapNum === 1 ? N.G5 : N.B5;
      playBell(base, t, 0.28, 0.3, sfxGain, 'sine');
      playBell(base * 1.5, t + 0.06, 0.32, 0.18, sfxGain, 'triangle');
    },
    zoomies() {
      const c = ensureCtx(); if (!c) return;
      const t = c.currentTime;
      const riff = ['C5', 'E5', 'G5', 'C6', 'D6', 'C6', 'A5', 'G5', 'E5', 'G5', 'B5', 'D6', 'C6'];
      riff.forEach((n, i) => {
        playBell(N[n], t + i * 0.068, 0.16, 0.3, sfxGain, i % 2 === 0 ? 'triangle' : 'sine');
      });
      setTimeout(() => this.meow(), 260);
      setTimeout(() => this.twirl(), 1150);
    }
  };

  global.LunaAudio = {
    startBGM, stopBGM, toggleBGM, isPlaying: () => playing,
    playHappyBirthday, stopHappyBirthday, isSinging: () => singing,
    sfx
  };
})(window);
```

## File: favicon.svg
```xml
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64">
  <defs>
    <radialGradient id="bg" cx="45%" cy="35%" r="75%">
      <stop offset="0%" stop-color="#2a1f6d"/>
      <stop offset="100%" stop-color="#0b0f30"/>
    </radialGradient>
    <radialGradient id="iris" cx="38%" cy="32%" r="72%">
      <stop offset="0%" stop-color="#ffd96b"/>
      <stop offset="100%" stop-color="#d48418"/>
    </radialGradient>
  </defs>
  <rect width="64" height="64" rx="15" fill="url(#bg)"/>
  <!-- Golden crescent moon -->
  <path d="M48 8 A11 11 0 1 0 56 24 A8.5 8.5 0 1 1 48 8 Z" fill="#ffe27a"/>
  <circle cx="13" cy="14" r="1.4" fill="#fff7cc"/>
  <circle cx="21" cy="9" r="1" fill="#ffb8d4"/>
  <!-- Cute Luna cat head -->
  <polygon points="17,31 14,15 28,24" fill="#ffffff"/>
  <polygon points="18.5,28 16.8,18.8 25,24.2" fill="#f9c0cf"/>
  <polygon points="47,31 50,15 36,24" fill="#ffffff"/>
  <polygon points="45.5,28 47.2,18.8 39,24.2" fill="#f9c0cf"/>
  <ellipse cx="32" cy="39" rx="20" ry="16.5" fill="#ffffff"/>
  <ellipse cx="19.5" cy="43.5" rx="4" ry="2.4" fill="#ffb3c6" opacity="0.8"/>
  <ellipse cx="44.5" cy="43.5" rx="4" ry="2.4" fill="#ffb3c6" opacity="0.8"/>
  <!-- Amber eyes -->
  <circle cx="24" cy="37" r="5" fill="url(#iris)" stroke="#c48318" stroke-width="0.9"/>
  <ellipse cx="24" cy="37" rx="2.1" ry="3.5" fill="#231429"/>
  <circle cx="22.4" cy="35.3" r="1.3" fill="#ffffff"/>
  <circle cx="40" cy="37" r="5" fill="url(#iris)" stroke="#c48318" stroke-width="0.9"/>
  <ellipse cx="40" cy="37" rx="2.1" ry="3.5" fill="#231429"/>
  <circle cx="38.4" cy="35.3" r="1.3" fill="#ffffff"/>
  <!-- Pink nose & smile -->
  <polygon points="29.4,42 34.6,42 32,45.2" fill="#f4a0b6"/>
  <path d="M32 45.2 Q30 48.4 26.8 47 M32 45.2 Q34 48.4 37.2 47" fill="none" stroke="#b9889a" stroke-width="1.2" stroke-linecap="round"/>
</svg>
```

## File: fx.js
```javascript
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
```

## File: index.html
```html
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
  <title>Luna's Club 🌙 — Happy 12 Months (1st Birthday)!</title>
  <meta name="theme-color" content="#080c24">
  <meta name="apple-mobile-web-app-capable" content="yes">
  <meta name="apple-mobile-web-app-status-bar-style" content="black-translucent">
  <meta name="apple-mobile-web-app-title" content="Luna's Club">
  <meta name="description" content="Welcome to Luna's Club! Celebrating 12 months (1 whole year!) of the cutest little moon.">
  <meta name="author" content="Karanvir Ghai">

  <!-- WhatsApp, Instagram & Social Rich Link Preview (Open Graph) -->
  <meta property="og:type" content="website">
  <meta property="og:site_name" content="Luna's Club">
  <meta property="og:url" content="https://cournel046.github.io/Luna-s-Club/">
  <meta property="og:title" content="Luna's 1st Birthday Club 🌙">
  <meta property="og:description" content="Happy 12 months, little moon! Pet Luna, try 62+ outfits, explore her 12-star memory map &amp; blow out 12 birthday candles.">
  <meta property="og:image" content="https://cournel046.github.io/Luna-s-Club/og-preview.jpg">
  <meta property="og:image:type" content="image/jpeg">
  <meta property="og:image:width" content="1200">
  <meta property="og:image:height" content="630">
  <meta property="og:image:alt" content="Luna surrounded by hearts — Luna's 1st Birthday Club">
  <meta name="twitter:card" content="summary_large_image">
  <meta name="twitter:title" content="Luna's 1st Birthday Club 🌙">
  <meta name="twitter:description" content="Happy 12 months, little moon! Pet Luna, try 62+ outfits, explore her 12-star memory map &amp; blow out 12 birthday candles.">
  <meta name="twitter:image" content="https://cournel046.github.io/Luna-s-Club/og-preview.jpg">

  <!-- Custom Luna Favicon & Home-Screen App Mode -->
  <link rel="icon" type="image/svg+xml" href="favicon.svg">
  <link rel="icon" type="image/png" sizes="192x192" href="icon-192.png">
  <link rel="apple-touch-icon" sizes="180x180" href="apple-touch-icon.png">
  <link rel="manifest" href="manifest.json">

  <link rel="stylesheet" href="style.css">
</head>
<body>
  <!-- Fixed seamless night sky + 60fps Canvas Living Sky & FX -->
  <div id="backdrop" aria-hidden="true"></div>
  <canvas id="sky-canvas" aria-hidden="true"></canvas>
  <button id="secretMoon" class="moon" type="button" aria-label="Glowing moon"></button>
  <canvas id="fx-canvas" aria-hidden="true"></canvas>

  <!-- Secret 3 AM Zoomies Overlay (triggered by tapping the moon 3 times) -->
  <div id="zoomies-layer" class="zoomies-layer" hidden aria-live="polite">
    <div id="zoomies-toast" class="zoomies-toast">⚡ 3:00 AM ZOOMIES ACTIVATED!! ⚡</div>
    <div id="zoomies-runner" class="zoomies-runner">
      <svg id="zoomie-luna" class="luna-svg zoomie-luna-svg" viewBox="0 0 240 270" aria-hidden="true"></svg>
    </div>
  </div>

  <!-- Floating Global Cute BGM Toggle (top-left) -->
  <button id="globalBgmBtn" class="bgm-pill" type="button" data-bgm-toggle aria-pressed="false" aria-label="Toggle cute background music">
    <span class="bgm-ic">🔇</span>
    <span class="bgm-label">BGM Off</span>
  </button>

  <!-- Shared SVG Gradients (outside route views so all Luna instances render cleanly) -->
  <svg id="shared-defs" width="0" height="0" style="position:absolute;pointer-events:none" aria-hidden="true">
    <defs>
      <radialGradient id="fur" cx="40%" cy="30%" r="80%">
        <stop offset="0" stop-color="#ffffff"/>
        <stop offset="1" stop-color="#e5e1f7"/>
      </radialGradient>
      <radialGradient id="furShade" cx="40%" cy="28%" r="82%">
        <stop offset="0" stop-color="#f7f5ff"/>
        <stop offset="1" stop-color="#d8d2ef"/>
      </radialGradient>
      <radialGradient id="amberIris" cx="38%" cy="32%" r="72%">
        <stop offset="0" stop-color="#ffd56b"/>
        <stop offset="65%" stop-color="#e8a42e"/>
        <stop offset="100%" stop-color="#c97b14"/>
      </radialGradient>
      <linearGradient id="crownGold" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stop-color="#ffe57f"/>
        <stop offset="1" stop-color="#e5a928"/>
      </linearGradient>
      <linearGradient id="gPinkSilk" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stop-color="#ffb8d9"/>
        <stop offset="1" stop-color="#ff6da8"/>
      </linearGradient>
      <linearGradient id="gRainbow" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stop-color="#ff7a9e"/>
        <stop offset="25%" stop-color="#ffbe6b"/>
        <stop offset="50%" stop-color="#fff07a"/>
        <stop offset="75%" stop-color="#7be8a5"/>
        <stop offset="100%" stop-color="#87bfff"/>
      </linearGradient>
      <linearGradient id="gFairy" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stop-color="#b8f2ff"/>
        <stop offset="55%" stop-color="#d4b8ff"/>
        <stop offset="100%" stop-color="#ffb8de"/>
      </linearGradient>
    </defs>
  </svg>

  <main id="app">
    <!-- ==================== VIEW 1: LUNA'S CLUB (HOME) ==================== -->
    <section id="view-club" class="view active" data-route="club" aria-label="Welcome to Luna's Club">
      <header class="hero-head anim-stagger">
        <p class="hero-whisper">✦ a little celebration for our favourite moon ✦</p>
        <h1>Welcome to Luna's Club <span class="hero-moon" aria-hidden="true">🌙</span></h1>
        <p class="sub">One whole year of being loved.</p>
        <p class="hero-note">Tiny paws, curious eyes, endless mischief.</p>
      </header>

      <div class="luna-stage anim-stagger">
        <svg id="luna" class="luna-svg" viewBox="0 0 240 270" role="img" aria-label="Animated cartoon of Luna, a fluffy white cat with amber eyes. Tap her to pet her."></svg>
      </div>

      <p id="msg" class="speech anim-stagger" aria-live="polite">Hi! I'm Luna. Pet my head, scratch my chin, or boop my nose! 🐾</p>

      <div class="row props-row anim-stagger" role="group" aria-label="Quick dress up Luna">
        <button id="bParty" class="chip" aria-pressed="false">🎉 Party Hat</button>
        <button id="bCrown" class="chip" aria-pressed="false">👑 Crown</button>
        <button id="bShades" class="chip" aria-pressed="false">😎 Shades</button>
        <button id="bBow" class="chip" aria-pressed="false">🎀 Bow Tie</button>
      </div>

      <div class="row cat-acts-row anim-stagger" role="group" aria-label="Play with Luna">
        <button class="chip small act-pill" data-cat-act="groom" type="button">👅 Wash Paw</button>
        <button class="chip small act-pill" data-cat-act="biscuits" type="button">🐾 Biscuits</button>
        <button class="chip small act-pill" data-cat-act="stretch" type="button">🥱 Stretch</button>
        <button class="chip small act-pill" data-cat-act="earscratch" type="button">🐱 Scratch</button>
        <button class="chip small act-pill" data-cat-act="swat" type="button">😼 Swat</button>
        <button class="chip small act-pill" data-cat-act="loaf" type="button">🍞 Loaf</button>
      </div>

      <p class="meta-stat anim-stagger" id="count">Pets for Luna: 0</p>
    </section>

    <!-- ==================== VIEW 2: GAMES ARCADE ==================== -->
    <section id="view-games" class="view" data-route="games" aria-label="Luna's Games">
      <div id="games-shell" class="games-shell anim-stagger">
        <div class="games-topbar">
          <div class="game-tabs" role="tablist" aria-label="Choose a game">
            <button class="gtab active" data-game="dress" role="tab" aria-selected="true">👗 Dress Up</button>
            <button class="gtab" data-game="catch" role="tab" aria-selected="false">🐟 Treat Catch</button>
            <button class="gtab" data-game="knock" role="tab" aria-selected="false">😼 Knock Off</button>
            <button class="gtab" data-game="laser" role="tab" aria-selected="false">🔴 Laser</button>
          </div>
          <div class="topbar-actions">
            <button class="mini-icon-btn" type="button" data-bgm-toggle aria-pressed="false" aria-label="Toggle music">
              <span class="bgm-ic">🔇</span>
            </button>
            <button id="btnFullscreen" class="fs-btn" type="button" aria-label="Toggle fullscreen">
              <span class="fs-icon">⛶</span> <span class="fs-label">Full</span>
            </button>
          </div>
        </div>

        <!-- ===== GAME 1 (ULTIMATE): DRESS UP LUNA ===== -->
        <div id="panel-dress" class="game-panel active">
          <div class="dress-layout">
            <div class="dress-stage-col">
              <div id="dress-stage" class="dress-stage">
                <div class="stage-sparkles" aria-hidden="true"></div>
                <div id="dress-flash" class="camera-flash" aria-hidden="true"></div>
                <div class="stage-top-badges">
                  <span id="styleRating" class="rating-pill">10/10 Natural Fluff ✨</span>
                  <span id="wardrobeCount" class="count-pill">0 worn • 62 items</span>
                </div>

                <div class="dress-luna-wrap">
                  <svg id="dress-luna" class="luna-svg dress-luna-svg" viewBox="0 0 240 270" role="img" aria-label="Full body Luna on her dress-up runway. Tap her to see a cute act!"></svg>
                </div>

                <p id="dress-comment" class="dress-bubble" aria-live="polite">Pick an outfit &amp; watch me twirl! ✨🐾</p>
              </div>

              <div class="dress-actions">
                <button id="btnSurprise" class="chip small act-btn" type="button">🎲 Surprise</button>
                <button id="btnPose" class="chip small act-btn" type="button">✨ Cute Act</button>
                <button id="btnSnap" class="primary-btn small-primary" type="button">📸 Snap</button>
                <button id="btnClearOutfit" class="chip small act-btn" type="button">↺ Reset</button>
              </div>
            </div>

            <div class="dress-drawer">
              <div id="catTabs" class="cat-tabs" role="tablist" aria-label="Wardrobe categories"></div>
              <div id="itemGrid" class="item-grid" role="list"></div>
            </div>
          </div>
        </div>

        <!-- ===== GAME 2: TREAT CATCH ===== -->
        <div id="panel-catch" class="game-panel">
          <p class="hint">Drag or use arrow keys to move Luna. Catch fish (+1) &amp; hearts (+3), dodge cucumbers! 🥒</p>
          <div id="game" class="arena">
            <div id="over" class="overlay">
              <strong class="ov-title">Treat Catch 🐟</strong>
              <span class="ov-sub">Luna plays in her current Dress-Up outfit!</span>
              <button class="primary-btn" id="btnStartCatch">Play</button>
            </div>
          </div>
          <div id="hud" class="hud">
            <span id="sc">Score: 0</span>
            <span id="lv">Lives: 9</span>
            <span id="bs">Best: 0</span>
          </div>
        </div>

        <!-- ===== GAME 3: KNOCK IT OFF! ===== -->
        <div id="panel-knock" class="game-panel">
          <p class="hint" id="km">Tap things to help Luna bat them off the table 😼</p>
          <div id="tbl" class="arena tbl-arena">
            <div class="shelf-cat" aria-hidden="true">👀</div>
            <div id="items"></div>
            <div id="edge"></div>
          </div>
          <div class="hud">
            <span id="kc">Knocked off: 0 / 7</span>
            <button id="kr" class="chip small">↺ Reset table</button>
          </div>
        </div>

        <!-- ===== GAME 4: LASER CHASE ===== -->
        <div id="panel-laser" class="game-panel">
          <p class="hint">Tap the glowing red laser dot before it zips away! 20 seconds on the clock 🔴</p>
          <div id="laser-arena" class="arena laser-arena">
            <div id="laser-over" class="overlay">
              <strong class="ov-title">Laser Chase 🔴</strong>
              <span class="ov-sub">Catch as many dots as you can in 20s!</span>
              <button class="primary-btn" id="btnStartLaser">Start Chase</button>
            </div>
            <button id="laser-dot" class="laser-dot" type="button" aria-label="Catch the laser dot"></button>
            <div id="laser-pounce" class="laser-pounce" aria-hidden="true">🐾</div>
          </div>
          <div class="hud">
            <span id="lsc">Caught: 0</span>
            <span id="ltm">Time: 20s</span>
            <span id="lbs">Best: 0</span>
          </div>
        </div>
      </div>
    </section>

    <!-- ==================== VIEW 3: STAR MAP ==================== -->
    <section id="view-stars" class="view" data-route="stars" aria-label="Luna's Star Map">
      <header class="view-head anim-stagger">
        <h2>Luna's Star Map ✨</h2>
        <p class="hint">Tap all 12 stars to light up her 12-month constellation</p>
      </header>

      <div id="const" class="anim-stagger">
        <svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true"></svg>
      </div>

      <p id="prog" class="meta-stat anim-stagger">Stars found: 0 / 12</p>

      <article id="card" class="memory-card" aria-live="polite">
        <div id="card-body"></div>
        <div class="card-nav">
          <button id="starPrev" class="chip small" type="button">← Prev</button>
          <span id="starIndex" class="meta-stat">1 / 12</span>
          <button id="starNext" class="chip small" type="button">Next →</button>
        </div>
      </article>
    </section>

    <!-- ==================== VIEW 4: MANDATORY FULLSCREEN BIRTHDAY CAKE PARTY ==================== -->
    <section id="view-cake" class="view cake-fullscreen-view" data-route="cake" aria-label="Luna's Birthday Party Cake">

      <!-- Cute Theatrical Intro Curtain (Triggers Mandatory Fullscreen on Tap) -->
      <div id="cake-intro" class="cake-intro" role="dialog" aria-modal="true" aria-label="Enter Luna's Birthday Party">
        <div id="curtainL" class="curtain curtain-l" aria-hidden="true"></div>
        <div id="curtainR" class="curtain curtain-r" aria-hidden="true"></div>

        <div id="introContent" class="intro-content">
          <p class="intro-whisper">✦ a little celebration for our favourite moon ✦</p>
          <div class="intro-peek-stage">
            <svg id="intro-luna" class="luna-svg intro-luna-svg" viewBox="0 0 240 270" aria-hidden="true"></svg>
            <div id="introGift" class="intro-gift" aria-hidden="true">
              <div class="gift-lid">
                <span class="gift-bow-l"></span>
                <span class="gift-bow-r"></span>
              </div>
              <div class="gift-box">
                <span class="gift-tag">12</span>
              </div>
            </div>
          </div>
          <h2 class="intro-title">One whole year of being loved. 🌙</h2>
          <p class="intro-sub">Tiny paws, soft purrs, curious eyes and a thousand little moments worth keeping.</p>
          <p class="intro-dedication">Made with love, just for you, Luna. ♡</p>
          <button id="btnEnterParty" class="primary-btn intro-cta" type="button">
            Come celebrate with me ♡
          </button>
        </div>
      </div>

      <!-- Full-Viewport Edge-to-Edge Birthday Party Stage -->
      <div id="cake-stage" class="cake-full-stage flavor-strawberry" style="--glow:1">
        <!-- Full-Width Party Bunting -->
        <div class="bunting" aria-hidden="true">
          <i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i>
        </div>

        <!-- Sweeping Disco Starlight Spotlights (activate when candles blown out!) -->
        <div class="spotlights" aria-hidden="true">
          <div class="beam beam-1"></div>
          <div class="beam beam-2"></div>
        </div>

        <!-- Warm Ambient Candlelight Aura -->
        <div class="candle-aura" aria-hidden="true"></div>

        <!-- 6 Glossy Poppable Balloons spanning Left & Right Full Viewport -->
        <div id="party-balloons" class="party-balloons">
          <button class="p-balloon pb1" data-color="#ff6fa8" type="button" aria-label="Pop pink balloon"></button>
          <button class="p-balloon pb2" data-color="#ffe27a" type="button" aria-label="Pop gold balloon"></button>
          <button class="p-balloon pb3" data-color="#b794ff" type="button" aria-label="Pop lavender balloon"></button>
          <button class="p-balloon pb4" data-color="#76d8ff" type="button" aria-label="Pop sky balloon"></button>
          <button class="p-balloon pb5" data-color="#ff9970" type="button" aria-label="Pop peach balloon"></button>
          <button class="p-balloon pb6" data-color="#78e8a8" type="button" aria-label="Pop mint balloon"></button>
        </div>

        <!-- Top Party Header Bar -->
        <div class="cake-hud-bar">
          <div class="cake-hud-left">
            <span id="cakeBadge" class="rating-pill">🕯️ 12 / 12 Candles Lit</span>
          </div>
          <div class="flavor-row" role="group" aria-label="Choose cake flavor">
            <button class="flv-btn active" data-flavor="strawberry" type="button">🍓 Strawberry</button>
            <button class="flv-btn" data-flavor="moonlit" type="button">🌙 Moonlit</button>
            <button class="flv-btn" data-flavor="choco" type="button">🍫 Choco-Tuna</button>
            <button class="flv-btn" data-flavor="funfetti" type="button">🌈 Funfetti</button>
          </div>
          <div class="cake-hud-right">
            <button id="bConfetti" class="chip small" type="button">🎆 Fireworks</button>
          </div>
        </div>

        <!-- Massive Centerpiece: Birthday Luna + Cinema 2-Tier Cake -->
        <div class="cake-centerpiece">
          <div class="cake-scene-title" aria-hidden="true">
            <span class="scene-kicker">a whole year with our little moon</span>
            <strong>Happy Birthday, Luna!</strong>
            <small>So much love, packed into twelve little months.</small>
          </div>
          <div class="cake-luna-wrap">
            <svg id="cake-luna" class="luna-svg cake-luna-svg" viewBox="0 0 240 270" role="img" aria-label="Birthday Luna excited for her cake"></svg>
            <span id="flyingSlice" class="flying-slice" aria-hidden="true">🍰</span>
          </div>

          <div id="cake" class="cake-wrap" data-eaten="0">
            <div id="cn" aria-label="12 birthday candles — tap, swipe, or blow to extinguish"></div>
            <div class="tier t1">
              <div class="icing-drips"></div>
              <div class="tier-gloss" aria-hidden="true"></div>
              <div class="sprinkles" aria-hidden="true"></div>
              <div class="cake-berries" aria-hidden="true"><i></i><i></i><i></i></div>
              <div class="cake-pearls" aria-hidden="true"></div>
            </div>
            <div class="tier t2">
              <div class="icing-drips"></div>
              <div class="tier-gloss" aria-hidden="true"></div>
              <div class="sprinkles" aria-hidden="true"></div>
              <div class="cake-piped-border" aria-hidden="true"></div>
              <span class="cake-sugar-name" aria-hidden="true">LUNA</span>
              <span class="cake-medal" aria-hidden="true">12</span>
            </div>
            <div class="plate"></div>
            <div class="cake-crumbs" aria-hidden="true">✨ 🍰 ✨</div>
          </div>
        </div>

        <!-- Live Mic Breath Meter + Speech + Party Controls -->
        <div class="cake-footer">
          <div id="mic-meter-wrap" class="mic-meter-wrap" hidden>
            <div id="mic-meter" class="mic-meter"></div>
          </div>

          <p id="cmsg" class="speech cake-speech" aria-live="polite"></p>
          <p class="cake-footer-note">Make a wish, little moon. This day is all yours. <span aria-hidden="true">✦</span></p>

          <div class="cake-controls">
            <button id="bSing" class="chip" type="button">🎵 Sing Happy Birthday</button>
            <button id="bBlow" class="primary-btn" type="button">🎤 Blow Candles</button>
            <button id="bFeed" class="primary-btn feed-btn" type="button" hidden>🍰 Cut &amp; Feed Luna!</button>
            <button id="bRelight" class="chip" type="button">🔥 Relight</button>
          </div>
        </div>
      </div>
    </section>

    <footer class="micro-footer">Gift for Luna by Karanvir Ghai 🌙</footer>
  </main>

  <!-- Snapshot Polaroid Preview Modal -->
  <div id="snapModal" class="modal" hidden role="dialog" aria-modal="true" aria-label="Luna Portrait Snapshot">
    <div class="modal-card">
      <div class="modal-head">
        <strong>Luna's Portrait 📸</strong>
        <button id="btnCloseSnap" class="chip small" type="button" aria-label="Close portrait">✕</button>
      </div>
      <img id="snapPreview" alt="Luna birthday dress-up portrait">
      <p class="hint">Save to your phone or share with friends!</p>
      <div class="row">
        <a id="btnDownloadSnap" class="primary-btn link-btn" download="luna-12-months-look.png">⬇ Download Portrait</a>
      </div>
    </div>
  </div>

  <!-- Persistent Floating Bottom Dock Navigation -->
  <nav id="dock" class="dock" aria-label="Main navigation">
    <a href="#club" class="nav-item active" data-route="club">
      <span class="nav-ic">🐾</span>
      <span class="nav-tx">Club</span>
    </a>
    <a href="#games" class="nav-item" data-route="games">
      <span class="nav-ic">🎮</span>
      <span class="nav-tx">Games</span>
    </a>
    <a href="#stars" class="nav-item" data-route="stars">
      <span class="nav-ic">✨</span>
      <span class="nav-tx">Stars</span>
    </a>
    <a href="#cake" class="nav-item" data-route="cake">
      <span class="nav-ic">🎂</span>
      <span class="nav-tx">Cake</span>
    </a>
  </nav>

  <!-- 100% Zero-Dependency 60fps Spring + Analytical 2-Bone IK Engine -->
  <script src="fx.js"></script>
  <script src="bgm.js"></script>
  <script src="wardrobe.js"></script>
  <script src="luna-rig.js"></script>
  <script src="app.js"></script>
</body>
</html>
```

## File: luna-rig.js
```javascript
(function (global) {
  'use strict';

  let uidCounter = 0;

  // =========================================================================
  // TINY ZERO-DEPENDENCY UI SPRING/EASE ANIMATOR (zero external dependencies)
  // =========================================================================
  const EASES = {
    linear: t => t,
    outQuad: t => 1 - (1 - t) * (1 - t),
    inQuad: t => t * t,
    inOutQuad: t => t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2,
    outCubic: t => 1 - Math.pow(1 - t, 3),
    inOutQuart: t => t < 0.5 ? 8 * t * t * t * t : 1 - Math.pow(-2 * t + 2, 4) / 2,
    outBack: t => { const c1 = 1.70158, c3 = c1 + 1; return 1 + c3 * Math.pow(t - 1, 3) + c1 * Math.pow(t - 1, 2); },
    outElastic: t => {
      if (t <= 0) return 0; if (t >= 1) return 1;
      return Math.pow(2, -10 * t) * Math.sin((t * 10 - 0.75) * (2 * Math.PI / 3)) + 1;
    }
  };

  function tween(durMs, onUpdate, opts = {}) {
    const ease = EASES[opts.ease || 'outCubic'] || EASES.outCubic;
    const delay = opts.delay || 0;
    const start = performance.now() + delay;
    let cancelled = false;
    function tick(now) {
      if (cancelled) return;
      if (now < start) return requestAnimationFrame(tick);
      const raw = durMs <= 0 ? 1 : Math.min(1, (now - start) / durMs);
      onUpdate(ease(raw), raw);
      if (raw < 1) requestAnimationFrame(tick);
      else if (opts.onComplete) opts.onComplete();
    }
    requestAnimationFrame(tick);
    return () => { cancelled = true; };
  }

  global.LunaTween = { tween, EASES };

  // =========================================================================
  // SECOND-ORDER SPRING PHYSICS (120Hz/60Hz frame-rate independent)
  // =========================================================================
  function makeSpring(val, stiffness = 170, damping = 18) {
    return { v: val, vel: 0, t: val, k: stiffness, d: damping };
  }

  function stepSpring(s, dt) {
    // Sub-step if dt > 0.018 so springs never explode on slow frames
    const steps = dt > 0.018 ? 2 : 1;
    const h = dt / steps;
    for (let i = 0; i < steps; i++) {
      const f = s.k * (s.t - s.v) - s.d * s.vel;
      s.vel += f * h;
      s.v += s.vel * h;
    }
    return s.v;
  }

  // =========================================================================
  // ANALYTICAL 2-BONE INVERSE KINEMATICS (Guarantees Outward Natural Elbows!)
  // elbowSide: -1 = always bend left, +1 = always bend right
  // =========================================================================
  function solveIK2Bone(sx, sy, tx, ty, L1, L2, elbowSide) {
    let dx = tx - sx;
    let dy = ty - sy;
    let d = Math.hypot(dx, dy);
    const maxR = (L1 + L2) * 0.985;
    const minR = Math.abs(L1 - L2) + 4.0;
    if (d < 0.001) { d = minR; dx = 0; dy = 1; }
    if (d > maxR) {
      const sc = maxR / d; dx *= sc; dy *= sc; d = maxR;
      tx = sx + dx; ty = sy + dy;
    } else if (d < minR) {
      const sc = minR / d; dx *= sc; dy *= sc; d = minR;
      tx = sx + dx; ty = sy + dy;
    }
    const a = (L1 * L1 - L2 * L2 + d * d) / (2 * d);
    const h = Math.sqrt(Math.max(0, L1 * L1 - a * a));
    const mx = sx + a * (dx / d);
    const my = sy + a * (dy / d);
    const px = -dy / d;
    const py = dx / d;

    const c1x = mx + h * px, c1y = my + h * py;
    const c2x = mx - h * px, c2y = my - h * py;
    const pick1 = elbowSide < 0 ? (c1x <= c2x) : (c1x >= c2x);
    return {
      ex: pick1 ? c1x : c2x,
      ey: pick1 ? c1y : c2y,
      tx, ty
    };
  }

  // =========================================================================
  // COHESIVE VECTOR CAT SVG BUILDER (Unique clipPath IDs per instance!)
  // =========================================================================
  function buildSkeletonSVG(uid) {
    const clipL = 'luna-ec-l-' + uid;
    const clipR = 'luna-ec-r-' + uid;
    return (
      '<defs>' +
        '<clipPath id="' + clipL + '"><circle cx="96" cy="108" r="14.2"/></clipPath>' +
        '<clipPath id="' + clipR + '"><circle cx="144" cy="108" r="14.2"/></clipPath>' +
      '</defs>' +

      // Ground shadow
      '<ellipse class="rig-shadow" cx="120" cy="260" rx="70" ry="7.5" fill="rgba(0,0,0,.32)"/>' +

      '<g class="rig-root">' +
        '<g class="slot-back"></g>' +

        // ---- CONTINUOUS 1-PATH CUBIC BEZIER WHIP TAIL (ZERO JOINT KINKS!) ----
        '<path class="tail-shadow" d="M156 224 C206 220 226 174 206 124" fill="none" stroke="#d9d3ef" stroke-width="25" stroke-linecap="round"/>' +
        '<path class="tail-fill"   d="M156 224 C206 220 226 174 206 124" fill="none" stroke="url(#fur)" stroke-width="22" stroke-linecap="round"/>' +

        // ---- SOFT ANCHORED HIND HAUNCHES ----
        '<g class="rig-haunches" data-zone="belly">' +
          '<ellipse class="haunch-l" cx="78" cy="230" rx="20" ry="22" fill="url(#furShade)"/>' +
          '<ellipse class="haunch-r" cx="162" cy="230" rx="20" ry="22" fill="url(#furShade)"/>' +
        '</g>' +

        // ---- FLEXIBLE BREATHING TORSO (Carries all 62 outfits cleanly) ----
        '<g class="rig-torso">' +
          '<ellipse cx="120" cy="158" rx="26" ry="13" fill="url(#fur)" pointer-events="none"/>' +
          '<path class="torso-shape" data-zone="belly" d="M120 156 C153 156 174 184 172 218 C170 245 149 256 120 256 C91 256 70 245 68 218 C66 184 87 156 120 156 Z" fill="url(#fur)"/>' +
          '<ellipse cx="120" cy="212" rx="34" ry="30" fill="#ffffff" opacity=".4" pointer-events="none"/>' +
          '<path class="chest-tuft" data-zone="chin" d="M104 166 Q112 184 120 176 Q128 184 136 166 Q128 171 120 164 Q112 171 104 166 Z" fill="#ffffff" opacity=".88"/>' +
          '<g class="slot-outfit"></g>' +
          '<g class="slot-neck"></g>' +
          '<g class="slot-prop"></g>' +
        '</g>' +

        // ---- EXPRESSIVE HEAD (True <clipPath> Eyelids, Dilating Pupils, Mouth & Tongue) ----
        '<g class="rig-head luna-head" data-zone="head">' +
          // Grouped ears (outer white + inner pink strictly locked together)
          '<g class="ear-r">' +
            '<polygon points="160,82 172,30 128,64" fill="url(#fur)"/>' +
            '<polygon points="160,74 167,42 138,64" fill="#f9c0cf"/>' +
          '</g>' +
          '<g class="ear-l">' +
            '<polygon points="80,82 68,30 112,64" fill="url(#fur)"/>' +
            '<polygon points="80,74 73,42 102,64" fill="#f9c0cf"/>' +
          '</g>' +

          // Head & cheek fluff
          '<ellipse cx="120" cy="112" rx="58" ry="50" fill="url(#fur)"/>' +
          '<path d="M62 114 Q57 120 64 126 Q59 131 68 134" fill="#f2effb"/>' +
          '<path d="M178 114 Q183 120 176 126 Q181 131 172 134" fill="#f2effb"/>' +
          '<ellipse class="blush" cx="82" cy="128" rx="11.5" ry="7" fill="#ffb3c6"/>' +
          '<ellipse class="blush" cx="158" cy="128" rx="11.5" ry="7" fill="#ffb3c6"/>' +

          // LEFT EYE (Clipped to perfect circle — ZERO rectangular eyelid bleed!)
          '<g class="eye-l-wrap">' +
            '<g clip-path="url(#' + clipL + ')">' +
              '<circle cx="96" cy="108" r="14" fill="url(#amberIris)"/>' +
              '<g class="pupil-l">' +
                '<ellipse class="pupil-shape-l" cx="96" cy="108" rx="5.5" ry="9.5" fill="#231429"/>' +
                '<circle cx="91.5" cy="103" r="3.6" fill="#ffffff"/>' +
                '<circle cx="99.5" cy="112" r="1.5" fill="#ffffff" opacity=".82"/>' +
              '</g>' +
              '<rect class="lid-top-l" x="78" y="92" width="36" height="0" fill="#fbf9ff"/>' +
              '<rect class="lid-bot-l" x="78" y="124" width="36" height="0" fill="#fbf9ff"/>' +
            '</g>' +
            '<circle class="eye-rim-l" cx="96" cy="108" r="14" fill="none" stroke="#c48318" stroke-width="2"/>' +
            '<path class="squint-l" d="M84 111 Q96 99 108 111" fill="none" stroke="#8f6376" stroke-width="2.8" stroke-linecap="round" opacity="0"/>' +
          '</g>' +

          // RIGHT EYE (Clipped to perfect circle)
          '<g class="eye-r-wrap">' +
            '<g clip-path="url(#' + clipR + ')">' +
              '<circle cx="144" cy="108" r="14" fill="url(#amberIris)"/>' +
              '<g class="pupil-r">' +
                '<ellipse class="pupil-shape-r" cx="144" cy="108" rx="5.5" ry="9.5" fill="#231429"/>' +
                '<circle cx="139.5" cy="103" r="3.6" fill="#ffffff"/>' +
                '<circle cx="147.5" cy="112" r="1.5" fill="#ffffff" opacity=".82"/>' +
              '</g>' +
              '<rect class="lid-top-r" x="126" y="92" width="36" height="0" fill="#fbf9ff"/>' +
              '<rect class="lid-bot-r" x="126" y="124" width="36" height="0" fill="#fbf9ff"/>' +
            '</g>' +
            '<circle class="eye-rim-r" cx="144" cy="108" r="14" fill="none" stroke="#c48318" stroke-width="2"/>' +
            '<path class="squint-r" d="M132 111 Q144 99 156 111" fill="none" stroke="#8f6376" stroke-width="2.8" stroke-linecap="round" opacity="0"/>' +
          '</g>' +

          '<g class="slot-face"></g>' +

          // Articulated Mouth (Closed W-smile, Open Meow/Yawn/Nom oval with tiny fangs, Flexible Pink Tongue)
          '<g class="mouth-open" opacity="0">' +
            '<ellipse cx="120" cy="142" rx="9" ry="8.5" fill="#822949" stroke="#b9889a" stroke-width="1.5"/>' +
            '<polygon points="114,136 116.5,140.5 118.5,136" fill="#ffffff"/>' +
            '<polygon points="121.5,136 123.5,140.5 126,136" fill="#ffffff"/>' +
          '</g>' +
          '<g class="rig-tongue" opacity="0">' +
            '<path d="M114.5 139 Q120 137 125.5 139 Q126.5 152 120 154.5 Q113.5 152 114.5 139 Z" fill="#ff7ca3" stroke="#d9547d" stroke-width="1.2"/>' +
            '<line x1="120" y1="141" x2="120" y2="150.5" stroke="#e05c84" stroke-width="1.1" stroke-linecap="round"/>' +
          '</g>' +
          '<path class="mouth-closed" d="M120 136q-5 9-14 5M120 136q5 9 14 5" fill="none" stroke="#b9889a" stroke-width="2.2" stroke-linecap="round"/>' +
          '<path class="luna-nose" data-zone="nose" d="M113 127h14l-7 9z" fill="#f4a0b6" stroke="#e58aa4" stroke-width="1.5" stroke-linejoin="round"/>' +

          // Springy Whiskers
          '<g class="whiskers-l">' +
            '<path d="M70 122l-30-7M70 129l-32 1M71 135l-28 8" stroke="#d5d0ea" stroke-width="1.8" stroke-linecap="round"/>' +
          '</g>' +
          '<g class="whiskers-r">' +
            '<path d="M170 122l30-7M170 129l32 1M169 135l28 8" stroke="#d5d0ea" stroke-width="1.8" stroke-linecap="round"/>' +
          '</g>' +

          '<g class="slot-hat"></g>' +

          // Purr Vibration Lines & Sleep Zzz
          '<g class="purr-lines" opacity="0">' +
            '<path d="M52 104 Q46 114 52 124 M45 108 Q40 114 45 120" fill="none" stroke="#ffb8d4" stroke-width="2.2" stroke-linecap="round"/>' +
            '<path d="M188 104 Q194 114 188 124 M195 108 Q200 114 195 120" fill="none" stroke="#ffb8d4" stroke-width="2.2" stroke-linecap="round"/>' +
          '</g>' +
          '<text class="zzz" x="158" y="70">z z</text>' +
        '</g>' +

        // ---- ARTICULATED HIND-R SCRATCH LEG (Smooth IK curve around outside right!) ----
        '<g class="ik-hind-r" opacity="0">' +
          '<path class="ik-hind-r-sh" d="M162 224 Q194 170 180 112" fill="none" stroke="#d4cceb" stroke-width="22" stroke-linecap="round" opacity=".55"/>' +
          '<path class="ik-hind-r-fl" d="M162 224 Q194 170 180 112" fill="none" stroke="#ffffff" stroke-width="19" stroke-linecap="round"/>' +
          '<g class="ik-hind-r-paw">' +
            '<ellipse cx="0" cy="0" rx="14" ry="11" fill="#ffffff" stroke="#d8d2ef" stroke-width="1.4"/>' +
            '<ellipse cx="0" cy="2" rx="4.6" ry="3.6" fill="#ff9ebb"/>' +
            '<circle cx="-6" cy="-3.5" r="2.1" fill="#ff9ebb"/>' +
            '<circle cx="0" cy="-5.2" r="2.3" fill="#ff9ebb"/>' +
            '<circle cx="6" cy="-3.5" r="2.1" fill="#ff9ebb"/>' +
          '</g>' +
        '</g>' +

        // ---- ARTICULATED LEFT FRONT ARM & PAW (Smooth IK Bezier + Seamless Shoulder!) ----
        '<g class="ik-arm-l" data-zone="paws">' +
          '<path class="ik-arm-l-sh" d="M84 186 Q76 218 93 250" fill="none" stroke="#d4cceb" stroke-width="22" stroke-linecap="round" opacity="0"/>' +
          '<path class="ik-arm-l-fl" d="M84 186 Q76 218 93 250" fill="none" stroke="#ffffff" stroke-width="19" stroke-linecap="round" opacity="0"/>' +
          '<circle class="ik-sh-blend-l" cx="84" cy="186" r="13" fill="#ffffff" opacity="0"/>' +
          '<g class="ik-paw-l">' +
            '<g class="paw-l-down">' +
              '<ellipse cx="0" cy="0" rx="18" ry="10.5" fill="#ffffff" stroke="#e4dff5" stroke-width="1.2"/>' +
              '<path d="M-7 2v-5M0 3v-6M7 2v-5" stroke="#f3b8c8" stroke-width="2" stroke-linecap="round"/>' +
            '</g>' +
            '<g class="paw-l-beans" opacity="0">' +
              '<ellipse cx="0" cy="0" rx="15.5" ry="13" fill="#ffffff" stroke="#dbd5f0" stroke-width="1.4"/>' +
              '<ellipse cx="0" cy="3" rx="5.4" ry="4.2" fill="#ff9ebb"/>' +
              '<circle cx="-7.2" cy="-3.8" r="2.4" fill="#ff9ebb"/>' +
              '<circle cx="0" cy="-6" r="2.6" fill="#ff9ebb"/>' +
              '<circle cx="7.2" cy="-3.8" r="2.4" fill="#ff9ebb"/>' +
            '</g>' +
          '</g>' +
        '</g>' +

        // ---- ARTICULATED RIGHT FRONT ARM & PAW (Smooth IK Bezier + Swipe Sparks!) ----
        '<g class="ik-arm-r" data-zone="paws">' +
          '<path class="ik-arm-r-sh" d="M156 186 Q164 218 147 250" fill="none" stroke="#d4cceb" stroke-width="22" stroke-linecap="round" opacity="0"/>' +
          '<path class="ik-arm-r-fl" d="M156 186 Q164 218 147 250" fill="none" stroke="#ffffff" stroke-width="19" stroke-linecap="round" opacity="0"/>' +
          '<circle class="ik-sh-blend-r" cx="156" cy="186" r="13" fill="#ffffff" opacity="0"/>' +
          '<g class="ik-paw-r">' +
            '<g class="paw-r-down">' +
              '<ellipse cx="0" cy="0" rx="18" ry="10.5" fill="#ffffff" stroke="#e4dff5" stroke-width="1.2"/>' +
              '<path d="M-7 2v-5M0 3v-6M7 2v-5" stroke="#f3b8c8" stroke-width="2" stroke-linecap="round"/>' +
            '</g>' +
            '<g class="paw-r-beans" opacity="0">' +
              '<ellipse cx="0" cy="0" rx="15.5" ry="13" fill="#ffffff" stroke="#dbd5f0" stroke-width="1.4"/>' +
              '<ellipse cx="0" cy="3" rx="5.4" ry="4.2" fill="#ff9ebb"/>' +
              '<circle cx="-7.2" cy="-3.8" r="2.4" fill="#ff9ebb"/>' +
              '<circle cx="0" cy="-6" r="2.6" fill="#ff9ebb"/>' +
              '<circle cx="7.2" cy="-3.8" r="2.4" fill="#ff9ebb"/>' +
            '</g>' +
            '<g class="paw-r-claws" opacity="0">' +
              '<path d="M-16 -6 Q-26 2 -20 12 M-10 4 Q-20 12 -14 20 M-2 10 Q-10 18 -3 24" fill="none" stroke="#ffe58f" stroke-width="2.6" stroke-linecap="round"/>' +
            '</g>' +
          '</g>' +
        '</g>' +
      '</g>'
    );
  }

  // =========================================================================
  // RIG REGISTRY & 60FPS CONTINUOUS SPRING ENGINE
  // =========================================================================
  const rigs = new Map();
  let loopRunning = false;

  // Tail mood presets: 4-point cubic bezier anchor targets + organic wave amplitude
  const TAIL_PRESETS = {
    calm:    { freq: 2.0, amp: 14, c1x: 204, c1y: 222, c2x: 226, c2y: 174, tx: 206, ty: 124 },
    happy:   { freq: 4.2, amp: 20, c1x: 202, c1y: 212, c2x: 224, c2y: 158, tx: 202, ty: 108 },
    playful: { freq: 6.8, amp: 28, c1x: 210, c1y: 226, c2x: 234, c2y: 178, tx: 218, ty: 132 },
    curious: { freq: 2.6, amp: 11, c1x: 196, c1y: 208, c2x: 216, c2y: 146, tx: 194, ty: 104 },
    stretch: { freq: 5.5, amp: 8,  c1x: 198, c1y: 214, c2x: 226, c2y: 162, tx: 212, ty: 112 },
    sleepy:  { freq: 0.7, amp: 3,  c1x: 192, c1y: 244, c2x: 172, c2y: 262, tx: 132, ty: 258 },
    loaf:    { freq: 1.0, amp: 4,  c1x: 192, c1y: 244, c2x: 170, c2y: 262, tx: 130, ty: 258 }
  };

  function createSprings() {
    return {
      // Whole body jump/squash
      rootY:    makeSpring(0, 180, 18),
      rootSX:   makeSpring(1, 210, 18),
      rootSY:   makeSpring(1, 210, 18),
      rootRot:  makeSpring(0, 180, 17),
      shadowSX: makeSpring(1, 180, 18),

      // Torso flex
      tx:       makeSpring(0, 150, 18),
      ty:       makeSpring(0, 150, 18),
      tsx:      makeSpring(1, 160, 18),
      tsy:      makeSpring(1, 160, 18),
      trot:     makeSpring(0, 160, 18),

      // Head & ears
      hx:       makeSpring(0, 170, 19),
      hy:       makeSpring(0, 170, 19),
      hrot:     makeSpring(0, 150, 17),
      earL:     makeSpring(0, 220, 16),
      earR:     makeSpring(0, 220, 16),

      // Eyes, eyelids, pupils, blush
      lidTop:   makeSpring(0, 320, 24),   // 0 = open, 1 = fully closed
      lidBot:   makeSpring(0, 260, 22),   // 0 = open, 0.45 = happy cheek push
      squint:   makeSpring(0, 260, 22),   // 0..1 happy ^ ^ arc opacity
      lookX:    makeSpring(0, 120, 16),
      lookY:    makeSpring(0, 120, 16),
      pupilDil: makeSpring(1, 140, 16),
      blush:    makeSpring(0.55, 140, 18),
      purr:     makeSpring(0, 160, 18),
      whiskL:   makeSpring(0, 240, 14),
      whiskR:   makeSpring(0, 240, 14),

      // Mouth & tongue
      mouthO:   makeSpring(0, 260, 20),   // 0 = closed W, 1 = meow/yawn/nom open
      mouthSX:  makeSpring(1, 240, 20),
      mouthSY:  makeSpring(1, 240, 20),
      tongueA:  makeSpring(0, 280, 22),
      tongueY:  makeSpring(0, 280, 20),
      tongueRot:makeSpring(0, 260, 18),

      // Left Front Paw IK target (default resting at 93, 250)
      pawLX:    makeSpring(93, 180, 19),
      pawLY:    makeSpring(250, 180, 19),
      pawLRot:  makeSpring(0, 180, 18),
      pawLBean: makeSpring(0, 240, 22),
      armLA:    makeSpring(0, 200, 22),

      // Right Front Paw IK target (default resting at 147, 250)
      pawRX:    makeSpring(147, 180, 19),
      pawRY:    makeSpring(250, 180, 19),
      pawRRot:  makeSpring(0, 180, 18),
      pawRBean: makeSpring(0, 240, 22),
      armRA:    makeSpring(0, 200, 22),
      clawsR:   makeSpring(0, 320, 22),

      // Right Hind Leg IK target (only shown during ear scratch)
      hindRX:   makeSpring(166, 200, 19),
      hindRY:   makeSpring(246, 200, 19),
      hindRA:   makeSpring(0, 240, 22),

      // Continuous tail control points (spring-blended between moods!)
      tc1x: makeSpring(204, 90, 15), tc1y: makeSpring(222, 90, 15),
      tc2x: makeSpring(226, 90, 15), tc2y: makeSpring(174, 90, 15),
      ttx:  makeSpring(206, 90, 15), tty:  makeSpring(124, 90, 15)
    };
  }

  function queryDOM(svg) {
    return {
      shadow:    svg.querySelector('.rig-shadow'),
      root:      svg.querySelector('.rig-root'),
      tailSh:    svg.querySelector('.tail-shadow'),
      tailFl:    svg.querySelector('.tail-fill'),
      haunches:  svg.querySelector('.rig-haunches'),
      torso:     svg.querySelector('.rig-torso'),
      head:      svg.querySelector('.rig-head'),
      earL:      svg.querySelector('.ear-l'),
      earR:      svg.querySelector('.ear-r'),
      blushes:   Array.from(svg.querySelectorAll('.blush')),
      pupilL:    svg.querySelector('.pupil-l'),
      pupilR:    svg.querySelector('.pupil-r'),
      pShapeL:   svg.querySelector('.pupil-shape-l'),
      pShapeR:   svg.querySelector('.pupil-shape-r'),
      lidTopL:   svg.querySelector('.lid-top-l'),
      lidTopR:   svg.querySelector('.lid-top-r'),
      lidBotL:   svg.querySelector('.lid-bot-l'),
      lidBotR:   svg.querySelector('.lid-bot-r'),
      rimL:      svg.querySelector('.eye-rim-l'),
      rimR:      svg.querySelector('.eye-rim-r'),
      squintL:   svg.querySelector('.squint-l'),
      squintR:   svg.querySelector('.squint-r'),
      mouthC:    svg.querySelector('.mouth-closed'),
      mouthO:    svg.querySelector('.mouth-open'),
      tongue:    svg.querySelector('.rig-tongue'),
      whiskL:    svg.querySelector('.whiskers-l'),
      whiskR:    svg.querySelector('.whiskers-r'),
      purr:      svg.querySelector('.purr-lines'),
      // IK Limbs
      hindRG:    svg.querySelector('.ik-hind-r'),
      hindRSh:   svg.querySelector('.ik-hind-r-sh'),
      hindRFl:   svg.querySelector('.ik-hind-r-fl'),
      hindRPaw:  svg.querySelector('.ik-hind-r-paw'),
      armLSh:    svg.querySelector('.ik-arm-l-sh'),
      armLFl:    svg.querySelector('.ik-arm-l-fl'),
      shBlendL:  svg.querySelector('.ik-sh-blend-l'),
      pawL:      svg.querySelector('.ik-paw-l'),
      pawLDown:  svg.querySelector('.paw-l-down'),
      pawLBean:  svg.querySelector('.paw-l-beans'),
      armRSh:    svg.querySelector('.ik-arm-r-sh'),
      armRFl:    svg.querySelector('.ik-arm-r-fl'),
      shBlendR:  svg.querySelector('.ik-sh-blend-r'),
      pawR:      svg.querySelector('.ik-paw-r'),
      pawRDown:  svg.querySelector('.paw-r-down'),
      pawRBean:  svg.querySelector('.paw-r-beans'),
      clawsR:    svg.querySelector('.paw-r-claws')
    };
  }

  function setNeutralTargets(rig) {
    const s = rig.s;
    s.rootY.t = 0; s.rootSX.t = 1; s.rootSY.t = 1; s.rootRot.t = 0; s.shadowSX.t = 1;
    s.tx.t = 0; s.ty.t = 0; s.tsx.t = 1; s.tsy.t = 1; s.trot.t = 0;
    s.hx.t = 0; s.hy.t = 0; s.hrot.t = 0; s.earL.t = 0; s.earR.t = 0;
    s.lidTop.t = 0; s.lidBot.t = 0; s.squint.t = 0;
    s.blush.t = 0.55; s.purr.t = 0; s.whiskL.t = 0; s.whiskR.t = 0;
    s.mouthO.t = 0; s.mouthSX.t = 1; s.mouthSY.t = 1;
    s.tongueA.t = 0; s.tongueY.t = 0; s.tongueRot.t = 0;
    s.pawLX.t = 93; s.pawLY.t = 250; s.pawLRot.t = 0; s.pawLBean.t = 0; s.armLA.t = 0;
    s.pawRX.t = 147; s.pawRY.t = 250; s.pawRRot.t = 0; s.pawRBean.t = 0; s.armRA.t = 0; s.clawsR.t = 0;
    s.hindRX.t = 166; s.hindRY.t = 246; s.hindRA.t = 0;
    rig.mood = 'calm';
  }

  function setLoafTargets(rig, asleep = false) {
    setNeutralTargets(rig);
    const s = rig.s;
    s.ty.t = 8; s.tsx.t = 1.08; s.tsy.t = 0.92;
    s.hy.t = 3; s.hrot.t = asleep ? 6 : -2;
    s.pawLX.t = 105; s.pawLY.t = 250; s.pawLRot.t = 10;
    s.pawRX.t = 135; s.pawRY.t = 250; s.pawRRot.t = -10;
    s.shadowSX.t = 1.12;
    s.earL.t = asleep ? -12 : -5; s.earR.t = asleep ? 12 : 5;
    s.lidTop.t = asleep ? 1.0 : 0.25;
    s.squint.t = asleep ? 1.0 : 0;
    rig.mood = asleep ? 'sleepy' : 'loaf';
  }

  function clearTimeline(rig) {
    rig.timers.forEach(id => clearTimeout(id));
    rig.timers.length = 0;
  }

  function schedule(rig, ms, fn) {
    const id = setTimeout(() => {
      if (rig.svg.isConnected) fn();
    }, ms);
    rig.timers.push(id);
    return id;
  }

  // =========================================================================
  // 60FPS SVG RENDERER (Writes exact crisp transforms & Bezier paths)
  // =========================================================================
  function renderRig(rig, dt) {
    const s = rig.s;
    const d = rig.d;

    // 1. Update tail mood targets + organic travelling wave
    const tp = TAIL_PRESETS[rig.mood] || TAIL_PRESETS.calm;
    rig.tailFreq += (tp.freq - rig.tailFreq) * Math.min(1, dt * 4);
    rig.tailAmp  += (tp.amp  - rig.tailAmp)  * Math.min(1, dt * 4);
    rig.tailPhase += dt * rig.tailFreq;

    s.tc1x.t = tp.c1x; s.tc1y.t = tp.c1y;
    s.tc2x.t = tp.c2x; s.tc2y.t = tp.c2y;
    s.ttx.t  = tp.tx;  s.tty.t  = tp.ty;

    // 2. Living breathing & idle look targets
    rig.breathPhase += dt * (rig.sleeping ? 1.35 : 2.15);
    const br = Math.sin(rig.breathPhase);

    if (!rig.busy && !rig.sleeping) {
      s.lookX.t = rig.ptrLookX;
      s.lookY.t = rig.ptrLookY;
      s.pupilDil.t = rig.ptrDil;
      s.hrot.t = rig.ptrLookX * 6.5 + (rig.loafing ? -2 : 0);

      // Ambient natural eye blinks (including affectionate slow love blinks!)
      rig.nextBlink -= dt;
      if (rig.nextBlink <= 0) {
        rig.nextBlink = 2.4 + Math.random() * 3.6;
        const slow = Math.random() < 0.25;
        const baseLid = rig.loafing ? 0.25 : 0;
        s.lidTop.t = 1.05;
        setTimeout(() => { if (!rig.busy && !rig.sleeping) s.lidTop.t = baseLid; }, slow ? 220 : 105);
      }

      // Ambient subtle ear swivel
      rig.nextEar -= dt;
      if (rig.nextEar <= 0) {
        rig.nextEar = 3.2 + Math.random() * 4.4;
        const pickL = Math.random() < 0.55;
        const sp = pickL ? s.earL : s.earR;
        const baseE = rig.loafing ? (pickL ? -5 : 5) : 0;
        sp.t = baseE + (pickL ? -14 : 14);
        setTimeout(() => { if (!rig.busy && !rig.sleeping) sp.t = baseE; }, 160);
      }

      // Ambient subtle whisker twitch
      rig.nextWhisker -= dt;
      if (rig.nextWhisker <= 0) {
        rig.nextWhisker = 4.4 + Math.random() * 5.0;
        s.whiskL.t = 8; s.whiskR.t = -8;
        setTimeout(() => { if (!rig.busy) { s.whiskL.t = -4; s.whiskR.t = 4; } }, 110);
        setTimeout(() => { if (!rig.busy) { s.whiskL.t = 0; s.whiskR.t = 0; } }, 220);
      }
    }

    // 3. Step every spring smoothly
    for (const k in s) stepSpring(s[k], dt);

    // 4. Apply transforms to SVG DOM (pure native SVG attributes — 100% browser consistent!)
    const brSX = 1 + br * (rig.sleeping ? 0.025 : 0.016);
    const brSY = 1 + br * (rig.sleeping ? 0.03 : 0.02);

    // Ground shadow
    const shSX = Math.max(0.3, s.shadowSX.v);
    d.shadow.setAttribute('transform', 'translate(120,260) scale(' + shSX.toFixed(3) + ',1) translate(-120,-260)');
    d.shadow.setAttribute('opacity', Math.max(0.14, Math.min(0.45, 0.32 * shSX)).toFixed(2));

    // Root jump / squash-stretch
    d.root.setAttribute('transform',
      'translate(120,' + (250 + s.rootY.v).toFixed(2) + ') ' +
      'rotate(' + s.rootRot.v.toFixed(2) + ') ' +
      'scale(' + s.rootSX.v.toFixed(3) + ',' + s.rootSY.v.toFixed(3) + ') ' +
      'translate(-120,-250)'
    );

    // Continuous 1-path Cubic Bezier Tail (travelling wave, zero seams!)
    const ph = rig.tailPhase;
    const w1 = Math.sin(ph) * rig.tailAmp * 0.45;
    const w2 = Math.sin(ph - 1.1) * rig.tailAmp * 0.85;
    const w3 = Math.sin(ph - 2.1) * rig.tailAmp * 1.15;
    const tAnchorX = 156 + s.tx.v;
    const tAnchorY = 224 + s.ty.v;
    const tailD =
      'M' + tAnchorX.toFixed(1) + ' ' + tAnchorY.toFixed(1) +
      ' C' + (s.tc1x.v + w1 * 0.4).toFixed(1) + ' ' + (s.tc1y.v + w1 * 0.6).toFixed(1) +
      ' '  + (s.tc2x.v + w2).toFixed(1)       + ' ' + (s.tc2y.v + w2 * 0.35).toFixed(1) +
      ' '  + (s.ttx.v  + w3).toFixed(1)       + ' ' + (s.tty.v  + w3 * 0.25).toFixed(1);
    d.tailSh.setAttribute('d', tailD);
    d.tailFl.setAttribute('d', tailD);

    // Haunches follow torso smoothly
    const tsx = s.tsx.v * brSX;
    const tsy = s.tsy.v * brSY;
    const torsoXf =
      'translate(' + (120 + s.tx.v).toFixed(2) + ',' + (242 + s.ty.v).toFixed(2) + ') ' +
      'rotate(' + s.trot.v.toFixed(2) + ') ' +
      'scale(' + tsx.toFixed(3) + ',' + tsy.toFixed(3) + ') ' +
      'translate(-120,-242)';
    d.torso.setAttribute('transform', torsoXf);
    d.haunches.setAttribute('transform', 'translate(' + s.tx.v.toFixed(2) + ',' + (s.ty.v * 0.7).toFixed(2) + ')');

    // Dynamic neck weld: head rides directly on the live top of the breathing/stretching torso (ZERO neck gap ever!)
    const torsoTopY = (242 + s.ty.v) - 86 * tsy;
    const neckOffset = torsoTopY - 156;
    const headX = s.hx.v + s.tx.v * 0.65;
    const headY = neckOffset + s.hy.v - br * 1.1;
    d.head.setAttribute('transform',
      'translate(' + (120 + headX).toFixed(2) + ',' + (150 + headY).toFixed(2) + ') ' +
      'rotate(' + s.hrot.v.toFixed(2) + ') ' +
      'translate(-120,-150)'
    );

    // Grouped Ears (pivoting cleanly around exact ear base!)
    d.earL.setAttribute('transform', 'rotate(' + s.earL.v.toFixed(2) + ' 96 76)');
    d.earR.setAttribute('transform', 'rotate(' + s.earR.v.toFixed(2) + ' 144 76)');

    // Pupils (look + cat pupil dilation!)
    const lx = s.lookX.v * 5.0;
    const ly = s.lookY.v * 4.0;
    const dil = Math.max(0.65, Math.min(1.65, s.pupilDil.v));
    d.pupilL.setAttribute('transform', 'translate(' + lx.toFixed(2) + ',' + ly.toFixed(2) + ')');
    d.pupilR.setAttribute('transform', 'translate(' + lx.toFixed(2) + ',' + ly.toFixed(2) + ')');
    d.pShapeL.setAttribute('rx', (5.5 * dil).toFixed(2));
    d.pShapeR.setAttribute('rx', (5.5 * dil).toFixed(2));
    d.pShapeL.setAttribute('ry', (9.2 + (dil - 1) * 2.2).toFixed(2));
    d.pShapeR.setAttribute('ry', (9.2 + (dil - 1) * 2.2).toFixed(2));

    // Clipped Smooth Eyelids (0 = wide open, 1 = fully closed — ZERO square boxes!)
    const lt = Math.max(0, Math.min(1, s.lidTop.v));
    const lb = Math.max(0, Math.min(0.6, s.lidBot.v));
    const topH = (lt * 32).toFixed(2);
    const botH = (lb * 30).toFixed(2);
    const botY = (124 - lb * 30).toFixed(2);
    d.lidTopL.setAttribute('height', topH);
    d.lidTopR.setAttribute('height', topH);
    d.lidBotL.setAttribute('y', botY); d.lidBotL.setAttribute('height', botH);
    d.lidBotR.setAttribute('y', botY); d.lidBotR.setAttribute('height', botH);

    // Fade eye amber rim cleanly when fully squinted into happy ^ ^ arcs
    const sq = Math.max(0, Math.min(1, s.squint.v));
    const rimOp = Math.max(0, 1 - sq * 1.15).toFixed(2);
    d.rimL.setAttribute('opacity', rimOp);
    d.rimR.setAttribute('opacity', rimOp);
    d.squintL.setAttribute('opacity', sq.toFixed(2));
    d.squintR.setAttribute('opacity', sq.toFixed(2));

    // Blush, purr lines, whiskers
    const blOp = Math.max(0.3, Math.min(1, s.blush.v)).toFixed(2);
    d.blushes[0].setAttribute('opacity', blOp);
    d.blushes[1].setAttribute('opacity', blOp);
    d.purr.setAttribute('opacity', Math.max(0, Math.min(1, s.purr.v)).toFixed(2));
    if (s.purr.v > 0.05) {
      d.purr.setAttribute('transform', 'translate(' + (Math.sin(ph * 7) * 1.8).toFixed(2) + ',0)');
    }
    d.whiskL.setAttribute('transform', 'rotate(' + s.whiskL.v.toFixed(2) + ' 70 129)');
    d.whiskR.setAttribute('transform', 'rotate(' + s.whiskR.v.toFixed(2) + ' 170 129)');

    // Articulated Mouth & Pink Tongue
    const mo = Math.max(0, Math.min(1, s.mouthO.v));
    d.mouthC.setAttribute('opacity', Math.max(0, 1 - mo * 1.6).toFixed(2));
    d.mouthO.setAttribute('opacity', mo.toFixed(2));
    if (mo > 0.02) {
      const msx = (0.55 + mo * 0.45) * s.mouthSX.v;
      const msy = (0.2 + mo * 0.8) * s.mouthSY.v;
      d.mouthO.setAttribute('transform', 'translate(120,138) scale(' + msx.toFixed(3) + ',' + msy.toFixed(3) + ') translate(-120,-138)');
    }
    const ta = Math.max(0, Math.min(1, s.tongueA.v));
    d.tongue.setAttribute('opacity', ta.toFixed(2));
    if (ta > 0.02) {
      d.tongue.setAttribute('transform',
        'translate(120,' + (139 + s.tongueY.v).toFixed(2) + ') ' +
        'rotate(' + s.tongueRot.v.toFixed(2) + ') ' +
        'scale(1,' + (0.25 + ta * 0.9).toFixed(3) + ') ' +
        'translate(-120,-139)'
      );
    }

    // ---- 2-BONE IK LEFT FRONT ARM & PAW (always bends naturally outward-left!) ----
    const shLX = 84 + s.tx.v;
    const shLY = torsoTopY + 32;
    const ikL = solveIK2Bone(shLX, shLY, s.pawLX.v, s.pawLY.v, 40, 40, -1);
    const armLPath = 'M' + shLX.toFixed(1) + ' ' + shLY.toFixed(1) +
                     ' Q' + ikL.ex.toFixed(1) + ' ' + ikL.ey.toFixed(1) +
                     ' ' + ikL.tx.toFixed(1) + ' ' + ikL.ty.toFixed(1);
    const aLA = Math.max(0, Math.min(1, s.armLA.v));
    d.armLSh.setAttribute('d', armLPath);
    d.armLFl.setAttribute('d', armLPath);
    d.armLSh.setAttribute('opacity', (aLA * 0.28).toFixed(2));
    d.armLFl.setAttribute('opacity', aLA.toFixed(2));
    d.shBlendL.setAttribute('cx', shLX.toFixed(1));
    d.shBlendL.setAttribute('cy', shLY.toFixed(1));
    d.shBlendL.setAttribute('opacity', aLA.toFixed(2));

    d.pawL.setAttribute('transform', 'translate(' + ikL.tx.toFixed(1) + ',' + ikL.ty.toFixed(1) + ') rotate(' + s.pawLRot.v.toFixed(1) + ')');
    const lbOp = Math.max(0, Math.min(1, s.pawLBean.v));
    d.pawLBean.setAttribute('opacity', lbOp.toFixed(2));
    d.pawLDown.setAttribute('opacity', (1 - lbOp).toFixed(2));

    // ---- 2-BONE IK RIGHT FRONT ARM & PAW (always bends naturally outward-right!) ----
    const shRX = 156 + s.tx.v;
    const shRY = torsoTopY + 32;
    const ikR = solveIK2Bone(shRX, shRY, s.pawRX.v, s.pawRY.v, 40, 40, +1);
    const armRPath = 'M' + shRX.toFixed(1) + ' ' + shRY.toFixed(1) +
                     ' Q' + ikR.ex.toFixed(1) + ' ' + ikR.ey.toFixed(1) +
                     ' ' + ikR.tx.toFixed(1) + ' ' + ikR.ty.toFixed(1);
    const aRA = Math.max(0, Math.min(1, s.armRA.v));
    d.armRSh.setAttribute('d', armRPath);
    d.armRFl.setAttribute('d', armRPath);
    d.armRSh.setAttribute('opacity', (aRA * 0.28).toFixed(2));
    d.armRFl.setAttribute('opacity', aRA.toFixed(2));
    d.shBlendR.setAttribute('cx', shRX.toFixed(1));
    d.shBlendR.setAttribute('cy', shRY.toFixed(1));
    d.shBlendR.setAttribute('opacity', aRA.toFixed(2));

    d.pawR.setAttribute('transform', 'translate(' + ikR.tx.toFixed(1) + ',' + ikR.ty.toFixed(1) + ') rotate(' + s.pawRRot.v.toFixed(1) + ')');
    const rbOp = Math.max(0, Math.min(1, s.pawRBean.v));
    d.pawRBean.setAttribute('opacity', rbOp.toFixed(2));
    d.pawRDown.setAttribute('opacity', (1 - rbOp).toFixed(2));
    d.clawsR.setAttribute('opacity', Math.max(0, Math.min(1, s.clawsR.v)).toFixed(2));

    // ---- 2-BONE IK RIGHT HIND SCRATCH LEG (curves cleanly OUTSIDE right cheek!) ----
    const hA = Math.max(0, Math.min(1, s.hindRA.v));
    d.hindRG.setAttribute('opacity', hA.toFixed(2));
    if (hA > 0.02) {
      const hipRX = 162 + s.tx.v;
      const hipRY = 224 + s.ty.v;
      const ikH = solveIK2Bone(hipRX, hipRY, s.hindRX.v, s.hindRY.v, 64, 64, +1);
      const hPath = 'M' + hipRX.toFixed(1) + ' ' + hipRY.toFixed(1) +
                    ' Q' + ikH.ex.toFixed(1) + ' ' + ikH.ey.toFixed(1) +
                    ' ' + ikH.tx.toFixed(1) + ' ' + ikH.ty.toFixed(1);
      d.hindRSh.setAttribute('d', hPath);
      d.hindRFl.setAttribute('d', hPath);
      d.hindRPaw.setAttribute('transform', 'translate(' + ikH.tx.toFixed(1) + ',' + ikH.ty.toFixed(1) + ') rotate(-22)');
    }
  }

  function startLoop() {
    if (loopRunning) return;
    loopRunning = true;
    let prev = performance.now();
    function tick(now) {
      const dt = Math.min(0.05, (now - prev) / 1000 || 0.016);
      prev = now;
      rigs.forEach(rig => {
        if (!rig.svg.isConnected) return;
        // Skip hidden parent views via getBoundingClientRect width check (works properly on SVGElement!)
        const r = rig.svg.getBoundingClientRect();
        if (r.width === 0) return;
        renderRig(rig, dt);
      });
      requestAnimationFrame(tick);
    }
    requestAnimationFrame(tick);
  }

  function mount(svg) {
    if (!svg) return null;
    const uid = ++uidCounter;
    svg.innerHTML = buildSkeletonSVG(uid);
    const rig = {
      uid,
      svg,
      d: queryDOM(svg),
      s: createSprings(),
      timers: [],
      busy: false,
      sleeping: false,
      loafing: false,
      mood: 'calm',
      tailPhase: Math.random() * 6.28,
      tailFreq: 2.0,
      tailAmp: 14,
      breathPhase: Math.random() * 6.28,
      ptrLookX: 0, ptrLookY: 0, ptrDil: 1,
      nextBlink: 1.6 + Math.random() * 2.4,
      nextEar: 3.0 + Math.random() * 4.2,
      nextWhisker: 4.0 + Math.random() * 4.8
    };
    rigs.set(svg, rig);
    renderRig(rig, 0.016);
    startLoop();
    return rig;
  }

  function lookAt(svg, clientX, clientY) {
    const rig = rigs.get(svg);
    if (!rig || rig.sleeping) return;
    const r = svg.getBoundingClientRect();
    if (!r.width) return;
    const dx = (clientX - (r.left + r.width / 2)) / r.width;
    const dy = (clientY - (r.top + r.height * 0.42)) / r.height;
    rig.ptrLookX = Math.max(-1, Math.min(1, dx * 2));
    rig.ptrLookY = Math.max(-1, Math.min(1, dy * 2));
    const dist = Math.hypot(dx, dy);
    rig.ptrDil = dist < 0.55 ? 1.42 : dist < 0.9 ? 1.18 : 0.96;
  }

  function setSleep(svg, asleep) {
    const rig = rigs.get(svg);
    if (!rig) return;
    if (asleep && !rig.sleeping) {
      clearTimeline(rig);
      rig.busy = false;
      rig.sleeping = true;
      rig.loafing = true;
      svg.classList.add('sleeping');
      setLoafTargets(rig, true);
    } else if (!asleep && rig.sleeping) {
      rig.sleeping = false;
      rig.loafing = false;
      svg.classList.remove('sleeping');
      playAct(svg, 'wakeup', { noParticles: true });
    }
  }

  // =========================================================================
  // 8 BUTTER-SMOOTH SPRING-CHOREOGRAPHED FULL-BODY CAT ACTS
  // =========================================================================
  const CAT_ACTS_CATALOG = [
    { id: 'groom',      label: 'Paw Lick & Wash', line: '*lick lick* Gotta keep these white paws & ears spotless! 👅🐾' },
    { id: 'biscuits',   label: 'Make Biscuits',   line: '*purrrr* Baking fresh midnight biscuits just for you! 🐾💗' },
    { id: 'stretch',    label: 'Stretch & Yawn',  line: 'Biiiig kitty stretch... *yaaaawn*! Feels so good! 🥱✨' },
    { id: 'earscratch', label: 'Ear Scratch',     line: '*thump thump thump* Ahhh right behind the ear! 🐱✨' },
    { id: 'swat',       label: 'Playful Swat',    line: 'Bap! Bap! Nothing on this table is safe! 😼🐾' },
    { id: 'twirl',      label: 'Joyful Jump',     line: 'Ta-da!! Look how cute this whole outfit is! ✨💃' },
    { id: 'meow',       label: 'Sweet Meow',      line: 'Mrrrow~? Is it treat o’clock yet? 🐟🌙' },
    { id: 'loaf',       label: 'Cozy Cat Loaf',   line: '*tucks paws* Entering 10/10 bakery loaf mode 🍞🤍' }
  ];

  const ACT_ALIAS = { lick: 'groom', hop: 'biscuits', strut: 'twirl', tilt: 'meow' };

  function finishAct(rig, keepLoaf = false) {
    rig.busy = false;
    if (keepLoaf) {
      rig.loafing = true;
      setLoafTargets(rig, false);
    } else {
      rig.loafing = false;
      setNeutralTargets(rig);
    }
  }

  function playAct(svg, rawName = 'groom', opts = {}) {
    const rig = rigs.get(svg);
    if (!rig) return null;
    const act = ACT_ALIAS[rawName] || rawName;
    const A = window.LunaAudio;
    const FX = window.LunaFX;
    const s = rig.s;

    clearTimeline(rig);
    rig.sleeping = false;
    rig.loafing = false;
    svg.classList.remove('sleeping');
    setNeutralTargets(rig);
    rig.busy = true;

    const silent = !!opts.silent;
    const rect = svg.getBoundingClientRect();
    if (!opts.noParticles && rect.width > 0 && FX) {
      FX.sparkleRing(rect.left + rect.width / 2, rect.top + rect.height * 0.42,
        act === 'swat' ? '#ff9cc2' : '#ffe27a', act === 'twirl' ? 20 : 12);
    }

    // -----------------------------------------------------------------------
    // 1. GROOM: Smooth Outward-Elbow Paw Lift -> 3 Tongue Licks -> Cheek & Ear Wash!
    // -----------------------------------------------------------------------
    if (act === 'groom') {
      rig.mood = 'happy';
      if (!silent && A && A.sfx) A.sfx.lick();

      // Lift left paw smoothly to right below mouth, elbow curves naturally LEFT!
      s.trot.t = -2.5; s.ty.t = 2;
      s.hrot.t = -8; s.hy.t = 5;
      s.lidTop.t = 0.55; s.blush.t = 0.95;
      s.armLA.t = 1; s.pawLBean.t = 1;
      s.pawLX.t = 111; s.pawLY.t = 155; s.pawLRot.t = -18;

      // 3 smooth rhythmic tongue licks onto the pink toe beans
      [260, 500, 740].forEach(t0 => {
        schedule(rig, t0, () => {
          s.mouthO.t = 0.55; s.mouthSX.t = 0.85; s.mouthSY.t = 0.65;
          s.tongueA.t = 1; s.tongueY.t = 3; s.tongueRot.t = 14;
          s.pawLY.t = 152; s.pawLRot.t = -12;
        });
        schedule(rig, t0 + 125, () => {
          s.tongueA.t = 0.1; s.tongueY.t = 0; s.pawLY.t = 156; s.pawLRot.t = -20;
        });
      });

      // Sweep paw up over left ear & down outer left cheek twice!
      schedule(rig, 960, () => {
        s.mouthO.t = 0; s.tongueA.t = 0;
        s.lidTop.t = 1; s.squint.t = 1;
        s.hrot.t = -14; s.hy.t = 4; s.earL.t = -20;
        s.pawLX.t = 72; s.pawLY.t = 104; s.pawLRot.t = 16;
      });
      schedule(rig, 1240, () => {
        s.pawLX.t = 82; s.pawLY.t = 136; s.pawLRot.t = -6; s.earL.t = -4;
      });
      schedule(rig, 1480, () => {
        s.pawLX.t = 74; s.pawLY.t = 108; s.pawLRot.t = 14; s.earL.t = -16;
      });
      schedule(rig, 1740, () => {
        s.pawLX.t = 84; s.pawLY.t = 138; s.pawLRot.t = -6; s.earL.t = 0;
      });
      schedule(rig, 2000, () => finishAct(rig));
    }

    // -----------------------------------------------------------------------
    // 2. BISCUITS: Alternating Front-Paw Kneading + Purring Bliss!
    // -----------------------------------------------------------------------
    else if (act === 'biscuits') {
      rig.mood = 'happy';
      if (!silent && A && A.sfx) A.sfx.knead();

      s.lidTop.t = 0.92; s.squint.t = 0.95; s.purr.t = 1; s.blush.t = 1;
      s.earL.t = -10; s.earR.t = 10;

      for (let k = 0; k < 4; k++) {
        const leftUp = k % 2 === 0;
        schedule(rig, k * 270, () => {
          const sgn = leftUp ? 1 : -1;
          s.trot.t = -sgn * 3; s.ty.t = 3; s.tsy.t = 0.97;
          s.hrot.t = sgn * 5; s.hy.t = 0;
          if (leftUp) {
            s.pawLX.t = 92; s.pawLY.t = 232; s.pawLBean.t = 1; s.pawLRot.t = -10; s.armLA.t = 0.45;
            s.pawRX.t = 147; s.pawRY.t = 252; s.pawRBean.t = 0; s.pawRRot.t = 0; s.armRA.t = 0;
          } else {
            s.pawRX.t = 148; s.pawRY.t = 232; s.pawRBean.t = 1; s.pawRRot.t = 10; s.armRA.t = 0.45;
            s.pawLX.t = 93; s.pawLY.t = 252; s.pawLBean.t = 0; s.pawLRot.t = 0; s.armLA.t = 0;
          }
        });
      }
      schedule(rig, 1180, () => finishAct(rig));
    }

    // -----------------------------------------------------------------------
    // 3a. WAKEUP: Silky 3-Stage Groggy Wake -> Cozy Stretch & Yawn -> Wide Awake!
    // -----------------------------------------------------------------------
    else if (act === 'wakeup') {
      rig.mood = 'calm';
      // Stage 1: Gentle groggy rise from sleepy loaf (half-open drowsy eyes, ears perking)
      s.ty.t = 4; s.tsx.t = 1.03; s.tsy.t = 0.96;
      s.hy.t = 1; s.hrot.t = 2;
      s.lidTop.t = 0.46; s.squint.t = 0; s.blush.t = 0.75;
      s.earL.t = -4; s.earR.t = 4;
      s.pawLX.t = 96; s.pawLY.t = 250; s.pawLRot.t = 0;
      s.pawRX.t = 144; s.pawRY.t = 250; s.pawRRot.t = 0;

      // Stage 2: Smooth cozy stretch + adorable pink yawn!
      schedule(rig, 340, () => {
        rig.mood = 'stretch';
        if (!silent && A && A.sfx) A.sfx.yawn();
        s.shadowSX.t = 1.16;
        s.ty.t = 6; s.tsx.t = 1.09; s.tsy.t = 0.90;
        s.hy.t = 2; s.hrot.t = -5;
        s.earL.t = -14; s.earR.t = 14;
        s.lidTop.t = 1; s.squint.t = 1; s.blush.t = 0.92;
        s.armLA.t = 0.65; s.armRA.t = 0.65;
        s.pawLX.t = 74; s.pawLY.t = 252; s.pawLRot.t = -8;
        s.pawRX.t = 166; s.pawRY.t = 252; s.pawRRot.t = 8;
        s.mouthO.t = 1; s.mouthSX.t = 1.24; s.mouthSY.t = 1.42;
        s.tongueA.t = 1; s.tongueY.t = 4;
      });

      // Stage 3: Gentle proud arch rebound + bright eyes wide open!
      schedule(rig, 1140, () => {
        rig.mood = 'happy';
        s.mouthO.t = 0; s.tongueA.t = 0;
        s.shadowSX.t = 0.96;
        s.ty.t = -3; s.tsx.t = 0.96; s.tsy.t = 1.05;
        s.hy.t = 0; s.hrot.t = 0;
        s.earL.t = 4; s.earR.t = -4;
        s.lidTop.t = 0; s.squint.t = 0;
        s.armLA.t = 0; s.armRA.t = 0;
        s.pawLX.t = 93; s.pawLY.t = 250; s.pawLRot.t = 0;
        s.pawRX.t = 147; s.pawRY.t = 250; s.pawRRot.t = 0;
      });

      schedule(rig, 1580, () => finishAct(rig));
    }

    // -----------------------------------------------------------------------
    // 3b. STRETCH: Gap-Free Cat Bow + Wide Outstretched Paws + Giant Pink Yawn!
    // -----------------------------------------------------------------------
    else if (act === 'stretch') {
      rig.mood = 'stretch';
      if (!silent && A && A.sfx) A.sfx.yawn();

      s.shadowSX.t = 1.18;
      s.ty.t = 6; s.tsx.t = 1.10; s.tsy.t = 0.90;
      s.hy.t = 2; s.hrot.t = -5;
      s.earL.t = -15; s.earR.t = 15;
      s.lidTop.t = 1; s.squint.t = 1; s.blush.t = 0.92;
      s.armLA.t = 0.68; s.armRA.t = 0.68;
      s.pawLX.t = 72; s.pawLY.t = 252; s.pawLRot.t = -9;
      s.pawRX.t = 168; s.pawRY.t = 252; s.pawRRot.t = 9;

      // Big pink yawn!
      schedule(rig, 180, () => {
        s.mouthO.t = 1; s.mouthSX.t = 1.26; s.mouthSY.t = 1.45;
        s.tongueA.t = 1; s.tongueY.t = 4;
      });
      // Close yawn & smooth rebound arch!
      schedule(rig, 980, () => {
        rig.mood = 'happy';
        s.mouthO.t = 0; s.tongueA.t = 0;
        s.shadowSX.t = 0.96;
        s.ty.t = -3; s.tsx.t = 0.96; s.tsy.t = 1.05;
        s.hy.t = 0; s.hrot.t = 0;
        s.earL.t = 4; s.earR.t = -4;
        s.lidTop.t = 0; s.squint.t = 0;
        s.armLA.t = 0; s.armRA.t = 0;
        s.pawLX.t = 93; s.pawLY.t = 250; s.pawLRot.t = 0;
        s.pawRX.t = 147; s.pawRY.t = 250; s.pawRRot.t = 0;
      });
      schedule(rig, 1440, () => finishAct(rig));
    }

    // -----------------------------------------------------------------------
    // 4. EARSCRATCH: Smooth Outside-Right Hind Leg IK Scratching Tilted Ear!
    // -----------------------------------------------------------------------
    else if (act === 'earscratch') {
      rig.mood = 'curious';
      if (!silent && A && A.sfx) A.sfx.scratch();

      s.tx.t = -4; s.trot.t = -6;
      s.hx.t = 4; s.hy.t = 6; s.hrot.t = 24;
      s.earR.t = 22; s.lidTop.t = 0.9; s.squint.t = 0.95;
      s.hindRA.t = 1; s.hindRX.t = 180; s.hindRY.t = 114;

      // 6 rapid rhythmic scratch kicks against outer right ear!
      for (let k = 0; k < 6; k++) {
        schedule(rig, 260 + k * 145, () => {
          s.hindRX.t = 176; s.hindRY.t = 104; s.earR.t = 32;
        });
        schedule(rig, 330 + k * 145, () => {
          s.hindRX.t = 184; s.hindRY.t = 120; s.earR.t = 16;
        });
      }

      // Lower hind leg + cute brisk head shake!
      schedule(rig, 1180, () => {
        s.hindRX.t = 166; s.hindRY.t = 246; s.hindRA.t = 0;
        s.tx.t = 0; s.trot.t = 0; s.hx.t = 0; s.hy.t = 0;
        s.lidTop.t = 0; s.squint.t = 0; s.earR.t = 0;
        s.hrot.t = -11;
      });
      schedule(rig, 1320, () => { s.hrot.t = 11; });
      schedule(rig, 1450, () => finishAct(rig));
    }

    // -----------------------------------------------------------------------
    // 5. SWAT: Boba-Eye Crouch + Fast Outward Right-Arm Double Swipe!
    // -----------------------------------------------------------------------
    else if (act === 'swat') {
      rig.mood = 'playful';
      if (!silent && A && A.sfx) A.sfx.swat();

      s.pupilDil.t = 1.58;
      s.earL.t = -22; s.earR.t = 22;
      s.ty.t = 6; s.tsy.t = 0.93; s.trot.t = 4;
      s.hy.t = 0; s.hrot.t = -6;
      s.armRA.t = 1; s.pawRBean.t = 1;
      s.pawRX.t = 190; s.pawRY.t = 162; s.pawRRot.t = 22;

      // Swipe 1
      schedule(rig, 170, () => {
        s.trot.t = -6; s.pawRX.t = 136; s.pawRY.t = 178; s.pawRRot.t = -26; s.clawsR.t = 1;
      });
      schedule(rig, 290, () => { s.clawsR.t = 0; });
      // Windup + Swipe 2
      schedule(rig, 340, () => {
        s.trot.t = 4; s.pawRX.t = 188; s.pawRY.t = 158; s.pawRRot.t = 20;
      });
      schedule(rig, 480, () => {
        s.trot.t = -7; s.pawRX.t = 132; s.pawRY.t = 174; s.pawRRot.t = -28; s.clawsR.t = 1;
      });
      schedule(rig, 620, () => { s.clawsR.t = 0; });
      schedule(rig, 820, () => finishAct(rig));
    }

    // -----------------------------------------------------------------------
    // 6. TWIRL: Joyful Airborne Leap with Tucked Paws & Elastic Landing!
    //    (NO ugly 2D pancake distortion — crisp, lively, springy jump!)
    // -----------------------------------------------------------------------
    else if (act === 'twirl') {
      rig.mood = 'happy';
      if (!silent && A && A.sfx) A.sfx.twirl();

      // Anticipation crouch
      s.rootSY.t = 0.86; s.rootSX.t = 1.12; s.rootY.t = 6; s.shadowSX.t = 1.12;
      s.lidTop.t = 0.9; s.squint.t = 1; s.blush.t = 1;

      // Spring launch high into the air with paws tucked up showing pink toe beans!
      schedule(rig, 130, () => {
        s.rootY.t = -36; s.rootSX.t = 0.95; s.rootSY.t = 1.08; s.rootRot.t = -10;
        s.shadowSX.t = 0.58;
        s.earL.t = -16; s.earR.t = 16;
        s.armLA.t = 0.85; s.armRA.t = 0.85;
        s.pawLBean.t = 1; s.pawRBean.t = 1;
        s.pawLX.t = 82; s.pawLY.t = 216; s.pawLRot.t = -20;
        s.pawRX.t = 158; s.pawRY.t = 216; s.pawRRot.t = 20;
      });
      // Mid-air joyful rock to the other side
      schedule(rig, 340, () => {
        s.rootRot.t = 10; s.rootY.t = -28;
      });
      // Soft cushioned elastic landing
      schedule(rig, 540, () => {
        s.rootY.t = 5; s.rootSX.t = 1.1; s.rootSY.t = 0.89; s.rootRot.t = 0;
        s.shadowSX.t = 1.14;
        s.pawLBean.t = 0; s.pawRBean.t = 0; s.armLA.t = 0; s.armRA.t = 0;
        s.pawLX.t = 93; s.pawLY.t = 250; s.pawLRot.t = 0;
        s.pawRX.t = 147; s.pawRY.t = 250; s.pawRRot.t = 0;
      });
      schedule(rig, 720, () => finishAct(rig));
    }

    // -----------------------------------------------------------------------
    // 7. MEOW: Curious Head Tilt + Dilated Eyes + Animated Meow Mouth!
    // -----------------------------------------------------------------------
    else if (act === 'meow') {
      rig.mood = 'curious';
      if (!silent && !opts.playedRealClip && A && A.sfx) A.sfx.meow();

      s.pupilDil.t = 1.38;
      s.hrot.t = 13; s.hy.t = -3;
      s.earL.t = 10; s.earR.t = -10;
      s.whiskL.t = 10; s.whiskR.t = -10;
      s.mouthO.t = 0.92; s.mouthSX.t = 1.02; s.mouthSY.t = 1.05;
      s.tongueA.t = 0.75; s.tongueY.t = 1;
      s.pawLY.t = 242; s.pawLRot.t = -8;

      schedule(rig, 340, () => {
        s.mouthO.t = 0.35; s.tongueA.t = 0; s.whiskL.t = 0; s.whiskR.t = 0;
      });
      schedule(rig, 460, () => {
        s.mouthO.t = 0; s.lidTop.t = 1;
      });
      schedule(rig, 660, () => {
        s.lidTop.t = 0;
      });
      schedule(rig, 880, () => finishAct(rig));
    }

    // -----------------------------------------------------------------------
    // 8. LOAF: Tuck Both Paws Underneath + Wrap Tail + Slow Love Blink!
    // -----------------------------------------------------------------------
    else if (act === 'loaf') {
      if (!silent && A && A.sfx) A.sfx.purr();
      setLoafTargets(rig, false);
      s.purr.t = 0.9; s.blush.t = 0.85;
      s.lidTop.t = 1; s.squint.t = 0.85;

      schedule(rig, 520, () => {
        s.lidTop.t = 0.25; s.squint.t = 0; s.purr.t = 0;
        finishAct(rig, true);
      });
    }

    else {
      s.rootSY.t = 0.9; s.rootSX.t = 1.08;
      schedule(rig, 220, () => finishAct(rig));
    }

    return act;
  }

  // ---- Real Mouth-Chomping Cake / Treat Nom + Lip Lick! ----
  function playNom(svg) {
    const rig = rigs.get(svg);
    if (!rig) return;
    clearTimeline(rig);
    rig.sleeping = false; rig.loafing = false;
    setNeutralTargets(rig);
    rig.busy = true;
    rig.mood = 'happy';
    const s = rig.s;

    s.lidTop.t = 0.9; s.squint.t = 1; s.blush.t = 1; s.hy.t = 4;
    s.mouthO.t = 1; s.mouthSX.t = 1.12; s.mouthSY.t = 1.2;

    schedule(rig, 150, () => { s.mouthO.t = 0.25; });
    schedule(rig, 280, () => { s.mouthO.t = 0.95; });
    schedule(rig, 410, () => {
      s.mouthO.t = 0.35; s.tongueA.t = 1; s.tongueY.t = 2; s.tongueRot.t = -18;
    });
    schedule(rig, 560, () => { s.tongueRot.t = 18; });
    schedule(rig, 740, () => finishAct(rig));
  }

  // ---- Soft Purring Head Pet Squish (never interrupts big acts harshly) ----
  function playHeadPet(svg) {
    const rig = rigs.get(svg);
    if (!rig || rig.busy) return;
    const s = rig.s;
    rig.mood = 'happy';
    s.hy.t = 7; s.earL.t = -16; s.earR.t = 16;
    s.lidTop.t = 0.95; s.squint.t = 1; s.purr.t = 1; s.blush.t = 1;
    s.tsx.t = 1.05; s.tsy.t = 0.95;

    schedule(rig, 420, () => {
      if (!rig.busy) {
        if (rig.loafing) setLoafTargets(rig, false);
        else setNeutralTargets(rig);
      }
    });
  }

  // Full 3 AM Zoomies expression: giant boba pupils, airplane ears, ecstatic open mouth & wild tail!
  function setZoomiesPose(svg, active) {
    const rig = rigs.get(svg);
    if (!rig) return;
    clearTimeline(rig);
    const s = rig.s;
    if (active) {
      rig.busy = true;
      rig.sleeping = false;
      rig.loafing = false;
      rig.mood = 'playful';
      s.pupilDil.t = 1.62;
      s.earL.t = -26; s.earR.t = 26;
      s.blush.t = 1;
      s.mouthO.t = 0.85; s.mouthSX.t = 1.05; s.mouthSY.t = 0.9;
      s.tongueA.t = 0.8; s.tongueY.t = 2;
      s.whiskL.t = 14; s.whiskR.t = -14;
      s.armLA.t = 0.9; s.armRA.t = 0.9;
      s.pawLBean.t = 1; s.pawRBean.t = 1;
      s.pawLX.t = 70; s.pawLY.t = 218; s.pawLRot.t = -24;
      s.pawRX.t = 170; s.pawRY.t = 218; s.pawRRot.t = 24;
    } else {
      finishAct(rig, false);
    }
  }

  // Clean static portrait SVG string for Polaroid PNG export
  function getCleanSnapshotInner() {
    return buildSkeletonSVG('snap');
  }

  global.LunaRig = {
    CAT_ACTS_CATALOG,
    mount,
    lookAt,
    setSleep,
    playAct,
    playNom,
    playHeadPet,
    setZoomiesPose,
    getCleanSnapshotInner,
    isBusy: (svg) => { const r = rigs.get(svg); return !!(r && r.busy); }
  };
})(window);
```

## File: manifest.json
```json
{
  "name": "Luna's Club — 1st Birthday",
  "short_name": "Luna's Club",
  "description": "Celebrating 12 months (1 whole year!) of Luna, the cutest little moon.",
  "start_url": "./",
  "display": "standalone",
  "orientation": "portrait-primary",
  "background_color": "#080c24",
  "theme_color": "#080c24",
  "icons": [
    {
      "src": "icon-192.png",
      "sizes": "192x192",
      "type": "image/png",
      "purpose": "any maskable"
    },
    {
      "src": "icon-512.png",
      "sizes": "512x512",
      "type": "image/png",
      "purpose": "any maskable"
    },
    {
      "src": "favicon.svg",
      "sizes": "any",
      "type": "image/svg+xml"
    }
  ]
}
```

## File: QA-REPORT.md
```markdown
# Luna's Club — full debug and release QA report

## Summary

The remake was debugged against the actual project directory using static checks and automated Chromium browser tests. The original Luna SVG rig remains byte-for-byte identical to the supplied ZIP.

## Bugs fixed

1. **Final-candle click bubbling:** extinguishing the last candle could also trigger the cake's slice-feeding click handler. Candle clicks now stop propagation. Verified that extinguishing all 12 candles leaves the fed-slice count at zero until the user explicitly feeds Luna.
2. **Microphone resource cleanup:** leaving the cake page now stops active microphone tracks, cancels its animation/timer work, closes the audio context, and hides the meter. A permission request that resolves after navigation is also handled safely: the late stream is immediately stopped.
3. **Cake entrance race:** a previous entrance animation could complete after leaving and reopening the party, hiding the newly opened intro. Tween groups and the delayed stage entrance are now cancellable and protected by an animation token.
4. **Arcade game lifecycle:** leaving the Games route or changing game tabs now resets Treat Catch and Laser Chase to their playable start overlays instead of leaving a frozen in-progress screen.
5. **Fullscreen ownership:** Games fullscreen exit now checks which element actually owns fullscreen rather than relying on the route that has already changed.
6. **Star Map failures:** missing image URLs now render a clear in-card fallback explaining where the `photos/` folder belongs. All seven supplied photographs exist and load in the project.
7. **Mobile layout:** the cake music control is repositioned on narrow screens; the cake scene title is suppressed at very narrow widths to avoid colliding with the candle row; the Star Map no longer jumps its header out of view when a memory is selected.
8. **Footer spacing:** the small signature line now sits more comfortably above the floating navigation dock.

## Static checks

- `node --check` passes for `app.js`, `bgm.js`, `fx.js`, `luna-rig.js`, and `wardrobe.js`.
- `style.css` parses with no CSS syntax errors.
- `index.html` has no duplicate IDs.
- All 10 local script, stylesheet, icon, and manifest references found in the HTML resolve to files in the project.
- All seven Star Map photo paths resolve to files in `photos/`.
- `manifest.json` parses successfully.
- `luna-rig.js` is byte-for-byte identical to the original supplied ZIP (SHA-256: `9e36a47d85dde9bf324897715818ee258a836032127662863da796dd6d47d69d`).
- The release ZIP passes `ZipFile.testzip()`.

## Browser tests (Chromium)

- Site boots on the Club route and renders the Luna SVG instances.
- Club accessories and cat interactions respond.
- All six wardrobe categories populate; the catalogue reports 62 items.
- Polaroid snapshot opens, produces a PNG preview, and exposes a PNG download.
- Treat Catch starts and accepts keyboard input.
- Knock Off completes its 7-item round and displays the result state.
- Laser Chase starts and registers a laser hit.
- All 12 constellation stars can be lit; all seven photos load; Star 12 signature appears.
- The mobile Star Map keeps its heading in view when a star is selected.
- Cake party opens with 12 candles, four flavour choices and six balloons; flavour switching, candle extinguishing, explicit feeding, relighting and balloon popping work.
- Final-candle extinguishing does not feed a slice automatically.
- Active microphone stream is stopped and its AudioContext closed when leaving Cake.
- A delayed microphone permission result after navigation has its stream stopped immediately.
- A deliberately missing photo renders the fallback card.
- Reopening Cake during an in-progress intro does not let a stale animation hide the new intro.
- Treat Catch and Laser Chase reset to the start screen after leaving and re-entering Games.
- Games fullscreen exits when navigating away.
- Responsive checks covered 20 route/viewport combinations: widths 320, 390, 768, and 1440 px across the four main routes (including two heights at 320 px). No horizontal overflow was detected.
- The full browser audit reported no page errors and no failed local asset requests (38 requests served).
- Final visual snapshots were captured at 1440×900 and 390×844 for Cake and Star Map.

## Limits of this test

- Browser automation used Chromium. It does not replace testing in Safari, Firefox, iOS Safari, or Android Chrome on physical devices.
- Microphone cleanup and delayed-permission behaviour were tested with a mocked media stream; actual microphone permission and blow detection still need a real-device test over HTTPS or localhost.
- Fullscreen behaviour was verified in Chromium automation; platform-specific fullscreen permissions can differ by browser and device.
- The live GitHub Pages repository was not modified. The ZIP must be uploaded to the repository root, with `photos/` beside `index.html`, before the deployed site can be rechecked.


## Birthday-section visual update (2026-12-27)

- Reworked the cake-party intro copy into a personalized moonlight birthday dedication.
- Updated the cake-stage headline to clearly celebrate Luna's first birthday.
- Added a warm dedication line to the cake controls area and refined the intro, title, footer, buttons, focus states, and reduced-motion styling.
- Existing candle, microphone, song, cake-feeding, flavour, balloon, and fireworks behaviours were left intact.
- `node --check app.js` passes; ZIP integrity and local asset checks are run on the release archive.
```

## File: README.md
```markdown
# Luna's Club 🌙 — 1st Birthday Edition

A handcrafted, static birthday gift for Luna. The welcome and birthday finale use quieter, more personal language and softer editorial typography, while preserving the original Luna SVG rig, wardrobe, games, sound engine, and interactions.

## Publish to GitHub Pages

1. Extract this ZIP.
2. Upload **the contents** of this folder to the root of the `Luna-s-Club` repository (not the containing folder).
3. Confirm `photos/` is beside `index.html` and contains `peek.jpg`, `pot-peek.webp`, `kitten.jpg`, `bw.jpg`, `mouse.jpg`, `stare.jpg`, `hearts.jpg`, and `owner.jpg`.
4. Commit the files to the branch configured for GitHub Pages (`main`, if that is your current setting).
5. Wait for the Pages deployment to finish, then test `https://cournel046.github.io/Luna-s-Club/photos/peek.jpg`.

## Kept intact

- `luna-rig.js` — original spring/IK SVG animation rig (unmodified).
- `wardrobe.js` — 62-item dress-up catalogue.
- `bgm.js` and `fx.js` — audio and effects engines.
- Existing route IDs, buttons, game IDs, cake controls, and event hooks.

## Notes

- No build step, framework, or external CDN is required.
- Serve locally with `python -m http.server 8000` from this folder.
- Microphone candle blowing requires a secure context (HTTPS or localhost) and permission. Swipe/tap remains available as a fallback.
- The Star Map photo card has an in-page fallback if a photo URL cannot be loaded.
```

## File: style.css
```css
:root {
  --ink: #fff8e7;
  --muted: rgba(255, 248, 231, 0.8);
  --gold: #f6c453;
  --pink: #f6a6bd;
  --surface: rgba(17, 15, 52, 0.66);
  --border: rgba(255, 255, 255, 0.16);
  --dock-h: 72px;
  --paw-cursor: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='32' height='32' viewBox='0 0 32 32'%3E%3Cg transform='rotate(-18 16 16)'%3E%3Ccircle cx='16' cy='19' r='9' fill='%23ffffff' stroke='%23d4cceb' stroke-width='1.4'/%3E%3Ccircle cx='9' cy='11' r='4.2' fill='%23ffffff' stroke='%23d4cceb' stroke-width='1.2'/%3E%3Ccircle cx='16' cy='8' r='4.5' fill='%23ffffff' stroke='%23d4cceb' stroke-width='1.2'/%3E%3Ccircle cx='23' cy='11' r='4.2' fill='%23ffffff' stroke='%23d4cceb' stroke-width='1.2'/%3E%3Cellipse cx='16' cy='20' rx='5.2' ry='4.2' fill='%23ff9ebb'/%3E%3Ccircle cx='9.3' cy='11.4' r='2.1' fill='%23ff9ebb'/%3E%3Ccircle cx='16' cy='8.4' r='2.3' fill='%23ff9ebb'/%3E%3Ccircle cx='22.7' cy='11.4' r='2.1' fill='%23ff9ebb'/%3E%3C/g%3E%3C/svg%3E") 10 6, auto;
  --paw-pointer: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='32' height='32' viewBox='0 0 32 32'%3E%3Cg transform='rotate(-8 16 16)'%3E%3Ccircle cx='16' cy='19' r='9.2' fill='%23fff8fc' stroke='%23f6c453' stroke-width='1.6'/%3E%3Ccircle cx='9' cy='10.5' r='4.3' fill='%23fff8fc' stroke='%23f6c453' stroke-width='1.3'/%3E%3Ccircle cx='16' cy='7.5' r='4.6' fill='%23fff8fc' stroke='%23f6c453' stroke-width='1.3'/%3E%3Ccircle cx='23' cy='10.5' r='4.3' fill='%23fff8fc' stroke='%23f6c453' stroke-width='1.3'/%3E%3Cellipse cx='16' cy='20' rx='5.4' ry='4.3' fill='%23ff6fa1'/%3E%3Ccircle cx='9.3' cy='11' r='2.2' fill='%23ff6fa1'/%3E%3Ccircle cx='16' cy='8' r='2.4' fill='%23ff6fa1'/%3E%3Ccircle cx='22.7' cy='11' r='2.2' fill='%23ff6fa1'/%3E%3C/g%3E%3C/svg%3E") 12 6, pointer;
}

* { box-sizing: border-box; margin: 0; }
[hidden] { display: none !important; }

html {
  background-color: #080c24;
  min-height: 100%;
  -webkit-text-size-adjust: 100%;
  cursor: var(--paw-cursor);
}

body {
  font-family: "Trebuchet MS", "Segoe UI", system-ui, -apple-system, sans-serif;
  color: var(--ink);
  text-align: center;
  min-height: 100dvh;
  overflow-x: hidden;
  user-select: none;
  -webkit-user-select: none;
  touch-action: manipulation;
  background: transparent;
  cursor: var(--paw-cursor);
}

button, a, [role="button"], .luna-svg, .item-card {
  cursor: var(--paw-pointer);
}

/* ===== FIXED SEAMLESS NIGHT SKY + 60FPS CANVAS LAYERS ===== */
#backdrop {
  position: fixed;
  inset: 0;
  z-index: -4;
  pointer-events: none;
  background:
    radial-gradient(65% 45% at 78% 10%, rgba(122, 92, 224, 0.36) 0%, rgba(122, 92, 224, 0) 70%),
    radial-gradient(55% 45% at 15% 85%, rgba(246, 166, 189, 0.16) 0%, rgba(246, 166, 189, 0) 70%),
    linear-gradient(180deg, #070b22 0%, #10153d 34%, #1a1752 68%, #281b63 100%);
  transform: translateZ(0);
}

#sky-canvas {
  position: fixed;
  inset: 0;
  z-index: -3;
  pointer-events: none;
}

.moon {
  position: fixed;
  top: max(14px, 3vh);
  right: max(14px, 5vw);
  width: clamp(58px, 12vw, 114px);
  height: clamp(58px, 12vw, 114px);
  min-height: 0;
  padding: 0;
  border: none;
  border-radius: 50%;
  z-index: 45;
  pointer-events: auto;
  cursor: var(--paw-pointer);
  background: radial-gradient(circle at 35% 35%, #fffbe8, #f6e7a8 72%);
  box-shadow:
    0 0 55px 16px rgba(255, 238, 170, 0.28),
    0 0 130px 48px rgba(255, 238, 170, 0.12);
  animation: moonFloat 7s ease-in-out infinite;
  -webkit-tap-highlight-color: transparent;
}
.moon:hover { transform: none; filter: brightness(1.06); }
.moon:focus { outline: none; }
.moon:focus-visible { outline: 2px solid rgba(255, 238, 170, 0.85); outline-offset: 5px; }
body.is-fs .moon { display: none; }

@keyframes moonFloat {
  0%, 100% { transform: translateY(0) scale(1); }
  50% { transform: translateY(-6px) scale(1.02); }
}

.moon::after {
  content: "";
  position: absolute;
  inset: 0;
  border-radius: 50%;
  background:
    radial-gradient(circle at 70% 60%, rgba(196, 174, 102, 0.34) 0 10%, transparent 11%),
    radial-gradient(circle at 30% 70%, rgba(196, 174, 102, 0.28) 0 7%, transparent 8%);
}

#fx-canvas {
  position: fixed;
  inset: 0;
  z-index: 260;
  pointer-events: none;
}

/* Global Floating BGM Pill */
.bgm-pill {
  position: fixed;
  top: max(12px, env(safe-area-inset-top));
  left: max(12px, env(safe-area-inset-left));
  z-index: 190;
  display: inline-flex;
  align-items: center;
  gap: 0.35rem;
  min-height: 36px;
  padding: 0.32rem 0.78rem;
  font-size: 0.8rem;
  font-weight: 600;
  color: var(--ink);
  background: rgba(15, 14, 48, 0.78);
  border: 1px solid rgba(255, 255, 255, 0.22);
  border-radius: 999px;
  backdrop-filter: blur(10px);
  -webkit-backdrop-filter: blur(10px);
}

.bgm-pill[aria-pressed="true"] {
  background: rgba(246, 166, 189, 0.28);
  border-color: var(--pink);
  box-shadow: 0 0 16px rgba(246, 166, 189, 0.38);
}

body.is-fs .bgm-pill { display: none; }

/* Soft Paw Tap Ripple */
.paw-tap {
  position: fixed;
  pointer-events: none;
  z-index: 270;
  width: 28px;
  height: 28px;
  margin: -14px 0 0 -14px;
  animation: pawFade 0.65s ease-out forwards;
}

@keyframes pawFade {
  0% { opacity: 0.94; transform: scale(0.6) rotate(var(--rot, -14deg)); }
  100% { opacity: 0; transform: scale(1.3) translateY(-20px) rotate(var(--rot, -14deg)); }
}

/* ===== APP SHELL & ROUTE VIEWS ===== */
#app {
  position: relative;
  width: 100%;
  max-width: 980px;
  margin: 0 auto;
  padding:
    calc(max(1rem, env(safe-area-inset-top)) + 2.3rem)
    0.9rem
    calc(var(--dock-h) + 1.8rem + env(safe-area-inset-bottom));
  min-height: 100dvh;
  display: flex;
  flex-direction: column;
  justify-content: center;
}

.view {
  display: none;
  flex-direction: column;
  align-items: center;
  width: 100%;
  gap: 0.7rem;
}

.view.active {
  display: flex;
}

.hero-head, .view-head {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 0.32rem;
}

.pill-badge {
  display: inline-block;
  font-size: 0.78rem;
  letter-spacing: 0.04em;
  color: var(--gold);
  background: rgba(246, 196, 83, 0.14);
  border: 1px solid rgba(246, 196, 83, 0.36);
  padding: 0.24rem 0.78rem;
  border-radius: 999px;
}

h1 {
  font-size: clamp(1.75rem, 6vw, 2.9rem);
  letter-spacing: 0.02em;
  line-height: 1.15;
  text-shadow: 0 0 28px rgba(246, 196, 83, 0.5);
}

h2 {
  font-size: clamp(1.45rem, 4.8vw, 2.2rem);
  text-shadow: 0 0 20px rgba(246, 196, 83, 0.45);
}

.sub { color: var(--muted); font-size: clamp(0.98rem, 3.2vw, 1.18rem); }
.sub b { color: var(--gold); }
.hint { color: var(--muted); font-size: 0.92rem; line-height: 1.4; max-width: 48ch; }

.speech {
  min-height: 1.7em;
  font-size: clamp(0.96rem, 3vw, 1.12rem);
  padding: 0.48rem 1.05rem;
  border-radius: 18px;
  background: rgba(14, 15, 48, 0.72);
  border: 1px solid rgba(255, 255, 255, 0.18);
  backdrop-filter: blur(8px);
  max-width: 94%;
}

.meta-stat { font-size: 0.9rem; color: var(--muted); }

/* ===== BUTTONS ===== */
.row {
  display: flex;
  gap: 0.55rem;
  flex-wrap: wrap;
  justify-content: center;
}

button, .link-btn {
  font: inherit;
  color: var(--ink);
  border-radius: 999px;
  min-height: 44px;
  transition: transform 0.14s cubic-bezier(0.34, 1.56, 0.64, 1), background 0.18s ease, border-color 0.18s ease, box-shadow 0.18s ease;
  -webkit-tap-highlight-color: transparent;
  text-decoration: none;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 0.38rem;
}

button:hover, .link-btn:hover { transform: translateY(-2px); }
button:active, .link-btn:active { transform: scale(0.94); }

.chip {
  font-size: 0.92rem;
  background: rgba(255, 255, 255, 0.09);
  border: 1.5px solid rgba(255, 255, 255, 0.24);
  padding: 0.46rem 0.95rem;
}

.chip.small {
  min-height: 36px;
  padding: 0.32rem 0.76rem;
  font-size: 0.84rem;
}

.chip:hover, .chip:focus-visible {
  background: rgba(246, 196, 83, 0.22);
  border-color: var(--gold);
  outline: none;
}

.chip[aria-pressed="true"] {
  background: rgba(246, 196, 83, 0.32);
  border-color: var(--gold);
  box-shadow: 0 0 16px rgba(246, 196, 83, 0.3);
}

.primary-btn {
  font-size: 0.96rem;
  font-weight: 700;
  color: #161036;
  background: linear-gradient(135deg, #ffe88f, #f6c453);
  border: none;
  padding: 0.62rem 1.35rem;
  box-shadow: 0 8px 22px rgba(246, 196, 83, 0.36);
}

.small-primary {
  min-height: 36px;
  padding: 0.35rem 0.85rem;
  font-size: 0.84rem;
}

.primary-btn:hover, .primary-btn:focus-visible {
  filter: brightness(1.07);
  box-shadow: 0 10px 26px rgba(246, 196, 83, 0.48);
  outline: 2px solid #fff;
  outline-offset: 2px;
}

/* ===== LUNA FULL-BODY SVG RIG ===== */
.luna-stage {
  display: flex;
  justify-content: center;
  align-items: center;
  margin: 0.15rem 0;
}

#luna {
  width: min(68vw, 310px);
  height: auto;
  overflow: visible;
  filter: drop-shadow(0 18px 34px rgba(0, 0, 0, 0.5));
  -webkit-tap-highlight-color: transparent;
}

/* Zero-Dependency 60fps Spring + 2-Bone IK Cat Rig (pure native SVG attributes!) */
.luna-svg .zzz {
  transform-box: fill-box;
  opacity: 0;
  font: 700 22px "Trebuchet MS", sans-serif;
  fill: #cfc8ff;
}
.luna-svg.sleeping .zzz {
  opacity: 1;
  animation: zFloat 2.4s ease-in-out infinite;
}
@keyframes zFloat {
  0% { transform: translate(0, 6px); opacity: 0; }
  30% { opacity: 1; }
  100% { transform: translate(14px, -22px); opacity: 0; }
}

.luna-svg .blush { opacity: 0.55; }
.luna-svg .squint,
.luna-svg .mouth-open,
.luna-svg .rig-tongue,
.luna-svg .paw-l-beans,
.luna-svg .paw-r-beans,
.luna-svg .paw-r-claws,
.luna-svg .purr-lines { opacity: 0; }

.luna-svg .eyelid { pointer-events: none; }

/* Subtle Cat Behavior Action Row on Home Screen */
.cat-acts-row {
  gap: 0.36rem;
  max-width: 520px;
}

.act-pill {
  background: rgba(246, 166, 189, 0.12);
  border-color: rgba(246, 166, 189, 0.32);
  font-size: 0.8rem;
  min-height: 34px;
  padding: 0.28rem 0.68rem;
}

.act-pill:hover, .act-pill:focus-visible {
  background: rgba(246, 166, 189, 0.28);
  border-color: var(--pink);
}

/* Floating Hearts & Musical Notes */
.heart, .music-note {
  position: fixed;
  pointer-events: none;
  z-index: 265;
}
.heart {
  font-size: var(--z, 22px);
  animation: fl 1.35s cubic-bezier(0.22, 0.8, 0.36, 1) forwards;
}
@keyframes fl {
  0% { opacity: 1; transform: translate(0, 0) scale(0.7); }
  100% { transform: translate(var(--x), -145px) scale(1.35) rotate(var(--r, 12deg)); opacity: 0; }
}

.music-note {
  font-size: 1.55rem;
  animation: noteDrift 1.45s ease-out forwards;
}
@keyframes noteDrift {
  0% { opacity: 0.98; transform: translate(0, 0) scale(0.75); }
  100% { opacity: 0; transform: translate(var(--nx, 18px), -110px) scale(1.35) rotate(var(--nr, 18deg)); }
}

/* ===== GAMES SHELL (SPACIOUS ON DESKTOP + MOBILE) ===== */
.games-shell {
  width: 100%;
  display: flex;
  flex-direction: column;
  gap: 0.7rem;
  background: var(--surface);
  border: 1px solid var(--border);
  border-radius: 24px;
  padding: 0.85rem;
  backdrop-filter: blur(14px);
  -webkit-backdrop-filter: blur(14px);
  box-shadow: 0 18px 46px rgba(0, 0, 0, 0.38);
}

.games-topbar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 0.45rem;
}

.game-tabs {
  display: flex;
  gap: 0.35rem;
  flex: 1;
  min-width: 0;
  overflow-x: auto;
  scrollbar-width: none;
  -webkit-overflow-scrolling: touch;
  padding-bottom: 2px;
}
.game-tabs::-webkit-scrollbar { display: none; }

.gtab {
  flex: 0 0 auto;
  min-height: 38px;
  padding: 0.32rem 0.78rem;
  font-size: 0.84rem;
  font-weight: 600;
  white-space: nowrap;
  background: rgba(255, 255, 255, 0.06);
  border: 1px solid rgba(255, 255, 255, 0.16);
}
.gtab.active {
  background: rgba(246, 196, 83, 0.28);
  border-color: var(--gold);
  color: #fff;
}

.topbar-actions { display: flex; align-items: center; gap: 0.35rem; flex-shrink: 0; }
.mini-icon-btn { min-height: 38px; width: 38px; padding: 0; background: rgba(255, 255, 255, 0.08); border: 1px solid rgba(255, 255, 255, 0.2); font-size: 0.95rem; }
.mini-icon-btn[aria-pressed="true"] { background: rgba(246, 166, 189, 0.3); border-color: var(--pink); }
.fs-btn { min-height: 38px; padding: 0.32rem 0.72rem; font-size: 0.82rem; font-weight: 600; background: rgba(246, 166, 189, 0.18); border: 1px solid rgba(246, 166, 189, 0.45); }

.game-panel { display: none; flex-direction: column; align-items: center; gap: 0.65rem; width: 100%; }
.game-panel.active { display: flex; }

/* ===== DRESS UP LUNA STUDIO ===== */
.dress-layout { width: 100%; display: flex; flex-direction: column; gap: 0.7rem; }
.dress-stage-col { display: flex; flex-direction: column; gap: 0.55rem; width: 100%; }

.dress-stage {
  position: relative;
  width: 100%;
  border-radius: 20px;
  padding: 0.75rem 0.75rem 0.65rem;
  overflow: hidden;
  border: 1.5px solid rgba(255, 255, 255, 0.22);
  background: radial-gradient(circle at 50% 25%, #37267a 0%, #161347 58%, #0a0d2c 100%);
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 0.35rem;
  transition: background 0.4s ease;
}

.stage-sparkles {
  position: absolute;
  inset: 0;
  pointer-events: none;
  background-image:
    radial-gradient(2px 2px at 14% 24%, rgba(255,255,255,.78), transparent),
    radial-gradient(2.2px 2.2px at 84% 18%, rgba(255,226,122,.82), transparent),
    radial-gradient(1.8px 1.8px at 26% 74%, rgba(255,176,208,.75), transparent),
    radial-gradient(2px 2px at 78% 70%, rgba(255,255,255,.72), transparent);
}

.camera-flash { position: absolute; inset: 0; background: #fff; opacity: 0; pointer-events: none; z-index: 10; }
.camera-flash.go { animation: camFlash 0.45s ease-out; }
@keyframes camFlash { 0% { opacity: 0.92; } 100% { opacity: 0; } }

.stage-top-badges { width: 100%; display: flex; justify-content: space-between; align-items: center; gap: 0.4rem; position: relative; z-index: 2; }
.rating-pill { font-size: 0.78rem; font-weight: 700; color: var(--gold); background: rgba(11, 14, 42, 0.72); border: 1px solid rgba(246, 196, 83, 0.42); padding: 0.24rem 0.68rem; border-radius: 999px; }
.count-pill { font-size: 0.75rem; color: var(--ink); background: rgba(255, 255, 255, 0.14); padding: 0.22rem 0.6rem; border-radius: 999px; }

.dress-luna-wrap { position: relative; z-index: 2; display: flex; justify-content: center; align-items: center; width: 100%; height: clamp(195px, 30dvh, 290px); }
.dress-luna-svg { height: 100%; width: auto; max-width: 265px; overflow: visible; filter: drop-shadow(0 12px 24px rgba(0, 0, 0, 0.48)); }

.dress-bubble {
  position: relative; z-index: 2; font-size: 0.88rem; line-height: 1.3;
  background: rgba(10, 12, 36, 0.75); border: 1px solid rgba(255, 255, 255, 0.18);
  border-radius: 14px; padding: 0.38rem 0.82rem; max-width: 96%; min-height: 2em;
  display: flex; align-items: center; justify-content: center;
}

.dress-actions { display: grid; grid-template-columns: repeat(4, 1fr); gap: 0.4rem; width: 100%; }
.dress-actions button { width: 100%; padding-left: 0.35rem; padding-right: 0.35rem; font-size: 0.8rem; white-space: nowrap; }

.dress-drawer { display: flex; flex-direction: column; gap: 0.55rem; width: 100%; }
.cat-tabs { display: flex; gap: 0.35rem; overflow-x: auto; scrollbar-width: none; -webkit-overflow-scrolling: touch; padding: 2px 0; }
.cat-tabs::-webkit-scrollbar { display: none; }
.cat-btn { flex: 0 0 auto; min-height: 36px; padding: 0.3rem 0.75rem; font-size: 0.82rem; font-weight: 600; white-space: nowrap; background: rgba(255, 255, 255, 0.07); border: 1px solid rgba(255, 255, 255, 0.18); }
.cat-btn.active { background: rgba(246, 166, 189, 0.28); border-color: var(--pink); color: #fff; }

.item-grid {
  display: grid; grid-template-columns: repeat(3, 1fr); gap: 0.45rem;
  max-height: clamp(200px, 32dvh, 330px); overflow-y: auto; padding: 2px 2px 6px;
  -webkit-overflow-scrolling: touch; scrollbar-width: thin; scrollbar-color: rgba(246, 196, 83, 0.45) transparent;
}

.item-card {
  display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 0.2rem;
  min-height: 68px; padding: 0.45rem 0.3rem; border-radius: 14px;
  background: rgba(255, 255, 255, 0.07); border: 1.5px solid rgba(255, 255, 255, 0.14);
  color: var(--ink); font-size: 0.75rem; line-height: 1.15; text-align: center;
}
.item-card .ic { font-size: 1.5rem; line-height: 1; }
.item-card .nm { display: -webkit-box; -webkit-line-clamp: 2; -webkit-box-orient: vertical; overflow: hidden; }
.item-card:hover { background: rgba(255, 255, 255, 0.15); border-color: rgba(255, 255, 255, 0.36); }
.item-card.equipped { background: rgba(246, 196, 83, 0.26); border-color: var(--gold); box-shadow: 0 0 14px rgba(246, 196, 83, 0.28); }

@media (min-width: 720px) {
  .dress-layout { flex-direction: row; align-items: stretch; }
  .dress-stage-col { flex: 1.08; }
  .dress-drawer { flex: 1; min-width: 0; }
  .dress-luna-wrap { height: 320px; }
  .item-grid { max-height: 390px; grid-template-columns: repeat(3, 1fr); }
}

/* ===== OTHER GAME ARENAS ===== */
.arena {
  position: relative; width: 100%; max-width: 560px; height: clamp(320px, 52dvh, 490px);
  border-radius: 20px; overflow: hidden; touch-action: none;
  background: linear-gradient(180deg, #120e38 0%, #24195c 100%);
  border: 1.5px solid rgba(255, 255, 255, 0.2); transition: box-shadow 0.2s;
}
#game.hit { box-shadow: inset 0 0 46px 14px rgba(255, 70, 70, 0.65); }
#game .it { position: absolute; top: 0; left: 0; font-size: 32px; pointer-events: none; will-change: transform; }
#gl { position: absolute; bottom: -6px; left: 0; width: 96px; height: auto; pointer-events: none; will-change: transform; }

.overlay {
  position: absolute; inset: 0; z-index: 6; display: flex; flex-direction: column; align-items: center; justify-content: center;
  gap: 0.7rem; background: rgba(8, 12, 36, 0.84); backdrop-filter: blur(5px); padding: 1.2rem;
}
.ov-title { font-size: 1.45rem; color: var(--gold); }
.ov-sub { font-size: 0.94rem; color: var(--muted); }
.hud { display: flex; justify-content: space-between; align-items: center; width: 100%; max-width: 560px; font-size: 0.95rem; padding: 0 0.25rem; }

.tbl-arena { height: clamp(260px, 42dvh, 360px); }
.shelf-cat { position: absolute; left: 50%; top: 18%; transform: translateX(-50%); font-size: 2.2rem; opacity: 0.55; pointer-events: none; }
#items { position: absolute; left: 0; right: 0; top: calc(46% - 46px); display: flex; justify-content: space-around; z-index: 2; padding: 0 8px; }
#edge { position: absolute; left: 0; right: 0; top: 46%; height: 20px; background: linear-gradient(#9b6845, #7b4e31); z-index: 3; box-shadow: 0 5px 0 #5a3620, 0 12px 24px rgba(0,0,0,.45); }
.k, .k:hover, .k:focus-visible { position: relative; font-size: clamp(28px, 6.5vw, 40px); line-height: 1; padding: 4px; min-height: 46px; border: none; background: none; outline: none; }
.k.fall { pointer-events: none; }
.k.fall::after { content: "🐾"; position: absolute; right: -8px; top: -8px; font-size: 22px; }

.laser-arena { background: radial-gradient(circle at 50% 50%, #1d154a, #0e0a2b); }
.laser-dot {
  position: absolute; width: 48px; height: 48px; min-height: 48px; margin: -24px 0 0 -24px;
  border: none; border-radius: 50%;
  background: radial-gradient(circle, #fff 0 18%, #ff2e55 28%, rgba(255, 46, 85, 0.35) 55%, transparent 72%);
  box-shadow: 0 0 26px 8px rgba(255, 46, 85, 0.72);
  display: none; z-index: 3;
}
.laser-dot.active { display: block; }
.laser-pounce { position: absolute; font-size: 36px; pointer-events: none; opacity: 0; transform: translate(-50%, -50%) scale(0.7); z-index: 4; }
.laser-pounce.pop { animation: pouncePop 0.42s ease-out forwards; }
@keyframes pouncePop { 0% { opacity: 1; transform: translate(-50%, -50%) scale(0.8); } 100% { opacity: 0; transform: translate(-50%, -85%) scale(1.55); } }

/* Games Fullscreen */
body.is-fs #dock { display: none; }
body.is-fs .games-shell,
.games-shell:fullscreen,
.games-shell:-webkit-full-screen {
  position: fixed; inset: 0; z-index: 120; max-width: none; width: 100vw; height: 100dvh;
  border-radius: 0; border: none; overflow-y: auto;
  background: radial-gradient(65% 45% at 78% 10%, rgba(114, 88, 214, 0.32) 0%, transparent 70%), linear-gradient(180deg, #080c24 0%, #141747 55%, #24195c 100%);
  padding: max(0.75rem, env(safe-area-inset-top)) max(0.75rem, env(safe-area-inset-right)) max(0.85rem, env(safe-area-inset-bottom)) max(0.75rem, env(safe-area-inset-left));
}
body.is-fs .game-panel.active, .games-shell:fullscreen .game-panel.active { flex: 1; min-height: 0; }
body.is-fs .dress-layout, .games-shell:fullscreen .dress-layout { flex: 1; min-height: 0; }
body.is-fs .item-grid, .games-shell:fullscreen .item-grid { max-height: 46dvh; }
body.is-fs .arena, .games-shell:fullscreen .arena { flex: 1; max-width: 780px; height: auto; min-height: 280px; }
body.is-fs .hud, .games-shell:fullscreen .hud { max-width: 780px; }

/* ===== STAR MAP (SPACIOUS) ===== */
#const {
  position: relative; width: 100%; max-width: 660px; aspect-ratio: 1 / 0.72;
  border-radius: 24px; background: var(--surface); border: 1.5px solid var(--border);
  overflow: hidden; backdrop-filter: blur(10px); box-shadow: 0 16px 40px rgba(0, 0, 0, 0.35);
}
#const svg { position: absolute; inset: 0; width: 100%; height: 100%; }
#const line { stroke: rgba(246, 196, 83, 0.28); stroke-width: 0.65; stroke-dasharray: 2 2; transition: stroke 0.5s, stroke-width 0.5s; }
#const line.lit-line { stroke: rgba(246, 196, 83, 0.85); stroke-dasharray: none; stroke-width: 0.9; }
#const.done line { stroke: #ffe27a; stroke-dasharray: none; stroke-width: 1.05; filter: drop-shadow(0 0 4px #f6c453); }
.st {
  position: absolute; width: 48px; height: 48px; margin: -24px 0 0 -24px; padding: 0;
  background: none; border: none; border-radius: 50%; font-size: 27px; line-height: 1;
  filter: grayscale(0.75) opacity(0.75); transition: transform 0.22s cubic-bezier(0.34, 1.56, 0.64, 1), filter 0.25s;
}
.st:hover, .st:focus-visible { transform: scale(1.26); outline: none; }
.st.lit { filter: drop-shadow(0 0 11px #f6c453); }
.st.current { transform: scale(1.34); filter: drop-shadow(0 0 14px #ff9ec4); }

.memory-card {
  display: none; width: 100%; max-width: 660px;
  background: rgba(14, 12, 46, 0.9); border: 1.5px solid rgba(246, 196, 83, 0.48);
  border-radius: 22px; padding: 1rem; box-shadow: 0 16px 42px rgba(0, 0, 0, 0.42);
}
.memory-card.show { display: block; }
.memory-card img { width: 100%; max-height: 54dvh; object-fit: contain; background: rgba(0, 0, 0, 0.28); border-radius: 14px; display: block; margin-bottom: 0.7rem; }
.memory-card .big { font-size: 3.6rem; margin: 0.4rem 0; }
.memory-card p { line-height: 1.48; font-size: 1.04rem; }
.card-nav { display: flex; justify-content: space-between; align-items: center; margin-top: 0.75rem; padding-top: 0.65rem; border-top: 1px solid rgba(255, 255, 255, 0.14); }

/* =========================================================================
   VIEW 4: MANDATORY FULLSCREEN EDGE-TO-EDGE BIRTHDAY CAKE PARTY + INTRO
   ========================================================================= */
.cake-fullscreen-view.active {
  position: fixed;
  inset: 0;
  z-index: 60;
  width: 100vw;
  height: 100dvh;
  padding: 0;
  margin: 0;
  overflow: hidden;
  display: flex;
}

/* ---- Cute Theatrical Velvet Curtain Intro ---- */
.cake-intro {
  position: fixed;
  inset: 0;
  z-index: 150;
  display: flex;
  align-items: center;
  justify-content: center;
  overflow: hidden;
}

.curtain {
  position: absolute;
  top: 0;
  bottom: 0;
  width: 52%;
  z-index: 1;
  background:
    repeating-linear-gradient(90deg, rgba(255, 255, 255, 0.04) 0 18px, rgba(0, 0, 0, 0.14) 18px 36px),
    linear-gradient(180deg, #1b0d42 0%, #2e125c 50%, #140933 100%);
  box-shadow: inset 0 0 60px rgba(0, 0, 0, 0.65);
}
.curtain-l { left: 0; border-right: 4px solid rgba(246, 196, 83, 0.75); }
.curtain-r { right: 0; border-left: 4px solid rgba(246, 196, 83, 0.75); }

.intro-content {
  position: relative;
  z-index: 3;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 0.8rem;
  padding: 1.5rem 1.4rem;
  max-width: 440px;
  width: 92vw;
  text-align: center;
}

.intro-peek-stage {
  position: relative;
  width: 190px;
  height: 190px;
  display: flex;
  align-items: flex-end;
  justify-content: center;
  margin: 0.25rem 0;
}

.intro-luna-svg {
  position: absolute;
  top: -8px;
  width: 146px;
  height: auto;
  z-index: 1;
  filter: drop-shadow(0 10px 22px rgba(0, 0, 0, 0.5));
}

.intro-gift {
  position: relative;
  z-index: 2;
  width: 140px;
  height: 92px;
  display: flex;
  flex-direction: column;
  align-items: center;
}

.gift-lid {
  position: relative;
  width: 152px;
  height: 28px;
  border-radius: 10px;
  background: linear-gradient(135deg, #ff8ac0, #ff5998);
  border: 2px solid #ffd1e6;
  box-shadow: 0 6px 16px rgba(0, 0, 0, 0.35);
  z-index: 3;
}

.gift-lid::after {
  content: "";
  position: absolute;
  left: 50%;
  top: 0;
  bottom: 0;
  width: 24px;
  transform: translateX(-50%);
  background: linear-gradient(#ffe57f, #f6c453);
}

.gift-bow-l, .gift-bow-r {
  position: absolute;
  top: -18px;
  width: 28px;
  height: 22px;
  border-radius: 50% 50% 0 50%;
  border: 4px solid #ffe57f;
  background: rgba(246, 196, 83, 0.35);
}
.gift-bow-l { left: 48px; transform: rotate(-18deg); }
.gift-bow-r { right: 48px; border-radius: 50% 50% 50% 0; transform: rotate(18deg); }

.gift-box {
  position: relative;
  width: 136px;
  height: 68px;
  margin-top: -3px;
  border-radius: 0 0 14px 14px;
  background: linear-gradient(180deg, #ff6da8, #d93b7b);
  border: 2px solid #ffb8d6;
  border-top: none;
  box-shadow: 0 14px 30px rgba(0, 0, 0, 0.45);
  display: flex;
  align-items: center;
  justify-content: center;
}

.gift-box::before {
  content: "";
  position: absolute;
  top: 0;
  bottom: 0;
  left: 50%;
  width: 24px;
  transform: translateX(-50%);
  background: linear-gradient(#ffe57f, #e5a928);
}

.gift-tag {
  position: relative;
  z-index: 2;
  width: 34px;
  height: 34px;
  border-radius: 50%;
  background: #fff8e7;
  color: #b52a64;
  font-weight: 800;
  font-size: 1rem;
  display: flex;
  align-items: center;
  justify-content: center;
  box-shadow: 0 3px 10px rgba(0, 0, 0, 0.25);
}

.intro-title {
  font-size: clamp(1.6rem, 6vw, 2.3rem);
  text-shadow: 0 0 24px rgba(246, 196, 83, 0.55);
}
.intro-sub { color: var(--muted); font-size: 0.98rem; }

.intro-cta {
  margin-top: 0.35rem;
  font-size: 1.06rem;
  padding: 0.8rem 1.85rem;
  min-height: 52px;
  box-shadow: 0 0 28px rgba(246, 196, 83, 0.55);
  animation: ctaGlow 1.7s ease-in-out infinite;
}
@keyframes ctaGlow {
  0%, 100% { transform: scale(1); box-shadow: 0 0 24px rgba(246, 196, 83, 0.48); }
  50% { transform: scale(1.05); box-shadow: 0 0 38px rgba(255, 226, 122, 0.82); }
}

/* ---- Full-Viewport Edge-to-Edge Birthday Party Stage ---- */
.cake-full-stage {
  position: relative;
  width: 100vw;
  height: 100dvh;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: space-between;
  padding:
    calc(max(12px, env(safe-area-inset-top)) + 26px)
    clamp(0.75rem, 3vw, 2.5rem)
    calc(var(--dock-h) + 18px + env(safe-area-inset-bottom));
  overflow: hidden;
}

/* Full-width Party Bunting */
.bunting {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  display: flex;
  justify-content: space-around;
  padding: 0 6px;
  pointer-events: none;
  z-index: 65;
}
.bunting::before {
  content: "";
  position: absolute;
  top: 3px;
  left: 0;
  right: 0;
  height: 2.5px;
  background: rgba(255, 248, 231, 0.45);
}
.bunting i {
  width: 0; height: 0;
  border-left: clamp(10px, 1.8vw, 18px) solid transparent;
  border-right: clamp(10px, 1.8vw, 18px) solid transparent;
  border-top: clamp(18px, 3vw, 30px) solid #ff7ab6;
  filter: drop-shadow(0 4px 6px rgba(0, 0, 0, 0.32));
  transform-origin: top center;
  animation: flagSway 3.1s ease-in-out infinite;
}
.bunting i:nth-child(2n) { border-top-color: #ffe27a; animation-delay: -0.55s; }
.bunting i:nth-child(3n) { border-top-color: #8ae3ff; animation-delay: -1.1s; }
.bunting i:nth-child(4n) { border-top-color: #c79eff; animation-delay: -1.65s; }
.bunting i:nth-child(5n) { border-top-color: #7be8a5; animation-delay: -2.2s; }
@keyframes flagSway {
  0%, 100% { transform: rotate(-5deg); }
  50% { transform: rotate(5deg); }
}

/* Sweeping Disco Starlight Spotlights */
.spotlights {
  position: absolute;
  inset: 0;
  pointer-events: none;
  opacity: 0;
  transition: opacity 0.8s ease;
  z-index: 1;
}
.cake-full-stage.party-lit .spotlights { opacity: 1; }
.beam {
  position: absolute;
  top: -15%;
  width: 44vw;
  height: 135vh;
  transform-origin: top center;
  filter: blur(22px);
}
.beam-1 {
  left: 5%;
  background: linear-gradient(180deg, rgba(255, 122, 182, 0.36) 0%, rgba(255, 122, 182, 0) 78%);
  animation: sweep1 5.5s ease-in-out infinite alternate;
}
.beam-2 {
  right: 5%;
  background: linear-gradient(180deg, rgba(138, 227, 255, 0.34) 0%, rgba(138, 227, 255, 0) 78%);
  animation: sweep2 6.2s ease-in-out infinite alternate;
}
@keyframes sweep1 { from { transform: rotate(-22deg); } to { transform: rotate(26deg); } }
@keyframes sweep2 { from { transform: rotate(22deg); } to { transform: rotate(-26deg); } }

/* Dynamic Warm Candlelight Glow */
.candle-aura {
  position: absolute;
  inset: 0;
  pointer-events: none;
  z-index: 1;
  background: radial-gradient(circle at 50% 52%, rgba(255, 198, 86, 0.32) 0%, rgba(255, 130, 175, 0.14) 36%, transparent 66%);
  opacity: var(--glow, 1);
  transition: opacity 0.45s ease;
}

/* 6 Big Glossy Poppable Balloons on Left & Right Sides */
.party-balloons {
  position: absolute;
  inset: 0;
  pointer-events: none;
  z-index: 4;
}

.p-balloon {
  position: absolute;
  pointer-events: auto;
  width: clamp(44px, 6.2vw, 68px);
  height: clamp(54px, 7.6vw, 82px);
  min-height: 44px;
  padding: 0;
  border: none;
  border-radius: 50% 50% 48% 48% / 44% 44% 56% 56%;
  background:
    radial-gradient(circle at 32% 28%, rgba(255, 255, 255, 0.72) 0 14%, transparent 28%),
    radial-gradient(circle at 42% 35%, var(--bc, #ff6fa8), color-mix(in srgb, var(--bc, #ff6fa8) 68%, #1c0f36));
  box-shadow: 0 12px 24px rgba(0, 0, 0, 0.35), inset -6px -10px 16px rgba(0, 0, 0, 0.22);
  animation: balloonBob 3.8s ease-in-out infinite;
}
.p-balloon::before {
  content: "";
  position: absolute;
  bottom: -6px;
  left: 50%;
  transform: translateX(-50%);
  width: 10px;
  height: 7px;
  background: var(--bc, #ff6fa8);
  clip-path: polygon(50% 0, 0 100%, 100% 100%);
}
.p-balloon::after {
  content: "";
  position: absolute;
  top: 100%;
  left: 50%;
  width: 2px;
  height: clamp(45px, 9vh, 85px);
  background: linear-gradient(rgba(255, 248, 231, 0.55), rgba(255, 248, 231, 0));
  transform-origin: top center;
  animation: stringWave 3.8s ease-in-out infinite;
}

.p-balloon.popped { opacity: 0; pointer-events: none; transform: scale(1.8); transition: opacity 0.16s, transform 0.16s; }

.pb1 { --bc: #ff6fa8; left: clamp(8px, 4vw, 70px);  top: 16%; }
.pb2 { --bc: #ffe27a; right: clamp(8px, 4vw, 70px); top: 15%; animation-delay: -0.9s; }
.pb3 { --bc: #b794ff; left: clamp(14px, 9vw, 140px); top: 44%; animation-delay: -1.7s; }
.pb4 { --bc: #76d8ff; right: clamp(14px, 9vw, 140px); top: 42%; animation-delay: -2.4s; }
.pb5 { --bc: #ff9970; left: clamp(6px, 3vw, 55px);  top: 66%; animation-delay: -3.1s; }
.pb6 { --bc: #78e8a8; right: clamp(6px, 3vw, 55px); top: 66%; animation-delay: -0.4s; }

@media (max-width: 600px) {
  .pb5, .pb6 { display: none; }
  .pb3 { left: 6px; top: 48%; }
  .pb4 { right: 6px; top: 48%; }
}

@keyframes balloonBob {
  0%, 100% { transform: translateY(0) rotate(-3.5deg); }
  50% { transform: translateY(-14px) rotate(4deg); }
}
@keyframes stringWave {
  0%, 100% { transform: rotate(3deg); }
  50% { transform: rotate(-4deg); }
}

/* Top Party HUD Bar */
.cake-hud-bar {
  position: relative;
  z-index: 8;
  width: 100%;
  max-width: 1120px;
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 0.45rem;
  padding-top: 0.35rem;
}

.cake-hud-left, .cake-hud-right {
  display: flex;
  align-items: center;
  gap: 0.4rem;
}

.flavor-row {
  display: flex;
  gap: 0.35rem;
  flex-wrap: wrap;
  justify-content: center;
}

.flv-btn {
  min-height: 36px;
  padding: 0.3rem 0.78rem;
  font-size: 0.82rem;
  font-weight: 600;
  background: rgba(15, 14, 48, 0.65);
  border: 1px solid rgba(255, 255, 255, 0.2);
  backdrop-filter: blur(8px);
}
.flv-btn.active {
  background: rgba(246, 196, 83, 0.3);
  border-color: var(--gold);
  color: #fff;
  box-shadow: 0 0 14px rgba(246, 196, 83, 0.28);
}

@media (max-width: 640px) {
  .cake-hud-bar { justify-content: center; padding-top: 1.4rem; }
  .flavor-row { order: 3; width: 100%; }
  .flv-btn { font-size: 0.76rem; padding: 0.26rem 0.6rem; min-height: 33px; }
}

/* Massive Centerpiece: Big Crisp Luna + Huge Cinema Cake */
.cake-centerpiece {
  position: relative;
  z-index: 6;
  flex: 1;
  min-height: 0;
  width: 100%;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 0.25rem;
}

.cake-luna-wrap {
  position: relative;
  z-index: 3;
  height: clamp(148px, 24dvh, 248px);
  margin-bottom: -6px;
  display: flex;
  align-items: center;
  justify-content: center;
}

.cake-luna-svg {
  height: 100%;
  width: auto;
  overflow: visible;
  filter: drop-shadow(0 14px 28px rgba(0, 0, 0, 0.5));
}

.flying-slice {
  position: absolute;
  bottom: -18px;
  left: 50%;
  font-size: clamp(2rem, 4vw, 2.8rem);
  opacity: 0;
  pointer-events: none;
  z-index: 9;
}

/* Cake Flavors */
.cake-full-stage.flavor-strawberry { --t1: #ffb3cb; --t2: #f27ea6; --icing: #fff9fc; --drip-border: #ffd1e4; --medal-bg: #ffe27a; --medal-ink: #7d3651; }
.cake-full-stage.flavor-moonlit    { --t1: #826ee0; --t2: #4e39a3; --icing: #ffe799; --drip-border: #f6c453; --medal-bg: #1c134a; --medal-ink: #ffe57f; }
.cake-full-stage.flavor-choco      { --t1: #6f4336; --t2: #4b2a21; --icing: #f9ebd4; --drip-border: #e0bf96; --medal-bg: #ffe27a; --medal-ink: #4b2a21; }
.cake-full-stage.flavor-funfetti   { --t1: #fff1d6; --t2: #ffe2b5; --icing: #ff99c2; --drip-border: #ff6ba6; --medal-bg: #ff6b9e; --medal-ink: #ffffff; }

.cake-wrap {
  position: relative;
  z-index: 5;
  width: clamp(270px, 44vw, 455px);
  padding-top: clamp(46px, 7vh, 60px);
  transition: transform 0.25s ease;
}
.cake-wrap.slice-ready { cursor: var(--paw-pointer); }
.cake-wrap.slice-ready:hover { transform: scale(1.03); }

.cake-wrap[data-eaten="1"] .tier { clip-path: inset(0 8% 0 0 round 14px); }
.cake-wrap[data-eaten="2"] .tier { clip-path: inset(0 22% 0 0 round 14px); }
.cake-wrap[data-eaten="3"] .tier { clip-path: inset(0 40% 0 0 round 14px); }
.cake-wrap[data-eaten="4"] .tier { clip-path: inset(0 58% 0 0 round 14px); }
.cake-wrap[data-eaten="5"] .tier { clip-path: inset(0 76% 0 0 round 14px); }
.cake-wrap[data-eaten="6"] .tier,
.cake-wrap[data-eaten="6"] #cn { opacity: 0; pointer-events: none; transition: opacity 0.35s; }

.cake-crumbs {
  display: none;
  position: absolute;
  left: 0; right: 0; bottom: 26px;
  font-size: 1.8rem; letter-spacing: 0.25em;
}
.cake-wrap[data-eaten="6"] .cake-crumbs { display: block; }

/* 12 Tall Realistic Candles */
#cn {
  position: absolute;
  top: 0;
  /* Match the 72%-width upper cake tier: the outer candles must sit over
     the icing, not beyond its edges. */
  left: 14%;
  right: 14%;
  display: flex;
  justify-content: space-between;
  z-index: 6;
  touch-action: none;
}

.cd, .cd:hover, .cd:focus-visible {
  position: relative;
  width: clamp(11px, 1.7vw, 17px);
  height: clamp(42px, 6.2vh, 54px);
  padding: 0; min-height: 0; border: none; border-radius: 5px;
  background: repeating-linear-gradient(135deg, #ffd1e1 0 6px, #ffffff 6px 12px);
  box-shadow: 0 3px 8px rgba(0, 0, 0, 0.3);
  outline: none;
}
.cd:nth-child(even) {
  background: repeating-linear-gradient(135deg, #ffe58f 0 6px, #ffffff 6px 12px);
}
.cd::before {
  content: "";
  position: absolute;
  top: -5px; left: 50%; transform: translateX(-50%);
  width: 2px; height: 6px; background: #2c2033; border-radius: 2px;
}

.fl {
  position: absolute;
  left: 50%;
  top: -24px;
  width: clamp(10px, 1.5vw, 14px);
  height: clamp(20px, 3vh, 26px);
  margin-left: calc(clamp(10px, 1.5vw, 14px) / -2);
  border-radius: 50% 50% 50% 50% / 62% 62% 38% 38%;
  background: radial-gradient(#ffffff 0 22%, #fff39e 42%, #ffb020 72%, #ff6200 100%);
  box-shadow:
    0 0 18px 6px rgba(255, 185, 55, 0.78),
    0 0 36px 12px rgba(255, 120, 30, 0.34);
  animation: fk 0.22s alternate infinite;
}
@keyframes fk {
  to { transform: scale(0.86, 1.16) rotate(6deg); }
}

.smoke {
  position: absolute;
  left: 50%;
  top: -16px;
  width: 11px; height: 11px; margin-left: -5.5px;
  border-radius: 50%;
  background: rgba(235, 235, 255, 0.85);
  opacity: 0; pointer-events: none;
}
.cd.off .fl { display: none; }
.cd.off .smoke { animation: smokeRise 0.95s ease-out forwards; }
@keyframes smokeRise {
  0% { opacity: 0.9; transform: translate(0, 0) scale(0.6); }
  50% { opacity: 0.55; transform: translate(8px, -24px) scale(1.6); }
  100% { opacity: 0; transform: translate(-6px, -48px) scale(2.4); }
}

.tier {
  position: relative;
  overflow: hidden;
  transition: background 0.35s, clip-path 0.4s cubic-bezier(0.34, 1.2, 0.64, 1);
}

.t1 {
  width: 74%;
  margin: 0 auto;
  height: clamp(54px, 8.2vh, 76px);
  background: var(--t1);
  border-radius: 16px 16px 5px 5px;
  box-shadow: inset 0 -8px 14px rgba(0, 0, 0, 0.1);
}

.t2 {
  height: clamp(74px, 11vh, 102px);
  background: var(--t2);
  border-radius: 12px 12px 22px 22px;
  box-shadow: 0 16px 34px rgba(0, 0, 0, 0.45), inset 0 -10px 16px rgba(0, 0, 0, 0.14);
}

.tier-gloss {
  position: absolute;
  top: 18px; bottom: 8px; left: 8%; width: 12%;
  border-radius: 999px;
  background: linear-gradient(180deg, rgba(255, 255, 255, 0.28), rgba(255, 255, 255, 0));
  pointer-events: none;
}

.icing-drips {
  position: absolute; top: 0; left: 0; right: 0;
  height: clamp(16px, 2.5vh, 22px);
  background: var(--icing);
  border-bottom: 2px solid var(--drip-border);
  border-radius: 0 0 14px 14px;
}
.icing-drips::after {
  content: "";
  position: absolute; left: 0; right: 0; top: 12px; height: 14px;
  background: radial-gradient(circle at 14px 0, var(--icing) 10px, transparent 11px) repeat-x;
  background-size: 28px 14px;
}

.sprinkles {
  position: absolute; inset: 20px 12px 10px; pointer-events: none;
  background-image:
    radial-gradient(3px 3px at 14% 38%, #ffe27a 90%, transparent),
    radial-gradient(3px 3px at 30% 70%, #8ae3ff 90%, transparent),
    radial-gradient(3px 3px at 54% 40%, #ff5c9c 90%, transparent),
    radial-gradient(3px 3px at 74% 66%, #7be8a5 90%, transparent),
    radial-gradient(3px 3px at 88% 36%, #ffe27a 90%, transparent);
}

.cake-medal {
  position: absolute; left: 50%; top: 58%; transform: translate(-50%, -50%);
  width: clamp(38px, 5vw, 48px); height: clamp(38px, 5vw, 48px);
  border-radius: 50%; background: var(--medal-bg); color: var(--medal-ink);
  font-weight: 800; font-size: clamp(1rem, 1.8vw, 1.25rem);
  display: flex; align-items: center; justify-content: center;
  border: 2.5px solid rgba(255, 255, 255, 0.9);
  box-shadow: 0 4px 14px rgba(0, 0, 0, 0.3);
}

.plate {
  width: 110%; margin: 0 auto 0 -5%;
  height: clamp(12px, 1.8vh, 16px);
  background: linear-gradient(#ffffff, #d9d2f2);
  border-radius: 999px;
  box-shadow: 0 10px 26px rgba(0, 0, 0, 0.48);
}

/* Cake Bottom Controls */
.cake-footer {
  position: relative;
  z-index: 8;
  width: 100%;
  max-width: 720px;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 0.55rem;
}

.mic-meter-wrap {
  width: min(72vw, 280px);
  height: 10px;
  background: rgba(255, 255, 255, 0.16);
  border-radius: 999px;
  overflow: hidden;
}
.mic-meter { height: 100%; width: 0%; background: linear-gradient(90deg, #f6c453, #ff7ab6); transition: width 0.06s linear; }

.cake-controls {
  display: flex;
  flex-wrap: wrap;
  justify-content: center;
  gap: 0.5rem;
  width: 100%;
}

.feed-btn {
  background: linear-gradient(135deg, #ff9cc2, #ff5e9c);
  color: #fff;
  box-shadow: 0 8px 22px rgba(255, 94, 156, 0.48);
  animation: feedPulse 1.35s ease-in-out infinite;
}
@keyframes feedPulse {
  0%, 100% { transform: scale(1); }
  50% { transform: scale(1.06); }
}

/* ===== SNAPSHOT MODAL ===== */
.modal {
  position: fixed; inset: 0; z-index: 280; display: flex; align-items: center; justify-content: center;
  background: rgba(6, 8, 24, 0.85); backdrop-filter: blur(8px); padding: 1rem;
}
.modal-card {
  width: min(92vw, 390px); background: #141242; border: 1.5px solid rgba(246, 196, 83, 0.45);
  border-radius: 22px; padding: 1rem; display: flex; flex-direction: column; gap: 0.7rem; align-items: center;
}
.modal-head { width: 100%; display: flex; justify-content: space-between; align-items: center; }
#snapPreview { width: 100%; border-radius: 14px; border: 1px solid rgba(255, 255, 255, 0.18); display: block; }

/* ===== FLOATING BOTTOM DOCK ===== */
.dock {
  position: fixed;
  left: 50%;
  bottom: max(10px, env(safe-area-inset-bottom));
  transform: translateX(-50%);
  z-index: 180;
  display: flex;
  align-items: center;
  gap: 0.28rem;
  padding: 0.38rem;
  width: min(94vw, 420px);
  background: rgba(13, 14, 46, 0.86);
  border: 1px solid rgba(255, 255, 255, 0.2);
  border-radius: 999px;
  box-shadow: 0 12px 34px rgba(0, 0, 0, 0.5);
  backdrop-filter: blur(16px);
  -webkit-backdrop-filter: blur(16px);
}

.nav-item {
  flex: 1; display: flex; flex-direction: column; align-items: center; justify-content: center;
  gap: 0.1rem; padding: 0.38rem 0.25rem; border-radius: 999px;
  text-decoration: none; color: var(--muted); font-size: 0.76rem; font-weight: 600;
  transition: background 0.18s, color 0.18s, transform 0.15s;
  -webkit-tap-highlight-color: transparent;
}
.nav-ic { font-size: 1.18rem; line-height: 1; }
.nav-item:hover { color: #fff; }
.nav-item.active {
  background: rgba(246, 196, 83, 0.24);
  color: var(--gold);
  box-shadow: inset 0 0 0 1px rgba(246, 196, 83, 0.45);
}

@media (prefers-reduced-motion: reduce) {
  * { animation: none !important; transition: none !important; }
}

/* Smooth zero-dependency UI polish */
.intro-gift {
  transform-origin: 50% 80%;
  animation: giftWiggle 2.2s ease-in-out infinite;
}
@keyframes giftWiggle {
  0%, 70%, 100% { transform: rotate(0deg); }
  76% { transform: rotate(-4.5deg); }
  82% { transform: rotate(4.5deg); }
  88% { transform: rotate(-3deg); }
  94% { transform: rotate(2deg); }
}

.intro-luna-svg {
  animation: introPeek 2.2s ease-in-out infinite;
}
@keyframes introPeek {
  0%, 68%, 100% { transform: translateY(0); }
  80% { transform: translateY(-13px); }
}

/* Star 12 Personal Note Sign-Off */
.star-sig {
  margin-top: 0.55rem;
  font-size: 0.9rem;
  font-style: italic;
  color: rgba(246, 196, 83, 0.85);
  letter-spacing: 0.03em;
}

/* Whisper-Quiet Micro-Footer */
.micro-footer {
  margin-top: 1.35rem;
  font-size: 0.72rem;
  letter-spacing: 0.04em;
  color: rgba(255, 248, 231, 0.36);
  transition: color 0.25s ease;
}

.micro-footer:hover {
  color: rgba(255, 248, 231, 0.72);
}

body.is-fs .micro-footer {
  display: none;
}

/* =========================================================================
   SECRET "3 AM ZOOMIES" EASTER EGG (Neon Disco Sky + Full-Speed Runner)
   ========================================================================= */
.moon.moon-tap {
  box-shadow:
    0 0 70px 26px rgba(255, 238, 170, 0.62),
    0 0 155px 60px rgba(255, 130, 195, 0.34);
}

#backdrop {
  transition: filter 0.6s ease;
}

body.zoomies-mode #backdrop {
  background:
    radial-gradient(62% 52% at 22% 20%, rgba(255, 46, 165, 0.62) 0%, transparent 70%),
    radial-gradient(62% 52% at 82% 22%, rgba(0, 238, 255, 0.56) 0%, transparent 70%),
    radial-gradient(68% 54% at 50% 88%, rgba(255, 224, 92, 0.42) 0%, transparent 72%),
    linear-gradient(135deg, #16053d 0%, #3a0763 45%, #091d5e 100%);
  animation: discoSkyPulse 2.4s linear infinite;
}

@keyframes discoSkyPulse {
  0%   { filter: hue-rotate(0deg) saturate(1.35) brightness(1.06); }
  50%  { filter: hue-rotate(155deg) saturate(1.55) brightness(1.16); }
  100% { filter: hue-rotate(360deg) saturate(1.35) brightness(1.06); }
}

body.zoomies-mode .moon {
  background: radial-gradient(circle at 35% 35%, #ffffff 0%, #ff8ae2 44%, #52f2ff 82%, #ffe27a 100%);
  box-shadow:
    0 0 58px 20px rgba(255, 92, 200, 0.72),
    0 0 135px 52px rgba(0, 240, 255, 0.46);
  animation: discoMoonSpin 1.1s linear infinite;
}

@keyframes discoMoonSpin {
  0%   { transform: scale(1.08) rotate(0deg); }
  50%  { transform: scale(1.18) rotate(180deg); }
  100% { transform: scale(1.08) rotate(360deg); }
}

/* Hide parked Club Luna while she's literally tearing across the screen! */
body.zoomies-mode #luna {
  opacity: 0.14;
  transform: scale(0.86);
  filter: blur(2px);
  transition: opacity 0.28s ease, transform 0.28s ease, filter 0.28s ease;
}

.zoomies-layer {
  position: fixed;
  inset: 0;
  z-index: 245;
  pointer-events: none;
  overflow: hidden;
}

.zoomies-toast {
  position: fixed;
  top: max(18px, calc(env(safe-area-inset-top) + 12px));
  left: 50%;
  transform: translateX(-50%) scale(0.8);
  opacity: 0;
  padding: 0.52rem 1.25rem;
  border-radius: 999px;
  font-size: clamp(0.86rem, 3vw, 1.05rem);
  font-weight: 800;
  letter-spacing: 0.05em;
  color: #ffffff;
  white-space: nowrap;
  background: linear-gradient(90deg, #ff2ea5, #7b4dff, #00e1ff);
  background-size: 220% 100%;
  border: 2px solid rgba(255, 255, 255, 0.78);
  box-shadow: 0 0 28px rgba(255, 46, 165, 0.65), 0 0 44px rgba(0, 225, 255, 0.45);
  transition: opacity 0.28s ease, transform 0.35s cubic-bezier(0.34, 1.56, 0.64, 1);
  animation: neonBannerFlow 1.6s linear infinite;
}

.zoomies-toast.show {
  opacity: 1;
  transform: translateX(-50%) scale(1);
}

@keyframes neonBannerFlow {
  0%   { background-position: 0% 50%; }
  100% { background-position: 220% 50%; }
}

.zoomies-runner {
  position: fixed;
  top: 0;
  left: 0;
  width: clamp(118px, 19vw, 175px);
  will-change: transform;
  filter: drop-shadow(0 0 20px rgba(0, 240, 255, 0.72)) drop-shadow(0 10px 22px rgba(255, 46, 165, 0.52));
}

.zoomie-luna-svg {
  width: 100%;
  height: auto;
  overflow: visible;
}

.zoomie-trail {
  position: fixed;
  pointer-events: none;
  z-index: 242;
  font-size: 1.35rem;
  transform: translate(-50%, -50%);
  animation: zoomieTrailFade 0.62s ease-out forwards;
}

@keyframes zoomieTrailFade {
  0%   { opacity: 0.95; transform: translate(-50%, -50%) scale(1.15) rotate(var(--zr, 0deg)); }
  100% { opacity: 0;    transform: translate(-50%, -75%) scale(0.35) rotate(var(--zr, 0deg)); }
}


/* ========================================================================
   LUNA'S CLUB — CELESTIAL STORYBOOK REDESIGN
   This layer intentionally styles the existing DOM. luna-rig.js is untouched.
   ======================================================================== */
:root {
  --ink: #fffaf1;
  --muted: rgba(255, 248, 235, .76);
  --gold: #f8d47a;
  --pink: #ffb7d2;
  --surface: rgba(17, 14, 48, .70);
  --border: rgba(255, 239, 207, .18);
  --dock-h: 76px;
  --luna-plum: #11102f;
  --luna-violet: #27205c;
  --luna-rose: #f2a0c1;
  --luna-gold: #f8d47a;
  --soft-shadow: 0 24px 70px rgba(3, 4, 22, .38);
}

html { background: #08091f; scroll-behavior: smooth; }
body {
  font-family: "Trebuchet MS", "Segoe UI", system-ui, sans-serif;
  letter-spacing: .005em;
  background: transparent;
  -webkit-font-smoothing: antialiased;
}
#backdrop {
  background:
    radial-gradient(ellipse at 50% 18%, rgba(110, 78, 177, .29), transparent 42%),
    radial-gradient(ellipse at 9% 82%, rgba(232, 131, 177, .14), transparent 35%),
    radial-gradient(ellipse at 92% 72%, rgba(93, 105, 210, .18), transparent 38%),
    linear-gradient(160deg, #080b25 0%, #11143b 38%, #1b1850 72%, #251952 100%);
}
#app {
  max-width: 1120px;
  padding: clamp(4.7rem, 8vh, 6.2rem) 1.1rem calc(var(--dock-h) + 2.2rem + env(safe-area-inset-bottom));
  justify-content: center;
}
.view { gap: 1rem; }
.hero-head, .view-head { gap: .55rem; }
.pill-badge {
  padding: .42rem .95rem;
  text-transform: uppercase;
  font-size: .68rem;
  font-weight: 800;
  letter-spacing: .16em;
  color: #ffe4a0;
  background: linear-gradient(135deg, rgba(248, 212, 122, .16), rgba(248, 212, 122, .05));
  border: 1px solid rgba(248, 212, 122, .42);
  box-shadow: 0 0 24px rgba(248, 212, 122, .08), inset 0 1px rgba(255,255,255,.08);
}
h1 {
  font-size: clamp(2rem, 5vw, 3.3rem);
  letter-spacing: -.035em;
  line-height: 1.04;
  text-shadow: 0 6px 32px rgba(248, 212, 122, .20);
}
h2 { letter-spacing: -.025em; text-shadow: 0 5px 24px rgba(248, 212, 122, .18); }
.sub { font-size: clamp(1rem, 2vw, 1.18rem); color: rgba(255,250,241,.82); }
.hint { color: rgba(255,248,235,.70); letter-spacing: .01em; }
.speech {
  background: linear-gradient(135deg, rgba(18,16,49,.88), rgba(39,28,83,.77));
  border: 1px solid rgba(255, 220, 164, .22);
  box-shadow: 0 10px 28px rgba(4,4,22,.18), inset 0 1px rgba(255,255,255,.06);
  backdrop-filter: blur(16px);
}
button, .link-btn { font-weight: 650; }
.chip {
  background: linear-gradient(180deg, rgba(255,255,255,.105), rgba(255,255,255,.045));
  border: 1px solid rgba(255,255,255,.19);
  box-shadow: inset 0 1px rgba(255,255,255,.08), 0 5px 15px rgba(4,5,26,.12);
}
.chip:hover, .chip:focus-visible { background: rgba(248,212,122,.17); border-color: rgba(248,212,122,.65); }
.primary-btn {
  background: linear-gradient(135deg, #ffe99d 0%, #f6c65d 55%, #e9a844 100%);
  color: #2d1b36;
  box-shadow: 0 9px 28px rgba(246,190,81,.26), inset 0 1px rgba(255,255,255,.6), inset 0 -2px rgba(169,101,24,.13);
}
.primary-btn:hover, .primary-btn:focus-visible { box-shadow: 0 12px 32px rgba(246,190,81,.36), inset 0 1px rgba(255,255,255,.7); }
.bgm-pill {
  background: rgba(13, 12, 39, .78);
  border-color: rgba(255,240,210,.22);
  box-shadow: 0 8px 28px rgba(2,4,19,.24), inset 0 1px rgba(255,255,255,.08);
}
.moon { filter: saturate(.88); }

/* Home: intimate stage around the original vector Luna */
#view-club { position: relative; isolation: isolate; }
#view-club::before {
  content: "";
  position: absolute;
  z-index: -1;
  width: min(78vw, 680px);
  height: min(62vw, 430px);
  top: 23%; left: 50%; transform: translateX(-50%);
  border-radius: 50%;
  background: radial-gradient(ellipse, rgba(148,111,213,.23) 0%, rgba(100,79,162,.13) 42%, transparent 72%);
  filter: blur(18px);
  pointer-events: none;
}
#view-club .hero-head { margin-bottom: .4rem; }
.luna-stage {
  position: relative;
  width: min(100%, 620px);
  min-height: 270px;
  margin: .15rem 0 .2rem;
  isolation: isolate;
}
.luna-stage::before {
  content: "";
  position: absolute;
  width: 230px; height: 230px;
  border-radius: 50%;
  background: radial-gradient(circle, rgba(255,238,211,.12), rgba(201,162,243,.10) 46%, transparent 72%);
  box-shadow: 0 0 90px rgba(201,162,243,.15);
  z-index: -1;
}
.luna-stage::after {
  content: "✦";
  position: absolute;
  left: calc(50% + 132px); top: 23%;
  color: #ffe9a6; font-size: 1.2rem;
  text-shadow: 0 0 18px rgba(255,225,140,.85);
  animation: lunaTwinkle 3s ease-in-out infinite;
}
@keyframes lunaTwinkle { 0%,100%{opacity:.35; transform:scale(.75) rotate(0)} 50%{opacity:1;transform:scale(1.18) rotate(18deg)} }
#luna {
  width: min(68vw, 320px);
  filter: drop-shadow(0 22px 28px rgba(2,4,20,.42)) drop-shadow(0 0 24px rgba(255,255,255,.10));
}
.props-row { max-width: 560px; gap: .55rem; }
.props-row .chip { min-height: 42px; padding-inline: 1.05rem; }
.cat-acts-row { max-width: 600px; gap: .42rem; }
.act-pill { background: rgba(244,171,202,.10); border-color: rgba(255,185,215,.22); }
#count { color: rgba(255,229,180,.75); letter-spacing: .04em; }

/* Arcade: refined glass cabinet, clearer stage boundaries */
.games-shell {
  border-radius: 28px;
  padding: clamp(.75rem, 1.7vw, 1.15rem);
  background: linear-gradient(145deg, rgba(24,20,64,.84), rgba(12,14,45,.78));
  border: 1px solid rgba(255,232,191,.18);
  box-shadow: 0 26px 70px rgba(2,4,22,.36), inset 0 1px rgba(255,255,255,.08);
  backdrop-filter: blur(22px);
}
.games-topbar { padding: .25rem .2rem .75rem; border-bottom: 1px solid rgba(255,255,255,.10); }
.gtab { border-radius: 999px; background: rgba(255,255,255,.045); border-color: rgba(255,255,255,.12); }
.gtab.active { background: linear-gradient(135deg, rgba(248,212,122,.27), rgba(246,166,189,.16)); border-color: rgba(248,212,122,.65); box-shadow: 0 0 18px rgba(248,212,122,.11); }
.dress-stage {
  border-radius: 24px;
  border-color: rgba(255,231,189,.20);
  background: radial-gradient(ellipse at 50% 27%, #49358b 0%, #27205f 46%, #111536 100%);
  box-shadow: inset 0 1px rgba(255,255,255,.12), 0 18px 36px rgba(2,3,18,.25);
}
.stage-top-badges { padding: .1rem .15rem; }
.rating-pill { color: #ffe5a1; background: rgba(11,12,36,.62); border-color: rgba(248,212,122,.38); }
.dress-bubble { background: rgba(12,12,39,.72); border-color: rgba(255,255,255,.15); }
.dress-actions button { border-radius: 13px; }
.dress-drawer { padding: .7rem; border: 1px solid rgba(255,255,255,.11); border-radius: 22px; background: rgba(9,11,35,.34); }
.cat-btn { border-radius: 999px; }
.cat-btn.active { background: rgba(255,183,210,.19); border-color: rgba(255,183,210,.56); }
.item-grid { gap: .55rem; padding: .2rem; }
.item-card {
  border-radius: 16px;
  background: linear-gradient(145deg, rgba(255,255,255,.08), rgba(255,255,255,.025));
  border-color: rgba(255,255,255,.12);
  min-height: 76px;
  box-shadow: inset 0 1px rgba(255,255,255,.045);
}
.item-card.equipped { background: linear-gradient(145deg, rgba(248,212,122,.23), rgba(248,212,122,.08)); border-color: rgba(248,212,122,.62); }
.arena {
  border-radius: 24px;
  border: 1px solid rgba(255,231,189,.22);
  background: radial-gradient(ellipse at 50% 12%, #373078 0%, #1d1a54 48%, #101333 100%);
  box-shadow: inset 0 1px rgba(255,255,255,.08), 0 18px 34px rgba(2,4,22,.26);
}
.overlay { background: rgba(8,10,35,.77); backdrop-filter: blur(10px); }
.ov-title { color: #ffe4a0; letter-spacing: -.02em; }
.hud { color: rgba(255,247,228,.85); }

/* Year-one story: constellation and a collectible photo album */
#view-stars.active {
  display: grid;
  grid-template-columns: minmax(0, 1.04fr) minmax(320px, .96fr);
  grid-template-rows: auto auto auto;
  align-items: center;
  column-gap: clamp(1rem, 3vw, 2rem);
  row-gap: .85rem;
  width: 100%;
  max-width: 1040px;
  margin-inline: auto;
}
#view-stars .view-head { grid-column: 1 / -1; text-align: center; margin-bottom: .2rem; }
#view-stars .view-head::after {
  content: "TWELVE LITTLE CHAPTERS • ONE VERY LOVED CAT";
  color: rgba(255,224,164,.62);
  font-size: .62rem; font-weight: 800; letter-spacing: .19em;
  margin-top: .15rem;
}
#const {
  grid-column: 1; grid-row: 2;
  width: 100%; max-width: none;
  aspect-ratio: 1 / .82;
  border-radius: 28px;
  border: 1px solid rgba(248,212,122,.24);
  background:
    radial-gradient(ellipse at 50% 50%, rgba(95,75,154,.27), transparent 67%),
    linear-gradient(145deg, rgba(17,16,49,.86), rgba(15,16,48,.72));
  box-shadow: 0 22px 52px rgba(3,4,22,.36), inset 0 1px rgba(255,255,255,.08);
}
#const::before {
  content: "LUNA'S FIRST ORBIT";
  position: absolute; top: 16px; left: 20px;
  color: rgba(255,228,170,.55); font-size: .59rem; font-weight: 800; letter-spacing: .17em;
}
#const svg { overflow: visible; }
#const line { stroke: rgba(248,212,122,.27); stroke-width: .72; stroke-dasharray: 1.3 2.2; }
#const line.lit-line { stroke: #f8d47a; stroke-width: 1.05; filter: drop-shadow(0 0 3px rgba(248,212,122,.85)); }
#const.done line { stroke: #ffe7a4; stroke-width: 1.25; filter: drop-shadow(0 0 6px #f8d47a); }
.st {
  width: 42px; height: 42px; margin: -21px 0 0 -21px;
  font-size: 24px; filter: grayscale(.8) opacity(.62);
  text-shadow: 0 2px 9px rgba(0,0,0,.4);
}
.st::after { content: ""; position: absolute; inset: 2px; border-radius: 50%; background: radial-gradient(circle, rgba(255,233,169,.08), transparent 68%); z-index: -1; }
.st.lit { filter: drop-shadow(0 0 8px rgba(248,212,122,.95)); }
.st.current { transform: scale(1.34); filter: drop-shadow(0 0 12px rgba(255,183,210,.95)); }
#prog { grid-column: 1; grid-row: 3; margin-top: -.25rem; text-align: center; color: rgba(255,231,183,.8); font-size: .82rem; }
.memory-card {
  grid-column: 2; grid-row: 2 / span 2;
  display: none;
  width: 100%; max-width: none;
  align-self: stretch;
  padding: clamp(.9rem, 1.5vw, 1.25rem);
  border-radius: 26px;
  background: linear-gradient(155deg, rgba(22,18,58,.96), rgba(12,13,41,.92));
  border: 1px solid rgba(248,212,122,.38);
  box-shadow: 0 25px 62px rgba(2,4,22,.42), inset 0 1px rgba(255,255,255,.08);
  min-height: 440px;
}
.memory-card.show { display: flex; flex-direction: column; }
#card-body { display: flex; flex-direction: column; flex: 1; min-height: 0; gap: .7rem; }
.memory-card-kicker { display:flex; justify-content:space-between; gap:.5rem; color: rgba(255,222,157,.7); font-size:.58rem; font-weight:800; letter-spacing:.16em; }
.memory-photo-wrap {
  position: relative; flex: 1; min-height: 270px; max-height: 48vh;
  padding: 9px 9px 30px;
  border-radius: 17px;
  background: linear-gradient(145deg,#fffdf8,#e8dfd3);
  box-shadow: 0 14px 28px rgba(0,0,0,.28), inset 0 1px #fff;
  transform: rotate(-.65deg);
  overflow: hidden;
}
.memory-photo {
  display:block; width:100%; height:100%; min-height:250px; max-height:48vh;
  object-fit: cover; object-position:center;
  border-radius: 9px;
  background: #d8d0d0;
  opacity: 0; transition: opacity .35s ease;
}
.memory-photo.loaded { opacity: 1; }
.memory-photo:not(.loaded) { opacity: 1; }
.photo-stamp {
  position:absolute; bottom:9px; left:0; right:0; text-align:center;
  color:#594b54; font-size:.57rem; font-weight:900; letter-spacing:.20em;
}
.memory-photo-fallback {
  min-height:270px; height:100%; display:flex; flex-direction:column; align-items:center; justify-content:center; gap:.8rem;
  padding:2rem; text-align:center; color:#5d4c63;
  background: radial-gradient(circle at 50% 40%, #fff8ed, #eadff0);
}
.memory-photo-fallback span { font-size:3rem; }
.memory-photo-fallback strong { font-size:.95rem; }
.memory-photo-fallback small { max-width:28ch; font-size:.72rem; line-height:1.45; opacity:.75; }
.memory-illustration {
  flex:1; min-height:270px; display:flex; flex-direction:column; align-items:center; justify-content:center; gap:.5rem;
  border-radius:18px;
  background: radial-gradient(circle at 50% 38%, rgba(255,231,174,.18), transparent 45%), linear-gradient(145deg,rgba(100,73,147,.38),rgba(17,17,51,.75));
  border:1px solid rgba(248,212,122,.17);
}
.memory-illustration .big { font-size:5rem; filter: drop-shadow(0 9px 15px rgba(0,0,0,.26)); }
.illustration-caption { color:rgba(255,233,194,.68); font-size:.68rem; letter-spacing:.15em; text-transform:uppercase; }
.memory-copy { padding: .2rem .15rem .05rem; }
.memory-card p { line-height:1.55; font-size:clamp(.95rem,1.35vw,1.05rem); color:rgba(255,250,241,.92); }
.star-sig { color:#ffe0a0 !important; font-size:.88rem !important; margin-top:.55rem; }
.card-nav { border-top:1px solid rgba(255,255,255,.12); padding-top:.8rem; margin-top:.6rem; }
.card-nav .chip { min-width:84px; }

/* Birthday theatre: preserve the SVG cat, give the stage real depth */
.cake-fullscreen-view.active { background: #0a0a24; }
.cake-full-stage {
  isolation: isolate;
  background:
    radial-gradient(ellipse at 50% 44%, rgba(163,105,181,.30) 0%, rgba(91,63,133,.18) 30%, transparent 65%),
    radial-gradient(ellipse at 50% 100%, rgba(255,158,196,.11), transparent 46%),
    linear-gradient(180deg, #0d0e2c 0%, #17143e 45%, #21194e 100%);
  padding: calc(max(12px, env(safe-area-inset-top)) + 30px) clamp(.8rem,3vw,2.5rem) calc(var(--dock-h) + 19px + env(safe-area-inset-bottom));
}
.cake-full-stage::before {
  content:""; position:absolute; z-index:0; pointer-events:none;
  width:min(88vw,1120px); height:min(65vh,620px); left:50%; top:49%; transform:translate(-50%,-50%);
  border-radius:50%; border:1px solid rgba(255,228,174,.10);
  background:radial-gradient(ellipse,rgba(255,225,176,.055),rgba(183,126,199,.035) 43%,transparent 72%);
  box-shadow:0 0 90px rgba(205,153,217,.08), inset 0 0 70px rgba(255,225,176,.025);
}
.cake-full-stage::after {
  content:""; position:absolute; inset:0; z-index:0; pointer-events:none; opacity:.46;
  background-image:radial-gradient(1.5px 1.5px at 16% 22%,#fff 95%,transparent),radial-gradient(1px 1px at 78% 27%,#ffe9b5 95%,transparent),radial-gradient(1.6px 1.6px at 86% 69%,#fff 95%,transparent),radial-gradient(1px 1px at 29% 77%,#ffb8d5 95%,transparent),radial-gradient(1px 1px at 62% 13%,#fff 95%,transparent);
  background-size:240px 210px,310px 280px,270px 230px,320px 260px,210px 190px;
}
.bunting { z-index:10; opacity:.9; }
.bunting::before { background:linear-gradient(90deg,transparent,rgba(255,233,190,.55),transparent); height:2px; }
.bunting i { filter:drop-shadow(0 5px 6px rgba(0,0,0,.36)); }
.spotlights { z-index:1; }
.candle-aura {
  z-index:1;
  background:radial-gradient(ellipse at 57% 52%,rgba(255,205,116,.28) 0%,rgba(255,148,187,.12) 34%,transparent 66%);
  mix-blend-mode:screen;
}
.party-balloons { z-index:3; }
.p-balloon {
  width:clamp(42px,5.2vw,64px); height:clamp(54px,6.8vw,78px);
  box-shadow:inset -9px -12px 18px rgba(25,11,46,.25),inset 5px 6px 11px rgba(255,255,255,.18),0 14px 24px rgba(2,3,18,.24);
}
.p-balloon::after { width:1px; opacity:.7; }
.cake-hud-bar {
  z-index:12; max-width:1120px; flex-shrink:0;
  padding:.55rem .8rem; border-radius:22px;
  background:linear-gradient(135deg,rgba(13,13,42,.68),rgba(30,23,67,.50));
  border:1px solid rgba(255,235,191,.15);
  box-shadow:0 12px 30px rgba(2,4,20,.16),inset 0 1px rgba(255,255,255,.07);
  backdrop-filter:blur(16px);
}
.cake-hud-left,.cake-hud-right { min-width:130px; }
.cake-hud-right { justify-content:flex-end; }
.flavor-row { gap:.4rem; }
.flv-btn { border-radius:999px; background:rgba(255,255,255,.055); border-color:rgba(255,255,255,.14); }
.flv-btn.active { background:linear-gradient(135deg,rgba(248,212,122,.25),rgba(255,183,210,.10)); border-color:rgba(248,212,122,.66); box-shadow:0 0 22px rgba(248,212,122,.11),inset 0 1px rgba(255,255,255,.08); }
.cake-centerpiece {
  flex:1; min-height:0; width:min(100%,1120px); margin:0 auto;
  display:grid;
  grid-template-columns:minmax(170px,.72fr) minmax(300px,1.28fr);
  align-items:center; justify-items:center;
  gap:clamp(.5rem,3vw,2.6rem);
  padding:clamp(1rem,3vh,2.4rem) clamp(.3rem,2vw,1.5rem) .5rem;
  z-index:6;
  position:relative; isolation:isolate;
}
.cake-centerpiece::after {
  content:""; position:absolute; z-index:0; left:31%; right:2%; bottom:6%; height:22%;
  border-radius:50%; background:rgba(255,188,204,.07); filter:blur(26px);
}
.cake-scene-title {
  position:absolute; top:1.5%; left:50%; transform:translateX(-50%);
  display:flex; flex-direction:column; align-items:center; gap:.15rem;
  z-index:3; text-align:center; white-space:nowrap; pointer-events:none;
  text-shadow:0 2px 18px rgba(0,0,0,.45);
}
.scene-kicker { color:rgba(255,225,166,.72); font-size:.58rem; font-weight:900; letter-spacing:.26em; }
.cake-scene-title strong { color:#fff3d7; font-family:Georgia,serif; font-size:clamp(1.15rem,2.2vw,1.65rem); font-weight:500; letter-spacing:.015em; }
.cake-scene-title small { color:rgba(255,245,227,.61); font-size:.68rem; letter-spacing:.08em; }
.cake-luna-wrap {
  z-index:2; width:100%; height:clamp(220px,38vh,365px); margin:0; align-self:center;
  position:relative; display:flex; align-items:center; justify-content:center;
}
.cake-luna-wrap::before {
  content:""; position:absolute; width:min(95%,300px); aspect-ratio:1; border-radius:50%;
  background:radial-gradient(circle,rgba(255,255,255,.13),rgba(196,155,230,.08) 45%,transparent 72%);
  box-shadow:0 0 65px rgba(197,157,231,.12);
}
.cake-luna-svg {
  width:auto; height:100%; max-width:100%;
  filter:drop-shadow(0 20px 22px rgba(2,4,22,.44)) drop-shadow(0 0 22px rgba(255,255,255,.10));
  position:relative; z-index:1;
}
.cake-wrap {
  z-index:2; justify-self:center; align-self:center;
  width:clamp(300px,43vw,520px);
  padding-top:clamp(58px,8vh,78px);
  filter:drop-shadow(0 28px 24px rgba(4,3,24,.28));
  transform-origin:50% 80%;
}
.cake-wrap::before {
  content:""; position:absolute; z-index:-1; left:4%; right:4%; bottom:-3%; height:29%;
  border-radius:50%; background:radial-gradient(ellipse,rgba(6,5,29,.56),rgba(7,6,28,.18) 54%,transparent 75%);
  filter:blur(12px);
}
.cake-full-stage.flavor-strawberry { --t1:#ffc4d7; --t2:#f18bab; --icing:#fff9f4; --drip-border:#ffe0e8; --medal-bg:#ffe5a0; --medal-ink:#77354f; }
.cake-full-stage.flavor-moonlit { --t1:#9c8ced; --t2:#5a48ad; --icing:#ffe8a1; --drip-border:#dfceff; --medal-bg:#fff0bb; --medal-ink:#3a286e; }
.cake-full-stage.flavor-choco { --t1:#93634f; --t2:#5b352c; --icing:#fff0d7; --drip-border:#e5c6a5; --medal-bg:#ffe4a1; --medal-ink:#4a2a26; }
.cake-full-stage.flavor-funfetti { --t1:#fff0d4; --t2:#f7dba8; --icing:#ff9dc5; --drip-border:#ffd0e1; --medal-bg:#ff86b6; --medal-ink:#fff; }
.tier {
  position:relative; overflow:hidden;
  border:1px solid rgba(255,255,255,.42);
  box-shadow:inset 0 2px rgba(255,255,255,.36), inset 0 -12px 18px rgba(99,42,77,.13), 0 16px 26px rgba(3,3,22,.24);
}
.t1 {
  width:72%; height:clamp(62px,9vh,86px); margin:0 auto;
  border-radius:18px 18px 12px 12px;
  background:linear-gradient(90deg,rgba(119,49,94,.28),transparent 15%,rgba(255,255,255,.22) 34%,transparent 58%,rgba(126,48,92,.20)),linear-gradient(180deg,#fff0f4 0%,var(--t1) 22%,color-mix(in srgb,var(--t1) 72%,#a84575) 100%);
}
.t2 {
  height:clamp(88px,13vh,126px);
  border-radius:17px 17px 25px 25px;
  background:linear-gradient(90deg,rgba(112,42,83,.31),transparent 13%,rgba(255,255,255,.20) 33%,transparent 57%,rgba(101,39,82,.23)),linear-gradient(180deg,color-mix(in srgb,var(--t2) 70%,white) 0%,var(--t2) 32%,color-mix(in srgb,var(--t2) 65%,#60305f) 100%);
}
.icing-drips {
  position:absolute; z-index:2; top:-1px; left:-1px; right:-1px;
  height:clamp(18px,2.9vh,27px);
  background:linear-gradient(180deg,#fffefa 0%,var(--icing) 75%,color-mix(in srgb,var(--icing) 80%,#e7b4cb) 100%);
  border:1px solid rgba(255,255,255,.55); border-top:0;
  border-radius:17px 17px 14px 14px;
  box-shadow:0 5px 8px rgba(127,63,100,.12),inset 0 2px rgba(255,255,255,.78);
}
.icing-drips::after {
  top:13px; height:20px;
  background:radial-gradient(ellipse at 50% 0,var(--icing) 0 58%,transparent 62%) repeat-x;
  background-size:30px 20px;
}
.tier-gloss {
  z-index:3; top:25px; bottom:10px; left:6%; width:15%;
  background:linear-gradient(180deg,rgba(255,255,255,.39),rgba(255,255,255,.03));
  filter:blur(.5px);
}
.sprinkles {
  z-index:4;
  background-image:
    radial-gradient(3px 4px at 14% 38%,#ffe99b 90%,transparent),radial-gradient(3px 4px at 30% 70%,#8ce8ef 90%,transparent),radial-gradient(3px 4px at 54% 40%,#ff6fa5 90%,transparent),radial-gradient(3px 4px at 74% 66%,#8be4ac 90%,transparent),radial-gradient(3px 4px at 88% 36%,#ffe99b 90%,transparent),radial-gradient(2px 3px at 42% 25%,#fff 90%,transparent);
}
.cake-berries {
  position:absolute; z-index:5; top:7px; left:50%; transform:translateX(-50%);
  display:flex; gap:12px; align-items:flex-start;
}
.cake-berries i {
  width:15px; height:18px; display:block; position:relative;
  border-radius:55% 55% 62% 62%;
  background:radial-gradient(circle at 30% 24%,#ffd1d1 0 9%,transparent 18%),linear-gradient(135deg,#ff9baf,#e53f70 75%,#a82156);
  box-shadow:inset -2px -3px 4px rgba(95,20,56,.25),0 2px 4px rgba(75,24,48,.18);
  transform:rotate(-16deg);
}
.cake-berries i:nth-child(2) { transform:translateY(-5px) rotate(11deg); }
.cake-berries i:nth-child(3) { transform:rotate(21deg); }
.cake-berries i::before {
  content:""; position:absolute; top:-4px; left:3px; width:10px; height:7px;
  background:#6da66a; clip-path:polygon(50% 0,62% 48%,100% 16%,78% 75%,50% 55%,20% 100%,25% 45%,0 18%);
}
.cake-pearls {
  position:absolute; z-index:5; left:6%; right:6%; bottom:7px; height:10px;
  background:radial-gradient(circle at 5px 5px,rgba(255,250,237,.95) 0 3px,rgba(228,192,207,.9) 3.5px,transparent 4.5px) repeat-x;
  background-size:22px 10px; opacity:.82;
}
.cake-piped-border {
  position:absolute; z-index:5; left:5%; right:5%; bottom:11px; height:13px;
  background:radial-gradient(circle at 7px 7px,#fff1eb 0 5px,rgba(244,193,214,.85) 5.5px,transparent 7px) repeat-x;
  background-size:24px 13px; filter:drop-shadow(0 2px 2px rgba(89,32,67,.14));
}
.cake-sugar-name {
  position:absolute; z-index:6; left:50%; top:23%; transform:translateX(-50%);
  color:rgba(255,244,246,.84); font:800 9px/1 "Trebuchet MS",sans-serif; letter-spacing:.26em;
  text-shadow:0 1px rgba(125,44,87,.30);
}
.cake-medal {
  z-index:6; top:66%; width:clamp(40px,4.8vw,50px); height:clamp(40px,4.8vw,50px);
  background:radial-gradient(circle at 34% 28%,#fff4c9,#ffe18a 72%,#d99b35);
  color:#75424a; border:2px solid rgba(255,255,255,.9);
  box-shadow:0 5px 12px rgba(69,24,57,.26),inset 0 2px 3px rgba(255,255,255,.7),inset 0 -3px 4px rgba(173,109,31,.16);
  text-shadow:0 1px rgba(255,255,255,.65);
}
.plate {
  width:116%; margin:0 auto 0 -8%; height:clamp(15px,2.2vh,20px);
  background:linear-gradient(180deg,#fff 0%,#f2eaf1 48%,#beb6d9 100%);
  border:1px solid rgba(255,255,255,.8);
  box-shadow:0 12px 25px rgba(2,3,20,.34),inset 0 2px 2px rgba(255,255,255,.9),inset 0 -3px 4px rgba(88,72,125,.22);
  position:relative;
}
.plate::after { content:""; position:absolute; left:3%; right:3%; top:2px; height:2px; border-radius:50%; background:rgba(255,255,255,.78); }
.cd {
  z-index:8;
  background:repeating-linear-gradient(135deg,#ffd4e3 0 6px,#fffaf5 6px 12px);
  border:1px solid rgba(255,255,255,.48);
  border-radius:5px 5px 4px 4px;
  box-shadow:inset 2px 0 rgba(255,255,255,.45),inset -2px 0 rgba(120,58,86,.12),0 4px 8px rgba(25,8,32,.22);
}
.cd:nth-child(even) { background:repeating-linear-gradient(135deg,#ffeaa2 0 6px,#fffaf5 6px 12px); }
.fl {
  width:clamp(10px,1.5vw,15px); height:clamp(19px,3vh,27px);
  background:radial-gradient(ellipse at 50% 62%,#fffef0 0 17%,#fff7a8 30%,#ffc452 58%,#ff843c 78%,rgba(255,105,34,.1) 100%);
  box-shadow:0 0 12px 4px rgba(255,200,90,.72),0 0 26px 9px rgba(255,143,68,.25);
  transform-origin:50% 90%; animation:flameDance .34s ease-in-out infinite alternate;
}
@keyframes flameDance { from{transform:scale(.88,1.04) rotate(-4deg)} to{transform:scale(1.08,.94) rotate(4deg)} }
.smoke { background:radial-gradient(circle,rgba(255,255,255,.75),rgba(221,218,242,.12)); filter:blur(1px); }
.cake-footer {
  z-index:12; width:min(100%,760px); max-width:760px;
  padding: .9rem 1.1rem 1rem;
  border:1px solid rgba(255,236,199,.17); border-radius:24px;
  background:linear-gradient(145deg,rgba(12,12,40,.76),rgba(31,23,67,.66));
  box-shadow:0 18px 42px rgba(2,4,20,.24),inset 0 1px rgba(255,255,255,.075);
  backdrop-filter:blur(18px);
  gap:.62rem;
}
.cake-speech { max-width:100%; background:rgba(8,10,35,.45); border-color:rgba(255,255,255,.11); font-size:.94rem; }
.cake-controls { gap:.55rem; }
.cake-controls .chip,.cake-controls .primary-btn { min-height:44px; padding-inline:1.1rem; }
.feed-btn { background:linear-gradient(135deg,#ffb6d1,#ed659b); color:#451b3c; box-shadow:0 9px 26px rgba(245,103,157,.26),inset 0 1px rgba(255,255,255,.65); }
.cake-intro { background:radial-gradient(ellipse at 50% 35%,rgba(110,80,150,.26),rgba(7,8,29,.20) 70%); }
.curtain {
  background:repeating-linear-gradient(90deg,rgba(255,255,255,.055) 0 12px,rgba(0,0,0,.14) 12px 25px),linear-gradient(180deg,#211141 0%,#3a1b60 48%,#160d38 100%);
  box-shadow:inset 0 0 70px rgba(0,0,0,.58),inset 0 0 0 10px rgba(248,212,122,.035);
}
.curtain-l { border-right:3px solid rgba(248,212,122,.72); }
.curtain-r { border-left:3px solid rgba(248,212,122,.72); }
.intro-content {
  max-width:480px; padding:clamp(1.2rem,3vw,2rem);
  border-radius:30px; border:1px solid rgba(255,230,180,.22);
  background:linear-gradient(145deg,rgba(23,17,59,.86),rgba(13,14,45,.78));
  box-shadow:0 30px 100px rgba(0,0,0,.42),inset 0 1px rgba(255,255,255,.10);
  backdrop-filter:blur(18px);
}
.intro-title { font-family:Georgia,serif; font-weight:500; letter-spacing:-.02em; }
.intro-sub { color:rgba(255,248,231,.74); }

/* Share card, modal and navigation polish */
.dock {
  width:min(94vw,460px); padding:.42rem; gap:.32rem;
  background:linear-gradient(135deg,rgba(12,13,43,.94),rgba(28,23,67,.88));
  border:1px solid rgba(255,237,204,.19);
  box-shadow:0 16px 42px rgba(2,4,20,.48),inset 0 1px rgba(255,255,255,.08);
}
.nav-item { font-size:.75rem; min-height:48px; }
.nav-item.active { background:linear-gradient(135deg,rgba(248,212,122,.20),rgba(248,212,122,.07)); color:#ffe4a0; box-shadow:inset 0 0 0 1px rgba(248,212,122,.34); }
.micro-footer { color:rgba(255,245,225,.38); letter-spacing:.1em; text-transform:uppercase; font-size:.61rem; }
.modal-card { background:linear-gradient(145deg,#211b58,#101331); border-color:rgba(248,212,122,.4); box-shadow:0 28px 90px rgba(0,0,0,.55); }

/* Responsive composition: no squeezed cake, no clipped controls */
@media (max-width: 820px) {
  #view-stars.active { grid-template-columns:minmax(0,1fr); grid-template-rows:auto auto auto auto; }
  #view-stars .view-head { grid-column:1; }
  #const { grid-column:1; grid-row:2; max-width:620px; justify-self:center; }
  #prog { grid-column:1; grid-row:3; }
  .memory-card { grid-column:1; grid-row:4; min-height:0; width:min(100%,620px); justify-self:center; }
  .memory-photo-wrap { min-height:230px; max-height:48vh; }
  .memory-photo { min-height:210px; max-height:48vh; }
}
@media (max-width: 700px) {
  #app { padding-inline:.75rem; padding-top:5.4rem; }
  #view-club .hero-head { padding-inline:.2rem; }
  .luna-stage { min-height:238px; }
  .luna-stage::after { left:calc(50% + 105px); }
  .games-shell { border-radius:22px; padding:.65rem; }
  .games-topbar { align-items:flex-start; }
  .topbar-actions { flex-direction:column; }
  .dress-drawer { padding:.55rem; }
  .item-grid { grid-template-columns:repeat(3,minmax(0,1fr)); max-height:34dvh; }
  .cake-full-stage {
    padding:calc(max(9px,env(safe-area-inset-top)) + 29px) .55rem calc(var(--dock-h) + 13px + env(safe-area-inset-bottom));
  }
  .cake-hud-bar { display:grid; grid-template-columns:1fr auto; gap:.45rem; padding:.45rem .55rem; border-radius:17px; }
  .cake-hud-left { min-width:0; }
  .cake-hud-right { min-width:0; }
  .cake-hud-left .rating-pill { font-size:.68rem; }
  .cake-hud-right .chip { min-height:32px; font-size:.72rem; }
  .flavor-row { grid-column:1 / -1; order:3; width:100%; flex-wrap:nowrap; overflow-x:auto; justify-content:flex-start; padding:1px 1px 3px; scrollbar-width:none; }
  .flavor-row::-webkit-scrollbar { display:none; }
  .flv-btn { flex:0 0 auto; min-height:32px; font-size:.70rem; padding:.22rem .58rem; }
  .cake-centerpiece {
    grid-template-columns:minmax(92px,.58fr) minmax(0,1.42fr);
    gap:.15rem; padding:2.2rem .1rem .25rem;
  }
  .cake-scene-title { top:.6%; }
  .scene-kicker { font-size:.49rem; }
  .cake-scene-title strong { font-size:1.08rem; }
  .cake-scene-title small { font-size:.56rem; }
  .cake-luna-wrap { height:clamp(142px,25vh,220px); }
  .cake-wrap { width:clamp(225px,63vw,360px); padding-top:48px; }
  .t1 { height:clamp(48px,7vh,65px); }
  .t2 { height:clamp(66px,9.5vh,88px); }
  .cake-berries { gap:7px; }
  .cake-berries i { width:11px; height:14px; }
  .cake-pearls { background-size:17px 9px; }
  .cake-piped-border { background-size:19px 11px; }
  .cake-footer { padding:.55rem .58rem .62rem; border-radius:18px; gap:.4rem; }
  .cake-speech { min-height:0; padding:.38rem .62rem; font-size:.79rem; }
  .cake-controls { gap:.35rem; }
  .cake-controls .chip,.cake-controls .primary-btn { min-height:38px; padding:.42rem .72rem; font-size:.76rem; }
  .p-balloon { width:37px; height:48px; }
  .pb1 { left:5px; top:18%; }
  .pb2 { right:5px; top:18%; }
  .pb3 { left:4px; top:55%; }
  .pb4 { right:4px; top:55%; }
  .pb5,.pb6 { display:none; }
  .cake-scene-title { white-space:normal; width:100%; }
}
@media (max-width: 390px) {
  .cake-centerpiece { grid-template-columns:82px minmax(0,1fr); }
  .cake-luna-wrap { height:145px; }
  .cake-wrap { width:min(66vw,270px); }
  .cake-controls .chip,.cake-controls .primary-btn { padding-inline:.55rem; font-size:.70rem; }
  .flv-btn { font-size:.65rem; }
}
@media (max-height: 700px) and (min-width: 701px) {
  .cake-centerpiece { padding-top:2.2rem; }
  .cake-luna-wrap { height:clamp(180px,30vh,260px); }
  .cake-wrap { padding-top:52px; width:clamp(280px,39vw,430px); }
  .t1 { height:58px; }
  .t2 { height:78px; }
  .cake-footer { padding:.55rem .8rem; gap:.35rem; }
}
@media (prefers-reduced-motion: reduce) {
  .luna-stage::after { animation:none; }
  .fl { animation:none; }
  .cake-berries i { transform:none; }
}


/* The cake is a true viewport scene. Remove the normal app shell padding and
   flex-centering while it is active so the top HUD never gets pushed offscreen. */
body.cake-route #app {
  width: 100%;
  max-width: none;
  min-height: 100dvh;
  height: 100dvh;
  padding: 0;
  justify-content: flex-start;
}
body.cake-route #view-cake.active {
  width: 100%;
  max-width: none;
  height: 100dvh;
  min-height: 100dvh;
  gap: 0;
  justify-content: stretch;
}
body.cake-route .micro-footer { display: none; }


/* Narrow-phone polish: keep the global music pill out of the cake HUD and
   remove the decorative title where it would collide with the candle row. */
@media (max-width: 600px) {
  body.cake-route .bgm-pill {
    top: max(6px, env(safe-area-inset-top));
    left: auto;
    right: max(8px, env(safe-area-inset-right));
    z-index: 191;
    min-height: 32px;
    padding: .24rem .62rem;
    font-size: .72rem;
  }
}
@media (max-width: 390px) {
  .cake-scene-title { display: none; }
}

/* Keep the understated signature comfortably above the floating navigation. */
.micro-footer { margin-top: .65rem; }

/* -------------------------------------------------------------------------
   LUNA'S BIRTHDAY FINALE — personal dedication and polished celebration
   ------------------------------------------------------------------------- */
.intro-badge {
  color: #ffe7a8;
  background: linear-gradient(135deg, rgba(255,220,145,.16), rgba(255,157,202,.10));
  border: 1px solid rgba(255,225,166,.34);
  box-shadow: 0 0 26px rgba(255,211,130,.10), inset 0 1px rgba(255,255,255,.10);
  letter-spacing: .12em;
  font-size: .65rem;
}
.intro-title {
  max-width: 420px;
  margin: .15rem 0 0;
  color: #fff2d5;
  font-size: clamp(1.65rem, 5vw, 2.25rem);
  line-height: 1.12;
  text-wrap: balance;
  text-shadow: 0 3px 24px rgba(255,190,128,.18);
}
.intro-sub {
  max-width: 360px;
  margin: 0;
  line-height: 1.55;
  text-wrap: balance;
}
.intro-dedication {
  margin: .05rem 0 .2rem;
  color: rgba(255,225,190,.68);
  font: italic .88rem/1.45 Georgia, serif;
  letter-spacing: .015em;
}
.intro-cta {
  min-height: 52px;
  padding: .85rem 1.35rem;
  border: 1px solid rgba(255,244,211,.62);
  background: linear-gradient(135deg, #ffe6a0 0%, #f6b6c9 100%);
  color: #452344;
  font-weight: 850;
  letter-spacing: .015em;
  box-shadow: 0 12px 32px rgba(242,157,187,.22), inset 0 1px rgba(255,255,255,.8);
  transition: transform .22s ease, box-shadow .22s ease, filter .22s ease;
}
.intro-cta:hover { transform: translateY(-2px); filter: brightness(1.04); box-shadow: 0 16px 38px rgba(242,157,187,.30), inset 0 1px rgba(255,255,255,.85); }
.intro-cta:active { transform: translateY(1px) scale(.985); }

.cake-scene-title {
  gap: .28rem;
  top: 1.1%;
}
.scene-kicker {
  color: #f8d995;
  font-size: .57rem;
  letter-spacing: .23em;
  text-shadow: 0 0 16px rgba(255,209,135,.22);
}
.cake-scene-title strong {
  color: #fff5df;
  font-size: clamp(1.35rem, 2.5vw, 1.95rem);
  letter-spacing: -.025em;
  text-shadow: 0 3px 24px rgba(255,203,151,.13), 0 2px 18px rgba(0,0,0,.45);
}
.cake-scene-title small {
  color: rgba(255,238,218,.76);
  font-size: .72rem;
  letter-spacing: .055em;
}
.cake-luna-wrap::before {
  background: radial-gradient(circle, rgba(255,239,208,.19), rgba(196,155,230,.10) 48%, transparent 73%);
  box-shadow: 0 0 80px rgba(255,213,163,.10), 0 0 36px rgba(197,157,231,.13);
}
.cake-footer {
  position: relative;
  border-color: rgba(255,224,174,.23);
  background: linear-gradient(145deg, rgba(14,13,43,.84), rgba(39,25,70,.74));
  box-shadow: 0 20px 52px rgba(2,4,20,.30), inset 0 1px rgba(255,255,255,.10), 0 0 34px rgba(255,194,161,.045);
}
.cake-footer-note {
  margin: -.18rem 0 0;
  color: rgba(255,224,188,.66);
  font: italic .78rem/1.35 Georgia, serif;
  letter-spacing: .025em;
  text-align: center;
}
.cake-footer-note span { color: #f7d48a; padding-left: .25rem; }
.cake-speech {
  border-color: rgba(255,224,174,.14);
  background: linear-gradient(110deg, rgba(255,255,255,.055), rgba(255,255,255,.025));
  box-shadow: inset 0 1px rgba(255,255,255,.035);
}
.cake-controls .primary-btn,
.cake-controls .chip {
  border: 1px solid rgba(255,235,199,.20);
  box-shadow: inset 0 1px rgba(255,255,255,.10), 0 7px 18px rgba(0,0,0,.12);
  transition: transform .18s ease, filter .18s ease, box-shadow .18s ease;
}
.cake-controls .primary-btn:hover,
.cake-controls .chip:hover { transform: translateY(-2px); filter: brightness(1.08); }
.cake-controls .primary-btn:active,
.cake-controls .chip:active { transform: translateY(1px) scale(.98); }
.cake-controls .primary-btn:focus-visible,
.cake-controls .chip:focus-visible,
.flv-btn:focus-visible,
.p-balloon:focus-visible,
.intro-cta:focus-visible {
  outline: 3px solid #ffe49a;
  outline-offset: 3px;
}
.feed-btn {
  background: linear-gradient(135deg, #ffe6a0 0%, #ff9fc4 100%);
  color: #4a2144;
  border-color: rgba(255,248,220,.75) !important;
  box-shadow: 0 10px 28px rgba(245,103,157,.30), inset 0 1px rgba(255,255,255,.78) !important;
}
.cake-full-stage.party-lit .cake-scene-title strong {
  animation: lunaBirthdayGlow 2.2s ease-in-out infinite alternate;
}
@keyframes lunaBirthdayGlow {
  from { text-shadow: 0 3px 24px rgba(255,203,151,.15), 0 2px 18px rgba(0,0,0,.45); }
  to { text-shadow: 0 0 28px rgba(255,220,155,.48), 0 2px 18px rgba(0,0,0,.45); }
}
@media (max-width: 700px) {
  .intro-content { width: min(92vw, 440px); gap: .68rem; padding: 1.15rem 1rem; }
  .intro-badge { font-size: .55rem; letter-spacing: .085em; }
  .intro-title { font-size: clamp(1.45rem, 7vw, 1.9rem); }
  .intro-dedication { font-size: .79rem; }
  .intro-cta { min-height: 48px; width: 100%; }
  .cake-scene-title { top: .2%; }
  .cake-scene-title strong { font-size: 1.12rem; }
  .cake-scene-title small { font-size: .58rem; }
  .cake-footer-note { font-size: .68rem; }
}
@media (max-width: 390px) {
  .cake-scene-title strong { font-size: 1rem; }
  .cake-footer-note { display: none; }
}
@media (prefers-reduced-motion: reduce) {
  .intro-cta, .cake-controls .primary-btn, .cake-controls .chip { transition: none; }
  .cake-full-stage.party-lit .cake-scene-title strong { animation: none; }
}


/* A quieter, more personal welcome — no edition labels or promo-style pills. */
.hero-head { gap: .42rem; }
.hero-whisper, .intro-whisper {
  margin: 0 0 .12rem;
  color: rgba(246, 220, 184, .78);
  font: italic clamp(.76rem, 1.8vw, .91rem)/1.4 Georgia, 'Times New Roman', serif;
  letter-spacing: .045em;
  text-align: center;
  text-transform: none;
}
.hero-head h1 {
  color: #fff8eb;
  font-family: Georgia, 'Times New Roman', serif;
  font-weight: 500;
  letter-spacing: -.035em;
  text-shadow: 0 4px 30px rgba(248, 212, 160, .16);
}
.hero-moon {
  display: inline-block;
  margin-left: .12em;
  font-family: system-ui, sans-serif;
  font-size: .78em;
  vertical-align: .04em;
  filter: drop-shadow(0 0 12px rgba(255, 215, 145, .28));
}
.hero-head .sub {
  margin-top: .12rem;
  color: #f5dfc1;
  font: italic clamp(1.04rem, 2.4vw, 1.28rem)/1.4 Georgia, 'Times New Roman', serif;
  letter-spacing: .005em;
}
.hero-head .sub b { color: inherit; }
.hero-note {
  margin: -.05rem 0 0;
  color: rgba(231, 222, 224, .66);
  font-size: clamp(.76rem, 1.8vw, .88rem);
  letter-spacing: .025em;
  text-align: center;
}
.intro-whisper { margin-bottom: .25rem; color: rgba(247, 220, 184, .82); }
.intro-content { border-color: rgba(255, 230, 196, .16); }
.intro-title { font-family: Georgia, 'Times New Roman', serif; font-style: italic; font-weight: 400; }
.intro-cta {
  background: linear-gradient(135deg, #f6dfb2 0%, #efc2cf 100%);
  color: #432d42;
  font-family: Georgia, 'Times New Roman', serif;
  font-size: 1rem;
  font-weight: 600;
  letter-spacing: .01em;
}
.scene-kicker {
  color: rgba(248, 222, 183, .82);
  font: italic .76rem/1.35 Georgia, 'Times New Roman', serif;
  letter-spacing: .06em;
  text-transform: none;
}
.cake-scene-title small {
  font: italic .76rem/1.4 Georgia, 'Times New Roman', serif;
  letter-spacing: .015em;
}
@media (max-width: 700px) {
  .hero-head { gap: .38rem; }
  .hero-head h1 { font-size: clamp(1.85rem, 8vw, 2.55rem); }
  .hero-note { max-width: 29ch; }
  .intro-whisper { font-size: .73rem; }
}


/* Candle placement: anchor candle bases directly to the top tier.
   #cn sits inside .cake-wrap's top padding, so offset it by the candle
   height to remove the visible floating gap at every viewport size. */
#cn {
  top: calc(clamp(58px, 8vh, 78px) - clamp(42px, 6.2vh, 54px));
}
@media (max-width: 700px) {
  #cn {
    top: calc(48px - clamp(42px, 6.2vh, 54px));
  }
}
@media (max-height: 700px) and (min-width: 701px) {
  #cn {
    top: calc(52px - clamp(42px, 6.2vh, 54px));
  }
}
```

## File: wardrobe.js
```javascript
(function (global) {
  'use strict';

  // =========================================================================
  // 62 HANDCRAFTED SVG WEARABLE ITEMS ACROSS 5 CATEGORIES
  // Coordinates tailored to Luna's full-body viewBox="0 0 240 270"
  // =========================================================================
  const CATEGORIES = [
    { id: 'outfit', label: 'Dresses', icon: '👗' },
    { id: 'hat',    label: 'Hats',    icon: '👑' },
    { id: 'face',   label: 'Face',    icon: '😎' },
    { id: 'neck',   label: 'Neck',    icon: '🎀' },
    { id: 'prop',   label: 'Props',   icon: '🪄' },
    { id: 'stage',  label: 'Stage',   icon: '🌙' }
  ];

  const STAGE_BACKDROPS = [
    {
      id: 'moonlit',
      name: 'Moonlit Club',
      icon: '🌙',
      bg: 'radial-gradient(circle at 50% 25%, #37267a 0%, #161347 58%, #0a0d2c 100%)',
      canvasColors: ['#37267a', '#161347', '#0a0d2c'],
      comment: 'Classic moonlit vibes — named after me! 🌙'
    },
    {
      id: 'boutique',
      name: 'Pink Boutique',
      icon: '🩰',
      bg: 'radial-gradient(circle at 50% 22%, #6d2c62 0%, #3d1b49 58%, #210e2d 100%)',
      canvasColors: ['#6d2c62', '#3d1b49', '#210e2d'],
      comment: 'Welcome to Luna’s VIP fashion studio! 💅✨'
    },
    {
      id: 'runway',
      name: 'Starlight Runway',
      icon: '🌟',
      bg: 'radial-gradient(circle at 50% 15%, #5b4319 0%, #24194a 55%, #0e0b24 100%)',
      canvasColors: ['#5b4319', '#24194a', '#0e0b24'],
      comment: 'Flashbulbs ready? I was born for the catwalk! 📸'
    },
    {
      id: 'garden',
      name: 'Fairy Garden',
      icon: '🌸',
      bg: 'radial-gradient(circle at 50% 25%, #205c5c 0%, #153547 58%, #0c1b2e 100%)',
      canvasColors: ['#205c5c', '#153547', '#0c1b2e'],
      comment: 'Butterfly hunting in full couture! 🦋🌸'
    },
    {
      id: 'cozy',
      name: 'Cozy Cloud Room',
      icon: '☁️',
      bg: 'radial-gradient(circle at 50% 20%, #4b3d85 0%, #29235c 58%, #16133a 100%)',
      canvasColors: ['#4b3d85', '#29235c', '#16133a'],
      comment: 'Soft blankets and 14-hour nap energy ☁️💤'
    },
    {
      id: 'sunset',
      name: 'Peach Sunset',
      icon: '🌅',
      bg: 'radial-gradient(circle at 50% 22%, #8a3d5a 0%, #492352 58%, #1d1236 100%)',
      canvasColors: ['#8a3d5a', '#492352', '#1d1236'],
      comment: 'Golden hour makes my amber eyes glow! ✨'
    }
  ];

  // Note: items can specify `back` (rendered behind body, e.g. wings/cape) and `svg` (rendered in slot)
  const ITEMS = {
    // -----------------------------------------------------------------------
    // 1. DRESSES & OUTFITS (18 items)
    // -----------------------------------------------------------------------
    outfit: [
      {
        id: 'princess', name: 'Princess Gown', icon: '👑', act: 'twirl',
        comment: 'Your Royal Fluffiness has arrived! 👑💖',
        back: '<path d="M70 198 Q50 245 45 256 L195 256 Q190 245 170 198 Z" fill="#f78bb9" opacity=".88"/>',
        svg: '<path d="M84 164 Q120 176 156 164 L167 195 Q188 228 184 248 Q152 260 120 256 Q88 260 56 248 Q52 228 73 195 Z" fill="url(#gPinkSilk)" stroke="#e0659c" stroke-width="2"/>' +
             '<path d="M84 166 Q120 182 156 166" fill="none" stroke="#fff0f6" stroke-width="4" stroke-linecap="round"/>' +
             '<path d="M62 243 Q80 232 95 246 Q110 232 120 246 Q130 232 145 246 Q160 232 178 243" fill="none" stroke="#ffe5f0" stroke-width="3"/>' +
             '<circle cx="120" cy="186" r="6" fill="#ffe27a" stroke="#d99b1e" stroke-width="1.5"/>'
      },
      {
        id: 'tutu', name: 'Starlight Tutu', icon: '🩰', act: 'twirl',
        comment: 'Watch my 1st-birthday pirouette! 🩰✨',
        svg: '<path d="M86 166 Q120 178 154 166 L158 202 L82 202 Z" fill="#ff9ec8" stroke="#e46da4" stroke-width="1.8"/>' +
             '<path d="M78 202 Q52 214 54 234 Q74 244 88 232 Q104 248 120 234 Q136 248 152 232 Q166 244 186 234 Q188 214 162 202 Z" fill="#ffd1e8" fill-opacity=".92" stroke="#ff8cbf" stroke-width="2"/>' +
             '<path d="M82 204 Q120 214 158 204" fill="none" stroke="#ffe27a" stroke-width="3.5"/>' +
             '<text x="92" y="226" font-size="11">✨</text><text x="136" y="226" font-size="11">✨</text>'
      },
      {
        id: 'strawberry', name: 'Berry Sundress', icon: '🍓', act: 'hop',
        comment: 'Sweet as a strawberry, twice as dramatic! 🍓',
        svg: '<path d="M86 166 L154 166 L176 244 Q120 258 64 244 Z" fill="#ff6f8b" stroke="#d84866" stroke-width="2"/>' +
             '<path d="M86 166 Q120 180 154 166" fill="none" stroke="#fff" stroke-width="5" stroke-dasharray="1 7" stroke-linecap="round"/>' +
             '<circle cx="96" cy="202" r="3" fill="#ffe89e"/><circle cx="120" cy="214" r="3" fill="#ffe89e"/><circle cx="144" cy="200" r="3" fill="#ffe89e"/>' +
             '<circle cx="88" cy="232" r="3" fill="#ffe89e"/><circle cx="112" cy="238" r="3" fill="#ffe89e"/><circle cx="148" cy="230" r="3" fill="#ffe89e"/>' +
             '<path d="M98 164 L108 175 L120 165 L132 175 L142 164 Z" fill="#63c778"/>'
      },
      {
        id: 'hoodie', name: 'Lavender Hoodie', icon: '💜', act: 'lick',
        comment: 'Certified cozy hoodie gremlin mode 💜',
        svg: '<path d="M78 164 Q120 176 162 164 Q182 192 176 242 Q120 254 64 242 Q58 192 78 164 Z" fill="#a88ef5" stroke="#7d61cc" stroke-width="2"/>' +
             '<path d="M94 214 L146 214 L140 238 L100 238 Z" fill="#9275e6" stroke="#7d61cc" stroke-width="1.5"/>' +
             '<path d="M108 170 L106 198 M132 170 L134 198" stroke="#fff" stroke-width="2.6" stroke-linecap="round"/>' +
             '<circle cx="106" cy="200" r="3" fill="#ffe27a"/><circle cx="134" cy="200" r="3" fill="#ffe27a"/>'
      },
      {
        id: 'sailor', name: 'Moon Sailor', icon: '⚓', act: 'strut',
        comment: 'Captain Luna reporting for treat duty! ⚓🌙',
        svg: '<path d="M84 165 L156 165 L170 244 Q120 256 70 244 Z" fill="#f7f9ff" stroke="#3152a8" stroke-width="2"/>' +
             '<path d="M78 165 L120 202 L162 165 L154 186 L120 212 L86 186 Z" fill="#2e52b5"/>' +
             '<path d="M84 170 L120 200 L156 170" fill="none" stroke="#fff" stroke-width="2"/>' +
             '<path d="M74 222 L166 222 L170 244 Q120 256 70 244 Z" fill="#2e52b5"/>' +
             '<path d="M120 198 L110 212 L120 208 L130 212 Z" fill="#ff5478"/>' +
             '<circle cx="120" cy="197" r="5" fill="#ff5478"/>'
      },
      {
        id: 'bee', name: 'Bumblebee Suit', icon: '🐝', act: 'hop',
        comment: 'Bzzzz! Wait, do bees get tuna? 🐝🐟',
        back: '<ellipse cx="70" cy="186" rx="22" ry="12" transform="rotate(-24 70 186)" fill="rgba(225,248,255,.72)" stroke="#bce5ff" stroke-width="1.5"/>' +
              '<ellipse cx="170" cy="186" rx="22" ry="12" transform="rotate(24 170 186)" fill="rgba(225,248,255,.72)" stroke="#bce5ff" stroke-width="1.5"/>',
        svg: '<path d="M78 166 Q120 176 162 166 Q180 202 170 242 Q120 254 70 242 Q60 202 78 166 Z" fill="#ffd84d" stroke="#d4a017" stroke-width="2"/>' +
             '<path d="M70 194 Q120 202 170 194" fill="none" stroke="#2c2233" stroke-width="10"/>' +
             '<path d="M68 220 Q120 228 172 220" fill="none" stroke="#2c2233" stroke-width="10"/>'
      },
      {
        id: 'cape', name: 'Royal Velvet Cape', icon: '🧥', act: 'strut',
        comment: 'Bow down, peasants. Bring snacks. 👑🧥',
        back: '<path d="M74 164 Q44 212 48 256 Q120 264 192 256 Q196 212 166 164 Z" fill="#a81d44" stroke="#6d0e28" stroke-width="2"/>',
        svg: '<path d="M76 162 Q120 178 164 162 Q170 178 158 186 Q120 198 82 186 Q70 178 76 162 Z" fill="#fff8f0" stroke="#e4d6c5" stroke-width="1.5"/>' +
             '<circle cx="96" cy="176" r="2.2" fill="#2c1d24"/><circle cx="120" cy="182" r="2.2" fill="#2c1d24"/><circle cx="144" cy="176" r="2.2" fill="#2c1d24"/>' +
             '<circle cx="120" cy="171" r="6" fill="#f6c453" stroke="#b57f14" stroke-width="1.5"/>'
      },
      {
        id: 'rainbow', name: 'Rainbow Sweater', icon: '🌈', act: 'hop',
        comment: '100% pure serotonin fluff! 🌈✨',
        svg: '<path d="M78 166 Q120 176 162 166 Q180 202 172 242 Q120 254 68 242 Q60 202 78 166 Z" fill="url(#gRainbow)" stroke="#ffffffaa" stroke-width="2"/>' +
             '<path d="M82 166 Q120 177 158 166" fill="none" stroke="#fff" stroke-width="4" stroke-linecap="round"/>' +
             '<path d="M72 238 Q120 248 168 238" fill="none" stroke="#fff" stroke-width="4" stroke-linecap="round"/>'
      },
      {
        id: 'kimono', name: 'Sakura Kimono', icon: '🌸', act: 'tilt',
        comment: 'So elegant! Let me lick my paw gracefully 🌸',
        svg: '<path d="M76 166 L164 166 L180 244 Q120 256 60 244 Z" fill="#8ce2d0" stroke="#4da896" stroke-width="2"/>' +
             '<path d="M84 166 L138 214 M156 166 L102 214" stroke="#fff" stroke-width="5" stroke-linecap="round"/>' +
             '<rect x="68" y="206" width="104" height="19" rx="5" fill="#ff7ca8" stroke="#d45280" stroke-width="1.6"/>' +
             '<rect x="111" y="204" width="18" height="23" rx="4" fill="#ffe27a"/>' +
             '<text x="76" y="240" font-size="13">🌸</text><text x="148" y="240" font-size="13">🌸</text>'
      },
      {
        id: 'witch', name: 'Starry Witch Cloak', icon: '🧙‍♀️', act: 'twirl',
        comment: 'Abracadabra... turn cucumbers into fish! ✨🐟',
        back: '<path d="M74 166 Q48 214 52 254 Q120 262 188 254 Q192 214 166 166 Z" fill="#2c1654" stroke="#532d94" stroke-width="2"/>',
        svg: '<path d="M80 165 Q120 178 160 165 L176 244 Q120 256 64 244 Z" fill="#3c1e70" stroke="#7d4fd1" stroke-width="2"/>' +
             '<path d="M78 165 Q120 184 162 165" fill="none" stroke="#f6c453" stroke-width="3"/>' +
             '<text x="86" y="210" font-size="13">⭐</text><text x="138" y="220" font-size="12">🌙</text><text x="108" y="238" font-size="11">✨</text>'
      },
      {
        id: 'fairy', name: 'Moon Fairy', icon: '🧚', act: 'twirl',
        comment: 'Sprinkling moon dust everywhere! 🧚✨',
        back: '<path d="M96 190 C44 136 22 184 56 208 C32 224 58 252 94 222 Z" fill="rgba(182,235,255,.68)" stroke="#fff" stroke-width="1.8"/>' +
              '<path d="M144 190 C196 136 218 184 184 208 C208 224 182 252 146 222 Z" fill="rgba(182,235,255,.68)" stroke="#fff" stroke-width="1.8"/>',
        svg: '<path d="M86 166 Q120 178 154 166 L176 244 Q152 232 138 248 Q120 232 102 248 Q88 232 64 244 Z" fill="url(#gFairy)" stroke="#88d8f7" stroke-width="2"/>' +
             '<circle cx="120" cy="186" r="5" fill="#fff6a9"/>'
      },
      {
        id: 'pajamas', name: 'Cloud Pajamas', icon: '☁️', act: 'stretch',
        comment: 'Nap schedule: 23 hours a day ☁️😴',
        svg: '<path d="M78 166 Q120 176 162 166 Q180 202 172 244 Q120 254 68 244 Q60 202 78 166 Z" fill="#82b8ff" stroke="#538fe0" stroke-width="2"/>' +
             '<line x1="120" y1="171" x2="120" y2="246" stroke="#fff" stroke-width="2" stroke-dasharray="4 5"/>' +
             '<text x="80" y="204" font-size="13">☁️</text><text x="138" y="206" font-size="12">🌙</text>' +
             '<text x="86" y="234" font-size="12">⭐</text><text x="138" y="236" font-size="13">☁️</text>'
      },
      {
        id: 'overalls', name: 'Denim Overalls', icon: '👖', act: 'hop',
        comment: 'Ready to help garden (and dig up plants)! 🪴',
        svg: '<path d="M78 166 Q120 176 162 166 L172 242 Q120 254 68 242 Z" fill="#fff6d6" stroke="#dfd2a8" stroke-width="1.5"/>' +
             '<path d="M90 167 L98 167 L100 198 L90 198 Z M142 167 L150 167 L150 198 L140 198 Z" fill="#4672b8"/>' +
             '<path d="M74 196 L166 196 L172 242 Q120 254 68 242 Z" fill="#4672b8" stroke="#2d508a" stroke-width="2"/>' +
             '<rect x="102" y="204" width="36" height="22" rx="4" fill="#3a62a3" stroke="#7aa4e6" stroke-width="1.5"/>' +
             '<circle cx="95" cy="198" r="3.2" fill="#f6c453"/><circle cx="145" cy="198" r="3.2" fill="#f6c453"/>'
      },
      {
        id: 'tuxedo', name: 'Cat Tuxedo', icon: '🤵', act: 'strut',
        comment: 'CEO of knocking things off tables 🤵💼',
        svg: '<path d="M78 165 Q120 176 162 165 Q178 202 170 244 Q120 254 70 244 Q62 202 78 165 Z" fill="#202030" stroke="#3c3c54" stroke-width="2"/>' +
             '<polygon points="104,168 136,168 120,224" fill="#ffffff"/>' +
             '<circle cx="120" cy="196" r="2.5" fill="#202030"/><circle cx="120" cy="208" r="2.5" fill="#202030"/>' +
             '<polygon points="120,174 108,168 108,180" fill="#ff4c70"/><polygon points="120,174 132,168 132,180" fill="#ff4c70"/>'
      },
      {
        id: 'angel', name: 'Angel Robe', icon: '😇', act: 'tilt',
        comment: 'Wait... who knocked that cup over? Not me 😇',
        back: '<path d="M94 186 C48 148 34 198 62 224 C74 232 90 224 96 212 Z" fill="#fffdf5" stroke="#f0d98c" stroke-width="2"/>' +
              '<path d="M146 186 C192 148 206 198 178 224 C166 232 150 224 144 212 Z" fill="#fffdf5" stroke="#f0d98c" stroke-width="2"/>',
        svg: '<path d="M84 166 Q120 178 156 166 L174 246 Q120 258 66 246 Z" fill="#fffdf5" stroke="#f0d98c" stroke-width="2"/>' +
             '<path d="M80 202 Q120 212 160 202" fill="none" stroke="#f6c453" stroke-width="4"/>' +
             '<path d="M70 240 Q120 250 170 240" fill="none" stroke="#f6c453" stroke-width="3"/>'
      },
      {
        id: 'cheongsam', name: 'Ruby Silk Dress', icon: '🏮', act: 'twirl',
        comment: 'Feeling glamorous in ruby & gold! 🏮✨',
        svg: '<path d="M84 165 Q120 176 156 165 L170 245 Q120 256 70 245 Z" fill="#d92b54" stroke="#9e1738" stroke-width="2"/>' +
             '<path d="M98 168 Q120 184 144 192" fill="none" stroke="#f6c453" stroke-width="2.6"/>' +
             '<circle cx="114" cy="176" r="2.2" fill="#f6c453"/><circle cx="128" cy="184" r="2.2" fill="#f6c453"/>' +
             '<path d="M74 238 Q120 248 166 238" fill="none" stroke="#f6c453" stroke-width="3"/>'
      },
      {
        id: 'sweater', name: 'Cream Knit Sweater', icon: '🧶', act: 'lick',
        comment: 'Softest knit for the fluffiest cat 🧶🤍',
        svg: '<path d="M78 166 Q120 176 162 166 Q180 202 172 242 Q120 254 68 242 Q60 202 78 166 Z" fill="#f9ead3" stroke="#d8be98" stroke-width="2"/>' +
             '<path d="M96 174 Q102 190 96 206 Q90 222 96 238 M120 174 Q126 190 120 206 Q114 222 120 238 M144 174 Q150 190 144 206 Q138 222 144 238" fill="none" stroke="#dfc6a1" stroke-width="2.5"/>'
      },
      {
        id: 'polka', name: 'Polka-Dot Dress', icon: '🎀', act: 'twirl',
        comment: 'Retro cute and ready for birthday cake! 🎂🎀',
        svg: '<path d="M85 166 L155 166 L178 245 Q120 258 62 245 Z" fill="#ff73a6" stroke="#d64a7e" stroke-width="2"/>' +
             '<circle cx="96" cy="190" r="5" fill="#fff"/><circle cx="120" cy="196" r="5" fill="#fff"/><circle cx="144" cy="190" r="5" fill="#fff"/>' +
             '<circle cx="84" cy="222" r="5.5" fill="#fff"/><circle cx="108" cy="228" r="5.5" fill="#fff"/><circle cx="134" cy="228" r="5.5" fill="#fff"/><circle cx="156" cy="220" r="5.5" fill="#fff"/>'
      }
    ],

    // -----------------------------------------------------------------------
    // 2. HATS & HEADWEAR (14 items)
    // -----------------------------------------------------------------------
    hat: [
      {
        id: 'party', name: 'Party Hat', icon: '🎉', act: 'hop',
        comment: 'Happy 12 months (1 whole year!) to MEEE! 🎉🎂',
        svg: '<polygon points="120,6 96,66 146,66" fill="#ff7ab6" stroke="#d9528f" stroke-width="1.5"/>' +
             '<path d="M104,44l30-8M100,56l40-10" stroke="#fff" stroke-width="3" stroke-dasharray="1 7" stroke-linecap="round"/>' +
             '<circle cx="120" cy="8" r="7.5" fill="#ffe27a"/>'
      },
      {
        id: 'crown', name: 'Royal Crown', icon: '👑', act: 'strut',
        comment: 'Queen Luna of the Moonlit Kingdom 👑✨',
        svg: '<path d="M90 65 L95 30 L112 50 L120 22 L128 50 L145 30 L150 65 Z" fill="url(#crownGold)" stroke="#c78d1c" stroke-width="2" stroke-linejoin="round"/>' +
             '<circle cx="120" cy="44" r="4" fill="#ff5e9c"/><circle cx="103" cy="54" r="3" fill="#7be0ff"/><circle cx="137" cy="54" r="3" fill="#7be0ff"/>'
      },
      {
        id: 'flowers', name: 'Flower Crown', icon: '🌼', act: 'tilt',
        comment: 'Spring princess energy all year long 🌼🌸',
        svg: '<path d="M78 66 Q120 52 162 66" fill="none" stroke="#5cc474" stroke-width="6" stroke-linecap="round"/>' +
             '<circle cx="88" cy="63" r="8" fill="#ff9cc2"/><circle cx="88" cy="63" r="3" fill="#ffe27a"/>' +
             '<circle cx="108" cy="57" r="9" fill="#ffe87a"/><circle cx="108" cy="57" r="3.5" fill="#ff8c69"/>' +
             '<circle cx="132" cy="57" r="9" fill="#c7a6ff"/><circle cx="132" cy="57" r="3.5" fill="#fff"/>' +
             '<circle cx="152" cy="63" r="8" fill="#92e3ff"/><circle cx="152" cy="63" r="3" fill="#ffe27a"/>'
      },
      {
        id: 'sunhat', name: 'Straw Sun Hat', icon: '👒', act: 'twirl',
        comment: 'Vacation mode: sunbathing by the window ☀️👒',
        svg: '<ellipse cx="120" cy="64" rx="58" ry="12" fill="#f4d58d" stroke="#c9a24f" stroke-width="2"/>' +
             '<path d="M88 62 Q92 32 120 32 Q148 32 152 62 Z" fill="#f7de9c" stroke="#c9a24f" stroke-width="2"/>' +
             '<path d="M89 56 Q120 63 151 56" fill="none" stroke="#ff7aa8" stroke-width="6"/>' +
             '<circle cx="146" cy="57" r="5" fill="#ff548e"/>'
      },
      {
        id: 'witchhat', name: 'Witch Hat', icon: '🎩', act: 'twirl',
        comment: 'Spooky cute! Casting a spell for extra treats 🧙‍♀️',
        svg: '<ellipse cx="120" cy="64" rx="54" ry="11" fill="#2d1757" stroke="#5f37a8" stroke-width="2"/>' +
             '<path d="M90 62 L116 10 L138 22 L150 62 Z" fill="#3a1f70" stroke="#5f37a8" stroke-width="2"/>' +
             '<path d="M93 56 Q120 62 147 56" fill="none" stroke="#f6c453" stroke-width="5"/>' +
             '<rect x="114" y="51" width="12" height="10" rx="2" fill="none" stroke="#ffe57f" stroke-width="2.5"/>'
      },
      {
        id: 'chef', name: 'Chef Hat', icon: '👨‍🍳', act: 'lick',
        comment: 'Chef Luna recommends: 100% salmon! 👨‍🍳🐟',
        svg: '<rect x="94" y="46" width="52" height="18" rx="4" fill="#ffffff" stroke="#d9d5eb" stroke-width="1.8"/>' +
             '<circle cx="96" cy="40" r="14" fill="#ffffff" stroke="#d9d5eb" stroke-width="1.5"/>' +
             '<circle cx="120" cy="32" r="18" fill="#ffffff" stroke="#d9d5eb" stroke-width="1.5"/>' +
             '<circle cx="144" cy="40" r="14" fill="#ffffff" stroke="#d9d5eb" stroke-width="1.5"/>' +
             '<rect x="95" y="45" width="50" height="15" fill="#ffffff"/>'
      },
      {
        id: 'beanie', name: 'Pom Beanie', icon: '🧶', act: 'tilt',
        comment: 'Warm ears, happy purrs! 🧶❄️',
        svg: '<path d="M84 64 Q88 26 120 26 Q152 26 156 64 Z" fill="#ff7d9d" stroke="#d65375" stroke-width="2"/>' +
             '<rect x="81" y="55" width="78" height="13" rx="6" fill="#ff9eb8" stroke="#d65375" stroke-width="1.8"/>' +
             '<circle cx="120" cy="22" r="10" fill="#fff5e6" stroke="#e2d1ba" stroke-width="1.5"/>'
      },
      {
        id: 'sailorcap', name: 'Sailor Cap', icon: '⚓', act: 'strut',
        comment: 'Ahoy! Permission to board your lap? ⚓',
        svg: '<path d="M90 60 Q120 40 150 60 L144 66 Q120 62 96 66 Z" fill="#ffffff" stroke="#3152a8" stroke-width="2"/>' +
             '<path d="M95 58 Q120 52 145 58" fill="none" stroke="#2e52b5" stroke-width="5"/>' +
             '<circle cx="120" cy="49" r="4" fill="#f6c453"/>'
      },
      {
        id: 'bunny', name: 'Bunny Ears', icon: '🐰', act: 'hop',
        comment: 'Wait... am I a cat or a bunny now? *hop* 🐰',
        svg: '<ellipse cx="102" cy="28" rx="10" ry="26" transform="rotate(-10 102 28)" fill="#fff" stroke="#e0daf2" stroke-width="2"/>' +
             '<ellipse cx="102" cy="30" rx="5" ry="18" transform="rotate(-10 102 30)" fill="#ffb5cc"/>' +
             '<ellipse cx="138" cy="28" rx="10" ry="26" transform="rotate(10 138 28)" fill="#fff" stroke="#e0daf2" stroke-width="2"/>' +
             '<ellipse cx="138" cy="30" rx="5" ry="18" transform="rotate(10 138 30)" fill="#ffb5cc"/>'
      },
      {
        id: 'halo', name: 'Angel Halo', icon: '😇', act: 'tilt',
        comment: '100% innocent! Never scratched a couch ever 😇',
        svg: '<ellipse cx="120" cy="26" rx="34" ry="8" fill="none" stroke="#ffe57f" stroke-width="5"/>' +
             '<ellipse cx="120" cy="26" rx="34" ry="8" fill="none" stroke="#fff8d6" stroke-width="2"/>'
      },
      {
        id: 'beret', name: 'Parisian Beret', icon: '🎨', act: 'strut',
        comment: 'Bonjour! Paint me like a French kitty 🎨🇫🇷',
        svg: '<path d="M84 62 Q78 36 122 36 Q160 36 154 60 Q120 68 84 62 Z" fill="#e64e78" stroke="#b32d53" stroke-width="2"/>' +
             '<path d="M122 36 L126 27" stroke="#b32d53" stroke-width="3.5" stroke-linecap="round"/>'
      },
      {
        id: 'tiara', name: 'Moon Tiara', icon: '💎', act: 'twirl',
        comment: 'Sparkling brighter than the stars! 💎🌙',
        svg: '<path d="M90 64 Q105 42 120 34 Q135 42 150 64 Q120 58 90 64 Z" fill="none" stroke="#d8ecff" stroke-width="3.5"/>' +
             '<circle cx="120" cy="38" r="5.5" fill="#8ae3ff" stroke="#fff" stroke-width="1.5"/>' +
             '<circle cx="104" cy="52" r="3.5" fill="#ffb8e6"/><circle cx="136" cy="52" r="3.5" fill="#ffb8e6"/>'
      },
      {
        id: 'frog', name: 'Froggy Hat', icon: '🐸', act: 'hop',
        comment: 'Ribbit... I mean meow! 🐸💚',
        svg: '<path d="M82 64 Q88 34 120 34 Q152 34 158 64 Z" fill="#6cd47a" stroke="#3fa14d" stroke-width="2"/>' +
             '<ellipse cx="120" cy="64" rx="46" ry="7" fill="#7ee38b" stroke="#3fa14d" stroke-width="1.8"/>' +
             '<circle cx="98" cy="34" r="10" fill="#6cd47a" stroke="#3fa14d" stroke-width="2"/>' +
             '<circle cx="98" cy="34" r="5" fill="#fff"/><circle cx="98" cy="34" r="2.5" fill="#1d2228"/>' +
             '<circle cx="142" cy="34" r="10" fill="#6cd47a" stroke="#3fa14d" stroke-width="2"/>' +
             '<circle cx="142" cy="34" r="5" fill="#fff"/><circle cx="142" cy="34" r="2.5" fill="#1d2228"/>'
      },
      {
        id: 'bowhead', name: 'Giant Hair Bow', icon: '🎀', act: 'twirl',
        comment: 'The bigger the bow, the cuter the cat! 🎀💖',
        svg: '<path d="M120 56 C100 32 76 42 84 62 C92 72 112 64 120 56 Z" fill="#ff5e9c" stroke="#c93670" stroke-width="2"/>' +
             '<path d="M120 56 C140 32 164 42 156 62 C148 72 128 64 120 56 Z" fill="#ff5e9c" stroke="#c93670" stroke-width="2"/>' +
             '<circle cx="120" cy="57" r="8" fill="#ff9cc2" stroke="#c93670" stroke-width="2"/>'
      }
    ],

    // -----------------------------------------------------------------------
    // 3. EYEWEAR & FACE PROPS (10 items)
    // -----------------------------------------------------------------------
    face: [
      {
        id: 'shades', name: 'Cool Shades', icon: '😎', act: 'strut',
        comment: 'Too cool for cucumbers 😎✨',
        svg: '<rect x="78" y="96" width="36" height="24" rx="10" fill="#15122b"/>' +
             '<rect x="126" y="96" width="36" height="24" rx="10" fill="#15122b"/>' +
             '<path d="M114 105h12" stroke="#15122b" stroke-width="4"/>' +
             '<path d="M84 103l12-4M132 103l12-4" stroke="#fff" stroke-width="2" opacity=".55" stroke-linecap="round"/>'
      },
      {
        id: 'heartglasses', name: 'Heart Glasses', icon: '💕', act: 'twirl',
        comment: 'Seeing the world through love hearts! 💕',
        svg: '<path d="M96 121 C76 112 74 94 87 94 C93 94 96 99 96 99 C96 99 99 94 105 94 C118 94 116 112 96 121 Z" fill="rgba(255,95,158,.72)" stroke="#ff3884" stroke-width="2.5"/>' +
             '<path d="M144 121 C124 112 122 94 135 94 C141 94 144 99 144 99 C144 99 147 94 153 94 C166 94 164 112 144 121 Z" fill="rgba(255,95,158,.72)" stroke="#ff3884" stroke-width="2.5"/>' +
             '<path d="M113 103 Q120 99 127 103" fill="none" stroke="#ff3884" stroke-width="2.5"/>'
      },
      {
        id: 'starglasses', name: 'Star Glasses', icon: '⭐', act: 'hop',
        comment: 'Superstar Luna signing paw-tographs! ⭐',
        svg: '<polygon points="96,89 101,101 114,102 104,110 107,123 96,116 85,123 88,110 78,102 91,101" fill="rgba(255,214,84,.72)" stroke="#e09b14" stroke-width="2.2"/>' +
             '<polygon points="144,89 149,101 162,102 152,110 155,123 144,116 133,123 136,110 126,102 139,101" fill="rgba(255,214,84,.72)" stroke="#e09b14" stroke-width="2.2"/>' +
             '<line x1="112" y1="106" x2="128" y2="106" stroke="#e09b14" stroke-width="2.8"/>'
      },
      {
        id: 'nerd', name: 'Scholar Specs', icon: '🤓', act: 'tilt',
        comment: 'Studying orthodontics like a good kitty! 🤓📚',
        svg: '<circle cx="96" cy="108" r="18" fill="rgba(255,255,255,.15)" stroke="#3b2f4a" stroke-width="3.2"/>' +
             '<circle cx="144" cy="108" r="18" fill="rgba(255,255,255,.15)" stroke="#3b2f4a" stroke-width="3.2"/>' +
             '<path d="M114 107 Q120 103 126 107" fill="none" stroke="#3b2f4a" stroke-width="3.2"/>' +
             '<line x1="78" y1="106" x2="66" y2="103" stroke="#3b2f4a" stroke-width="3"/>' +
             '<line x1="162" y1="106" x2="174" y2="103" stroke="#3b2f4a" stroke-width="3"/>'
      },
      {
        id: 'monocle', name: 'Fancy Monocle', icon: '🧐', act: 'strut',
        comment: 'Hmm yes, exquisite gourmet tuna indeed 🧐',
        svg: '<circle cx="144" cy="108" r="18" fill="rgba(255,244,196,.2)" stroke="#f6c453" stroke-width="3"/>' +
             '<path d="M162 112 Q170 132 156 154" fill="none" stroke="#f6c453" stroke-width="2" stroke-dasharray="2 2"/>'
      },
      {
        id: 'cateye', name: 'Glam Cat-Eye', icon: '🕶️', act: 'strut',
        comment: 'Cat-eye shades on an actual cat? Iconic! 🕶️💅',
        svg: '<path d="M74 96 L114 102 Q112 122 94 120 Q78 118 74 96 Z" fill="#2b123f" stroke="#ff7ec4" stroke-width="2.5"/>' +
             '<path d="M166 96 L126 102 Q128 122 146 120 Q162 118 166 96 Z" fill="#2b123f" stroke="#ff7ec4" stroke-width="2.5"/>' +
             '<line x1="114" y1="104" x2="126" y2="104" stroke="#ff7ec4" stroke-width="3"/>'
      },
      {
        id: 'sleepmask', name: 'Satin Sleep Mask', icon: '😴', act: 'stretch',
        comment: 'Do not disturb unless holding treats 😴💗',
        svg: '<path d="M74 104 Q96 90 120 100 Q144 90 166 104 Q166 124 144 124 Q130 124 120 116 Q110 124 96 124 Q74 124 74 104 Z" fill="#ffa1c5" stroke="#d96794" stroke-width="2"/>' +
             '<path d="M88 112 Q96 117 104 112 M136 112 Q144 117 152 112" fill="none" stroke="#823456" stroke-width="2.2" stroke-linecap="round"/>'
      },
      {
        id: 'visor', name: 'Neon Cyber Visor', icon: '🤖', act: 'strut',
        comment: 'Cyber-Luna 2077 online! Meow protocol active 🤖✨',
        svg: '<rect x="74" y="96" width="92" height="24" rx="11" fill="rgba(22, 235, 255, 0.52)" stroke="#00f0ff" stroke-width="2.5"/>' +
             '<line x1="84" y1="104" x2="156" y2="104" stroke="#ffffff" stroke-width="2.5" opacity=".7" stroke-linecap="round"/>'
      },
      {
        id: 'bandaid', name: 'Kawaii Cheek Patch', icon: '🩹', act: 'lick',
        comment: 'Battle scar from fighting a cardboard box 🩹😼',
        svg: '<g transform="rotate(-14 156 126)"><rect x="142" y="120" width="26" height="12" rx="6" fill="#ffd1b3" stroke="#e09d75" stroke-width="1.5"/>' +
             '<rect x="150" y="121" width="10" height="10" rx="2" fill="#ffe6d6"/>' +
             '<circle cx="146" cy="126" r="1.2" fill="#d98b62"/><circle cx="164" cy="126" r="1.2" fill="#d98b62"/></g>'
      },
      {
        id: 'stickers', name: 'Star Cheek Stickers', icon: '✨', act: 'hop',
        comment: 'Extra sparkly cheeks for birthday photos! ✨',
        svg: '<text x="72" y="133" font-size="14">⭐</text><text x="153" y="133" font-size="14">💗</text>'
      }
    ],

    // -----------------------------------------------------------------------
    // 4. NECKWEAR & COLLARS (10 items)
    // -----------------------------------------------------------------------
    neck: [
      {
        id: 'bow', name: 'Pink Bow Tie', icon: '🎀', act: 'tilt',
        comment: 'Dapper, polite, and slightly chaotic 🎀',
        svg: '<polygon points="120,164 96,153 96,175" fill="#ff6b9e" stroke="#d94b7d" stroke-width="1.6" stroke-linejoin="round"/>' +
             '<polygon points="120,164 144,153 144,175" fill="#ff6b9e" stroke="#d94b7d" stroke-width="1.6" stroke-linejoin="round"/>' +
             '<circle cx="120" cy="164" r="6" fill="#ffd1e1" stroke="#d94b7d" stroke-width="1.6"/>'
      },
      {
        id: 'bell', name: 'Gold Bell Collar', icon: '🔔', act: 'hop',
        comment: '*jingle jingle* Now you can hear me sneaking! 🔔',
        svg: '<path d="M84 156 Q120 170 156 156" fill="none" stroke="#ff5c7c" stroke-width="7" stroke-linecap="round"/>' +
             '<circle cx="120" cy="171" r="8" fill="#ffe27a" stroke="#cf961d" stroke-width="1.8"/>' +
             '<circle cx="120" cy="173" r="2.2" fill="#8f620a"/><line x1="115" y1="173" x2="125" y2="173" stroke="#8f620a" stroke-width="1.5"/>'
      },
      {
        id: 'pearls', name: 'Pearl Necklace', icon: '🦪', act: 'strut',
        comment: 'Old-money kitten elegance 🦪✨',
        svg: '<circle cx="88" cy="159" r="4.5" fill="#fffdf8" stroke="#dcd6ec" stroke-width="1"/>' +
             '<circle cx="98" cy="164" r="4.8" fill="#fffdf8" stroke="#dcd6ec" stroke-width="1"/>' +
             '<circle cx="109" cy="168" r="5" fill="#fffdf8" stroke="#dcd6ec" stroke-width="1"/>' +
             '<circle cx="120" cy="170" r="5.3" fill="#fffdf8" stroke="#dcd6ec" stroke-width="1"/>' +
             '<circle cx="131" cy="168" r="5" fill="#fffdf8" stroke="#dcd6ec" stroke-width="1"/>' +
             '<circle cx="142" cy="164" r="4.8" fill="#fffdf8" stroke="#dcd6ec" stroke-width="1"/>' +
             '<circle cx="152" cy="159" r="4.5" fill="#fffdf8" stroke="#dcd6ec" stroke-width="1"/>'
      },
      {
        id: 'scarf', name: 'Cozy Red Scarf', icon: '🧣', act: 'lick',
        comment: 'Snug as a fluff in a rug! 🧣❄️',
        svg: '<path d="M80 156 Q120 174 160 156 Q164 168 156 174 Q120 188 84 174 Q76 168 80 156 Z" fill="#e84364" stroke="#b02541" stroke-width="1.8"/>' +
             '<path d="M134 170 L146 170 L152 206 L136 206 Z" fill="#e84364" stroke="#b02541" stroke-width="1.8"/>' +
             '<line x1="138" y1="186" x2="149" y2="186" stroke="#ffe27a" stroke-width="3"/>'
      },
      {
        id: 'bandana', name: 'Star Bandana', icon: '🌟', act: 'hop',
        comment: 'Ready for adventure! Where are the treats? 🌟',
        svg: '<path d="M82 156 Q120 168 158 156 L120 198 Z" fill="#5b8cff" stroke="#315bc2" stroke-width="2" stroke-linejoin="round"/>' +
             '<text x="113" y="180" font-size="13">⭐</text>'
      },
      {
        id: 'lei', name: 'Flower Lei', icon: '🌺', act: 'twirl',
        comment: 'Aloha! Island kitty vibes 🌺🌴',
        svg: '<circle cx="88" cy="160" r="7" fill="#ff7ab6"/><circle cx="103" cy="167" r="7.5" fill="#ffe27a"/>' +
             '<circle cx="120" cy="171" r="8" fill="#7be0ff"/><circle cx="137" cy="167" r="7.5" fill="#ff9e68"/>' +
             '<circle cx="152" cy="160" r="7" fill="#c79eff"/>' +
             '<circle cx="88" cy="160" r="2.2" fill="#fff"/><circle cx="103" cy="167" r="2.2" fill="#ff6b9e"/>' +
             '<circle cx="120" cy="171" r="2.5" fill="#ffe27a"/><circle cx="137" cy="167" r="2.2" fill="#fff"/><circle cx="152" cy="160" r="2.2" fill="#ffe27a"/>'
      },
      {
        id: 'locket', name: 'Heart Locket', icon: '💛', act: 'tilt',
        comment: 'Keeping my favorite human close to my heart 💛',
        svg: '<path d="M88 156 Q120 174 152 156" fill="none" stroke="#f6c453" stroke-width="2.5"/>' +
             '<path d="M120 184 C108 176 108 166 115 166 C118 166 120 169 120 169 C120 169 122 166 125 166 C132 166 132 176 120 184 Z" fill="#ffe27a" stroke="#c98e1a" stroke-width="1.6"/>'
      },
      {
        id: 'ruff', name: 'Royal Lace Ruff', icon: '👑', act: 'strut',
        comment: 'Very distinguished, very royal! 👑✨',
        svg: '<path d="M76 160 Q86 178 96 166 Q106 184 120 170 Q134 184 144 166 Q154 178 164 160 Q140 166 120 166 Q100 166 76 160 Z" fill="#fff" stroke="#e0d6f5" stroke-width="2"/>'
      },
      {
        id: 'choker', name: 'Moon Choker', icon: '🌙', act: 'twirl',
        comment: 'My signature moon pendant! 🌙💜',
        svg: '<path d="M86 156 Q120 170 154 156" fill="none" stroke="#2c1d59" stroke-width="6" stroke-linecap="round"/>' +
             '<path d="M122 166 A7 7 0 1 0 122 180 A5.2 5.2 0 1 1 122 166 Z" fill="#ffe27a"/>'
      },
      {
        id: 'ribbon', name: 'Satin Ribbon', icon: '🎗️', act: 'hop',
        comment: 'Wrapped up like the best gift ever! 🎁🎀',
        svg: '<path d="M86 157 Q120 170 154 157" fill="none" stroke="#ff96bd" stroke-width="5" stroke-linecap="round"/>' +
             '<path d="M118 166 L106 194 L114 190 L120 168 L126 190 L134 194 L122 166 Z" fill="#ff73a6"/>' +
             '<circle cx="120" cy="166" r="5" fill="#ffd1e1"/>'
      }
    ],

    // -----------------------------------------------------------------------
    // 5. HELD PROPS & TOYS (10 items — positioned cleanly on left side)
    // -----------------------------------------------------------------------
    prop: [
      {
        id: 'wand', name: 'Moon Magic Wand', icon: '🪄', act: 'twirl',
        comment: 'Bibbidi-bobbidi-MEOW! ✨🪄',
        svg: '<line x1="68" y1="226" x2="40" y2="162" stroke="#ffd1e1" stroke-width="4.5" stroke-linecap="round"/>' +
             '<polygon points="40,144 45,156 58,157 48,165 51,178 40,170 29,178 32,165 22,157 35,156" fill="#ffe27a" stroke="#d99a1e" stroke-width="1.6"/>'
      },
      {
        id: 'fish', name: 'Fish Plushie', icon: '🐟', act: 'lick',
        comment: 'Mine! Nobody touch my fishie! 🐟😼',
        svg: '<g transform="rotate(-18 52 214)">' +
             '<ellipse cx="52" cy="214" rx="22" ry="12" fill="#67c7ff" stroke="#2c89c9" stroke-width="2"/>' +
             '<polygon points="72,214 86,204 86,224" fill="#67c7ff" stroke="#2c89c9" stroke-width="2"/>' +
             '<circle cx="42" cy="211" r="2.8" fill="#1d2236"/><path d="M54 206 Q59 214 54 222" fill="none" stroke="#fff" stroke-width="2"/>' +
             '</g>'
      },
      {
        id: 'balloon', name: '"12" Birthday Balloon', icon: '🎈', act: 'hop',
        comment: '12 whole months (1 full year!) of being adorable! 🎈✨',
        svg: '<path d="M64 226 Q50 202 42 178" fill="none" stroke="#fff" stroke-width="1.8"/>' +
             '<ellipse cx="40" cy="150" rx="22" ry="27" fill="#ff6b9e" stroke="#d44276" stroke-width="2"/>' +
             '<ellipse cx="33" cy="140" rx="5" ry="9" fill="rgba(255,255,255,.35)"/>' +
             '<text x="40" y="157" text-anchor="middle" fill="#fff" font-weight="800" font-size="18">12</text>'
      },
      {
        id: 'cupcake', name: 'Birthday Cupcake', icon: '🧁', act: 'lick',
        comment: 'Is this tuna-flavored frosting? *lick* 🧁',
        svg: '<polygon points="36,210 68,210 62,232 42,232" fill="#ff96bd" stroke="#d95f8d" stroke-width="1.8"/>' +
             '<path d="M34 210 Q38 194 52 194 Q66 194 70 210 Z" fill="#fff6e0" stroke="#e6d3ad" stroke-width="1.6"/>' +
             '<circle cx="52" cy="191" r="5" fill="#ff426b"/>' +
             '<circle cx="44" cy="204" r="1.8" fill="#67c7ff"/><circle cx="58" cy="203" r="1.8" fill="#ffe27a"/>'
      },
      {
        id: 'bouquet', name: 'Flower Bouquet', icon: '💐', act: 'tilt',
        comment: 'A bouquet for my favorite human! 💐💗',
        svg: '<polygon points="38,200 68,200 58,236 48,236" fill="#ffd9e8" stroke="#e094b4" stroke-width="1.6"/>' +
             '<circle cx="44" cy="194" r="8" fill="#ff6b9e"/><circle cx="54" cy="188" r="8.5" fill="#ffe27a"/>' +
             '<circle cx="64" cy="195" r="8" fill="#b79cff"/><circle cx="53" cy="198" r="6" fill="#ff9cc2"/>'
      },
      {
        id: 'yarn', name: 'Pink Yarn Ball', icon: '🧶', act: 'hop',
        comment: 'Must. Unravel. Immediately! 🧶🐾',
        svg: '<circle cx="48" cy="236" r="18" fill="#ff7cb0" stroke="#cf4c80" stroke-width="2"/>' +
             '<path d="M34 230 Q48 224 62 234 M36 244 Q50 236 62 246 M44 220 Q40 236 48 252" fill="none" stroke="#ffb8d4" stroke-width="2"/>' +
             '<path d="M64 244 Q76 254 84 246" fill="none" stroke="#ff7cb0" stroke-width="2.5" stroke-linecap="round"/>'
      },
      {
        id: 'boba', name: 'Milk Boba Tea', icon: '🧋', act: 'lick',
        comment: 'Extra boba, 100% sweet milk! 🧋✨',
        svg: '<polygon points="40,192 66,192 62,232 44,232" fill="#f7d7b5" stroke="#c99c72" stroke-width="1.8"/>' +
             '<rect x="38" y="188" width="30" height="6" rx="3" fill="#ff85b3"/>' +
             '<line x1="53" y1="170" x2="53" y2="192" stroke="#ff5c93" stroke-width="4" stroke-linecap="round"/>' +
             '<circle cx="48" cy="226" r="2.6" fill="#3a232b"/><circle cx="54" cy="227" r="2.6" fill="#3a232b"/><circle cx="59" cy="224" r="2.6" fill="#3a232b"/>'
      },
      {
        id: 'guitar', name: 'Mini Guitar', icon: '🎸', act: 'strut',
        comment: 'Anyway, here’s Meow-derwall 🎸🎶',
        svg: '<g transform="rotate(-24 54 206)">' +
             '<rect x="51" y="156" width="6" height="36" fill="#8f5832"/>' +
             '<ellipse cx="54" cy="204" rx="14" ry="12" fill="#f0a856" stroke="#b57028" stroke-width="1.8"/>' +
             '<ellipse cx="54" cy="220" rx="18" ry="15" fill="#f0a856" stroke="#b57028" stroke-width="1.8"/>' +
             '<circle cx="54" cy="208" r="5.5" fill="#4a2b17"/>' +
             '</g>'
      },
      {
        id: 'book', name: 'Ortho Textbook', icon: '📖', act: 'tilt',
        comment: 'Dr. Luna, specialist in purr-thodontics! 📖🦷',
        svg: '<g transform="rotate(-12 52 214)">' +
             '<rect x="34" y="196" width="34" height="38" rx="4" fill="#3b6fd4" stroke="#224999" stroke-width="2"/>' +
             '<rect x="38" y="198" width="4" height="34" fill="#689bff"/>' +
             '<line x1="46" y1="208" x2="62" y2="208" stroke="#fff" stroke-width="2.5" stroke-linecap="round"/>' +
             '<line x1="46" y1="216" x2="58" y2="216" stroke="#ffe27a" stroke-width="2" stroke-linecap="round"/>' +
             '</g>'
      },
      {
        id: 'camera', name: 'Vintage Camera', icon: '📷', act: 'strut',
        comment: 'Click! Caught you smiling at me! 📷✨',
        svg: '<rect x="34" y="202" width="38" height="26" rx="6" fill="#3a3654" stroke="#fff" stroke-width="1.8"/>' +
             '<rect x="44" y="196" width="14" height="6" rx="2" fill="#ff7ab6"/>' +
             '<circle cx="53" cy="215" r="8" fill="#8ae3ff" stroke="#fff" stroke-width="2"/>' +
             '<circle cx="51" cy="213" r="2.2" fill="#fff"/>'
      }
    ]
  };

  // Count total wearable items
  const TOTAL_WEARABLES =
    ITEMS.outfit.length + ITEMS.hat.length + ITEMS.face.length + ITEMS.neck.length + ITEMS.prop.length;

  function findItem(category, id) {
    if (!id) return null;
    if (category === 'stage') return STAGE_BACKDROPS.find(s => s.id === id) || null;
    const list = ITEMS[category];
    return list ? list.find(it => it.id === id) || null : null;
  }

  // Render full outfit into any Luna SVG instance (#luna, #dress-luna, #gl)
  function applyWardrobeToSVG(svg, outfit) {
    if (!svg || !outfit) return;
    const slots = {
      back:   svg.querySelector('.slot-back'),
      outfit: svg.querySelector('.slot-outfit'),
      neck:   svg.querySelector('.slot-neck'),
      face:   svg.querySelector('.slot-face'),
      hat:    svg.querySelector('.slot-hat'),
      prop:   svg.querySelector('.slot-prop')
    };

    const outfitItem = findItem('outfit', outfit.outfit);
    const hatItem    = findItem('hat',    outfit.hat);
    const faceItem   = findItem('face',   outfit.face);
    const neckItem   = findItem('neck',   outfit.neck);
    const propItem   = findItem('prop',   outfit.prop);

    if (slots.back)   slots.back.innerHTML   = (outfitItem && outfitItem.back) ? outfitItem.back : '';
    if (slots.outfit) slots.outfit.innerHTML = outfitItem ? outfitItem.svg : '';
    if (slots.neck)   slots.neck.innerHTML   = neckItem   ? neckItem.svg   : '';
    if (slots.face)   slots.face.innerHTML   = faceItem   ? faceItem.svg   : '';
    if (slots.hat)    slots.hat.innerHTML    = hatItem    ? hatItem.svg    : '';
    if (slots.prop)   slots.prop.innerHTML   = propItem   ? propItem.svg   : '';
  }

  // Playful style rating calculator based on equipped pieces
  const RATINGS = [
    '10/10 Natural Fluff ✨',
    '11/10 Cute Little Moon 🌙',
    '100/10 Runway Royalty 👑',
    '1000% Fashion Icon 💅',
    '∞/10 Certified Cutie Patootie 💖',
    '9999/10 Vogue Cat Cover Star 📸'
  ];

  function getStyleRating(outfit) {
    const count = ['outfit', 'hat', 'face', 'neck', 'prop'].filter(k => !!outfit[k]).length;
    return RATINGS[Math.min(count, RATINGS.length - 1)];
  }

  // Cute random acts for Strike a Pose / equipping
  const ACTS = [
    { id: 'lick',    label: 'Paw Lick',     line: '*licks paw delicately* Gotta stay spotless! 👅🐾' },
    { id: 'twirl',   label: 'Cute Twirl',   line: 'Spinning so you can see the whole outfit! ✨💃' },
    { id: 'hop',     label: 'Happy Hop',    line: 'Yay!! I love this so much! 🐾💗' },
    { id: 'strut',   label: 'Runway Pose',  line: 'Work it, Luna! Cameras over here! 📸💅' },
    { id: 'tilt',    label: 'Head Tilt',    line: 'Do I look adorable or *purr*-fect? 🐱✨' },
    { id: 'stretch', label: 'Big Stretch',  line: 'Biiiig kitty stretch! Ready for treats ☁️🐾' }
  ];

  global.LunaWardrobe = {
    CATEGORIES,
    STAGE_BACKDROPS,
    ITEMS,
    TOTAL_WEARABLES,
    ACTS,
    findItem,
    applyWardrobeToSVG,
    getStyleRating
  };
})(window);
```
