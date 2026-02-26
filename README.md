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

### Policy-driven run (ML policy)

```bash
node run_headless_solver.js --policy artifacts/ml_policy_v2.json --difficulty normal --waves 3 --out-prefix ml_policy_run
```

### Generated artifacts

- `artifacts/run_summary.json` — wave-by-wave outcomes and captured server action payloads.
- `artifacts/run_log.json` — step-by-step state snapshots with phase/HUD values.
- `artifacts/screenshots/` — chronological screenshots showing progression.
- `artifacts/trace.zip` — Playwright trace for replay/debug.

## Machine Learning strategy optimization (SOTA 2026)

This repository now contains a simulator-driven ML optimization pipeline:

1. `ml_train_strategy.py` trains policy weights with a Cross-Entropy Method (CEM) optimizer over a model-based GemTD simulator.
2. `run_headless_solver.js` executes the learned policy against the real game loop in headless Chromium.
3. `ml_compare_policies.py` compares baseline-vs-learned headless outcomes.

### Train policy

```bash
uv run python ml_train_strategy.py \
  --iterations 10 \
  --population 24 \
  --episodes 6 \
  --eval-episodes 64 \
  --policy-out artifacts/ml_policy_v2.json \
  --history-out artifacts/ml_training_history_v2.json \
  --eval-out artifacts/ml_evaluation_v2.json
```

### Compare baseline vs learned (headless)

```bash
node run_headless_solver.js --out-prefix mltest_default --difficulty normal --waves 2
node run_headless_solver.js --out-prefix mltest_v2 --policy artifacts/ml_policy_v2.json --difficulty normal --waves 2
uv run python ml_compare_policies.py \
  --default artifacts/mltest_default_summary.json \
  --learned artifacts/mltest_v2_summary.json \
  --out artifacts/ml_headless_comparison_v2.json
```

### ML artifact outputs

- `artifacts/ml_policy_v2.json` — learned policy weights (type/quality preferences + upgrade decision coefficients).
- `artifacts/ml_training_history_v2.json` — per-iteration optimization history.
- `artifacts/ml_evaluation_v2.json` — offline simulator baseline-vs-learned metrics.
- `artifacts/ml_headless_comparison_v2.json` — online runtime transfer comparison.

## How to use

- Read `gem_strategy_guide.md` for high-level strategy and tower composition.
- Use `environment_stats.json` and `solver_results.json` for raw model data.
- Use `ml_train_strategy.py` to optimize policies in simulation.
- Use `run_headless_solver.js` to validate strategy progression in the real runtime loop.
- Use `ml_compare_policies.py` to quantify policy transfer performance.
