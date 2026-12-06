/*
 * game-engine.js — game state, flow and HUD for "The Garden of Life".
 *
 * Depends on (loaded before this file):
 *   scenarios.js  -> window.Scenarios
 *   predictor.js  -> window.predictNext(history, step)
 *   garden.js     -> window.renderGarden(state)
 *   activity-art.js -> window.ActivityArt (optional illustrations)
 *
 * GAME STATE (passed to renderGarden):
 *   { step, history, prediction, predictionVisible, currentLocation, finished }
 *     step               0..8 — index of the current stage (8 once finished)
 *     history            [{ step, choice, prediction, match, predictionVisible }]
 *     prediction         activity id predicted for the current step (recorded
 *                        BEFORE the player chooses), null when finished
 *     predictionVisible  whether the current prediction is shown to the player
 *     currentLocation    id of the last chosen activity ('start' at dawn)
 *     finished           true after the 10 PM choice
 *
 * Pure logic lives in GameEngine.{createState,newGame,choose,computeAccuracy};
 * the DOM controller below drives the exhibition UI.
 */
(function (global) {
  'use strict';

  var S = global.Scenarios;
  var ADVANCE_DELAY_MS = 1900;
  var STAGE_W = 1920;
  var STAGE_H = 1080;
  var SLOT_X = [560, 960, 1360];
  var SLOT_Y = 845;
  var TRAVELER_Y = 1020;

  /* ---------------------------------------------------------------- logic */

  function createState() {
    return {
      step: 0,
      history: [],
      prediction: null,
      predictionVisible: false,
      currentLocation: 'start',
      finished: false
    };
  }

  function getPrediction(history, step) {
    var prediction = null;
    try {
      var snapshot = history.map(function (h) { return Object.assign({}, h); });
      prediction = global.predictNext(snapshot, step);
    } catch (err) {
      console.error('[game-engine] predictNext failed', err);
    }
    if (!S.isValidActivity(step, prediction)) {
      console.warn('[game-engine] invalid prediction', prediction, 'for step', step);
      prediction = S.getStage(step).activities[0].id;
    }
    return prediction;
  }

  // Prepares the current stage: the prediction is made and stored here,
  // before the player is shown the choices.
  function startStage(state) {
    if (state.step >= S.STAGES.length) {
      state.finished = true;
      state.prediction = null;
      state.predictionVisible = false;
      return state;
    }
    state.prediction = getPrediction(state.history, state.step);
    state.predictionVisible = state.step >= S.HIDDEN_PREDICTIONS;
    return state;
  }

  function newGame() { return startStage(createState()); }

  function choose(state, choiceId) {
    if (state.finished) throw new Error('Game already finished');
    if (!S.isValidActivity(state.step, choiceId)) {
      throw new Error('Invalid choice "' + choiceId + '" for step ' + state.step);
    }
    var record = {
      step: state.step,
      choice: choiceId,
      prediction: state.prediction,
      match: choiceId === state.prediction,
      predictionVisible: state.predictionVisible
    };
    state.history.push(record);
    state.currentLocation = choiceId;
    state.step += 1;
    startStage(state);
    return record;
  }

  function summarize(list) {
    var matches = list.filter(function (h) { return h.match; }).length;
    return {
      matches: matches,
      total: list.length,
      percent: list.length ? Math.round((matches / list.length) * 100) : 0
    };
  }

  function computeAccuracy(history) {
    return {
      hidden: summarize(history.filter(function (h) { return !h.predictionVisible; })),
      visible: summarize(history.filter(function (h) { return h.predictionVisible; })),
      overall: summarize(history)
    };
  }

  /* ----------------------------------------------------------- controller */

  var state = null;
  var busy = false;
  var lastSlot = 1;
  var timers = [];
  var els = {};

  function $(id) { return document.getElementById(id); }

  function later(fn, ms) { timers.push(setTimeout(fn, ms)); }

  function clearTimers() {
    timers.forEach(clearTimeout);
    timers = [];
  }

  function safeRenderGarden() {
    try {
      if (typeof global.renderGarden === 'function') global.renderGarden(state);
    } catch (err) {
      console.error('[game-engine] renderGarden failed', err);
    }
  }

  function fitStage() {
    var scale = Math.min(global.innerWidth / STAGE_W, global.innerHeight / STAGE_H);
    els.stage.style.transform = 'translate(-50%, -50%) scale(' + scale + ')';
  }

  function artFor(activity) {
    var art = global.ActivityArt && global.ActivityArt[activity.art];
    return art || '<svg viewBox="0 0 200 200"><circle cx="100" cy="100" r="70" fill="' +
      S.CATEGORIES[activity.category].color + '"/></svg>';
  }

  function activityLabel(step, id) {
    var act = S.getActivity(step, id);
    return act ? act.label : id;
  }

  function renderProgress() {
    els.progress.innerHTML = S.STAGES.map(function (stage, i) {
      var cls = ['dot'];
      if (i < S.HIDDEN_PREDICTIONS) cls.push('dot-hidden'); else cls.push('dot-visible');
      if (i < state.step) cls.push('done');
      if (i === state.step && !state.finished) cls.push('current');
      return '<li class="' + cls.join(' ') + '"><span>' + stage.time + '</span></li>';
    }).join('');
  }

  function renderClock() {
    var stage = S.getStage(Math.min(state.step, S.STAGES.length - 1));
    els.clockTime.textContent = state.finished ? 'Night' : stage.time;
    var hour = state.finished ? 24 : stage.hour;
    els.clockHand.style.transform = 'rotate(' + ((hour % 12) * 30) + 'deg)';
  }

  function travelerPos(slot) { return { x: SLOT_X[slot], y: TRAVELER_Y }; }

  function drawPredictionPath(slot) {
    if (slot < 0) { els.pathLayer.innerHTML = ''; return; }
    var from = travelerPos(lastSlot);
    var to = { x: SLOT_X[slot], y: SLOT_Y + 95 };
    var midX = (from.x + to.x) / 2 + (to.x === from.x ? 120 : 0);
    var midY = Math.max(from.y, to.y) + 40;
    var d = 'M' + from.x + ',' + from.y + ' Q' + midX + ',' + midY + ' ' + to.x + ',' + to.y;
    els.pathLayer.innerHTML =
      '<path class="ai-path-glow" d="' + d + '"/>' +
      '<path class="ai-path" d="' + d + '"/>';
  }

  function renderStage() {
    var stage = S.getStage(state.step);
    renderClock();
    renderProgress();
    els.prompt.textContent = stage.prompt;
    els.feedback.className = 'feedback';
    els.feedback.textContent = '';

    var predictedSlot = -1;
    els.activities.innerHTML = '';
    stage.activities.forEach(function (act, i) {
      var btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'activity cat-' + act.category;
      btn.dataset.id = act.id;
      btn.dataset.slot = String(i);
      btn.style.left = SLOT_X[i] + 'px';
      btn.style.top = SLOT_Y + 'px';
      var predicted = state.predictionVisible && act.id === state.prediction;
      btn.setAttribute('aria-label', act.label + (predicted ? ' (AI predicts this)' : ''));
      if (predicted) { btn.classList.add('predicted'); predictedSlot = i; }
      btn.innerHTML =
        '<span class="activity-island"></span>' +
        '<span class="activity-art">' + artFor(act) + '</span>' +
        '<span class="activity-label">' + act.label + '</span>' +
        (predicted ? '<span class="ai-tag">AI predicts</span>' : '');
      btn.addEventListener('click', function () { onChoose(act.id, i); });
      els.activities.appendChild(btn);
      later(function () { btn.classList.add('shown'); }, 60 + i * 120);
    });

    els.aiStatus.className = 'ai-status ' + (state.predictionVisible ? 'visible' : 'hidden');
    els.aiStatus.innerHTML = state.predictionVisible
      ? '<b>The AI is watching openly.</b> Its prediction glows along your path.'
      : '<b>The AI is quietly guessing.</b> Its prediction is sealed until later.';

    drawPredictionPath(predictedSlot);
    placeTraveler(lastSlot);
  }

  function placeTraveler(slot) {
    var p = travelerPos(slot);
    els.traveler.style.left = p.x + 'px';
    els.traveler.style.top = p.y + 'px';
  }

  function feedbackText(record) {
    if (!record.predictionVisible) {
      return { cls: 'neutral', text: 'A sealed seed settles into the soil\u2026' };
    }
    var predicted = activityLabel(record.step, record.prediction);
    if (record.match) {
      return { cls: 'match', text: 'The AI predicted \u201c' + predicted + '\u201d \u2014 and you followed. Symmetry blooms.' };
    }
    return { cls: 'surprise', text: 'The AI predicted \u201c' + predicted + '\u201d \u2014 you surprised it. Wild growth unfurls.' };
  }

  function onChoose(id, slot) {
    if (busy || state.finished) return;
    busy = true;
    var record = choose(state, id);
    lastSlot = slot;

    Array.prototype.forEach.call(els.activities.children, function (btn) {
      btn.disabled = true;
      btn.classList.add(btn.dataset.id === id ? 'chosen' : 'dismissed');
    });
    els.pathLayer.innerHTML = '';
    placeTraveler(slot);

    var fb = feedbackText(record);
    els.feedback.className = 'feedback show ' + fb.cls;
    els.feedback.textContent = fb.text;

    safeRenderGarden();
    renderClock();
    renderProgress();

    later(function () {
      busy = false;
      if (state.finished) {
        showFinal();
      } else {
        if (state.step === S.HIDDEN_PREDICTIONS) showRevealBanner();
        renderStage();
      }
    }, ADVANCE_DELAY_MS);
  }

  function showRevealBanner() {
    els.banner.classList.add('show');
    later(function () { els.banner.classList.remove('show'); }, 5200);
  }

  function ring(percent, cls) {
    var r = 70;
    var c = 2 * Math.PI * r;
    var off = c * (1 - percent / 100);
    return '<svg class="ring ' + cls + '" viewBox="0 0 180 180">' +
      '<circle class="ring-bg" cx="90" cy="90" r="' + r + '"/>' +
      '<circle class="ring-fg" cx="90" cy="90" r="' + r + '" stroke-dasharray="' + c.toFixed(1) +
      '" stroke-dashoffset="' + off.toFixed(1) + '" transform="rotate(-90 90 90)"/>' +
      '<text x="90" y="100">' + percent + '%</text></svg>';
  }

  function interpretation(acc) {
    var diff = acc.visible.percent - acc.hidden.percent;
    if (diff >= 20) return 'You matched the AI more often once you could see its guesses.';
    if (diff <= -20) return 'Seeing the AI\u2019s guesses made you wander away from them.';
    return 'Seeing the AI\u2019s guesses barely changed how often you matched it.';
  }

  function showFinal() {
    var acc = computeAccuracy(state.history);
    renderClock();
    renderProgress();
    els.activities.innerHTML = '';
    els.pathLayer.innerHTML = '';
    els.prompt.textContent = '';
    els.feedback.className = 'feedback';
    els.aiStatus.className = 'ai-status off';
    els.traveler.classList.add('away');

    els.finalHidden.innerHTML = ring(acc.hidden.percent, 'hidden') +
      '<div class="acc-label">Hidden predictions</div>' +
      '<div class="acc-detail">' + acc.hidden.matches + ' of ' + acc.hidden.total + ' matched</div>';
    els.finalVisible.innerHTML = ring(acc.visible.percent, 'visible') +
      '<div class="acc-label">Visible predictions</div>' +
      '<div class="acc-detail">' + acc.visible.matches + ' of ' + acc.visible.total + ' matched</div>';
    els.finalInterpretation.textContent = interpretation(acc);

    els.finalJourney.innerHTML = state.history.map(function (h) {
      var stage = S.getStage(h.step);
      return '<li class="' + (h.match ? 'match' : 'surprise') + (h.predictionVisible ? '' : ' was-hidden') + '">' +
        '<span class="j-time">' + stage.time + '</span>' +
        '<span class="j-choice">' + activityLabel(h.step, h.choice) + '</span>' +
        '<span class="j-pred">AI: ' + activityLabel(h.step, h.prediction) + '</span>' +
        '</li>';
    }).join('');

    els.final.classList.add('show');
    els.final.setAttribute('aria-hidden', 'false');
  }

  function playAgain() {
    clearTimers();
    busy = false;
    lastSlot = 1;
    state = newGame();
    els.final.classList.remove('show');
    els.final.setAttribute('aria-hidden', 'true');
    els.banner.classList.remove('show');
    els.traveler.classList.remove('away');
    safeRenderGarden();
    renderStage();
  }

  function begin() {
    els.intro.classList.remove('show');
    els.intro.setAttribute('aria-hidden', 'true');
    renderStage();
  }

  function onKey(e) {
    if (els.intro.classList.contains('show')) {
      if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); begin(); }
      return;
    }
    if (state.finished) {
      if (e.key === 'Enter') playAgain();
      return;
    }
    var n = parseInt(e.key, 10);
    if (n >= 1 && n <= 3) {
      var act = S.getStage(state.step).activities[n - 1];
      if (act) onChoose(act.id, n - 1);
    }
  }

  function init() {
    els = {
      stage: $('stage'),
      pathLayer: $('path-layer'),
      activities: $('activities'),
      traveler: $('traveler'),
      prompt: $('prompt'),
      feedback: $('feedback'),
      aiStatus: $('ai-status'),
      banner: $('reveal-banner'),
      progress: $('progress'),
      clockTime: $('clock-time'),
      clockHand: $('clock-hand'),
      intro: $('intro'),
      final: $('final'),
      finalHidden: $('final-hidden'),
      finalVisible: $('final-visible'),
      finalInterpretation: $('final-interpretation'),
      finalJourney: $('final-journey')
    };
    fitStage();
    global.addEventListener('resize', fitStage);
    $('begin-btn').addEventListener('click', begin);
    $('play-again-btn').addEventListener('click', playAgain);
    document.addEventListener('keydown', onKey);

    state = newGame();
    renderClock();
    renderProgress();
    safeRenderGarden();
  }

  global.GameEngine = {
    createState: createState,
    newGame: newGame,
    choose: choose,
    computeAccuracy: computeAccuracy,
    getState: function () { return state; },
    playAgain: playAgain
  };

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})(window);
