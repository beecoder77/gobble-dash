// Keyboard, mouse and touch input for Gobble Dash.
// One job: turn raw events into game actions. The game loop asks
// this module what the player did this frame; it never reads the DOM.
window.GD = window.GD || {};
(function (GD) {
  'use strict';

  var keysDown = {};
  var pressed = {};   // keys pressed since the last consume
  var clicks = [];    // {x, y} canvas clicks since the last consume

  var JUMP_KEYS = ['Space', 'ArrowUp', 'KeyW'];
  var SLIDE_KEYS = ['ArrowDown', 'KeyS'];
  var PAUSE_KEYS = ['KeyP', 'Escape'];
  var MUTE_KEYS = ['KeyM'];
  var RESTART_KEYS = ['KeyR', 'Enter'];

  function isJumpKey(code) { return JUMP_KEYS.indexOf(code) !== -1; }
  function isSlideKey(code) { return SLIDE_KEYS.indexOf(code) !== -1; }

  function onKeyDown(e) {
    if (isJumpKey(e.code) || isSlideKey(e.code) || e.code === 'Space') {
      e.preventDefault();
    }
    if (!e.repeat) pressed[e.code] = true;
    keysDown[e.code] = true;
  }
  function onKeyUp(e) { keysDown[e.code] = false; }
  function onBlur() {
    keysDown = {};
    pressed = {};
  }

  function canvasPos(canvas, clientX, clientY) {
    var rect = canvas.getBoundingClientRect();
    return {
      x: (clientX - rect.left) * (GD.Config.width / rect.width),
      y: (clientY - rect.top) * (GD.Config.height / rect.height),
    };
  }

  var Input = {
    attach: function (canvas) {
      window.addEventListener('keydown', onKeyDown);
      window.addEventListener('keyup', onKeyUp);
      window.addEventListener('blur', onBlur);
      canvas.addEventListener('mousedown', function (e) {
        clicks.push(canvasPos(canvas, e.clientX, e.clientY));
      });
      canvas.addEventListener('touchstart', function (e) {
        e.preventDefault();
        var t = e.changedTouches[0];
        clicks.push(canvasPos(canvas, t.clientX, t.clientY));
      }, { passive: false });
    },
    // Held-down state (for slides).
    jumpHeld: function () {
      return JUMP_KEYS.some(function (c) { return keysDown[c]; });
    },
    slideHeld: function () {
      return SLIDE_KEYS.some(function (c) { return keysDown[c]; });
    },
    // Edge-triggered actions; each is true once, then consumed.
    jumpPressed: function () {
      return JUMP_KEYS.some(function (c) { return !!pressed[c]; });
    },
    slidePressed: function () {
      return SLIDE_KEYS.some(function (c) { return !!pressed[c]; });
    },
    pausePressed: function () {
      return PAUSE_KEYS.some(function (c) { return !!pressed[c]; });
    },
    mutePressed: function () {
      return MUTE_KEYS.some(function (c) { return !!pressed[c]; });
    },
    restartPressed: function () {
      return RESTART_KEYS.some(function (c) { return !!pressed[c]; });
    },
    anyPressed: function () {
      for (var k in pressed) { if (pressed[k]) return true; }
      return clicks.length > 0;
    },
    // Clicks since the last call, as canvas coordinates.
    takeClicks: function () {
      var out = clicks;
      clicks = [];
      return out;
    },
    // Call once per frame, after the game has read the edges.
    endFrame: function () { pressed = {}; },
    // Which button rect (if any) a click landed in.
    hitButton: function (click, rect) {
      return click.x >= rect.x && click.x <= rect.x + rect.w &&
        click.y >= rect.y && click.y <= rect.y + rect.h;
    },
  };

  GD.Input = Input;
})(window.GD);
