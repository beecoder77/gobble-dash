// Obstacles and pickups for Gobble Dash: one job, the things in the way.
// Spawning is seeded and distance-driven; collisions are forgiving
// AABBs (a few pixels shaved off each side so a graze never feels unfair).
window.GD = window.GD || {};
(function (GD) {
  'use strict';

  var C = GD.Config;

  // Obstacle kinds: what they are, how big, and how the turkey beats them.
  var KINDS = {
    hay:      { w: 74, h: 58,  beat: 'jump', score: 0 },
    fence:    { w: 52, h: 92,  beat: 'jump', score: 0 },
    oven:     { w: 116, h: 112, beat: 'jump', score: 0 },
    stuckKnife: { w: 46, h: 84, beat: 'jump', score: 0 },
    hangKnife: { w: 40, h: 250, beat: 'slide', top: true, score: 0 },
  };

  function createField(rng) {
    return {
      rng: rng,
      obstacles: [],   // {kind, x, passed}
      pickups: [],     // {kind, x, y, taken}
      nextSpawnAt: 420, // distance (px of travel) of the next obstacle
      nextFeatherAt: 9000,
    };
  }

  function stageKinds(stageId) {
    if (stageId === 'farmyard') return ['hay', 'fence', 'hay', 'fence'];
    if (stageId === 'barn') return ['hay', 'fence', 'hangKnife', 'hay', 'hangKnife'];
    return ['oven', 'stuckKnife', 'hangKnife', 'oven', 'fence', 'stuckKnife'];
  }

  // Spawn obstacles and pickups ahead of the turkey as distance grows.
  function update(field, dt, speed, distancePx, stageId) {
    var rng = field.rng;
    // Move everything left with the world.
    var move = speed * dt;
    var i, o;
    for (i = field.obstacles.length - 1; i >= 0; i--) {
      o = field.obstacles[i];
      o.x -= move;
      if (o.x < -200) field.obstacles.splice(i, 1);
    }
    for (i = field.pickups.length - 1; i >= 0; i--) {
      var p = field.pickups[i];
      p.x -= move;
      if (p.x < -100 || p.taken) field.pickups.splice(i, 1);
    }
    // Spawn the next obstacle once the turkey has travelled far enough.
    while (distancePx >= field.nextSpawnAt) {
      var kinds = stageKinds(stageId);
      var kind = rng.pick(kinds);
      var def = KINDS[kind];
      field.obstacles.push({
        kind: kind,
        x: C.width + 120 + rng.range(0, 140),
        passed: false,
      });
      // Sometimes a line of corn leads into (or out of) the obstacle.
      if (rng.chance(0.62)) {
        var baseX = C.width + 200 + rng.range(0, 260);
        var n = rng.int(3, 5);
        var arc = kind === 'hay' || kind === 'fence' || kind === 'oven' || kind === 'stuckKnife';
        for (var c = 0; c < n; c++) {
          field.pickups.push({
            kind: 'corn',
            x: baseX + c * 46,
            y: arc ? C.groundY - 150 - Math.sin((c / (n - 1)) * Math.PI) * 70 : C.groundY - 46,
            taken: false,
          });
        }
      }
      // A rare pie, floating high enough to be worth the jump.
      if (rng.chance(0.22)) {
        field.pickups.push({
          kind: 'pie',
          x: C.width + 320 + rng.range(0, 200),
          y: C.groundY - 190,
          taken: false,
        });
      }
      // A golden feather, rarely, far ahead.
      if (distancePx >= field.nextFeatherAt) {
        field.pickups.push({
          kind: 'feather',
          x: C.width + 200,
          y: C.groundY - 170,
          taken: false,
        });
        field.nextFeatherAt = distancePx + rng.range(9000, 14000);
      }
      var gap = rng.range(C.obstacleGapMin, C.obstacleGapMax);
      field.nextSpawnAt = distancePx + gap + def.w;
    }
  }

  function obstacleBox(o) {
    var def = KINDS[o.kind];
    if (o.kind === 'hangKnife') {
      // The blade dangles low enough to catch a standing turkey's head
      // (top at groundY-78) but clears a sliding one (top at groundY-42):
      // it spans groundY-130 to groundY-55.
      return { x: o.x - def.w / 2 + 8, y: C.groundY - 130, w: def.w - 16, h: 75 };
    }
    return {
      x: o.x - def.w / 2 + 7,
      y: C.groundY - def.h + 6,
      w: def.w - 14,
      h: def.h - 6,
    };
  }

  function pickupBox(p) {
    return { x: p.x - 22, y: p.y - 22, w: 44, h: 44 };
  }

  function overlaps(a, b) {
    return a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y;
  }

  // Check collisions against the turkey. Returns {hit, corn, pie, feather}.
  function collide(field, turkeyBox) {
    var result = { hit: false, corn: 0, pie: 0, feather: 0 };
    var i, o;
    for (i = 0; i < field.obstacles.length; i++) {
      o = field.obstacles[i];
      if (!o.passed && overlaps(turkeyBox, obstacleBox(o))) {
        result.hit = true;
        o.passed = true; // one hit per obstacle
      }
      if (!o.passed && o.x + KINDS[o.kind].w / 2 < C.turkeyX - 40) o.passed = true;
    }
    for (i = 0; i < field.pickups.length; i++) {
      var p = field.pickups[i];
      if (!p.taken && overlaps(turkeyBox, pickupBox(p))) {
        p.taken = true;
        if (p.kind === 'corn') result.corn += 1;
        else if (p.kind === 'pie') result.pie += 1;
        else if (p.kind === 'feather') result.feather += 1;
      }
    }
    return result;
  }

  GD.Obstacles = {
    kinds: KINDS,
    create: createField,
    update: update,
    collide: collide,
    obstacleBox: obstacleBox,
  };
})(window.GD);
