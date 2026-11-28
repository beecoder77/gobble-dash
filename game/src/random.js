// Seeded randomness for Gobble Dash: one job, deterministic dice.
// The same seed always deals the same farm, so screenshot mode can
// stage an exact scene and a replay can be checked by hand.
window.GD = window.GD || {};
(function (GD) {
  'use strict';

  // mulberry32: small, fast, good enough for a farm full of knives.
  function mulberry32(seed) {
    var a = seed >>> 0;
    return function () {
      a |= 0;
      a = (a + 0x6D2B79F5) | 0;
      var t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  function makeRng(seed) {
    var next = mulberry32(seed);
    return {
      next: next,
      // Float in [min, max).
      range: function (min, max) { return min + next() * (max - min); },
      // Integer in [min, max] inclusive.
      int: function (min, max) { return min + Math.floor(next() * (max - min + 1)); },
      // Pick one item from an array.
      pick: function (items) { return items[Math.floor(next() * items.length)]; },
      // True with probability p.
      chance: function (p) { return next() < p; },
    };
  }

  GD.makeRng = makeRng;
})(window.GD);
