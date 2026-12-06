/*
 * predictor.js — the "AI" that learns from the player's day.
 *
 * INTERFACE (used by game-engine.js):
 *   predictNext(history, step) -> activity id (string), valid for Scenarios.STAGES[step]
 *
 *   history: array of { step, choice, prediction, match, predictionVisible }
 *            (only past steps; never includes the current one)
 *   step:    0-based index of the stage being predicted
 *
 * Default priors live in scenarios.js (activity.typical per stage).
 * Placeholder model: score = time-of-day prior
 *                          + affinity for categories the player picked before
 *                          + bonus for repeating an exact activity
 *                          + small momentum toward the most recent category.
 * Pure + deterministic (no randomness), no network calls.
 * Teammates: replace the internals freely, but keep the signature and always
 * return a valid id for the current stage.
 */
(function (global) {
  'use strict';

  var WEIGHTS = { prior: 1.0, category: 0.35, repeat: 0.5, recent: 0.25 };

  function predictNext(history, step) {
    var S = global.Scenarios;
    var stage = S.getStage(step);
    if (!stage) return null;
    history = history || [];

    var categoryCounts = {};
    var choiceCounts = {};
    var lastCategory = null;

    history.forEach(function (h) {
      var act = S.getActivity(h.step, h.choice);
      if (!act) return;
      categoryCounts[act.category] = (categoryCounts[act.category] || 0) + 1;
      choiceCounts[act.id] = (choiceCounts[act.id] || 0) + 1;
      lastCategory = act.category;
    });

    var best = stage.activities[0];
    var bestScore = -Infinity;
    stage.activities.forEach(function (act) {
      var score = WEIGHTS.prior * act.typical
        + WEIGHTS.category * (categoryCounts[act.category] || 0)
        + WEIGHTS.repeat * (choiceCounts[act.id] || 0)
        + (act.category === lastCategory ? WEIGHTS.recent : 0);
      if (score > bestScore) { bestScore = score; best = act; }
    });
    return best.id;
  }

  global.Predictor = { predictNext: predictNext };
  global.predictNext = predictNext;
})(window);
