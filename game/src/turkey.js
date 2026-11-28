// The turkey: one job, the player's body and motion.
// Jump with a coyote window and a jump buffer so the controls feel
// fair; slide under the hanging knives; a hit costs a heart and a
// short blink of invulnerability.
window.GD = window.GD || {};
(function (GD) {
  'use strict';

  var C = GD.Config;

  function createTurkey() {
    return {
      y: C.groundY,          // feet position (screen space)
      vy: 0,
      grounded: true,
      sliding: false,
      slideTimer: 0,
      coyoteTimer: 0,
      jumpBufferTimer: 0,
      invulnerableTimer: 0,
      runCycle: 0,           // leg animation phase
      hearts: C.startLives,
    };
  }

  // Standing hitbox; sliding flattens it so the hanging knife passes.
  function hitbox(t) {
    if (t.sliding) return { x: C.turkeyX - 34, y: t.y - 42, w: 76, h: 42 };
    return { x: C.turkeyX - 30, y: t.y - 78, w: 66, h: 78 };
  }

  function update(t, dt, input, speed) {
    if (input.jumpPressed()) t.jumpBufferTimer = C.jumpBufferSeconds;
    else t.jumpBufferTimer = Math.max(0, t.jumpBufferTimer - dt);

    if (t.grounded) t.coyoteTimer = C.coyoteSeconds;
    else t.coyoteTimer = Math.max(0, t.coyoteTimer - dt);

    // Jump: buffered press + coyote time.
    if (t.jumpBufferTimer > 0 && t.coyoteTimer > 0) {
      t.vy = C.jumpVelocity;
      t.grounded = false;
      t.sliding = false;
      t.slideTimer = 0;
      t.jumpBufferTimer = 0;
      t.coyoteTimer = 0;
      GD.Audio.jump();
    }

    // Slide: only on the ground, for a fixed beat.
    if (input.slidePressed() && t.grounded && !t.sliding) {
      t.sliding = true;
      t.slideTimer = C.slideSeconds;
    }
    if (t.sliding) {
      t.slideTimer -= dt;
      if (t.slideTimer <= 0 || !t.grounded) t.sliding = false;
    }
    // Holding slide re-triggers it while grounded.
    if (input.slideHeld() && t.grounded && !t.sliding) {
      t.sliding = true;
      t.slideTimer = C.slideSeconds;
    }

    // Gravity and landing.
    t.vy += C.gravity * dt;
    t.y += t.vy * dt;
    if (t.y >= C.groundY) {
      t.y = C.groundY;
      t.vy = 0;
      t.grounded = true;
    } else {
      t.grounded = false;
    }

    t.runCycle += dt * (speed / 38);
    t.invulnerableTimer = Math.max(0, t.invulnerableTimer - dt);
  }

  // A hit: lose a heart, blink invulnerable, stagger the run.
  function hurt(t) {
    if (t.invulnerableTimer > 0) return false;
    t.hearts -= 1;
    t.invulnerableTimer = C.invulnerableSeconds;
    GD.Audio.hit();
    return true;
  }

  function heal(t) {
    if (t.hearts < C.maxLives) t.hearts += 1;
  }

  GD.Turkey = {
    create: createTurkey,
    hitbox: hitbox,
    update: update,
    hurt: hurt,
    heal: heal,
  };
})(window.GD);
