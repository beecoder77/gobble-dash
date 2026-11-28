// The farmer: one job, the chase behind the turkey.
// He never runs at a fixed speed — he is a gap. Corn pushes him back,
// a hit lets him close in, and when the gap runs out, dinner is served.
window.GD = window.GD || {};
(function (GD) {
  'use strict';

  var C = GD.Config;

  function createFarmer() {
    return {
      gap: C.farmerGapStart,   // px behind the turkey
      runCycle: 0,
      reaching: false,         // arm outstretched when very close
      caught: false,
    };
  }

  function update(f, dt, events) {
    // Corn and pie push him back; a hit lets him lunge forward.
    if (events.corn) f.gap = Math.min(C.farmerGapMax, f.gap + C.cornGapBonus);
    if (events.pie) f.gap = Math.min(C.farmerGapMax, f.gap + C.pieGapBonus);
    if (events.hit) f.gap = Math.max(0, f.gap - C.farmerCloseOnHit);
    // He tires a little when nothing goes wrong for the turkey.
    f.gap = Math.min(C.farmerGapMax, f.gap + C.farmerRecoverPerSecond * dt);
    f.runCycle += dt * 9;
    f.reaching = f.gap < C.farmerWarnGap;
    if (f.gap <= 0) f.caught = true;
  }

  // Screen x of the farmer's chest, from the turkey's x and the gap.
  function screenX(f, turkeyX) {
    return turkeyX - f.gap;
  }

  // 0..1: how close the danger is (1 = caught).
  function danger(f) {
    return 1 - f.gap / C.farmerGapMax;
  }

  GD.Farmer = {
    create: createFarmer,
    update: update,
    screenX: screenX,
    danger: danger,
  };
})(window.GD);
