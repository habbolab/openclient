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
  xpForLevel(t) {
    return t <= 1 ? 0 : this._stepSize * (t - 1);
  }
  currentLevel(t) {
    t = this.boundedValue(t);
    return t < 0 ? 1 : Math.min(this._maxLevel, 1 + ((t / this._stepSize) | 0));
  }
  totalXpRequired(t) {
    return this.isMaxed(t) ? 0 : this._stepSize;
  }
  progress(t) {
    t = this.boundedValue(t);
    return this.isMaxed(t) ? 0 : t % this._stepSize;
  }
  progressPercentage(t) {
    t = this.boundedValue(t);
    return this.isMaxed(t) ? 0 : ((this.progress(t) / this._stepSize) * 100) | 0;
  }
  xpRemaining(t) {
    t = this.boundedValue(t);
    return this.isMaxed(t) ? 0 : this._stepSize - (t % this._stepSize);
  }
  isMaxed(t) {
    return this.currentLevel(t) >= this._maxLevel;
  }
};
