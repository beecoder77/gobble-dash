// Gobble Dash tuning: every number that shapes how the game feels.
// One job: hold the constants. Nothing here reads input or draws.
window.GD = window.GD || {};
(function (GD) {
  'use strict';

  GD.Config = {
    // Canvas and ground.
    width: 1280,
    height: 720,
    groundY: 600,
    // The turkey stays at this screen x; the world scrolls past it.
    turkeyX: 300,
    // Distance: how many pixels make one metre, and the escape goal.
    pxPerMetre: 25,
    goalMetres: 1000,
    // Movement.
    baseSpeed: 380,          // px/s at the start line
    speedPerMetre: 0.25,     // extra px/s per metre run
    maxSpeed: 680,
    gravity: 2200,           // px/s^2
    jumpVelocity: -860,      // px/s
    coyoteSeconds: 0.10,
    jumpBufferSeconds: 0.12,
    slideSeconds: 0.45,
    // The farmer.
    farmerGapStart: 280,     // px behind the turkey
    farmerGapMax: 300,
    farmerRecoverPerSecond: 8,
    farmerCloseOnHit: 100,   // px the farmer gains when the turkey is hit
    farmerWarnGap: 70,       // below this the screen flashes RUN!
    cornGapBonus: 18,
    pieGapBonus: 30,
    // Lives and scoring.
    startLives: 3,
    maxLives: 3,
    cornScore: 100,
    pieScore: 250,
    featherScore: 150,
    stageBonus: 500,
    invulnerableSeconds: 1.2,
    // Spawning: gap between obstacles in px, shrinking as speed rises.
    obstacleGapMin: 300,
    obstacleGapMax: 560,
    // Stages: [end metre, id]. The kitchen is the last stretch.
    stages: [
      { endMetre: 350, id: 'farmyard' },
      { endMetre: 700, id: 'barn' },
      { endMetre: 1000, id: 'kitchen' },
    ],
  };
})(window.GD);
