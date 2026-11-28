// Synthesised sound for Gobble Dash: one job, no audio files.
// Every effect is built from oscillators and noise at run time, so the
// game ships no sound assets and stays silent until the player acts.
window.GD = window.GD || {};
(function (GD) {
  'use strict';

  var ctx = null;
  var muted = false;

  function ensureCtx() {
    if (ctx) return ctx;
    try {
      var AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return null;
      ctx = new AC();
    } catch (e) {
      ctx = null;
    }
    return ctx;
  }

  // A single tone: frequency slide from f0 to f1 over `dur` seconds.
  function tone(f0, f1, dur, type, vol, when) {
    if (muted) return;
    var ac = ensureCtx();
    if (!ac) return;
    try {
      var t0 = ac.currentTime + (when || 0);
      var osc = ac.createOscillator();
      var gain = ac.createGain();
      osc.type = type || 'sine';
      osc.frequency.setValueAtTime(f0, t0);
      osc.frequency.exponentialRampToValueAtTime(Math.max(1, f1), t0 + dur);
      gain.gain.setValueAtTime(vol || 0.15, t0);
      gain.gain.exponentialRampToValueAtTime(0.001, t0 + dur);
      osc.connect(gain);
      gain.connect(ac.destination);
      osc.start(t0);
      osc.stop(t0 + dur + 0.02);
    } catch (e) { /* sound is decoration; never break the game */ }
  }

  // A short burst of filtered noise (thuds and rustles).
  function noise(dur, vol, freq, when) {
    if (muted) return;
    var ac = ensureCtx();
    if (!ac) return;
    try {
      var t0 = ac.currentTime + (when || 0);
      var len = Math.max(1, Math.floor(ac.sampleRate * dur));
      var buf = ac.createBuffer(1, len, ac.sampleRate);
      var data = buf.getChannelData(0);
      for (var i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
      var src = ac.createBufferSource();
      src.buffer = buf;
      var filter = ac.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.value = freq || 800;
      var gain = ac.createGain();
      gain.gain.setValueAtTime(vol || 0.2, t0);
      gain.gain.exponentialRampToValueAtTime(0.001, t0 + dur);
      src.connect(filter);
      filter.connect(gain);
      gain.connect(ac.destination);
      src.start(t0);
    } catch (e) { /* sound is decoration */ }
  }

  var Audio = {
    unlock: function () { ensureCtx(); },
    toggleMute: function () {
      muted = !muted;
      return muted;
    },
    isMuted: function () { return muted; },
    // The turkey's own voice: three fast descending gobbles.
    gobble: function () {
      tone(520, 380, 0.09, 'square', 0.10, 0);
      tone(480, 340, 0.09, 'square', 0.10, 0.10);
      tone(560, 300, 0.14, 'square', 0.12, 0.20);
    },
    jump: function () { tone(280, 620, 0.16, 'sine', 0.10, 0); },
    pickup: function () {
      tone(880, 880, 0.07, 'sine', 0.12, 0);
      tone(1318, 1318, 0.10, 'sine', 0.12, 0.07);
    },
    pie: function () {
      tone(660, 660, 0.09, 'triangle', 0.14, 0);
      tone(880, 880, 0.09, 'triangle', 0.14, 0.09);
      tone(1100, 1100, 0.14, 'triangle', 0.14, 0.18);
    },
    feather: function () { tone(520, 1040, 0.22, 'sine', 0.12, 0); },
    hit: function () {
      noise(0.18, 0.25, 500, 0);
      tone(160, 60, 0.22, 'sawtooth', 0.16, 0);
    },
    caught: function () {
      tone(392, 392, 0.16, 'sawtooth', 0.12, 0);
      tone(370, 370, 0.16, 'sawtooth', 0.12, 0.16);
      tone(311, 233, 0.40, 'sawtooth', 0.14, 0.32);
    },
    escaped: function () {
      var notes = [523, 659, 784, 1046, 1318];
      for (var i = 0; i < notes.length; i++) {
        tone(notes[i], notes[i], 0.18, 'triangle', 0.13, i * 0.11);
      }
    },
    stage: function () {
      tone(784, 784, 0.10, 'triangle', 0.10, 0);
      tone(1046, 1046, 0.16, 'triangle', 0.10, 0.10);
    },
  };

  GD.Audio = Audio;
})(window.GD);
