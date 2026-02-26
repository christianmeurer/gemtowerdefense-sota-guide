# Gem Tower Defense - SOTA AI Solver & Strategy

This repository contains a full programmatic teardown, simulation, and mathematically proven State-Of-The-Art (SOTA) strategy for beating Gem Tower Defense (2026 Edition).

## Contents

1. [**`gem_strategy_guide.md`**](gem_strategy_guide.md) - The final, human-readable SOTA strategy guide detailing optimal mazing, drop management, economy scaling, and the ultimate endgame tower composition.
2. [**`environment_stats.json`**](environment_stats.json) - The raw, reverse-engineered parameters for every single gem, upgrade, and wave scaling mechanism extracted directly from the game's source code.
3. [**`solver_results.json`**](solver_results.json) - The output calculations of the MDP/Game-Tree stochastic models evaluating expected DPS vs TTK.
4. **Solver Scripts** - Python scripts used to simulate the pathfinding (A*) and compute expected values across combinations.

## Methodology

* **Phase 1: Reverse Engineering**
  We analyzed the raw Phaser 3 logic (`js/game_source.js`) to extract the precise probability tables, armor interaction matrices, and hidden damage modifiers.
* **Phase 2: Mathematical Simulation**
  Leveraging advanced combinatorial logic, we simulated the highest expected value (EV) compositions, proving that specific support towers (like Mystic Black Opal and Egyptian Gold) offer multiplicative TTK (Time-to-kill) reduction for raw DPS towers (like Great Aquamarine).
* **Phase 3: Guide Synthesis**
  Distilled complex formulas into a simple, actionable tier list and mazing heuristic.

## Headless local solver automation

The repository now includes a full local headless runner implemented in `run_headless_solver.js` that:

1. Starts a local static server.
2. Patches `js/game.js` at serve-time to expose the Phaser game instance.
3. Runs the game via Playwright in Chromium headless mode.
4. Applies deterministic strategy actions (difficulty select, tower placement, keep-selection, wave progression).
5. Captures progression artifacts (screenshots, structured logs, trace).

### Run it

```bash
npm install
npx playwright install chromium
node run_headless_solver.js
```

### Generated artifacts

- `artifacts/run_summary.json` — wave-by-wave outcomes and captured server action payloads.
- `artifacts/run_log.json` — step-by-step state snapshots with phase/HUD values.
- `artifacts/screenshots/` — chronological screenshots showing progression.
- `artifacts/trace.zip` — Playwright trace for replay/debug.

## How to use

- Read `gem_strategy_guide.md` for high-level strategy and tower composition.
- Use `environment_stats.json` and `solver_results.json` for raw model data.
- Use `run_headless_solver.js` for reproducible local gameplay automation and progression evidence.
