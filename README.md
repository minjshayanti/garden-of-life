# The Garden of Life — A Day in Your Life
*Can AI predict our lives without inadvertently shaping them?*

Players live one day in 9 stages by tapping illustrated activities. Before each choice a lightweight "AI" guesses the next move. The first 3 guesses are secret; the last 6 glow on the path, with a short reaction after each pick ("Called it!", "Plot twist!", "Just one reel? Sure."). Matching the AI grows symmetrical, structured plants. Surprising it grows organic, wild ones. The final screen shows only hidden vs visible "AI guessed right" scores, the reflection line and Play Again.

| Time | Choices |
| --- | --- |
| 7 AM | Snooze again / Walk the dog / Doomscroll reels |
| 8 AM | Make coffee / Cook breakfast / Check my calendar |
| 9 AM | Get to work / Study / Check my stocks |
| 12 PM | Eat lunch / Take a walk / Work through lunch |
| 3 PM | Coffee break / Power nap / Watch funny reels |
| 5 PM | Hit the gym / Meet friends / Go straight home |
| 7 PM | Cook dinner / Order takeout / Eat out |
| 9 PM | Check my portfolio / Walk the dog / Binge Netflix |
| 11 PM | Read a book / One last reel… / Finally sleep |

## Run
Static site, no backend or build step. Open `index.html`, or run `python3 -m http.server 8080` and visit http://localhost:8080. Built for 1920x1080, and scales to any window. Keys `1`/`2`/`3` choose, `Enter` starts or replays.

## Modules
| File | Owns | Interface |
| --- | --- | --- |
| `scenarios.js` | 9 stages, activities, default priors (`typical`), optional AI reactions (`quip`) | `window.Scenarios` (`STAGES`, `HIDDEN_PREDICTIONS`, `getStage`, `getActivity`, `isValidActivity`) |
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

Activity IDs repeat across stages when they mean the same thing (`coffee`, `reels`, `dog`, `work`, `cook`, `sleep`), so the predictor can learn habits across the day. Change the flow or reactions in `scenarios.js` only; `HIDDEN_PREDICTIONS` sets how many guesses stay secret.

Text uses Nunito only, bundled in `fonts/` (SIL Open Font License, see `fonts/OFL.txt`), so the site works offline.

## Test
`python3 tests/e2e_test.py` (needs `pip install playwright && playwright install chromium` and the local server). Pass `--cdp http://localhost:29229` to drive an existing Chrome. It plays two full days and checks all 9 stages, 3 secret / 6 visible guesses, reactions, history records, garden growth modes, final scores, Nunito-only text and reset.

*A playful exploration, not scientific proof of AI influence.*
