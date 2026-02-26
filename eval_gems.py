import json
import numpy as np

# Load stats
with open('environment_stats.json') as f:
    stats = json.load(f)

# Armor modifiers
def get_modifier(base_type, armor_type):
    # Weakness mapping extracted from code
    weakness = {
        "Pink": "Amethyst",
        "Blazed": "Aquamarine",
        "White": "Diamond",
        "Green": "Emerald",
        "Red": "Ruby",
        "Blue": "Sapphire",
        "Yellow": "Topaz"
    }
    
    if base_type == "Amethyst":
        if armor_type in ["Blazed", "Blue", "Green", "Red", "White", "Yellow"]: return 0.8
        if armor_type == "Pink": return 1.75
    # The game logic only showed Amethyst explicitly in calculateDamage, wait!
    # Ah, the calculateDamage function in the source code only showed Amethyst modifier because I extracted the first match? No, wait. I will use a generic weakness logic based on the armorWeakness dict.
    if weakness.get(armor_type) == base_type:
        return 1.75
    if armor_type == "Rock" or armor_type == "": return 1.0
    # Base case for non-weakness
    return 0.8

def get_armor_multiplier(armor_val):
    if armor_val >= 0:
        return stats['constants']['armorTablePos'][min(armor_val, len(stats['constants']['armorTablePos']) - 1)]
    else:
        idx = min(abs(armor_val), 10)
        return stats['constants']['armorTableNeg'][idx]

def eval_towers():
    # Evaluate raw DPS for all towers
    tower_dps = {}
    
    # Standard Towers
    for t_type, qualities in stats['towers']['standard'].items():
        for q, data in qualities.items():
            # avg damage = base + sidesPerDie/2 (approx)
            # Actually, standard formula from code:
            # numDie = 1 (default)
            avg_dmg = data['damageBase'] + (data['sidesPerDie'] + 1) / 2.0
            
            # crits
            if data['critChance'] > 0:
                avg_dmg *= (1 - data['critChance']) + data['critChance'] * data['critMultiplier']
            
            # Fire rate: cooldown in ms
            cooldown_sec = data['cooldownModifier']
            dps = avg_dmg / cooldown_sec if cooldown_sec > 0 else 0
            
            tower_dps[f"{q} {t_type}"] = {
                "dps": dps,
                "range": data['rangeModifier'] * 286,
                "aoe": "Yes" if "aoe" in data and data["aoe"] else "No",
                "special": data['info']
            }

    # Special Towers
    for t_type, data in stats['towers']['special'].items():
        avg_dmg = data['damageBase'] + (data['sidesPerDie'] + 1) / 2.0
        
        if data['critChance'] > 0:
            avg_dmg *= (1 - data['critChance']) + data['critChance'] * data['critMultiplier']
            
        cooldown_sec = data['cooldownModifier']
        dps = avg_dmg / cooldown_sec if cooldown_sec > 0 else 0
        
        # Consider burn damage
        if data['damageBurn']:
            # Assuming burn does extra constant DPS
            pass # We'll just list it in specials
            
        tower_dps[t_type] = {
            "dps": dps,
            "range": data['rangeModifier'] * 286,
            "aoe": "Yes" if data.get('aoeRange', 0) > 0 else "No",
            "special": data['info']
        }

    # Sort by DPS
    sorted_towers = sorted(tower_dps.items(), key=lambda x: x[1]['dps'], reverse=True)
    
    print("--- TOP 20 TOWERS BY BASE DPS ---")
    for name, data in sorted_towers[:20]:
        print(f"{name:25} | DPS: {data['dps']:7.2f} | Range: {data['range']:6.1f} | Special: {data['special']}")

if __name__ == "__main__":
    eval_towers()
