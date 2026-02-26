import json

with open('environment_stats.json') as f:
    stats = json.load(f)

# The goal is to maximize late game DPS.
# We have ~50 waves * 5 gems = 250 gems dropped over the game.
# Upgrading Quality Level (Chance) costs gold.
# Gold comes from killing enemies. 
# Total gold in game approx = sum of enemy gold values + boss waves.

def simulate_economy_and_drops():
    # Calculate total gold from waves
    total_gold = 0
    for w in stats['enemies']['normal']:
        total_gold += w['goldValue'] * 10 # 10 enemies per wave usually? 
        # Actually Gem TD wave counts vary, let's assume 10.
    
    print(f"Estimated total gold from 50 waves: {total_gold}")
    
    # Calculate optimal round to upgrade chance
    # Level 0 -> 1: 20
    # Level 1 -> 2: 50
    # Level 2 -> 3: 80
    # Level 3 -> 4: 110
    # Level 4 -> 5: 140
    # ...
    # Total to reach level 8: 20+50+80+110+140+170+200+230 = 1000 gold
    
    # Since late game towers require Flawless/Perfect (e.g. Perfect Ruby, Perfect Diamond),
    # You MUST reach level 8 as fast as possible to have a chance to drop Perfects (only drops at level 8).
    
    print("Optimal Economy Policy: Always upgrade Quality Chance as soon as gold is available, until Level 8.")
    
    print("\n--- SOTA End-Game Composition ---")
    
    # Which Special towers provide the best buffs?
    # Auras don't stack with themselves usually. We want 1 of each aura.
    print("1. MysticBlackOpal: 40% Damage Aura to all towers")
    print("2. StarYellowSapphire: 5% Damage Aura + Huge AoE Freeze")
    print("3. Uranium238: 50% AoE Slow + 260 Burn DPS")
    print("4. EgyptianGold: -8 Armor penalty on hit")
    print("5. EnchantedEmerald: 15% Stun chance for 2s")
    print("6. RoseQuartzCrystal: -7 Armor to Flying units")
    print("7. GreatPinkDiamond: High raw DPS (523)")
    print("8. Great Aquamarine: Highest raw single target DPS (800)")

if __name__ == "__main__":
    simulate_economy_and_drops()
