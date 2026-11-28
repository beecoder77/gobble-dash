// Gobble Dash: the game loop and state machine.
// One job: own the run. Title -> play -> paused / caught / escaped,
// wiring input, physics, the farmer, the field and the renderer.
// The game exposes window.__gd (state + controls) so a playtest can
// drive it without a human at the keyboard.
window.GD = window.GD || {};
(function (GD) {
  'use strict';

  var C = GD.Config;

  function freshState() {
    return {
      mode: 'title',        // title | play | paused | caught | escaped
      time: 0,
      seed: 1,
      distancePx: 0,
      metres: 0,
      score: 0,
      distRemainder: 0, // fractional distance-score not yet banked into score
      corn: 0,
      pies: 0,
      turkey: GD.Turkey.create(),
      farmer: GD.Farmer.create(),
      field: GD.Obstacles.create(GD.makeRng(1)),
      stage: GD.Stages.at(0),
      stageIndex: 0,
      banner: '',
      bannerTimer: 0,
      shake: 0,
      best: 0,
      muted: false,
    };
  }

  function loadBest() {
    try {
      var v = window.localStorage.getItem('gobble-dash-best');
      return v ? parseInt(v, 10) || 0 : 0;
    } catch (e) {
      return 0;
    }
  }

  function saveBest(v) {
    try {
      window.localStorage.setItem('gobble-dash-best', String(v));
    } catch (e) { /* storage is a nicety, never a failure */ }
  }

  function currentSpeed(s) {
    return Math.min(C.maxSpeed, C.baseSpeed + s.metres * C.speedPerMetre);
  }

  function startRun(game) {
    var s = game.state;
    var seed = (Date.now() % 2147483647) || 1;
    s.seed = seed;
    s.mode = 'play';
    s.time = 0;
    s.distancePx = 0;
    s.metres = 0;
    s.score = 0;
    s.distRemainder = 0;
    s.corn = 0;
    s.pies = 0;
    s.turkey = GD.Turkey.create();
    s.farmer = GD.Farmer.create();
    s.field = GD.Obstacles.create(GD.makeRng(seed));
    s.stage = GD.Stages.at(0);
    s.stageIndex = 0;
    s.banner = 'STAGE 1 — THE FARMYARD';
    s.bannerTimer = 2.2;
    s.shake = 0;
    GD.Audio.unlock();
    GD.Audio.gobble();
    setStatus('Running! Jump the hay, dodge the knives, reach 1000 metres.');
  }

  function endRun(game, escaped) {
    var s = game.state;
    s.mode = escaped ? 'escaped' : 'caught';
    if (s.score > s.best) {
      s.best = s.score;
      saveBest(s.best);
    }
    if (escaped) GD.Audio.escaped();
    else GD.Audio.caught();
    setStatus(escaped
      ? 'Escaped! Final score ' + s.score + '.'
      : 'Caught! Final score ' + s.score + '. Press R to run again.');
  }

  function setStatus(msg) {
    var el = document.getElementById('status');
    if (el) el.textContent = msg;
  }

  function updatePlay(game, dt) {
    var s = game.state;
    var input = GD.Input;
    s.time += dt;
    var speed = currentSpeed(s);

    // The turkey runs; the world scrolls.
    GD.Turkey.update(s.turkey, dt, input, speed);
    s.distancePx += speed * dt;
    s.metres = s.distancePx / C.pxPerMetre;

    // Stage changes bring a banner, a bonus and a new hazard set.
    var idx = GD.Stages.indexAt(s.metres);
    if (idx !== s.stageIndex) {
      s.stageIndex = idx;
      s.stage = GD.Stages.at(s.metres);
      s.banner = 'STAGE ' + (idx + 1) + ' — ' + s.stage.name;
      s.bannerTimer = 2.4;
      s.score += C.stageBonus;
      GD.Audio.stage();
    }

    // Obstacles, pickups and collisions.
    GD.Obstacles.update(s.field, dt, speed, s.distancePx, GD.Stages.idAt(s.metres));
    var box = GD.Turkey.hitbox(s.turkey);
    var hit = GD.Obstacles.collide(s.field, box);
    var events = { corn: false, pie: false, hit: false };
    if (hit.corn > 0) {
      events.corn = true;
      s.corn += hit.corn;
      s.score += hit.corn * C.cornScore;
      GD.Audio.pickup();
    }
    if (hit.pie > 0) {
      events.pie = true;
      s.pies += hit.pie;
      s.score += hit.pie * C.pieScore;
      GD.Audio.pie();
    }
    if (hit.feather > 0) {
      GD.Turkey.heal(s.turkey);
      s.score += C.featherScore;
      GD.Audio.feather();
    }
    if (hit.hit) {
      events.hit = true;
      var real = GD.Turkey.hurt(s.turkey);
      if (real) {
        s.shake = 0.6;
        if (s.turkey.hearts <= 0) {
          GD.Farmer.update(s.farmer, dt, events);
          endRun(game, false);
          return;
        }
      }
    }
    GD.Farmer.update(s.farmer, dt, events);
    if (s.farmer.caught) {
      endRun(game, false);
      return;
    }

    // Score ticks up with distance; the escape is the goal.
    // Distance accrues in a float remainder and is banked into the
    // integer score only in whole points: flooring the running total
    // every frame used to discard the ~0.25 pt/frame fraction forever,
    // so distance never contributed a single point.
    s.distRemainder += speed * dt / C.pxPerMetre;
    var banked = Math.floor(s.distRemainder);
    if (banked > 0) {
      s.score += banked;
      s.distRemainder -= banked;
    }
    s.bannerTimer = Math.max(0, s.bannerTimer - dt);
    s.shake = Math.max(0, s.shake - dt * 1.4);

    if (s.metres >= C.goalMetres) {
      s.metres = C.goalMetres;
      endRun(game, true);
    }
  }

  function handleClicks(game, clicks) {
    var s = game.state;
    var btns = GD.Render.buttons(s);
    for (var i = 0; i < clicks.length; i++) {
      var c = clicks[i];
      if (s.mode === 'title' && btns.start && GD.Input.hitButton(c, btns.start)) {
        startRun(game);
        return;
      }
      if ((s.mode === 'caught' || s.mode === 'escaped') && btns.restart &&
        GD.Input.hitButton(c, btns.restart)) {
        startRun(game);
        return;
      }
      if (s.mode === 'play' || s.mode === 'paused') {
        if (btns.mute && GD.Input.hitButton(c, btns.mute)) {
          s.muted = GD.Audio.toggleMute();
          continue;
        }
        if (btns.pause && GD.Input.hitButton(c, btns.pause)) {
          s.mode = s.mode === 'play' ? 'paused' : 'play';
          continue;
        }
      }
      // A bare click on the title or end screen also starts / restarts.
      if (s.mode === 'title') startRun(game);
      else if (s.mode === 'caught' || s.mode === 'escaped') startRun(game);
      else if (s.mode === 'play') {
        // Tapping the field jumps (touch players).
        if (c.y < C.groundY - 100) {
          // Synthesise a jump via the turkey's buffer.
          s.turkey.jumpBufferTimer = C.jumpBufferSeconds;
        }
      }
    }
  }

  function frame(game, now) {
    var s = game.state;
    var dt = Math.min(0.05, (now - game.lastNow) / 1000 || 0);
    game.lastNow = now;

    // Global keys, whatever the mode.
    if (GD.Input.mutePressed()) s.muted = GD.Audio.toggleMute();
    if (GD.Input.pausePressed() && (s.mode === 'play' || s.mode === 'paused')) {
      s.mode = s.mode === 'play' ? 'paused' : 'play';
    }

    var clicks = GD.Input.takeClicks();
    if (clicks.length > 0) handleClicks(game, clicks);

    if (s.mode === 'title') {
      s.time += dt;
      if (GD.Input.jumpPressed()) startRun(game);
    } else if (s.mode === 'play') {
      updatePlay(game, dt);
    } else if (s.mode === 'paused') {
      // Frozen world; the render still draws it.
    } else if (s.mode === 'caught' || s.mode === 'escaped') {
      s.time += dt;
      if (GD.Input.restartPressed()) startRun(game);
    }

    GD.Render.draw(game.ctx, s);
    GD.Input.endFrame();
  }

  function boot() {
    var canvas = document.getElementById('game');
    var ctx = canvas.getContext('2d');
    var game = {
      canvas: canvas,
      ctx: ctx,
      state: freshState(),
      lastNow: 0,
      speed: function () { return currentSpeed(this.state); },
    };
    game.state.best = loadBest();
    GD.Input.attach(canvas);

    // Screenshot mode renders one frozen frame and stops.
    if (GD.Shots.run(game, canvas, ctx)) return game;

    setStatus('Gobble Dash loaded. Press Space or click to start the run.');
    var loop = function (now) {
      // Never let one bad frame kill the run: log it and keep going.
      try {
        frame(game, now);
      } catch (err) {
        if (window.console && console.error) console.error(err);
      }
      window.requestAnimationFrame(loop);
    };
    window.requestAnimationFrame(loop);
    // Playtest handle: state plus the controls a scripted test needs.
    window.__gd = {
      game: game,
      state: game.state,
      start: function () { startRun(game); },
      press: function (code) {
        window.dispatchEvent(new KeyboardEvent('keydown', { code: code }));
        window.dispatchEvent(new KeyboardEvent('keyup', { code: code }));
      },
      step: function (ms) {
        var steps = Math.max(1, Math.round(ms / 16.7));
        for (var i = 0; i < steps; i++) updatePlay(game, 1 / 60);
      },
    };
    return game;
  }

  GD.Main = { boot: boot, freshState: freshState };
  window.addEventListener('DOMContentLoaded', boot);
})(window.GD);
