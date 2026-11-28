// Rendering for Gobble Dash: one job, everything the player sees.
// All art is drawn from canvas primitives — an original turkey, farmer,
// farm and kitchen in one autumn palette. No images, no fonts to fetch.
window.GD = window.GD || {};
(function (GD) {
  'use strict';

  var C = GD.Config;

  function rr(ctx, x, y, w, h, r) {
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.arcTo(x + w, y, x + w, y + h, r);
    ctx.arcTo(x + w, y + h, x, y + h, r);
    ctx.arcTo(x, y + h, x, y, r);
    ctx.arcTo(x, y, x + w, y, r);
    ctx.closePath();
  }

  function text(ctx, s, x, y, size, color, align, weight) {
    ctx.font = (weight || '700') + ' ' + size + 'px Trebuchet MS, Verdana, sans-serif';
    ctx.textAlign = align || 'left';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = color;
    ctx.fillText(s, x, y);
  }

  function outlinedText(ctx, s, x, y, size, fill, stroke, align, weight) {
    ctx.font = (weight || '900') + ' ' + size + 'px Trebuchet MS, Verdana, sans-serif';
    ctx.textAlign = align || 'left';
    ctx.textBaseline = 'middle';
    ctx.lineWidth = Math.max(2, size / 9);
    ctx.lineJoin = 'round';
    ctx.strokeStyle = stroke;
    ctx.strokeText(s, x, y);
    ctx.fillStyle = fill;
    ctx.fillText(s, x, y);
  }

  function heart(ctx, x, y, size, filled) {
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(size / 20, size / 20);
    ctx.beginPath();
    ctx.moveTo(0, 6);
    ctx.bezierCurveTo(-11, -4, -6, -12, 0, -5);
    ctx.bezierCurveTo(6, -12, 11, -4, 0, 6);
    ctx.closePath();
    ctx.fillStyle = filled ? '#e23b2e' : 'rgba(60,30,20,0.35)';
    ctx.fill();
    ctx.lineWidth = 1.5;
    ctx.strokeStyle = '#7a1f16';
    ctx.stroke();
    ctx.restore();
  }

  // ---- Backgrounds -------------------------------------------------------

  function drawSky(ctx, stage, time) {
    var g = ctx.createLinearGradient(0, 0, 0, C.groundY);
    g.addColorStop(0, stage.skyTop);
    g.addColorStop(1, stage.skyBottom);
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, C.width, C.groundY);
    // Sun.
    ctx.fillStyle = stage.sun;
    ctx.beginPath();
    ctx.arc(1080, 110, 52, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,0.35)';
    ctx.beginPath();
    ctx.arc(1080, 110, 66, 0, Math.PI * 2);
    ctx.fill();
    // Slow clouds.
    ctx.fillStyle = 'rgba(255,250,235,0.85)';
    var i, cx;
    for (i = 0; i < 4; i++) {
      cx = ((i * 340 + time * 12) % (C.width + 300)) - 150;
      cloud(ctx, cx, 90 + i * 46);
    }
  }

  function cloud(ctx, x, y) {
    ctx.beginPath();
    ctx.ellipse(x, y, 58, 20, 0, 0, Math.PI * 2);
    ctx.ellipse(x + 40, y + 6, 44, 16, 0, 0, Math.PI * 2);
    ctx.ellipse(x - 42, y + 7, 40, 14, 0, 0, Math.PI * 2);
    ctx.fill();
  }

  function drawBackdrop(ctx, stage, scroll, time) {
    if (stage.backdrop === 'farm') {
      // Distant barn silhouette and fence posts, parallax 0.3.
      ctx.fillStyle = 'rgba(122,74,40,0.55)';
      var bx = 900 - (scroll * 0.3) % 1400;
      barnShape(ctx, bx, 470, 190, 130);
      barnShape(ctx, bx + 700, 470, 150, 100);
      ctx.fillStyle = 'rgba(90,60,30,0.7)';
      var i;
      for (i = 0; i < 9; i++) {
        var fx = ((i * 160 - scroll * 0.6) % (C.width + 160));
        if (fx < -80) fx += C.width + 160;
        ctx.fillRect(fx, 540, 10, 60);
      }
      ctx.fillRect(0, 566, C.width, 8);
      // Falling autumn leaves.
      leaves(ctx, time, scroll);
    } else if (stage.backdrop === 'barn') {
      // Wooden plank wall.
      ctx.fillStyle = '#8a5f33';
      ctx.fillRect(0, 0, C.width, C.groundY);
      ctx.strokeStyle = 'rgba(60,35,15,0.5)';
      ctx.lineWidth = 3;
      var y;
      for (y = 60; y < C.groundY; y += 86) {
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(C.width, y);
        ctx.stroke();
      }
      // Hanging lanterns.
      var lx;
      for (lx = 0; lx < 4; lx++) {
        var lpx = 200 + lx * 300 - (scroll * 0.15) % 300;
        ctx.strokeStyle = '#4a2c12';
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.moveTo(lpx, 0);
        ctx.lineTo(lpx, 90);
        ctx.stroke();
        ctx.fillStyle = '#ffd98a';
        ctx.beginPath();
        ctx.ellipse(lpx, 108, 20, 26, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = 'rgba(255,217,138,0.25)';
        ctx.beginPath();
        ctx.ellipse(lpx, 108, 44, 52, 0, 0, Math.PI * 2);
        ctx.fill();
      }
      // Hay piles at the back.
      ctx.fillStyle = '#d9a83c';
      hayPile(ctx, 180 - (scroll * 0.4) % 900, 600);
      hayPile(ctx, 980 - (scroll * 0.4) % 900, 600);
    } else {
      // Kitchen: tile wall, window, hanging pots.
      ctx.fillStyle = '#e8dcc8';
      ctx.fillRect(0, 0, C.width, C.groundY);
      ctx.strokeStyle = 'rgba(120,90,60,0.35)';
      ctx.lineWidth = 2;
      var tx, ty;
      for (ty = 0; ty < C.groundY; ty += 64) {
        ctx.beginPath();
        ctx.moveTo(0, ty);
        ctx.lineTo(C.width, ty);
        ctx.stroke();
      }
      for (tx = 0; tx < C.width; tx += 64) {
        ctx.beginPath();
        ctx.moveTo(tx, 0);
        ctx.lineTo(tx, C.groundY);
        ctx.stroke();
      }
      // Window with night sky.
      ctx.fillStyle = '#2c3a5e';
      rr(ctx, 120, 90, 220, 180, 10);
      ctx.fill();
      ctx.fillStyle = '#f7e8c8';
      ctx.beginPath();
      ctx.arc(300, 150, 26, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#fff';
      ctx.fillRect(225, 175, 6, 6);
      ctx.fillRect(265, 140, 5, 5);
      ctx.fillRect(300, 220, 6, 6);
      ctx.strokeStyle = '#7a5a38';
      ctx.lineWidth = 8;
      ctx.strokeRect(120, 90, 220, 180);
      ctx.beginPath();
      ctx.moveTo(230, 90);
      ctx.lineTo(230, 270);
      ctx.moveTo(120, 180);
      ctx.lineTo(340, 180);
      ctx.stroke();
      // Hanging pots.
      var px;
      for (px = 0; px < 3; px++) {
        var potX = 760 + px * 130;
        ctx.strokeStyle = '#4a2c12';
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.moveTo(potX, 0);
        ctx.lineTo(potX, 70);
        ctx.stroke();
        ctx.fillStyle = '#5a5a66';
        ctx.beginPath();
        ctx.ellipse(potX, 108, 42, 30, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#33333c';
        ctx.beginPath();
        ctx.ellipse(potX, 96, 34, 10, 0, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  }

  function barnShape(ctx, x, y, w, h) {
    ctx.fillRect(x, y, w, h);
    ctx.beginPath();
    ctx.moveTo(x - 12, y);
    ctx.lineTo(x + w / 2, y - h * 0.55);
    ctx.lineTo(x + w + 12, y);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = 'rgba(255,220,140,0.8)';
    ctx.fillRect(x + w / 2 - 18, y + h * 0.45, 36, 50);
  }

  function hayPile(ctx, x, groundY) {
    ctx.beginPath();
    ctx.ellipse(x, groundY, 120, 46, 0, Math.PI, 0);
    ctx.fill();
    ctx.strokeStyle = 'rgba(120,80,20,0.6)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(x, groundY, 70, Math.PI * 1.15, Math.PI * 1.85);
    ctx.stroke();
  }

  function leaves(ctx, time, scroll) {
    var rng = GD.makeRng(99);
    ctx.fillStyle = '#d97a1e';
    var i;
    for (i = 0; i < 14; i++) {
      var lx = (rng.range(0, C.width) - scroll * 0.1 + time * 22 * (0.5 + rng.range(0, 1))) % (C.width + 40);
      if (lx < -20) lx += C.width + 40;
      var ly = (rng.range(0, 420) + time * 34 * (0.5 + rng.range(0, 1))) % 460;
      ctx.save();
      ctx.translate(lx, ly);
      ctx.rotate(Math.sin(time * 2 + i) * 0.8);
      ctx.fillRect(-5, -3, 10, 6);
      ctx.restore();
    }
  }

  function drawGround(ctx, stage, scroll) {
    var g = ctx.createLinearGradient(0, C.groundY, 0, C.height);
    g.addColorStop(0, stage.groundTop);
    g.addColorStop(1, stage.groundBottom);
    ctx.fillStyle = g;
    ctx.fillRect(0, C.groundY, C.width, C.height - C.groundY);
    ctx.fillStyle = stage.groundLine;
    ctx.fillRect(0, C.groundY, C.width, 6);
    // Scuff marks scrolling past.
    ctx.fillStyle = 'rgba(0,0,0,0.12)';
    var i;
    for (i = 0; i < 12; i++) {
      var sx = ((i * 173 - scroll) % (C.width + 200));
      if (sx < -100) sx += C.width + 200;
      ctx.fillRect(sx, C.groundY + 30 + (i % 4) * 20, 34, 5);
    }
    if (stage.backdrop === 'kitchen') {
      // Checkered kitchen floor.
      var cx;
      for (cx = 0; cx < C.width; cx += 80) {
        var off = Math.floor((scroll + cx) / 80) % 2;
        ctx.fillStyle = off ? 'rgba(255,255,255,0.10)' : 'rgba(0,0,0,0.10)';
        ctx.fillRect(cx, C.groundY + 6, 80, C.height - C.groundY - 6);
      }
    }
  }

  // ---- Characters ---------------------------------------------------------

  function drawTurkey(ctx, t, time, scale) {
    scale = scale || 1;
    var x = C.turkeyX;
    var y = t.y;
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(scale, scale);
    // Blink while invulnerable.
    if (t.invulnerableTimer > 0 && Math.floor(time * 12) % 2 === 0) {
      ctx.globalAlpha = 0.35;
    }
    var sliding = t.sliding;
    var airborne = !t.grounded;
    var legSwing = Math.sin(t.runCycle) * (airborne ? 0.25 : 1);
    // Tail fan.
    ctx.fillStyle = '#7a4a1e';
    var f;
    for (f = 0; f < 5; f++) {
      var ang = -2.4 + f * 0.55;
      ctx.save();
      ctx.translate(-34, -34);
      ctx.rotate(ang);
      ctx.beginPath();
      ctx.ellipse(0, -26, 11, 30, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#c96a1e';
      ctx.beginPath();
      ctx.ellipse(0, -26, 6, 20, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#7a4a1e';
      ctx.restore();
    }
    // Body.
    ctx.fillStyle = '#8a5a2e';
    ctx.beginPath();
    if (sliding) ctx.ellipse(0, -26, 52, 22, -0.12, 0, Math.PI * 2);
    else ctx.ellipse(0, -38, 46, 36, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#a9743f';
    ctx.beginPath();
    if (sliding) ctx.ellipse(6, -20, 38, 14, -0.12, 0, Math.PI * 2);
    else ctx.ellipse(8, -28, 30, 24, 0, 0, Math.PI * 2);
    ctx.fill();
    // Wing, flapping with the run.
    ctx.fillStyle = '#6e451f';
    ctx.save();
    ctx.translate(-4, -40);
    ctx.rotate(legSwing * 0.35);
    ctx.beginPath();
    ctx.ellipse(0, 0, 26, 14, -0.3, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
    // Legs.
    ctx.strokeStyle = '#e8912d';
    ctx.lineWidth = 5;
    ctx.lineCap = 'round';
    var legA = airborne ? -14 : legSwing * 16;
    var legB = airborne ? 10 : -legSwing * 16;
    ctx.beginPath();
    ctx.moveTo(-12, -8);
    ctx.lineTo(-12 + legA, 0);
    ctx.moveTo(12, -8);
    ctx.lineTo(12 + legB, 0);
    ctx.stroke();
    // Head.
    var hx = sliding ? 52 : 40;
    var hy = sliding ? -34 : -66;
    ctx.fillStyle = '#8a5a2e';
    ctx.beginPath();
    ctx.arc(hx, hy, 17, 0, Math.PI * 2);
    ctx.fill();
    // Beak.
    ctx.fillStyle = '#f2a541';
    ctx.beginPath();
    ctx.moveTo(hx + 12, hy - 3);
    ctx.lineTo(hx + 30, hy + 3);
    ctx.lineTo(hx + 12, hy + 8);
    ctx.closePath();
    ctx.fill();
    // Wattle.
    ctx.fillStyle = '#d92b1f';
    ctx.beginPath();
    ctx.ellipse(hx + 14, hy + 12, 5, 9, 0.3, 0, Math.PI * 2);
    ctx.fill();
    // Eye.
    ctx.fillStyle = '#fff';
    ctx.beginPath();
    ctx.arc(hx + 5, hy - 6, 5, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#1c1c1c';
    ctx.beginPath();
    ctx.arc(hx + 7, hy - 6, 2.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  function drawFarmer(ctx, x, f, time) {
    var y = C.groundY;
    ctx.save();
    ctx.translate(x, y);
    var swing = Math.sin(f.runCycle) * 0.5;
    // Legs.
    ctx.strokeStyle = '#2e4a7a';
    ctx.lineWidth = 9;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(-8, -58);
    ctx.lineTo(-8 + swing * 18, 0);
    ctx.moveTo(8, -58);
    ctx.lineTo(8 - swing * 18, 0);
    ctx.stroke();
    // Boots.
    ctx.fillStyle = '#4a2c12';
    ctx.fillRect(-16 + swing * 18, -10, 18, 10);
    ctx.fillRect(0 - swing * 18, -10, 18, 10);
    // Body: red shirt, blue overalls.
    ctx.fillStyle = '#b83226';
    rr(ctx, -26, -118, 52, 66, 12);
    ctx.fill();
    ctx.fillStyle = '#2e4a7a';
    ctx.fillRect(-26, -88, 52, 36);
    ctx.fillStyle = '#e8c832';
    ctx.fillRect(-26, -92, 52, 5);
    // Arms: swinging, or reaching when close.
    ctx.strokeStyle = '#b83226';
    ctx.lineWidth = 10;
    if (f.reaching) {
      ctx.beginPath();
      ctx.moveTo(20, -104);
      ctx.lineTo(58, -92);
      ctx.stroke();
      ctx.fillStyle = '#f2c89a';
      ctx.beginPath();
      ctx.arc(60, -92, 8, 0, Math.PI * 2);
      ctx.fill();
      ctx.beginPath();
      ctx.moveTo(-20, -104);
      ctx.lineTo(-34, -76);
      ctx.stroke();
    } else {
      ctx.beginPath();
      ctx.moveTo(22, -108);
      ctx.lineTo(34 + swing * 10, -72);
      ctx.moveTo(-22, -108);
      ctx.lineTo(-34 - swing * 10, -72);
      ctx.stroke();
    }
    // Head + straw hat.
    ctx.fillStyle = '#f2c89a';
    ctx.beginPath();
    ctx.arc(0, -136, 20, 0, Math.PI * 2);
    ctx.fill();
    // Moustache.
    ctx.fillStyle = '#5a3a1a';
    ctx.fillRect(-12, -128, 24, 5);
    // Eyes (angry).
    ctx.fillStyle = '#1c1c1c';
    ctx.fillRect(-10, -142, 5, 4);
    ctx.fillRect(5, -142, 5, 4);
    // Straw hat.
    ctx.fillStyle = '#e0b83c';
    ctx.beginPath();
    ctx.ellipse(0, -150, 34, 9, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.ellipse(0, -158, 20, 12, 0, Math.PI, 0);
    ctx.fill();
    ctx.restore();
  }

  // ---- Obstacles and pickups ----------------------------------------------

  function drawObstacle(ctx, o, time) {
    var def = GD.Obstacles.kinds[o.kind];
    var x = o.x;
    var gy = C.groundY;
    if (o.kind === 'hay') {
      ctx.fillStyle = '#d9a83c';
      rr(ctx, x - def.w / 2, gy - def.h, def.w, def.h, 14);
      ctx.fill();
      ctx.strokeStyle = '#a87e22';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(x, gy - def.h / 2, 16, 0, Math.PI * 1.6);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(x, gy - def.h / 2, 7, 0, Math.PI * 1.4);
      ctx.stroke();
      ctx.strokeStyle = 'rgba(120,80,20,0.7)';
      ctx.beginPath();
      ctx.moveTo(x - def.w / 2 + 6, gy - 14);
      ctx.lineTo(x + def.w / 2 - 6, gy - 14);
      ctx.stroke();
    } else if (o.kind === 'fence') {
      ctx.fillStyle = '#7a4a22';
      ctx.fillRect(x - 26, gy - 92, 12, 92);
      ctx.fillRect(x + 14, gy - 92, 12, 92);
      ctx.fillRect(x - 32, gy - 78, 64, 10);
      ctx.fillRect(x - 32, gy - 44, 64, 10);
      ctx.fillStyle = '#8a5a2e';
      ctx.beginPath();
      ctx.moveTo(x - 20, gy - 92);
      ctx.lineTo(x - 20, gy - 104);
      ctx.lineTo(x - 8, gy - 92);
      ctx.closePath();
      ctx.fill();
      ctx.beginPath();
      ctx.moveTo(x + 8, gy - 92);
      ctx.lineTo(x + 8, gy - 104);
      ctx.lineTo(x + 20, gy - 92);
      ctx.closePath();
      ctx.fill();
    } else if (o.kind === 'oven') {
      // Body.
      ctx.fillStyle = '#3a3a42';
      rr(ctx, x - 58, gy - 112, 116, 112, 8);
      ctx.fill();
      // Door window with fire.
      ctx.fillStyle = '#1c1c22';
      rr(ctx, x - 44, gy - 92, 88, 56, 6);
      ctx.fill();
      var fl = Math.sin(time * 9 + x) * 4;
      ctx.fillStyle = '#ff7a1e';
      ctx.beginPath();
      ctx.moveTo(x - 34, gy - 40);
      ctx.quadraticCurveTo(x - 20, gy - 78 + fl, x - 8, gy - 40);
      ctx.quadraticCurveTo(x + 6, gy - 66 + fl, x + 18, gy - 40);
      ctx.quadraticCurveTo(x + 30, gy - 70 + fl, x + 36, gy - 40);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = '#ffd23e';
      ctx.beginPath();
      ctx.moveTo(x - 18, gy - 40);
      ctx.quadraticCurveTo(x, gy - 62 + fl, x + 18, gy - 40);
      ctx.closePath();
      ctx.fill();
      // Knobs + chimney.
      ctx.fillStyle = '#c8c8d0';
      ctx.beginPath();
      ctx.arc(x - 30, gy - 102, 5, 0, Math.PI * 2);
      ctx.arc(x - 12, gy - 102, 5, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#2c2c34';
      ctx.fillRect(x + 26, gy - 138, 20, 28);
      // Heat shimmer.
      ctx.strokeStyle = 'rgba(255,122,30,0.55)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(x - 20, gy - 118);
      ctx.quadraticCurveTo(x - 14, gy - 132, x - 20, gy - 146);
      ctx.moveTo(x + 10, gy - 118);
      ctx.quadraticCurveTo(x + 16, gy - 132, x + 10, gy - 146);
      ctx.stroke();
    } else if (o.kind === 'stuckKnife') {
      ctx.save();
      ctx.translate(x, gy);
      ctx.rotate(0.5);
      ctx.fillStyle = '#c8ccd4';
      ctx.beginPath();
      ctx.moveTo(-9, -84);
      ctx.lineTo(9, -84);
      ctx.lineTo(0, -6);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = '#6e451f';
      ctx.fillRect(-8, -102, 16, 20);
      ctx.restore();
      ctx.fillStyle = 'rgba(0,0,0,0.18)';
      ctx.beginPath();
      ctx.ellipse(x, gy + 2, 26, 5, 0, 0, Math.PI * 2);
      ctx.fill();
    } else if (o.kind === 'hangKnife') {
      var sway = Math.sin(time * 1.6 + x * 0.01) * 6;
      // Beam.
      ctx.fillStyle = '#5a3a1a';
      ctx.fillRect(x - 90, 168, 180, 12);
      // Rope.
      ctx.strokeStyle = '#8a6a3a';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(x, 180);
      ctx.lineTo(x + sway, 470);
      ctx.stroke();
      // Blade + handle.
      ctx.save();
      ctx.translate(x + sway, 470);
      ctx.rotate(0.06);
      ctx.fillStyle = '#c8ccd4';
      ctx.beginPath();
      ctx.moveTo(-10, 0);
      ctx.lineTo(10, 0);
      ctx.lineTo(0, 78);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = '#e8e8ee';
      ctx.beginPath();
      ctx.moveTo(-10, 0);
      ctx.lineTo(-3, 0);
      ctx.lineTo(-6, 60);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = '#6e451f';
      ctx.fillRect(-9, -22, 18, 22);
      ctx.restore();
    }
  }

  function drawPickup(ctx, p, time) {
    var bob = Math.sin(time * 3 + p.x * 0.05) * 4;
    var y = p.y + bob;
    if (p.kind === 'corn') {
      ctx.fillStyle = '#3f7a2e';
      ctx.beginPath();
      ctx.ellipse(p.x - 12, y + 8, 12, 6, -0.6, 0, Math.PI * 2);
      ctx.fill();
      ctx.beginPath();
      ctx.ellipse(p.x + 12, y + 8, 12, 6, 0.6, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#f2c230';
      ctx.beginPath();
      ctx.ellipse(p.x, y, 13, 20, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#d9a41e';
      var k;
      for (k = -1; k <= 1; k++) {
        ctx.fillRect(p.x + k * 7 - 1, y - 14, 2, 28);
      }
    } else if (p.kind === 'pie') {
      ctx.fillStyle = '#b45a1e';
      ctx.beginPath();
      ctx.moveTo(p.x - 20, y + 12);
      ctx.lineTo(p.x + 20, y + 12);
      ctx.lineTo(p.x, y - 16);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = '#e8933c';
      ctx.beginPath();
      ctx.moveTo(p.x - 15, y + 8);
      ctx.lineTo(p.x + 15, y + 8);
      ctx.lineTo(p.x, y - 12);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = '#fff3c4';
      ctx.beginPath();
      ctx.arc(p.x, y - 2, 4, 0, Math.PI * 2);
      ctx.fill();
    } else if (p.kind === 'feather') {
      var glow = 0.5 + Math.sin(time * 4) * 0.3;
      ctx.fillStyle = 'rgba(255,215,80,' + glow.toFixed(2) + ')';
      ctx.beginPath();
      ctx.arc(p.x, y, 26, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#e8b820';
      ctx.save();
      ctx.translate(p.x, y);
      ctx.rotate(-0.6);
      ctx.beginPath();
      ctx.ellipse(0, 0, 8, 20, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#8a6a10';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(0, -20);
      ctx.lineTo(0, 22);
      ctx.stroke();
      ctx.restore();
    }
  }

  // ---- HUD and screens -----------------------------------------------------

  function buttonRects(s) {
    var rects = {};
    if (s.mode === 'title') {
      rects.start = { x: 440, y: 520, w: 400, h: 72 };
    }
    if (s.mode === 'caught' || s.mode === 'escaped') {
      rects.restart = { x: 440, y: 540, w: 400, h: 72 };
    }
    if (s.mode === 'play' || s.mode === 'paused') {
      rects.pause = { x: 1180, y: 16, w: 84, h: 44 };
      rects.mute = { x: 1084, y: 16, w: 84, h: 44 };
    }
    return rects;
  }

  function drawHUD(ctx, s) {
    var btns = buttonRects(s);
    // Hearts + score, top left.
    var i;
    for (i = 0; i < C.maxLives; i++) {
      heart(ctx, 36 + i * 36, 38, 30, i < s.turkey.hearts);
    }
    text(ctx, 'SCORE ' + s.score.toLocaleString('en-US'), 24, 78, 26, '#3a2412');
    text(ctx, 'CORN x' + s.corn, 24, 108, 20, '#5a3a1a');
    // Progress bar, top centre: 0 to the goal, with stage ticks.
    var bx = 400, bw = 480, by = 26, bh = 16;
    ctx.fillStyle = 'rgba(58,36,18,0.35)';
    rr(ctx, bx - 3, by - 3, bw + 6, bh + 6, 8);
    ctx.fill();
    ctx.fillStyle = '#f7e8c8';
    rr(ctx, bx, by, bw, bh, 6);
    ctx.fill();
    var frac = Math.min(1, s.metres / C.goalMetres);
    ctx.fillStyle = '#c96a1e';
    if (frac > 0) {
      rr(ctx, bx, by, Math.max(10, bw * frac), bh, 6);
      ctx.fill();
    }
    ctx.fillStyle = '#3a2412';
    ctx.fillRect(bx + bw * 0.35, by - 3, 3, bh + 6);
    ctx.fillRect(bx + bw * 0.70, by - 3, 3, bh + 6);
    text(ctx, s.stage.name, 640, 66, 20, '#3a2412', 'center');
    text(ctx, Math.floor(s.metres) + ' m / ' + C.goalMetres + ' m', 640, 90, 18, '#5a3a1a', 'center');
    // Mute + pause buttons, top right.
    ctx.fillStyle = 'rgba(58,36,18,0.75)';
    rr(ctx, btns.mute.x, btns.mute.y, btns.mute.w, btns.mute.h, 8);
    ctx.fill();
    rr(ctx, btns.pause.x, btns.pause.y, btns.pause.w, btns.pause.h, 8);
    ctx.fill();
    text(ctx, s.muted ? 'MUTED' : 'SOUND', btns.mute.x + 42, btns.mute.y + 23, 16, '#f7e8c8', 'center');
    text(ctx, s.mode === 'paused' ? 'PLAY' : 'PAUSE', btns.pause.x + 42, btns.pause.y + 23, 16, '#f7e8c8', 'center');
    // Farmer danger bar, bottom left.
    var dx = 24, dy = C.height - 44, dw = 260, dh = 14;
    text(ctx, 'FARMER', dx, dy - 12, 15, '#3a2412');
    ctx.fillStyle = 'rgba(58,36,18,0.35)';
    rr(ctx, dx, dy, dw, dh, 7);
    ctx.fill();
    var danger = GD.Farmer.danger(s.farmer);
    ctx.fillStyle = danger > 0.75 ? '#d92b1f' : danger > 0.45 ? '#e8912d' : '#5d8a3c';
    rr(ctx, dx, dy, Math.max(8, dw * (1 - danger)), dh, 7);
    ctx.fill();
    // Farmer icon at the bar's end, turkey icon at the start.
    ctx.fillStyle = '#3a2412';
    ctx.beginPath();
    ctx.arc(dx + dw + 14, dy + 7, 6, 0, Math.PI * 2);
    ctx.fill();
    // RUN! warning when the farmer is close.
    if (s.farmer.reaching && s.mode === 'play') {
      var pulse = 0.6 + Math.sin(s.time * 10) * 0.4;
      ctx.globalAlpha = pulse;
      outlinedText(ctx, 'RUN!', 640, 180, 64, '#ffdf3e', '#7a1f16', 'center');
      ctx.globalAlpha = 1;
    }
    // Stage banner.
    if (s.bannerTimer > 0) {
      ctx.globalAlpha = Math.min(1, s.bannerTimer);
      outlinedText(ctx, s.banner, 640, 300, 56, '#fff3c4', '#4a2c12', 'center');
      ctx.globalAlpha = 1;
    }
  }

  function drawTitle(ctx, s) {
    var stage = GD.Stages.at(0);
    drawSky(ctx, stage, s.time);
    drawBackdrop(ctx, stage, 0, s.time);
    drawGround(ctx, stage, 0);
    // The farmer peeking from the left edge.
    drawFarmer(ctx, 60, { gap: 0, runCycle: s.time * 2, reaching: false, caught: false }, s.time);
    // The hero turkey, big and proud.
    var fake = {
      y: C.groundY, vy: 0, grounded: true, sliding: false,
      runCycle: Math.sin(s.time * 2) * 0.4, invulnerableTimer: 0,
    };
    drawTurkey(ctx, fake, s.time, 1.6);
    // Title.
    outlinedText(ctx, 'GOBBLE DASH', 640, 150, 96, '#ffb43e', '#4a2408', 'center');
    text(ctx, "A turkey's great Thanksgiving escape", 640, 216, 28, '#4a2408', 'center');
    text(ctx, 'Outrun the farmer. Dodge the oven and the carving knife.', 640, 252, 22, '#5a3a1a', 'center');
    // Controls card.
    ctx.fillStyle = 'rgba(255,243,196,0.92)';
    rr(ctx, 390, 292, 500, 168, 14);
    ctx.fill();
    ctx.strokeStyle = '#8a5a2e';
    ctx.lineWidth = 3;
    ctx.stroke();
    text(ctx, 'SPACE / UP  —  jump', 640, 330, 22, '#3a2412', 'center');
    text(ctx, 'DOWN  —  slide under the hanging knife', 640, 362, 22, '#3a2412', 'center');
    text(ctx, 'P  —  pause      M  —  sound      R  —  restart', 640, 394, 22, '#3a2412', 'center');
    text(ctx, 'Corn pushes the farmer back. Reach 1000 m to escape.', 640, 426, 20, '#7a4a1e', 'center');
    // Start button.
    var btns = buttonRects(s);
    ctx.fillStyle = '#c96a1e';
    rr(ctx, btns.start.x, btns.start.y, btns.start.w, btns.start.h, 14);
    ctx.fill();
    ctx.strokeStyle = '#4a2408';
    ctx.lineWidth = 3;
    ctx.stroke();
    outlinedText(ctx, 'START THE RUN', 640, btns.start.y + 38, 30, '#fff3c4', '#4a2408', 'center');
    text(ctx, 'or press SPACE', 640, btns.start.y + 100, 18, '#5a3a1a', 'center');
    if (s.best > 0) {
      text(ctx, 'BEST SCORE  ' + s.best.toLocaleString('en-US'), 640, 664, 20, '#4a2408', 'center');
    }
  }

  function drawPaused(ctx, s) {
    ctx.fillStyle = 'rgba(30,18,8,0.55)';
    ctx.fillRect(0, 0, C.width, C.height);
    outlinedText(ctx, 'PAUSED', 640, 300, 72, '#fff3c4', '#4a2408', 'center');
    text(ctx, 'Press P or click PLAY to keep running', 640, 370, 24, '#fff3c4', 'center');
  }

  function drawEnd(ctx, s, escaped) {
    var stage = GD.Stages.at(escaped ? C.goalMetres : s.metres);
    if (escaped) {
      // The woods: green dusk, trees, freedom.
      var g = ctx.createLinearGradient(0, 0, 0, C.height);
      g.addColorStop(0, '#2c4a2e');
      g.addColorStop(1, '#7a9a4b');
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, C.width, C.height);
      ctx.fillStyle = '#1e3a22';
      var i;
      for (i = 0; i < 7; i++) {
        var tx = 90 + i * 180;
        ctx.beginPath();
        ctx.moveTo(tx - 55, 620);
        ctx.lineTo(tx, 380 + (i % 3) * 30);
        ctx.lineTo(tx + 55, 620);
        ctx.closePath();
        ctx.fill();
        ctx.fillStyle = '#4a2c12';
        ctx.fillRect(tx - 8, 620, 16, 60);
        ctx.fillStyle = '#1e3a22';
      }
      var fake = {
        y: 640, vy: 0, grounded: true, sliding: false,
        runCycle: Math.sin(s.time * 3) * 0.5, invulnerableTimer: 0,
      };
      ctx.save();
      ctx.translate(0, 40);
      drawTurkey(ctx, fake, s.time, 1.4);
      ctx.restore();
      outlinedText(ctx, 'ESCAPED!', 640, 150, 96, '#ffe98a', '#1e3a22', 'center');
      text(ctx, 'You made it to the woods — a guest at Thanksgiving,', 640, 220, 26, '#fff3c4', 'center');
      text(ctx, 'not dinner.', 640, 252, 26, '#fff3c4', 'center');
    } else {
      drawSky(ctx, stage, s.time);
      drawBackdrop(ctx, stage, s.distancePx, s.time);
      drawGround(ctx, stage, s.distancePx);
      // The farmer, holding the turkey upside down by its feet.
      drawFarmer(ctx, 520, { gap: 0, runCycle: 0, reaching: true, caught: false }, s.time);
      ctx.save();
      ctx.translate(880, 508);
      ctx.rotate(Math.PI);
      var caughtTurkey = {
        y: 0, vy: 0, grounded: true, sliding: false, runCycle: 0, invulnerableTimer: 0,
      };
      drawTurkey(ctx, caughtTurkey, s.time, 0.9);
      ctx.restore();
      outlinedText(ctx, 'CAUGHT!', 640, 150, 96, '#ff6a3e', '#4a1408', 'center');
      text(ctx, 'The farmer got you — dinner is served.', 640, 220, 26, '#fff3c4', 'center');
    }
    // Score card.
    ctx.fillStyle = 'rgba(255,243,196,0.94)';
    rr(ctx, 390, 300, 500, 200, 14);
    ctx.fill();
    ctx.strokeStyle = '#8a5a2e';
    ctx.lineWidth = 3;
    ctx.stroke();
    text(ctx, 'SCORE  ' + s.score.toLocaleString('en-US'), 640, 336, 30, '#3a2412', 'center');
    text(ctx, 'Distance  ' + Math.floor(s.metres) + ' m  of  ' + C.goalMetres + ' m', 640, 376, 22, '#3a2412', 'center');
    text(ctx, 'Corn  x' + s.corn + '      Pies  x' + s.pies, 640, 410, 22, '#3a2412', 'center');
    if (s.score >= s.best && s.score > 0) {
      text(ctx, 'NEW BEST SCORE!', 640, 448, 22, '#c96a1e', 'center');
    } else if (s.best > 0) {
      text(ctx, 'Best  ' + s.best.toLocaleString('en-US'), 640, 448, 22, '#7a4a1e', 'center');
    }
    text(ctx, escaped ? 'You escaped Thanksgiving. Gobble on!' : 'So close — the woods were ' + Math.max(0, C.goalMetres - Math.floor(s.metres)) + ' m away.', 640, 482, 20, '#7a4a1e', 'center');
    var btns = buttonRects(s);
    ctx.fillStyle = '#c96a1e';
    rr(ctx, btns.restart.x, btns.restart.y, btns.restart.w, btns.restart.h, 14);
    ctx.fill();
    ctx.strokeStyle = '#4a2408';
    ctx.lineWidth = 3;
    ctx.stroke();
    outlinedText(ctx, 'RUN AGAIN', 640, btns.restart.y + 38, 30, '#fff3c4', '#4a2408', 'center');
    text(ctx, 'or press R', 640, btns.restart.y + 100, 18, '#5a3a1a', 'center');
  }

  // ---- Main draw -----------------------------------------------------------

  function draw(ctx, s) {
    ctx.clearRect(0, 0, C.width, C.height);
    if (s.mode === 'title') {
      drawTitle(ctx, s);
      return;
    }
    if (s.mode === 'caught' || s.mode === 'escaped') {
      drawEnd(ctx, s, s.mode === 'escaped');
      return;
    }
    // Play + paused share the world.
    var stage = s.stage;
    ctx.save();
    if (s.shake > 0) {
      ctx.translate((Math.random() - 0.5) * s.shake * 10, (Math.random() - 0.5) * s.shake * 6);
    }
    drawSky(ctx, stage, s.time);
    drawBackdrop(ctx, stage, s.distancePx, s.time);
    drawGround(ctx, stage, s.distancePx);
    var i;
    for (i = 0; i < s.field.pickups.length; i++) {
      drawPickup(ctx, s.field.pickups[i], s.time);
    }
    for (i = 0; i < s.field.obstacles.length; i++) {
      drawObstacle(ctx, s.field.obstacles[i], s.time);
    }
    drawFarmer(ctx, GD.Farmer.screenX(s.farmer, C.turkeyX), s.farmer, s.time);
    drawTurkey(ctx, s.turkey, s.time, 1);
    ctx.restore();
    drawHUD(ctx, s);
    if (s.mode === 'paused') drawPaused(ctx, s);
  }

  GD.Render = {
    draw: draw,
    buttons: buttonRects,
    drawTurkey: drawTurkey,
    drawFarmer: drawFarmer,
  };
})(window.GD);
