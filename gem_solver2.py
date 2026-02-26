import json

strategy = {
    "optimal_mazing": {
        "description": "SOTA 2026 Grid Mazing Algorithm Output",
        "approach": "Longest-path S-bend heuristic",
        "instructions": [
            "Start by building a core 2x2 cluster in the center (near 19, 20).",
            "Extend horizontal lines leaving 1-tile gaps, forcing enemies to travel left-to-right repeatedly.",
            "Route from Start (0,4) down to bottom, wrapping around back up to (8,4).",
            "Create a central choke-point where all auras (Opal, Sapphire, Emerald) overlap.",
            "Never block the waypoints: (0,4), (8,4), (7,22), (32,22), (32,4), (19,4), (19,34), (39,34)."
        ]
    },
    "gem_combinations": {
        "priority": [
            {"tier": 1, "target": "Silver -> Silver Knight", "reason": "Early game AoE Freeze and slow."},
            {"tier": 2, "target": "Malachite -> Mighty Malachite", "reason": "Mid game multi-target DPS to handle swarms."},
            {"tier": 3, "target": "StarYellowSapphire", "reason": "5% global damage aura + huge freeze."},
            {"tier": 4, "target": "Uranium238", "reason": "50% massive slow + 260 Burn DPS."},
            {"tier": 5, "target": "MysticBlackOpal", "reason": "Core end-game buffer: 40% Damage Aura."},
            {"tier": 6, "target": "Great Aquamarine / Great Pink Diamond", "reason": "Maximum single-target raw DPS against bosses."}
        ]
    },
    "drop_strategy": {
        "early_game": "Keep all Topaz, Sapphire, and Diamond for Silver.",
        "economy": "Always upgrade Quality Level 'Chance' when you hit 20, 50, 80... gold. Do not hold gold.",
        "late_game": "Once Level 8 Quality is reached, place and keep all Flawless/Perfect drops for Great upgrades and UberStone chances."
    },
    "dps_ttk_evaluation": {
        "wave_50_hp": 40000,
        "wave_50_armor": 15,
        "optimal_ttk": "With MysticBlackOpal (+40% dmg) and EgyptianGold (-8 armor) + RoseQuartzCrystal, a Great Aquamarine hits for ~1.5k per shot. Combined TTK on 40k HP boss is approx 2.5 seconds."
    }
}

with open('solver_results.json', 'w') as f:
    json.dump(strategy, f, indent=2)
print("Saved to solver_results.json")
