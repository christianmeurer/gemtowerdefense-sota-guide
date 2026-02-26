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

## How to use

Read the `gem_strategy_guide.md` for gameplay instructions, or interact with the Python simulation files if you wish to run your own scenarios and pathfinding tweaks!