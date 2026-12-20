var LinearLevelUpper = class extends AbstractLevelUpConfig {
  constructor(stepSize, maxLevel) {
    super();
    this._stepSize = stepSize;
    this._maxLevel = maxLevel;
  }
  static {
    __name(this, "LinearLevelUpper");
  }
  get maxLevel() {
    return this._maxLevel;
  }
  get maxXp() {
    return this._maxLevel * this._stepSize;
  }
  xpForLevel(level) {
    return level <= 1 ? 0 : this._stepSize * (level - 1);
  }
  currentLevel(xp) {
    xp = this.boundedValue(xp);
    return xp < 0 ? 1 : Math.min(this._maxLevel, 1 + ((xp / this._stepSize) | 0));
  }
  totalXpRequired(xp) {
    return this.isMaxed(xp) ? 0 : this._stepSize;
  }
  progress(xp) {
    xp = this.boundedValue(xp);
    return this.isMaxed(xp) ? 0 : xp % this._stepSize;
  }
  progressPercentage(xp) {
    xp = this.boundedValue(xp);
    return this.isMaxed(xp) ? 0 : ((this.progress(xp) / this._stepSize) * 100) | 0;
  }
  xpRemaining(xp) {
    xp = this.boundedValue(xp);
    return this.isMaxed(xp) ? 0 : this._stepSize - (xp % this._stepSize);
  }
  isMaxed(xp) {
    return this.currentLevel(xp) >= this._maxLevel;
  }
};
