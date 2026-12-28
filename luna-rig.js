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
        if (!rig.svg.isConnected) {
          // Detached SVGs should never remain strongly referenced by the rig map.
          clearTimeline(rig);
          rigs.delete(rig.svg);
          return;
        }
        // Skip hidden parent views via getBoundingClientRect width check (works properly on SVGElement!)
        const r = rig.svg.getBoundingClientRect();
        if (r.width === 0) return;
        renderRig(rig, dt);
      });
      requestAnimationFrame(tick);
    }
    requestAnimationFrame(tick);
  }

  function unmount(svg) {
    if (!svg) return false;
    const rig = rigs.get(svg);
    if (!rig) return false;
    clearTimeline(rig);
    rig.busy = false;
    rig.sleeping = false;
    rigs.delete(svg);
    svg.classList.remove('sleeping');
    return true;
  }

  function mount(svg) {
    if (!svg) return null;
    // Re-mounting an existing SVG must not leave its previous timers/rig alive.
    unmount(svg);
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
    unmount,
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
