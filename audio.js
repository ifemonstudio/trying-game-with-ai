/* Midnight Train — Procedural Web Audio Engine (zero external assets) */
(function () {
  "use strict";

  var ctx = null;
  var masterGain = null;
  var rainGain = null;
  var rainSource = null;
  var noiseBuffer = null;
  var muted = false;
  var unlocked = false;
  var trainMoving = false;
  var rainLevel = 0.14;
  var rhythmTimer = null;

  function createNoiseBuffer(audioCtx) {
    var length = audioCtx.sampleRate * 2;
    var buffer = audioCtx.createBuffer(1, length, audioCtx.sampleRate);
    var data = buffer.getChannelData(0);
    var last = 0;
    for (var i = 0; i < length; i++) {
      var white = Math.random() * 2 - 1;
      last = (last + 0.04 * white) / 1.04;
      data[i] = white * 0.55 + last * 1.1;
    }
    return buffer;
  }

  function startRainLoop() {
    if (!ctx || !noiseBuffer || rainSource) return;
    try {
      var src = ctx.createBufferSource();
      src.buffer = noiseBuffer;
      src.loop = true;

      var band = ctx.createBiquadFilter();
      band.type = "bandpass";
      band.frequency.value = 1050;
      band.Q.value = 0.7;

      var low = ctx.createBiquadFilter();
      low.type = "lowpass";
      low.frequency.value = 2600;

      var gain = ctx.createGain();
      gain.gain.value = rainLevel;

      src.connect(band);
      band.connect(low);
      low.connect(gain);
      gain.connect(masterGain);
      src.start();

      rainSource = src;
      rainGain = gain;
    } catch (e) {
      // Ignore audio errors in restricted environments
    }
  }

  function playRailClack(offsetSec, strength) {
    if (!ctx || !noiseBuffer || !masterGain || muted || !trainMoving) return;
    try {
      var now = ctx.currentTime + offsetSec;

      // Subtle low thump
      var osc = ctx.createOscillator();
      var oscGain = ctx.createGain();
      osc.type = "triangle";
      osc.frequency.setValueAtTime(66, now);
      osc.frequency.exponentialRampToValueAtTime(34, now + 0.09);
      oscGain.gain.setValueAtTime(0.001, now);
      oscGain.gain.linearRampToValueAtTime(0.09 * strength, now + 0.01);
      oscGain.gain.exponentialRampToValueAtTime(0.001, now + 0.11);
      osc.connect(oscGain);
      oscGain.connect(masterGain);
      osc.start(now);
      osc.stop(now + 0.13);

      // Metallic rail click
      var clack = ctx.createBufferSource();
      clack.buffer = noiseBuffer;
      var filter = ctx.createBiquadFilter();
      filter.type = "bandpass";
      filter.frequency.value = 460 + Math.random() * 110;
      filter.Q.value = 1.6;
      var cGain = ctx.createGain();
      cGain.gain.setValueAtTime(0.001, now);
      cGain.gain.linearRampToValueAtTime(0.06 * strength, now + 0.006);
      cGain.gain.exponentialRampToValueAtTime(0.001, now + 0.06);
      clack.connect(filter);
      filter.connect(cGain);
      cGain.connect(masterGain);
      clack.start(now);
      clack.stop(now + 0.08);
    } catch (e) {}
  }

  function scheduleTrainBeat() {
    if (!trainMoving || muted || !ctx || ctx.state !== "running") return;
    playRailClack(0.0, 0.9);
    playRailClack(0.18, 0.65);
    playRailClack(0.56, 0.78);
    playRailClack(0.74, 0.55);
  }

  function ensureRhythmTimer() {
    if (rhythmTimer) return;
    rhythmTimer = setInterval(scheduleTrainBeat, 1450);
  }

  function unlock() {
    try {
      var AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return;
      if (!ctx) {
        ctx = new AudioCtx();
        masterGain = ctx.createGain();
        masterGain.gain.value = muted ? 0 : 0.72;
        masterGain.connect(ctx.destination);
        noiseBuffer = createNoiseBuffer(ctx);
      }
      if (ctx.state === "suspended") {
        ctx.resume().catch(function () {});
      }
      if (!unlocked) {
        unlocked = true;
        startRainLoop();
        ensureRhythmTimer();
      }
    } catch (e) {}
  }

  function setMuted(value) {
    muted = !!value;
    if (masterGain && ctx) {
      try {
        masterGain.gain.setTargetAtTime(muted ? 0 : 0.72, ctx.currentTime, 0.05);
      } catch (e) {}
    }
    return muted;
  }

  function toggleMute() {
    return setMuted(!muted);
  }

  function setTrainMoving(moving) {
    trainMoving = !!moving;
  }

  function setRainIntensity(level) {
    rainLevel = Math.max(0.02, Math.min(0.28, level));
    if (rainGain && ctx) {
      try {
        rainGain.gain.setTargetAtTime(rainLevel, ctx.currentTime, 0.25);
      } catch (e) {}
    }
  }

  function playClick() {
    if (!ctx || !masterGain || muted) return;
    try {
      var now = ctx.currentTime;
      var osc = ctx.createOscillator();
      var g = ctx.createGain();
      osc.type = "triangle";
      osc.frequency.setValueAtTime(520, now);
      osc.frequency.exponentialRampToValueAtTime(210, now + 0.045);
      g.gain.setValueAtTime(0.08, now);
      g.gain.exponentialRampToValueAtTime(0.001, now + 0.05);
      osc.connect(g);
      g.connect(masterGain);
      osc.start(now);
      osc.stop(now + 0.06);
    } catch (e) {}
  }

  function playClue() {
    if (!ctx || !masterGain || muted) return;
    try {
      var notes = [587.33, 698.46, 880.0]; // D5, F5, A5 minor chime
      var now = ctx.currentTime;
      notes.forEach(function (freq, idx) {
        var t = now + idx * 0.095;
        var osc = ctx.createOscillator();
        var g = ctx.createGain();
        osc.type = idx === 2 ? "sine" : "triangle";
        osc.frequency.setValueAtTime(freq, t);
        g.gain.setValueAtTime(0.001, t);
        g.gain.linearRampToValueAtTime(0.11, t + 0.02);
        g.gain.exponentialRampToValueAtTime(0.001, t + 0.72);
        osc.connect(g);
        g.connect(masterGain);
        osc.start(t);
        osc.stop(t + 0.78);
      });
    } catch (e) {}
  }

  function playBlackout() {
    if (!ctx || !masterGain || muted) return;
    try {
      var now = ctx.currentTime;
      // Electric buzz drop
      var osc = ctx.createOscillator();
      var g = ctx.createGain();
      osc.type = "sawtooth";
      osc.frequency.setValueAtTime(160, now);
      osc.frequency.exponentialRampToValueAtTime(28, now + 0.55);
      g.gain.setValueAtTime(0.16, now);
      g.gain.exponentialRampToValueAtTime(0.001, now + 0.6);

      var lp = ctx.createBiquadFilter();
      lp.type = "lowpass";
      lp.frequency.setValueAtTime(900, now);
      lp.frequency.exponentialRampToValueAtTime(120, now + 0.55);

      osc.connect(lp);
      lp.connect(g);
      g.connect(masterGain);
      osc.start(now);
      osc.stop(now + 0.62);

      // Fuse pop
      if (noiseBuffer) {
        var pop = ctx.createBufferSource();
        pop.buffer = noiseBuffer;
        var pg = ctx.createGain();
        pg.gain.setValueAtTime(0.24, now);
        pg.gain.exponentialRampToValueAtTime(0.001, now + 0.14);
        pop.connect(pg);
        pg.connect(masterGain);
        pop.start(now);
        pop.stop(now + 0.16);
      }
    } catch (e) {}
  }

  function playError() {
    if (!ctx || !masterGain || muted) return;
    try {
      var now = ctx.currentTime;
      [185, 146.8].forEach(function (freq, idx) {
        var t = now + idx * 0.14;
        var osc = ctx.createOscillator();
        var g = ctx.createGain();
        osc.type = "triangle";
        osc.frequency.setValueAtTime(freq, t);
        g.gain.setValueAtTime(0.001, t);
        g.gain.linearRampToValueAtTime(0.11, t + 0.015);
        g.gain.exponentialRampToValueAtTime(0.001, t + 0.2);
        osc.connect(g);
        g.connect(masterGain);
        osc.start(t);
        osc.stop(t + 0.22);
      });
    } catch (e) {}
  }

  function playUnlock() {
    if (!ctx || !masterGain || muted) return;
    try {
      var now = ctx.currentTime;
      // Latch clicks
      [0, 0.12].forEach(function (dt) {
        var osc = ctx.createOscillator();
        var g = ctx.createGain();
        osc.type = "square";
        osc.frequency.setValueAtTime(340, now + dt);
        osc.frequency.exponentialRampToValueAtTime(140, now + dt + 0.04);
        g.gain.setValueAtTime(0.06, now + dt);
        g.gain.exponentialRampToValueAtTime(0.001, now + dt + 0.05);
        osc.connect(g);
        g.connect(masterGain);
        osc.start(now + dt);
        osc.stop(now + dt + 0.06);
      });
      // Brass reveal chord
      [293.66, 369.99, 440.0].forEach(function (freq) {
        var osc = ctx.createOscillator();
        var g = ctx.createGain();
        osc.type = "triangle";
        osc.frequency.setValueAtTime(freq, now + 0.22);
        g.gain.setValueAtTime(0.001, now + 0.22);
        g.gain.linearRampToValueAtTime(0.09, now + 0.27);
        g.gain.exponentialRampToValueAtTime(0.001, now + 0.95);
        osc.connect(g);
        g.connect(masterGain);
        osc.start(now + 0.22);
        osc.stop(now + 1.0);
      });
    } catch (e) {}
  }

  function playReveal() {
    if (!ctx || !masterGain || muted) return;
    try {
      var now = ctx.currentTime;
      [146.83, 174.61, 220.0, 277.18].forEach(function (freq, i) {
        var osc = ctx.createOscillator();
        var g = ctx.createGain();
        osc.type = i === 0 ? "triangle" : "sine";
        osc.frequency.setValueAtTime(freq, now);
        g.gain.setValueAtTime(0.001, now);
        g.gain.linearRampToValueAtTime(0.08, now + 0.08);
        g.gain.exponentialRampToValueAtTime(0.001, now + 1.25);
        osc.connect(g);
        g.connect(masterGain);
        osc.start(now);
        osc.stop(now + 1.3);
      });
    } catch (e) {}
  }

  window.MidnightAudio = {
    unlock: unlock,
    setMuted: setMuted,
    toggleMute: toggleMute,
    isMuted: function () { return muted; },
    setTrainMoving: setTrainMoving,
    setRainIntensity: setRainIntensity,
    playClick: playClick,
    playClue: playClue,
    playBlackout: playBlackout,
    playError: playError,
    playUnlock: playUnlock,
    playReveal: playReveal
  };
})();
