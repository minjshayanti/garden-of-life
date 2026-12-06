/*
 * garden.js — renders the evolving garden.
 * INTERFACE: renderGarden(state) — state = { step, history, prediction,
 *   predictionVisible, currentLocation, finished }. Draws into <svg id="garden">.
 * Placeholder implementation (being replaced with the full painterly garden).
 */
(function (global) {
  'use strict';
  var NS = 'http://www.w3.org/2000/svg';
  function renderGarden(state) {
    var svg = document.getElementById('garden');
    if (!svg) return;
    var hour = state.finished ? 23 : global.Scenarios.getStage(state.step).hour;
    var sky = hour < 9 ? '#f7c6a3' : hour < 16 ? '#9fd3f2' : hour < 20 ? '#f29a8e' : '#1c1840';
    var html = '<rect width="1920" height="1080" fill="' + sky + '"/>' +
      '<rect y="560" width="1920" height="520" fill="#7fb77e"/>';
    var revealed = state.step >= global.Scenarios.HIDDEN_PREDICTIONS;
    state.history.forEach(function (h, i) {
      var x = 200 + i * 220;
      var neutral = !h.predictionVisible && !revealed;
      var color = neutral ? '#e8e0c8' : h.match ? '#ffd166' : '#ef476f';
      html += '<circle cx="' + x + '" cy="600" r="40" fill="' + color + '"/>';
    });
    svg.innerHTML = html;
  }
  global.Garden = { renderGarden: renderGarden };
  global.renderGarden = renderGarden;
})(window);
