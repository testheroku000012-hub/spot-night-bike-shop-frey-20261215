/* Last Shift: Night Bike Shop — game state, input and HUD.
   Two panels of the same shop; the right one has quietly changed.
   Click a changed detail on either panel to mark it. Five levels,
   a ticking clock, combos for clean streaks, hints when stuck. */
(function () {
  "use strict";
  var NS = window.NightShop;
  var canvas = document.getElementById("game");
  var c = canvas.getContext("2d");
  var W = 1152, H = 720;
  var PANEL_Y = 106, PANEL_W = 552, PANEL_H = 560;
  var LEFT_X = 16, RIGHT_X = 584;

  var shot = null;
  try { shot = new URLSearchParams(window.location.search).get("shot"); } catch (e) { shot = null; }

  var S = {
    screen: "start",           // start | play | paused | clear | over | win
    level: 0, found: [],       // found difference ids, in find order
    score: 0, combo: 0, bestCombo: 0, mistakes: 0,
    timeLeft: 0, timeTotal: 1, hintsLeft: 0,
    toast: "", toastUntil: 0,
    hintId: null, hintUntil: 0,
    wrongMark: null,           // {panel, x, y, until}
    shakeUntil: 0, shakePanel: 0,
    cursor: { panel: 1, x: 276, y: 280, shown: false },
    lastTickSecond: -1, clearBonus: 0, frozen: false
  };

  function level() { return NS.LEVELS[S.level]; }
  function remaining() { return level().diffs.length - S.found.length; }

  function startLevel(idx, keepScore) {
    S.level = idx;
    S.found = [];
    S.combo = 0;
    S.timeTotal = level().time;
    S.timeLeft = level().time;
    S.hintsLeft = level().hints;
    S.hintId = null; S.wrongMark = null;
    S.lastTickSecond = -1;
    if (!keepScore) { S.score = 0; S.mistakes = 0; S.bestCombo = 0; }
    S.screen = "play";
    toast("Level " + (idx + 1) + " — " + level().name + ": find " + level().diffs.length + " changes", 3.2);
  }

  function toast(msg, secs) {
    S.toast = msg;
    S.toastUntil = performance.now() / 1000 + (secs || 2.6);
  }

  function markAt(panel, x, y) {
    if (S.screen !== "play") return;
    var diffs = level().diffs;
    for (var i = 0; i < diffs.length; i++) {
      var id = diffs[i];
      if (S.found.indexOf(id) >= 0) continue;
      var d = NS.DIFFS[id];
      var dx = x - d.x, dy = y - d.y;
      if (dx * dx + dy * dy <= d.r * d.r) {
        S.found.push(id);
        S.combo += 1;
        S.bestCombo = Math.max(S.bestCombo, S.combo);
        var gained = 100 + (S.combo - 1) * 25;
        S.score += gained;
        if (S.hintId === id) S.hintId = null;
        NS.audio.find(S.combo);
        toast("Found: " + d.label + "  (+" + gained + ")", 2.8);
        if (remaining() === 0) levelCleared();
        return;
      }
    }
    // Wrong spot: lose time, break the combo, shake that panel.
    S.combo = 0;
    S.mistakes += 1;
    S.timeLeft = Math.max(0, S.timeLeft - 5);
    var now = performance.now() / 1000;
    S.wrongMark = { panel: panel, x: x, y: y, until: now + 0.8 };
    S.shakePanel = panel; S.shakeUntil = now + 0.35;
    NS.audio.wrong();
    toast("Nothing changed there — minus 5 seconds", 1.8);
    if (S.timeLeft <= 0) gameOver();
  }

  function levelCleared() {
    S.clearBonus = Math.round(S.timeLeft) * 5;
    S.score += S.clearBonus;
    if (S.level >= NS.LEVELS.length - 1) {
      S.screen = "win"; NS.audio.win();
    } else {
      S.screen = "clear"; NS.audio.clear();
    }
  }

  function gameOver() {
    if (S.screen !== "play") return;
    S.screen = "over"; NS.audio.over();
  }

  function useHint() {
    if (S.screen !== "play" || S.hintsLeft <= 0) return;
    var open = level().diffs.filter(function (id) { return S.found.indexOf(id) < 0; });
    if (!open.length) return;
    S.hintsLeft -= 1;
    S.score = Math.max(0, S.score - 30);
    S.hintId = open[Math.floor(Math.random() * open.length)];
    S.hintUntil = performance.now() / 1000 + 2.6;
    NS.audio.hint();
    toast("Hint: watch the pulsing ring  (−30)", 2.2);
  }

  /* ---------- drawing ---------- */

  function rr(x, y, w, h, r) {
    c.beginPath();
    c.moveTo(x + r, y);
    c.arcTo(x + w, y, x + w, y + h, r);
    c.arcTo(x + w, y + h, x, y + h, r);
    c.arcTo(x, y + h, x, y, r);
    c.arcTo(x, y, x + w, y, r);
    c.closePath();
  }
  function text(str, x, y, size, col, align, bold) {
    c.fillStyle = col;
    c.font = (bold ? "bold " : "") + size + "px Georgia, serif";
    c.textAlign = align || "left";
    c.textBaseline = "middle";
    c.fillText(str, x, y);
  }

  function drawPanel(panel, changed, t) {
    var px = panel === 0 ? LEFT_X : RIGHT_X;
    var now = performance.now() / 1000;
    var shake = 0;
    if (S.shakePanel === panel && now < S.shakeUntil) {
      shake = Math.sin((S.shakeUntil - now) * 55) * 5;
    }
    c.save();
    rr(px, PANEL_Y, PANEL_W, PANEL_H, 10); c.clip();
    c.translate(px + shake, PANEL_Y);
    NS.drawShop(c, changed, level().tint, t);
    // Found markers: numbered rings on both panels.
    S.found.forEach(function (id, i) {
      var d = NS.DIFFS[id];
      c.strokeStyle = "#39e6a3"; c.lineWidth = 3.5;
      c.beginPath(); c.arc(d.x, d.y, Math.min(d.r, 34), 0, Math.PI * 2); c.stroke();
      c.fillStyle = "#39e6a3";
      c.beginPath(); c.arc(d.x + Math.min(d.r, 34) * 0.72, d.y - Math.min(d.r, 34) * 0.72, 12, 0, Math.PI * 2); c.fill();
      text(String(i + 1), d.x + Math.min(d.r, 34) * 0.72, d.y - Math.min(d.r, 34) * 0.72 + 1, 14, "#0b2e20", "center", true);
    });
    // Hint ring pulses on the right panel.
    if (panel === 1 && S.hintId && now < S.hintUntil && S.found.indexOf(S.hintId) < 0) {
      var hd = NS.DIFFS[S.hintId];
      var pulse = 30 + Math.sin(now * 6) * 8;
      c.strokeStyle = "#ffd166"; c.lineWidth = 4;
      c.beginPath(); c.arc(hd.x, hd.y, pulse, 0, Math.PI * 2); c.stroke();
      c.strokeStyle = "rgba(255,209,102,0.45)"; c.lineWidth = 9;
      c.beginPath(); c.arc(hd.x, hd.y, pulse + 7, 0, Math.PI * 2); c.stroke();
    }
    // Wrong-click X.
    if (S.wrongMark && S.wrongMark.panel === panel && now < S.wrongMark.until) {
      var m = S.wrongMark;
      c.strokeStyle = "#ff5d5d"; c.lineWidth = 6; c.lineCap = "round";
      c.beginPath();
      c.moveTo(m.x - 15, m.y - 15); c.lineTo(m.x + 15, m.y + 15);
      c.moveTo(m.x + 15, m.y - 15); c.lineTo(m.x - 15, m.y + 15);
      c.stroke();
    }
    // Keyboard cursor.
    if (S.cursor.shown && S.cursor.panel === panel && S.screen === "play") {
      var cu = S.cursor;
      c.strokeStyle = "#ffffff"; c.lineWidth = 2.5;
      c.beginPath(); c.arc(cu.x, cu.y, 17, 0, Math.PI * 2); c.stroke();
      c.beginPath();
      c.moveTo(cu.x - 26, cu.y); c.lineTo(cu.x - 10, cu.y);
      c.moveTo(cu.x + 10, cu.y); c.lineTo(cu.x + 26, cu.y);
      c.moveTo(cu.x, cu.y - 26); c.lineTo(cu.x, cu.y - 10);
      c.moveTo(cu.x, cu.y + 10); c.lineTo(cu.x, cu.y + 26);
      c.stroke();
      c.fillStyle = "#ffd166";
      c.beginPath(); c.arc(cu.x, cu.y, 3, 0, Math.PI * 2); c.fill();
    }
    c.restore();
    c.strokeStyle = panel === 0 ? "#3d4a75" : "#8a6a35"; c.lineWidth = 3;
    rr(px, PANEL_Y, PANEL_W, PANEL_H, 10); c.stroke();
    // Caption pill tucked inside the panel's top-left corner.
    c.fillStyle = "rgba(8,10,24,0.78)";
    rr(px + 10, PANEL_Y + 10, 196, 24, 12); c.fill();
    text(panel === 0 ? "THE SHOP AT DUSK" : "THE SHOP AT MIDNIGHT",
      px + 108, PANEL_Y + 23, 13.5, panel === 0 ? "#9db2e8" : "#ffd98a", "center", true);
  }

  function drawHUD() {
    var now = performance.now() / 1000;
    text("LAST SHIFT", 20, 30, 27, "#ffd98a", "left", true);
    text("Night Bike Shop", 20, 58, 16, "#9db2e8", "left", false);
    text("Level " + (S.level + 1) + " / " + NS.LEVELS.length + " · " + level().name,
      20, 84, 15, "#cdd8f5", "left", false);

    // The big counter, dead centre.
    var left = remaining();
    c.fillStyle = "rgba(255,209,102,0.12)";
    rr(W / 2 - 168, 10, 336, 62, 14); c.fill();
    c.strokeStyle = "#8a6a35"; c.lineWidth = 2; rr(W / 2 - 168, 10, 336, 62, 14); c.stroke();
    text(left + (left === 1 ? " LEFT TO FIND" : " LEFT TO FIND"), W / 2, 42, 34, "#ffd166", "center", true);
    // Found pips under the counter.
    var total = level().diffs.length;
    for (var i = 0; i < total; i++) {
      var px = W / 2 + (i - (total - 1) / 2) * 26;
      c.fillStyle = i < S.found.length ? "#39e6a3" : "rgba(255,255,255,0.18)";
      c.beginPath(); c.arc(px, 88, 8, 0, Math.PI * 2); c.fill();
      if (i < S.found.length) text(String(i + 1), px, 89, 11, "#0b2e20", "center", true);
    }

    text("SCORE " + S.score, W - 20, 30, 24, "#ffffff", "right", true);
    text(S.combo > 1 ? "COMBO x" + S.combo + "  ·  next +" + (100 + S.combo * 25) : "combo ready",
      W - 20, 58, 15, S.combo > 1 ? "#39e6a3" : "#7e8db5", "right", S.combo > 1);
    text("hints " + S.hintsLeft + "  ·  " + Math.ceil(S.timeLeft) + "s left" +
      (NS.audio.isMuted() ? "  ·  muted" : ""), W - 20, 82, 14,
      S.timeLeft <= 10 ? "#ff8a8a" : "#9db2e8", "right", false);

    // Timer bar across the top of the panels.
    var frac = Math.max(0, S.timeLeft / S.timeTotal);
    c.fillStyle = "rgba(255,255,255,0.12)"; rr(16, 96, W - 32, 7, 3); c.fill();
    c.fillStyle = frac < 0.22 ? "#ff5d5d" : frac < 0.45 ? "#ffb703" : "#39e6a3";
    if (frac > 0) { rr(16, 96, (W - 32) * frac, 7, 3); c.fill(); }
  }

  var BUTTONS = [
    { id: "hint", label: "Hint (H)", x: 16, w: 118 },
    { id: "pause", label: "Pause (P)", x: 146, w: 128 },
    { id: "restart", label: "Restart (R)", x: 286, w: 140 },
    { id: "mute", label: "Mute (M)", x: W - 146, w: 130 }
  ];
  function drawFooter() {
    var now = performance.now() / 1000;
    BUTTONS.forEach(function (b) {
      var label = b.id === "mute" && NS.audio.isMuted() ? "Unmute (M)" : b.label;
      c.fillStyle = "#232c4d"; rr(b.x, H - 38, b.w, 30, 8); c.fill();
      c.strokeStyle = "#3d4a75"; c.lineWidth = 2; rr(b.x, H - 38, b.w, 30, 8); c.stroke();
      text(label, b.x + b.w / 2, H - 22, 15, "#e8ecff", "center", true);
    });
    if (S.toast && now < S.toastUntil) {
      c.font = "bold 19px Georgia, serif";
      var tw = c.measureText(S.toast).width + 44;
      c.fillStyle = "rgba(10,14,30,0.92)"; rr(W / 2 - tw / 2, H - 84, tw, 36, 18); c.fill();
      c.strokeStyle = "#8a6a35"; c.lineWidth = 2; rr(W / 2 - tw / 2, H - 84, tw, 36, 18); c.stroke();
      text(S.toast, W / 2, H - 65, 19, "#ffe6b0", "center", true);
    } else {
      text("Click a changed detail on either panel · arrows/WASD + Enter works too",
        W / 2, H - 23, 15, "#7e8db5", "center", false);
    }
  }

  function overlay(title, lines, prompt, accent) {
    c.fillStyle = "rgba(6,8,20,0.72)"; c.fillRect(0, 0, W, H);
    c.fillStyle = "#161e3a"; rr(W / 2 - 330, 168, 660, 384, 20); c.fill();
    c.strokeStyle = accent || "#8a6a35"; c.lineWidth = 3; rr(W / 2 - 330, 168, 660, 384, 20); c.stroke();
    text(title, W / 2, 232, 44, "#ffd98a", "center", true);
    lines.forEach(function (ln, i) {
      text(ln, W / 2, 292 + i * 34, 20, "#dbe4ff", "center", false);
    });
    var pulse = 0.72 + Math.sin(performance.now() / 320) * 0.28;
    c.globalAlpha = S.frozen ? 1 : pulse;
    text(prompt, W / 2, 512, 22, "#39e6a3", "center", true);
    c.globalAlpha = 1;
  }

  function draw(t) {
    c.fillStyle = "#0b0e1a"; c.fillRect(0, 0, W, H);
    var changed = {};
    level().diffs.forEach(function (id) { changed[id] = true; });
    drawPanel(0, {}, t);
    drawPanel(1, changed, t);
    drawHUD();
    drawFooter();
    if (S.screen === "start") {
      overlay("LAST SHIFT", [
        "The night bike shop, twice. Something changed",
        "between dusk and midnight — the cat knows what.",
        "",
        "Find every difference before the clock runs out.",
        "Wrong clicks cost 5 seconds. Hints cost 30 points.",
        "Clean streaks build your combo. Five levels tonight."
      ], "Click or press Enter to start the shift", "#8a6a35");
    } else if (S.screen === "paused") {
      overlay("PAUSED", ["The shop holds its breath.", "", "Score " + S.score + " · " + remaining() + " left to find"],
        "Press P or click to resume", "#3d4a75");
    } else if (S.screen === "clear") {
      overlay("LEVEL CLEAR", [
        level().name + " — every change spotted.",
        "Time bonus +" + S.clearBonus + "   ·   Score " + S.score,
        "Best combo x" + S.bestCombo + "   ·   Mistakes " + S.mistakes
      ], "Click or press Enter for level " + (S.level + 2), "#39e6a3");
    } else if (S.screen === "over") {
      overlay("CLOSING TIME", [
        "The clock beat you on " + level().name + ".",
        remaining() + " change" + (remaining() === 1 ? "" : "s") + " stayed hidden.",
        "Score " + S.score + "   ·   Best combo x" + S.bestCombo
      ], "Click or press Enter to try the shift again", "#ff5d5d");
    } else if (S.screen === "win") {
      overlay("SHIFT COMPLETE", [
        "Every change in the shop, found. The cat approves.",
        "Final score " + S.score + "   ·   Best combo x" + S.bestCombo,
        "Mistakes " + S.mistakes + "   ·   Five levels cleared"
      ], "Click or press Enter to work another night", "#ffd166");
    }
  }

  /* ---------- loop ---------- */
  var lastMs = performance.now();
  function frame(nowMs) {
    var dt = Math.min(0.05, (nowMs - lastMs) / 1000);
    lastMs = nowMs;
    if (S.screen === "play" && !S.frozen) {
      S.timeLeft -= dt;
      var sec = Math.ceil(S.timeLeft);
      if (sec <= 10 && sec >= 1 && sec !== S.lastTickSecond) {
        S.lastTickSecond = sec; NS.audio.tick();
      }
      if (S.timeLeft <= 0) { S.timeLeft = 0; gameOver(); }
    }
    draw(S.frozen ? 2.4 : nowMs / 1000);
    requestAnimationFrame(frame);
  }

  /* ---------- input ---------- */
  function toCanvas(evt) {
    var rect = canvas.getBoundingClientRect();
    return {
      x: (evt.clientX - rect.left) * (W / rect.width),
      y: (evt.clientY - rect.top) * (H / rect.height)
    };
  }

  function advance() {
    NS.audio.unlock();
    if (S.screen === "start" || S.screen === "over" || S.screen === "win") startLevel(0, false);
    else if (S.screen === "clear") startLevel(S.level + 1, true);
    else if (S.screen === "paused") S.screen = "play";
  }

  canvas.addEventListener("pointerdown", function (evt) {
    var p = toCanvas(evt);
    NS.audio.unlock();
    for (var i = 0; i < BUTTONS.length; i++) {
      var b = BUTTONS[i];
      if (p.x >= b.x && p.x <= b.x + b.w && p.y >= H - 38 && p.y <= H - 8) {
        if (b.id === "hint") useHint();
        else if (b.id === "pause") { if (S.screen === "play") S.screen = "paused"; else if (S.screen === "paused") S.screen = "play"; }
        else if (b.id === "restart") startLevel(S.level, S.level > 0);
        else if (b.id === "mute") NS.audio.toggleMute();
        return;
      }
    }
    if (S.screen !== "play") { advance(); return; }
    S.cursor.shown = false;
    if (p.y >= PANEL_Y && p.y <= PANEL_Y + PANEL_H) {
      if (p.x >= LEFT_X && p.x <= LEFT_X + PANEL_W) markAt(0, p.x - LEFT_X, p.y - PANEL_Y);
      else if (p.x >= RIGHT_X && p.x <= RIGHT_X + PANEL_W) markAt(1, p.x - RIGHT_X, p.y - PANEL_Y);
    }
  });

  document.addEventListener("keydown", function (evt) {
    var k = evt.key.toLowerCase();
    NS.audio.unlock();
    if (k === "enter" || k === " ") {
      if (S.screen !== "play") { advance(); evt.preventDefault(); return; }
      if (S.cursor.shown) { markAt(S.cursor.panel, S.cursor.x, S.cursor.y); evt.preventDefault(); return; }
    }
    if (k === "h") useHint();
    else if (k === "m") NS.audio.toggleMute();
    else if (k === "p" || k === "escape") {
      if (S.screen === "play") S.screen = "paused";
      else if (S.screen === "paused") S.screen = "play";
    } else if (k === "r" && S.screen !== "start") startLevel(S.level, S.level > 0);
    else if (k === "tab") { S.cursor.panel = 1 - S.cursor.panel; S.cursor.shown = true; evt.preventDefault(); }
    else {
      var step = evt.shiftKey ? 6 : 22, moved = true;
      if (k === "arrowleft" || k === "a") S.cursor.x -= step;
      else if (k === "arrowright" || k === "d") S.cursor.x += step;
      else if (k === "arrowup" || k === "w") S.cursor.y -= step;
      else if (k === "arrowdown" || k === "s") S.cursor.y += step;
      else moved = false;
      if (moved) {
        S.cursor.shown = true;
        S.cursor.x = Math.max(8, Math.min(PANEL_W - 8, S.cursor.x));
        S.cursor.y = Math.max(8, Math.min(PANEL_H - 8, S.cursor.y));
        evt.preventDefault();
      }
    }
  });

  /* ---------- deterministic screenshot states ---------- */
  function applyShot(name) {
    S.frozen = true;
    if (name === "cover") {
      startLevel(0, false);
      S.found = ["clock", "moon", "sign"];
      S.score = 375; S.combo = 3; S.bestCombo = 3;
      S.timeLeft = 56;
      toast("Found: OPEN flipped to CLOSED  (+150)", 9999);
    } else if (name === "level3") {
      startLevel(2, false);
      S.found = ["wrench", "poster"];
      S.score = 1425; S.combo = 2; S.bestCombo = 4;
      S.timeLeft = 74;
      toast("Found: the poster bike turned blue  (+125)", 9999);
    } else if (name === "hint") {
      startLevel(1, false);
      S.found = ["frame"];
      S.score = 620; S.combo = 1; S.hintsLeft = 1;
      S.timeLeft = 68;
      S.hintId = "bell";
      S.hintUntil = performance.now() / 1000 + 9999;
      toast("Hint: watch the pulsing ring  (−30)", 9999);
    } else if (name === "win") {
      startLevel(4, false);
      S.found = level().diffs.slice();
      S.score = 4860; S.bestCombo = 7; S.mistakes = 4;
      S.timeLeft = 41; S.clearBonus = 205;
      S.screen = "win";
      S.toast = "";
    } else {
      S.frozen = false;
      return;
    }
    if (name !== "win") S.screen = "play";
  }

  if (shot) applyShot(shot);
  requestAnimationFrame(frame);
})();
