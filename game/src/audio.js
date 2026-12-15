/* Last Shift: Night Bike Shop — tiny WebAudio synth. No audio files,
   every sound is a few oscillators: a shop bell for a find, a dull
   buzz for a wrong click, a soft chime for a hint, a little jingle
   when a level clears. */
(function () {
  "use strict";
  var ctx = null, muted = false;

  function ensure() {
    if (!ctx) {
      var AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return null;
      ctx = new AC();
    }
    if (ctx.state === "suspended") ctx.resume();
    return ctx;
  }

  function tone(freq, at, dur, type, vol, slideTo) {
    if (muted) return;
    var ac = ensure(); if (!ac) return;
    var t0 = ac.currentTime + at;
    var osc = ac.createOscillator(), gain = ac.createGain();
    osc.type = type || "sine";
    osc.frequency.setValueAtTime(freq, t0);
    if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, t0 + dur);
    gain.gain.setValueAtTime(0.0001, t0);
    gain.gain.exponentialRampToValueAtTime(vol || 0.16, t0 + 0.012);
    gain.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    osc.connect(gain); gain.connect(ac.destination);
    osc.start(t0); osc.stop(t0 + dur + 0.05);
  }

  window.NightShop = window.NightShop || {};
  window.NightShop.audio = {
    unlock: function () { ensure(); },
    toggleMute: function () { muted = !muted; return muted; },
    isMuted: function () { return muted; },
    find: function (combo) {
      var base = 660 + Math.min(combo, 8) * 55;
      tone(base, 0, 0.22, "triangle", 0.2);
      tone(base * 1.5, 0.07, 0.3, "sine", 0.16);
      tone(base * 2, 0.14, 0.36, "sine", 0.08);
    },
    wrong: function () { tone(150, 0, 0.24, "sawtooth", 0.1, 95); },
    hint: function () { tone(1046, 0, 0.3, "sine", 0.12); tone(1568, 0.1, 0.4, "sine", 0.09); },
    tick: function () { tone(1180, 0, 0.06, "square", 0.045); },
    clear: function () {
      [523, 659, 784, 1046].forEach(function (f, i) { tone(f, i * 0.11, 0.42, "triangle", 0.17); });
    },
    over: function () {
      [392, 330, 262].forEach(function (f, i) { tone(f, i * 0.17, 0.45, "triangle", 0.15); });
    },
    win: function () {
      [523, 659, 784, 1046, 784, 1046, 1318].forEach(function (f, i) {
        tone(f, i * 0.13, 0.5, "triangle", 0.17);
      });
    }
  };
})();
