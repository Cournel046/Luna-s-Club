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
      cancelCandleBlowSequence();
      swipingCandles = false;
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
        if (Rig && Rig.unmount) Rig.unmount(catchState.L);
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
    if (old) {
      if (Rig && Rig.unmount) Rig.unmount(old);
      old.remove();
    }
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
  let candleBlowTimers = [];
  let candleBlowSequenceToken = 0;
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

  function cancelCandleBlowSequence() {
    candleBlowSequenceToken++;
    candleBlowTimers.forEach(id => clearTimeout(id));
    candleBlowTimers = [];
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
    cancelCandleBlowSequence();
    swipingCandles = false;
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
  window.addEventListener('pointercancel', () => { swipingCandles = false; });
  window.addEventListener('blur', () => { swipingCandles = false; });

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
    cancelCandleBlowSequence();
    const sequenceToken = candleBlowSequenceToken;
    const candles = $$('.cd:not(.off)', cn);
    candles.forEach((b, i) => {
      const timerId = setTimeout(() => {
        if (sequenceToken !== candleBlowSequenceToken || state.route !== 'cake') return;
        snuffCandle(b);
        if (i === candles.length - 1) candleBlowTimers = [];
      }, i * 85);
      candleBlowTimers.push(timerId);
    });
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
