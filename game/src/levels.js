/* Last Shift: Night Bike Shop — level + difference catalogue.
   Every difference lives at a fixed spot in the 552x560 shop scene.
   The left panel is the shop as it was; the right panel is the shop
   after somebody (the cat? the night?) quietly changed things. */
(function () {
  "use strict";

  // id -> where it is (scene coords), how generous the click radius is,
  // and the toast line shown when a player spots it.
  var DIFFS = {
    clock:    { x: 503, y: 74,  r: 36, label: "the clock lost its hands" },
    moon:     { x: 148, y: 78,  r: 34, label: "the moon shrank to a crescent" },
    cat:      { x: 448, y: 500, r: 42, label: "the cat woke up" },
    sign:     { x: 111, y: 222, r: 40, label: "OPEN flipped to CLOSED" },
    lamp:     { x: 276, y: 66,  r: 40, label: "the hanging lamp turned teal" },
    frame:    { x: 240, y: 356, r: 46, label: "the repair bike changed colour" },
    chain:    { x: 268, y: 424, r: 40, label: "the chain vanished" },
    bell:     { x: 352, y: 316, r: 30, label: "the handlebar bell is gone" },
    saddle:   { x: 196, y: 318, r: 34, label: "the saddle turned red" },
    flat:     { x: 138, y: 442, r: 48, label: "the back tyre went flat" },
    toolbox:  { x: 452, y: 318, r: 40, label: "the toolbox lid flipped open" },
    wrench:   { x: 244, y: 104, r: 34, label: "a wrench left the pegboard" },
    jar:      { x: 300, y: 176, r: 32, label: "the green jar turned purple" },
    gear:     { x: 502, y: 196, r: 36, label: "the wall gear disappeared" },
    tires:    { x: 112, y: 300, r: 52, label: "one hanging tyre is missing" },
    keys:     { x: 386, y: 252, r: 30, label: "the shop keys are gone" },
    mug:      { x: 514, y: 320, r: 30, label: "the tea mug vanished" },
    poster:   { x: 424, y: 92,  r: 48, label: "the poster bike turned blue" },
    rain:     { x: 84,  y: 140, r: 48, label: "rain started on the window" },
    curtain:  { x: 178, y: 116, r: 36, label: "the curtain slid shut" },
    star:     { x: 66,  y: 62,  r: 30, label: "a shooting star appeared" },
    plant:    { x: 52,  y: 452, r: 40, label: "the plant grew a flower" },
    string:   { x: 356, y: 30,  r: 34, label: "a string-light bulb went out" },
    calendar: { x: 232, y: 252, r: 34, label: "the calendar jumped a day" },
    rug:      { x: 356, y: 522, r: 52, label: "the rug stripe changed colour" },
    oil:      { x: 96,  y: 528, r: 40, label: "a fresh oil stain appeared" },
    pump:     { x: 516, y: 452, r: 38, label: "the pump turned yellow" }
  };

  var LEVELS = [
    { name: "Closing Time",       time: 90,  hints: 2, tint: "#1b2440",
      diffs: ["clock", "moon", "cat", "sign", "lamp"] },
    { name: "The Repair Stand",   time: 100, hints: 2, tint: "#1d2138",
      diffs: ["frame", "chain", "bell", "saddle", "flat", "toolbox"] },
    { name: "Tool Wall",          time: 110, hints: 2, tint: "#201f36",
      diffs: ["wrench", "jar", "gear", "tires", "keys", "mug", "poster"] },
    { name: "Window Rain",        time: 120, hints: 2, tint: "#182238",
      diffs: ["rain", "curtain", "star", "plant", "string", "calendar", "rug", "oil"] },
    { name: "Midnight Inventory", time: 130, hints: 3, tint: "#161c33",
      diffs: ["clock", "frame", "cat", "sign", "jar", "gear", "bell", "moon", "pump"] }
  ];

  window.NightShop = window.NightShop || {};
  window.NightShop.DIFFS = DIFFS;
  window.NightShop.LEVELS = LEVELS;
  window.NightShop.SCENE_W = 552;
  window.NightShop.SCENE_H = 560;
})();
