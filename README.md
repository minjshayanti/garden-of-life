# The Garden of Life — A Day in Your Life
An interactive experiment in AI prediction and human agency: *Can AI predict our lives without inadvertently shaping them?*

Players live one day (7 AM → 10 PM) by choosing illustrated activities. Before each choice a lightweight "AI" predicts the next move. The first 3 predictions are hidden; the last 5 glow on the path. Matching the AI grows symmetrical, structured plants. Surprising it grows organic, wild ones.

## Run
Static site, no backend or build step. Open `index.html`, or run `python3 -m http.server 8080` and visit http://localhost:8080. Built for 1920x1080, and scales to any window. Keys `1`/`2`/`3` choose, `Enter` starts or replays.

## Modules
| File | Owns | Interface |
| --- | --- | --- |
| `scenarios.js` | 8 stages + activities | `window.Scenarios` (`STAGES`, `HIDDEN_PREDICTIONS`, `getStage`, `getActivity`, `isValidActivity`) |
| `predictor.js` | AI prediction | `predictNext(history, step)` → valid activity id for `STAGES[step]` |
| `garden.js` | garden visuals | `renderGarden(state)` draws into `<svg id="garden">` |
| `activity-art.js` | activity illustrations | `window.ActivityArt[artKey]` → SVG string |
| `game-engine.js` | state, flow, HUD, final screen | `GameEngine.{newGame, choose, computeAccuracy, getState, playAgain}` |
| `styles.css` | layout + styling | — |

```js
state   = { step, history, prediction, predictionVisible, currentLocation, finished }
history = [{ step, choice, prediction, match, predictionVisible }]
```
The engine records `state.prediction` before rendering the choices. It guards `predictNext` and `renderGarden` with try/catch, so predictor or garden changes can't break the game. If `predictNext` returns an invalid id, the engine falls back to the first activity.

## Test
`python3 tests/e2e_test.py` (needs `pip install playwright && playwright install chromium` and the local server). It plays two full days and checks all 8 stages, hidden/visible predictions, history records, garden growth modes, accuracy and reset.

*A playful exploration, not scientific proof of AI influence.*
