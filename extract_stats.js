const fs = require('fs');

global.Phaser = {
  GameObjects: {
    Container: class { constructor() {} add() {} },
    Image: class { constructor() {} },
    Sprite: class {
      constructor() {
        this.scene = { time: { addEvent: () => {} } };
        this.anims = { play: () => {} };
      }
      setInteractive() {}
      on() {}
      setTexture() {}
    }
  },
  Math: { Vector2: class { normalize() {} } },
  Events: { EventEmitter: class { emit() {} } }
};

global.uE = new Phaser.Events.EventEmitter();

const cE = { Yellow: 0, Blazed: 1, White: 2, Pink: 3, Green: 4, Red: 5, Blue: 6 };
const fE = { Amethyst: 0, Aquamarine: 1, Diamond: 2, Emerald: 3, Opal: 4, Ruby: 5, Sapphire: 6, Topaz: 7, Rock: 8 };
const pE = { Chipped: 0, Flawed: 1, Normal: 2, Flawless: 3, Perfect: 4, Great: 5 };
const dE = { Rock: 0, Standard: 1, BlackOpal: 2, MysticBlackOpal: 3, BloodStone: 4, AncientBloodStone: 5, DarkEmerald: 6, EnchantedEmerald: 7, Gold: 8, EgyptianGold: 9, Jade: 10, AsianJade: 11, LuckyAsianJade: 12, Malachite: 13, VividMalachite: 14, MightyMalachite: 15, ParaibaTourmaline: 16, ParaibaTourmalineFacet: 17, PinkDiamond: 18, GreatPinkDiamond: 19, RedCrystal: 20, RedCrystalFacet: 21, RoseQuartzCrystal: 22, Silver: 23, SterlingSilver: 24, SilverKnight: 25, StarRuby: 26, BloodStar: 27, FireStar: 28, Uranium235: 29, Uranium238: 30, YellowSapphire: 31, StarYellowSapphire: 32, UberStone: 33 };

class mE {}
mE.qualityLevel = 0;
mE.gameLevel = 1;
mE.diffLevel = 0; // 0 = normal
mE.flyingLevel = false;

// Mock scene
const mockScene = {
  add: { graphics: () => ({ fillStyle: () => {}, fillRect: () => {}, clear: () => {} }), sprite: () => new Phaser.GameObjects.Sprite() }
};

// We will read game_source.js and eval only the classes we need.
global.t = { DiffLevel: { Normal: 0, Extreme: 1, Survival: 2 } };

const code = fs.readFileSync('js/game_source.js', 'utf8');

const xE_match = code.match(/class xE extends Phaser\.GameObjects\.Sprite \{[\s\S]*?\n  \}/);
const gE_match = code.match(/class gE extends Phaser\.GameObjects\.Container \{[\s\S]*?\n  \}/);

eval(`global.xE = ${xE_match[0]}`);
eval(`global.gE = ${gE_match[0]}`);

const data = {
  towers: {
    standard: {},
    special: {}
  },
  enemies: {
    normal: [],
    extreme: [],
    survival: []
  },
  specialRecipes: []
};

// 1. Extract Standard Towers
for (let baseType in fE) {
  if (baseType === 'Rock') continue;
  data.towers.standard[baseType] = {};
  for (let quality in pE) {
    const t = new xE({ scene: mockScene });
    t.towerType = dE.Standard;
    t.towerBaseType = fE[baseType];
    t.towerQuality = pE[quality];
    t.setStandardAttributes();
    data.towers.standard[baseType][quality] = {
      damageBase: t.damageBase,
      sidesPerDie: t.sidesPerDie,
      rangeModifier: t.rangeModifier,
      cooldownModifier: t.cooldownModifier,
      projectileModifier: t.projectileModifier,
      attacksAir: t.attacksFlying,
      attacksGround: t.attacksGround,
      info: t.info,
      multiTargets: t.multiTargets,
      critChance: t.critChance,
      critMultiplier: t.critMultiplier,
      damageBurn: t.damageBurn,
      armorPenalty: t.armorPenalty,
      armorPenaltyValue: t.armorPenaltyValue,
      armorPenaltyDuration: t.armorPenaltyDuration,
      poisonSlowModifier: t.poisonSlowModifier,
      poisonDuration: t.poisonDuration,
      poisonDamage: t.poisonDamage,
      stunChance: t.stunChance,
      stunDuration: t.stunDuration,
      iceSlow: t.iceSlow,
      iceSlowModifier: t.iceSlowModifier
    };
  }
}

// 2. Extract Special Towers
for (let towerType in dE) {
  if (towerType === 'Standard' || towerType === 'Rock') continue;
  const t = new xE({ scene: mockScene });
  t.towerType = dE[towerType];
  t.setAttributes();
  
  let upgradesToStr = "Rock";
  for (let k in dE) if (dE[k] === t.upgradesTo) upgradesToStr = k;

  let baseTypeStr = "Rock";
  for (let k in fE) if (fE[k] === t.towerBaseType) baseTypeStr = k;

  data.towers.special[towerType] = {
    baseType: baseTypeStr,
    damageBase: t.damageBase,
    sidesPerDie: t.sidesPerDie,
    rangeModifier: t.rangeModifier,
    cooldownModifier: t.cooldownModifier,
    projectileModifier: t.projectileModifier,
    upgradeCost: t.upgradeCost,
    upgradesTo: upgradesToStr,
    info: t.info,
    multiTargets: t.multiTargets,
    critChance: t.critChance,
    critMultiplier: t.critMultiplier,
    damageBurn: t.damageBurn,
    armorPenalty: t.armorPenalty,
    armorPenaltyValue: t.armorPenaltyValue,
    armorPenaltyDuration: t.armorPenaltyDuration,
    poisonSlowModifier: t.poisonSlowModifier,
    poisonDuration: t.poisonDuration,
    poisonDamage: t.poisonDamage,
    stunChance: t.stunChance,
    stunDuration: t.stunDuration,
    iceSlow: t.iceSlow,
    iceSlowModifier: t.iceSlowModifier,
    aoeRange: t.aoeRange,
    aoeFreeze: t.aoeFreeze,
    bonusAura: t.bonusAura,
    damageAuraSpecialValue: t.damageAuraSpecialValue,
    damageAuraSpecialRange: t.damageAuraSpecialRange,
    speedAuraOpalModifier: t.speedAuraOpalModifier,
    proxAuraFlying: t.proxAuraFlying,
    proxAuraRange: t.proxAuraRange,
    proxAuraArmorPenalty: t.proxAuraArmorPenalty,
    maxMana: t.maxMana,
    spellChance: t.spellChance,
    frostnovaDamage: t.frostnovaDamage,
    flamestrikeDamage: t.flamestrikeDamage,
    attacksAir: t.attacksFlying,
    attacksGround: t.attacksGround
  };
}

// 3. Extract Enemies
for (let wave = 1; wave <= 50; wave++) {
  mE.gameLevel = wave;
  
  const difficulties = [
    { name: 'normal', val: t.DiffLevel.Normal },
    { name: 'extreme', val: t.DiffLevel.Extreme },
    { name: 'survival', val: t.DiffLevel.Survival }
  ];

  difficulties.forEach(diff => {
    mE.diffLevel = diff.val;
    const e = new gE({ scene: mockScene });
    
    let armorTypeStr = "";
    for (let k in cE) if (cE[k] === e.armorType) armorTypeStr = k;

    data.enemies[diff.name].push({
      wave: wave,
      maxHp: e.maxHp,
      armor: e.armor,
      armorType: armorTypeStr,
      speedModifier: e.speedModifier,
      minSpeed: e.minSpeed,
      goldValue: e.goldValue,
      immuneToStun: e.immuneToStun
    });
  });
}

// Special Recipes
const recipesMatch = code.match(/initSpecialTowers\(\) \{([\s\S]*?)(?=\n    \})/);
if (recipesMatch) {
  const statements = recipesMatch[1].split('var ').filter(s => s.trim().length > 0);
  statements.forEach(stmt => {
    let typeMatch = stmt.match(/towerType\s*=\s*dE\.([A-Za-z0-9_]+)/);
    if (typeMatch) {
      let towerType = typeMatch[1];
      let reqMatches = [...stmt.matchAll(/quality:\s*pE\.([A-Za-z0-9_]+),\s*type:\s*fE\.([A-Za-z0-9_]+)/g)];
      let recipe = reqMatches.map(m => ({ quality: m[1], type: m[2] }));
      data.specialRecipes.push({ result: towerType, recipe: recipe });
    }
  });
}

// Drop probabilities
data.dropProbabilities = {
  type: "1/8 chance for any of the 8 base types",
  qualityChancesByLevel: {
    0: { Chipped: 1.0 },
    1: { Chipped: 0.70, Flawed: 0.30 },
    2: { Chipped: 0.60, Flawed: 0.30, Normal: 0.10 },
    3: { Chipped: 0.50, Flawed: 0.30, Normal: 0.20 },
    4: { Chipped: 0.40, Flawed: 0.30, Normal: 0.20, Flawless: 0.10 },
    5: { Chipped: 0.30, Flawed: 0.30, Normal: 0.30, Flawless: 0.10 },
    6: { Chipped: 0.20, Flawed: 0.30, Normal: 0.30, Flawless: 0.20 },
    7: { Chipped: 0.10, Flawed: 0.30, Normal: 0.30, Flawless: 0.30 },
    8: { Flawed: 0.30, Normal: 0.30, Flawless: 0.30, Perfect: 0.10 }
  },
  upgradeCost: "20 + 30 * currentQualityLevel"
};

// Misc
data.constants = {
  baseEnemySpeed: 265,
  baseTowerRange: 286,
  baseProjectileSpeed: 500,
  armorTablePos: [1, 0.943, 0.893, 0.847, 0.806, 0.769, 0.735, 0.704, 0.676, 0.649, 0.625, 0.602, 0.581, 0.562, 0.543, 0.526, 0.51, 0.495, 0.481, 0.467, 0.455, 0.442, 0.431, 0.42, 0.41, 0.4, 0.391, 0.382, 0.373, 0.365, 0.357, 0.35, 0.342, 0.336, 0.329, 0.323],
  armorTableNeg: [1, 1.06, 1.116, 1.169, 1.219, 1.266, 1.31, 1.352, 1.39, 1.427, 1.461],
  armorWeakness: {
    Pink: "Amethyst",
    Blazed: "Aquamarine",
    White: "Diamond",
    Green: "Emerald",
    Red: "Ruby",
    Blue: "Sapphire",
    Yellow: "Topaz"
  },
  waypoints: [
    { x: 0, y: 4 },
    { x: 8, y: 4 },
    { x: 7, y: 22 },
    { x: 32, y: 22 },
    { x: 32, y: 4 },
    { x: 19, y: 4 },
    { x: 19, y: 34 },
    { x: 39, y: 34 }
  ],
  restrictedTiles: [
    {x:0, y:4}, {x:5, y:4}, {x:7, y:4}, {x:9, y:4}, {x:7, y:6},
    {x:7, y:19}, {x:7, y:21}, {x:7, y:23}, {x:9, y:21},
    {x:29, y:21}, {x:31, y:19}, {x:31, y:21}, {x:31, y:23},
    {x:29, y:4}, {x:31, y:4}, {x:33, y:4}, {x:31, y:6},
    {x:17, y:4}, {x:19, y:4}, {x:21, y:4}, {x:19, y:6},
    {x:17, y:33}, {x:19, y:33}, {x:21, y:33}, {x:19, y:31},
    {x:38, y:33}
  ],
  gridDimensions: { width: 40, height: 40 }
};

fs.writeFileSync('environment_stats.json', JSON.stringify(data, null, 2));
console.log('Saved to environment_stats.json');
