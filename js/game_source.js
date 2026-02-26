  class gE extends Phaser.GameObjects.Container {
    constructor(e) {
      (super(e.scene, e.x, e.y),
        (this.isActive = !0),
        (this.pathIndex = 0),
        (this.currentDest = { x: 0, y: 72 }),
        (this.armor = 0),
        (this.armorType = cE.Red),
        (this.armorPenaltyValue = 0),
        (this.armorPenaltyDuration = 0),
        (this.baseSpeed = 265),
        (this.baseWalkingSpeed = 0.75),
        (this.auraSpeedPenaltyValue = 0),
        (this.auraArmorPenaltyValue = 0),
        (this.goldValue = mE.gameLevel / 4 + 1),
        (this.minSpeed = 0),
        (this.activeInfo = !1),
        (this.maxHpWidth = 20),
        (this.iceDuration = 0),
        (this.iceModifier = 0),
        (this.iceCounter = 0),
        (this.poisonDuration = 0),
        (this.poisonModifier = 0),
        (this.poisonCounter = 0),
        (this.poisonDamage = 0),
        (this.poisonOneSecound = 0),
        (this.stunDuration = 0),
        (this.stunModifier = 0),
        (this.stunCounter = 0),
        (this.armorPenaltyCounter = 0),
        (this.immuneToStun = !1),
        (this.gameScene = e.scene),
        this.setEnemyStats(),
        mE.diffLevel == t.DiffLevel.Extreme
          ? this.setExtremeStats()
          : mE.diffLevel == t.DiffLevel.Survival && this.setSurvivalStats(),
        (this.hp = this.maxHp),
        (this.redHpBar = this.gameScene.add.graphics()),
        this.redHpBar.fillStyle(15728655, 1),
        this.redHpBar.fillRect(0, 0, this.maxHpWidth, 4),
        (this.redHpBar.x = -10),
        (this.redHpBar.y = -16),
        (this.greenHpBar = this.gameScene.add.graphics()),
        this.greenHpBar.fillStyle(39168, 1),
        this.greenHpBar.fillRect(0, 0, this.maxHpWidth, 4),
        (this.greenHpBar.x = -10),
        (this.greenHpBar.y = -16),
        this.add(this.redHpBar),
        this.add(this.greenHpBar),
        mE.flyingLevel
          ? (this.enemyType = "batman")
          : (this.enemyType = "axedwarf"),
        this.setSprite(),
        this.sprite.setInteractive(),
        this.sprite.on("pointerdown", () => this.enemyClicked()));
    }
    setSprite() {
      ((this.sprite = this.gameScene.add.sprite(0, 0, this.enemyType)),
        this.add(this.sprite));
    }
    enemyClicked() {
      uE.emit("enemyClicked", this);
    }
    updatePosition(t) {
      let e = this.currentDest.x - this.x,
        i = this.currentDest.y - this.y;
      var s = new Phaser.Math.Vector2(e, i);
      s.normalize();
      let n = this.calculateWalkingSpeed();
      var r = this.speedModifier * n;
      0 != r && r < this.minSpeed && (r = this.minSpeed);
      let a = 1 + (t - lE) / lE;
      ((this.x = this.x + s.x * r * a), (this.y = this.y + s.y * r * a));
    }
    updateModifiers(t) {
      (this.iceDuration > 0 &&
        (this.iceCounter >= this.iceDuration
          ? ((this.iceDuration = 0),
            (this.iceModifier = 0),
            (this.iceCounter = 0),
            this.poisonModifier > 0
              ? this.sprite.setTexture(this.enemyType + "_poison")
              : this.sprite.setTexture(this.enemyType))
          : (this.iceCounter += t)),
        this.poisonDuration > 0 &&
          (this.poisonCounter >= this.poisonDuration
            ? ((this.poisonDuration = 0),
              (this.poisonModifier = 0),
              (this.poisonCounter = 0),
              this.iceModifier > 0
                ? this.sprite.setTexture(this.enemyType + "_ice")
                : this.sprite.setTexture(this.enemyType))
            : ((this.poisonCounter += t),
              (this.poisonOneSecound += t),
              this.poisonOneSecound > 1e3 &&
                (this.setDamage(this.poisonSourceTower, this.poisonDamage),
                (this.poisonOneSecound = 0)))),
        this.stunDuration > 0 &&
          (this.stunCounter >= this.stunDuration
            ? ((this.stunDuration = 0),
              (this.stunModifier = 0),
              (this.stunCounter = 0))
            : (this.stunCounter += t)),
        this.armorPenaltyDuration > 0 &&
          (this.armorPenaltyCounter >= this.armorPenaltyDuration
            ? ((this.armorPenaltyValue = 0),
              (this.armorPenaltyDuration = 0),
              (this.armorPenaltyCounter = 0))
            : (this.armorPenaltyCounter += t)));
    }
    setHpBar() {
      let t = (this.hp / this.maxHp) * this.maxHpWidth;
      (this.greenHpBar.clear(),
        this.greenHpBar.fillStyle(39168, 1),
        this.greenHpBar.fillRect(0, 0, t, 4),
        (this.greenHpBar.x = -10),
        (this.greenHpBar.y = -16));
    }
    setDamage(t, e) {
      ((this.hp = this.hp - e),
        this.setHpBar(),
        this.activeInfo && uE.emit("damage", this),
        this.hp <= 0 &&
          ((this.isActive = !1), t.increaseKill(), uE.emit("killed", this)));
    }
    calculateWalkingSpeed() {
      var t = this.baseWalkingSpeed;
      return this.stunModifier > 0
        ? 0
        : (this.auraSpeedPenaltyValue > 0 && (t *= this.auraSpeedPenaltyValue),
          this.iceModifier > 0 && this.poisonModifier > 0
            ? t * (1 - this.iceModifier) * (1 - this.poisonModifier)
            : this.iceModifier > 0
              ? t * (1 - this.iceModifier)
              : this.poisonModifier > 0
                ? t * (1 - this.poisonModifier)
                : t);
    }
    calculateArmor() {
      return (
        this.armor -
        this.armorPenaltyValue -
        this.auraArmorPenaltyValue +
        mE.armorLevel
      );
    }
    applyIceSlow(t) {
      0 == this.iceModifier
        ? ((this.iceModifier = t),
          (this.iceDuration = 5e3),
          (this.iceCounter = 0),
          this.poisonModifier > 0
            ? this.sprite.setTexture(this.enemyType + "_icepoison")
            : this.sprite.setTexture(this.enemyType + "_ice"))
        : this.iceModifier <= t &&
          ((this.iceModifier = t),
          (this.iceDuration = 5e3),
          (this.iceCounter = 0));
    }
    applyPoison(t, e, i, s) {
      0 == this.poisonModifier
        ? ((this.poisonDamage = i),
          (this.poisonModifier = e),
          (this.poisonDuration = s),
          (this.poisonCounter = 0),
          (this.poisonSourceTower = t),
          this.iceModifier > 0
            ? this.sprite.setTexture(this.enemyType + "_icepoison")
            : this.sprite.setTexture(this.enemyType + "_poison"))
        : this.poisonModifier <= e &&
          ((this.poisonModifier = e),
          (this.poisonDuration = s),
          (this.poisonDamage = i),
          (this.poisonCounter = 0),
          (this.poisonOneSecound = 0),
          (this.poisonSourceTower = t));
    }
    applyStun(t) {
      this.immuneToStun ||
        ((this.stunModifier = 1),
        (this.stunDuration = t),
        (this.stunCounter = 0));
    }
    applyArmorPenalty(t, e) {
      ((this.armorPenaltyValue = t),
        (this.armorPenaltyDuration = e),
        (this.armorPenaltyCounter = 0));
    }
    getEnemyTypeName() {
      return (
        this.enemyType.charAt(0).toUpperCase() +
        this.enemyType.slice(1) +
        " Level " +
        mE.gameLevel
      );
    }
    getInfoText() {
      return `\n${this.getEnemyTypeName()}\n\nHitpoints: ${this.hp.toFixed(0)} / ${this.maxHp}\nSpeed: ${this.calculateWalkingSpeed().toFixed(2)}\nArmor: ${this.calculateArmor()}\nWeakness: ${mE.armorTable.getWeakness(this.armorType)} ${0 == this.minSpeed ? "" : "\nMinimum Speed: " + this.minSpeed.toFixed(2)}\nGold value: ${this.goldValue}`;
    }
    setEnemyStats() {
      switch (mE.gameLevel) {
        case 1:
          ((this.maxHp = 10),
            (this.armor = 0),
            (this.armorType = cE.Yellow),
            (this.speedModifier = 265 / this.baseSpeed));
          break;
        case 2:
          ((this.maxHp = 30),
            (this.armor = 0),
            (this.armorType = cE.Blazed),
            (this.speedModifier = 265 / this.baseSpeed));
          break;
        case 3:
          ((this.maxHp = 55),
            (this.armor = 0),
            (this.armorType = cE.White),
            (this.speedModifier = 265 / this.baseSpeed));
          break;
        case 4:
          ((this.maxHp = 70),
            (this.armor = 0),
            (this.armorType = cE.Pink),
            (this.speedModifier = 230 / this.baseSpeed));
          break;
        case 5:
          ((this.maxHp = 90),
            (this.armor = 0),
            (this.armorType = cE.Green),
            (this.speedModifier = 275 / this.baseSpeed));
          break;
        case 6:
          ((this.maxHp = 120),
            (this.armor = 0),
            (this.armorType = cE.Green),
            (this.speedModifier = 275 / this.baseSpeed));
          break;
        case 7:
          ((this.maxHp = 178),
            (this.armor = 0),
            (this.armorType = cE.Pink),
            (this.speedModifier = 285 / this.baseSpeed));
          break;
        case 8:
          ((this.maxHp = 240),
            (this.armor = 0),
            (this.armorType = cE.Pink),
            (this.speedModifier = 230 / this.baseSpeed));
          break;
        case 9:
          ((this.maxHp = 300),
            (this.armor = 0),
            (this.armorType = cE.White),
            (this.speedModifier = 285 / this.baseSpeed));
          break;
        case 10:
          ((this.maxHp = 470),
            (this.armor = 1),
            (this.armorType = cE.Blue),
            (this.speedModifier = 285 / this.baseSpeed));
          break;
        case 11:
          ((this.maxHp = 490),
            (this.armor = 1),
            (this.armorType = cE.Green),
            (this.speedModifier = 285 / this.baseSpeed));
          break;
        case 12:
          ((this.maxHp = 450),
            (this.armor = 1),
            (this.armorType = cE.Pink),
            (this.speedModifier = 250 / this.baseSpeed));
          break;
        case 13:
          ((this.maxHp = 570),
            (this.armor = 1),
            (this.armorType = cE.Yellow),
            (this.speedModifier = 295 / this.baseSpeed));
          break;
        case 14:
          ((this.maxHp = 650),
            (this.armor = 1),
            (this.armorType = cE.Blazed),
            (this.speedModifier = 295 / this.baseSpeed));
          break;
        case 15:
          ((this.maxHp = 1e3),
            (this.armor = 0),
            (this.armorType = cE.Red),
            (this.speedModifier = 295 / this.baseSpeed));
          break;
        case 16:
          ((this.maxHp = 725),
            (this.armor = 1),
            (this.armorType = cE.Pink),
            (this.speedModifier = 250 / this.baseSpeed));
          break;
        case 17:
          ((this.maxHp = 1350),
            (this.armor = 1),
            (this.armorType = cE.Red),
            (this.speedModifier = 295 / this.baseSpeed));
          break;
        case 18:
          ((this.maxHp = 1550),
            (this.armor = 1),
            (this.armorType = cE.Pink),
            (this.speedModifier = 300 / this.baseSpeed));
          break;
        case 19:
          ((this.maxHp = 1950),
            (this.armor = 1),
            (this.armorType = cE.Blue),
            (this.speedModifier = 300 / this.baseSpeed));
          break;
        case 20:
          ((this.maxHp = 1350),
            (this.armor = 1),
            (this.armorType = cE.Pink),
            (this.speedModifier = 280 / this.baseSpeed));
          break;
        case 21:
          ((this.maxHp = 2300),
            (this.armor = 2),
            (this.armorType = cE.White),
            (this.speedModifier = 315 / this.baseSpeed));
          break;
        case 22:
          ((this.maxHp = 2530),
            (this.armor = 2),
            (this.armorType = cE.Green),
            (this.speedModifier = 315 / this.baseSpeed));
          break;
        case 23:
          ((this.maxHp = 3e3),
            (this.armor = 2),
            (this.armorType = cE.Red),
            (this.speedModifier = 300 / this.baseSpeed));
          break;
        case 24:
          ((this.maxHp = 2500),
            (this.armor = 1),
            (this.armorType = cE.Pink),
            (this.speedModifier = 280 / this.baseSpeed));
          break;
        case 25:
          ((this.maxHp = 3750),
            (this.armor = 2),
            (this.armorType = cE.Red),
            (this.speedModifier = 335 / this.baseSpeed),
            (this.minSpeed = 100 / this.baseSpeed));
          break;
        case 26:
          ((this.maxHp = 4500),
            (this.armor = 2),
            (this.armorType = cE.Green),
            (this.speedModifier = 340 / this.baseSpeed),
            (this.minSpeed = 120 / this.baseSpeed));
          break;
        case 27:
          ((this.maxHp = 5e3),
            (this.armor = 2),
            (this.armorType = cE.Blue),
            (this.speedModifier = 340 / this.baseSpeed),
            (this.minSpeed = 140 / this.baseSpeed));
          break;
        case 28:
          ((this.maxHp = 4150),
            (this.armor = 2),
            (this.armorType = cE.Pink),
            (this.speedModifier = 275 / this.baseSpeed),
            (this.minSpeed = 100 / this.baseSpeed));
          break;
        case 29:
          ((this.maxHp = 6750),
            (this.armor = 2),
            (this.armorType = cE.White),
            (this.speedModifier = 345 / this.baseSpeed),
            (this.minSpeed = 160 / this.baseSpeed));
          break;
        case 30:
          ((this.maxHp = 7150),
            (this.armor = 3),
            (this.armorType = cE.Green),
            (this.speedModifier = 350 / this.baseSpeed),
            (this.minSpeed = 180 / this.baseSpeed));
          break;
        case 31:
          ((this.maxHp = 8e3),
            (this.armor = 3),
            (this.armorType = cE.Blazed),
            (this.speedModifier = 350 / this.baseSpeed),
            (this.minSpeed = 200 / this.baseSpeed));
          break;
        case 32:
          ((this.maxHp = 6250),
            (this.armor = 2),
            (this.armorType = cE.Pink),
            (this.speedModifier = 320 / this.baseSpeed),
            (this.minSpeed = 150 / this.baseSpeed));
          break;
        case 33:
          ((this.maxHp = 9550),
            (this.armor = 3),
            (this.armorType = cE.Red),
            (this.speedModifier = 355 / this.baseSpeed),
            (this.minSpeed = 220 / this.baseSpeed));
          break;
        case 34:
          ((this.maxHp = 10200),
            (this.armor = 3),
            (this.armorType = cE.Yellow),
            (this.speedModifier = 355 / this.baseSpeed),
            (this.minSpeed = 240 / this.baseSpeed));
          break;
        case 35:
          ((this.maxHp = 11500),
            (this.armor = 3),
            (this.armorType = cE.Blue),
            (this.speedModifier = 355 / this.baseSpeed),
            (this.minSpeed = 260 / this.baseSpeed));
          break;
        case 36:
          ((this.maxHp = 8500),
            (this.armor = 2),
            (this.armorType = cE.Pink),
            (this.speedModifier = 320 / this.baseSpeed),
            (this.minSpeed = 200 / this.baseSpeed));
          break;
        case 37:
          ((this.maxHp = 13e3),
            (this.armor = 3),
            (this.armorType = cE.Yellow),
            (this.speedModifier = 360 / this.baseSpeed),
            (this.minSpeed = 280 / this.baseSpeed));
          break;
        case 38:
          ((this.maxHp = 15e3),
            (this.armor = 3),
            (this.armorType = cE.Red),
            (this.speedModifier = 365 / this.baseSpeed),
            (this.minSpeed = 300 / this.baseSpeed));
          break;
        case 39:
          ((this.maxHp = 17e3),
            (this.armor = 3),
            (this.armorType = cE.White),
            (this.speedModifier = 375 / this.baseSpeed),
            (this.minSpeed = 320 / this.baseSpeed));
          break;
        case 40:
          ((this.maxHp = 10500),
            (this.armor = 2),
            (this.armorType = cE.Pink),
            (this.speedModifier = 350 / this.baseSpeed),
            (this.minSpeed = 250 / this.baseSpeed));
          break;
        case 41:
          ((this.maxHp = 19500),
            (this.armor = 7),
            (this.armorType = cE.Green),
            (this.speedModifier = 380 / this.baseSpeed));
          break;
        case 42:
          ((this.maxHp = 23e3),
            (this.armor = 18),
            (this.armorType = cE.Blue),
            (this.speedModifier = 390 / this.baseSpeed),
            (this.goldValue = 16));
          break;
        case 43:
          ((this.maxHp = 26e3),
            (this.armor = 15),
            (this.armorType = cE.Yellow),
            (this.speedModifier = 400 / this.baseSpeed),
            (this.goldValue = 16));
          break;
        case 44:
          ((this.maxHp = 13e3),
            (this.armor = 5),
            (this.armorType = cE.Pink),
            (this.speedModifier = 370 / this.baseSpeed),
            (this.goldValue = 16));
          break;
        case 45:
          ((this.maxHp = 28500),
            (this.armor = 15),
            (this.armorType = cE.Red),
            (this.speedModifier = 400 / this.baseSpeed),
            (this.goldValue = 18));
          break;
        case 46:
          ((this.maxHp = 3e4),
            (this.armor = 15),
            (this.armorType = cE.Blazed),
            (this.speedModifier = 400 / this.baseSpeed),
            (this.goldValue = 18));
          break;
        case 47:
          ((this.maxHp = 33e3),
            (this.armor = 15),
            (this.armorType = cE.White),
            (this.speedModifier = 400 / this.baseSpeed),
            (this.goldValue = 18));
          break;
        case 48:
          ((this.maxHp = 15e3),
            (this.armor = 5),
            (this.armorType = cE.Pink),
            (this.speedModifier = 380 / this.baseSpeed),
            (this.goldValue = 20));
          break;
        case 49:
          ((this.maxHp = 35e3),
            (this.armor = 15),
            (this.armorType = cE.Green),
            (this.speedModifier = 400 / this.baseSpeed),
            (this.goldValue = 20));
          break;
        case 50:
          ((this.maxHp = 4e4),
            (this.armor = 15),
            (this.armorType = cE.Green),
            (this.speedModifier = 400 / this.baseSpeed),
            (this.goldValue = 20));
          break;
        default:
          console.log("Default Enemy");
      }
    }
    setExtremeStats() {
      switch (mE.gameLevel) {
        case 11:
          ((this.maxHp = 600),
            (this.armor = 1),
            (this.armorType = cE.Green),
            (this.speedModifier = 285 / this.baseSpeed));
          break;
        case 12:
          ((this.maxHp = 450),
            (this.armor = 1),
            (this.armorType = cE.Pink),
            (this.speedModifier = 250 / this.baseSpeed));
          break;
        case 13:
          ((this.maxHp = 700),
            (this.armor = 1),
            (this.armorType = cE.Yellow),
            (this.speedModifier = 295 / this.baseSpeed));
          break;
        case 14:
          ((this.maxHp = 800),
            (this.armor = 1),
            (this.armorType = cE.Blazed),
            (this.speedModifier = 295 / this.baseSpeed));
          break;
        case 15:
          ((this.maxHp = 1200),
            (this.armor = 0),
            (this.armorType = cE.Red),
            (this.speedModifier = 295 / this.baseSpeed));
          break;
        case 16:
          ((this.maxHp = 725),
            (this.armor = 1),
            (this.armorType = cE.Pink),
            (this.speedModifier = 250 / this.baseSpeed));
          break;
        case 17:
          ((this.maxHp = 1450),
            (this.armor = 1),
            (this.armorType = cE.Red),
            (this.speedModifier = 325 / this.baseSpeed),
            (this.minSpeed = 100 / this.baseSpeed));
          break;
        case 18:
          ((this.maxHp = 1850),
            (this.armor = 1),
            (this.armorType = cE.Pink),
            (this.speedModifier = 325 / this.baseSpeed),
            (this.minSpeed = 110 / this.baseSpeed));
          break;
        case 19:
          ((this.maxHp = 2350),
            (this.armor = 1),
            (this.armorType = cE.Blue),
            (this.speedModifier = 350 / this.baseSpeed),
            (this.minSpeed = 120 / this.baseSpeed));
          break;
        case 20:
          ((this.maxHp = 1350),
            (this.armor = 1),
            (this.armorType = cE.Pink),
            (this.speedModifier = 280 / this.baseSpeed),
            (this.minSpeed = 100 / this.baseSpeed));
          break;
        case 21:
          ((this.maxHp = 3150),
            (this.armor = 2),
            (this.armorType = cE.White),
            (this.speedModifier = 400 / this.baseSpeed),
            (this.minSpeed = 140 / this.baseSpeed));
          break;
        case 22:
          ((this.maxHp = 3500),
            (this.armor = 2),
            (this.armorType = cE.Green),
            (this.speedModifier = 420 / this.baseSpeed),
            (this.minSpeed = 160 / this.baseSpeed));
          break;
        case 23:
          ((this.maxHp = 4300),
            (this.armor = 2),
            (this.armorType = cE.Red),
            (this.speedModifier = 440 / this.baseSpeed),
            (this.minSpeed = 180 / this.baseSpeed));
          break;
        case 24:
          ((this.maxHp = 2500),
            (this.armor = 1),
            (this.armorType = cE.Pink),
            (this.speedModifier = 280 / this.baseSpeed),
            (this.minSpeed = 140 / this.baseSpeed));
          break;
        case 25:
          ((this.maxHp = 5250),
            (this.armor = 2),
            (this.armorType = cE.Red),
            (this.speedModifier = 435 / this.baseSpeed),
            (this.minSpeed = 200 / this.baseSpeed));
          break;
        case 26:
          ((this.maxHp = 6300),
            (this.armor = 2),
            (this.armorType = cE.Green),
            (this.speedModifier = 440 / this.baseSpeed),
            (this.minSpeed = 220 / this.baseSpeed));
          break;
        case 27:
          ((this.maxHp = 7900),
            (this.armor = 2),
            (this.armorType = cE.Blue),
            (this.speedModifier = 445 / this.baseSpeed),
            (this.minSpeed = 240 / this.baseSpeed));
          break;
        case 28:
          ((this.maxHp = 4150),
            (this.armor = 2),
            (this.armorType = cE.Pink),
            (this.speedModifier = 275 / this.baseSpeed),
            (this.minSpeed = 160 / this.baseSpeed));
          break;
        case 29:
          ((this.maxHp = 9e3),
            (this.armor = 2),
            (this.armorType = cE.White),
            (this.speedModifier = 450 / this.baseSpeed),
            (this.minSpeed = 260 / this.baseSpeed));
          break;
        case 30:
          ((this.maxHp = 11e3),
            (this.armor = 3),
            (this.armorType = cE.Green),
            (this.speedModifier = 455 / this.baseSpeed),
            (this.minSpeed = 280 / this.baseSpeed));
          break;
        case 31:
          ((this.maxHp = 12750),
            (this.armor = 3),
            (this.armorType = cE.Blazed),
            (this.speedModifier = 460 / this.baseSpeed),
            (this.minSpeed = 300 / this.baseSpeed));
          break;
        case 32:
          ((this.maxHp = 6250),
            (this.armor = 2),
            (this.armorType = cE.Pink),
            (this.speedModifier = 320 / this.baseSpeed),
            (this.minSpeed = 180 / this.baseSpeed));
          break;
        case 33:
          ((this.maxHp = 14500),
            (this.armor = 3),
            (this.armorType = cE.Red),
            (this.speedModifier = 465 / this.baseSpeed),
            (this.minSpeed = 310 / this.baseSpeed));
          break;
        case 34:
          ((this.maxHp = 16500),
            (this.armor = 3),
            (this.armorType = cE.Yellow),
            (this.speedModifier = 470 / this.baseSpeed),
            (this.minSpeed = 320 / this.baseSpeed));
          break;
        case 35:
          ((this.maxHp = 19e3),
            (this.armor = 3),
            (this.armorType = cE.Blue),
            (this.speedModifier = 475 / this.baseSpeed),
            (this.minSpeed = 330 / this.baseSpeed));
          break;
        case 36:
          ((this.maxHp = 8500),
            (this.armor = 2),
            (this.armorType = cE.Pink),
            (this.speedModifier = 320 / this.baseSpeed),
            (this.speedModifier = 200 / this.baseSpeed));
          break;
        case 37:
          ((this.maxHp = 21e3),
            (this.armor = 3),
            (this.armorType = cE.Yellow),
            (this.speedModifier = 480 / this.baseSpeed),
            (this.minSpeed = 340 / this.baseSpeed));
          break;
        case 38:
          ((this.maxHp = 23e3),
            (this.armor = 3),
            (this.armorType = cE.Red),
            (this.speedModifier = 485 / this.baseSpeed),
            (this.minSpeed = 350 / this.baseSpeed));
          break;
        case 39:
          ((this.maxHp = 25e3),
            (this.armor = 3),
            (this.armorType = cE.White),
            (this.speedModifier = 490 / this.baseSpeed),
            (this.minSpeed = 360 / this.baseSpeed));
          break;
        case 40:
          ((this.maxHp = 10500),
            (this.armor = 2),
            (this.armorType = cE.Pink),
            (this.speedModifier = 340 / this.baseSpeed),
            (this.minSpeed = 220 / this.baseSpeed));
          break;
        case 41:
          ((this.maxHp = 19500),
            (this.armor = 7),
            (this.armorType = cE.Green),
            (this.speedModifier = 380 / this.baseSpeed));
          break;
        case 42:
          ((this.maxHp = 23e3),
            (this.armor = 18),
            (this.armorType = cE.Blue),
            (this.speedModifier = 390 / this.baseSpeed),
            (this.goldValue = 16));
          break;
        case 43:
          ((this.maxHp = 26e3),
            (this.armor = 15),
            (this.armorType = cE.Yellow),
            (this.speedModifier = 400 / this.baseSpeed),
            (this.goldValue = 16));
          break;
        case 44:
          ((this.maxHp = 13e3),
            (this.armor = 5),
            (this.armorType = cE.Pink),
            (this.speedModifier = 370 / this.baseSpeed),
            (this.goldValue = 16));
          break;
        case 45:
          ((this.maxHp = 28500),
            (this.armor = 15),
            (this.armorType = cE.Red),
            (this.speedModifier = 400 / this.baseSpeed),
            (this.goldValue = 18));
          break;
        case 46:
          ((this.maxHp = 3e4),
            (this.armor = 15),
            (this.armorType = cE.Blazed),
            (this.speedModifier = 400 / this.baseSpeed),
            (this.goldValue = 18));
          break;
        case 47:
          ((this.maxHp = 33e3),
            (this.armor = 15),
            (this.armorType = cE.White),
            (this.speedModifier = 400 / this.baseSpeed),
            (this.goldValue = 18));
          break;
        case 48:
          ((this.maxHp = 15e3),
            (this.armor = 5),
            (this.armorType = cE.Pink),
            (this.speedModifier = 380 / this.baseSpeed),
            (this.goldValue = 20));
          break;
        case 49:
          ((this.maxHp = 35e3),
            (this.armor = 15),
            (this.armorType = cE.Green),
            (this.speedModifier = 400 / this.baseSpeed),
            (this.goldValue = 20));
          break;
        case 50:
          ((this.maxHp = 4e4),
            (this.armor = 15),
            (this.armorType = cE.Green),
            (this.speedModifier = 400 / this.baseSpeed),
            (this.goldValue = 20));
      }
    }
    setSurvivalStats() {
      switch (mE.gameLevel) {
        case 11:
          ((this.maxHp = 650),
            (this.armor = 1),
            (this.armorType = cE.Green),
            (this.speedModifier = 285 / this.baseSpeed));
          break;
        case 12:
          ((this.maxHp = 550),
            (this.armor = 1),
            (this.armorType = cE.Pink),
            (this.speedModifier = 250 / this.baseSpeed));
          break;
        case 13:
          ((this.maxHp = 800),
            (this.armor = 1),
            (this.armorType = cE.Yellow),
            (this.speedModifier = 295 / this.baseSpeed));
          break;
        case 14:
          ((this.maxHp = 925),
            (this.armor = 1),
            (this.armorType = cE.Blazed),
            (this.speedModifier = 295 / this.baseSpeed));
          break;
        case 15:
          ((this.maxHp = 1350),
            (this.armor = 0),
            (this.armorType = cE.Red),
            (this.speedModifier = 295 / this.baseSpeed));
          break;
        case 16:
          ((this.maxHp = 850),
            (this.armor = 1),
            (this.armorType = cE.Pink),
            (this.speedModifier = 250 / this.baseSpeed));
          break;
        case 17:
          ((this.maxHp = 1650),
            (this.armor = 1),
            (this.armorType = cE.Red),
            (this.speedModifier = 325 / this.baseSpeed),
            (this.minSpeed = 100 / this.baseSpeed));
          break;
        case 18:
          ((this.maxHp = 2e3),
            (this.armor = 1),
            (this.armorType = cE.Pink),
            (this.speedModifier = 325 / this.baseSpeed),
            (this.minSpeed = 110 / this.baseSpeed));
          break;
        case 19:
          ((this.maxHp = 2500),
            (this.armor = 1),
            (this.armorType = cE.Blue),
            (this.speedModifier = 350 / this.baseSpeed),
            (this.minSpeed = 120 / this.baseSpeed));
          break;
        case 20:
          ((this.maxHp = 1550),
            (this.armor = 1),
            (this.armorType = cE.Pink),
            (this.speedModifier = 280 / this.baseSpeed),
            (this.minSpeed = 100 / this.baseSpeed));
          break;
        case 21:
          ((this.maxHp = 3250),
            (this.armor = 2),
            (this.armorType = cE.White),
            (this.speedModifier = 400 / this.baseSpeed),
            (this.minSpeed = 140 / this.baseSpeed));
          break;
        case 22:
          ((this.maxHp = 4100),
            (this.armor = 2),
            (this.armorType = cE.Green),
            (this.speedModifier = 420 / this.baseSpeed),
            (this.minSpeed = 160 / this.baseSpeed));
          break;
        case 23:
          ((this.maxHp = 5e3),
            (this.armor = 2),
            (this.armorType = cE.Red),
            (this.speedModifier = 440 / this.baseSpeed),
            (this.minSpeed = 180 / this.baseSpeed));
          break;
        case 24:
          ((this.maxHp = 2850),
            (this.armor = 1),
            (this.armorType = cE.Pink),
            (this.speedModifier = 280 / this.baseSpeed),
            (this.minSpeed = 140 / this.baseSpeed));
          break;
        case 25:
          ((this.maxHp = 6250),
            (this.armor = 2),
            (this.armorType = cE.Red),
            (this.speedModifier = 435 / this.baseSpeed),
            (this.minSpeed = 200 / this.baseSpeed));
          break;
        case 26:
          ((this.maxHp = 7750),
            (this.armor = 2),
            (this.armorType = cE.Green),
            (this.speedModifier = 440 / this.baseSpeed),
            (this.minSpeed = 220 / this.baseSpeed));
          break;
        case 27:
          ((this.maxHp = 9500),
            (this.armor = 2),
            (this.armorType = cE.Blue),
            (this.speedModifier = 445 / this.baseSpeed),
            (this.minSpeed = 240 / this.baseSpeed));
          break;
        case 28:
          ((this.maxHp = 5e3),
            (this.armor = 2),
            (this.armorType = cE.Pink),
            (this.speedModifier = 275 / this.baseSpeed),
            (this.minSpeed = 150 / this.baseSpeed));
          break;
        case 29:
          ((this.maxHp = 10500),
            (this.armor = 2),
            (this.armorType = cE.White),
            (this.speedModifier = 450 / this.baseSpeed),
            (this.minSpeed = 280 / this.baseSpeed));
          break;
        case 30:
          ((this.maxHp = 13e3),
            (this.armor = 3),
            (this.armorType = cE.Green),
            (this.speedModifier = 455 / this.baseSpeed),
            (this.minSpeed = 300 / this.baseSpeed));
          break;
        case 31:
          ((this.maxHp = 16e3),
            (this.armor = 3),
            (this.armorType = cE.Blazed),
            (this.speedModifier = 460 / this.baseSpeed),
            (this.minSpeed = 310 / this.baseSpeed));
          break;
        case 32:
          ((this.maxHp = 7500),
            (this.armor = 2),
            (this.armorType = cE.Pink),
            (this.speedModifier = 320 / this.baseSpeed),
            (this.minSpeed = 160 / this.baseSpeed));
          break;
        case 33:
          ((this.maxHp = 19500),
            (this.armor = 3),
            (this.armorType = cE.Red),
            (this.speedModifier = 465 / this.baseSpeed),
            (this.minSpeed = 320 / this.baseSpeed));
          break;
        case 34:
          ((this.maxHp = 23500),
            (this.armor = 3),
            (this.armorType = cE.Yellow),
            (this.speedModifier = 470 / this.baseSpeed),
            (this.minSpeed = 330 / this.baseSpeed));
          break;
        case 35:
          ((this.maxHp = 28e3),
            (this.armor = 3),
            (this.armorType = cE.Blue),
            (this.speedModifier = 475 / this.baseSpeed),
            (this.minSpeed = 340 / this.baseSpeed));
          break;
        case 36:
          ((this.maxHp = 1e4),
            (this.armor = 2),
            (this.armorType = cE.Pink),
            (this.speedModifier = 350 / this.baseSpeed),
            (this.minSpeed = 200 / this.baseSpeed));
          break;
        case 37:
          ((this.maxHp = 32e3),
            (this.armor = 3),
            (this.armorType = cE.Yellow),
            (this.speedModifier = 480 / this.baseSpeed),
            (this.minSpeed = 350 / this.baseSpeed));
          break;
        case 38:
          ((this.maxHp = 38e3),
            (this.armor = 3),
            (this.armorType = cE.Red),
            (this.speedModifier = 485 / this.baseSpeed),
            (this.minSpeed = 360 / this.baseSpeed));
          break;
        case 39:
          ((this.maxHp = 45e3),
            (this.armor = 3),
            (this.armorType = cE.White),
            (this.speedModifier = 490 / this.baseSpeed),
            (this.minSpeed = 370 / this.baseSpeed));
          break;
        case 40:
          ((this.maxHp = 13500),
            (this.armor = 2),
            (this.armorType = cE.Pink),
            (this.speedModifier = 380 / this.baseSpeed),
            (this.minSpeed = 250 / this.baseSpeed));
      }
      mE.gameLevel > 40 &&
        ((this.maxHp = 45e3 * (1 + 0.1 * (mE.gameLevel - 40))),
        mE.gameLevel % 4 == 0 && (this.maxHp = 0.3333 * this.maxHp),
        mE.gameLevel % 50 == 0
          ? (this.immuneToStun = !0)
          : (this.immuneToStun = !1),
        (this.armor = 3),
        (this.armorType = cE.Pink),
        (this.speedModifier = 550 / this.baseSpeed),
        (this.minSpeed = 390 / this.baseSpeed),
        (this.goldValue = 25));
    }
  }
  class mE {}
  ((mE.qualityLevel = 0),
    (mE.gameLevel = 1),
    (mE.flyingLevel = !1),
    (mE.score = 0),
    (mE.armorLevel = 1),
    (mE.armorTable = new (class {
      constructor() {
        ((this.armorTablePos = new Array(36)),
          (this.armorTableNeg = new Array(11)),
          (this.armorTablePos[0] = 1),
          (this.armorTablePos[1] = 0.943),
          (this.armorTablePos[2] = 0.893),
          (this.armorTablePos[3] = 0.847),
          (this.armorTablePos[4] = 0.806),
          (this.armorTablePos[5] = 0.769),
          (this.armorTablePos[6] = 0.735),
          (this.armorTablePos[7] = 0.704),
          (this.armorTablePos[8] = 0.676),
          (this.armorTablePos[9] = 0.649),
          (this.armorTablePos[10] = 0.625),
          (this.armorTablePos[11] = 0.602),
          (this.armorTablePos[12] = 0.581),
          (this.armorTablePos[13] = 0.562),
          (this.armorTablePos[14] = 0.543),
          (this.armorTablePos[15] = 0.526),
          (this.armorTablePos[16] = 0.51),
          (this.armorTablePos[17] = 0.495),
          (this.armorTablePos[18] = 0.481),
          (this.armorTablePos[19] = 0.467),
          (this.armorTablePos[20] = 0.455),
          (this.armorTablePos[21] = 0.442),
          (this.armorTablePos[22] = 0.431),
          (this.armorTablePos[23] = 0.42),
          (this.armorTablePos[24] = 0.41),
          (this.armorTablePos[25] = 0.4),
          (this.armorTablePos[26] = 0.391),
          (this.armorTablePos[27] = 0.382),
          (this.armorTablePos[28] = 0.373),
          (this.armorTablePos[29] = 0.365),
          (this.armorTablePos[30] = 0.357),
          (this.armorTablePos[31] = 0.35),
          (this.armorTablePos[32] = 0.342),
          (this.armorTablePos[33] = 0.336),
          (this.armorTablePos[34] = 0.329),
          (this.armorTablePos[35] = 0.323),
          (this.armorTableNeg[1] = 1.06),
          (this.armorTableNeg[2] = 1.116),
          (this.armorTableNeg[3] = 1.169),
          (this.armorTableNeg[4] = 1.219),
          (this.armorTableNeg[5] = 1.266),
          (this.armorTableNeg[6] = 1.31),
          (this.armorTableNeg[7] = 1.352),
          (this.armorTableNeg[8] = 1.39),
          (this.armorTableNeg[9] = 1.427),
          (this.armorTableNeg[10] = 1.461));
      }
      getArmorModifier(t) {
        if (t >= 0) return this.armorTablePos[t];
        {
          let e = -1 * t;
          return e > 10 ? this.armorTableNeg[10] : this.armorTableNeg[e];
        }
      }
      getWeakness(t) {
        var e;
        switch (t) {
          case cE.Pink:
            e = fE.Amethyst;
            break;
          case cE.Blazed:
            e = fE.Aquamarine;
            break;
          case cE.White:
            e = fE.Diamond;
            break;
          case cE.Green:
            e = fE.Emerald;
            break;
          case cE.Red:
            e = fE.Ruby;
            break;
          case cE.Blue:
            e = fE.Sapphire;
            break;
          case cE.Yellow:
            e = fE.Topaz;
        }
        return fE[e];
      }
    })()),
    (mE.visitorId = "none"),
    (mE.ipAddress = "none"));
  class vE extends Phaser.GameObjects.Image {
    constructor(t, e, i, s, n) {
      (super(t, i, s, n), (this.projectileId = e));
    }
  }
  class yE extends Phaser.GameObjects.Sprite {
    constructor(t, e, i, s, n, r, a) {
      (super(t, e, i, "flamestrike"),
        (this.gameScene = t),
        this.anims.play("flamestrikeanim"),
        (this.sourceTower = s),
        (this.damage = n),
        (this.aoeRange = a),
        (this.timer = this.scene.time.addEvent({
          delay: 200,
          repeat: r / 200,
          callback: this.processFlamestrike,
          callbackScope: this,
          startAt: 200,
        })));
    }
    processFlamestrike() {
      (console.log("processFlamestrike"),
        this.timer.getOverallProgress() < 1
          ? this.gameScene.aoeDamage(
              this.sourceTower,
              this.x,
              this.y,
              this.damage,
              this.aoeRange,
            )
          : this.destroy());
    }
  }
  (!(function (t) {
    ((t[(t.Rock = 0)] = "Rock"),
      (t[(t.Standard = 1)] = "Standard"),
      (t[(t.BlackOpal = 2)] = "BlackOpal"),
      (t[(t.MysticBlackOpal = 3)] = "MysticBlackOpal"),
      (t[(t.BloodStone = 4)] = "BloodStone"),
      (t[(t.AncientBloodStone = 5)] = "AncientBloodStone"),
      (t[(t.DarkEmerald = 6)] = "DarkEmerald"),
      (t[(t.EnchantedEmerald = 7)] = "EnchantedEmerald"),
      (t[(t.Gold = 8)] = "Gold"),
      (t[(t.EgyptianGold = 9)] = "EgyptianGold"),
      (t[(t.Jade = 10)] = "Jade"),
      (t[(t.AsianJade = 11)] = "AsianJade"),
      (t[(t.LuckyAsianJade = 12)] = "LuckyAsianJade"),
      (t[(t.Malachite = 13)] = "Malachite"),
      (t[(t.VividMalachite = 14)] = "VividMalachite"),
      (t[(t.MightyMalachite = 15)] = "MightyMalachite"),
      (t[(t.ParaibaTourmaline = 16)] = "ParaibaTourmaline"),
      (t[(t.ParaibaTourmalineFacet = 17)] = "ParaibaTourmalineFacet"),
      (t[(t.PinkDiamond = 18)] = "PinkDiamond"),
      (t[(t.GreatPinkDiamond = 19)] = "GreatPinkDiamond"),
      (t[(t.RedCrystal = 20)] = "RedCrystal"),
      (t[(t.RedCrystalFacet = 21)] = "RedCrystalFacet"),
      (t[(t.RoseQuartzCrystal = 22)] = "RoseQuartzCrystal"),
      (t[(t.Silver = 23)] = "Silver"),
      (t[(t.SterlingSilver = 24)] = "SterlingSilver"),
      (t[(t.SilverKnight = 25)] = "SilverKnight"),
      (t[(t.StarRuby = 26)] = "StarRuby"),
      (t[(t.BloodStar = 27)] = "BloodStar"),
      (t[(t.FireStar = 28)] = "FireStar"),
      (t[(t.Uranium235 = 29)] = "Uranium235"),
      (t[(t.Uranium238 = 30)] = "Uranium238"),
      (t[(t.YellowSapphire = 31)] = "YellowSapphire"),
      (t[(t.StarYellowSapphire = 32)] = "StarYellowSapphire"),
      (t[(t.UberStone = 33)] = "UberStone"));
  })(dE || (dE = {})),
    (function (t) {
      ((t[(t.Amethyst = 0)] = "Amethyst"),
        (t[(t.Aquamarine = 1)] = "Aquamarine"),
        (t[(t.Diamond = 2)] = "Diamond"),
        (t[(t.Emerald = 3)] = "Emerald"),
        (t[(t.Opal = 4)] = "Opal"),
        (t[(t.Ruby = 5)] = "Ruby"),
        (t[(t.Sapphire = 6)] = "Sapphire"),
        (t[(t.Topaz = 7)] = "Topaz"),
        (t[(t.Rock = 8)] = "Rock"));
    })(fE || (fE = {})),
    (function (t) {
      ((t[(t.Chipped = 0)] = "Chipped"),
        (t[(t.Flawed = 1)] = "Flawed"),
        (t[(t.Normal = 2)] = "Normal"),
        (t[(t.Flawless = 3)] = "Flawless"),
        (t[(t.Perfect = 4)] = "Perfect"),
        (t[(t.Great = 5)] = "Great"));
    })(pE || (pE = {})));
  class xE extends Phaser.GameObjects.Sprite {
    constructor(t) {
      (super(t.scene, t.x, t.y, "rock"),
        (this.targets = []),
        (this.towerType = dE.Rock),
        (this.towerBaseType = fE.Amethyst),
        (this.towerQuality = pE.Chipped),
        (this.range = 100),
        (this.cooldown = 0),
        (this.multiTargets = 1),
        (this.attacksFlying = !0),
        (this.attacksGround = !0),
        (this.speedAuraOpalModifier = 0),
        (this.damageAuraSpecialModifier = 0),
        (this.bonusAura = !1),
        (this.speedAuraOpalValue = 0),
        (this.speedAuraOpalRange = 0),
        (this.damageAuraSpecialValue = 0),
        (this.damageAuraSpecialRange = 0),
        (this.proxAuraArmorPenalty = 0),
        (this.proxAuraSpeedPenalty = 0),
        (this.proxAuraRange = 0),
        (this.proxAuraFlying = !1),
        (this.proxAuraGround = !0),
        (this.upgradeCost = 0),
        (this.upgradesTo = dE.Rock),
        (this.towerLevel = 1),
        (this.kills = 0),
        (this.activeInfo = !1),
        (this.downgraded = !1),
        (this.projectiles = []),
        (this.projectileId = 0),
        (this.updateTween = 100),
        (this.attacking = !0),
        (this.towerPlacedThisRound = !1),
        (this.rangeModifier = 0),
        (this.projectileModifier = 1),
        (this.cooldownModifier = 1),
        (this.damageBase = 1),
        (this.sidesPerDie = 1),
        (this.numDie = 1),
        (this.attackRange = 0),
        (this.projectileSpeed = 500),
        (this.damageBurn = !1),
        (this.crit = !1),
        (this.critChance = 0),
        (this.critMultiplier = 2),
        (this.poisonDuration = 0),
        (this.poisonDamage = 0),
        (this.poisonSlowModifier = 0),
        (this.speedAuraValue = 0),
        (this.damageAuraValue = 0),
        (this.aoe = !1),
        (this.aoeFreeze = !1),
        (this.aoeRange = 0),
        (this.armorPenalty = !1),
        (this.armorPenaltyValue = 0),
        (this.armorPenaltyDuration = 0),
        (this.stunChance = 0),
        (this.stunDuration = 0),
        (this.iceSlow = !1),
        (this.iceSlowModifier = 0),
        (this.maxMana = 0),
        (this.mana = 0),
        (this.manaRegen = 0),
        (this.manaCounter = 0),
        (this.spellCost = 0),
        (this.spellChance = 0),
        (this.frostnovaDamage = 0),
        (this.frostnovaAoeRange = 0),
        (this.flamestrikeDamage = 0),
        (this.flamestrikeAoeRange = 0),
        (this.flamestrikeDuration = 0),
        (this.bonusGoldChance = 0),
        (this.info = ""),
        (this.towerName = "Rock"),
        (this.gameScene = t.scene));
    }
    addClick() {
      (this.setInteractive(),
        this.on("pointerdown", () => this.towerClicked()));
    }
    towerClicked() {
      uE.emit("towerClicked", this);
    }
    update(t, e) {
      if (
        ((this.cooldown = this.cooldown - e),
        (this.updateTween = this.updateTween - e),
        this.cooldown < 0)
      ) {
        var i = !1;
        for (var s in this.targets) {
          var n = this.targets[s];
          (this.damageBurn
            ? this.damageBurnTarget(n)
            : this.createProjectile(n),
            (i = !0));
        }
        i && (this.cooldown = this.calculateFireRate());
      }
      this.maxMana > 0 &&
        (this.manaCounter > 1e3 &&
          (this.mana < this.maxMana &&
            ((this.mana += this.manaRegen),
            this.mana > this.maxMana && (this.mana = this.maxMana)),
          (this.manaCounter = 0)),
        (this.manaCounter += e));
    }
    getTargetX() {
      return this.targets[0].x;
    }
    getTargetY() {
      return this.targets[0].y;
    }
    randomTower() {
      (this.resetAbilities(),
        this.randomType(),
        this.randomQuality(),
        this.changeTower(this.towerType, this.towerQuality));
    }
    randomType() {
      this.towerType = dE.Standard;
      let t = mE.rand.nextInt(0, 96);
      t >= 0 && t < 12
        ? (this.towerBaseType = fE.Amethyst)
        : t >= 12 && t < 24
          ? (this.towerBaseType = fE.Aquamarine)
          : t >= 24 && t < 36
            ? (this.towerBaseType = fE.Diamond)
            : t >= 36 && t < 48
              ? (this.towerBaseType = fE.Emerald)
              : t >= 48 && t < 60
                ? (this.towerBaseType = fE.Opal)
                : t >= 60 && t < 72
                  ? (this.towerBaseType = fE.Ruby)
                  : t >= 72 && t < 84
                    ? (this.towerBaseType = fE.Sapphire)
                    : t >= 84 && t < 96 && (this.towerBaseType = fE.Topaz);
    }
    randomQuality() {
      let t = mE.rand.nextInt(0, 99);
      0 == mE.qualityLevel
        ? (this.towerQuality = pE.Chipped)
        : 1 == mE.qualityLevel
          ? (this.towerQuality = t >= 0 && t < 70 ? pE.Chipped : pE.Flawed)
          : 2 == mE.qualityLevel
            ? t >= 0 && t < 60
              ? (this.towerQuality = pE.Chipped)
              : t >= 60 && t < 90
                ? (this.towerQuality = pE.Flawed)
                : t >= 90 && t <= 99 && (this.towerQuality = pE.Normal)
            : 3 == mE.qualityLevel
              ? t >= 0 && t < 50
                ? (this.towerQuality = pE.Chipped)
                : t >= 50 && t < 80
                  ? (this.towerQuality = pE.Flawed)
                  : t >= 80 && t <= 99 && (this.towerQuality = pE.Normal)
              : 4 == mE.qualityLevel
                ? t >= 0 && t < 40
                  ? (this.towerQuality = pE.Chipped)
                  : t >= 40 && t < 70
                    ? (this.towerQuality = pE.Flawed)
                    : t >= 70 && t < 90
                      ? (this.towerQuality = pE.Normal)
                      : t >= 90 && t <= 99 && (this.towerQuality = pE.Flawless)
                : 5 == mE.qualityLevel
                  ? t >= 0 && t < 30
                    ? (this.towerQuality = pE.Chipped)
                    : t >= 30 && t < 60
                      ? (this.towerQuality = pE.Flawed)
                      : t >= 60 && t < 90
                        ? (this.towerQuality = pE.Normal)
                        : t >= 90 &&
                          t <= 99 &&
                          (this.towerQuality = pE.Flawless)
                  : 6 == mE.qualityLevel
                    ? t >= 0 && t < 20
                      ? (this.towerQuality = pE.Chipped)
                      : t >= 20 && t < 50
                        ? (this.towerQuality = pE.Flawed)
                        : t >= 50 && t < 80
                          ? (this.towerQuality = pE.Normal)
                          : t >= 80 &&
                            t <= 99 &&
                            (this.towerQuality = pE.Flawless)
                    : 7 == mE.qualityLevel
                      ? t >= 0 && t < 10
                        ? (this.towerQuality = pE.Chipped)
                        : t >= 10 && t < 40
                          ? (this.towerQuality = pE.Flawed)
                          : t >= 40 && t < 70
                            ? (this.towerQuality = pE.Normal)
                            : t >= 70 &&
                              t <= 99 &&
                              (this.towerQuality = pE.Flawless)
                      : 8 == mE.qualityLevel &&
                        (t >= 0 && t < 30
                          ? (this.towerQuality = pE.Flawed)
                          : t >= 30 && t < 60
                            ? (this.towerQuality = pE.Normal)
                            : t >= 60 && t < 90
                              ? (this.towerQuality = pE.Flawless)
                              : t >= 90 &&
                                t <= 99 &&
                                (this.towerQuality = pE.Perfect));
    }
    setTowerName() {
      this.towerType == dE.Standard
        ? (this.towerName =
            pE[this.towerQuality] + " " + fE[this.towerBaseType])
        : (this.towerName = dE[this.towerType]);
    }
    changeTower(t, e) {
      (this.resetAbilities(),
        (this.towerType = t),
        (this.towerQuality = e),
        this.towerType == dE.Rock && (this.towerBaseType = fE.Rock),
        this.setTowerName(),
        this.setAttributes(),
        this.changeSprite());
    }
    changeTowerBaseType(t) {
      (this.resetAbilities(),
        (this.towerBaseType = t),
        this.setTowerName(),
        this.setAttributes(),
        this.changeSprite());
    }
    changeSprite() {
      var t = this.towerName.replace(/ /g, "").toLowerCase();
      this.setTexture(t);
    }
    increaseQuality() {
      this.towerQuality != pE.Great && (this.towerQuality += 1);
    }
    decreaseQuality() {
      this.towerQuality != pE.Chipped && (this.towerQuality -= 1);
    }
    increaseKill() {
      ((this.kills += 1), this.kills % 10 == 0 && (this.towerLevel += 1));
    }
    calculateDamage(t) {
      let e = t.calculateArmor();
      var i = class {
          static getModifier(t, e) {
            var i = 1;
            return (
              t == fE.Amethyst &&
                (e == cE.Blazed && (i = 0.8),
                e == cE.Blue && (i = 0.8),
                e == cE.Green && (i = 0.8),
                e == cE.Pink && (i = 1.75),
                e == cE.Red && (i = 0.8),
                e == cE.White && (i = 0.8),
                e == cE.Yellow && (i = 0.8)),
              i
            );
          }
        }.getModifier(this.towerBaseType, t.armorType),
        s = mE.armorTable.getArmorModifier(e);
      let n = 0;
      for (var r = 0, a = 0; n < this.numDie; )
        ((r = mE.rand.nextInt(1, this.sidesPerDie)), n++);
      if (
        ((a =
          (a = r + this.damageBase) * i * s * (1 + (this.towerLevel - 1) / 10)),
        (a *= 1 + this.damageAuraSpecialModifier),
        this.critChance > 0)
      ) {
        mE.rand.next() < this.critChance &&
          ((this.crit = !0), (a *= this.critMultiplier));
      }
      return a;
    }
    calculateDamageLowRange() {
      return (
        this.damageBase *
        (1 + (this.towerLevel - 1) / 10) *
        (1 + this.damageAuraSpecialModifier)
      );
    }
    calculateDamageHighRange() {
      return (
        (this.damageBase + this.numDie * this.sidesPerDie) *
        (1 + (this.towerLevel - 1) / 10) *
        (1 + this.damageAuraSpecialModifier)
      );
    }
    calculateFireRate() {
      return (
        1e3 *
        (this.cooldownModifier -
          this.cooldownModifier * this.speedAuraOpalModifier)
      );
    }
    calculateRange() {
      return 286 * this.rangeModifier;
    }
    calculateTravelTime(t, e, i) {
      return Math.sqrt(Math.pow(e.x - t.x, 2) + Math.pow(e.y - t.y, 2)) / i;
    }
    applyEffects(t) {
      if (
        (this.iceSlowModifier > 0 && t.applyIceSlow(this.iceSlowModifier),
        this.poisonSlowModifier > 0 &&
          t.applyPoison(
            this,
            this.poisonSlowModifier,
            this.poisonDamage,
            this.poisonDuration * oE,
          ),
        this.stunChance > 0)
      ) {
        mE.rand.next() < this.stunChance && t.applyStun(this.stunDuration * oE);
      }
      this.armorPenalty &&
        t.applyArmorPenalty(
          this.armorPenaltyValue,
          this.armorPenaltyDuration * oE,
        );
    }
    damageBurnTarget(t) {
      var e = this.calculateDamage(t);
      t.setDamage(this, e);
    }
    createProjectile(t) {
      var e = "projectile_" + fE[this.towerBaseType].toLowerCase(),
        i = new vE(this.gameScene, this.projectileId++, this.x, this.y, e);
      this.gameScene.add.existing(i);
      var s = this.calculateTravelTime(
          { x: this.x, y: this.y },
          { x: t.x, y: t.y },
          1.5 * this.projectileSpeed,
        ),
        n = this.gameScene.tweens.add({
          targets: i,
          props: { x: t.x, y: t.y },
          duration: 2e3 * s,
          onComplete: (t, e) => this.onProjectileComplete(t, e),
        });
      ((i.target = t), (i.tween = n));
    }
    onProjectileComplete(t, e) {
      var i = e[0].target;
      if (i.isActive) {
        var s = this.calculateDamage(i);
        if (
          (this.applyEffects(i),
          this.crit && ((this.crit = !1), this.gameScene.drawCrit(s, i.x, i.y)),
          this.mana > 0)
        ) {
          if (this.frostnovaDamage > 0) {
            mE.rand.next() < this.spellChance &&
              this.mana >= this.spellCost &&
              (this.createFrostNova(i),
              (this.mana -= this.spellCost),
              this.gameScene.aoeDamage(
                this,
                i.x - 9.5,
                i.y - 9.5,
                s,
                this.aoeRange,
              ));
          }
          if (this.flamestrikeDamage > 0) {
            if (
              mE.rand.next() < this.spellChance &&
              this.mana >= this.spellCost
            ) {
              let t = new yE(
                this.gameScene,
                i.x,
                i.y,
                this,
                this.flamestrikeDamage,
                this.flamestrikeDuration,
                this.flamestrikeAoeRange,
              );
              (this.gameScene.add.existing(t), (this.mana -= this.spellCost));
            }
          }
        }
        if (this.bonusGoldChance > 0) {
          mE.rand.next() < this.bonusGoldChance &&
            this.gameScene.bonusGold(this.x, this.y);
        }
        this.aoeRange > 0
          ? this.gameScene.aoeDamage(
              this,
              i.x - 9.5,
              i.y - 9.5,
              s,
              this.aoeRange,
            )
          : i.setDamage(this, s);
      }
      e[0].destroy();
    }
    createFrostNova(t) {
      var e = this.gameScene.add.sprite(t.x, t.y, "frostnova");
      (e.anims.play("frostnovaanim"),
        (this.spellTimer = this.gameScene.time.addEvent({
          delay: 1e3,
          callback: this.removeFrostNova,
          args: [e],
        })));
    }
    removeFrostNova(t) {
      t.destroy();
    }
    getInfoText() {
      if (this.towerType == dE.Rock) return "Rock";
      var t = "";
      return (
        this.upgradeCost > 0 &&
          (t = "Upgrade Cost: " + this.upgradeCost + "\n"),
        `${this.towerName}\n\nDamage: ${this.calculateDamageLowRange().toFixed(1)} - ${this.calculateDamageHighRange().toFixed(1)}\nCooldown: ${this.calculateFireRate().toFixed(1)}\nRange: ${this.calculateRange().toFixed(0)}\nLevel: ${this.towerLevel} | Kills: ${this.kills}\n${t}\n${this.info}`
      );
    }
    setAttributes() {
      switch (this.towerType) {
        case dE.Rock:
          ((this.attackRange = 0),
            (this.rangeModifier = 0),
            (this.info = "User for walls or can be removed."));
          break;
        case dE.Standard:
          this.setStandardAttributes();
          break;
        case dE.Silver:
          ((this.towerBaseType = fE.Sapphire),
            (this.rangeModifier = 0.275),
            (this.cooldownModifier = 1),
            (this.projectileModifier = 1.8),
            (this.damageBase = 19),
            (this.sidesPerDie = 2),
            (this.aoeFreeze = !0),
            (this.aoeRange = 36),
            (this.iceSlowModifier = 0.2),
            (this.iceSlow = !0),
            (this.upgradeCost = 25),
            (this.upgradesTo = dE.SterlingSilver),
            (this.info = "Attacks will slow targets with splash area."));
          break;
        case dE.SterlingSilver:
          ((this.towerBaseType = fE.Sapphire),
            (this.rangeModifier = 0.325),
            (this.cooldownModifier = 1),
            (this.projectileModifier = 1.8),
            (this.damageBase = 39),
            (this.sidesPerDie = 1),
            (this.aoeFreeze = !0),
            (this.aoeRange = 36),
            (this.iceSlowModifier = 0.2),
            (this.iceSlow = !0),
            (this.upgradeCost = 300),
            (this.upgradesTo = dE.SilverKnight),
            (this.info = "Attacks will slow targets within splash area."));
          break;
        case dE.SilverKnight:
          ((this.towerBaseType = fE.Sapphire),
            (this.rangeModifier = 0.375),
            (this.cooldownModifier = 1),
            (this.projectileModifier = 1.8),
            (this.damageBase = 149),
            (this.sidesPerDie = 1),
            (this.aoeFreeze = !0),
            (this.aoeRange = 36),
            (this.iceSlowModifier = 0.2),
            (this.iceSlow = !0),
            (this.upgradeCost = 0),
            (this.upgradesTo = dE.Rock),
            (this.info = "Attacks will slow targets within splash area"));
          break;
        case dE.Malachite:
          ((this.towerBaseType = fE.Emerald),
            (this.rangeModifier = 0.375),
            (this.cooldownModifier = 0.35),
            (this.projectileModifier = 1.3),
            (this.damageBase = 5),
            (this.sidesPerDie = 1),
            (this.multiTargets = 3),
            (this.upgradeCost = 25),
            (this.upgradesTo = dE.VividMalachite),
            (this.info = "Malachite can attack three targets."));
          break;
        case dE.VividMalachite:
          ((this.towerBaseType = fE.Emerald),
            (this.rangeModifier = 0.4),
            (this.cooldownModifier = 0.35),
            (this.projectileModifier = 1.3),
            (this.damageBase = 10),
            (this.sidesPerDie = 1),
            (this.multiTargets = 4),
            (this.upgradeCost = 280),
            (this.upgradesTo = dE.MightyMalachite),
            (this.info = "Vivid Malachite can attack four targets."));
          break;
        case dE.MightyMalachite:
          ((this.towerBaseType = fE.Emerald),
            (this.rangeModifier = 0.4),
            (this.cooldownModifier = 0.35),
            (this.projectileModifier = 1.3),
            (this.damageBase = 44),
            (this.sidesPerDie = 1),
            (this.multiTargets = 10),
            (this.upgradeCost = 0),
            (this.upgradesTo = dE.Rock),
            (this.info = "Mighty Malachite can attack all targets."));
          break;
        case dE.Jade:
          ((this.towerBaseType = fE.Aquamarine),
            (this.rangeModifier = 0.4),
            (this.cooldownModifier = 0.5),
            (this.projectileModifier = 2),
            (this.damageBase = 29),
            (this.sidesPerDie = 6),
            (this.poisonSlowModifier = 0.5),
            (this.poisonDuration = 2),
            (this.poisonDamage = 5),
            (this.upgradeCost = 45),
            (this.upgradesTo = dE.AsianJade),
            (this.info =
              "Poison attack deals 5 per second and slows the target enemy's movement by 50%. Lasts 2 seconds."));
          break;
        case dE.AsianJade:
          ((this.towerBaseType = fE.Aquamarine),
            (this.rangeModifier = 0.4),
            (this.cooldownModifier = 0.5),
            (this.projectileModifier = 2),
            (this.damageBase = 49),
            (this.sidesPerDie = 1),
            (this.poisonSlowModifier = 0.5),
            (this.poisonDuration = 3),
            (this.poisonDamage = 10),
            (this.upgradeCost = 250),
            (this.upgradesTo = dE.LuckyAsianJade),
            (this.info =
              "Poison attack deals 10 per second and slows the target enemy's movement by 50%. Lasts 3 seconds."));
          break;
        case dE.LuckyAsianJade:
          ((this.towerBaseType = fE.Aquamarine),
            (this.rangeModifier = 0.425),
            (this.cooldownModifier = 0.35),
            (this.projectileModifier = 2),
            (this.damageBase = 54),
            (this.sidesPerDie = 1),
            (this.poisonSlowModifier = 0.5),
            (this.poisonDuration = 4),
            (this.poisonDamage = 10),
            (this.critChance = 0.05),
            (this.critMultiplier = 4),
            (this.stunChance = 0.01),
            (this.stunDuration = 2),
            (this.bonusGoldChance = 0.05),
            (this.upgradeCost = 0),
            (this.upgradesTo = dE.Rock),
            (this.info =
              "Poison attack deals 10 per second and slows the target enemy's movement by 50%. Lasts 4 seconds.  5% chance to deal 4x damage.  1% chance to stun the enemy."));
          break;
        case dE.StarRuby:
          ((this.towerBaseType = fE.Ruby),
            (this.rangeModifier = 0.1325),
            (this.cooldownModifier = 0.25),
            (this.projectileModifier = 0.7),
            (this.damageBase = 10),
            (this.sidesPerDie = 1),
            (this.damageBurn = !0),
            (this.multiTargets = 10),
            (this.upgradeCost = 30),
            (this.upgradesTo = dE.BloodStar),
            (this.info = `Any enemy within ${this.calculateRange()} range of the Star Ruby will receive 40 damage per second.`));
          break;
        case dE.BloodStar:
          ((this.towerBaseType = fE.Ruby),
            (this.rangeModifier = 0.25),
            (this.cooldownModifier = 0.25),
            (this.projectileModifier = 0.7),
            (this.damageBase = 12),
            (this.sidesPerDie = 1),
            (this.damageBurn = !0),
            (this.multiTargets = 10),
            (this.upgradeCost = 290),
            (this.upgradesTo = dE.FireStar),
            (this.info = `Any enemy within ${this.calculateRange()} range of the Blood Star will receive 50 damage per second.`));
          break;
        case dE.FireStar:
          ((this.towerBaseType = fE.Ruby),
            (this.rangeModifier = 0.3),
            (this.cooldownModifier = 0.5),
            (this.projectileModifier = 0.7),
            (this.damageBase = 64),
            (this.sidesPerDie = 1),
            (this.damageBurn = !0),
            (this.multiTargets = 10),
            (this.upgradeCost = 0),
            (this.upgradesTo = dE.Rock),
            (this.info = `Any enemy within ${this.calculateRange()} range of the Fire Star will receive 100 damage per second.`));
          break;
        case dE.PinkDiamond:
          ((this.towerBaseType = fE.Diamond),
            (this.rangeModifier = 0.4),
            (this.cooldownModifier = 0.75),
            (this.projectileModifier = 1.2),
            (this.damageBase = 149),
            (this.sidesPerDie = 26),
            (this.attacksFlying = !1),
            (this.critChance = 0.1),
            (this.critMultiplier = 5),
            (this.upgradeCost = 175),
            (this.upgradesTo = dE.GreatPinkDiamond),
            (this.info = `Attacks ground only and has ${100 * this.critChance} chance to deal x${this.critMultiplier} damage.`));
          break;
        case dE.GreatPinkDiamond:
          ((this.towerBaseType = fE.Diamond),
            (this.rangeModifier = 0.425),
            (this.cooldownModifier = 0.65),
            (this.projectileModifier = 1.8),
            (this.damageBase = 174),
            (this.sidesPerDie = 51),
            (this.attacksFlying = !1),
            (this.critChance = 0.1),
            (this.critMultiplier = 8),
            (this.upgradeCost = 0),
            (this.upgradesTo = dE.Rock),
            (this.info = `Attacks ground only and has ${100 * this.critChance} chance to deal x${this.critMultiplier} damage.`));
          break;
        case dE.DarkEmerald:
          ((this.towerBaseType = fE.Emerald),
            (this.rangeModifier = 0.275),
            (this.cooldownModifier = 0.8),
            (this.projectileModifier = 2),
            (this.damageBase = 89),
            (this.sidesPerDie = 61),
            (this.stunChance = 0.125),
            (this.stunDuration = 1),
            (this.upgradeCost = 250),
            (this.upgradesTo = dE.EnchantedEmerald),
            (this.info = "Has a 12.5% chance to stun for 1 second per attack"));
          break;
        case dE.EnchantedEmerald:
          ((this.towerBaseType = fE.Emerald),
            (this.rangeModifier = 0.35),
            (this.cooldownModifier = 0.7),
            (this.projectileModifier = 2),
            (this.damageBase = 98),
            (this.sidesPerDie = 102),
            (this.critChance = 0.15),
            (this.critMultiplier = 4),
            (this.stunChance = 0.15),
            (this.stunDuration = 2),
            (this.upgradeCost = 0),
            (this.upgradesTo = dE.Rock),
            (this.info = "Has a 15% chance to stun for 2 seconds per attack"));
          break;
        case dE.Gold:
          ((this.towerBaseType = fE.Amethyst),
            (this.rangeModifier = 0.4),
            (this.cooldownModifier = 1),
            (this.projectileModifier = 1.5),
            (this.damageBase = 159),
            (this.sidesPerDie = 31),
            (this.critChance = 0.25),
            (this.critMultiplier = 2),
            (this.armorPenalty = !0),
            (this.armorPenaltyValue = 5),
            (this.armorPenaltyDuration = 5),
            (this.upgradeCost = 210),
            (this.upgradesTo = dE.EgyptianGold),
            (this.info =
              "25% chance to do x2 damage. Applies -5 armor to targets it attacks."));
          break;
        case dE.EgyptianGold:
          ((this.towerBaseType = fE.Amethyst),
            (this.rangeModifier = 0.4),
            (this.cooldownModifier = 0.75),
            (this.projectileModifier = 1.5),
            (this.damageBase = 159),
            (this.sidesPerDie = 41),
            (this.critChance = 0.3),
            (this.critMultiplier = 2),
            (this.armorPenalty = !0),
            (this.armorPenaltyValue = 8),
            (this.armorPenaltyDuration = 5),
            (this.upgradeCost = 0),
            (this.upgradesTo = dE.Rock),
            (this.info =
              "30% chance to do x2 damage. Applies -8 armor to targets it attacks."));
          break;
        case dE.YellowSapphire:
          ((this.towerBaseType = fE.Sapphire),
            (this.rangeModifier = 0.4),
            (this.cooldownModifier = 1),
            (this.projectileModifier = 1.5),
            (this.damageBase = 99),
            (this.sidesPerDie = 1),
            (this.aoeFreeze = !0),
            (this.aoeRange = 57),
            (this.iceSlowModifier = 0.2),
            (this.iceSlow = !0),
            (this.upgradeCost = 210),
            (this.upgradesTo = dE.StarYellowSapphire),
            (this.info =
              "Attacks will slow targets within a huge spash area."));
          break;
        case dE.StarYellowSapphire:
          ((this.towerBaseType = fE.Sapphire),
            (this.rangeModifier = 0.4),
            (this.cooldownModifier = 1),
            (this.projectileModifier = 1.5),
            (this.damageBase = 99),
            (this.sidesPerDie = 1),
            (this.aoeFreeze = !0),
            (this.aoeRange = 57),
            (this.iceSlowModifier = 0.2),
            (this.iceSlow = !0),
            (this.bonusAura = !0),
            (this.damageAuraSpecialValue = 0.05),
            (this.damageAuraSpecialRange = 171),
            (this.upgradeCost = 0),
            (this.upgradesTo = dE.Rock),
            (this.info =
              "Attacks will slow targets within a huge spash area and provides 5% damage bonus to nearby towers."));
          break;
        case dE.BlackOpal:
          ((this.towerBaseType = fE.Opal),
            (this.rangeModifier = 0.4),
            (this.cooldownModifier = 1),
            (this.projectileModifier = 0.8),
            (this.damageBase = 24),
            (this.sidesPerDie = 1),
            (this.bonusAura = !0),
            (this.damageAuraSpecialValue = 0.3),
            (this.damageAuraSpecialRange = 143),
            (this.upgradeCost = 300),
            (this.upgradesTo = dE.MysticBlackOpal),
            (this.info = `Gives 30% more damage to towers within ${this.damageAuraSpecialRange} range.`));
          break;
        case dE.MysticBlackOpal:
          ((this.towerBaseType = fE.Opal),
            (this.rangeModifier = 0.5),
            (this.cooldownModifier = 1),
            (this.projectileModifier = 0.8),
            (this.damageBase = 49),
            (this.sidesPerDie = 1),
            (this.bonusAura = !0),
            (this.damageAuraSpecialValue = 0.4),
            (this.damageAuraSpecialRange = 171),
            (this.upgradeCost = 0),
            (this.upgradesTo = dE.Rock),
            (this.info = `Gives 40% more damage to towers within ${this.damageAuraSpecialRange} range.`));
          break;
        case dE.RedCrystal:
          ((this.towerBaseType = fE.Amethyst),
            (this.rangeModifier = 0.65),
            (this.cooldownModifier = 0.8),
            (this.projectileModifier = 2),
            (this.damageBase = 49),
            (this.sidesPerDie = 26),
            (this.attacksGround = !1),
            (this.proxAuraFlying = !0),
            (this.proxAuraArmorPenalty = 5),
            (this.proxAuraRange = 200),
            (this.upgradeCost = 100),
            (this.upgradesTo = dE.RedCrystalFacet),
            (this.info =
              "Gives -4 armor to air units within a large area.  Can only attack air units."));
          break;
        case dE.RedCrystalFacet:
          ((this.towerBaseType = fE.Amethyst),
            (this.rangeModifier = 0.7),
            (this.cooldownModifier = 0.8),
            (this.projectileModifier = 2),
            (this.damageBase = 74),
            (this.sidesPerDie = 26),
            (this.attacksGround = !1),
            (this.proxAuraFlying = !0),
            (this.proxAuraArmorPenalty = 6),
            (this.proxAuraRange = 200),
            (this.upgradeCost = 100),
            (this.upgradesTo = dE.RoseQuartzCrystal),
            (this.info =
              "Gives -5 armor to air units within a large area.  Can only attack air units."));
          break;
        case dE.RoseQuartzCrystal:
          ((this.towerBaseType = fE.Amethyst),
            (this.rangeModifier = 0.75),
            (this.cooldownModifier = 0.8),
            (this.projectileModifier = 2),
            (this.damageBase = 99),
            (this.sidesPerDie = 26),
            (this.attacksGround = !1),
            (this.proxAuraFlying = !0),
            (this.proxAuraArmorPenalty = 7),
            (this.proxAuraRange = 214),
            (this.upgradeCost = 0),
            (this.upgradesTo = dE.Rock),
            (this.info =
              "Gives -6 armor to air units within a large area.  Can only attack air units."));
          break;
        case dE.Uranium235:
          ((this.towerBaseType = fE.Topaz),
            (this.rangeModifier = 0.225),
            (this.cooldownModifier = 0.25),
            (this.projectileModifier = 0.7),
            (this.damageBase = 47),
            (this.sidesPerDie = 1),
            (this.damageBurn = !0),
            (this.multiTargets = 10),
            (this.proxAuraGround = !0),
            (this.proxAuraFlying = !0),
            (this.proxAuraSpeedPenalty = 0.5),
            (this.proxAuraRange = 64),
            (this.upgradeCost = 190),
            (this.upgradesTo = dE.Uranium238),
            (this.info =
              "Any unit within range of uranium is slowed by 50%.  Uranium will burn enemies for 190 damage per second."));
          break;
        case dE.Uranium238:
          ((this.towerBaseType = fE.Topaz),
            (this.rangeModifier = 0.3),
            (this.cooldownModifier = 0.25),
            (this.projectileModifier = 0.7),
            (this.damageBase = 64),
            (this.sidesPerDie = 1),
            (this.damageBurn = !0),
            (this.multiTargets = 10),
            (this.proxAuraGround = !0),
            (this.proxAuraFlying = !0),
            (this.proxAuraSpeedPenalty = 0.5),
            (this.proxAuraRange = 64),
            (this.upgradeCost = 0),
            (this.upgradesTo = dE.Rock),
            (this.info =
              "Any unit within range of uranium is slowed by 50%.  Uranium will burn enemies for 260 damage per second."));
          break;
        case dE.BloodStone:
          ((this.towerBaseType = fE.Ruby),
            (this.rangeModifier = 0.35),
            (this.cooldownModifier = 0.5),
            (this.projectileModifier = 1.5),
            (this.damageBase = 67),
            (this.sidesPerDie = 1),
            (this.aoe = !0),
            (this.aoeRange = 57),
            (this.multiTargets = 10),
            (this.upgradeCost = 310),
            (this.upgradesTo = dE.AncientBloodStone),
            (this.info =
              "Does 135 damage per second to nearby enemies and has splash damage."));
          break;
        case dE.AncientBloodStone:
          ((this.towerBaseType = fE.Ruby),
            (this.rangeModifier = 0.35),
            (this.cooldownModifier = 0.8),
            (this.projectileModifier = 1.5),
            (this.damageBase = 159),
            (this.sidesPerDie = 81),
            (this.critChance = 0.15),
            (this.critMultiplier = 3),
            (this.maxMana = 10),
            (this.mana = this.maxMana),
            (this.manaRegen = 2),
            (this.spellCost = 5),
            (this.spellChance = 0.1),
            (this.flamestrikeDamage = 100),
            (this.flamestrikeAoeRange = 10),
            (this.flamestrikeDuration = 1e4),
            (this.upgradeCost = 0),
            (this.upgradesTo = dE.Rock),
            (this.info =
              "15% Chance to do 3x damage. 10% chance to cast a flame strike dealing 500 damage per second and lasts 10 seconds, costing 5 mana."));
          break;
        case dE.ParaibaTourmaline:
          ((this.towerBaseType = fE.Aquamarine),
            (this.rangeModifier = 0.425),
            (this.cooldownModifier = 0.75),
            (this.projectileModifier = 1.75),
            (this.damageBase = 25),
            (this.sidesPerDie = 80),
            (this.proxAuraGround = !0),
            (this.proxAuraFlying = !1),
            (this.proxAuraArmorPenalty = 4),
            (this.proxAuraRange = 86),
            (this.maxMana = 10),
            (this.mana = this.maxMana),
            (this.manaRegen = 1.75),
            (this.frostnovaDamage = 100),
            (this.frostnovaAoeRange = 29),
            (this.spellCost = 5),
            (this.spellChance = 0.33),
            (this.upgradeCost = 350),
            (this.upgradesTo = dE.ParaibaTourmalineFacet),
            (this.info =
              "Gives -4 armor to ground units within " +
              this.proxAuraRange +
              " range. Additionally, it has a 33% chance to cast a 100 damage frost nova."));
          break;
        case dE.ParaibaTourmalineFacet:
          ((this.towerBaseType = fE.Aquamarine),
            (this.rangeModifier = 0.45),
            (this.cooldownModifier = 0.6),
            (this.projectileModifier = 1.75),
            (this.damageBase = 125),
            (this.sidesPerDie = 79),
            (this.proxAuraGround = !0),
            (this.proxAuraFlying = !1),
            (this.proxAuraArmorPenalty = 6),
            (this.proxAuraRange = 93),
            (this.maxMana = 10),
            (this.mana = this.maxMana),
            (this.manaRegen = 2),
            (this.frostnovaDamage = 125),
            (this.frostnovaAoeRange = 29),
            (this.spellCost = 5),
            (this.spellChance = 0.33),
            (this.upgradeCost = 0),
            (this.upgradesTo = dE.Rock),
            (this.info =
              "Gives -6 armor to ground units within " +
              this.proxAuraRange +
              " range. Additionally, it has a 33% chance to cast a 125 damage frost nova."));
          break;
        case dE.UberStone:
          ((this.towerBaseType = fE.Amethyst),
            (this.rangeModifier = 0.75),
            (this.cooldownModifier = 0.5),
            (this.projectileModifier = 1),
            (this.damageBase = 500),
            (this.sidesPerDie = 2e3),
            (this.critChance = 0.25),
            (this.critMultiplier = 4),
            (this.upgradeCost = 0),
            (this.upgradesTo = dE.Rock),
            (this.info =
              "Only the very luck have the chance ever to this stone of pure damage"));
      }
    }
    resetAbilities() {
      ((this.attacking = !0),
        (this.towerPlacedThisRound = !1),
        (this.attacksFlying = !0),
        (this.attacksGround = !0),
        (this.rangeModifier = 0),
        (this.projectileModifier = 1),
        (this.cooldownModifier = 1),
        (this.damageBase = 1),
        (this.sidesPerDie = 1),
        (this.attackRange = 0),
        (this.projectileSpeed = 500),
        (this.multiTargets = 1),
        (this.damageBurn = !1),
        (this.critChance = 0),
        (this.critMultiplier = 2),
        (this.poisonDuration = 0),
        (this.poisonDamage = 0),
        (this.poisonSlowModifier = 0),
        (this.speedAuraValue = 0),
        (this.damageAuraValue = 0),
        (this.bonusAura = !1),
        (this.speedAuraOpalValue = 0),
        (this.speedAuraOpalRange = 0),
        (this.aoe = !1),
        (this.aoeFreeze = !1),
        (this.aoeRange = 0),
        (this.armorPenalty = !1),
        (this.armorPenaltyValue = 0),
        (this.armorPenaltyDuration = 0),
        (this.stunChance = 0),
        (this.stunDuration = 0),
        (this.iceSlow = !1),
        (this.iceSlowModifier = 0),
        (this.proxAuraFlying = !1),
        (this.proxAuraArmorPenalty = 0),
        (this.proxAuraSpeedPenalty = 0),
        (this.proxAuraRange = 0),
        (this.proxAuraGround = !0),
        (this.damageAuraSpecialValue = 0),
        (this.damageAuraSpecialRange = 0));
    }
    setStandardAttributes() {
      this.towerBaseType == fE.Amethyst
        ? (this.towerQuality == pE.Chipped
            ? ((this.rangeModifier = 0.5),
              (this.cooldownModifier = 0.8),
              (this.projectileModifier = 1.2),
              (this.damageBase = 8),
              (this.sidesPerDie = 5))
            : this.towerQuality == pE.Flawed
              ? ((this.rangeModifier = 0.5625),
                (this.cooldownModifier = 1),
                (this.projectileModifier = 1.4),
                (this.damageBase = 17),
                (this.sidesPerDie = 8))
              : this.towerQuality == pE.Normal
                ? ((this.rangeModifier = 0.625),
                  (this.cooldownModifier = 1),
                  (this.projectileModifier = 1.5),
                  (this.damageBase = 29),
                  (this.sidesPerDie = 11))
                : this.towerQuality == pE.Flawless
                  ? ((this.rangeModifier = 0.65),
                    (this.cooldownModifier = 1),
                    (this.projectileModifier = 1.8),
                    (this.damageBase = 59),
                    (this.sidesPerDie = 16))
                  : this.towerQuality == pE.Perfect
                    ? ((this.rangeModifier = 0.75),
                      (this.cooldownModifier = 1),
                      (this.projectileModifier = 1.9),
                      (this.damageBase = 139),
                      (this.sidesPerDie = 11))
                    : this.towerQuality == pE.Great &&
                      ((this.rangeModifier = 0.825),
                      (this.cooldownModifier = 1),
                      (this.projectileModifier = 1.9),
                      (this.damageBase = 349),
                      (this.sidesPerDie = 51)),
          (this.attacksGround = !1),
          (this.info = "Attacks air only"))
        : this.towerBaseType == fE.Aquamarine
          ? (this.towerQuality == pE.Chipped
              ? ((this.rangeModifier = 0.175),
                (this.cooldownModifier = 0.35),
                (this.projectileModifier = 1),
                (this.damageBase = 5),
                (this.sidesPerDie = 3))
              : this.towerQuality == pE.Flawed
                ? ((this.rangeModifier = 0.1825),
                  (this.cooldownModifier = 0.35),
                  (this.projectileModifier = 1),
                  (this.damageBase = 11),
                  (this.sidesPerDie = 4))
                : this.towerQuality == pE.Normal
                  ? ((this.rangeModifier = 0.19),
                    (this.cooldownModifier = 0.35),
                    (this.projectileModifier = 1),
                    (this.damageBase = 23),
                    (this.sidesPerDie = 7))
                  : this.towerQuality == pE.Flawless
                    ? ((this.rangeModifier = 0.2125),
                      (this.cooldownModifier = 0.35),
                      (this.projectileModifier = 1),
                      (this.damageBase = 47),
                      (this.sidesPerDie = 8))
                    : this.towerQuality == pE.Perfect
                      ? ((this.rangeModifier = 0.275),
                        (this.cooldownModifier = 0.35),
                        (this.projectileModifier = 1),
                        (this.damageBase = 99),
                        (this.sidesPerDie = 21))
                      : this.towerQuality == pE.Great &&
                        ((this.rangeModifier = 0.3),
                        (this.cooldownModifier = 0.35),
                        (this.projectileModifier = 1),
                        (this.damageBase = 279),
                        (this.sidesPerDie = 1)),
            (this.info = "Fast attack speed"))
          : this.towerBaseType == fE.Diamond
            ? (this.towerQuality == pE.Chipped
                ? ((this.rangeModifier = 0.25),
                  (this.cooldownModifier = 0.8),
                  (this.projectileModifier = 0.9),
                  (this.damageBase = 7),
                  (this.sidesPerDie = 5),
                  (this.critChance = 0.25),
                  (this.critMultiplier = 2))
                : this.towerQuality == pE.Flawed
                  ? ((this.rangeModifier = 0.275),
                    (this.cooldownModifier = 1),
                    (this.projectileModifier = 0.9),
                    (this.damageBase = 15),
                    (this.sidesPerDie = 3),
                    (this.critChance = 0.25),
                    (this.critMultiplier = 2))
                  : this.towerQuality == pE.Normal
                    ? ((this.rangeModifier = 0.3),
                      (this.cooldownModifier = 1),
                      (this.projectileModifier = 0.9),
                      (this.damageBase = 29),
                      (this.sidesPerDie = 8),
                      (this.critChance = 0.25),
                      (this.critMultiplier = 2))
                    : this.towerQuality == pE.Flawless
                      ? ((this.rangeModifier = 0.325),
                        (this.cooldownModifier = 1),
                        (this.projectileModifier = 0.85),
                        (this.damageBase = 57),
                        (this.sidesPerDie = 8),
                        (this.critChance = 0.25),
                        (this.critMultiplier = 2))
                      : this.towerQuality == pE.Perfect
                        ? ((this.rangeModifier = 0.375),
                          (this.cooldownModifier = 1),
                          (this.projectileModifier = 0.9),
                          (this.damageBase = 139),
                          (this.sidesPerDie = 11),
                          (this.critChance = 0.25),
                          (this.critMultiplier = 2))
                        : this.towerQuality == pE.Great &&
                          ((this.rangeModifier = 0.425),
                          (this.cooldownModifier = 1),
                          (this.projectileModifier = 0.9),
                          (this.damageBase = 299),
                          (this.sidesPerDie = 51),
                          (this.critChance = 0.25),
                          (this.critMultiplier = 2)),
              (this.attacksFlying = !1),
              (this.info = `Attacks ground only and has ${100 * this.critChance}% chance to deal ${this.critMultiplier}x damage`))
            : this.towerBaseType == fE.Emerald
              ? (this.towerQuality == pE.Chipped
                  ? ((this.rangeModifier = 0.25),
                    (this.cooldownModifier = 0.8),
                    (this.projectileModifier = 0.7),
                    (this.damageBase = 3),
                    (this.sidesPerDie = 4),
                    (this.poisonSlowModifier = 0.15),
                    (this.poisonDuration = 3),
                    (this.poisonDamage = 2))
                  : this.towerQuality == pE.Flawed
                    ? ((this.rangeModifier = 0.275),
                      (this.cooldownModifier = 1),
                      (this.projectileModifier = 0.75),
                      (this.damageBase = 9),
                      (this.sidesPerDie = 4),
                      (this.poisonSlowModifier = 0.2),
                      (this.poisonDuration = 4),
                      (this.poisonDamage = 3))
                    : this.towerQuality == pE.Normal
                      ? ((this.rangeModifier = 0.3),
                        (this.cooldownModifier = 1),
                        (this.projectileModifier = 0.7),
                        (this.damageBase = 14),
                        (this.sidesPerDie = 11),
                        (this.poisonSlowModifier = 0.25),
                        (this.poisonDuration = 5),
                        (this.poisonDamage = 5))
                      : this.towerQuality == pE.Flawless
                        ? ((this.rangeModifier = 0.35),
                          (this.cooldownModifier = 1),
                          (this.projectileModifier = 0.7),
                          (this.damageBase = 29),
                          (this.sidesPerDie = 9),
                          (this.poisonSlowModifier = 0.35),
                          (this.poisonDuration = 6),
                          (this.poisonDamage = 8))
                        : this.towerQuality == pE.Perfect
                          ? ((this.rangeModifier = 0.4),
                            (this.cooldownModifier = 1),
                            (this.projectileModifier = 0.7),
                            (this.damageBase = 79),
                            (this.sidesPerDie = 11),
                            (this.poisonSlowModifier = 0.5),
                            (this.poisonDuration = 8),
                            (this.poisonDamage = 16))
                          : this.towerQuality == pE.Great &&
                            ((this.rangeModifier = 0.45),
                            (this.cooldownModifier = 1),
                            (this.projectileModifier = 0.7),
                            (this.damageBase = 199),
                            (this.sidesPerDie = 41),
                            (this.poisonSlowModifier = 0.75),
                            (this.poisonDuration = 20),
                            (this.poisonDamage = 25)),
                (this.info = `Deals a poison attack that does ${this.poisonDamage} damage per second, and slows the target's \nmovement by ${100 * this.poisonSlowModifier}%.  Lasts ${this.poisonDuration} seconds.`))
              : this.towerBaseType == fE.Opal
                ? (this.towerQuality == pE.Chipped
                    ? ((this.rangeModifier = 0.3),
                      (this.cooldownModifier = 0.8),
                      (this.projectileModifier = 0.6),
                      (this.damageBase = 4),
                      (this.sidesPerDie = 1),
                      (this.bonusAura = !0),
                      (this.speedAuraOpalValue = 0.1),
                      (this.speedAuraOpalRange = 86))
                    : this.towerQuality == pE.Flawed
                      ? ((this.rangeModifier = 0.35),
                        (this.cooldownModifier = 1),
                        (this.projectileModifier = 0.8),
                        (this.damageBase = 9),
                        (this.sidesPerDie = 1),
                        (this.bonusAura = !0),
                        (this.speedAuraOpalValue = 0.15),
                        (this.speedAuraOpalRange = 100))
                      : this.towerQuality == pE.Normal
                        ? ((this.rangeModifier = 0.4),
                          (this.cooldownModifier = 1),
                          (this.projectileModifier = 1),
                          (this.damageBase = 19),
                          (this.sidesPerDie = 1),
                          (this.bonusAura = !0),
                          (this.speedAuraOpalValue = 0.2),
                          (this.speedAuraOpalRange = 115))
                        : this.towerQuality == pE.Flawless
                          ? ((this.rangeModifier = 0.45),
                            (this.cooldownModifier = 1),
                            (this.projectileModifier = 0.9),
                            (this.damageBase = 39),
                            (this.sidesPerDie = 1),
                            (this.bonusAura = !0),
                            (this.speedAuraOpalValue = 0.25),
                            (this.speedAuraOpalRange = 129))
                          : this.towerQuality == pE.Perfect
                            ? ((this.rangeModifier = 0.5),
                              (this.cooldownModifier = 1),
                              (this.projectileModifier = 1),
                              (this.damageBase = 84),
                              (this.sidesPerDie = 1),
                              (this.bonusAura = !0),
                              (this.speedAuraOpalValue = 0.35),
                              (this.speedAuraOpalRange = 143))
                            : this.towerQuality == pE.Great &&
                              ((this.rangeModifier = 0.75),
                              (this.cooldownModifier = 1),
                              (this.projectileModifier = 1.2),
                              (this.damageBase = 179),
                              (this.sidesPerDie = 1),
                              (this.bonusAura = !0),
                              (this.speedAuraOpalValue = 0.5),
                              (this.speedAuraOpalRange = 214)),
                  (this.info = `Gives an aura to other gems within ${this.speedAuraOpalRange} range which increases their \nattack speeds by ${100 * this.speedAuraOpalValue}%`))
                : this.towerBaseType == fE.Ruby
                  ? (this.towerQuality == pE.Chipped
                      ? ((this.rangeModifier = 0.4),
                        (this.cooldownModifier = 1),
                        (this.projectileModifier = 1.3),
                        (this.damageBase = 7),
                        (this.sidesPerDie = 2),
                        (this.aoe = !0),
                        (this.aoeRange = 25))
                      : this.towerQuality == pE.Flawed
                        ? ((this.rangeModifier = 0.4),
                          (this.cooldownModifier = 1),
                          (this.projectileModifier = 1.4),
                          (this.damageBase = 12),
                          (this.sidesPerDie = 4),
                          (this.aoe = !0),
                          (this.aoeRange = 25))
                        : this.towerQuality == pE.Normal
                          ? ((this.rangeModifier = 0.4),
                            (this.cooldownModifier = 1),
                            (this.projectileModifier = 1.5),
                            (this.damageBase = 19),
                            (this.sidesPerDie = 6),
                            (this.aoe = !0),
                            (this.aoeRange = 30))
                          : this.towerQuality == pE.Flawless
                            ? ((this.rangeModifier = 0.4),
                              (this.cooldownModifier = 1),
                              (this.projectileModifier = 1.6),
                              (this.damageBase = 37),
                              (this.sidesPerDie = 8),
                              (this.aoe = !0),
                              (this.aoeRange = 30))
                            : this.towerQuality == pE.Perfect
                              ? ((this.rangeModifier = 0.45),
                                (this.cooldownModifier = 1),
                                (this.projectileModifier = 1.7),
                                (this.damageBase = 79),
                                (this.sidesPerDie = 25),
                                (this.aoe = !0),
                                (this.aoeRange = 30))
                              : this.towerQuality == pE.Great &&
                                ((this.rangeModifier = 0.45),
                                (this.cooldownModifier = 0.75),
                                (this.projectileModifier = 1.7),
                                (this.damageBase = 139),
                                (this.sidesPerDie = 1),
                                (this.aoe = !0),
                                (this.aoeRange = 35)),
                    (this.info = "Attacks cause splash damage"))
                  : this.towerBaseType == fE.Sapphire
                    ? (this.towerQuality == pE.Chipped
                        ? ((this.rangeModifier = 0.25),
                          (this.cooldownModifier = 1),
                          (this.projectileModifier = 1),
                          (this.damageBase = 4),
                          (this.sidesPerDie = 4),
                          (this.iceSlowModifier = 0.2),
                          (this.iceSlow = !0))
                        : this.towerQuality == pE.Flawed
                          ? ((this.rangeModifier = 0.375),
                            (this.cooldownModifier = 1),
                            (this.projectileModifier = 1.3),
                            (this.damageBase = 9),
                            (this.sidesPerDie = 4),
                            (this.iceSlowModifier = 0.2),
                            (this.iceSlow = !0))
                          : this.towerQuality == pE.Normal
                            ? ((this.rangeModifier = 0.4),
                              (this.cooldownModifier = 1),
                              (this.projectileModifier = 1.3),
                              (this.damageBase = 15),
                              (this.sidesPerDie = 6),
                              (this.iceSlowModifier = 0.2),
                              (this.iceSlow = !0))
                            : this.towerQuality == pE.Flawless
                              ? ((this.rangeModifier = 0.425),
                                (this.cooldownModifier = 1),
                                (this.projectileModifier = 1.2),
                                (this.damageBase = 29),
                                (this.sidesPerDie = 11),
                                (this.iceSlowModifier = 0.2),
                                (this.iceSlow = !0))
                              : this.towerQuality == pE.Perfect
                                ? ((this.rangeModifier = 0.7),
                                  (this.cooldownModifier = 1),
                                  (this.projectileModifier = 1.3),
                                  (this.damageBase = 59),
                                  (this.sidesPerDie = 16),
                                  (this.iceSlowModifier = 0.2),
                                  (this.iceSlow = !0))
                                : this.towerQuality == pE.Great &&
                                  ((this.rangeModifier = 1),
                                  (this.cooldownModifier = 1),
                                  (this.projectileModifier = 1.9),
                                  (this.damageBase = 199),
                                  (this.sidesPerDie = 1),
                                  (this.iceSlowModifier = 0.2),
                                  (this.iceSlow = !0)),
                      (this.info = "Attacks will slow target's movement speed"))
                    : this.towerBaseType == fE.Topaz &&
                      (this.towerQuality == pE.Chipped
                        ? ((this.rangeModifier = 0.25),
                          (this.cooldownModifier = 0.8),
                          (this.projectileModifier = 0.9),
                          (this.damageBase = 3),
                          (this.sidesPerDie = 1),
                          (this.multiTargets = 3))
                        : this.towerQuality == pE.Flawed
                          ? ((this.rangeModifier = 0.25),
                            (this.cooldownModifier = 1),
                            (this.projectileModifier = 0.9),
                            (this.damageBase = 7),
                            (this.sidesPerDie = 1),
                            (this.multiTargets = 3))
                          : this.towerQuality == pE.Normal
                            ? ((this.rangeModifier = 0.25),
                              (this.cooldownModifier = 1),
                              (this.projectileModifier = 0.9),
                              (this.damageBase = 13),
                              (this.sidesPerDie = 1),
                              (this.multiTargets = 4))
                            : this.towerQuality == pE.Flawless
                              ? ((this.rangeModifier = 0.25),
                                (this.cooldownModifier = 1),
                                (this.projectileModifier = 0.9),
                                (this.damageBase = 24),
                                (this.sidesPerDie = 1),
                                (this.multiTargets = 4))
                              : this.towerQuality == pE.Perfect
                                ? ((this.rangeModifier = 0.3),
                                  (this.cooldownModifier = 1),
                                  (this.projectileModifier = 0.9),
                                  (this.damageBase = 74),
                                  (this.sidesPerDie = 1),
                                  (this.multiTargets = 5))
                                : this.towerQuality == pE.Great &&
                                  ((this.rangeModifier = 0.35),
                                  (this.cooldownModifier = 1),
                                  (this.projectileModifier = 0.9),
                                  (this.damageBase = 249),
                                  (this.sidesPerDie = 1),
                                  (this.multiTargets = 7)),
                      (this.info = "Attacks multiple targets"));
    }
  }
  class TE extends Phaser.GameObjects.Image {
    constructor(t, e, i, s, n) {
      (super(t, e, i, s + "1"),
        (this.buttonName = s),
        this.setOrigin(0),
        this.setInteractive()
          .on("pointerover", () => this.enterButtonHoverState())
          .on("pointerout", () => this.enterButtonRestState())
          .on("pointerdown", () => this.enterButtonActiveState())
          .on("pointerup", () => {
            (this.enterButtonHoverState(), n());
          }));
    }
    enterButtonHoverState() {
      this.setTexture(this.buttonName + "2");
    }
    enterButtonRestState() {
      this.setTexture(this.buttonName + "1");
    }
    enterButtonActiveState() {
      this.setTexture(this.buttonName + "3");
    }
  }
  class wE extends Phaser.GameObjects.Image {
    constructor(t, e, i, s, n, r, a) {
      (super(t, e, i, s + "1"),
        (this.buttonName = s),
        this.setOrigin(0),
        this.setInteractive()
          .on("pointerover", () => {
            (this.enterButtonHoverState(), n());
          })
          .on("pointerout", () => {
            (this.enterButtonRestState(), r());
          })
          .on("pointerdown", () => this.enterButtonActiveState())
          .on("pointerup", () => {
            (this.enterButtonHoverState(), a());
          }));
    }
    enterButtonHoverState() {
      this.setTexture(this.buttonName + "2");
    }
    enterButtonRestState() {
      this.setTexture(this.buttonName + "1");
    }
    enterButtonActiveState() {
      this.setTexture(this.buttonName + "3");
    }
  }
  class bE {
    constructor() {
      ((this.map = Array.from(Array(40), (t) => Array(40).fill(0))),
        (this.restrictedMap = Array.from(Array(40), (t) => Array(40).fill(0))));
    }
    getMap() {
      return this.map;
    }
    getTile(t, e) {
      return t < 0 ||
        e < 0 ||
        t >= 40 ||
        e >= 40 ||
        2 == this.restrictedMap[e][t]
        ? 2
        : this.map[e][t];
    }
    setBlocked(t, e) {
      this.map[e][t] = 1;
    }
    setEmpty(t, e) {
      this.map[e][t] = 0;
    }
    setRestrictedTile(t, e) {
      ((this.restrictedMap[e][t] = 2),
        (this.restrictedMap[e + 1][t] = 2),
        (this.restrictedMap[e][t + 1] = 2),
        (this.restrictedMap[e + 1][t + 1] = 2));
    }
  }
  class SE {
    static checkCollision(t, e, i, s) {
      let n = t.x - i.x,
        r = t.y - i.y;
      return Math.sqrt(n * n + r * r) <= e + s;
    }
  }
  var EE = function () {
      ((this.pointsToAvoid = {}),
        this.startX,
        this.callback,
        this.startY,
        this.endX,
        this.endY,
        (this.nodeHash = {}),
        this.openList);
    },
    AE = function (t, e, i, s, n) {
      ((this.parent = t),
        (this.x = e),
        (this.y = i),
        (this.costSoFar = s),
        (this.simpleDistanceToTarget = n),
        (this.bestGuessDistance = function () {
          return this.costSoFar + this.simpleDistanceToTarget;
        }));
    },
    CE = s(function (t, e) {
      (function () {
        var e, i, s, n, r, a, o, h, l, u, c, d, f, p, g;
        ((s = Math.floor),
          (u = Math.min),
          (i = function (t, e) {
            return t < e ? -1 : t > e ? 1 : 0;
          }),
          (l = function (t, e, n, r, a) {
            var o;
            if ((null == n && (n = 0), null == a && (a = i), n < 0))
              throw new Error("lo must be non-negative");
            for (null == r && (r = t.length); n < r; )
              a(e, t[(o = s((n + r) / 2))]) < 0 ? (r = o) : (n = o + 1);
            return ([].splice.apply(t, [n, n - n].concat(e)), e);
          }),
          (a = function (t, e, s) {
            return (null == s && (s = i), t.push(e), p(t, 0, t.length - 1, s));
          }),
          (r = function (t, e) {
            var s, n;
            return (
              null == e && (e = i),
              (s = t.pop()),
              t.length ? ((n = t[0]), (t[0] = s), g(t, 0, e)) : (n = s),
              n
            );
          }),
          (h = function (t, e, s) {
            var n;
            return (
              null == s && (s = i),
              (n = t[0]),
              (t[0] = e),
              g(t, 0, s),
              n
            );
          }),
          (o = function (t, e, s) {
            var n;
            return (
              null == s && (s = i),
              t.length &&
                s(t[0], e) < 0 &&
                ((e = (n = [t[0], e])[0]), (t[0] = n[1]), g(t, 0, s)),
              e
            );
          }),
          (n = function (t, e) {
            var n, r, a, o, h, l;
            for (
              null == e && (e = i),
                h = [],
                r = 0,
                a = (o = function () {
                  l = [];
                  for (
                    var e = 0, i = s(t.length / 2);
                    0 <= i ? e < i : e > i;
                    0 <= i ? e++ : e--
                  )
                    l.push(e);
                  return l;
                }
                  .apply(this)
                  .reverse()).length;
              r < a;
              r++
            )
              ((n = o[r]), h.push(g(t, n, e)));
            return h;
          }),
          (f = function (t, e, s) {
            var n;
            if ((null == s && (s = i), -1 !== (n = t.indexOf(e))))
              return (p(t, 0, n, s), g(t, n, s));
          }),
          (c = function (t, e, s) {
            var r, a, h, l, u;
            if ((null == s && (s = i), !(a = t.slice(0, e)).length)) return a;
            for (n(a, s), h = 0, l = (u = t.slice(e)).length; h < l; h++)
              ((r = u[h]), o(a, r, s));
            return a.sort(s).reverse();
          }),
          (d = function (t, e, s) {
            var a, o, h, c, d, f, p, g, m;
            if ((null == s && (s = i), 10 * e <= t.length)) {
              if (!(h = t.slice(0, e).sort(s)).length) return h;
              for (
                o = h[h.length - 1], c = 0, f = (p = t.slice(e)).length;
                c < f;
                c++
              )
                s((a = p[c]), o) < 0 &&
                  (l(h, a, 0, null, s), h.pop(), (o = h[h.length - 1]));
              return h;
            }
            for (
              n(t, s), m = [], d = 0, g = u(e, t.length);
              0 <= g ? d < g : d > g;
              0 <= g ? ++d : --d
            )
              m.push(r(t, s));
            return m;
          }),
          (p = function (t, e, s, n) {
            var r, a, o;
            for (
              null == n && (n = i), r = t[s];
              s > e && n(r, (a = t[(o = (s - 1) >> 1)])) < 0;
            )
              ((t[s] = a), (s = o));
            return (t[s] = r);
          }),
          (g = function (t, e, s) {
            var n, r, a, o, h;
            for (
              null == s && (s = i),
                r = t.length,
                h = e,
                a = t[e],
                n = 2 * e + 1;
              n < r;
            )
              ((o = n + 1) < r && !(s(t[n], t[o]) < 0) && (n = o),
                (t[e] = t[n]),
                (n = 2 * (e = n) + 1));
            return ((t[e] = a), p(t, h, e, s));
          }),
          (e = (function () {
            function t(t) {
              ((this.cmp = null != t ? t : i), (this.nodes = []));
            }
            return (
              (t.push = a),
              (t.pop = r),
              (t.replace = h),
              (t.pushpop = o),
              (t.heapify = n),
              (t.updateItem = f),
              (t.nlargest = c),
              (t.nsmallest = d),
              (t.prototype.push = function (t) {
                return a(this.nodes, t, this.cmp);
              }),
              (t.prototype.pop = function () {
                return r(this.nodes, this.cmp);
              }),
              (t.prototype.peek = function () {
                return this.nodes[0];
              }),
              (t.prototype.contains = function (t) {
                return -1 !== this.nodes.indexOf(t);
              }),
              (t.prototype.replace = function (t) {
                return h(this.nodes, t, this.cmp);
              }),
              (t.prototype.pushpop = function (t) {
                return o(this.nodes, t, this.cmp);
              }),
              (t.prototype.heapify = function () {
                return n(this.nodes, this.cmp);
              }),
              (t.prototype.updateItem = function (t) {
                return f(this.nodes, t, this.cmp);
              }),
              (t.prototype.clear = function () {
                return (this.nodes = []);
              }),
              (t.prototype.empty = function () {
                return 0 === this.nodes.length;
              }),
              (t.prototype.size = function () {
                return this.nodes.length;
              }),
              (t.prototype.clone = function () {
                var e;
                return (((e = new t()).nodes = this.nodes.slice(0)), e);
              }),
              (t.prototype.toArray = function () {
                return this.nodes.slice(0);
              }),
              (t.prototype.insert = t.prototype.push),
              (t.prototype.top = t.prototype.peek),
              (t.prototype.front = t.prototype.peek),
              (t.prototype.has = t.prototype.contains),
              (t.prototype.copy = t.prototype.clone),
              t
            );
          })()),
          (t.exports = e));
      }).call(this);
    }),
    ME = {};
  var _E = ME,
    PE = 1;
  ((ME.js = function () {
    var t,
      e,
      i,
      s = 1.4,
      n = !1,
      r = {},
      a = {},
      o = {},
      h = {},
      l = !0,
      u = {},
      c = [],
      d = Number.MAX_VALUE,
      f = !1;
    ((this.setAcceptableTiles = function (t) {
      t instanceof Array
        ? (i = t)
        : !isNaN(parseFloat(t)) && isFinite(t) && (i = [t]);
    }),
      (this.enableSync = function () {
        n = !0;
      }),
      (this.disableSync = function () {
        n = !1;
      }),
      (this.enableDiagonals = function () {
        f = !0;
      }),
      (this.disableDiagonals = function () {
        f = !1;
      }),
      (this.setGrid = function (e) {
        t = e;
        for (var i = 0; i < t.length; i++)
          for (var s = 0; s < t[0].length; s++) a[t[i][s]] || (a[t[i][s]] = 1);
      }),
      (this.setTileCost = function (t, e) {
        a[t] = e;
      }),
      (this.setAdditionalPointCost = function (t, e, i) {
        (void 0 === o[e] && (o[e] = {}), (o[e][t] = i));
      }),
      (this.removeAdditionalPointCost = function (t, e) {
        void 0 !== o[e] && delete o[e][t];
      }),
      (this.removeAllAdditionalPointCosts = function () {
        o = {};
      }),
      (this.setDirectionalCondition = function (t, e, i) {
        (void 0 === h[e] && (h[e] = {}), (h[e][t] = i));
      }),
      (this.removeAllDirectionalConditions = function () {
        h = {};
      }),
      (this.setIterationsPerCalculation = function (t) {
        d = t;
      }),
      (this.avoidAdditionalPoint = function (t, e) {
        (void 0 === r[e] && (r[e] = {}), (r[e][t] = 1));
      }),
      (this.stopAvoidingAdditionalPoint = function (t, e) {
        void 0 !== r[e] && delete r[e][t];
      }),
      (this.enableCornerCutting = function () {
        l = !0;
      }),
      (this.disableCornerCutting = function () {
        l = !1;
      }),
      (this.stopAvoidingAllAdditionalPoints = function () {
        r = {};
      }),
      (this.findPath = function (e, s, r, a, o) {
        var h = function (t) {
          n
            ? o(t)
            : setTimeout(function () {
                o(t);
              });
        };
        if (void 0 === i)
          throw new Error(
            "You can't set a path without first calling setAcceptableTiles() on EasyStar.",
          );
        if (void 0 === t)
          throw new Error(
            "You can't set a path without first calling setGrid() on EasyStar.",
          );
        if (
          e < 0 ||
          s < 0 ||
          r < 0 ||
          a < 0 ||
          e > t[0].length - 1 ||
          s > t.length - 1 ||
          r > t[0].length - 1 ||
          a > t.length - 1
        )
          throw new Error(
            "Your start or end point is outside the scope of your grid.",
          );
        if (e !== r || s !== a) {
          for (var l = t[a][r], d = !1, f = 0; f < i.length; f++)
            if (l === i[f]) {
              d = !0;
              break;
            }
          if (!1 !== d) {
            var p = new EE();
            ((p.openList = new CE(function (t, e) {
              return t.bestGuessDistance() - e.bestGuessDistance();
            })),
              (p.isDoneCalculating = !1),
              (p.nodeHash = {}),
              (p.startX = e),
              (p.startY = s),
              (p.endX = r),
              (p.endY = a),
              (p.callback = h),
              p.openList.push(y(p, p.startX, p.startY, null, 1)));
            var g = PE++;
            return ((u[g] = p), c.push(g), g);
          }
          h(null);
        } else h([]);
      }),
      (this.cancelPath = function (t) {
        return t in u && (delete u[t], !0);
      }),
      (this.calculate = function () {
        if (0 !== c.length && void 0 !== t && void 0 !== i)
          for (e = 0; e < d; e++) {
            if (0 === c.length) return;
            n && (e = 0);
            var r = c[0],
              a = u[r];
            if (void 0 !== a)
              if (0 !== a.openList.size()) {
                var o = a.openList.pop();
                if (a.endX !== o.x || a.endY !== o.y)
                  ((o.list = 0),
                    o.y > 0 && p(a, o, 0, -1, 1 * v(o.x, o.y - 1)),
                    o.x < t[0].length - 1 && p(a, o, 1, 0, 1 * v(o.x + 1, o.y)),
                    o.y < t.length - 1 && p(a, o, 0, 1, 1 * v(o.x, o.y + 1)),
                    o.x > 0 && p(a, o, -1, 0, 1 * v(o.x - 1, o.y)),
                    f &&
                      (o.x > 0 &&
                        o.y > 0 &&
                        (l ||
                          (g(t, i, o.x, o.y - 1, o) &&
                            g(t, i, o.x - 1, o.y, o))) &&
                        p(a, o, -1, -1, s * v(o.x - 1, o.y - 1)),
                      o.x < t[0].length - 1 &&
                        o.y < t.length - 1 &&
                        (l ||
                          (g(t, i, o.x, o.y + 1, o) &&
                            g(t, i, o.x + 1, o.y, o))) &&
                        p(a, o, 1, 1, s * v(o.x + 1, o.y + 1)),
                      o.x < t[0].length - 1 &&
                        o.y > 0 &&
                        (l ||
                          (g(t, i, o.x, o.y - 1, o) &&
                            g(t, i, o.x + 1, o.y, o))) &&
                        p(a, o, 1, -1, s * v(o.x + 1, o.y - 1)),
                      o.x > 0 &&
                        o.y < t.length - 1 &&
                        (l ||
                          (g(t, i, o.x, o.y + 1, o) &&
                            g(t, i, o.x - 1, o.y, o))) &&
                        p(a, o, -1, 1, s * v(o.x - 1, o.y + 1))));
                else {
                  var h = [];
                  h.push({ x: o.x, y: o.y });
                  for (var m = o.parent; null != m; )
                    (h.push({ x: m.x, y: m.y }), (m = m.parent));
                  h.reverse();
                  var y = h;
                  (a.callback(y), delete u[r], c.shift());
                }
              } else (a.callback(null), delete u[r], c.shift());
            else c.shift();
          }
      }));
    var p = function (e, s, n, a, o) {
        var h = s.x + n,
          l = s.y + a;
        if ((void 0 === r[l] || void 0 === r[l][h]) && g(t, i, h, l, s)) {
          var u = y(e, h, l, s, o);
          void 0 === u.list
            ? ((u.list = 1), e.openList.push(u))
            : s.costSoFar + o < u.costSoFar &&
              ((u.costSoFar = s.costSoFar + o),
              (u.parent = s),
              e.openList.updateItem(u));
        }
      },
      g = function (t, e, i, s, n) {
        var r = h[s] && h[s][i];
        if (r) {
          var a = m(n.x - i, n.y - s);
          if (
            !(function () {
              for (var t = 0; t < r.length; t++) if (r[t] === a) return !0;
              return !1;
            })()
          )
            return !1;
        }
        for (var o = 0; o < e.length; o++) if (t[s][i] === e[o]) return !0;
        return !1;
      },
      m = function (t, e) {
        if (0 === t && -1 === e) return ME.TOP;
        if (1 === t && -1 === e) return ME.TOP_RIGHT;
        if (1 === t && 0 === e) return ME.RIGHT;
        if (1 === t && 1 === e) return ME.BOTTOM_RIGHT;
        if (0 === t && 1 === e) return ME.BOTTOM;
        if (-1 === t && 1 === e) return ME.BOTTOM_LEFT;
        if (-1 === t && 0 === e) return ME.LEFT;
        if (-1 === t && -1 === e) return ME.TOP_LEFT;
        throw new Error("These differences are not valid: " + t + ", " + e);
      },
      v = function (e, i) {
        return (o[i] && o[i][e]) || a[t[i][e]];
      },
      y = function (t, e, i, s, n) {
        if (void 0 !== t.nodeHash[i]) {
          if (void 0 !== t.nodeHash[i][e]) return t.nodeHash[i][e];
        } else t.nodeHash[i] = {};
        var r = x(e, i, t.endX, t.endY);
        if (null !== s) var a = s.costSoFar + n;
        else a = 0;
        var o = new AE(s, e, i, a, r);
        return ((t.nodeHash[i][e] = o), o);
      },
      x = function (t, e, i, n) {
        var r, a;
        return f
          ? (r = Math.abs(t - i)) < (a = Math.abs(e - n))
            ? s * r + a
            : s * a + r
          : (r = Math.abs(t - i)) + (a = Math.abs(e - n));
      };
  }),
    (ME.TOP = "TOP"),
    (ME.TOP_RIGHT = "TOP_RIGHT"),
    (ME.RIGHT = "RIGHT"),
    (ME.BOTTOM_RIGHT = "BOTTOM_RIGHT"),
    (ME.BOTTOM = "BOTTOM"),
    (ME.BOTTOM_LEFT = "BOTTOM_LEFT"),
    (ME.LEFT = "LEFT"),
    (ME.TOP_LEFT = "TOP_LEFT"));
  var RE = _E.js;
  class OE {
    constructor() {
      this.req = [];
    }
  }
  var LE = (function () {
      function t(e) {
        ((this._value = NaN),
          (this._seed =
            "string" == typeof e
              ? this.hashCode(e)
              : "number" == typeof e
                ? this.getSafeSeed(e)
                : this.getSafeSeed(
                    t.MIN + Math.floor((t.MAX - t.MIN) * Math.random()),
                  )),
          this.reset());
      }
      return (
        (t.prototype.next = function (e, i) {
          return (
            void 0 === e && (e = 0),
            void 0 === i && (i = 1),
            this.recalculate(),
            this.map(this._value, t.MIN, t.MAX, e, i)
          );
        }),
        (t.prototype.nextInt = function (e, i) {
          return (
            void 0 === e && (e = 10),
            void 0 === i && (i = 100),
            this.recalculate(),
            Math.floor(this.map(this._value, t.MIN, t.MAX, e, i + 1))
          );
        }),
        (t.prototype.nextString = function (t, e) {
          (void 0 === t && (t = 16),
            void 0 === e &&
              (e =
                "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789"));
          for (var i = ""; i.length < t; ) i += this.nextChar(e);
          return i;
        }),
        (t.prototype.nextChar = function (t) {
          return (
            void 0 === t &&
              (t =
                "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789"),
            this.recalculate(),
            t.substr(this.nextInt(0, t.length - 1), 1)
          );
        }),
        (t.prototype.nextArrayItem = function (t) {
          return (this.recalculate(), t[this.nextInt(0, t.length - 1)]);
        }),
        (t.prototype.nextBoolean = function () {
          return (this.recalculate(), this._value > 0.5);
        }),
        (t.prototype.skip = function (t) {
          for (void 0 === t && (t = 1); t-- > 0; ) this.recalculate();
        }),
        (t.prototype.reset = function () {
          this._value = this._seed;
        }),
        (t.prototype.recalculate = function () {
          this._value = this.xorshift(this._value);
        }),
        (t.prototype.xorshift = function (t) {
          return ((t ^= t << 13), (t ^= t >> 17), (t ^= t << 5));
        }),
        (t.prototype.map = function (t, e, i, s, n) {
          return ((t - e) / (i - e)) * (n - s) + s;
        }),
        (t.prototype.hashCode = function (t) {
          var e = 0;
          if (t)
            for (var i = t.length, s = 0; s < i; s++)
              ((e = (e << 5) - e + t.charCodeAt(s)),
                (e |= 0),
                (e = this.xorshift(e)));
          return this.getSafeSeed(e);
        }),
        (t.prototype.getSafeSeed = function (t) {
          return 0 === t ? 1 : t;
        }),
        (t.MIN = -2147483648),
        (t.MAX = 2147483647),
        t
      );
    })(),
    kE = function () {
      return (kE =
        Object.assign ||
        function (t) {
          for (var e, i = 1, s = arguments.length; i < s; i++)
            for (var n in (e = arguments[i]))
              Object.prototype.hasOwnProperty.call(e, n) && (t[n] = e[n]);
          return t;
        }).apply(this, arguments);
    };
  /*! *****************************************************************************
    Copyright (c) Microsoft Corporation.

    Permission to use, copy, modify, and/or distribute this software for any
    purpose with or without fee is hereby granted.

    THE SOFTWARE IS PROVIDED "AS IS" AND THE AUTHOR DISCLAIMS ALL WARRANTIES WITH
    REGARD TO THIS SOFTWARE INCLUDING ALL IMPLIED WARRANTIES OF MERCHANTABILITY
    AND FITNESS. IN NO EVENT SHALL THE AUTHOR BE LIABLE FOR ANY SPECIAL, DIRECT,
    INDIRECT, OR CONSEQUENTIAL DAMAGES OR ANY DAMAGES WHATSOEVER RESULTING FROM
    LOSS OF USE, DATA OR PROFITS, WHETHER IN AN ACTION OF CONTRACT, NEGLIGENCE OR
    OTHER TORTIOUS ACTION, ARISING OUT OF OR IN CONNECTION WITH THE USE OR
    PERFORMANCE OF THIS SOFTWARE.
    ***************************************************************************** */ function DE(
    t,
    e,
    i,
    s,
  ) {
    return new (i || (i = Promise))(function (n, r) {
      function a(t) {
        try {
          h(s.next(t));
        } catch (t) {
          r(t);
        }
      }
      function o(t) {
        try {
          h(s.throw(t));
        } catch (t) {
          r(t);
        }
      }
      function h(t) {
        var e;
        t.done
          ? n(t.value)
          : ((e = t.value),
            e instanceof i
              ? e
              : new i(function (t) {
                  t(e);
                })).then(a, o);
      }
      h((s = s.apply(t, e || [])).next());
    });
  }
  function FE(t, e) {
    var i,
      s,
      n,
      r,
      a = {
        label: 0,
        sent: function () {
          if (1 & n[0]) throw n[1];
          return n[1];
        },
        trys: [],
        ops: [],
      };
    return (
      (r = { next: o(0), throw: o(1), return: o(2) }),
      "function" == typeof Symbol &&
        (r[Symbol.iterator] = function () {
          return this;
        }),
      r
    );
    function o(r) {
      return function (o) {
        return (function (r) {
          if (i) throw new TypeError("Generator is already executing.");
          for (; a; )
            try {
              if (
                ((i = 1),
                s &&
                  (n =
                    2 & r[0]
                      ? s.return
                      : r[0]
                        ? s.throw || ((n = s.return) && n.call(s), 0)
                        : s.next) &&
                  !(n = n.call(s, r[1])).done)
              )
                return n;
              switch (((s = 0), n && (r = [2 & r[0], n.value]), r[0])) {
                case 0:
                case 1:
                  n = r;
                  break;
                case 4:
                  return (a.label++, { value: r[1], done: !1 });
                case 5:
                  (a.label++, (s = r[1]), (r = [0]));
                  continue;
                case 7:
                  ((r = a.ops.pop()), a.trys.pop());
                  continue;
                default:
                  if (
                    !((n = a.trys),
                    (n = n.length > 0 && n[n.length - 1]) ||
                      (6 !== r[0] && 2 !== r[0]))
                  ) {
                    a = 0;
                    continue;
                  }
                  if (3 === r[0] && (!n || (r[1] > n[0] && r[1] < n[3]))) {
                    a.label = r[1];
                    break;
                  }
                  if (6 === r[0] && a.label < n[1]) {
                    ((a.label = n[1]), (n = r));
                    break;
                  }
                  if (n && a.label < n[2]) {
                    ((a.label = n[2]), a.ops.push(r));
                    break;
                  }
                  (n[2] && a.ops.pop(), a.trys.pop());
                  continue;
              }
              r = e.call(t, a);
            } catch (t) {
              ((r = [6, t]), (s = 0));
            } finally {
              i = n = 0;
            }
          if (5 & r[0]) throw r[1];
          return { value: r[0] ? r[1] : void 0, done: !0 };
        })([r, o]);
      };
    }
  }
  function BE(t, e) {
    ((t = [t[0] >>> 16, 65535 & t[0], t[1] >>> 16, 65535 & t[1]]),
      (e = [e[0] >>> 16, 65535 & e[0], e[1] >>> 16, 65535 & e[1]]));
    var i = [0, 0, 0, 0];
    return (
      (i[3] += t[3] + e[3]),
      (i[2] += i[3] >>> 16),
      (i[3] &= 65535),
      (i[2] += t[2] + e[2]),
      (i[1] += i[2] >>> 16),
      (i[2] &= 65535),
      (i[1] += t[1] + e[1]),
      (i[0] += i[1] >>> 16),
      (i[1] &= 65535),
      (i[0] += t[0] + e[0]),
      (i[0] &= 65535),
      [(i[0] << 16) | i[1], (i[2] << 16) | i[3]]
    );
  }
  function IE(t, e) {
    ((t = [t[0] >>> 16, 65535 & t[0], t[1] >>> 16, 65535 & t[1]]),
      (e = [e[0] >>> 16, 65535 & e[0], e[1] >>> 16, 65535 & e[1]]));
    var i = [0, 0, 0, 0];
    return (
      (i[3] += t[3] * e[3]),
      (i[2] += i[3] >>> 16),
      (i[3] &= 65535),
      (i[2] += t[2] * e[3]),
      (i[1] += i[2] >>> 16),
      (i[2] &= 65535),
      (i[2] += t[3] * e[2]),
      (i[1] += i[2] >>> 16),
      (i[2] &= 65535),
      (i[1] += t[1] * e[3]),
      (i[0] += i[1] >>> 16),
      (i[1] &= 65535),
      (i[1] += t[2] * e[2]),
      (i[0] += i[1] >>> 16),
      (i[1] &= 65535),
      (i[1] += t[3] * e[1]),
      (i[0] += i[1] >>> 16),
      (i[1] &= 65535),
      (i[0] += t[0] * e[3] + t[1] * e[2] + t[2] * e[1] + t[3] * e[0]),
      (i[0] &= 65535),
      [(i[0] << 16) | i[1], (i[2] << 16) | i[3]]
    );
  }
  function NE(t, e) {
    return 32 === (e %= 64)
      ? [t[1], t[0]]
      : e < 32
        ? [(t[0] << e) | (t[1] >>> (32 - e)), (t[1] << e) | (t[0] >>> (32 - e))]
        : ((e -= 32),
          [
            (t[1] << e) | (t[0] >>> (32 - e)),
            (t[0] << e) | (t[1] >>> (32 - e)),
          ]);
  }
  function YE(t, e) {
    return 0 === (e %= 64)
      ? t
      : e < 32
        ? [(t[0] << e) | (t[1] >>> (32 - e)), t[1] << e]
        : [t[1] << (e - 32), 0];
  }
  function UE(t, e) {
    return [t[0] ^ e[0], t[1] ^ e[1]];
  }
  function XE(t) {
    return (
      (t = UE(t, [0, t[0] >>> 1])),
      (t = UE((t = IE(t, [4283543511, 3981806797])), [0, t[0] >>> 1])),
      (t = UE((t = IE(t, [3301882366, 444984403])), [0, t[0] >>> 1]))
    );
  }
  var zE = window;
  function GE(t) {
    return parseInt(t);
  }
  function VE(t) {
    return parseFloat(t);
  }
  function HE(t) {
    return t.reduce(function (t, e) {
      return t + (e ? 1 : 0);
    }, 0);
  }
  var WE = window,
    jE = navigator;
  function qE() {
    return (
      HE([
        "MSCSSMatrix" in WE,
        "msSetImmediate" in WE,
        "msIndexedDB" in WE,
        "msMaxTouchPoints" in jE,
        "msPointerEnabled" in jE,
      ]) >= 4
    );
  }
  var KE = window,
    QE = document;
  function ZE(t, e, i) {
    (function (t) {
      return t && "function" == typeof t.setValueAtTime;
    })(e) && e.setValueAtTime(i, t.currentTime);
  }
  function JE(t) {
    return new Promise(function (e, i) {
      t.oncomplete = function (t) {
        return e(t.renderedBuffer);
      };
      var s = 3,
        n = function () {
          switch ((t.startRendering(), t.state)) {
            case "running":
              setTimeout(function () {
                return i(tA("timeout"));
              }, 1e3);
              break;
            case "suspended":
              (QE.hidden || s--,
                s > 0 ? setTimeout(n, 500) : i(tA("suspended")));
          }
        };
      n();
    });
  }
  function $E(t) {
    for (var e = 0, i = 4500; i < 5e3; ++i) e += Math.abs(t[i]);
    return e;
  }
  function tA(t) {
    var e = new Error(t);
    return ((e.name = t), e);
  }
  var eA = document,
    iA = ["monospace", "sans-serif", "serif"],
    sA = [
      "sans-serif-thin",
      "ARNO PRO",
      "Agency FB",
      "Arabic Typesetting",
      "Arial Unicode MS",
      "AvantGarde Bk BT",
      "BankGothic Md BT",
      "Batang",
      "Bitstream Vera Sans Mono",
      "Calibri",
      "Century",
      "Century Gothic",
      "Clarendon",
      "EUROSTILE",
      "Franklin Gothic",
      "Futura Bk BT",
      "Futura Md BT",
      "GOTHAM",
      "Gill Sans",
      "HELV",
      "Haettenschweiler",
      "Helvetica Neue",
      "Humanst521 BT",
      "Leelawadee",
      "Letter Gothic",
      "Levenim MT",
      "Lucida Bright",
      "Lucida Sans",
      "Menlo",
      "MS Mincho",
      "MS Outlook",
      "MS Reference Specialty",
      "MS UI Gothic",
      "MT Extra",
      "MYRIAD PRO",
      "Marlett",
      "Meiryo UI",
      "Microsoft Uighur",
      "Minion Pro",
      "Monotype Corsiva",
      "PMingLiU",
      "Pristina",
      "SCRIPTINA",
      "Segoe UI Light",
      "Serifa",
      "SimHei",
      "Small Fonts",
      "Staccato222 BT",
      "TRAJAN PRO",
      "Univers CE 55 Medium",
      "Vrinda",
      "ZWAdobeF",
    ],
    nA = {
      fontStyle: "normal",
      fontWeight: "normal",
      letterSpacing: "normal",
      lineBreak: "auto",
      lineHeight: "normal",
      textTransform: "none",
      textAlign: "left",
      textDecoration: "none",
      textShadow: "none",
      whiteSpace: "normal",
      wordBreak: "normal",
      wordSpacing: "normal",
      position: "absolute",
      left: "-9999px",
      fontSize: "48px",
    };
  function rA(t) {
    return t.toDataURL();
  }
  var aA = navigator,
    oA = window;
  var hA = navigator;
  var lA = window;
  var uA = window;
  var cA = window;
  var dA = document;
  var fA = {
    osCpu: function () {
      return navigator.oscpu;
    },
    languages: function () {
      var t = [],
        e =
          hA.language ||
          hA.userLanguage ||
          hA.browserLanguage ||
          hA.systemLanguage;
      if ((void 0 !== e && t.push([e]), Array.isArray(hA.languages)))
        (HE([
          "webkitPersistentStorage" in jE,
          "webkitTemporaryStorage" in jE,
          0 === jE.vendor.indexOf("Google"),
          "webkitResolveLocalFileSystemURL" in WE,
          "BatteryManager" in WE,
          "webkitMediaStream" in WE,
          "webkitSpeechGrammar" in WE,
        ]) >= 5 &&
          HE([
            !("MediaSettingsRange" in WE),
            "RTCEncodedAudioFrame" in WE,
            "" + WE.Intl == "[object Intl]",
            "" + WE.Reflect == "[object Reflect]",
          ]) >= 3) ||
          t.push(hA.languages);
      else if ("string" == typeof hA.languages) {
        var i = hA.languages;
        i && t.push(i.split(","));
      }
      return t;
    },
    colorDepth: function () {
      return window.screen.colorDepth;
    },
    deviceMemory: function () {
      return (
        (t = VE(navigator.deviceMemory)),
        (e = void 0),
        "number" == typeof t && isNaN(t) ? e : t
      );
      var t, e;
    },
    screenResolution: function () {
      var t = [GE(lA.screen.width), GE(lA.screen.height)];
      return (t.sort().reverse(), t);
    },
    availableScreenResolution: function () {
      if (uA.screen.availWidth && uA.screen.availHeight) {
        var t = [GE(uA.screen.availWidth), GE(uA.screen.availHeight)];
        return (t.sort().reverse(), t);
      }
    },
    hardwareConcurrency: function () {
      try {
        var t = GE(navigator.hardwareConcurrency);
        return isNaN(t) ? 1 : t;
      } catch (t) {
        return 1;
      }
    },
    timezoneOffset: function () {
      var t = new Date().getFullYear();
      return Math.max(
        VE(new Date(t, 0, 1).getTimezoneOffset()),
        VE(new Date(t, 6, 1).getTimezoneOffset()),
      );
    },
    timezone: function () {
      var t;
      if (null === (t = cA.Intl) || void 0 === t ? void 0 : t.DateTimeFormat)
        return new cA.Intl.DateTimeFormat().resolvedOptions().timeZone;
    },
    sessionStorage: function () {
      try {
        return !!window.sessionStorage;
      } catch (t) {
        return !0;
      }
    },
    localStorage: function () {
      try {
        return !!window.localStorage;
      } catch (t) {
        return !0;
      }
    },
    indexedDB: function () {
      if (
        !(
          qE() ||
          (HE([
            "msWriteProfilerMark" in WE,
            "MSStream" in WE,
            "msLaunchUri" in jE,
            "msSaveBlob" in jE,
          ]) >= 3 &&
            !qE())
        )
      )
        try {
          return !!window.indexedDB;
        } catch (t) {
          return !0;
        }
    },
    openDatabase: function () {
      return !!window.openDatabase;
    },
    cpuClass: function () {
      return navigator.cpuClass;
    },
    platform: function () {
      return navigator.platform;
    },
    plugins: function () {
      if (qE()) return [];
      if (navigator.plugins) {
        for (var t = [], e = 0; e < navigator.plugins.length; ++e) {
          var i = navigator.plugins[e];
          if (i) {
            for (var s = [], n = 0; n < i.length; ++n) {
              var r = i[n];
              s.push({ type: r.type, suffixes: r.suffixes });
            }
            t.push({ name: i.name, description: i.description, mimeTypes: s });
          }
        }
        return t;
      }
    },
    canvas: function () {
      var t = (function () {
          var t = document.createElement("canvas");
          return (
            (t.width = 240),
            (t.height = 140),
            (t.style.display = "inline"),
            [t, t.getContext("2d")]
          );
        })(),
        e = t[0],
        i = t[1];
      if (
        !(function (t, e) {
          return !(!e || !t.toDataURL);
        })(e, i)
      )
        return { winding: !1, data: "" };
      (i.rect(0, 0, 10, 10), i.rect(2, 2, 6, 6));
      var s = !i.isPointInPath(5, 5, "evenodd");
      ((i.textBaseline = "alphabetic"),
        (i.fillStyle = "#f60"),
        i.fillRect(125, 1, 62, 20),
        (i.fillStyle = "#069"),
        (i.font = "11pt no-real-font-123"));
      var n = "Cwm fjordbank 😃 gly";
      return (
        i.fillText(n, 2, 15),
        (i.fillStyle = "rgba(102, 204, 0, 0.2)"),
        (i.font = "18pt Arial"),
        i.fillText(n, 4, 45),
        (i.globalCompositeOperation = "multiply"),
        (i.fillStyle = "rgb(255,0,255)"),
        i.beginPath(),
        i.arc(50, 50, 50, 0, 2 * Math.PI, !0),
        i.closePath(),
        i.fill(),
        (i.fillStyle = "rgb(0,255,255)"),
        i.beginPath(),
        i.arc(100, 50, 50, 0, 2 * Math.PI, !0),
        i.closePath(),
        i.fill(),
        (i.fillStyle = "rgb(255,255,0)"),
        i.beginPath(),
        i.arc(75, 100, 50, 0, 2 * Math.PI, !0),
        i.closePath(),
        i.fill(),
        (i.fillStyle = "rgb(255,0,255)"),
        i.arc(75, 75, 75, 0, 2 * Math.PI, !0),
        i.arc(75, 75, 25, 0, 2 * Math.PI, !0),
        i.fill("evenodd"),
        { winding: s, data: rA(e) }
      );
    },
    touchSupport: function () {
      var t,
        e = 0;
      void 0 !== aA.maxTouchPoints
        ? (e = GE(aA.maxTouchPoints))
        : void 0 !== aA.msMaxTouchPoints && (e = aA.msMaxTouchPoints);
      try {
        (document.createEvent("TouchEvent"), (t = !0));
      } catch (e) {
        t = !1;
      }
      return {
        maxTouchPoints: e,
        touchEvent: t,
        touchStart: "ontouchstart" in oA,
      };
    },
    fonts: function () {
      var t = eA.body,
        e = eA.createElement("div"),
        i = eA.createElement("div"),
        s = {},
        n = {},
        r = function () {
          var t = eA.createElement("span");
          t.textContent = "mmMwWLliI0O&1";
          for (var e = 0, i = Object.keys(nA); e < i.length; e++) {
            var s = i[e];
            t.style[s] = nA[s];
          }
          return t;
        },
        a = function (t) {
          return iA.some(function (e, i) {
            return t[i].offsetWidth !== s[e] || t[i].offsetHeight !== n[e];
          });
        },
        o = iA.map(function (t) {
          var i = r();
          return ((i.style.fontFamily = t), e.appendChild(i), i);
        });
      t.appendChild(e);
      for (var h = 0, l = iA.length; h < l; h++)
        ((s[iA[h]] = o[h].offsetWidth), (n[iA[h]] = o[h].offsetHeight));
      var u = (function () {
        for (
          var t = {},
            e = function (e) {
              t[e] = iA.map(function (t) {
                var s = (function (t, e) {
                  var i = r();
                  return ((i.style.fontFamily = "'" + t + "'," + e), i);
                })(e, t);
                return (i.appendChild(s), s);
              });
            },
            s = 0,
            n = sA;
          s < n.length;
          s++
        ) {
          e(n[s]);
        }
        return t;
      })();
      t.appendChild(i);
      for (var c = [], d = 0, f = sA.length; d < f; d++)
        a(u[sA[d]]) && c.push(sA[d]);
      return (t.removeChild(i), t.removeChild(e), c);
    },
    audio: function () {
      return DE(this, void 0, void 0, function () {
        var t, e, i, s, n, r;
        return FE(this, function (a) {
          switch (a.label) {
            case 0:
              if (!(t = KE.OfflineAudioContext || KE.webkitOfflineAudioContext))
                return [2, -2];
              if (
                HE([
                  "ApplePayError" in WE,
                  "CSSPrimitiveValue" in WE,
                  "Counter" in WE,
                  0 === jE.vendor.indexOf("Apple"),
                  "getStorageUpdates" in jE,
                  "WebKitMediaKeys" in WE,
                ]) >= 4 &&
                !(
                  HE([
                    "safari" in WE,
                    !("DeviceMotionEvent" in WE),
                    !("ongestureend" in WE),
                    !("standalone" in jE),
                  ]) >= 3
                ) &&
                !(
                  HE([
                    "DOMRectList" in WE,
                    "RTCPeerConnectionIceEvent" in WE,
                    "SVGGeometryElement" in WE,
                    "ontransitioncancel" in WE,
                  ]) >= 3
                )
              )
                return [2, -1];
              ((e = new t(1, 44100, 44100)),
                ((i = e.createOscillator()).type = "triangle"),
                ZE(e, i.frequency, 1e4),
                (s = e.createDynamicsCompressor()),
                ZE(e, s.threshold, -50),
                ZE(e, s.knee, 40),
                ZE(e, s.ratio, 12),
                ZE(e, s.reduction, -20),
                ZE(e, s.attack, 0),
                ZE(e, s.release, 0.25),
                i.connect(s),
                s.connect(e.destination),
                i.start(0),
                (a.label = 1));
            case 1:
              return (a.trys.push([1, 3, 4, 5]), [4, JE(e)]);
            case 2:
              return ((n = a.sent()), [3, 5]);
            case 3:
              if ("timeout" === (r = a.sent()).name || "suspended" === r.name)
                return [2, -3];
              throw r;
            case 4:
              return (i.disconnect(), s.disconnect(), [7]);
            case 5:
              return [2, $E(n.getChannelData(0))];
          }
        });
      });
    },
    pluginsSupport: function () {
      return void 0 !== navigator.plugins;
    },
    productSub: function () {
      return navigator.productSub;
    },
    emptyEvalLength: function () {
      return eval.toString().length;
    },
    errorFF: function () {
      try {
        throw "a";
      } catch (t) {
        try {
          return (t.toSource(), !0);
        } catch (t) {
          return !1;
        }
      }
    },
    vendor: function () {
      return navigator.vendor;
    },
    chrome: function () {
      return void 0 !== window.chrome;
    },
    cookiesEnabled: function () {
      try {
        dA.cookie = "cookietest=1";
        var t = -1 !== dA.cookie.indexOf("cookietest=");
        return (
          (dA.cookie = "cookietest=1; expires=Thu, 01-Jan-1970 00:00:01 GMT"),
          t
        );
      } catch (t) {
        return !1;
      }
    },
  };
  function pA() {
    return (function (t, e, i) {
      return DE(this, void 0, void 0, function () {
        var s, n, r, a, o, h, l, u, c;
        return FE(this, function (d) {
          switch (d.label) {
            case 0:
              ((s = Date.now()),
                (n = {}),
                (r = 0),
                (a = Object.keys(t)),
                (d.label = 1));
            case 1:
              if (!(r < a.length)) return [3, 7];
              if (
                ((o = a[r]),
                (function (t, e) {
                  for (var i = 0, s = t.length; i < s; ++i)
                    if (t[i] === e) return !0;
                  return !1;
                })(i, o))
              )
                return [3, 6];
              ((h = void 0), (d.label = 2));
            case 2:
              return (d.trys.push([2, 4, , 5]), (c = {}), [4, t[o](e)]);
            case 3:
              return ((c.value = d.sent()), (h = c), [3, 5]);
            case 4:
              return (
                (l = d.sent()),
                (h =
                  l && "object" == typeof l && "message" in l
                    ? { error: l }
                    : { error: { message: l } }),
                [3, 5]
              );
            case 5:
              ((u = Date.now()),
                (n[o] = kE(kE({}, h), { duration: u - s })),
                (s = u),
                (d.label = 6));
            case 6:
              return (r++, [3, 1]);
            case 7:
              return [2, n];
          }
        });
      });
    })(fA, void 0, []);
  }
  function gA(t) {
    return JSON.stringify(
      t,
      function (t, e) {
        return e instanceof Error
          ? kE(
              {
                name: (i = e).name,
                message: i.message,
                stack:
                  null === (s = i.stack) || void 0 === s
                    ? void 0
                    : s.split("\n"),
              },
              i,
            )
          : e;
        var i, s;
      },
      2,
    );
  }
  function mA(t) {
    return (function (t, e) {
      e = e || 0;
      var i,
        s = (t = t || "").length % 16,
        n = t.length - s,
        r = [0, e],
        a = [0, e],
        o = [0, 0],
        h = [0, 0],
        l = [2277735313, 289559509],
        u = [1291169091, 658871167];
      for (i = 0; i < n; i += 16)
        ((o = [
          (255 & t.charCodeAt(i + 4)) |
            ((255 & t.charCodeAt(i + 5)) << 8) |
            ((255 & t.charCodeAt(i + 6)) << 16) |
            ((255 & t.charCodeAt(i + 7)) << 24),
          (255 & t.charCodeAt(i)) |
            ((255 & t.charCodeAt(i + 1)) << 8) |
            ((255 & t.charCodeAt(i + 2)) << 16) |
            ((255 & t.charCodeAt(i + 3)) << 24),
        ]),
          (h = [
            (255 & t.charCodeAt(i + 12)) |
              ((255 & t.charCodeAt(i + 13)) << 8) |
              ((255 & t.charCodeAt(i + 14)) << 16) |
              ((255 & t.charCodeAt(i + 15)) << 24),
            (255 & t.charCodeAt(i + 8)) |
              ((255 & t.charCodeAt(i + 9)) << 8) |
              ((255 & t.charCodeAt(i + 10)) << 16) |
              ((255 & t.charCodeAt(i + 11)) << 24),
          ]),
          (o = NE((o = IE(o, l)), 31)),
          (r = BE((r = NE((r = UE(r, (o = IE(o, u)))), 27)), a)),
          (r = BE(IE(r, [0, 5]), [0, 1390208809])),
          (h = NE((h = IE(h, u)), 33)),
          (a = BE((a = NE((a = UE(a, (h = IE(h, l)))), 31)), r)),
          (a = BE(IE(a, [0, 5]), [0, 944331445])));
      switch (((o = [0, 0]), (h = [0, 0]), s)) {
        case 15:
          h = UE(h, YE([0, t.charCodeAt(i + 14)], 48));
        case 14:
          h = UE(h, YE([0, t.charCodeAt(i + 13)], 40));
        case 13:
          h = UE(h, YE([0, t.charCodeAt(i + 12)], 32));
        case 12:
          h = UE(h, YE([0, t.charCodeAt(i + 11)], 24));
        case 11:
          h = UE(h, YE([0, t.charCodeAt(i + 10)], 16));
        case 10:
          h = UE(h, YE([0, t.charCodeAt(i + 9)], 8));
        case 9:
          ((h = IE((h = UE(h, [0, t.charCodeAt(i + 8)])), u)),
            (a = UE(a, (h = IE((h = NE(h, 33)), l)))));
        case 8:
          o = UE(o, YE([0, t.charCodeAt(i + 7)], 56));
        case 7:
          o = UE(o, YE([0, t.charCodeAt(i + 6)], 48));
        case 6:
          o = UE(o, YE([0, t.charCodeAt(i + 5)], 40));
        case 5:
          o = UE(o, YE([0, t.charCodeAt(i + 4)], 32));
        case 4:
          o = UE(o, YE([0, t.charCodeAt(i + 3)], 24));
        case 3:
          o = UE(o, YE([0, t.charCodeAt(i + 2)], 16));
        case 2:
          o = UE(o, YE([0, t.charCodeAt(i + 1)], 8));
        case 1:
          ((o = IE((o = UE(o, [0, t.charCodeAt(i)])), l)),
            (r = UE(r, (o = IE((o = NE(o, 31)), u)))));
      }
      return (
        (r = BE((r = UE(r, [0, t.length])), (a = UE(a, [0, t.length])))),
        (a = BE(a, r)),
        (r = BE((r = XE(r)), (a = XE(a)))),
        (a = BE(a, r)),
        ("00000000" + (r[0] >>> 0).toString(16)).slice(-8) +
          ("00000000" + (r[1] >>> 0).toString(16)).slice(-8) +
          ("00000000" + (a[0] >>> 0).toString(16)).slice(-8) +
          ("00000000" + (a[1] >>> 0).toString(16)).slice(-8)
      );
    })(
      (function (t) {
        for (var e = "", i = 0, s = Object.keys(t); i < s.length; i++) {
          var n = s[i],
            r = t[n],
            a = r.error ? "error" : JSON.stringify(r.value);
          e += (e ? "|" : "") + n.replace(/([:|\\])/g, "\\$1") + ":" + a;
        }
        return e;
      })(t),
    );
  }
  var vA = (function () {
    function t() {}
    return (
      (t.prototype.get = function (t) {
        return (
          void 0 === t && (t = {}),
          DE(this, void 0, void 0, function () {
            var e, i;
            return FE(this, function (s) {
              switch (s.label) {
                case 0:
                  return [4, pA()];
                case 1:
                  return (
                    (e = s.sent()),
                    (i = (function (t) {
                      var e;
                      return {
                        components: t,
                        get visitorId() {
                          return (void 0 === e && (e = mA(this.components)), e);
                        },
                        set visitorId(t) {
                          e = t;
                        },
                      };
                    })(e)),
                    t.debug &&
                      console.log(
                        "Copy the text below to get the debug data:\n\n```\nversion: 3.0.3\nuserAgent: " +
                          navigator.userAgent +
                          "\ngetOptions: " +
                          JSON.stringify(t, void 0, 2) +
                          "\nvisitorId: " +
                          i.visitorId +
                          "\ncomponents: " +
                          gA(e) +
                          "\n```",
                      ),
                    [2, i]
                  );
              }
            });
          })
        );
      }),
      t
    );
  })();
  var yA,
    xA,
    TA = {
      load: function (t) {
        var e = (void 0 === t ? {} : t).delayFallback,
          i = void 0 === e ? 50 : e;
        return DE(this, void 0, void 0, function () {
          return FE(this, function (t) {
            switch (t.label) {
              case 0:
                return [
                  4,
                  ((e = i),
                  (s = 2 * i),
                  void 0 === s && (s = 1 / 0),
                  new Promise(function (t) {
                    zE.requestIdleCallback
                      ? zE.requestIdleCallback(
                          function () {
                            return t();
                          },
                          { timeout: s },
                        )
                      : setTimeout(t, Math.min(e, s));
                  })),
                ];
              case 1:
                return (t.sent(), [2, new vA()]);
            }
            var e, s;
          });
        });
      },
      hashComponents: mA,
      componentsToDebugString: gA,
    };
  (((yA = t.Phases || (t.Phases = {}))[(yA.Init = 0)] = "Init"),
    (yA[(yA.Place = 1)] = "Place"),
    (yA[(yA.Select = 2)] = "Select"),
    (yA[(yA.Wave = 3)] = "Wave"),
    (yA[(yA.RoundOver = 4)] = "RoundOver"),
    (yA[(yA.GameWon = 5)] = "GameWon"),
    (yA[(yA.GameLost = 6)] = "GameLost"),
    ((xA = t.DiffLevel || (t.DiffLevel = {}))[(xA.NotSelected = 0)] =
      "NotSelected"),
    (xA[(xA.Easy = 1)] = "Easy"),
    (xA[(xA.Normal = 2)] = "Normal"),
    (xA[(xA.Hard = 3)] = "Hard"),
    (xA[(xA.Extreme = 4)] = "Extreme"),
    (xA[(xA.Survival = 5)] = "Survival"));
  class wA extends Phaser.Scene {
    constructor() {
      (super("GemTD"),
        (this.gamePhase = t.Phases.Init),
        (this.placeTower = null),
        (this.towerIndex = 0),
        (this.roundTowers = []),
        (this.towers = []),
        (this.allTowers = []),
        (this.enemies = []),
        (this.creatingEnemies = !1),
        (this.selectedTower = null),
        (this.lastSelectedTower = null),
        (this.lastSelectedEnemy = null),
        (this.roundSelectImages = []),
        (this.gold = 10),
        (this.lives = 10),
        (this.timeCounter = 0),
        (this.repickNum = 0),
        (this.repickPrice = 25 * (this.repickNum + 1)),
        (this.lifeBuyNum = 0),
        (this.lifePrice = 10 + this.lifeBuyNum * this.lifeBuyNum),
        (this.specialTowers = []),
        (this.specialTowerFound = null),
        (this.chippedChance = 100),
        (this.flawedChance = 0),
        (this.normalChance = 0),
        (this.flawlessChance = 0),
        (this.perfectChance = 0),
        (this.aidedStartTowers = []),
        (this.numCombine = 0));
    }
    preload() {
      ((this.map = new bE()),
        this.initRestricted(),
        this.initSpecialTowers(),
        (this.easystar = new RE()),
        this.easystar.disableCornerCutting(),
        this.load.image("top_menu", "assets/top_menu.png"),
        this.load.image("panel", "assets/panel.png"),
        this.load.image("bgborder", "assets/bgborder.png"),
        this.load.image("bg", "assets/bg.png"),
        this.load.image("textarea", "assets/textarea.jpg"),
        this.load.image("lost", "assets/lost.png"),
        this.load.image("won", "assets/won.jpg"),
        this.load.image("cannotbuildthere", "assets/cannotbuildthere.png"),
        this.load.image("blocking", "assets/blocking.png"),
        this.load.image("restartgame", "assets/restartgame.jpg"),
        this.loadButton("easy"),
        this.loadButton("normal"),
        this.loadButton("hard"),
        this.loadButton("extreme"),
        this.loadButton("survival"),
        this.loadButton("resetgame"),
        this.loadButton("place"),
        this.loadButton("keep"),
        this.loadButton("combine"),
        this.loadButton("combinespecial"),
        this.loadButton("upgradechances"),
        this.loadButton("remove"),
        this.loadButton("upgradegem"),
        this.loadButton("downgradegem"),
        this.loadButton("repick"),
        this.loadButton("buyone"),
        this.loadButton("gemchances"),
        this.loadButton("submitscore"),
        this.loadButton("yes"),
        this.loadButton("no"),
        this.load.image("select", "assets/select.png"),
        this.load.image("roundselect", "assets/roundselect.png"),
        this.load.image("axedwarf", "assets/axedwarf.png"),
        this.load.image("axedwarf_ice", "assets/axedwarf_ice.png"),
        this.load.image("axedwarf_poison", "assets/axedwarf_poison.png"),
        this.load.image("axedwarf_icepoison", "assets/axedwarf_icepoison.png"),
        this.load.image("batman", "assets/batman.png"),
        this.load.image("batman_ice", "assets/batman_ice.png"),
        this.load.image("batman_poison", "assets/batman_poison.png"),
        this.load.image("batman_icepoison", "assets/batman_icepoison.png"),
        this.load.image(
          "projectile_amethyst",
          "assets/projectile_amethyst.png",
        ),
        this.load.image(
          "projectile_aquamarine",
          "assets/projectile_aquamarine.png",
        ),
        this.load.image("projectile_diamond", "assets/projectile_diamond.png"),
        this.load.image("projectile_emerald", "assets/projectile_emerald.png"),
        this.load.image("projectile_opal", "assets/projectile_opal.png"),
        this.load.image("projectile_ruby", "assets/projectile_ruby.png"),
        this.load.image(
          "projectile_sapphire",
          "assets/projectile_sapphire.png",
        ),
        this.load.image("projectile_topaz", "assets/projectile_topaz.png"),
        this.load.image("rock", "assets/rock.png"));
      var t = "";
      for (let e in fE)
        if (isNaN(Number(e)))
          for (let i in pE)
            if (isNaN(Number(i))) {
              if ("Rock" == e) continue;
              ((t = (t = i + e).toLowerCase()),
                this.load.image(t, "assets/" + t + ".png"));
            }
      (this.load.image("ancientbloodstone", "assets/ancientbloodstone.png"),
        this.load.image("asianjade", "assets/asianjade.png"),
        this.load.image("blackopal", "assets/blackopal.png"),
        this.load.image("bloodstar", "assets/bloodstar.png"),
        this.load.image("bloodstone", "assets/bloodstone.png"),
        this.load.image("darkemerald", "assets/darkemerald.png"),
        this.load.image("gold", "assets/gold.png"),
        this.load.image("egyptiangold", "assets/egyptiangold.png"),
        this.load.image("enchantedemerald", "assets/enchantedemerald.png"),
        this.load.image("firestar", "assets/firestar.png"),
        this.load.image("jade", "assets/jade.png"),
        this.load.image("luckyasianjade", "assets/luckyasianjade.png"),
        this.load.image("malachite", "assets/malachite.png"),
        this.load.image("mightymalachite", "assets/mightymalachite.png"),
        this.load.image("mysticblackopal", "assets/mysticblackopal.png"),
        this.load.image("paraibatourmaline", "assets/paraibatourmaline.png"),
        this.load.image(
          "paraibatourmalinefacet",
          "assets/paraibatourmalinefacet.png",
        ),
        this.load.image("pinkdiamond", "assets/pinkdiamond.png"),
        this.load.image("greatpinkdiamond", "assets/greatpinkdiamond.png"),
        this.load.image("redcrystal", "assets/redcrystal.png"),
        this.load.image("redcrystalfacet", "assets/redcrystalfacet.png"),
        this.load.image("rosequartzcrystal", "assets/rosequartzcrystal.png"),
        this.load.image("silver", "assets/silver.png"),
        this.load.image("silverknight", "assets/silverknight.png"),
        this.load.image("starruby", "assets/starruby.png"),
        this.load.image("staryellowsapphire", "assets/staryellowsapphire.png"),
        this.load.image("sterlingsilver", "assets/sterlingsilver.png"),
        this.load.image("uberstone", "assets/uberstone.png"),
        this.load.image("uranium235", "assets/uranium235.png"),
        this.load.image("uranium238", "assets/uranium238.png"),
        this.load.image("vividmalachite", "assets/vividmalachite.png"),
        this.load.image("yellowsapphire", "assets/yellowsapphire.png"),
        this.load.html("username", "assets/username.html"),
        this.load.html("email", "assets/email.html"),
        this.load.spritesheet("frostnova", "assets/frostnova.png", {
          frameWidth: 22,
          frameHeight: 22,
          endFrame: 3,
        }),
        this.load.spritesheet("flamestrike", "assets/flamestrike.png", {
          frameWidth: 22,
          frameHeight: 22,
          endFrame: 2,
        }),
        (mE.seed = Math.floor(Math.random() * Number.MAX_SAFE_INTEGER)),
        (mE.rand = new LE(mE.seed)),
        (() => {
          i(this, void 0, void 0, function* () {
            const t = yield TA.load(),
              e = yield t.get();
            mE.visitorId = e.visitorId;
          });
        })(),
        fetch(
          "https://ipgeolocation.abstractapi.com/v1/?api_key=ce1513d67442470b9a42f7ec22ee5ade",
        )
          .then((t) => t.json())
          .then((t) => {
            mE.ipAddress = t.ip_address;
          }));
    }
    create() {
      (this.add.image(0, 0, "top_menu").setOrigin(0),
        this.add.image(521, 0, "panel").setOrigin(0),
        this.add.image(0, -2, "bgborder").setOrigin(0));
      var e = this.add.image(0, 20, "bg").setOrigin(0);
      (e.setInteractive(),
        e.on("pointerup", (t) => this.mapClicked(t)),
        (this.easyButton = new TE(this, 275, 130, "easy", (e) =>
          this.diffButton(t.DiffLevel.Easy),
        )),
        (this.normalButton = new TE(this, 275, 180, "normal", (e) =>
          this.diffButton(t.DiffLevel.Normal),
        )),
        (this.hardButton = new TE(this, 275, 230, "hard", (e) =>
          this.diffButton(t.DiffLevel.Hard),
        )),
        (this.extremeButton = new TE(this, 275, 280, "extreme", (e) =>
          this.diffButton(t.DiffLevel.Extreme),
        )),
        (this.survivalButton = new TE(this, 275, 330, "survival", (e) =>
          this.diffButton(t.DiffLevel.Survival),
        )),
        (this.resetGameButton = new TE(this, 540, 40, "resetgame", () =>
          this.resetGameClicked(),
        )),
        (this.placeButton = new TE(this, 540, 85, "place", () =>
          this.placeTowerClicked(),
        )),
        (this.upgradeChancesButton = new wE(
          this,
          540,
          130,
          "upgradechances",
          () => this.upgradeChancesHoverOver(),
          () => this.upgradeChancesHoverOut(),
          () => this.upgradeChancesClicked(),
        )),
        (this.keepButton = new TE(this, 540, 440, "keep", () =>
          this.keepClicked(),
        )),
        (this.combineButton = new TE(this, 540, 485, "combine", () =>
          this.combineClicked(),
        )),
        (this.combineSpecialButton = new TE(
          this,
          540,
          395,
          "combinespecial",
          () => this.combineSpecialClicked(),
        )),
        (this.removeButton = new TE(this, 540, 485, "remove", () =>
          this.removeClicked(),
        )),
        (this.upgradeGemButton = new TE(this, 540, 485, "upgradegem", () =>
          this.upgradeGemClicked(),
        )),
        (this.downgradeGemButton = new TE(this, 540, 485, "downgradegem", () =>
          this.downgradeGemClicked(),
        )),
        (this.repickButton = new wE(
          this,
          540,
          85,
          "repick",
          () => this.repickHoverOver(),
          () => this.repickHoverOut(),
          () => this.repickClicked(),
        )),
        (this.buyoneButton = new wE(
          this,
          540,
          85,
          "buyone",
          () => this.buyoneHoverOver(),
          () => this.buyoneHoverOut(),
          () => this.buyoneClicked(),
        )),
        (this.gemChancesButton = new wE(
          this,
          540,
          130,
          "gemchances",
          () => this.gemChancesHoverOver(),
          () => this.gemChancesHoverOut(),
          () => this.gemChancesClicked(),
        )),
        (this.submitScoreButton = new TE(this, 275, 420, "submitscore", () =>
          this.submitScoreClicked(),
        )),
        (this.restartGame = this.add
          .image(300, 180, "restartgame")
          .setOrigin(0)
          .setDepth(25)),
        (this.yesResetButton = new TE(this, 325, 240, "yes", () =>
          this.yesResetClicked(),
        )),
        (this.noResetButton = new TE(this, 385, 240, "no", () =>
          this.noResetClicked(),
        )),
        this.yesResetButton.setDepth(25),
        this.noResetButton.setDepth(25),
        (this.textarea = this.add.image(530, 180, "textarea").setOrigin(0)),
        this.add.existing(this.easyButton),
        this.add.existing(this.normalButton),
        this.add.existing(this.hardButton),
        this.add.existing(this.extremeButton),
        this.add.existing(this.survivalButton),
        this.add.existing(this.resetGameButton),
        this.add.existing(this.placeButton),
        this.add.existing(this.upgradeChancesButton),
        this.add.existing(this.keepButton),
        this.add.existing(this.combineButton),
        this.add.existing(this.combineSpecialButton),
        this.add.existing(this.removeButton),
        this.add.existing(this.upgradeGemButton),
        this.add.existing(this.downgradeGemButton),
        this.add.existing(this.repickButton),
        this.add.existing(this.buyoneButton),
        this.add.existing(this.gemChancesButton),
        this.add.existing(this.submitScoreButton),
        this.add.existing(this.textarea),
        this.add.existing(this.restartGame),
        this.add.existing(this.yesResetButton),
        this.add.existing(this.noResetButton),
        (this.restartGame.visible = !1),
        (this.yesResetButton.visible = !1),
        (this.noResetButton.visible = !1),
        (this.gemChancesButton.visible = !1),
        (mE.diffLevel = t.DiffLevel.NotSelected),
        (this.selectBorder = this.add.image(0, 0, "select")),
        (this.selectBorder.visible = !1),
        (this.cannotBuildThere = this.add.image(352, 200, "cannotbuildthere")),
        (this.cannotBuildThere.visible = !1),
        (this.blocking = this.add.image(352, 200, "blocking")),
        (this.blocking.visible = !1),
        (this.waveTimer = this.time.addEvent({
          delay: 1e3,
          callback: () => this.createEnemy(),
          loop: !0,
          paused: !0,
        })),
        (this.timeTimer = this.time.addEvent({
          delay: 1e3,
          callback: () => this.updateTime(),
          loop: !0,
          paused: !0,
        })),
        (this.rangeCircle = this.add.graphics()),
        (this.rangeCircle.visible = !1),
        this.add.existing(this.rangeCircle),
        (this.proxRangeCircle = this.add.graphics()),
        (this.proxRangeCircle.visible = !1),
        this.add.existing(this.proxRangeCircle),
        (this.infoText = this.add.text(540, 185, "", {
          wordWrap: { width: 150, useAdvancedWrap: !1 },
          color: "#000",
          fontFamily: "Verdana",
          fontSize: "11px",
          fontStyle: "bold",
        })),
        (this.infoText.visible = !1),
        this.add.existing(this.infoText),
        (this.diffText = this.add.text(5, 0, "", {
          color: "#FFF",
          fontFamily: "Verdana",
          fontSize: "13px",
        })),
        this.add.existing(this.diffText),
        (this.levelText = this.add.text(100, 0, "Level: " + mE.gameLevel, {
          color: "#FFF",
          fontFamily: "Verdana",
          fontSize: "13px",
        })),
        this.add.existing(this.levelText),
        (this.livesText = this.add.text(200, 0, "Lives: " + this.lives, {
          color: "#FFF",
          fontFamily: "Verdana",
          fontSize: "13px",
        })),
        this.add.existing(this.livesText),
        (this.goldText = this.add.text(310, 0, "Gold: " + this.gold, {
          color: "#FFF",
          fontFamily: "Verdana",
          fontSize: "13px",
        })),
        this.add.existing(this.goldText),
        (this.timeText = this.add.text(440, 0, "Time: " + this.timeCounter, {
          color: "#FFF",
          fontFamily: "Verdana",
          fontSize: "13px",
        })),
        this.add.existing(this.timeText),
        (this.scoreText = this.add.text(550, 0, "Score: " + mE.score, {
          color: "#FFF",
          fontFamily: "Verdana",
          fontSize: "13px",
        })),
        this.add.existing(this.scoreText),
        (this.versionText = this.add.text(300, 390, "Version: 0.6.2", {
          color: "#000",
          fontFamily: "Verdana",
          fontSize: "13px",
        })),
        this.add.existing(this.versionText));
      var i = {
        key: "frostnovaanim",
        frames: this.anims.generateFrameNumbers("frostnova", {
          start: 0,
          end: 3,
          first: 0,
        }),
        frameRate: 10,
        repeat: -1,
      };
      this.anims.create(i);
      var s = {
        key: "flamestrikeanim",
        frames: this.anims.generateFrameNumbers("flamestrike", {
          start: 0,
          end: 2,
          first: 0,
        }),
        frameRate: 5,
        repeat: -1,
      };
      (this.anims.create(s),
        uE.on("damage", (t) => this.enemyDamaged(t), this),
        uE.on("killed", (t) => this.processRemoveEnemy(t, !0), this),
        uE.on("towerClicked", (t) => this.towerClicked(t), this),
        uE.on("enemyClicked", (t) => this.enemyClicked(t), this),
        this.hideButtons(),
        (this.keyR = this.input.keyboard.addKey("r")),
        this.keyR.on("down", () => this.removeClicked()),
        this.time.addEvent({
          delay: 3e3,
          callback: () => this.sendInitialData(),
        }));
    }
    update(e, i) {
      if (this.gamePhase == t.Phases.Wave) {
        for (var s in this.enemies) {
          (((c = this.enemies[s]).auraSpeedPenaltyValue = 0),
            (c.auraArmorPenaltyValue = 0));
        }
        for (var n in this.towers) {
          var r = this.towers[n],
            a = new Array();
          for (var o in r.targets) {
            var h = r.targets[o];
            if (h.isActive)
              SE.checkCollision(
                { x: r.x, y: r.y },
                r.calculateRange(),
                { x: h.x, y: h.y },
                1,
              ) || a.push(h);
            else a.push(h);
          }
          for (var l in a) {
            var u = a[l];
            r.targets = r.targets.filter((t) => t.id != u.id);
          }
          for (var s in this.enemies) {
            if (
              (c = this.enemies[s]).isActive &&
              (!mE.flyingLevel || r.attacksFlying) &&
              (mE.flyingLevel || r.attacksGround)
            ) {
              if (r.targets.length < r.multiTargets)
                if (
                  SE.checkCollision(
                    { x: r.x, y: r.y },
                    r.calculateRange(),
                    { x: c.x, y: c.y },
                    1,
                  )
                ) {
                  0 == r.targets.filter((t) => t.id == c.id).length &&
                    r.targets.push(c);
                }
              ((!mE.flyingLevel && r.proxAuraGround) ||
                (mE.flyingLevel && r.proxAuraFlying)) &&
                (this.checkProximitySpeedAura(r, c),
                this.checkProximityArmorAura(r, c));
            }
          }
          r.update(e, i);
        }
        for (var s in this.enemies) {
          var c;
          if ((c = this.enemies[s]).isActive)
            (SE.checkCollision(
              { x: c.x, y: c.y },
              1,
              { x: c.currentDest.x, y: c.currentDest.y },
              1,
            ) &&
              (c.pathIndex < c.path.length
                ? ((c.currentDest = {
                    x: c.path[c.pathIndex].x * rE + 7,
                    y: c.path[c.pathIndex].y * rE + aE,
                  }),
                  (c.pathIndex += 1))
                : this.processRemoveEnemy(c, !1)),
              c.updatePosition(i),
              c.updateModifiers(i));
        }
      }
    }
    pointerMove(e) {
      var i, s;
      this.gamePhase == t.Phases.Place &&
        (e.x > 523 || e.y < 17 || e.y > 540
          ? (this.placeTower.visible = !1)
          : ((this.placeTower.visible = !0),
            (i = e.x > 511 ? 507 : Math.trunc((e.x - 5) / rE) * rE + rE),
            (s =
              e.y < 13
                ? 20
                : e.y > 527
                  ? 527
                  : Math.trunc((e.y - aE - 5) / rE) * rE + rE + aE),
            (this.placeTower.x = i),
            (this.placeTower.y = s)));
    }
    mapClicked(e) {
      return i(this, void 0, void 0, function* () {
        if (this.gamePhase == t.Phases.Place) {
          var i = Math.trunc((e.x - 5) / rE),
            s = Math.trunc((e.y - aE - 5) / rE);
          if (0 == this.checkTowerLocation(i, s)) {
            if (
              (this.map.setBlocked(i, s),
              this.map.setBlocked(i, s + 1),
              this.map.setBlocked(i + 1, s),
              this.map.setBlocked(i + 1, s + 1),
              yield this.findPath(!1))
            ) {
              var n = i * rE + rE,
                r = s * rE + rE + aE,
                a = new xE({ scene: this, x: n, y: r });
              if (
                ((a.id = this.towerIndex++),
                (a.tileX = i),
                (a.tileY = s),
                a.randomTower(),
                this.createRoundSelectImage(n, r),
                this.roundTowers.push(a),
                this.allTowers.push(a),
                1 == mE.gameLevel && this.aidedStartTowers.length > 0)
              ) {
                let t = mE.rand.nextInt(0, this.aidedStartTowers.length - 1),
                  e = this.aidedStartTowers[t];
                (a.changeTowerBaseType(e), this.aidedStartTowers.splice(t, 1));
              }
              ((this.selectedTower = a), this.setSelectedTower());
              let e = {
                seed: mE.seed,
                id: a.id,
                name: a.towerName,
                x: n,
                y: r,
              };
              if (
                (this.sendRequest("tower", e), 5 == this.roundTowers.length)
              ) {
                for (var o in ((this.gamePhase = t.Phases.Select),
                this.setButtons(),
                this.roundTowers)) {
                  this.roundTowers[o].addClick();
                }
                this.placeTower.destroy();
              }
              this.add.existing(a);
            } else (this.showErrorMsg("blocking"), this.reopenTile(i, s));
          } else this.showErrorMsg("cannotbuildthere");
        }
      });
    }
    towerClicked(t) {
      ((this.selectedTower = t),
        this.setSelectedTower(),
        this.keyR.isDown && this.selectedTower.towerType == dE.Rock
          ? this.processRemoveTower()
          : this.setButtons());
    }
    setSelectedTower() {
      (this.selectBorder.setVisible(!0),
        (this.selectBorder.x = this.selectedTower.x),
        (this.selectBorder.y = this.selectedTower.y),
        this.updateInfoText(this.selectedTower.getInfoText()),
        this.drawRangeCircle(this.selectedTower),
        null != this.lastSelectedTower &&
          (this.lastSelectedTower.activeInfo = !1),
        (this.selectedTower.activeInfo = !0),
        (this.lastSelectedTower = this.selectedTower));
    }
    placeTowerClicked() {
      this.gamePhase == t.Phases.RoundOver && this.processPlaceTower();
    }
    processPlaceTower() {
      ((this.gamePhase = t.Phases.Place),
        (this.placeTower = new xE({ scene: this, x: 0, y: 0 })),
        (this.placeTower.visible = !1),
        this.add.existing(this.placeTower),
        this.input.on("pointermove", (t) => this.pointerMove(t)),
        this.setButtons());
    }
    processRemoveTower() {
      let t = this.selectedTower.tileX,
        e = this.selectedTower.tileY;
      ((this.towers = this.towers.filter((t) => t.id != this.selectedTower.id)),
        this.selectedTower.destroy(),
        this.reopenTile(t, e),
        (this.selectBorder.visible = !1));
      let i = {
        seed: mE.seed,
        action: "remove",
        data: "",
        target: this.selectedTower.id,
        level: mE.gameLevel,
        time: this.timeCounter,
      };
      this.sendRequest("action", i);
    }
    processRemoveEnemy(e, i) {
      if (
        ((e.visible = !1),
        (e.isActive = !1),
        null != this.lastSelectedTower &&
          this.lastSelectedTower.activeInfo &&
          (this.infoText.text = this.lastSelectedTower.getInfoText()),
        i)
      )
        (this.updateGold(e.goldValue),
          this.updateScore(1),
          this.isRoundOver() && this.hasWon()
            ? this.processGameOver(t.Phases.GameWon)
            : this.isRoundOver() &&
              0 == this.creatingEnemies &&
              this.processResetRound());
      else {
        let e = 1;
        (this.updateLives(-1 * e),
          this.lives <= 0 && this.gamePhase != t.Phases.GameLost
            ? this.processGameOver(t.Phases.GameLost)
            : this.isRoundOver() &&
              0 == this.creatingEnemies &&
              this.processResetRound());
      }
    }
    processGameOver(e) {
      ((this.gamePhase = e),
        (this.timeTimer.paused = !0),
        this.setButtons(),
        this.gamePhase == t.Phases.GameLost
          ? (this.lostImage = this.add.image(202, 55, "lost").setOrigin(0))
          : (this.wonImage = this.add.image(202, 55, "won").setOrigin(0)),
        (this.gameOverScoreText = this.add.text(
          225,
          325,
          "Score:   " + mE.score,
          {
            color: "#000",
            fontFamily: "Verdana",
            fontSize: "16px",
            fontStyle: "bold",
          },
        )),
        this.add.existing(this.gameOverScoreText),
        (this.gameOverNameText = this.add.text(225, 355, "Name: ", {
          color: "#000",
          fontFamily: "Verdana",
          fontSize: "16px",
          fontStyle: "bold",
        })),
        this.add.existing(this.gameOverNameText),
        (this.gameOverEmailText = this.add.text(225, 385, "Email: ", {
          color: "#000",
          fontFamily: "Verdana",
          fontSize: "16px",
          fontStyle: "bold",
        })),
        this.add.existing(this.gameOverEmailText),
        (this.submitScoreButton.visible = !0),
        this.submitScoreButton.setDepth(10),
        (this.usernameField = this.add
          .dom(425, 365)
          .createFromCache("username")),
        (this.emailField = this.add.dom(425, 395).createFromCache("email")),
        this.add.existing(this.usernameField),
        this.add.existing(this.emailField));
    }
    submitScoreClicked() {
      let e = document.getElementById("username").value,
        i = document.getElementById("email").value,
        s = {
          seed: mE.seed,
          name: e,
          email: i,
          score: mE.score,
          level: mE.gameLevel,
          diff: t.DiffLevel[mE.diffLevel],
          gold: Math.floor(this.gold),
          time: this.timeCounter,
          version: hE,
        };
      (this.sendRequest("highscore", s), this.resetGame());
    }
    processResetRound() {
      ((this.gamePhase = t.Phases.RoundOver),
        (this.roundTowers.length = 0),
        this.updateScore(mE.gameLevel * this.getDiffScoreMultiplier()),
        (mE.gameLevel += 1),
        (this.levelText.text = "Level: " + mE.gameLevel),
        this.updateGold(5 + 2 * mE.gameLevel),
        (this.timeTimer.paused = !0),
        this.setButtons());
    }
    isRoundOver() {
      var t = !0;
      for (var e in this.enemies) {
        this.enemies[e].isActive && (t = !1);
      }
      return t;
    }
    keepClicked() {
      for (var t in this.roundTowers) {
        var e = this.roundTowers[t];
        this.selectedTower != e
          ? e.changeTower(dE.Rock, pE.Chipped)
          : this.towers.push(e);
      }
      (this.setSelectedTower(), this.setButtons());
      let i = {
        seed: mE.seed,
        action: "keep",
        data: this.selectedTower.towerName,
        target: this.selectedTower.id,
        level: mE.gameLevel,
        time: this.timeCounter,
      };
      (this.sendRequest("action", i), this.processWave());
    }
    combineClicked() {
      for (var t in this.roundTowers) {
        var e = this.roundTowers[t];
        this.selectedTower != e
          ? e.changeTower(dE.Rock, pE.Chipped)
          : this.towers.push(e);
      }
      (this.numCombine >= 4
        ? this.selectedTower.towerQuality == pE.Perfect
          ? this.selectedTower.changeTower(
              dE.UberStone,
              this.selectedTower.towerQuality,
            )
          : (this.selectedTower.increaseQuality(),
            this.selectedTower.increaseQuality(),
            this.selectedTower.changeTower(
              this.selectedTower.towerType,
              this.selectedTower.towerQuality,
            ))
        : (this.selectedTower.increaseQuality(),
          this.selectedTower.changeTower(
            this.selectedTower.towerType,
            this.selectedTower.towerQuality,
          )),
        this.setSelectedTower(),
        this.setButtons());
      let i = {
        seed: mE.seed,
        action: "combine",
        data: this.selectedTower.towerName,
        target: this.selectedTower.id,
        level: mE.gameLevel,
        time: this.timeCounter,
      };
      (this.sendRequest("action", i), this.processWave());
    }
    combineSpecialClicked() {
      if (this.gamePhase == t.Phases.Select) {
        for (var e in this.roundTowers) {
          var i = this.roundTowers[e];
          this.selectedTower != i
            ? i.changeTower(dE.Rock, pE.Chipped)
            : this.towers.push(i);
        }
        (this.selectedTower.changeTower(
          this.specialTowerFound.towerType,
          pE.Chipped,
        ),
          this.setSelectedTower(),
          this.setButtons());
        let t = {
          seed: mE.seed,
          action: "combinespecialround",
          data: this.selectedTower.towerName,
          target: this.selectedTower.id,
          level: mE.gameLevel,
          time: this.timeCounter,
        };
        (this.sendRequest("action", t), this.processWave());
      } else {
        for (var s in this.filledTowers) {
          var n = this.filledTowers[s];
          (this.selectedTower != n && n.changeTower(dE.Rock, pE.Chipped),
            this.selectedTower.changeTower(
              this.specialTowerFound.towerType,
              pE.Chipped,
            ));
        }
        (this.checkAuras(), this.setSelectedTower(), this.setButtons());
        let t = {
          seed: mE.seed,
          action: "combinespecialplaced",
          data: this.selectedTower.towerName,
          target: this.selectedTower.id,
          level: mE.gameLevel,
          time: this.timeCounter,
        };
        this.sendRequest("action", t);
      }
    }
    removeClicked() {
      null != this.selectedTower &&
        this.selectedTower.towerType == dE.Rock &&
        this.processRemoveTower();
    }
    upgradeGemClicked() {
      if (
        null != this.selectedTower &&
        this.selectedTower.upgradesTo != dE.Rock &&
        this.gold >= this.selectedTower.upgradeCost
      ) {
        (this.updateGold(-1 * this.selectedTower.upgradeCost),
          this.selectedTower.changeTower(
            this.selectedTower.upgradesTo,
            pE.Perfect,
          ),
          this.checkAuras(),
          this.setSelectedTower(),
          this.setButtons());
        let t = {
          seed: mE.seed,
          action: "upgradegem",
          data: this.selectedTower.towerName,
          target: this.selectedTower.id,
          level: mE.gameLevel,
          time: this.timeCounter,
        };
        this.sendRequest("action", t);
      }
    }
    checkUpgradeable() {
      return (
        null != this.selectedTower && this.selectedTower.upgradesTo != dE.Rock
      );
    }
    downgradeGemClicked() {
      if (null != this.selectedTower) {
        (this.selectedTower.decreaseQuality(),
          this.selectedTower.changeTower(
            this.selectedTower.towerType,
            this.selectedTower.towerQuality,
          ),
          (this.selectedTower.downgraded = !0),
          this.checkAuras(),
          this.setSelectedTower(),
          this.setButtons());
        let t = {
          seed: mE.seed,
          action: "downgradegem",
          data: this.selectedTower.towerName,
          target: this.selectedTower.id,
          level: mE.gameLevel,
          time: this.timeCounter,
        };
        this.sendRequest("action", t);
      }
    }
    checkDowngradeable() {
      return !(
        null == this.selectedTower ||
        !this.containsTower(this.selectedTower, this.roundTowers) ||
        this.selectedTower.towerType != dE.Standard ||
        this.selectedTower.downgraded ||
        this.selectedTower.towerQuality == pE.Chipped
      );
    }
    repickHoverOver() {
      var t = `Trade gold to repick all 5 gems\n\nPrice: ${this.repickPrice} \n\nThe repick price increases each time it is used.`;
      this.updateInfoText(t);
    }
    repickHoverOut() {
      this.updateInfoText("");
    }
    repickClicked() {
      if (this.gold >= this.repickPrice) {
        for (var t in this.roundTowers) {
          var e = this.roundTowers[t];
          (this.reopenTile(e.tileX, e.tileY), e.destroy());
        }
        ((this.roundTowers.length = 0),
          this.processPlaceTower(),
          this.removeRoundSelectImages(),
          (this.rangeCircle.visible = !1),
          (this.selectBorder.visible = !1),
          this.updateGold(-1 * this.repickPrice),
          (this.repickNum += 1),
          (this.repickPrice = 25 * (this.repickNum + 1)));
        let i = {
          seed: mE.seed,
          action: "repick",
          data: "",
          target: -1,
          level: mE.gameLevel,
          time: this.timeCounter,
        };
        this.sendRequest("action", i);
      }
    }
    buyoneHoverOver() {
      let t = `\nBuy one life for ${this.lifePrice} gold. \n\nMaximum 50 lives.`;
      this.updateInfoText(t);
    }
    buyoneHoverOut() {
      this.updateInfoText("");
    }
    buyoneClicked() {
      if (this.gold >= this.lifePrice && this.lives < 50) {
        (this.updateLives(1),
          this.updateGold(-1 * this.lifePrice),
          (this.lifeBuyNum += 1),
          (this.lifePrice = 10 + this.lifeBuyNum * this.lifeBuyNum));
        let t = `\nBuy one life for ${this.lifePrice} gold. \n\nMaximum 50 lives.`;
        this.updateInfoText(t);
        let e = {
          seed: mE.seed,
          action: "buyonelife",
          data: "",
          target: -1,
          level: mE.gameLevel,
          time: this.timeCounter,
        };
        this.sendRequest("action", e);
      }
    }
    processWave() {
      ((this.gamePhase = t.Phases.Wave),
        this.setButtons(),
        this.checkAuras(),
        this.setSelectedTower(),
        this.removeRoundSelectImages(),
        this.loadWave());
    }
    loadWave() {
      return i(this, void 0, void 0, function* () {
        for (var t in this.enemies) {
          this.enemies[t].destroy();
        }
        ((this.enemies.length = 0),
          (this.enemyIndex = 0),
          (this.creatingEnemies = !0),
          (mE.flyingLevel = mE.gameLevel % 4 == 0),
          (this.path = yield this.findPath(mE.flyingLevel)),
          (this.waveTimer.paused = !1),
          (this.timeTimer.paused = !1));
      });
    }
    createEnemy() {
      return i(this, void 0, void 0, function* () {
        var t = new gE({ scene: this, x: 0, y: 72 });
        ((t.id = this.enemyIndex),
          (t.path = yield this.path),
          this.enemies.push(t),
          this.add.existing(t),
          (this.enemyIndex += 1),
          10 == this.enemyIndex &&
            ((this.creatingEnemies = !1), (this.waveTimer.paused = !0)));
      });
    }
    enemyClicked(t) {
      (this.updateInfoText(t.getInfoText()),
        (t.activeInfo = !0),
        (this.lastSelectedEnemy = t));
    }
    enemyDamaged(t) {
      this.infoText.text = t.getInfoText();
    }
    checkTowerLocation(t, e) {
      let i = this.map.getTile(t, e),
        s = this.map.getTile(t + 1, e),
        n = this.map.getTile(t, e + 1),
        r = this.map.getTile(t + 1, e + 1);
      return 0 == i && 0 == s && 0 == n && 0 == r
        ? 0
        : 1 == i || 1 == s || 1 == n || 1 == r
          ? 1
          : 2;
    }
    findPath(t) {
      return i(this, void 0, void 0, function* () {
        var e = [],
          i = [];
        if (
          (i.push({ x: 0, y: 4 }),
          i.push({ x: 8, y: 4 }),
          i.push({ x: 7, y: 22 }),
          i.push({ x: 32, y: 22 }),
          i.push({ x: 32, y: 4 }),
          i.push({ x: 19, y: 4 }),
          i.push({ x: 19, y: 34 }),
          i.push({ x: 39, y: 34 }),
          t)
        )
          return i;
        for (var s = i[0], n = 1; n < i.length; ) {
          let t = i[n];
          var r = this.map.getMap();
          (this.easystar.setGrid(r), this.easystar.setAcceptableTiles([0]));
          let a = yield this.findPathASync(s.x, s.y, t.x, t.y);
          if (null == a) return !1;
          if (0 == a.length) return [];
          ((e = e.concat(a)), (s = t), (n += 1));
        }
        return e;
      });
    }
    findPathPromise(t, e, i, s) {
      return new Promise((n) => {
        this.easystar.findPath(t, e, i, s, (t) => n(t));
      });
    }
    findPathASync(t, e, s, n) {
      return i(this, void 0, void 0, function* () {
        let i = this.findPathPromise(t, e, s, n);
        return (this.easystar.calculate(), yield i);
      });
    }
    checkCombine() {
      if (((this.numCombine = 0), this.selectedTower.towerType != dE.Standard))
        return !1;
      for (var t in this.roundTowers) {
        var e = this.roundTowers[t];
        this.selectedTower.id != e.id &&
          this.selectedTower.towerQuality == e.towerQuality &&
          this.selectedTower.towerBaseType == e.towerBaseType &&
          (this.numCombine += 1);
      }
      return this.numCombine > 0;
    }
    checkCombineSpecialRound() {
      for (var t in this.specialTowers) {
        var e = this.specialTowers[t],
          i = [...e.req],
          s = [];
        for (var n in this.roundTowers) {
          for (var r = this.roundTowers[n], a = -1, o = 0; o < i.length; o++) {
            var h = i[o];
            if (r.towerQuality == h.quality && r.towerBaseType == h.type) {
              a = o;
              break;
            }
          }
          -1 != a && (i.splice(a, 1), s.push(r));
        }
        if (0 == i.length) {
          if (this.containsTower(this.selectedTower, s))
            return ((this.specialTowerFound = e), !0);
          if (this.containsTowerType(this.selectedTower, s))
            return (
              (s = this.replaceMatchingTowerType(this.selectedTower, s)),
              (this.specialTowerFound = e),
              !0
            );
        }
      }
      return !1;
    }
    checkCombineSpecialPlaced() {
      if (null != this.selectedTower) {
        if (this.selectedTower.towerType != dE.Standard) return !1;
        for (var t in this.specialTowers) {
          var e = this.specialTowers[t],
            i = [...e.req];
          for (var s in ((this.filledTowers = []), this.towers)) {
            var n = this.towers[s];
            if (n.towerType == dE.Standard) {
              for (var r = -1, a = 0; a < i.length; a++) {
                var o = i[a];
                if (n.towerQuality == o.quality && n.towerBaseType == o.type) {
                  r = a;
                  break;
                }
              }
              -1 != r && (i.splice(r, 1), this.filledTowers.push(n));
            }
          }
          if (0 == i.length) {
            if (this.containsTower(this.selectedTower, this.filledTowers))
              return ((this.specialTowerFound = e), !0);
            if (this.containsTowerType(this.selectedTower, this.filledTowers))
              return (
                (this.filledTowers = this.replaceMatchingTowerType(
                  this.selectedTower,
                  this.filledTowers,
                )),
                (this.specialTowerFound = e),
                !0
              );
          }
        }
      }
      return !1;
    }
    checkAuras() {
      for (var t in this.towers) {
        var e = this.towers[t];
        for (var i in ((e.speedAuraOpalModifier = 0),
        (e.damageAuraSpecialModifier = 0),
        this.towers)) {
          var s = this.towers[i];
          if (s.bonusAura) {
            if (s.speedAuraOpalValue > 0)
              SE.checkCollision(
                { x: s.x, y: s.y },
                s.speedAuraOpalRange,
                { x: e.x, y: e.y },
                1,
              ) &&
                s.speedAuraOpalValue > e.speedAuraOpalModifier &&
                (e.speedAuraOpalModifier = s.speedAuraOpalValue);
            if (s.damageAuraSpecialValue > 0)
              SE.checkCollision(
                { x: s.x, y: s.y },
                s.damageAuraSpecialRange,
                { x: e.x, y: e.y },
                1,
              ) &&
                s.damageAuraSpecialValue > e.damageAuraSpecialValue &&
                (e.damageAuraSpecialModifier = s.damageAuraSpecialValue);
          }
        }
      }
    }
    upgradeChancesHoverOver() {
      this.updateInfoText(this.getUpgradeChancesText());
    }
    upgradeChancesHoverOut() {}
    upgradeChancesClicked() {
      if (this.getUpgradeChanceCost() <= this.gold) {
        (this.updateGold(-1 * this.getUpgradeChanceCost()),
          mE.qualityLevel < 8 && (mE.qualityLevel += 1),
          8 == mE.qualityLevel &&
            ((this.upgradeChancesButton.visible = !1),
            (this.gemChancesButton.visible = !0)),
          this.setUpgradeChanceCost(),
          this.updateInfoText(this.getUpgradeChancesText()));
        let t = {
          seed: mE.seed,
          action: "upgradechances",
          data: "",
          target: -1,
          level: mE.gameLevel,
          time: this.timeCounter,
        };
        this.sendRequest("action", t);
      }
    }
    gemChancesHoverOver() {
      this.updateInfoText(this.getUpgradeChancesText());
    }
    gemChancesHoverOut() {}
    gemChancesClicked() {}
    getUpgradeChancesText() {
      return mE.qualityLevel < 8
        ? `Increases the chance to get better gems\n\n\nChipped: ${this.chippedChance}%\nFlawed: ${this.flawedChance}%\nNormal: ${this.normalChance}%\nFlawless: ${this.flawlessChance}%\nPerfect: ${this.perfectChance}%\n\n\nCost to Upgrade: ${this.getUpgradeChanceCost()}`
        : `Maximum gem chances reached\n\n\nChipped: ${this.chippedChance}%\nFlawed: ${this.flawedChance}%\nNormal: ${this.normalChance}%\nFlawless: ${this.flawlessChance}%\nPerfect: ${this.perfectChance}%`;
    }
    resetGameClicked() {
      (this.placeTower && this.placeTower.destroy(),
        (this.restartGame.visible = !0),
        (this.yesResetButton.visible = !0),
        (this.noResetButton.visible = !0),
        (this.upgradeChancesButton.visible = !0));
    }
    yesResetClicked() {
      ((this.restartGame.visible = !1),
        (this.yesResetButton.visible = !1),
        (this.noResetButton.visible = !1),
        this.resetGame());
    }
    noResetClicked() {
      ((this.restartGame.visible = !1),
        (this.yesResetButton.visible = !1),
        (this.noResetButton.visible = !1));
    }
    initRestricted() {
      (this.map.setRestrictedTile(0, 4),
        this.map.setRestrictedTile(5, 4),
        this.map.setRestrictedTile(7, 4),
        this.map.setRestrictedTile(9, 4),
        this.map.setRestrictedTile(7, 6),
        this.map.setRestrictedTile(7, 19),
        this.map.setRestrictedTile(7, 21),
        this.map.setRestrictedTile(7, 23),
        this.map.setRestrictedTile(9, 21),
        this.map.setRestrictedTile(29, 21),
        this.map.setRestrictedTile(31, 19),
        this.map.setRestrictedTile(31, 21),
        this.map.setRestrictedTile(31, 23),
        this.map.setRestrictedTile(29, 4),
        this.map.setRestrictedTile(31, 4),
        this.map.setRestrictedTile(33, 4),
        this.map.setRestrictedTile(31, 6),
        this.map.setRestrictedTile(17, 4),
        this.map.setRestrictedTile(19, 4),
        this.map.setRestrictedTile(21, 4),
        this.map.setRestrictedTile(19, 6),
        this.map.setRestrictedTile(17, 33),
        this.map.setRestrictedTile(19, 33),
        this.map.setRestrictedTile(21, 33),
        this.map.setRestrictedTile(19, 31),
        this.map.setRestrictedTile(38, 33));
    }
    setButtons() {
      (this.hideButtons(),
        this.gamePhase == t.Phases.RoundOver
          ? ((this.placeButton.visible = !0),
            this.checkUpgradeable() && (this.upgradeGemButton.visible = !0),
            this.selectedTower.towerType == dE.Rock &&
              (this.removeButton.visible = !0),
            this.checkCombineSpecialPlaced() &&
              (this.combineSpecialButton.visible = !0))
          : this.gamePhase == t.Phases.Place
            ? (this.checkUpgradeable() && (this.upgradeGemButton.visible = !0),
              null != this.selectedTower &&
                this.selectedTower.towerType == dE.Rock &&
                (this.removeButton.visible = !0))
            : this.gamePhase == t.Phases.Select
              ? (this.containsTower(this.selectedTower, this.roundTowers) &&
                  ((this.keepButton.visible = !0),
                  this.checkCombine() && (this.combineButton.visible = !0),
                  this.checkCombineSpecialRound() &&
                    (this.combineSpecialButton.visible = !0)),
                this.checkUpgradeable() && (this.upgradeGemButton.visible = !0),
                this.selectedTower.towerType == dE.Rock &&
                  (this.removeButton.visible = !0),
                (this.repickButton.visible = !0))
              : this.gamePhase == t.Phases.Wave
                ? (this.checkCombineSpecialPlaced() &&
                    (this.combineSpecialButton.visible = !0),
                  this.checkUpgradeable() &&
                    (this.upgradeGemButton.visible = !0),
                  this.checkDowngradeable() &&
                    (this.downgradeGemButton.visible = !0),
                  this.selectedTower.towerType == dE.Rock &&
                    (this.removeButton.visible = !0),
                  (this.buyoneButton.visible = !0))
                : (this.gamePhase != t.Phases.GameLost &&
                    this.gamePhase != t.Phases.GameWon) ||
                  ((this.upgradeChancesButton.visible = !1),
                  (this.submitScoreButton.visible = !0)));
    }
    loadButton(t) {
      (this.load.image(t + "1", "assets/" + t + "1.jpg"),
        this.load.image(t + "2", "assets/" + t + "2.jpg"),
        this.load.image(t + "3", "assets/" + t + "3.jpg"));
    }
    diffButton(e) {
      ((mE.diffLevel = e),
        (this.diffText.text = t.DiffLevel[mE.diffLevel]),
        mE.diffLevel == t.DiffLevel.Easy
          ? (mE.armorLevel = -5)
          : mE.diffLevel == t.DiffLevel.Normal
            ? (mE.armorLevel = 0)
            : mE.diffLevel == t.DiffLevel.Hard
              ? (mE.armorLevel = 8)
              : mE.diffLevel == t.DiffLevel.Extreme
                ? ((mE.armorLevel = 12), this.setAidedStart())
                : mE.diffLevel == t.DiffLevel.Survival &&
                  ((mE.armorLevel = 16), this.setAidedStart()),
        this.hideDiffButtons(),
        this.processPlaceTower());
    }
    setAidedStart() {
      ((this.aidedStartNum = mE.rand.nextInt(0, 1)),
        (this.aidedStartTowers = []),
        0 == this.aidedStartNum
          ? (this.aidedStartTowers.push(fE.Diamond),
            this.aidedStartTowers.push(fE.Sapphire),
            this.aidedStartTowers.push(fE.Topaz))
          : (this.aidedStartTowers.push(fE.Aquamarine),
            this.aidedStartTowers.push(fE.Emerald),
            this.aidedStartTowers.push(fE.Opal)));
    }
    createRoundSelectImage(t, e) {
      var i = this.add.image(t, e, "roundselect");
      this.roundSelectImages.push(i);
    }
    removeRoundSelectImages() {
      for (var t in this.roundSelectImages) {
        this.roundSelectImages[t].destroy();
      }
      this.roundSelectImages.length = 0;
    }
    hideDiffButtons() {
      ((this.easyButton.visible = !1),
        (this.normalButton.visible = !1),
        (this.hardButton.visible = !1),
        (this.extremeButton.visible = !1),
        (this.survivalButton.visible = !1),
        (this.versionText.visible = !1));
    }
    hideButtons() {
      ((this.placeButton.visible = !1),
        (this.keepButton.visible = !1),
        (this.combineButton.visible = !1),
        (this.combineSpecialButton.visible = !1),
        (this.removeButton.visible = !1),
        (this.upgradeGemButton.visible = !1),
        (this.downgradeGemButton.visible = !1),
        (this.repickButton.visible = !1),
        (this.buyoneButton.visible = !1),
        (this.submitScoreButton.visible = !1));
    }
    showErrorMsg(t) {
      ("blocking" == t
        ? (this.blocking.visible = !0)
        : (this.cannotBuildThere.visible = !0),
        (null == this.errorMsgTimer ||
          1 == this.errorMsgTimer.getOverallProgress()) &&
          (this.errorMsgTimer = this.time.addEvent({
            delay: 2e3,
            callback: () => this.hideErrorMsg(),
          })));
    }
    hideErrorMsg() {
      ((this.cannotBuildThere.visible = !1), (this.blocking.visible = !1));
    }
    containsTower(t, e) {
      for (var i in e) {
        var s = e[i];
        if (t.id == s.id) return !0;
      }
      return !1;
    }
    containsTowerType(t, e) {
      for (var i in e) {
        var s = e[i];
        if (
          t.towerQuality == s.towerQuality &&
          t.towerBaseType == s.towerBaseType
        )
          return !0;
      }
      return !1;
    }
    replaceMatchingTowerType(t, e) {
      for (var i, s = 0; s < e.length; s++) {
        var n = e[s];
        if (n.towerQuality == n.quality && n.towerBaseType == n.type) {
          i = s;
          break;
        }
      }
      return (e.splice(i, 1), e.push(t), e);
    }
    drawRangeCircle(t) {
      (this.rangeCircle.clear(),
        this.proxRangeCircle.clear(),
        this.rangeCircle.lineStyle(1, 2463191),
        this.rangeCircle.strokeCircle(t.x, t.y, t.calculateRange()),
        (this.rangeCircle.visible = !0));
      var e,
        i = !1;
      (t.proxAuraRange > 0
        ? ((i = !0), (e = t.proxAuraRange))
        : t.speedAuraOpalRange > 0
          ? ((i = !0), (e = t.speedAuraOpalRange))
          : t.damageAuraSpecialRange > 0 &&
            ((i = !0), (e = t.damageAuraSpecialRange)),
        i &&
          (this.proxRangeCircle.lineStyle(1, 65280),
          this.proxRangeCircle.strokeCircle(t.x, t.y, e),
          (this.proxRangeCircle.visible = !0)));
    }
    drawCrit(t, e, i) {
      if (mE.gameLevel < 100) {
        var s = this.add.text(e, i - 10, t.toFixed(0), {
          color: "#FF0000",
          fontFamily: "Verdana",
          fontSize: "13px",
          fontStyle: "bold",
        });
        (s.setDepth(20),
          this.add.existing(s),
          this.tweens.add({
            targets: s,
            alpha: 0,
            y: i - 15,
            ease: "Power1",
            duration: 4e3,
            onComplete: (t, e) => this.onCritTextComplete(t, e),
          }));
      }
    }
    onCritTextComplete(t, e) {
      e[0].destroy();
    }
    aoeDamage(t, e, i, s, n) {
      for (var r in this.enemies) {
        var a = this.enemies[r];
        if (a.isActive)
          SE.checkCollision({ x: e, y: i }, n, { x: a.x, y: a.y }, 1) &&
            (t.iceSlowModifier > 0 && a.applyIceSlow(t.iceSlowModifier),
            a.setDamage(t, s));
      }
    }
    bonusGold(t, e) {
      let i = Math.floor(mE.gameLevel / 2 + 5);
      (this.updateGold(i), this.drawBonusGold(t, e, i));
    }
    drawBonusGold(t, e, i) {
      if (mE.gameLevel < 100) {
        var s = this.add.text(t - 4, e - 25, i.toFixed(0), {
          color: "#FFD700",
          fontFamily: "Verdana",
          fontSize: "13px",
          fontStyle: "bold",
        });
        (s.setDepth(20),
          this.add.existing(s),
          this.tweens.add({
            targets: s,
            alpha: 0,
            y: e - 40,
            ease: "Power1",
            duration: 4e3,
            onComplete: (t, e) => this.onCritTextComplete(t, e),
          }));
      }
    }
    onBonusGoldTextComplete(t, e) {
      e[0].destroy();
    }
    checkProximitySpeedAura(t, e) {
      t.proxAuraSpeedPenalty > 0 &&
        SE.checkCollision(
          { x: t.x, y: t.y },
          t.proxAuraRange,
          { x: e.x, y: e.y },
          1,
        ) &&
        (e.auraSpeedPenaltyValue = t.proxAuraSpeedPenalty);
    }
    checkProximityArmorAura(t, e) {
      t.proxAuraArmorPenalty > 0 &&
        SE.checkCollision(
          { x: t.x, y: t.y },
          t.proxAuraRange,
          { x: e.x, y: e.y },
          1,
        ) &&
        (e.auraArmorPenaltyValue = t.proxAuraArmorPenalty);
    }
    updateGold(t) {
      ((this.gold += t), (this.goldText.text = "Gold: " + this.gold));
    }
    updateLives(t) {
      ((this.lives += t), (this.livesText.text = "Lives: " + this.lives));
    }
    updateTime() {
      ((this.timeCounter += 1),
        (this.timeText.text = "Time: " + this.timeCounter));
    }
    updateScore(t) {
      ((mE.score += t), (this.scoreText.text = "Score: " + mE.score));
    }
    updateInfoText(t) {
      ((this.infoText.visible = !0),
        (this.infoText.text = t),
        t.length > 140
          ? this.infoText.setFontSize(10)
          : this.infoText.setFontSize(11),
        null != this.lastSelectedEnemy &&
          ((this.lastSelectedEnemy.activeInfo = !1),
          (this.lastSelectedEnemy = null)),
        null != this.lastSelectedTower &&
          ((this.lastSelectedTower.activeInfo = !1),
          (this.lastSelectedTower = null)));
    }
    sendInitialData() {
      let t = {
        seed: mE.seed,
        fingerprint: mE.visitorId,
        ip: mE.ipAddress,
        version: hE,
      };
      this.sendRequest("seed", t);
    }
    sendRequest(t, e) {
      fetch("/" + t, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        mode: "cors",
        body: JSON.stringify(e),
      })
        .then((t) => t)
        .then((t) => {
          console.log("Success:", t);
        })
        .catch((t) => {
          console.error("Error:", t);
        });
    }
    getUpgradeChanceCost() {
      return 20 + 30 * mE.qualityLevel;
    }
    reopenTile(t, e) {
      (this.map.setEmpty(t, e),
        this.map.setEmpty(t, e + 1),
        this.map.setEmpty(t + 1, e),
        this.map.setEmpty(t + 1, e + 1));
    }
    hasWon() {
      return (
        (mE.diffLevel == t.DiffLevel.Easy ||
          mE.diffLevel == t.DiffLevel.Normal ||
          mE.diffLevel == t.DiffLevel.Hard ||
          mE.diffLevel == t.DiffLevel.Extreme) &&
        50 == mE.gameLevel
      );
    }
    resetGame() {
      for (var e in ((this.gamePhase = t.Phases.Init),
      (this.timeTimer.paused = !0),
      (this.waveTimer.paused = !0),
      (this.map = new bE()),
      this.initRestricted(),
      this.placeTower && this.placeTower.destroy(),
      this.allTowers)) {
        this.allTowers[e].destroy();
      }
      for (var i in this.enemies) {
        this.enemies[i].destroy();
      }
      ((this.selectBorder.visible = !1),
        (this.rangeCircle.visible = !1),
        (this.proxRangeCircle.visible = !1),
        this.removeRoundSelectImages(),
        (mE.seed = Math.floor(Math.random() * Number.MAX_SAFE_INTEGER)),
        (mE.rand = new LE(mE.seed)),
        (mE.diffLevel = t.DiffLevel.NotSelected),
        (mE.qualityLevel = 0),
        (mE.gameLevel = 1),
        (mE.flyingLevel = !1),
        (mE.score = 0),
        (mE.armorLevel = 1),
        (this.placeTower = null),
        (this.towerIndex = 0),
        (this.roundTowers = []),
        (this.towers = []),
        (this.allTowers = []),
        (this.enemies = []),
        (this.creatingEnemies = !1),
        (this.selectedTower = null),
        (this.lastSelectedTower = null),
        (this.lastSelectedEnemy = null),
        (this.roundSelectImages = []),
        (this.gold = 10),
        (this.lives = 10),
        (this.timeCounter = 0),
        (this.levelText.text = "Level: " + mE.gameLevel),
        (this.goldText.text = "Gold: " + this.gold),
        (this.livesText.text = "Lives: " + this.lives),
        (this.timeText.text = "Time: " + this.timeCounter),
        (this.scoreText.text = "Score: " + mE.score),
        (this.repickNum = 0),
        (this.repickPrice = 25 * (this.repickNum + 1)),
        (this.lifeBuyNum = 0),
        (this.lifePrice = 10 + this.lifeBuyNum * this.lifeBuyNum),
        (this.chippedChance = 100),
        (this.flawedChance = 0),
        (this.normalChance = 0),
        (this.flawlessChance = 0),
        (this.perfectChance = 0),
        (this.aidedStartTowers = []),
        (this.diffText.visible = !1),
        (this.easyButton.visible = !0),
        (this.normalButton.visible = !0),
        (this.hardButton.visible = !0),
        (this.extremeButton.visible = !0),
        (this.survivalButton.visible = !0),
        (this.upgradeChancesButton.visible = !0),
        this.hideButtons(),
        this.sendInitialData(),
        this.lostImage && (this.lostImage.visible = !1),
        this.wonImage && (this.wonImage.visible = !1),
        this.gameOverEmailText && (this.gameOverScoreText.visible = !1),
        this.gameOverNameText && (this.gameOverNameText.visible = !1),
        this.gameOverEmailText && (this.gameOverEmailText.visible = !1),
        this.usernameField && (this.usernameField.visible = !1),
        this.emailField && (this.emailField.visible = !1),
        this.gemChancesButton && (this.gemChancesButton.visible = !1));
    }
    getDiffScoreMultiplier() {
      return mE.diffLevel == t.DiffLevel.Easy
        ? 1
        : mE.diffLevel == t.DiffLevel.Normal
          ? 2
          : mE.diffLevel == t.DiffLevel.Hard
            ? 4
            : mE.diffLevel == t.DiffLevel.Extreme
              ? 8
              : mE.diffLevel == t.DiffLevel.Survival
                ? 16
                : void 0;
    }
    setUpgradeChanceCost() {
      switch (mE.qualityLevel) {
        case 0:
          this.chippedChance = 100;
          break;
        case 1:
          ((this.chippedChance = 70), (this.flawedChance = 30));
          break;
        case 2:
          ((this.chippedChance = 60),
            (this.flawedChance = 30),
            (this.normalChance = 10));
          break;
        case 3:
          ((this.chippedChance = 50),
            (this.flawedChance = 30),
            (this.normalChance = 20));
          break;
        case 4:
          ((this.chippedChance = 40),
            (this.flawedChance = 30),
            (this.normalChance = 20),
            (this.flawlessChance = 10));
          break;
        case 5:
          ((this.chippedChance = 30),
            (this.flawedChance = 30),
            (this.normalChance = 30),
            (this.flawlessChance = 10));
          break;
        case 6:
          ((this.chippedChance = 20),
            (this.flawedChance = 30),
            (this.normalChance = 30),
            (this.flawlessChance = 20));
          break;
        case 7:
          ((this.chippedChance = 10),
            (this.flawedChance = 30),
            (this.normalChance = 30),
            (this.flawlessChance = 30));
          break;
        case 8:
          ((this.chippedChance = 0),
            (this.flawedChance = 30),
            (this.normalChance = 30),
            (this.flawlessChance = 30),
            (this.perfectChance = 10));
      }
    }
    initSpecialTowers() {
      var t = new OE();
      ((t.towerType = dE.BlackOpal),
        t.req.push({ quality: pE.Perfect, type: fE.Opal }),
        t.req.push({ quality: pE.Flawless, type: fE.Diamond }),
        t.req.push({ quality: pE.Normal, type: fE.Aquamarine }),
        this.specialTowers.push(t));
      var e = new OE();
      ((e.towerType = dE.BloodStone),
        e.req.push({ quality: pE.Perfect, type: fE.Ruby }),
        e.req.push({ quality: pE.Flawless, type: fE.Aquamarine }),
        e.req.push({ quality: pE.Normal, type: fE.Amethyst }),
        this.specialTowers.push(e));
      var i = new OE();
      ((i.towerType = dE.DarkEmerald),
        i.req.push({ quality: pE.Perfect, type: fE.Emerald }),
        i.req.push({ quality: pE.Flawless, type: fE.Sapphire }),
        i.req.push({ quality: pE.Flawed, type: fE.Topaz }),
        this.specialTowers.push(i));
      var s = new OE();
      ((s.towerType = dE.Gold),
        s.req.push({ quality: pE.Perfect, type: fE.Amethyst }),
        s.req.push({ quality: pE.Flawless, type: fE.Amethyst }),
        s.req.push({ quality: pE.Flawed, type: fE.Diamond }),
        this.specialTowers.push(s));
      var n = new OE();
      ((n.towerType = dE.Jade),
        n.req.push({ quality: pE.Normal, type: fE.Emerald }),
        n.req.push({ quality: pE.Normal, type: fE.Opal }),
        n.req.push({ quality: pE.Flawed, type: fE.Sapphire }),
        this.specialTowers.push(n));
      var r = new OE();
      ((r.towerType = dE.Malachite),
        r.req.push({ quality: pE.Chipped, type: fE.Emerald }),
        r.req.push({ quality: pE.Chipped, type: fE.Opal }),
        r.req.push({ quality: pE.Chipped, type: fE.Aquamarine }),
        this.specialTowers.push(r));
      var a = new OE();
      ((a.towerType = dE.ParaibaTourmaline),
        a.req.push({ quality: pE.Perfect, type: fE.Aquamarine }),
        a.req.push({ quality: pE.Flawless, type: fE.Opal }),
        a.req.push({ quality: pE.Flawed, type: fE.Emerald }),
        a.req.push({ quality: pE.Flawed, type: fE.Aquamarine }),
        this.specialTowers.push(a));
      var o = new OE();
      ((o.towerType = dE.PinkDiamond),
        o.req.push({ quality: pE.Perfect, type: fE.Diamond }),
        o.req.push({ quality: pE.Normal, type: fE.Topaz }),
        o.req.push({ quality: pE.Normal, type: fE.Diamond }),
        this.specialTowers.push(o));
      var h = new OE();
      ((h.towerType = dE.RedCrystal),
        h.req.push({ quality: pE.Flawless, type: fE.Emerald }),
        h.req.push({ quality: pE.Normal, type: fE.Ruby }),
        h.req.push({ quality: pE.Flawed, type: fE.Amethyst }),
        this.specialTowers.push(h));
      var l = new OE();
      ((l.towerType = dE.Silver),
        l.req.push({ quality: pE.Chipped, type: fE.Diamond }),
        l.req.push({ quality: pE.Chipped, type: fE.Topaz }),
        l.req.push({ quality: pE.Chipped, type: fE.Sapphire }),
        this.specialTowers.push(l));
      var u = new OE();
      ((u.towerType = dE.StarRuby),
        u.req.push({ quality: pE.Flawed, type: fE.Ruby }),
        u.req.push({ quality: pE.Chipped, type: fE.Ruby }),
        u.req.push({ quality: pE.Chipped, type: fE.Amethyst }),
        this.specialTowers.push(u));
      var c = new OE();
      ((c.towerType = dE.Uranium235),
        c.req.push({ quality: pE.Perfect, type: fE.Topaz }),
        c.req.push({ quality: pE.Flawed, type: fE.Opal }),
        c.req.push({ quality: pE.Normal, type: fE.Sapphire }),
        this.specialTowers.push(c));
      var d = new OE();
      ((d.towerType = dE.YellowSapphire),
        d.req.push({ quality: pE.Perfect, type: fE.Sapphire }),
        d.req.push({ quality: pE.Flawless, type: fE.Topaz }),
        d.req.push({ quality: pE.Flawless, type: fE.Ruby }),
        this.specialTowers.push(d));
    }
  }
  const bA = {
    type: Phaser.AUTO,
    backgroundColor: "#125555",
    width: 705,
    height: 540,
    parent: "gemtd",
    dom: { createContainer: !0 },
    scene: wA,
  };
  new Phaser.Game(bA);
  return ((t.default = wA), t);
})({});
