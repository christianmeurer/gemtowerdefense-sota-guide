from __future__ import annotations

import argparse
import json
import random
from dataclasses import dataclass
from datetime import UTC, datetime
from pathlib import Path
from statistics import mean
from typing import Any

import numpy as np

TYPE_ORDER = [
    "Amethyst",
    "Aquamarine",
    "Diamond",
    "Emerald",
    "Opal",
    "Ruby",
    "Sapphire",
    "Topaz",
]

QUALITY_ORDER = ["Chipped", "Flawed", "Normal", "Flawless", "Perfect", "Great"]


@dataclass(frozen=True)
class Gem:
    quality: str
    tower_type: str


@dataclass(frozen=True)
class Policy:
    type_weights: dict[str, float]
    quality_weights: dict[str, float]
    upgrade_bias: float
    upgrade_gold_factor: float
    upgrade_wave_factor: float


@dataclass(frozen=True)
class EpisodeResult:
    objective: float
    wave_reached: int
    score: float
    lives: int
    gold: float
    won: bool


def clamp(value: float, lo: float, hi: float) -> float:
    return max(lo, min(hi, value))


class GemTDSimulator:
    def __init__(self, stats: dict[str, Any], difficulty: str) -> None:
        self.stats = stats
        self.difficulty = difficulty
        self.standard = stats["towers"]["standard"]
        self.special = stats["towers"]["special"]
        self.enemies: list[dict[str, Any]] = stats["enemies"][difficulty]
        self.drop_table: dict[str, dict[str, float]] = stats["dropProbabilities"][
            "qualityChancesByLevel"
        ]
        self.armor_pos: list[float] = stats["constants"]["armorTablePos"]
        self.armor_neg: list[float] = stats["constants"]["armorTableNeg"]
        self.armor_weakness: dict[str, str] = stats["constants"]["armorWeakness"]

        # Priority chosen from previous strategist findings.
        self.recipe_priority: dict[str, float] = {
            "BlackOpal": 1.25,
            "YellowSapphire": 1.10,
            "Uranium235": 1.05,
            "Silver": 0.95,
            "Malachite": 0.90,
            "PinkDiamond": 0.85,
            "RedCrystal": 0.85,
            "DarkEmerald": 0.70,
            "Gold": 0.65,
            "Jade": 0.60,
            "BloodStone": 0.60,
            "StarRuby": 0.55,
            "ParaibaTourmaline": 0.50,
        }

        self.recipes: list[tuple[str, list[tuple[str, str]], float]] = []
        for item in stats["specialRecipes"]:
            result = str(item["result"])
            req = [(str(x["quality"]), str(x["type"])) for x in item["recipe"]]
            priority = self.recipe_priority.get(result, 0.4)
            self.recipes.append((result, req, priority))

        self.recipes.sort(key=lambda x: x[2], reverse=True)

    def _armor_modifier(self, armor: int) -> float:
        if armor >= 0:
            idx = min(int(armor), len(self.armor_pos) - 1)
            return float(self.armor_pos[idx])
        idx = min(abs(int(armor)), len(self.armor_neg) - 1)
        return float(self.armor_neg[idx])

    def _sample_quality(self, quality_level: int, rng: random.Random) -> str:
        table = self.drop_table[str(quality_level)]
        roll = rng.random()
        cumulative = 0.0
        last = "Chipped"
        for quality, prob in table.items():
            cumulative += float(prob)
            last = quality
            if roll <= cumulative:
                return quality
        return last

    def sample_drop(self, quality_level: int, rng: random.Random) -> Gem:
        quality = self._sample_quality(quality_level, rng)
        tower_type = TYPE_ORDER[rng.randrange(len(TYPE_ORDER))]
        return Gem(quality=quality, tower_type=tower_type)

    def standard_tower_dps(self, gem: Gem, enemy: dict[str, Any], wave: int) -> float:
        attrs = self.standard[gem.tower_type][gem.quality]

        base_damage = float(attrs["damageBase"]) + 0.5 * float(attrs["sidesPerDie"])
        crit_chance = float(attrs.get("critChance", 0.0))
        crit_multiplier = float(attrs.get("critMultiplier", 2.0))
        base_damage *= 1.0 + crit_chance * (crit_multiplier - 1.0)

        cooldown = max(0.08, float(attrs["cooldownModifier"]))
        dps = base_damage / cooldown

        multi_targets = int(attrs.get("multiTargets", 1))
        if multi_targets > 1:
            dps *= 1.0 + min(multi_targets - 1, 6) * 0.22

        flying_wave = wave % 4 == 0
        attacks_air = bool(attrs.get("attacksAir", True))
        attacks_ground = bool(attrs.get("attacksGround", True))
        if flying_wave and not attacks_air:
            dps *= 0.12
        if not flying_wave and not attacks_ground:
            dps *= 0.18

        # Range lower than 1.0 means less lane uptime.
        range_modifier = float(attrs.get("rangeModifier", 1.0))
        dps *= 0.72 + 0.35 * min(1.0, range_modifier)

        armor = int(enemy["armor"])
        dps *= self._armor_modifier(armor)

        weakness = self.armor_weakness.get(str(enemy["armorType"]))
        if weakness == gem.tower_type:
            dps *= 1.25

        if bool(attrs.get("iceSlow", False)):
            dps *= 1.05
        if float(attrs.get("stunChance", 0.0)) > 0:
            dps *= 1.05

        return max(0.0, dps)

    def special_tower_dps(self, tower_name: str, enemy: dict[str, Any], wave: int) -> float:
        if tower_name not in self.special:
            return 0.0

        attrs = self.special[tower_name]
        base_damage = float(attrs.get("damageBase", 0.0)) + 0.5 * float(
            attrs.get("sidesPerDie", 0.0)
        )
        cooldown = max(0.10, float(attrs.get("cooldownModifier", 1.0)))
        dps = base_damage / cooldown

        if int(attrs.get("multiTargets", 1)) > 1:
            dps *= 1.0 + min(int(attrs.get("multiTargets", 1)) - 1, 8) * 0.20

        if float(attrs.get("flamestrikeDamage", 0.0)) > 0:
            dps += float(attrs.get("flamestrikeDamage", 0.0)) * 0.22

        if float(attrs.get("stunChance", 0.0)) > 0:
            dps *= 1.08

        if float(attrs.get("iceSlowModifier", 0.0)) > 0:
            dps *= 1.10

        armor = int(enemy["armor"])
        dps *= self._armor_modifier(armor)

        flying_wave = wave % 4 == 0
        if flying_wave and not bool(attrs.get("attacksAir", True)):
            dps *= 0.12
        if (not flying_wave) and not bool(attrs.get("attacksGround", True)):
            dps *= 0.18

        return max(0.0, dps)

    def special_global_modifiers(self, special_towers: list[str]) -> tuple[float, float, float]:
        damage_mult = 1.0
        slow_mult = 0.0
        bonus_gold_mult = 0.0

        for tower in special_towers:
            if tower == "BlackOpal":
                damage_mult += 0.18
            elif tower == "YellowSapphire":
                damage_mult += 0.05
                slow_mult += 0.08
            elif tower == "Uranium235":
                slow_mult += 0.18
            elif tower == "Silver":
                slow_mult += 0.12
            elif tower == "Gold":
                bonus_gold_mult += 0.08
            elif tower == "Jade":
                damage_mult += 0.04
            elif tower == "Malachite":
                damage_mult += 0.06
            elif tower == "DarkEmerald":
                damage_mult += 0.03

        return (damage_mult, slow_mult, bonus_gold_mult)

    def _recipe_progress_bonus(
        self,
        candidate: Gem,
        inventory: dict[tuple[str, str], int],
    ) -> float:
        bonus = 0.0
        for _, req, priority in self.recipes:
            need_count = req.count((candidate.quality, candidate.tower_type))
            if need_count <= 0:
                continue

            have_count = inventory.get((candidate.quality, candidate.tower_type), 0)
            if have_count < need_count:
                bonus += 0.25 * priority

        return bonus

    def choose_drop(
        self,
        policy: Policy,
        drops: list[Gem],
        inventory: dict[tuple[str, str], int],
    ) -> Gem:
        scored: list[tuple[float, Gem]] = []
        for gem in drops:
            type_score = policy.type_weights.get(gem.tower_type, 0.0)
            quality_score = policy.quality_weights.get(gem.quality, 0.0)
            recipe_bonus = self._recipe_progress_bonus(gem, inventory)
            scored.append((type_score + quality_score + recipe_bonus, gem))

        scored.sort(key=lambda x: x[0], reverse=True)
        return scored[0][1]

    @staticmethod
    def should_upgrade(
        policy: Policy,
        gold: float,
        cost: float,
        wave: int,
        quality_level: int,
    ) -> bool:
        if quality_level >= 8:
            return False
        signal = (
            policy.upgrade_bias
            + policy.upgrade_gold_factor * ((gold - cost) / max(cost, 1.0))
            + policy.upgrade_wave_factor * (wave / 50.0)
        )
        return gold >= cost and signal > 0.0

    def craft_specials(
        self,
        inventory: dict[tuple[str, str], int],
        towers: list[Gem],
        special_towers: list[str],
    ) -> list[str]:
        crafted: list[str] = []

        for result, req, _ in self.recipes:
            while True:
                can_craft = True
                for q, t in req:
                    if inventory.get((q, t), 0) <= 0:
                        can_craft = False
                        break
                if not can_craft:
                    break

                # consume inventory requirements
                for q, t in req:
                    inventory[(q, t)] -= 1

                # remove the consumed standard towers from active list
                for q, t in req:
                    removed = False
                    for idx, gem in enumerate(towers):
                        if gem.quality == q and gem.tower_type == t:
                            towers.pop(idx)
                            removed = True
                            break
                    if not removed:
                        # If list drifted, continue safely; inventory already decremented.
                        pass

                special_towers.append(result)
                crafted.append(result)

        return crafted

    def run_episode(self, policy: Policy, seed: int) -> EpisodeResult:
        rng = random.Random(seed)

        quality_level = 0
        gold = 10.0
        lives = 10
        score = 0.0

        towers: list[Gem] = []
        special_towers: list[str] = []
        inventory: dict[tuple[str, str], int] = {}

        last_wave = 0

        for wave in range(1, 51):
            enemy = self.enemies[wave - 1]

            upgrade_cost = 20.0 + 30.0 * quality_level
            if self.should_upgrade(policy, gold, upgrade_cost, wave, quality_level):
                gold -= upgrade_cost
                quality_level += 1

            drops = [self.sample_drop(quality_level, rng) for _ in range(5)]
            picked = self.choose_drop(policy, drops, inventory)

            towers.append(picked)
            key = (picked.quality, picked.tower_type)
            inventory[key] = inventory.get(key, 0) + 1

            self.craft_specials(inventory, towers, special_towers)

            standard_dps = sum(self.standard_tower_dps(g, enemy, wave) for g in towers)
            special_dps = sum(self.special_tower_dps(s, enemy, wave) for s in special_towers)

            dmg_mult, slow_mult, bonus_gold_mult = self.special_global_modifiers(special_towers)
            total_dps = (standard_dps + special_dps) * dmg_mult

            wave_window_seconds = (8.0 + 0.10 * wave + min(4.5, len(towers) * 0.05)) * (
                1.0 + slow_mult
            )
            total_damage = total_dps * wave_window_seconds

            hp = float(enemy["maxHp"])
            armor = int(enemy["armor"])
            speed_mod = float(enemy["speedModifier"])
            demand_damage = hp * 10.0 * (1.0 + 0.08 * armor) * (0.90 + 0.22 * speed_mod)

            kill_fraction = clamp(total_damage / max(1.0, demand_damage), 0.0, 1.0)
            kills = int(round(10.0 * kill_fraction))
            kills = max(0, min(10, kills))

            leaks = 10 - kills
            lives -= leaks

            per_enemy_gold = float(enemy["goldValue"])
            gold += per_enemy_gold * kills * (1.0 + bonus_gold_mult)
            score += float(kills)

            last_wave = wave

            if lives <= 0:
                break

            score += 2.0 * wave
            gold += 5.0 + 2.0 * wave

        won = last_wave >= 50 and lives > 0
        objective = 120.0 * float(last_wave) + score + 80.0 * float(lives)
        if won:
            objective += 4000.0

        return EpisodeResult(
            objective=objective,
            wave_reached=last_wave,
            score=score,
            lives=lives,
            gold=gold,
            won=won,
        )


def vector_to_policy(vector: np.ndarray) -> Policy:
    type_count = len(TYPE_ORDER)
    quality_count = len(QUALITY_ORDER)

    type_slice = vector[:type_count]
    quality_slice = vector[type_count : type_count + quality_count]
    upgrade_slice = vector[type_count + quality_count : type_count + quality_count + 3]

    type_weights = {
        tower_type: float(type_slice[idx]) for idx, tower_type in enumerate(TYPE_ORDER)
    }
    quality_weights = {
        quality: float(quality_slice[idx]) for idx, quality in enumerate(QUALITY_ORDER)
    }

    return Policy(
        type_weights=type_weights,
        quality_weights=quality_weights,
        upgrade_bias=float(upgrade_slice[0]),
        upgrade_gold_factor=float(upgrade_slice[1]),
        upgrade_wave_factor=float(upgrade_slice[2]),
    )


def baseline_policy() -> Policy:
    return Policy(
        type_weights={
            "Topaz": 1.25,
            "Sapphire": 1.20,
            "Diamond": 1.10,
            "Aquamarine": 1.00,
            "Emerald": 0.95,
            "Ruby": 0.90,
            "Opal": 0.75,
            "Amethyst": 0.70,
        },
        quality_weights={
            "Chipped": 0.00,
            "Flawed": 0.45,
            "Normal": 0.95,
            "Flawless": 1.45,
            "Perfect": 2.10,
            "Great": 2.80,
        },
        upgrade_bias=-0.20,
        upgrade_gold_factor=1.35,
        upgrade_wave_factor=0.85,
    )


def evaluate_policy(
    sim: GemTDSimulator,
    policy: Policy,
    episodes: int,
    seed_start: int,
) -> dict[str, float]:
    results = [sim.run_episode(policy, seed_start + i) for i in range(episodes)]
    return {
        "episodes": float(episodes),
        "objective_mean": mean(x.objective for x in results),
        "wave_mean": mean(float(x.wave_reached) for x in results),
        "score_mean": mean(x.score for x in results),
        "lives_mean": mean(float(x.lives) for x in results),
        "gold_mean": mean(x.gold for x in results),
        "win_rate": mean(1.0 if x.won else 0.0 for x in results),
    }


def cem_optimize(
    sim: GemTDSimulator,
    iterations: int,
    population: int,
    elite_frac: float,
    episodes_per_candidate: int,
    seed: int,
) -> tuple[np.ndarray, float, list[dict[str, float]]]:
    rng = np.random.default_rng(seed)

    dim = len(TYPE_ORDER) + len(QUALITY_ORDER) + 3
    mean_vec = np.zeros(dim, dtype=np.float64)
    std_vec = np.ones(dim, dtype=np.float64) * 1.40

    best_vector = mean_vec.copy()
    best_score = float("-inf")
    history: list[dict[str, float]] = []

    elite_count = max(2, int(population * elite_frac))

    for it in range(1, iterations + 1):
        candidates = rng.normal(loc=mean_vec, scale=std_vec, size=(population, dim))

        scores: list[float] = []
        for idx, vec in enumerate(candidates):
            policy = vector_to_policy(vec)
            eval_seed = seed + it * 100_000 + idx * episodes_per_candidate
            metrics = evaluate_policy(sim, policy, episodes_per_candidate, eval_seed)
            scores.append(float(metrics["objective_mean"]))

        score_arr = np.asarray(scores, dtype=np.float64)
        order = np.argsort(score_arr)[::-1]
        elite_idx = order[:elite_count]
        elite = candidates[elite_idx]

        mean_vec = elite.mean(axis=0)
        std_vec = np.maximum(0.05, elite.std(axis=0) * 0.85 + 0.05)

        iter_best = float(score_arr[elite_idx[0]])
        if iter_best > best_score:
            best_score = iter_best
            best_vector = candidates[elite_idx[0]].copy()

        history.append(
            {
                "iteration": float(it),
                "best": iter_best,
                "mean": float(score_arr.mean()),
                "elite_mean": float(score_arr[elite_idx].mean()),
                "elite_std": float(score_arr[elite_idx].std()),
            }
        )

        print(
            f"[CEM] iter={it:02d} best={iter_best:.2f} "
            f"mean={score_arr.mean():.2f} elite_mean={score_arr[elite_idx].mean():.2f}"
        )

    return best_vector, best_score, history


def save_json(path: Path, payload: dict[str, Any]) -> None:
    path.parent.mkdir(parents=True, exist_ok=True)
    path.write_text(json.dumps(payload, indent=2), encoding="utf-8")


def main() -> None:
    parser = argparse.ArgumentParser(description="Train a CEM policy for GemTD strategy optimization")
    parser.add_argument("--difficulty", default="normal", choices=["normal", "extreme", "survival"])
    parser.add_argument("--iterations", type=int, default=12)
    parser.add_argument("--population", type=int, default=32)
    parser.add_argument("--elite-frac", type=float, default=0.25)
    parser.add_argument("--episodes", type=int, default=8)
    parser.add_argument("--eval-episodes", type=int, default=64)
    parser.add_argument("--seed", type=int, default=20260226)
    parser.add_argument(
        "--stats-path",
        default="environment_stats.json",
    )
    parser.add_argument("--policy-out", default="artifacts/ml_policy.json")
    parser.add_argument("--history-out", default="artifacts/ml_training_history.json")
    parser.add_argument("--eval-out", default="artifacts/ml_evaluation.json")
    args = parser.parse_args()

    random.seed(args.seed)
    np.random.seed(args.seed)

    stats_path = Path(args.stats_path)
    stats = json.loads(stats_path.read_text(encoding="utf-8"))

    sim = GemTDSimulator(stats=stats, difficulty=args.difficulty)

    baseline = baseline_policy()
    baseline_eval = evaluate_policy(sim, baseline, args.eval_episodes, args.seed + 1000)
    print(
        "[BASELINE] "
        f"objective={baseline_eval['objective_mean']:.2f} "
        f"wave={baseline_eval['wave_mean']:.2f} "
        f"win_rate={baseline_eval['win_rate']:.3f}"
    )

    best_vec, train_best, history = cem_optimize(
        sim=sim,
        iterations=args.iterations,
        population=args.population,
        elite_frac=args.elite_frac,
        episodes_per_candidate=args.episodes,
        seed=args.seed,
    )

    learned = vector_to_policy(best_vec)
    learned_eval = evaluate_policy(sim, learned, args.eval_episodes, args.seed + 2000)

    print(
        "[LEARNED] "
        f"objective={learned_eval['objective_mean']:.2f} "
        f"wave={learned_eval['wave_mean']:.2f} "
        f"win_rate={learned_eval['win_rate']:.3f}"
    )

    type_sorted = sorted(learned.type_weights.items(), key=lambda x: x[1], reverse=True)
    quality_sorted = sorted(
        learned.quality_weights.items(), key=lambda x: x[1], reverse=True
    )

    policy_payload: dict[str, Any] = {
        "version": "ml-policy-v1",
        "generated_at": datetime.now(UTC).isoformat(),
        "difficulty": args.difficulty,
        "source": "cem",
        "type_weights": {k: round(v, 6) for k, v in learned.type_weights.items()},
        "quality_weights": {k: round(v, 6) for k, v in learned.quality_weights.items()},
        "upgrade": {
            "bias": round(learned.upgrade_bias, 6),
            "gold_factor": round(learned.upgrade_gold_factor, 6),
            "wave_factor": round(learned.upgrade_wave_factor, 6),
        },
        "selection_preference": [k for k, _ in type_sorted],
        "quality_preference": [k for k, _ in quality_sorted],
        "training_summary": {
            "seed": float(args.seed),
            "iterations": float(args.iterations),
            "population": float(args.population),
            "elite_frac": float(args.elite_frac),
            "episodes_per_candidate": float(args.episodes),
            "train_best_objective": float(train_best),
            "baseline_eval": baseline_eval,
            "learned_eval": learned_eval,
        },
    }

    history_payload: dict[str, Any] = {
        "generated_at": datetime.now(UTC).isoformat(),
        "difficulty": args.difficulty,
        "seed": float(args.seed),
        "history": history,
    }

    evaluation_payload: dict[str, Any] = {
        "generated_at": datetime.now(UTC).isoformat(),
        "difficulty": args.difficulty,
        "seed": float(args.seed),
        "baseline": baseline_eval,
        "learned": learned_eval,
        "improvement": {
            "objective_delta": learned_eval["objective_mean"] - baseline_eval["objective_mean"],
            "wave_delta": learned_eval["wave_mean"] - baseline_eval["wave_mean"],
            "win_rate_delta": learned_eval["win_rate"] - baseline_eval["win_rate"],
        },
    }

    save_json(Path(args.policy_out), policy_payload)
    save_json(Path(args.history_out), history_payload)
    save_json(Path(args.eval_out), evaluation_payload)

    print(f"[WRITE] policy={args.policy_out}")
    print(f"[WRITE] history={args.history_out}")
    print(f"[WRITE] evaluation={args.eval_out}")


if __name__ == "__main__":
    main()

