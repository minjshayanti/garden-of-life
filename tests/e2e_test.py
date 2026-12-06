"""End-to-end check of a full playthrough + reset.

Usage:
  python3 -m http.server 8080        # from the repo root
  pip install playwright && playwright install chromium
  python3 tests/e2e_test.py [--url http://localhost:8080/index.html] [--cdp http://localhost:9222]
"""
import argparse
import asyncio
import itertools

from playwright.async_api import async_playwright

HIDDEN = 3
STAGES = 8


async def play_once(page, pattern):
    """Plays one full day choosing slots from `pattern`; returns the final state."""
    for step in range(STAGES):
        await page.wait_for_function(f"GameEngine.getState().step === {step} && document.querySelectorAll('#activities .activity:not([disabled])').length === 3")
        state = await page.evaluate("GameEngine.getState()")
        assert state["step"] == step and not state["finished"]
        assert state["prediction"], "prediction must be recorded before the choice"
        visible = step >= HIDDEN
        assert state["predictionVisible"] == visible, (step, state["predictionVisible"])
        predicted = await page.eval_on_selector_all("#activities .activity.predicted", "els => els.map(e => e.dataset.id)")
        path = await page.eval_on_selector_all("#path-layer path", "els => els.length")
        if visible:
            assert predicted == [state["prediction"]], (step, predicted, state["prediction"])
            assert path > 0, "visible prediction should draw a glowing path"
        else:
            assert predicted == [] and path == 0, f"prediction leaked at hidden step {step}"
        clock = await page.inner_text("#clock-time")
        stage_time = await page.evaluate(f"Scenarios.STAGES[{step}].time")
        assert clock == stage_time, (clock, stage_time)

        slot = pattern[step]
        choice = await page.get_attribute(f"#activities .activity[data-slot='{slot}']", "data-id")
        await page.click(f"#activities .activity[data-slot='{slot}']")
        state = await page.evaluate("GameEngine.getState()")
        rec = state["history"][-1]
        assert set(rec) == {"step", "choice", "prediction", "match", "predictionVisible"}
        assert rec["step"] == step and rec["choice"] == choice
        assert rec["match"] == (rec["choice"] == rec["prediction"])
        assert rec["predictionVisible"] == visible

        modes = await page.evaluate("[...document.querySelectorAll('#growth .plant[data-mode]')].map(p => [+p.dataset.step, p.dataset.mode])")
        modes = dict(modes)
        assert len(modes) == step + 1, modes
        for h in state["history"]:
            want = "neutral" if (state["step"] < HIDDEN and not h["predictionVisible"]) else ("structured" if h["match"] else "organic")
            assert modes[h["step"]] == want, (h, modes)

    await page.wait_for_selector("#final.show")
    return await page.evaluate("GameEngine.getState()")


async def check_final(page, state):
    assert state["finished"] and state["step"] == STAGES and len(state["history"]) == STAGES
    hidden = [h for h in state["history"] if not h["predictionVisible"]]
    visible = [h for h in state["history"] if h["predictionVisible"]]
    assert len(hidden) == HIDDEN and len(visible) == STAGES - HIDDEN
    hm, vm = sum(h["match"] for h in hidden), sum(h["match"] for h in visible)
    acc = await page.evaluate("GameEngine.computeAccuracy(GameEngine.getState().history)")
    assert (acc["hidden"]["matches"], acc["visible"]["matches"]) == (hm, vm)
    assert acc["hidden"]["percent"] == round(100 * hm / 3) and acc["visible"]["percent"] == round(100 * vm / 5)
    assert f"{hm} of 3 matched" in await page.inner_text("#final-hidden")
    assert f"{vm} of 5 matched" in await page.inner_text("#final-visible")
    assert f"{acc['hidden']['percent']}%" in await page.inner_text("#final-hidden")
    assert f"{acc['visible']['percent']}%" in await page.inner_text("#final-visible")
    text = await page.inner_text("#final")
    assert "Did AI understand you better, or did you start following AI?" in text
    assert "not scientific proof" in text
    assert await page.eval_on_selector_all("#final-journey li", "els => els.length") == STAGES
    return hm, vm


async def main(url, cdp):
    async with async_playwright() as p:
        if cdp:
            browser = await p.chromium.connect_over_cdp(cdp)
            page = await browser.contexts[0].new_page()
        else:
            browser = await p.chromium.launch()
            page = await browser.new_page()
        await page.set_viewport_size({"width": 1920, "height": 1080})
        errors = []
        page.on("pageerror", lambda e: errors.append(str(e)))
        await page.goto(url)
        await page.click("#begin-btn")

        # Pure-logic check: predictor always returns a valid id for random histories.
        bad = await page.evaluate("""() => {
          const bad = [];
          for (let t = 0; t < 300; t++) {
            const hist = [];
            for (let s = 0; s < 8; s++) {
              const p = predictNext(hist, s);
              if (!Scenarios.isValidActivity(s, p)) bad.push([s, p]);
              const acts = Scenarios.STAGES[s].activities;
              const c = acts[Math.floor(Math.random() * acts.length)].id;
              hist.push({ step: s, choice: c, prediction: p, match: c === p, predictionVisible: s >= 3 });
            }
          }
          return bad;
        }""")
        assert not bad, bad

        patterns = [[0] * 8, [2, 1, 0, 2, 1, 0, 2, 1]]
        for run, pattern in enumerate(patterns):
            state = await play_once(page, pattern)
            hm, vm = await check_final(page, state)
            print(f"run {run + 1}: pattern {pattern} -> hidden {hm}/3, visible {vm}/5")
            await page.click("#play-again-btn")
            await page.wait_for_function("!document.querySelector('#final').classList.contains('show')")
            state = await page.evaluate("GameEngine.getState()")
            assert state["step"] == 0 and state["history"] == [] and not state["finished"]
            assert state["currentLocation"] == "start" and state["prediction"]
            assert await page.inner_text("#clock-time") == "7 AM"
            assert await page.eval_on_selector_all("#growth .plant", "els => els.length") == 0
            print(f"run {run + 1}: reset OK")

        assert not errors, errors
        print("ALL CHECKS PASSED")
        await page.close()


if __name__ == "__main__":
    ap = argparse.ArgumentParser()
    ap.add_argument("--url", default="http://localhost:8080/index.html")
    ap.add_argument("--cdp", default=None)
    a = ap.parse_args()
    asyncio.run(main(a.url, a.cdp))
