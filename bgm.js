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
    // An explicit user opt-out must win over a pending post-song resume.
    resumeBgmAfterSong = false;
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
      resumeBgmAfterSong = false;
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
