// Screenshot mode for Gobble Dash: one job, staging exact scenes.
// ?shot=title|play|kitchen|end&seed=N renders one frozen frame of the
// real game, so the screenshots are the game's own code, not a mock.
// The game is stepped forward a fixed number of ticks with a seeded
// RNG, then drawn once; document.title becomes 'shot-ready'.
window.GD = window.GD || {};
(function (GD) {
  'use strict';

  var C = GD.Config;

  function params() {
    var out = {};
    var q = window.location.search.replace(/^\?/, '');
    if (!q) return out;
    var parts = q.split('&');
    for (var i = 0; i < parts.length; i++) {
      var kv = parts[i].split('=');
      out[decodeURIComponent(kv[0])] = decodeURIComponent(kv[1] || '');
    }
    return out;
  }

  // Build a play state at a chosen distance, then step it forward so the
  // turkey is mid-action with hazards and pickups on screen.
  function stagePlayState(game, metres, steps, midJump) {
    var s = game.state;
    var rng = GD.makeRng(game.seed);
    s.field = GD.Obstacles.create(rng);
    s.distancePx = metres * C.pxPerMetre;
    s.metres = metres;
    s.stage = GD.Stages.at(metres);
    s.turkey = GD.Turkey.create();
    s.farmer = GD.Farmer.create();
    s.farmer.gap = 150;
    s.score = Math.floor(metres) * 10 + 1450;
    s.corn = 12;
    s.pies = 2;
    s.mode = 'play';
    s.time = 4.2;
    // Step the world forward so obstacles and corn populate the screen.
    var dt = 1 / 60;
    for (var i = 0; i < steps; i++) {
      var speed = game.speed();
      GD.Obstacles.update(s.field, dt, speed, s.distancePx, GD.Stages.idAt(s.metres));
      s.distancePx += speed * dt;
      s.metres = s.distancePx / C.pxPerMetre;
      s.time += dt;
    }
    if (midJump) {
      // Freeze the turkey at the top of a jump over the nearest obstacle.
      s.turkey.y = C.groundY - 150;
      s.turkey.vy = -120;
      s.turkey.grounded = false;
      s.turkey.runCycle = 1.2;
    }
    return s;
  }

  // Run one shot. Returns true when a shot was staged.
  function runShot(game, canvas, ctx) {
    var p = params();
    if (!p.shot) return false;
    var seed = parseInt(p.seed || '1', 10) || 1;
    game.seed = seed;
    var s = game.state;
    s.time = 4.2;
    s.best = 2450;
    s.muted = true;
    if (p.shot === 'title') {
      s.mode = 'title';
    } else if (p.shot === 'play') {
      stagePlayState(game, 320, 150, true);
      s.banner = '';
      s.bannerTimer = 0;
    } else if (p.shot === 'kitchen') {
      stagePlayState(game, 760, 170, false);
      s.score = 9120;
      s.corn = 31;
      s.pies = 5;
      s.banner = 'STAGE 3 — THE KITCHEN';
      s.bannerTimer = 1;
    } else if (p.shot === 'end') {
      s.mode = 'escaped';
      s.score = 12840;
      s.metres = 1000;
      s.corn = 38;
      s.pies = 6;
      s.turkey = GD.Turkey.create();
      s.farmer = GD.Farmer.create();
    } else {
      return false;
    }
    GD.Render.draw(ctx, s);
    document.title = 'shot-ready';
    return true;
  }

  GD.Shots = { run: runShot };
})(window.GD);
