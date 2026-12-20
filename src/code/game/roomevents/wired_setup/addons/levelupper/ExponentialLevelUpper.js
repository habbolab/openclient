var ExponentialLevelUpper = class extends AbstractLevelUpConfig {
  constructor(firstLevelXp, strengthPercent, maxLevel) {
    super();
    this._firstLevelXp = firstLevelXp;
    this._maxLevel = maxLevel;
    this._strength = strengthPercent / 100;
    this._maxXp = this.xpForLevel(this._maxLevel);
  }
  static {
    __name(this, "ExponentialLevelUpper");
  }
  _strength;
  _maxXp;
  get maxLevel() {
    return this._maxLevel;
  }
  get maxXp() {
    return this._maxXp;
  }
  xpForLevel(level) {
    return level < 1
      ? 0
      : level > this._maxLevel
        ? this._maxXp
        : (this._firstLevelXp * ((Math.pow(1 + this._strength, level - 1) - 1 + 1e-9) / this._strength)) | 0;
  }
  currentLevel(xp) {
    xp = this.boundedValue(xp);
    if (xp <= 0) return 1;
    let growthFactor = 1 + this._strength;
    let estimatedLevel = ((Math.log((xp * this._strength) / this._firstLevelXp + 1) / Math.log(growthFactor)) | 0) + 1;
    return estimatedLevel > this._maxLevel
      ? this._maxLevel
      : estimatedLevel < 1
        ? 1
        : xp < this.xpForLevel(estimatedLevel)
          ? Math.max(1, estimatedLevel - 1)
          : xp >= this.xpForLevel(estimatedLevel + 1)
            ? Math.min(this._maxLevel, estimatedLevel + 1)
            : estimatedLevel;
  }
  totalXpRequired(xp) {
    xp = this.boundedValue(xp);
    if (this.isMaxed(xp)) return 0;
    let level = this.currentLevel(xp);
    return this.xpForLevel(level + 1) - this.xpForLevel(level);
  }
  progress(xp) {
    xp = this.boundedValue(xp);
    return this.isMaxed(xp) ? 0 : xp - this.xpForLevel(this.currentLevel(xp));
  }
  progressPercentage(xp) {
    xp = this.boundedValue(xp);
    if (this.isMaxed(xp)) return 0;
    let level = this.currentLevel(xp);
    let levelStartXp = this.xpForLevel(level);
    let nextLevelXp = this.xpForLevel(level + 1);
    let xpIntoLevel = xp - levelStartXp;
    return levelStartXp === nextLevelXp ? 100 : ((xpIntoLevel / (nextLevelXp - levelStartXp)) * 100) | 0;
  }
  xpRemaining(xp) {
    xp = this.boundedValue(xp);
    return this.isMaxed(xp) ? 0 : this.xpForLevel(this.currentLevel(xp) + 1) - xp;
  }
  isMaxed(xp) {
    xp = this.boundedValue(xp);
    return this.currentLevel(xp) >= this._maxLevel;
  }
};
