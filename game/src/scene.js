/* Last Shift: Night Bike Shop — the shop painter.
   drawShop(ctx, changed, tint, t) paints one 552x560 panel.
   `changed` is a set of difference ids: when an id is present the
   painter draws the altered version of that one detail. Everything
   else is identical between panels, so a difference is always a
   real drawn variant, never a hidden overlay. */
(function () {
  "use strict";

  function rr(c, x, y, w, h, r) {
    c.beginPath();
    c.moveTo(x + r, y);
    c.arcTo(x + w, y, x + w, y + h, r);
    c.arcTo(x + w, y + h, x, y + h, r);
    c.arcTo(x, y + h, x, y, r);
    c.arcTo(x, y, x + w, y, r);
    c.closePath();
  }
  function circ(c, x, y, r) { c.beginPath(); c.arc(x, y, r, 0, Math.PI * 2); }
  function line(c, x1, y1, x2, y2) { c.beginPath(); c.moveTo(x1, y1); c.lineTo(x2, y2); c.stroke(); }
  function ell(c, x, y, rx, ry) { c.beginPath(); c.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2); }

  // Tiny deterministic random so both panels share the same stars/bricks.
  function rng(seed) {
    var s = seed >>> 0;
    return function () { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; };
  }

  function wallAndFloor(c, tint) {
    var g = c.createLinearGradient(0, 0, 0, 560);
    g.addColorStop(0, tint); g.addColorStop(0.78, "#232a47"); g.addColorStop(1, "#1a2038");
    c.fillStyle = g; c.fillRect(0, 0, 552, 560);
    // Brick courses, kept faint so objects pop.
    c.strokeStyle = "rgba(255,255,255,0.045)"; c.lineWidth = 1;
    for (var y = 22; y < 438; y += 22) line(c, 0, y, 552, y);
    for (var row = 0; row < 20; row++) {
      var off = (row % 2) * 34;
      for (var x = off; x < 552; x += 68) line(c, x, row * 22, x, row * 22 + 22);
    }
    // Skirting + floor planks.
    c.fillStyle = "#2c2135"; c.fillRect(0, 430, 552, 10);
    var fg = c.createLinearGradient(0, 440, 0, 560);
    fg.addColorStop(0, "#4a3428"); fg.addColorStop(1, "#33231c");
    c.fillStyle = fg; c.fillRect(0, 440, 552, 120);
    c.strokeStyle = "rgba(0,0,0,0.35)"; c.lineWidth = 2;
    for (var px = -40; px < 620; px += 64) line(c, px, 440, px - 26, 560);
    line(c, 0, 478, 552, 478); line(c, 0, 520, 552, 520);
    c.strokeStyle = "rgba(255,210,150,0.06)";
    for (var i = 0; i < 26; i++) {
      var r = rng(700 + i);
      line(c, r() * 552, 448 + r() * 104, r() * 552, 448 + r() * 104);
    }
  }

  function stringLights(c, changed) {
    var cols = ["#ffd166", "#ff8fa3", "#8be9c9", "#9ecbff", "#ffd166", "#ffb703", "#ff8fa3", "#8be9c9", "#9ecbff"];
    c.strokeStyle = "rgba(10,10,20,0.8)"; c.lineWidth = 2;
    c.beginPath();
    for (var x = 8; x <= 544; x += 8) {
      var y = 12 + Math.sin((x / 552) * Math.PI * 2.2) * 10 + 8;
      if (x === 8) c.moveTo(x, y); else c.lineTo(x, y);
    }
    c.stroke();
    for (var i = 0; i < 9; i++) {
      var bx = 44 + i * 58;
      var by = 12 + Math.sin((bx / 552) * Math.PI * 2.2) * 10 + 8;
      var out = changed.string && i === 5; // the bulb above the poster
      line(c, bx, by, bx, by + 9);
      if (!out) {
        var glow = c.createRadialGradient(bx, by + 16, 1, bx, by + 16, 20);
        glow.addColorStop(0, "rgba(255,220,150,0.5)"); glow.addColorStop(1, "rgba(255,220,150,0)");
        c.fillStyle = glow; circ(c, bx, by + 16, 20); c.fill();
      }
      c.fillStyle = out ? "#3a3f55" : cols[i];
      circ(c, bx, by + 16, 6); c.fill();
      c.fillStyle = "rgba(255,255,255,0.75)";
      if (!out) { circ(c, bx - 2, by + 13, 2); c.fill(); }
    }
  }

  function window_(c, changed, t) {
    var x = 36, y = 38, w = 150, h = 168;
    c.fillStyle = "#101736"; rr(c, x, y, w, h, 6); c.fill();
    c.save(); rr(c, x, y, w, h, 6); c.clip();
    var sky = c.createLinearGradient(0, y, 0, y + h);
    sky.addColorStop(0, "#0d1440"); sky.addColorStop(1, "#27356e");
    c.fillStyle = sky; c.fillRect(x, y, w, h);
    var r = rng(42);
    c.fillStyle = "#e8ecff";
    for (var i = 0; i < 46; i++) {
      var sx = x + 6 + r() * (w - 12), sy = y + 6 + r() * (h - 40);
      c.globalAlpha = 0.35 + r() * 0.65;
      circ(c, sx, sy, r() < 0.15 ? 2 : 1.2); c.fill();
    }
    c.globalAlpha = 1;
    if (changed.star) {
      c.strokeStyle = "#fff3b0"; c.lineWidth = 3; c.lineCap = "round";
      line(c, 92, 44, 62, 66);
      c.strokeStyle = "rgba(255,243,176,0.45)"; c.lineWidth = 6;
      line(c, 98, 41, 66, 63);
      c.fillStyle = "#fffbe6"; circ(c, 60, 68, 3.5); c.fill();
    }
    // Moon: full disc, or a crescent when changed.
    var mg = c.createRadialGradient(148, 78, 4, 148, 78, 44);
    mg.addColorStop(0, "rgba(240,240,210,0.55)"); mg.addColorStop(1, "rgba(240,240,210,0)");
    c.fillStyle = mg; circ(c, 148, 78, 44); c.fill();
    c.fillStyle = "#f4efcf"; circ(c, 148, 78, 20); c.fill();
    c.fillStyle = "rgba(190,185,150,0.6)";
    circ(c, 141, 71, 4); c.fill(); circ(c, 155, 86, 3); c.fill(); circ(c, 150, 66, 2.4); c.fill();
    if (changed.moon) { c.fillStyle = "#131c48"; circ(c, 160, 70, 17); c.fill(); }
    // Rooftops silhouette.
    c.fillStyle = "#0a0f2c";
    c.beginPath(); c.moveTo(x, y + h);
    c.lineTo(x, y + h - 26); c.lineTo(x + 34, y + h - 40); c.lineTo(x + 62, y + h - 24);
    c.lineTo(x + 96, y + h - 44); c.lineTo(x + 124, y + h - 28); c.lineTo(x + w, y + h - 36);
    c.lineTo(x + w, y + h); c.closePath(); c.fill();
    c.fillStyle = "#ffd166";
    c.fillRect(x + 18, y + h - 20, 6, 8); c.fillRect(x + 104, y + h - 24, 6, 8); c.fillRect(x + 132, y + h - 16, 5, 7);
    if (changed.rain) {
      c.strokeStyle = "rgba(170,205,255,0.75)"; c.lineWidth = 2; c.lineCap = "round";
      var rr2 = rng(99);
      for (var d = 0; d < 42; d++) {
        var dx = x + 8 + rr2() * (w - 16), dy = y + 10 + rr2() * (h - 30);
        line(c, dx, dy, dx - 5, dy + 13);
      }
      c.fillStyle = "rgba(200,225,255,0.8)";
      for (var d2 = 0; d2 < 16; d2++) { circ(c, x + 10 + rr2() * (w - 20), y + 14 + rr2() * (h - 28), 1.8); c.fill(); }
    }
    // Curtains: tied back, or the right one slid shut.
    c.fillStyle = "#7a2e4d";
    c.beginPath(); c.moveTo(x, y); c.lineTo(x + 30, y); c.quadraticCurveTo(x + 14, y + 84, x + 26, y + h);
    c.lineTo(x, y + h); c.closePath(); c.fill();
    if (changed.curtain) {
      c.beginPath(); c.moveTo(x + w, y); c.lineTo(x + 92, y);
      c.quadraticCurveTo(x + 104, y + 84, x + 96, y + h); c.lineTo(x + w, y + h); c.closePath(); c.fill();
      c.strokeStyle = "rgba(0,0,0,0.25)"; c.lineWidth = 3;
      for (var f = 0; f < 4; f++) line(c, x + 108 + f * 16, y + 4, x + 104 + f * 16, y + h - 4);
    } else {
      c.beginPath(); c.moveTo(x + w, y); c.lineTo(x + w - 30, y);
      c.quadraticCurveTo(x + w - 14, y + 84, x + w - 26, y + h); c.lineTo(x + w, y + h); c.closePath(); c.fill();
    }
    c.restore();
    c.strokeStyle = "#5a4030"; c.lineWidth = 7; rr(c, x, y, w, h, 6); c.stroke();
    c.lineWidth = 4; line(c, x + w / 2, y, x + w / 2, y + h); line(c, x, y + h / 2, x + w, y + h / 2);
    c.fillStyle = "#6b4a33"; c.fillRect(x - 6, y + h + 2, w + 12, 9);
    // Little plant on the sill.
    c.fillStyle = "#b5542d"; c.beginPath();
    c.moveTo(52, y + h + 2); c.lineTo(74, y + h + 2); c.lineTo(70, y + h - 12); c.lineTo(56, y + h - 12); c.closePath(); c.fill();
    c.strokeStyle = "#3f9e5f"; c.lineWidth = 3; c.lineCap = "round";
    line(c, 63, y + h - 12, 54, y + h - 26); line(c, 63, y + h - 12, 63, y + h - 30); line(c, 63, y + h - 12, 73, y + h - 24);
    // OPEN / CLOSED plaque under the sill.
    var closed = !!changed.sign;
    c.strokeStyle = "rgba(0,0,0,0.6)"; c.lineWidth = 2;
    line(c, 84, y + h + 11, 92, y + h + 20); line(c, 138, y + h + 11, 130, y + h + 20);
    c.fillStyle = "#141021"; rr(c, 66, y + h + 18, 90, 30, 7); c.fill();
    c.strokeStyle = closed ? "#ff5d5d" : "#39e6a3"; c.lineWidth = 2; rr(c, 66, y + h + 18, 90, 30, 7); c.stroke();
    c.fillStyle = closed ? "#ff7b7b" : "#5ff2b8";
    c.font = "bold 19px Georgia, serif"; c.textAlign = "center"; c.textBaseline = "middle";
    c.fillText(closed ? "CLOSED" : "OPEN", 111, y + h + 34);
  }

  function pegboard(c, changed) {
    c.fillStyle = "#3d2c22"; rr(c, 206, 46, 148, 118, 6); c.fill();
    c.fillStyle = "rgba(0,0,0,0.45)";
    for (var x = 218; x < 348; x += 14) for (var y = 58; y < 158; y += 14) { circ(c, x, y, 1.8); c.fill(); }
    c.strokeStyle = "#5a4030"; c.lineWidth = 4; rr(c, 206, 46, 148, 118, 6); c.stroke();
    c.lineCap = "round";
    // Hammer.
    c.strokeStyle = "#c98d54"; c.lineWidth = 7; line(c, 224, 78, 224, 132);
    c.fillStyle = "#9aa5b5"; rr(c, 208, 62, 34, 16, 4); c.fill();
    // Wrench (the one that can go missing).
    if (!changed.wrench) {
      c.strokeStyle = "#c7d0dd"; c.lineWidth = 8; line(c, 252, 84, 240, 132);
      c.strokeStyle = "#c7d0dd"; c.lineWidth = 6;
      c.beginPath(); c.arc(254, 76, 11, 0.7, Math.PI * 1.75); c.stroke();
      c.fillStyle = "#3d2c22"; circ(c, 254, 76, 5); c.fill();
    } else {
      c.fillStyle = "#d8b25c"; circ(c, 252, 70, 3); c.fill(); // bare hook
    }
    // Screwdrivers.
    var sd = [["#e4572e", 282], ["#2e86e4", 302], ["#39b56b", 322]];
    sd.forEach(function (s) {
      c.fillStyle = s[0]; rr(c, s[1] - 6, 66, 12, 30, 5); c.fill();
      c.strokeStyle = "#c7d0dd"; c.lineWidth = 5; line(c, s[1], 96, s[1], 134);
    });
    // Pliers.
    c.strokeStyle = "#e4572e"; c.lineWidth = 6;
    line(c, 336, 104, 326, 140); line(c, 336, 104, 346, 140);
    c.strokeStyle = "#c7d0dd"; line(c, 336, 104, 330, 80); line(c, 336, 104, 343, 80);
    // Tape measure + hex keys row.
    c.fillStyle = "#f2c230"; rr(c, 216, 140, 24, 18, 5); c.fill();
    c.fillStyle = "#222"; circ(c, 228, 149, 5); c.fill();
    c.strokeStyle = "#aeb9c9"; c.lineWidth = 4;
    for (var i = 0; i < 4; i++) { line(c, 262 + i * 16, 142, 262 + i * 16, 156); line(c, 262 + i * 16, 156, 270 + i * 16, 156); }
  }

  function posterAndClock(c, changed) {
    // Poster.
    c.fillStyle = "#f0e3c8"; rr(c, 386, 38, 78, 108, 3); c.fill();
    c.fillStyle = "#20304f"; rr(c, 392, 44, 66, 72, 3); c.fill();
    var col = changed.poster ? "#3f8cff" : "#e4572e";
    c.strokeStyle = "#e8ecff"; c.lineWidth = 3;
    circ(c, 408, 98, 11); c.stroke(); circ(c, 444, 98, 11); c.stroke();
    c.strokeStyle = col; c.lineWidth = 4; c.lineJoin = "round";
    c.beginPath(); c.moveTo(408, 98); c.lineTo(424, 74); c.lineTo(442, 76); c.lineTo(444, 98);
    c.lineTo(426, 98); c.lineTo(408, 98); c.moveTo(424, 74); c.lineTo(426, 98); c.stroke();
    c.fillStyle = "#20304f"; c.font = "bold 17px Georgia, serif"; c.textAlign = "center";
    c.fillText("RIDE", 425, 134);
    c.fillStyle = "rgba(0,0,0,0.18)"; c.fillRect(386, 38, 78, 5);
    // Chalk price board under the poster.
    c.fillStyle = "#22352e"; rr(c, 386, 158, 78, 62, 4); c.fill();
    c.strokeStyle = "#5a4030"; c.lineWidth = 4; rr(c, 386, 158, 78, 62, 4); c.stroke();
    c.fillStyle = "#dfeee6"; c.font = "11px Georgia, serif"; c.textAlign = "left";
    c.fillText("tune-up  25", 394, 176); c.fillText("puncture  8", 394, 192); c.fillText("brakes   12", 394, 208);
    // Clock.
    c.fillStyle = "#141021"; circ(c, 503, 74, 33); c.fill();
    c.fillStyle = "#f4efdc"; circ(c, 503, 74, 28); c.fill();
    c.fillStyle = "#333";
    for (var i = 0; i < 12; i++) {
      var a = i * Math.PI / 6;
      circ(c, 503 + Math.sin(a) * 22, 74 - Math.cos(a) * 22, i % 3 === 0 ? 2.6 : 1.5); c.fill();
    }
    if (!changed.clock) {
      c.strokeStyle = "#22252e"; c.lineCap = "round";
      c.lineWidth = 5; line(c, 503, 74, 503 + 13, 74 - 9);   // hour hand ~11
      c.lineWidth = 3.5; line(c, 503, 74, 503 - 4, 74 - 20); // minute hand
      c.strokeStyle = "#e4572e"; c.lineWidth = 2; line(c, 503, 74, 503 + 17, 74 + 13);
    }
    c.fillStyle = "#e4572e"; circ(c, 503, 74, 3.4); c.fill();
    // Wall gear (can disappear, leaving its nail).
    if (!changed.gear) {
      c.fillStyle = "#c9973f";
      for (var tth = 0; tth < 9; tth++) {
        c.save(); c.translate(502, 196); c.rotate(tth * Math.PI * 2 / 9);
        c.fillRect(-5, -31, 10, 12); c.restore();
      }
      circ(c, 502, 196, 24); c.fill();
      c.fillStyle = "#8a6420"; circ(c, 502, 196, 15); c.fill();
      c.fillStyle = "#232a47"; circ(c, 502, 196, 7); c.fill();
    } else {
      c.strokeStyle = "rgba(255,255,255,0.13)"; c.lineWidth = 3; circ(c, 502, 196, 25); c.stroke();
      c.fillStyle = "#d8b25c"; circ(c, 502, 196, 3.4); c.fill();
    }
    // Keys on a hook.
    c.fillStyle = "#d8b25c"; circ(c, 386, 240, 3.4); c.fill();
    if (!changed.keys) {
      c.strokeStyle = "#c7d0dd"; c.lineWidth = 3; circ(c, 386, 254, 8); c.stroke();
      c.strokeStyle = "#e3b94e"; c.lineWidth = 4; c.lineCap = "round";
      line(c, 380, 260, 376, 282); line(c, 376, 276, 368, 276); line(c, 377, 282, 370, 282);
      c.strokeStyle = "#c7d0dd"; line(c, 393, 260, 397, 280); line(c, 396, 274, 404, 274);
    }
  }

  function shelfAndCalendar(c, changed) {
    // Shelf with jars of bolts, a box, a spare saddle.
    c.fillStyle = "#5a4030"; c.fillRect(202, 196, 184, 9);
    c.fillStyle = "#46301f"; c.fillRect(214, 205, 8, 16); c.fillRect(362, 205, 8, 16);
    var jars = [[238, "#8be9c9"], [268, "#ffd166"], [300, changed.jar ? "#c77dff" : "#51c878"], [330, "#ff8fa3"]];
    jars.forEach(function (j) {
      c.fillStyle = "rgba(210,230,245,0.28)"; rr(c, j[0] - 13, 158, 26, 38, 5); c.fill();
      c.fillStyle = j[1]; rr(c, j[0] - 10, 172, 20, 21, 4); c.fill();
      c.fillStyle = "#8a5a34"; c.fillRect(j[0] - 14, 152, 28, 8);
      c.fillStyle = "rgba(255,255,255,0.5)"; c.fillRect(j[0] - 9, 162, 4, 28);
    });
    c.fillStyle = "#a9743f"; rr(c, 348, 164, 34, 32, 3); c.fill();
    c.strokeStyle = "rgba(0,0,0,0.3)"; c.lineWidth = 2; line(c, 348, 180, 382, 180);
    c.fillStyle = "#5b3a24"; c.font = "bold 10px Georgia, serif"; c.textAlign = "center";
    c.fillText("TUBES", 365, 177);
    // Calendar.
    c.fillStyle = "#f4efdc"; rr(c, 214, 230, 38, 46, 3); c.fill();
    c.fillStyle = "#c0392b"; c.fillRect(214, 230, 38, 12);
    c.fillStyle = "#fff"; c.font = "bold 9px Georgia, serif"; c.fillText("DEC", 233, 240);
    c.fillStyle = "#22252e"; c.font = "bold 22px Georgia, serif";
    c.fillText(changed.calendar ? "16" : "15", 233, 266);
    // Broom + dustpan leaning by the calendar.
    c.strokeStyle = "#c98d54"; c.lineWidth = 5; c.lineCap = "round";
    line(c, 286, 232, 272, 330);
    c.fillStyle = "#d9b45c";
    c.beginPath(); c.moveTo(272, 330); c.lineTo(256, 362); c.lineTo(288, 362); c.closePath(); c.fill();
    c.strokeStyle = "rgba(120,90,30,0.7)"; c.lineWidth = 2;
    line(c, 268, 338, 264, 360); line(c, 274, 338, 274, 360); line(c, 280, 338, 284, 360);
    // Coiled hose / spare chainring on the wall.
    c.strokeStyle = "#7f8ca3"; c.lineWidth = 5; circ(c, 330, 262, 22); c.stroke();
    c.lineWidth = 3;
    for (var i = 0; i < 5; i++) {
      var a = i * Math.PI * 2 / 5;
      line(c, 330, 262, 330 + Math.cos(a) * 20, 262 + Math.sin(a) * 20);
    }
    c.fillStyle = "#7f8ca3"; circ(c, 330, 262, 5); c.fill();
  }

  function hangingTires(c, changed) {
    var spots = [62, 112, 162];
    spots.forEach(function (x, i) {
      c.strokeStyle = "rgba(0,0,0,0.7)"; c.lineWidth = 3; line(c, x, 252, x, 268);
      if (changed.tires && i === 1) {
        c.fillStyle = "#d8b25c"; circ(c, x, 270, 3.4); c.fill();
        return;
      }
      c.fillStyle = "#191c26"; circ(c, x, 300, 34); c.fill();
      c.strokeStyle = "#2e3345"; c.lineWidth = 4; circ(c, x, 300, 30); c.stroke();
      c.fillStyle = "#232a47"; circ(c, x, 300, 19); c.fill();
      c.strokeStyle = "rgba(255,255,255,0.16)"; c.lineWidth = 3;
      c.beginPath(); c.arc(x, 300, 27, Math.PI * 1.05, Math.PI * 1.45); c.stroke();
      c.fillStyle = "#e8ecff"; c.font = "bold 10px Georgia, serif"; c.textAlign = "center";
      c.fillText("700c", x, 304);
    });
  }

  function lamp(c, changed, t) {
    var teal = !!changed.lamp;
    var flicker = 0.94 + Math.sin(t * 7.3) * 0.03 + Math.sin(t * 23.7) * 0.03;
    var glowCol = teal ? "90,230,220" : "255,196,110";
    var g = c.createRadialGradient(276, 84, 6, 276, 84, 210);
    g.addColorStop(0, "rgba(" + glowCol + "," + (0.34 * flicker) + ")");
    g.addColorStop(1, "rgba(" + glowCol + ",0)");
    c.fillStyle = g; circ(c, 276, 84, 210); c.fill();
    c.strokeStyle = "#0d0d16"; c.lineWidth = 3; line(c, 276, 0, 276, 44);
    c.fillStyle = teal ? "#17a398" : "#c25e33";
    c.beginPath(); c.moveTo(240, 78); c.quadraticCurveTo(276, 34, 312, 78); c.closePath(); c.fill();
    c.strokeStyle = "rgba(0,0,0,0.45)"; c.lineWidth = 2.4;
    c.beginPath(); c.moveTo(240, 78); c.quadraticCurveTo(276, 34, 312, 78); c.stroke();
    c.fillStyle = teal ? "#0f5f58" : "#8c4222"; ell(c, 276, 78, 36, 7.5); c.fill();
    c.fillStyle = teal ? "#b8fff4" : "#ffe6b0"; circ(c, 276, 80, 9); c.fill();
  }

  function wheel(c, x, y, r, flat) {
    c.save();
    if (flat) { c.translate(x, y + r); c.scale(1, 0.8); c.translate(-x, -(y + r)); }
    c.strokeStyle = "#14161f"; c.lineWidth = 11; circ(c, x, y, r); c.stroke();
    c.strokeStyle = "#c7d0dd"; c.lineWidth = 3; circ(c, x, y, r - 7); c.stroke();
    c.strokeStyle = "rgba(199,208,221,0.55)"; c.lineWidth = 1.6;
    for (var i = 0; i < 12; i++) {
      var a = i * Math.PI / 6;
      line(c, x, y, x + Math.cos(a) * (r - 8), y + Math.sin(a) * (r - 8));
    }
    c.fillStyle = "#8a94a8"; circ(c, x, y, 6); c.fill();
    c.restore();
    if (flat) { // the sad bulge where the air used to be
      c.fillStyle = "#14161f"; ell(c, x, y + r - 4, 30, 9); c.fill();
    }
  }

  function bike(c, changed) {
    var rear = { x: 150, y: 420 }, front = { x: 362, y: 420 }, bb = { x: 256, y: 426 };
    var seat = { x: 200, y: 334 }, head = { x: 342, y: 340 };
    // Repair stand holding the bike up.
    c.strokeStyle = "#39415c"; c.lineWidth = 8; c.lineCap = "round";
    line(c, 256, 500, 256, 392); line(c, 256, 392, 226, 366);
    line(c, 256, 500, 214, 512); line(c, 256, 500, 300, 512);
    c.fillStyle = "#39415c"; rr(c, 214, 356, 26, 14, 4); c.fill();
    wheel(c, rear.x, rear.y, 58, !!changed.flat);
    wheel(c, front.x, front.y, 58, false);
    // Mudguards.
    c.strokeStyle = "#57617e"; c.lineWidth = 5;
    c.beginPath(); c.arc(rear.x, rear.y, 64, Math.PI * 1.08, Math.PI * 1.72); c.stroke();
    c.beginPath(); c.arc(front.x, front.y, 64, Math.PI * 1.2, Math.PI * 1.85); c.stroke();
    // Chain first (behind frame), unless it vanished.
    if (!changed.chain) {
      c.strokeStyle = "#aab4c6"; c.lineWidth = 3.4;
      line(c, rear.x, rear.y - 9, bb.x, bb.y - 15);
      line(c, rear.x, rear.y + 9, bb.x, bb.y + 15);
    }
    // Frame.
    var frameCol = changed.frame ? "#f07818" : "#12a3a3";
    c.strokeStyle = frameCol; c.lineWidth = 9; c.lineJoin = "round"; c.lineCap = "round";
    line(c, seat.x, seat.y, head.x, head.y);          // top tube
    line(c, head.x, head.y, bb.x, bb.y);              // down tube
    line(c, seat.x, seat.y, bb.x, bb.y);              // seat tube
    c.lineWidth = 6;
    line(c, seat.x, seat.y, rear.x, rear.y);          // seat stay
    line(c, bb.x, bb.y, rear.x, rear.y);              // chain stay
    line(c, head.x, head.y, front.x, front.y);        // fork
    c.strokeStyle = "rgba(255,255,255,0.35)"; c.lineWidth = 2.4;
    line(c, seat.x + 4, seat.y - 3, head.x - 4, head.y - 3);
    // Crank + pedals.
    c.strokeStyle = "#c7d0dd"; c.lineWidth = 4; circ(c, bb.x, bb.y, 16); c.stroke();
    c.lineWidth = 5; line(c, bb.x, bb.y, bb.x - 20, bb.y + 22); line(c, bb.x, bb.y, bb.x + 20, bb.y - 22);
    c.fillStyle = "#22252e"; rr(c, bb.x - 32, bb.y + 20, 24, 7, 3); c.fill(); rr(c, bb.x + 10, bb.y - 29, 24, 7, 3); c.fill();
    // Seat post + saddle.
    c.strokeStyle = "#8a94a8"; c.lineWidth = 6; line(c, seat.x, seat.y, 196, 322);
    c.fillStyle = changed.saddle ? "#d93b3b" : "#6e4525";
    c.beginPath(); c.moveTo(172, 320); c.quadraticCurveTo(196, 306, 222, 318);
    c.quadraticCurveTo(198, 328, 172, 320); c.closePath(); c.fill();
    // Stem + swept handlebar + grips + bell.
    c.strokeStyle = "#8a94a8"; c.lineWidth = 6; line(c, head.x, head.y, 350, 320);
    c.strokeStyle = "#c7d0dd"; c.lineWidth = 5;
    c.beginPath(); c.moveTo(322, 312); c.quadraticCurveTo(352, 302, 366, 318); c.stroke();
    c.strokeStyle = "#6e4525"; c.lineWidth = 8;
    line(c, 322, 312, 332, 310); line(c, 358, 314, 366, 318);
    if (!changed.bell) {
      c.fillStyle = "#f2c230"; c.beginPath(); c.arc(352, 316, 9, Math.PI, 0); c.closePath(); c.fill();
      c.fillStyle = "#b8860b"; c.fillRect(343, 315, 18, 3);
      c.fillStyle = "#fff3b0"; circ(c, 348, 310, 2.6); c.fill();
    }
    // Basket on the front with a baguette, because night shifts need snacks.
    c.fillStyle = "#a9743f";
    c.beginPath(); c.moveTo(372, 348); c.lineTo(420, 348); c.lineTo(412, 388); c.lineTo(380, 388); c.closePath(); c.fill();
    c.strokeStyle = "rgba(70,45,20,0.65)"; c.lineWidth = 2.4;
    line(c, 374, 360, 418, 360); line(c, 377, 374, 415, 374);
    line(c, 386, 348, 390, 388); line(c, 398, 348, 398, 388); line(c, 410, 348, 406, 388);
    c.strokeStyle = "#e3b94e"; c.lineWidth = 9; c.lineCap = "round";
    line(c, 388, 350, 376, 318);
    c.strokeStyle = "#c98d3c"; c.lineWidth = 3;
    line(c, 382, 334, 388, 330); line(c, 379, 326, 385, 322);
  }

  function benchAndPump(c, changed) {
    // A second wheel leaning behind the bench.
    c.strokeStyle = "rgba(20,22,31,0.85)"; c.lineWidth = 9; circ(c, 500, 416, 44); c.stroke();
    c.strokeStyle = "rgba(160,170,190,0.5)"; c.lineWidth = 2; circ(c, 500, 416, 37); c.stroke();
    for (var i = 0; i < 8; i++) {
      var a = i * Math.PI / 4;
      line(c, 500, 416, 500 + Math.cos(a) * 36, 416 + Math.sin(a) * 36);
    }
    // Workbench.
    c.fillStyle = "#6b4a33"; c.fillRect(398, 344, 146, 13);
    c.fillStyle = "#54382a"; c.fillRect(404, 357, 10, 92); c.fillRect(526, 357, 10, 92);
    c.fillRect(404, 420, 132, 8);
    // Toolbox: shut, or lid flipped open with tools poking out.
    if (changed.toolbox) {
      c.fillStyle = "#a83232";
      c.beginPath(); c.moveTo(424, 322); c.lineTo(414, 292); c.lineTo(472, 284); c.lineTo(480, 318); c.closePath(); c.fill();
      c.strokeStyle = "#c7d0dd"; c.lineWidth = 5; c.lineCap = "round";
      line(c, 440, 318, 434, 296); line(c, 458, 318, 462, 294);
      c.strokeStyle = "#e4572e"; line(c, 449, 318, 448, 300);
    }
    c.fillStyle = "#c23b3b"; rr(c, 422, 318, 60, 27, 4); c.fill();
    c.fillStyle = "#8f2626"; c.fillRect(422, 318, 60, 7);
    c.strokeStyle = "#5e1a1a"; c.lineWidth = 4;
    c.beginPath(); c.arc(452, 318, 15, Math.PI, 0); c.stroke();
    c.fillStyle = "#f2c230"; rr(c, 446, 330, 12, 9, 2); c.fill();
    // Mug of tea (can vanish), steam curls either way it stays.
    if (!changed.mug) {
      c.fillStyle = "#3f8cff"; rr(c, 502, 318, 24, 26, 4); c.fill();
      c.strokeStyle = "#3f8cff"; c.lineWidth = 5;
      c.beginPath(); c.arc(530, 331, 8, -1.2, 1.2); c.stroke();
      c.fillStyle = "#fff"; c.font = "bold 13px Georgia, serif"; c.textAlign = "center";
      c.fillText("☕", 514, 337);
      c.strokeStyle = "rgba(255,255,255,0.65)"; c.lineWidth = 2.6; c.lineCap = "round";
      c.beginPath(); c.moveTo(508, 312); c.quadraticCurveTo(503, 302, 508, 294); c.stroke();
      c.beginPath(); c.moveTo(518, 312); c.quadraticCurveTo(513, 302, 518, 294); c.stroke();
    }
    // Scattered bolts + a rag on the bench.
    c.fillStyle = "#c7d0dd";
    [[492, 340], [500, 336], [486, 334]].forEach(function (p) { circ(c, p[0], p[1], 3); c.fill(); });
    c.fillStyle = "#4d7a8a"; ell(c, 430, 340, 16, 5); c.fill();
    // Floor pump: red, or yellow when changed.
    var pumpCol = changed.pump ? "#f2c230" : "#c23b3b";
    c.strokeStyle = "#22252e"; c.lineWidth = 5; c.lineCap = "round";
    c.beginPath(); c.moveTo(516, 420); c.quadraticCurveTo(492, 446, 500, 478); c.stroke();
    c.fillStyle = pumpCol; rr(c, 508, 414, 16, 74, 6); c.fill();
    c.strokeStyle = "#8a94a8"; c.lineWidth = 5; line(c, 516, 414, 516, 400);
    c.strokeStyle = "#6e4525"; c.lineWidth = 8; line(c, 498, 398, 534, 398);
    c.fillStyle = "#22252e"; c.fillRect(496, 486, 42, 8);
    c.fillStyle = "#f4efdc"; circ(c, 516, 428, 7); c.fill();
    c.strokeStyle = "#c0392b"; c.lineWidth = 2; line(c, 516, 428, 520, 423);
  }

  function floorLife(c, changed, t) {
    // Rug with stripes.
    c.fillStyle = "#5d2a4a"; ell(c, 376, 522, 158, 31); c.fill();
    c.fillStyle = changed.rug ? "#2a7a8c" : "#c9973f"; ell(c, 376, 522, 128, 23); c.fill();
    c.fillStyle = "#7a355e"; ell(c, 376, 522, 96, 16); c.fill();
    c.fillStyle = "#5d2a4a"; ell(c, 376, 522, 62, 10); c.fill();
    // Oil stain.
    if (changed.oil) {
      c.fillStyle = "rgba(8,8,14,0.85)";
      ell(c, 96, 528, 34, 11); c.fill(); ell(c, 122, 520, 16, 7); c.fill(); ell(c, 72, 536, 14, 6); c.fill();
      c.fillStyle = "rgba(140,170,255,0.35)"; ell(c, 88, 524, 12, 3.4); c.fill();
    }
    // Crate of inner tubes, bottom centre-left.
    c.fillStyle = "#7a5636"; rr(c, 196, 496, 74, 42, 3); c.fill();
    c.strokeStyle = "rgba(0,0,0,0.35)"; c.lineWidth = 3;
    line(c, 196, 510, 270, 510); line(c, 196, 524, 270, 524);
    c.strokeStyle = "#191c26"; c.lineWidth = 7;
    circ(c, 216, 494, 13); c.stroke(); circ(c, 242, 490, 15); c.stroke();
    c.fillStyle = "#e8dcc0"; c.font = "bold 10px Georgia, serif"; c.textAlign = "center";
    c.fillText("SPARES", 233, 520);
    // Big plant in the corner; a flower can appear.
    c.fillStyle = "#b5542d";
    c.beginPath(); c.moveTo(28, 478); c.lineTo(78, 478); c.lineTo(70, 528); c.lineTo(36, 528); c.closePath(); c.fill();
    c.fillStyle = "#96431f"; c.fillRect(24, 468, 58, 13);
    c.strokeStyle = "#2f7d4a"; c.lineWidth = 5; c.lineCap = "round";
    var leaves = [[53, 468, 26, 420], [53, 468, 44, 408], [53, 468, 64, 404], [53, 468, 84, 424], [53, 468, 36, 438], [53, 468, 76, 446]];
    leaves.forEach(function (l) {
      c.beginPath(); c.moveTo(l[0], l[1]); c.quadraticCurveTo((l[0] + l[2]) / 2, l[1] - 26, l[2], l[3]); c.stroke();
      c.fillStyle = "#3f9e5f"; ell(c, l[2], l[3], 11, 6); c.fill();
    });
    if (changed.plant) {
      c.fillStyle = "#ff8fa3";
      for (var p = 0; p < 5; p++) {
        var a = p * Math.PI * 2 / 5;
        circ(c, 64 + Math.cos(a) * 9, 404 + Math.sin(a) * 9, 7); c.fill();
      }
      c.fillStyle = "#ffd166"; circ(c, 64, 404, 6); c.fill();
    }
    // The cat, asleep on the rug — or suddenly very awake.
    var awake = !!changed.cat;
    var breathe = Math.sin(t * 1.6) * 1.6;
    c.fillStyle = "#e08a3c"; ell(c, 448, 508, 44, 20 + breathe * 0.4); c.fill();
    c.strokeStyle = "#c96f28"; c.lineWidth = 4;
    line(c, 428, 494, 430, 508); line(c, 446, 491, 448, 506); line(c, 464, 494, 462, 508);
    // Tail curled round, tip flicking when awake.
    c.strokeStyle = "#e08a3c"; c.lineWidth = 9; c.lineCap = "round";
    c.beginPath(); c.moveTo(488, 514); c.quadraticCurveTo(512, 524, 496, 500 + (awake ? -8 : 0)); c.stroke();
    c.strokeStyle = "#c96f28"; c.lineWidth = 4;
    line(c, 502, 512, 496, 504);
    // Head resting on paws.
    c.fillStyle = "#eda04e"; circ(c, 412, 498, 21); c.fill();
    c.beginPath(); // ears
    c.moveTo(398, 484); c.lineTo(394, 466); c.lineTo(410, 478); c.closePath();
    c.moveTo(420, 480); c.lineTo(428, 464); c.lineTo(432, 482); c.closePath(); c.fill();
    c.fillStyle = "#f7c8c8";
    c.beginPath(); c.moveTo(400, 481); c.lineTo(398, 472); c.lineTo(406, 478); c.closePath();
    c.moveTo(423, 478); c.lineTo(427, 470); c.lineTo(429, 480); c.closePath(); c.fill();
    if (awake) {
      c.fillStyle = "#fff"; circ(c, 404, 496, 6); c.fill(); circ(c, 421, 496, 6); c.fill();
      c.fillStyle = "#1c2430"; circ(c, 404, 496, 3); c.fill(); circ(c, 421, 496, 3); c.fill();
      c.fillStyle = "#fff"; circ(c, 405, 494, 1.2); c.fill(); circ(c, 422, 494, 1.2); c.fill();
    } else {
      c.strokeStyle = "#8a4d16"; c.lineWidth = 2.6;
      c.beginPath(); c.arc(404, 494, 5, 0.15 * Math.PI, 0.85 * Math.PI); c.stroke();
      c.beginPath(); c.arc(421, 494, 5, 0.15 * Math.PI, 0.85 * Math.PI); c.stroke();
      c.fillStyle = "rgba(220,230,255,0.9)"; c.font = "bold 17px Georgia, serif"; c.textAlign = "left";
      c.fillText("z", 436, 472); c.font = "bold 22px Georgia, serif"; c.fillText("z", 448, 452);
      c.font = "bold 28px Georgia, serif"; c.fillText("z", 463, 428);
    }
    c.fillStyle = "#d96a7a"; ell(c, 412, 505, 3.4, 2.4); c.fill(); // nose
    c.strokeStyle = "rgba(255,255,255,0.75)"; c.lineWidth = 1.6;
    line(c, 396, 503, 382, 500); line(c, 396, 507, 383, 508);
    line(c, 428, 503, 442, 500); line(c, 428, 507, 441, 508);
    c.fillStyle = "#eda04e"; ell(c, 404, 520, 13, 6); c.fill(); ell(c, 428, 520, 13, 6); c.fill();
  }

  function drawShop(c, changed, tint, t) {
    wallAndFloor(c, tint);
    window_(c, changed, t);
    pegboard(c, changed);
    posterAndClock(c, changed);
    shelfAndCalendar(c, changed);
    hangingTires(c, changed);
    benchAndPump(c, changed);
    bike(c, changed);
    floorLife(c, changed, t);
    lamp(c, changed, t);
    stringLights(c, changed);
    // Soft vignette so the panels feel like lamplit photographs.
    var v = c.createRadialGradient(276, 280, 240, 276, 280, 470);
    v.addColorStop(0, "rgba(0,0,0,0)"); v.addColorStop(1, "rgba(0,0,10,0.34)");
    c.fillStyle = v; c.fillRect(0, 0, 552, 560);
  }

  window.NightShop = window.NightShop || {};
  window.NightShop.drawShop = drawShop;
})();
