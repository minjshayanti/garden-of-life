/*
 * garden.js — renders the evolving, painterly garden into <svg id="garden">.
 *
 * INTERFACE (called by game-engine.js after every choice and on reset):
 *   renderGarden(state)
 *     state = { step, history, prediction, predictionVisible, currentLocation, finished }
 *
 * Visual rules:
 *   - Sky, sun/moon, stars and landscape tint follow the time of the current stage
 *     (sunrise -> daylight -> sunset -> starry night once finished).
 *   - Each history entry grows a plant in its own plot:
 *       match === true   -> "structured": symmetrical, ordered growth
 *       match === false  -> "organic": asymmetric, diverse, wild growth
 *       hidden phase     -> "neutral": a sealed seed pod, until
 *                           state.step >= Scenarios.HIDDEN_PREDICTIONS, when the
 *                           pods open and reveal their real pattern.
 *   - Plant elements carry data-step and data-mode for inspection/tests.
 * Self-contained: only reads window.Scenarios. Safe to replace wholesale.
 */
(function (global) {
  'use strict';

  var PLOTS = [
    { x: 170, y: 655 }, { x: 375, y: 602 }, { x: 580, y: 666 }, { x: 785, y: 606 }, { x: 990, y: 670 },
    { x: 1195, y: 606 }, { x: 1400, y: 664 }, { x: 1605, y: 602 }, { x: 1800, y: 656 }
  ];

  var SKY = {
    7:  { stops: ['#5b5aa6', '#f4a3a8', '#ffd8a8'], tint: ['#ff9f7a', 0.22], stars: 0,    clouds: 0.8, fire: 0 },
    8:  { stops: ['#78a6dc', '#f6c6c0', '#ffe6c4'], tint: ['#ffc9a0', 0.10], stars: 0,    clouds: 0.9, fire: 0 },
    9:  { stops: ['#5fa8e6', '#a8d6f3', '#fff0d4'], tint: ['#ffffff', 0],    stars: 0,    clouds: 0.9, fire: 0 },
    12: { stops: ['#3f97e2', '#8ccdf4', '#e6f6ff'], tint: ['#ffffff', 0],    stars: 0,    clouds: 0.95, fire: 0 },
    15: { stops: ['#4c92d6', '#a2cdea', '#fde6c0'], tint: ['#ffd59a', 0.08], stars: 0,    clouds: 0.9, fire: 0 },
    17: { stops: ['#5f6fbf', '#f2a77e', '#ffd07a'], tint: ['#ffb060', 0.20], stars: 0,    clouds: 0.75, fire: 0 },
    19: { stops: ['#2f2766', '#b8558f', '#ff9466'], tint: ['#8a4a9a', 0.32], stars: 0.3,  clouds: 0.5, fire: 0.5 },
    21: { stops: ['#141238', '#3b2a78', '#7a4a9a'], tint: ['#4a3a8a', 0.42], stars: 0.7,  clouds: 0.25, fire: 0.8 },
    22: { stops: ['#070722', '#15124a', '#2c2470'], tint: ['#2a2f78', 0.50], stars: 1,    clouds: 0.12, fire: 1 },
    23: { stops: ['#05051c', '#120f44', '#29226a'], tint: ['#2a2f78', 0.52], stars: 1,    clouds: 0.1,  fire: 1 },
    24: { stops: ['#05051d', '#141050', '#33287a'], tint: ['#3a3f8a', 0.40], stars: 1,    clouds: 0.1, fire: 1 }
  };

  // Palette: first seven follow Scenarios.CATEGORIES order, the rest add diversity.
  var PALETTE = [
    { c: '#b9a6e8', a: '#7d64c9', l: '#f1eaff' }, // rest
    { c: '#ff9a8b', a: '#e0574a', l: '#ffe6e0' }, // move
    { c: '#ffc75f', a: '#e08a1e', l: '#fff4d1' }, // nourish
    { c: '#6fd3c7', a: '#2a9d8f', l: '#e2fbf7' }, // focus
    { c: '#ff8fc7', a: '#d94d97', l: '#ffe5f2' }, // social
    { c: '#9ec5ff', a: '#4f7fd6', l: '#e8f1ff' }, // leisure
    { c: '#ff6f91', a: '#c2185b', l: '#ffe0e8' },
    { c: '#f9f871', a: '#c9b600', l: '#fffde0' },
    { c: '#845ec2', a: '#4b2c8a', l: '#ebe0ff' },
    { c: '#ff9671', a: '#d2542a', l: '#ffe7dc' }
  ];
  var CAT_INDEX = { rest: 0, move: 1, nourish: 2, focus: 3, social: 4, leisure: 5, screen: 6 };

  var svgEl = null;
  var nodes = {};
  var plants = {};      // step -> { mode, el }
  var critters = {};    // step -> el
  var timers = [];

  /* ------------------------------------------------------------ helpers */

  function rng(seed) {
    var a = seed >>> 0;
    return function () {
      a = (a + 0x6D2B79F5) >>> 0;
      var t = a;
      t = Math.imul(t ^ (t >>> 15), t | 1);
      t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  function hash(str) {
    var h = 2166136261;
    for (var i = 0; i < str.length; i++) { h ^= str.charCodeAt(i); h = Math.imul(h, 16777619); }
    return h >>> 0;
  }

  function f(n) { return Math.round(n * 10) / 10; }

  function leaf(x, y, angle, len, fill, stroke) {
    var w = len * 0.36;
    return '<path transform="translate(' + f(x) + ' ' + f(y) + ') rotate(' + f(angle) + ')" d="M0,0 C' +
      f(len * 0.25) + ',' + f(-w) + ' ' + f(len * 0.75) + ',' + f(-w) + ' ' + f(len) + ',0 C' +
      f(len * 0.75) + ',' + f(w) + ' ' + f(len * 0.25) + ',' + f(w) + ' 0,0Z" fill="' + (fill || 'url(#g-leaf)') +
      '" stroke="' + (stroke || '#2f7a45') + '" stroke-width="1.2"/>';
  }

  function bez(p0, p1, p2, p3, t) {
    var u = 1 - t;
    return {
      x: u * u * u * p0.x + 3 * u * u * t * p1.x + 3 * u * t * t * p2.x + t * t * t * p3.x,
      y: u * u * u * p0.y + 3 * u * u * t * p1.y + 3 * u * t * t * p2.y + t * t * t * p3.y
    };
  }

  function categoryIndex(step, choice) {
    var act = global.Scenarios.getActivity(step, choice);
    return act ? (CAT_INDEX[act.category] || 0) : 0;
  }

  /* ------------------------------------------------------- static scene */

  function buildDefs() {
    var g = '';
    PALETTE.forEach(function (p, i) {
      g += '<radialGradient id="gp-' + i + '" cx="38%" cy="32%" r="75%"><stop offset="0" stop-color="' + p.l +
        '"/><stop offset=".55" stop-color="' + p.c + '"/><stop offset="1" stop-color="' + p.a + '"/></radialGradient>';
    });
    return '<defs>' + g +
      '<linearGradient id="skyGrad" x1="0" y1="0" x2="0" y2="1">' +
      '<stop id="sky0" offset="0" stop-color="#5b5aa6"/><stop id="sky1" offset=".55" stop-color="#f4a3a8"/><stop id="sky2" offset="1" stop-color="#ffd8a8"/></linearGradient>' +
      '<radialGradient id="sunGlow"><stop offset="0" stop-color="#fff7d6" stop-opacity=".95"/><stop offset=".35" stop-color="#ffd68a" stop-opacity=".55"/><stop offset="1" stop-color="#ffb36b" stop-opacity="0"/></radialGradient>' +
      '<radialGradient id="moonGlow"><stop offset="0" stop-color="#fffbe6" stop-opacity=".8"/><stop offset="1" stop-color="#c9c8ff" stop-opacity="0"/></radialGradient>' +
      '<linearGradient id="g-farhill" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#a9bfe0"/><stop offset="1" stop-color="#cfd9e6"/></linearGradient>' +
      '<linearGradient id="g-midhill" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#7fb39a"/><stop offset="1" stop-color="#a7cf9c"/></linearGradient>' +
      '<linearGradient id="g-meadow" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#9fd27f"/><stop offset=".5" stop-color="#6fb46a"/><stop offset="1" stop-color="#3f8a55"/></linearGradient>' +
      '<linearGradient id="g-lake" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#bfe7f5"/><stop offset="1" stop-color="#5aa8cf"/></linearGradient>' +
      '<linearGradient id="g-path" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f8e6c0"/><stop offset="1" stop-color="#e7c48f"/></linearGradient>' +
      '<linearGradient id="g-leaf" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#c2ea8f"/><stop offset="1" stop-color="#3f9b5a"/></linearGradient>' +
      '<linearGradient id="g-topiary" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#9fdc84"/><stop offset="1" stop-color="#2f7a45"/></linearGradient>' +
      '<radialGradient id="g-soil" cx="50%" cy="40%" r="60%"><stop offset="0" stop-color="#8a5a3c"/><stop offset="1" stop-color="#5a3826"/></radialGradient>' +
      '<radialGradient id="g-pod" cx="35%" cy="30%" r="80%"><stop offset="0" stop-color="#ffffff"/><stop offset=".5" stop-color="#f3ead8"/><stop offset=".8" stop-color="#d9e7f5"/><stop offset="1" stop-color="#e8d3f0"/></radialGradient>' +
      '<radialGradient id="g-podglow"><stop offset="0" stop-color="#fff8dc" stop-opacity=".9"/><stop offset="1" stop-color="#fff8dc" stop-opacity="0"/></radialGradient>' +
      '<radialGradient id="g-pink" cx="35%" cy="30%" r="80%"><stop offset="0" stop-color="#ffe6f0"/><stop offset=".6" stop-color="#f4a6c4"/><stop offset="1" stop-color="#c9658f"/></radialGradient>' +
      '<radialGradient id="g-bluegem" cx="35%" cy="30%" r="80%"><stop offset="0" stop-color="#ecf6ff"/><stop offset=".6" stop-color="#86b6ef"/><stop offset="1" stop-color="#3f68b8"/></radialGradient>' +
      '<radialGradient id="g-straw" cx="35%" cy="30%" r="80%"><stop offset="0" stop-color="#ff9b8f"/><stop offset=".6" stop-color="#e2384d"/><stop offset="1" stop-color="#9e1b3a"/></radialGradient>' +
      '<radialGradient id="g-pearl" cx="35%" cy="30%" r="70%"><stop offset="0" stop-color="#ffffff"/><stop offset="1" stop-color="#d8d2ec"/></radialGradient>' +
      '<radialGradient id="g-firefly"><stop offset="0" stop-color="#fffbb0"/><stop offset="1" stop-color="#fffbb0" stop-opacity="0"/></radialGradient>' +
      '<linearGradient id="tintFade" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#000"/><stop offset=".3" stop-color="#000"/><stop offset=".42" stop-color="#fff"/><stop offset="1" stop-color="#fff"/></linearGradient>' +
      '<mask id="tintMask" maskUnits="userSpaceOnUse" x="0" y="0" width="1920" height="1080"><rect width="1920" height="1080" fill="url(#tintFade)"/></mask>' +
      '<filter id="paint" x="-5%" y="-5%" width="110%" height="110%"><feTurbulence type="fractalNoise" baseFrequency=".012" numOctaves="2" seed="7"/><feDisplacementMap in="SourceGraphic" scale="9"/></filter>' +
      '<filter id="glow" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="5" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter>' +
      '<filter id="grain"><feTurbulence type="fractalNoise" baseFrequency=".9" numOctaves="2" seed="3"/><feColorMatrix values="0 0 0 0 .35  0 0 0 0 .25  0 0 0 0 .2  0 0 0 .55 0"/></filter>' +
      '</defs>';
  }

  function buildStars() {
    var r = rng(42);
    var s = '';
    for (var i = 0; i < 160; i++) {
      var x = r() * 1920, y = r() * 470, rad = 0.8 + r() * 2.2;
      s += '<circle class="' + (i % 3 === 0 ? 'twinkle' : '') + '" style="animation-delay:' + f(r() * 4) + 's" cx="' +
        f(x) + '" cy="' + f(y) + '" r="' + f(rad) + '" fill="#fffbe8"/>';
    }
    // a few sparkly cross stars
    for (var j = 0; j < 12; j++) {
      var sx = r() * 1920, sy = 40 + r() * 340, k = 6 + r() * 6;
      s += '<path class="twinkle" style="animation-delay:' + f(r() * 4) + 's" d="M' + f(sx) + ',' + f(sy - k) + ' L' + f(sx + 1.5) + ',' + f(sy - 1.5) +
        ' L' + f(sx + k) + ',' + f(sy) + ' L' + f(sx + 1.5) + ',' + f(sy + 1.5) + ' L' + f(sx) + ',' + f(sy + k) + ' L' + f(sx - 1.5) + ',' + f(sy + 1.5) +
        ' L' + f(sx - k) + ',' + f(sy) + ' L' + f(sx - 1.5) + ',' + f(sy - 1.5) + 'Z" fill="#fff6c8"/>';
    }
    return s;
  }

  function cloud(x, y, s, cls) {
    return '<g class="cloud ' + cls + '" transform="translate(' + x + ' ' + y + ') scale(' + s + ')">' +
      '<ellipse cx="0" cy="0" rx="90" ry="26" fill="#fff"/><ellipse cx="-40" cy="-16" rx="44" ry="30" fill="#fff"/>' +
      '<ellipse cx="20" cy="-26" rx="54" ry="38" fill="#fff"/><ellipse cx="70" cy="-8" rx="40" ry="24" fill="#fff"/>' +
      '<ellipse cx="10" cy="6" rx="80" ry="14" fill="#f3e6f5" opacity=".8"/></g>';
  }

  function fountainOfLife(x, y, s) {
    // distant pink fountain inspired by Bosch's central panel
    return '<g transform="translate(' + x + ' ' + y + ') scale(' + s + ')">' +
      '<ellipse cx="0" cy="0" rx="120" ry="20" fill="url(#g-lake)" stroke="#e7a3c0" stroke-width="4"/>' +
      '<path d="M-14,0 C-20,-60 -6,-100 -10,-150 C-30,-170 -40,-200 -20,-230 C-10,-210 -4,-200 0,-196 C4,-200 10,-210 20,-230 C40,-200 30,-170 10,-150 C6,-100 20,-60 14,0Z" fill="url(#g-pink)" stroke="#b9577f" stroke-width="2"/>' +
      '<path d="M-60,-150 C-40,-140 -24,-160 -20,-176 M60,-150 C40,-140 24,-160 20,-176" fill="none" stroke="#e98ab0" stroke-width="6" stroke-linecap="round"/>' +
      '<circle cx="-62" cy="-152" r="8" fill="url(#g-pearl)"/><circle cx="62" cy="-152" r="8" fill="url(#g-pearl)"/>' +
      '<circle cx="0" cy="-250" r="26" fill="url(#g-bluegem)" stroke="#3f68b8" stroke-width="2"/>' +
      '<path d="M0,-276 L0,-320" stroke="#b9577f" stroke-width="4"/><path d="M-10,-310 Q0,-330 10,-310" fill="none" stroke="#b9577f" stroke-width="3"/>' +
      '<path d="M-40,-120 Q-80,-60 -100,-4 M40,-120 Q80,-60 100,-4" fill="none" stroke="#d4f0ff" stroke-width="3" opacity=".8"/>' +
      '</g>';
  }

  function oddTower(x, y, s, hue) {
    // bulbous fantastical rock-tower with spikes, crowned by a fruit
    var fill = hue === 'blue' ? 'url(#g-bluegem)' : 'url(#g-pink)';
    var st = hue === 'blue' ? '#3f68b8' : '#b9577f';
    return '<g transform="translate(' + x + ' ' + y + ') scale(' + s + ')">' +
      '<path d="M-70,0 C-90,-60 -40,-80 -50,-130 C-60,-180 -20,-200 -10,-240 C0,-200 20,-190 26,-150 C40,-110 60,-120 70,-80 C80,-40 70,-10 70,0Z" fill="' + fill + '" stroke="' + st + '" stroke-width="3"/>' +
      '<path d="M-50,-130 L-80,-160 M26,-150 L56,-180 M-10,-240 L-14,-280" stroke="' + st + '" stroke-width="4" stroke-linecap="round"/>' +
      '<ellipse cx="-12" cy="-100" rx="16" ry="22" fill="#2c2a55" opacity=".55"/>' +
      '<ellipse cx="30" cy="-60" rx="10" ry="14" fill="#2c2a55" opacity=".45"/>' +
      '<circle cx="-14" cy="-292" r="16" fill="url(#g-straw)"/>' +
      '<path d="M-14,-306 q4,-10 12,-12" stroke="#2f7a45" stroke-width="3" fill="none"/>' +
      '</g>';
  }

  function giantStrawberry(x, y, s, rot) {
    var seeds = '';
    var r = rng(x * 7 + y);
    for (var i = 0; i < 22; i++) {
      var sx = (r() - 0.5) * 80, sy = -10 - r() * 90;
      if (Math.abs(sx) < 46 - (sy + 100) * 0.1) seeds += '<ellipse cx="' + f(sx) + '" cy="' + f(sy) + '" rx="2.5" ry="4" fill="#ffe08a"/>';
    }
    return '<g transform="translate(' + x + ' ' + y + ') rotate(' + (rot || 0) + ') scale(' + s + ')">' +
      '<ellipse cx="0" cy="4" rx="60" ry="12" fill="#000" opacity=".15"/>' +
      '<path d="M0,0 C-50,-6 -66,-80 -40,-110 C-20,-130 20,-130 40,-110 C66,-80 50,-6 0,0Z" fill="url(#g-straw)"/>' + seeds +
      '<path d="M-40,-110 C-30,-136 -10,-124 0,-140 C10,-124 30,-136 40,-110 C20,-120 -20,-120 -40,-110Z" fill="#4f9b53"/>' +
      '<ellipse cx="-18" cy="-80" rx="10" ry="18" fill="#fff" opacity=".3" transform="rotate(20 -18 -80)"/></g>';
  }

  function giantCherries(x, y, s) {
    return '<g transform="translate(' + x + ' ' + y + ') scale(' + s + ')">' +
      '<ellipse cx="0" cy="6" rx="80" ry="12" fill="#000" opacity=".15"/>' +
      '<path d="M-36,-40 C-30,-110 0,-150 20,-170 M36,-36 C30,-100 20,-140 20,-170" fill="none" stroke="#4f7a3a" stroke-width="6" stroke-linecap="round"/>' +
      leaf(20, -170, -30, 60) +
      '<circle cx="-36" cy="-36" r="40" fill="url(#g-straw)"/><circle cx="38" cy="-30" r="38" fill="url(#g-straw)"/>' +
      '<ellipse cx="-48" cy="-52" rx="10" ry="6" fill="#fff" opacity=".5" transform="rotate(-30 -48 -52)"/>' +
      '<ellipse cx="26" cy="-46" rx="10" ry="6" fill="#fff" opacity=".5" transform="rotate(-30 26 -46)"/></g>';
  }

  function thistle(x, y, s) {
    var spikes = '';
    for (var i = 0; i < 18; i++) {
      var a = (i / 18) * Math.PI * 2;
      spikes += '<line x1="0" y1="-230" x2="' + f(Math.cos(a) * 40) + '" y2="' + f(-230 + Math.sin(a) * 40) + '" stroke="#7d64c9" stroke-width="3"/>';
    }
    return '<g transform="translate(' + x + ' ' + y + ') scale(' + s + ')">' +
      '<path d="M0,0 C-6,-80 8,-150 0,-210" stroke="#3f7a4a" stroke-width="8" fill="none"/>' +
      leaf(0, -60, 200, 70) + leaf(0, -110, -20, 64) +
      spikes + '<circle cx="0" cy="-230" r="26" fill="url(#gp-5)"/>' +
      '<path d="M-24,-212 Q0,-196 24,-212 L18,-190 Q0,-180 -18,-190Z" fill="#5f9a5a"/></g>';
  }

  function shell(x, y, s) {
    return '<g transform="translate(' + x + ' ' + y + ') scale(' + s + ')">' +
      '<ellipse cx="0" cy="4" rx="80" ry="12" fill="#000" opacity=".15"/>' +
      '<path d="M-80,0 C-80,-90 80,-90 80,0Z" fill="url(#g-pink)" stroke="#b9577f" stroke-width="3"/>' +
      '<path d="M0,0 L-60,-50 M0,0 L-30,-72 M0,0 L0,-78 M0,0 L30,-72 M0,0 L60,-50" stroke="#b9577f" stroke-width="2" opacity=".6"/>' +
      '<circle cx="0" cy="-14" r="14" fill="url(#g-pearl)"/></g>';
  }

  function egg(x, y, s) {
    return '<g transform="translate(' + x + ' ' + y + ') scale(' + s + ')">' +
      '<ellipse cx="0" cy="4" rx="54" ry="10" fill="#000" opacity=".15"/>' +
      '<path d="M0,0 C-50,0 -50,-110 0,-130 C50,-110 50,0 0,0Z" fill="url(#g-pod)" stroke="#d8cbb0" stroke-width="2"/>' +
      '<path d="M-30,-60 l12,-10 12,12 12,-12 12,12 12,-10" fill="none" stroke="#c9b9a0" stroke-width="2"/>' +
      '<path d="M-8,-70 C-20,-100 10,-110 20,-130" stroke="#4f9b53" stroke-width="4" fill="none"/>' + leaf(20, -130, -60, 30) + '</g>';
  }

  function lilyPond(x, y, rx, ry) {
    return '<g><ellipse cx="' + x + '" cy="' + y + '" rx="' + rx + '" ry="' + ry + '" fill="url(#g-lake)" stroke="#e9d9a8" stroke-width="5"/>' +
      '<ellipse cx="' + (x - rx * 0.3) + '" cy="' + (y - ry * 0.1) + '" rx="' + rx * 0.22 + '" ry="' + ry * 0.25 + '" fill="#6fbf6a"/>' +
      '<ellipse cx="' + (x + rx * 0.35) + '" cy="' + (y + ry * 0.2) + '" rx="' + rx * 0.18 + '" ry="' + ry * 0.2 + '" fill="#5fae62"/>' +
      '<circle cx="' + (x - rx * 0.3) + '" cy="' + (y - ry * 0.2) + '" r="7" fill="url(#gp-4)"/>' +
      '<path d="M' + (x - rx * 0.6) + ',' + (y + ry * 0.3) + ' q20,-6 40,0" stroke="#fff" stroke-width="2" fill="none" opacity=".7"/></g>';
  }

  function plotBeds() {
    return PLOTS.map(function (p) {
      return '<ellipse cx="' + p.x + '" cy="' + (p.y + 4) + '" rx="78" ry="20" fill="#e9d6a8" opacity=".9"/>' +
        '<ellipse cx="' + p.x + '" cy="' + (p.y + 2) + '" rx="64" ry="14" fill="url(#g-soil)"/>';
    }).join('');
  }

  function buildLandscape() {
    var plotPath = 'M' + PLOTS.map(function (p) { return p.x + ',' + (p.y + 6); }).join(' L');
    return '<g id="landscape" filter="url(#paint)">' +
      '<path d="M0,420 C120,330 220,360 320,300 C420,250 520,350 640,330 C760,300 840,250 960,280 C1080,310 1160,240 1290,270 C1420,300 1500,230 1620,260 C1740,290 1840,320 1920,300 L1920,520 L0,520Z" fill="url(#g-farhill)" opacity=".9"/>' +
      oddTower(300, 470, 0.75, 'blue') + oddTower(1640, 470, 0.7, 'pink') +
      fountainOfLife(960, 480, 0.75) +
      '<path d="M0,470 C160,420 300,450 460,430 C640,410 760,470 960,460 C1160,450 1280,410 1460,430 C1640,450 1780,420 1920,440 L1920,560 L0,560Z" fill="url(#g-midhill)"/>' +
      '<ellipse cx="960" cy="520" rx="760" ry="56" fill="url(#g-lake)"/>' +
      '<path d="M400,512 q40,-6 80,0 M900,530 q50,-8 100,0 M1400,516 q40,-6 80,0 M640,540 q30,-5 60,0 M1200,540 q30,-5 60,0" stroke="#fff" stroke-width="3" fill="none" opacity=".7"/>' +
      '<path d="M0,560 C200,520 420,560 640,545 C860,530 1060,560 1280,545 C1500,530 1720,555 1920,540 L1920,1080 L0,1080Z" fill="url(#g-meadow)"/>' +
      '<path d="M960,1090 C860,980 1140,900 960,800 C820,720 1020,640 960,560" fill="none" stroke="url(#g-path)" stroke-width="70" stroke-linecap="round" opacity=".85"/>' +
      '<path d="' + plotPath + '" fill="none" stroke="url(#g-path)" stroke-width="26" stroke-linejoin="round" stroke-linecap="round" opacity=".75"/>' +
      plotBeds() +
      lilyPond(110, 790, 90, 26) + lilyPond(1810, 800, 96, 28) +
      thistle(46, 640, 0.9) + thistle(1880, 650, 0.8) +
      egg(300, 1030, 0.9) + shell(1640, 1040, 0.85) +
      giantStrawberry(130, 1060, 1.3, -8) + giantCherries(1800, 1060, 1.15) +
      '</g>';
  }

  function buildFireflies() {
    var r = rng(9);
    var s = '';
    for (var i = 0; i < 46; i++) {
      s += '<circle class="firefly" style="animation-delay:' + f(r() * 5) + 's;animation-duration:' + f(3 + r() * 4) + 's" cx="' +
        f(r() * 1920) + '" cy="' + f(480 + r() * 560) + '" r="' + f(5 + r() * 6) + '" fill="url(#g-firefly)"/>';
    }
    return s;
  }

  function buildScene(svg) {
    svg.innerHTML = buildDefs() +
      '<rect id="sky" width="1920" height="1080" fill="url(#skyGrad)"/>' +
      '<g id="stars">' + buildStars() + '</g>' +
      '<g id="sun"><circle r="210" fill="url(#sunGlow)"/><circle r="62" fill="#fff4cf"/></g>' +
      '<g id="moon" transform="translate(1380 190)"><circle r="150" fill="url(#moonGlow)"/>' +
      '<path d="M18,-58 A60,60 0 1,0 58,30 A48,48 0 1,1 18,-58Z" fill="#fff8dc"/></g>' +
      '<g id="clouds">' + cloud(380, 170, 1.1, 'c1') + cloud(1180, 120, 0.9, 'c2') + cloud(1650, 240, 0.7, 'c3') + cloud(760, 280, 0.6, 'c2') + '</g>' +
      buildLandscape() +
      '<g id="growth"></g>' +
      '<g id="butterflies"></g>' +
      '<rect id="tint" width="1920" height="1080" fill="#ff9f7a" opacity="0" mask="url(#tintMask)"/>' +
      '<g id="fireflies">' + buildFireflies() + '</g>' +
      '<rect id="grain" width="1920" height="1080" filter="url(#grain)" opacity=".12" pointer-events="none"/>';
    nodes = {
      sky: [svg.querySelector('#sky0'), svg.querySelector('#sky1'), svg.querySelector('#sky2')],
      stars: svg.querySelector('#stars'),
      sun: svg.querySelector('#sun'),
      moon: svg.querySelector('#moon'),
      clouds: svg.querySelector('#clouds'),
      growth: svg.querySelector('#growth'),
      butterflies: svg.querySelector('#butterflies'),
      tint: svg.querySelector('#tint'),
      fireflies: svg.querySelector('#fireflies')
    };
  }

  /* --------------------------------------------------------- plants */

  function neutralPod() {
    return '<circle class="pod-glow" cx="0" cy="-112" r="46" fill="url(#g-podglow)"/>' +
      '<path d="M0,0 C-8,-30 8,-60 0,-90" stroke="#8fbf7f" stroke-width="5" fill="none"/>' +
      leaf(0, -30, 200, 34) + leaf(0, -48, -20, 30) +
      '<path d="M0,-84 C-26,-90 -26,-130 0,-142 C26,-130 26,-90 0,-84Z" fill="url(#g-pod)" stroke="#d8cbb0" stroke-width="2"/>' +
      '<path d="M0,-140 Q7,-112 0,-86" stroke="#cbb9a0" stroke-width="2" fill="none"/>' +
      '<circle cx="-8" cy="-122" r="4" fill="#fff" opacity=".9"/>';
  }

  function structured(r, pi) {
    var p = PALETTE[pi];
    var grad = 'url(#gp-' + pi + ')';
    var variant = Math.floor(r() * 3);
    var s = '';
    var h, k, side;

    if (variant === 0) { // mandala tree
      h = 215 + r() * 35;
      [-1, 1].forEach(function (sd) {
        s += '<path d="M0,' + f(-h * 0.35) + ' C' + sd * 44 + ',' + f(-h * 0.42) + ' ' + sd * 74 + ',' + f(-h * 0.52) + ' ' + sd * 72 + ',' + f(-h * 0.7) +
          '" stroke="#3f8a4f" stroke-width="5" fill="none" stroke-linecap="round"/>';
        s += leaf(sd * 40, -h * 0.43, sd > 0 ? -50 : 230, 30);
        s += '<circle cx="' + sd * 72 + '" cy="' + f(-h * 0.7 - 16) + '" r="18" fill="' + grad + '" stroke="' + p.a + '" stroke-width="1.5"/>';
        s += '<circle cx="' + (sd * 72 - 5) + '" cy="' + f(-h * 0.7 - 22) + '" r="5" fill="#fff" opacity=".6"/>';
      });
      s += '<path d="M-6,0 L-2.5,' + f(-h) + ' L2.5,' + f(-h) + ' L6,0Z" fill="#3f8a4f"/>';
      [0.18, 0.55, 0.78].forEach(function (t) {
        s += leaf(0, -h * t, -28, 38) + leaf(0, -h * t, 208, 38);
      });
      var n = [8, 10, 12][Math.floor(r() * 3)];
      s += '<g transform="translate(0 ' + f(-h) + ')">';
      for (k = 0; k < n; k++) s += '<ellipse transform="rotate(' + f(k * 360 / n) + ')" cx="0" cy="-34" rx="12" ry="30" fill="' + grad + '" stroke="' + p.a + '" stroke-width="1.2"/>';
      for (k = 0; k < n; k++) s += '<ellipse transform="rotate(' + f(k * 360 / n + 180 / n) + ')" cx="0" cy="-20" rx="7" ry="17" fill="' + p.l + '" stroke="' + p.a + '" stroke-width="1"/>';
      s += '<circle r="14" fill="url(#gp-2)"/>';
      for (k = 0; k < n; k++) {
        var a = k * Math.PI * 2 / n;
        s += '<circle cx="' + f(Math.cos(a) * 9) + '" cy="' + f(Math.sin(a) * 9) + '" r="2" fill="' + p.a + '"/>';
      }
      s += '</g>';
    } else if (variant === 1) { // crystal fountain spire
      h = 230 + r() * 30;
      s += '<path d="M-64,-24 Q0,20 64,-24 Q0,-38 -64,-24Z" fill="' + grad + '" stroke="' + p.a + '" stroke-width="2"/>';
      s += '<path d="M-48,-26 Q0,-6 48,-26" stroke="#d4f0ff" stroke-width="4" fill="none"/>';
      s += '<path d="M-11,-18 C-16,-80 -5,-120 -7,' + f(-h * 0.7) + ' L7,' + f(-h * 0.7) + ' C5,-120 16,-80 11,-18Z" fill="' + p.l + '" stroke="' + p.a + '" stroke-width="2"/>';
      [-60, -100, -140].forEach(function (y) {
        s += '<ellipse cx="0" cy="' + y + '" rx="16" ry="5" fill="' + p.a + '"/>';
      });
      for (side = -1; side <= 1; side += 2) {
        s += '<path d="M' + side * 6 + ',' + f(-h * 0.55) + ' C' + side * 54 + ',' + f(-h * 0.6) + ' ' + side * 62 + ',' + f(-h * 0.42) + ' ' + side * 38 + ',' + f(-h * 0.37) +
          '" stroke="' + p.a + '" stroke-width="6" fill="none" stroke-linecap="round"/>';
        s += '<circle cx="' + side * 38 + '" cy="' + f(-h * 0.37 + 10) + '" r="8" fill="url(#g-pearl)"/>';
        s += '<path d="M' + side * 14 + ',' + f(-h * 0.8) + ' Q' + side * 70 + ',' + f(-h * 0.6) + ' ' + side * 58 + ',-26" stroke="#cfeeff" stroke-width="2.5" fill="none" opacity=".85"/>';
        s += '<circle cx="' + side * 84 + '" cy="-14" r="12" fill="' + grad + '"/>';
        s += leaf(side * 84, -14, side > 0 ? -70 : 250, 26);
      }
      s += '<path d="M-36,' + f(-h * 0.7) + ' C-36,' + f(-h * 0.95) + ' 36,' + f(-h * 0.95) + ' 36,' + f(-h * 0.7) +
        ' C20,' + f(-h * 0.82) + ' -20,' + f(-h * 0.82) + ' -36,' + f(-h * 0.7) + 'Z" fill="' + grad + '" stroke="' + p.a + '" stroke-width="2"/>';
      s += '<circle cx="0" cy="' + f(-h * 0.92) + '" r="19" fill="url(#g-bluegem)" stroke="#3f68b8" stroke-width="1.5"/>';
      s += '<path d="M0,' + f(-h * 0.92 - 19) + ' L0,' + f(-h - 8) + '" stroke="' + p.a + '" stroke-width="3"/>';
      s += '<circle cx="0" cy="' + f(-h - 12) + '" r="5" fill="#fff6c8"/>';
    } else { // topiary tiers
      s += '<rect x="-5" y="-200" width="10" height="200" fill="#6b4a2b"/>';
      [{ y: -62, r: 44 }, { y: -142, r: 33 }, { y: -202, r: 23 }].forEach(function (b) {
        s += '<circle cx="0" cy="' + b.y + '" r="' + b.r + '" fill="url(#g-topiary)" stroke="#2f7a45" stroke-width="1.5"/>';
        var m = 6;
        for (k = 0; k < m; k++) {
          var a2 = -Math.PI / 2 + (k - (m - 1) / 2) * 0.55;
          var bx = Math.cos(a2) * b.r * 0.75, by = Math.sin(a2) * b.r * 0.75;
          s += '<circle cx="' + f(bx) + '" cy="' + f(b.y + by + b.r * 0.45) + '" r="5" fill="' + grad + '"/>';
        }
      });
      for (side = -1; side <= 1; side += 2) {
        s += '<path d="M0,-104 Q' + side * 30 + ',-90 ' + side * 40 + ',-60" stroke="#fff" stroke-width="2" fill="none" stroke-dasharray="1 7" stroke-linecap="round"/>';
        s += '<path d="M' + (side * 64 - 15) + ',0 L' + side * 64 + ',-78 L' + (side * 64 + 15) + ',0Z" fill="url(#g-topiary)" stroke="#2f7a45" stroke-width="1.5"/>';
        s += '<circle cx="' + side * 64 + '" cy="-86" r="10" fill="' + grad + '" stroke="' + p.a + '" stroke-width="1"/>';
      }
      s += '<g transform="translate(0 -236)">';
      for (k = 0; k < 8; k++) s += '<ellipse transform="rotate(' + k * 45 + ')" cx="0" cy="-12" rx="5" ry="12" fill="' + grad + '"/>';
      s += '<circle r="6" fill="url(#gp-2)"/></g>';
    }
    return s;
  }

  function bloom(r, x, y, pi, size) {
    var p = PALETTE[pi];
    var grad = 'url(#gp-' + pi + ')';
    var type = Math.floor(r() * 6);
    var s = '<g transform="translate(' + f(x) + ' ' + f(y) + ') rotate(' + f((r() - 0.5) * 50) + ')">';
    var k;
    if (type === 0) { // daisy
      var n = 5 + Math.floor(r() * 6);
      for (k = 0; k < n; k++) s += '<ellipse transform="rotate(' + f(k * 360 / n) + ')" cx="0" cy="' + f(-size * 0.6) + '" rx="' + f(size * 0.28) + '" ry="' + f(size * 0.6) + '" fill="' + grad + '" stroke="' + p.a + '" stroke-width="1"/>';
      s += '<circle r="' + f(size * 0.35) + '" fill="url(#gp-' + (pi === 2 ? 8 : 2) + ')"/>';
    } else if (type === 1) { // tulip cup
      s += '<path d="M' + f(-size) + ',' + f(-size) + ' C' + f(-size) + ',' + f(size * 0.6) + ' ' + f(size) + ',' + f(size * 0.6) + ' ' + f(size) + ',' + f(-size) +
        ' L' + f(size * 0.5) + ',' + f(-size * 0.4) + ' L0,' + f(-size * 1.2) + ' L' + f(-size * 0.5) + ',' + f(-size * 0.4) + 'Z" fill="' + grad + '" stroke="' + p.a + '" stroke-width="1.5"/>';
    } else if (type === 2) { // berry cluster
      var m = 4 + Math.floor(r() * 4);
      for (k = 0; k < m; k++) s += '<circle cx="' + f((r() - 0.5) * size * 1.6) + '" cy="' + f((r() - 0.5) * size * 1.4) + '" r="' + f(size * (0.3 + r() * 0.25)) + '" fill="' + grad + '" stroke="' + p.a + '" stroke-width="1"/>';
    } else if (type === 3) { // thistle ball
      for (k = 0; k < 14; k++) {
        var a = k / 14 * Math.PI * 2;
        s += '<line x1="0" y1="0" x2="' + f(Math.cos(a) * size * 1.25) + '" y2="' + f(Math.sin(a) * size * 1.25) + '" stroke="' + p.a + '" stroke-width="2"/>';
      }
      s += '<circle r="' + f(size * 0.8) + '" fill="' + grad + '"/>';
    } else if (type === 4) { // hanging bells
      for (k = 0; k < 3; k++) {
        var bx = (k - 1) * size * 0.9, by = size * 0.3 + Math.abs(k - 1) * size * 0.3;
        s += '<path d="M' + f(bx) + ',' + f(by - size * 0.5) + ' C' + f(bx - size * 0.5) + ',' + f(by) + ' ' + f(bx - size * 0.55) + ',' + f(by + size * 0.5) + ' ' + f(bx - size * 0.5) + ',' + f(by + size * 0.55) +
          ' Q' + f(bx) + ',' + f(by + size * 0.35) + ' ' + f(bx + size * 0.5) + ',' + f(by + size * 0.55) + ' C' + f(bx + size * 0.55) + ',' + f(by + size * 0.5) + ' ' + f(bx + size * 0.5) + ',' + f(by) + ' ' + f(bx) + ',' + f(by - size * 0.5) + 'Z" fill="' + grad + '" stroke="' + p.a + '" stroke-width="1"/>';
      }
    } else { // oversized orb fruit
      s += '<circle r="' + f(size * 1.05) + '" fill="' + grad + '" stroke="' + p.a + '" stroke-width="1.5"/>' +
        '<ellipse cx="' + f(-size * 0.35) + '" cy="' + f(-size * 0.4) + '" rx="' + f(size * 0.3) + '" ry="' + f(size * 0.18) + '" fill="#fff" opacity=".55" transform="rotate(-30)"/>' +
        leaf(0, -size, -60 - r() * 60, size * 0.9);
    }
    return s + '</g>';
  }

  function organic(r, pi) {
    var s = '';
    var stems = 3 + Math.floor(r() * 3);
    var greens = ['#3f8a4f', '#4f9b53', '#2f7a45', '#6aa84f', '#5b8f3a'];
    var k;
    for (var i = 0; i < stems; i++) {
      var p0 = { x: (r() - 0.5) * 30, y: 0 };
      var p3 = { x: (r() - 0.5) * 230, y: -(90 + r() * 170) };
      var p1 = { x: p0.x + (r() - 0.5) * 140, y: p3.y * 0.35 };
      var p2 = { x: p3.x + (r() - 0.5) * 120, y: p3.y * 0.72 };
      s += '<path d="M' + f(p0.x) + ',0 C' + f(p1.x) + ',' + f(p1.y) + ' ' + f(p2.x) + ',' + f(p2.y) + ' ' + f(p3.x) + ',' + f(p3.y) +
        '" stroke="' + greens[Math.floor(r() * greens.length)] + '" stroke-width="' + f(3 + r() * 4) + '" fill="none" stroke-linecap="round"/>';
      var leaves = 1 + Math.floor(r() * 3);
      for (k = 0; k < leaves; k++) {
        var pt = bez(p0, p1, p2, p3, 0.25 + r() * 0.55);
        s += leaf(pt.x, pt.y, r() * 360, 22 + r() * 18);
      }
      if (r() < 0.45) {
        var tp = bez(p0, p1, p2, p3, 0.5 + r() * 0.3);
        var dir = r() < 0.5 ? -1 : 1;
        s += '<path d="M' + f(tp.x) + ',' + f(tp.y) + ' c' + dir * 18 + ',-6 ' + dir * 26 + ',-24 ' + dir * 12 + ',-30 c' + (-dir * 10) + ',-4 ' + (-dir * 16) + ',8 ' + (-dir * 6) + ',12" stroke="#6aa84f" stroke-width="2" fill="none"/>';
      }
      var colorIdx = r() < 0.45 ? pi : Math.floor(r() * PALETTE.length);
      s += bloom(r, p3.x, p3.y, colorIdx, 16 + r() * 16);
    }
    var side = r() < 0.5 ? -1 : 1;
    if (r() < 0.55) {
      var fx = side * (40 + r() * 30);
      s += '<g transform="translate(' + f(fx) + ' 0) scale(' + f(0.3 + r() * 0.15) + ')">' +
        '<path d="M0,0 C-50,-6 -66,-80 -40,-110 C-20,-130 20,-130 40,-110 C66,-80 50,-6 0,0Z" fill="url(#g-straw)"/>' +
        '<path d="M-40,-110 C-30,-136 -10,-124 0,-140 C10,-124 30,-136 40,-110 C20,-120 -20,-120 -40,-110Z" fill="#4f9b53"/>' +
        '<g fill="#ffe08a"><ellipse cx="-20" cy="-60" rx="3" ry="5"/><ellipse cx="10" cy="-80" rx="3" ry="5"/><ellipse cx="22" cy="-40" rx="3" ry="5"/><ellipse cx="-8" cy="-30" rx="3" ry="5"/><ellipse cx="-26" cy="-90" rx="3" ry="5"/></g></g>';
    } else {
      var count = 2 + Math.floor(r() * 2);
      for (k = 0; k < count; k++) {
        var mx = side * (30 + k * 22 + r() * 10), mh = 18 + r() * 22, mw = 14 + r() * 10;
        var cap = PALETTE[Math.floor(r() * PALETTE.length)];
        s += '<path d="M' + f(mx - 3) + ',0 L' + f(mx - 2) + ',' + f(-mh) + ' L' + f(mx + 2) + ',' + f(-mh) + ' L' + f(mx + 3) + ',0Z" fill="#f6ead2"/>' +
          '<path d="M' + f(mx - mw) + ',' + f(-mh) + ' C' + f(mx - mw) + ',' + f(-mh - mw * 1.1) + ' ' + f(mx + mw) + ',' + f(-mh - mw * 1.1) + ' ' + f(mx + mw) + ',' + f(-mh) + 'Z" fill="' + cap.c + '" stroke="' + cap.a + '" stroke-width="1"/>' +
          '<circle cx="' + f(mx - mw * 0.3) + '" cy="' + f(-mh - mw * 0.45) + '" r="2.2" fill="#fff"/><circle cx="' + f(mx + mw * 0.35) + '" cy="' + f(-mh - mw * 0.3) + '" r="1.8" fill="#fff"/>';
      }
    }
    return s;
  }

  function plantMarkup(entry, mode) {
    var r = rng(hash(entry.step + ':' + entry.choice + ':' + entry.prediction));
    var pi = categoryIndex(entry.step, entry.choice);
    if (mode === 'neutral') return neutralPod();
    return mode === 'structured' ? structured(r, pi) : organic(r, pi);
  }

  function createPlant(entry, mode, delay) {
    var plot = PLOTS[entry.step % PLOTS.length];
    var g = document.createElementNS('http://www.w3.org/2000/svg', 'g');
    g.setAttribute('class', 'plant plant-' + mode);
    g.setAttribute('data-step', String(entry.step));
    g.setAttribute('data-mode', mode);
    g.setAttribute('transform', 'translate(' + plot.x + ' ' + plot.y + ')');
    g.innerHTML = '<ellipse cx="0" cy="2" rx="58" ry="11" fill="#2b3a1e" opacity=".22"/>' +
      '<g class="plant-inner" style="animation-delay:' + delay + 's">' + plantMarkup(entry, mode) + '</g>' +
      (mode !== 'neutral' ? '<g class="sparkle" style="animation-delay:' + delay + 's">' + sparkle() + '</g>' : '');
    nodes.growth.appendChild(g);
    return g;
  }

  function sparkle() {
    var s = '';
    for (var i = 0; i < 8; i++) {
      var a = i / 8 * Math.PI * 2;
      s += '<circle cx="' + f(Math.cos(a) * 60) + '" cy="' + f(-110 + Math.sin(a) * 60) + '" r="4" fill="#fff6c8"/>';
    }
    return s;
  }

  function retire(el, delay) {
    el.removeAttribute('data-mode');
    el.setAttribute('data-retired', 'true');
    el.style.animationDelay = delay + 's';
    el.classList.add('wilt');
    timers.push(setTimeout(function () { if (el.parentNode) el.parentNode.removeChild(el); }, (delay + 1.2) * 1000));
  }

  function modeFor(entry, revealed) {
    if (!entry.predictionVisible && !revealed) return 'neutral';
    return entry.match ? 'structured' : 'organic';
  }

  function butterfly(entry) {
    var plot = PLOTS[entry.step % PLOTS.length];
    var r = rng(hash('b' + entry.step + entry.choice));
    var pi = categoryIndex(entry.step, entry.choice);
    var p = PALETTE[pi];
    var dur = 9 + r() * 7;
    var w = 60 + r() * 60, hgt = 40 + r() * 50;
    var path = 'M' + plot.x + ',' + (plot.y - 170) +
      ' c' + f(w) + ',' + f(-hgt) + ' ' + f(w * 1.8) + ',' + f(hgt * 0.6) + ' ' + f(w * 0.6) + ',' + f(hgt) +
      ' c' + f(-w) + ',' + f(hgt * 0.5) + ' ' + f(-w * 2) + ',' + f(-hgt * 0.3) + ' ' + f(-w * 1.4) + ',' + f(-hgt * 0.9) +
      ' c' + f(w * 0.3) + ',' + f(-hgt * 0.5) + ' ' + f(w * 0.6) + ',' + f(-hgt * 0.3) + ' ' + f(w * 0.8) + ',' + f(-hgt * 0.1) + 'z';
    var wing = function (dir) {
      return '<g><path d="M0,0 C' + dir * 14 + ',-20 ' + dir * 26 + ',-8 ' + dir * 18 + ',2 C' + dir * 24 + ',10 ' + dir * 10 + ',18 0,4Z" fill="url(#gp-' + pi + ')" stroke="' + p.a + '" stroke-width="1"/>' +
        '<animateTransform attributeName="transform" type="scale" values="1 1;0.25 1;1 1" dur="' + f(0.28 + r() * 0.12) + 's" repeatCount="indefinite"/></g>';
    };
    var g = document.createElementNS('http://www.w3.org/2000/svg', 'g');
    g.setAttribute('class', 'butterfly');
    g.innerHTML = '<g>' + wing(-1) + wing(1) + '<ellipse rx="2" ry="8" fill="#3b2a4a"/>' +
      '<animateMotion dur="' + f(dur) + 's" repeatCount="indefinite" rotate="auto" path="' + path + '"/></g>';
    return g;
  }

  /* --------------------------------------------------------- render */

  function applyTime(state) {
    var hour = state.finished ? 24 : global.Scenarios.getStage(state.step).hour;
    var cfg = SKY[hour] || SKY[12];
    nodes.sky.forEach(function (stop, i) { stop.style.stopColor = cfg.stops[i]; });
    nodes.tint.style.fill = cfg.tint[0];
    nodes.tint.style.opacity = cfg.tint[1];
    nodes.stars.style.opacity = cfg.stars;
    nodes.clouds.style.opacity = cfg.clouds;
    nodes.fireflies.style.opacity = cfg.fire;
    var day = hour <= 19;
    var t = Math.min(Math.max((hour - 6) / 14, 0), 1);
    var x = 150 + t * 1620;
    var y = 440 - Math.sin(Math.PI * t) * 330;
    nodes.sun.style.transform = 'translate(' + f(x) + 'px,' + f(day ? y : 640) + 'px)';
    nodes.sun.style.opacity = day ? (hour >= 19 ? 0.65 : 1) : 0;
    nodes.moon.style.opacity = hour >= 22 ? 1 : (hour >= 19 ? 0.25 : 0);
    nodes.butterflies.style.opacity = hour >= 22 ? 0 : 1;
    svgEl.setAttribute('data-hour', String(hour));
    svgEl.classList.toggle('finished', !!state.finished);
  }

  function resetGrowth() {
    timers.forEach(clearTimeout);
    timers = [];
    plants = {};
    critters = {};
    nodes.growth.innerHTML = '';
    nodes.butterflies.innerHTML = '';
  }

  function renderGarden(state) {
    var svg = document.getElementById('garden');
    if (!svg) return;
    if (svgEl !== svg || !nodes.growth) { svgEl = svg; buildScene(svg); plants = {}; critters = {}; }

    var history = state.history || [];
    if (history.length === 0 || Object.keys(plants).length > history.length) resetGrowth();

    applyTime(state);

    var revealed = state.step >= global.Scenarios.HIDDEN_PREDICTIONS;
    var revealOrder = 0;
    history.forEach(function (entry) {
      var mode = modeFor(entry, revealed);
      var cur = plants[entry.step];
      if (!cur) {
        if (!entry.predictionVisible && mode !== 'neutral') {
          cur = plants[entry.step] = { mode: 'neutral', el: createPlant(entry, 'neutral', 0) };
        } else {
          plants[entry.step] = { mode: mode, el: createPlant(entry, mode, 0) };
          return;
        }
      }
      if (cur.mode !== mode) {
        var delay = 1.1 + revealOrder * 0.55;
        revealOrder++;
        retire(cur.el, delay - 0.2);
        plants[entry.step] = { mode: mode, el: createPlant(entry, mode, delay) };
      }
    });

    history.forEach(function (entry) {
      if (critters[entry.step] || plants[entry.step].mode === 'neutral') return;
      critters[entry.step] = butterfly(entry);
      nodes.butterflies.appendChild(critters[entry.step]);
    });
  }

  global.Garden = { renderGarden: renderGarden, PLOTS: PLOTS };
  global.renderGarden = renderGarden;
})(window);
