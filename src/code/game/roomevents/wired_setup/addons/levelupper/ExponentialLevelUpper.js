var ExponentialLevelUpper = class extends AbstractLevelUpConfig {
  constructor(firstLevelXp, r, maxLevel) {
    super();
    this._firstLevelXp = firstLevelXp;
    this._maxLevel = maxLevel;
    this._strength = r / 100;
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
  xpForLevel(t) {
    return t < 1
      ? 0
      : t > this._maxLevel
        ? this._maxXp
        : (this._firstLevelXp * ((Math.pow(1 + this._strength, t - 1) - 1 + 1e-9) / this._strength)) | 0;
  }
  currentLevel(t) {
    t = this.boundedValue(t);
    if (t <= 0) return 1;
    let r = 1 + this._strength;
    let a = ((Math.log((t * this._strength) / this._firstLevelXp + 1) / Math.log(r)) | 0) + 1;
    return a > this._maxLevel
      ? this._maxLevel
      : a < 1
        ? 1
        : t < this.xpForLevel(a)
          ? Math.max(1, a - 1)
          : t >= this.xpForLevel(a + 1)
            ? Math.min(this._maxLevel, a + 1)
            : a;
  }
  totalXpRequired(t) {
    t = this.boundedValue(t);
    if (this.isMaxed(t)) return 0;
    let r = this.currentLevel(t);
    return this.xpForLevel(r + 1) - this.xpForLevel(r);
  }
  progress(t) {
    t = this.boundedValue(t);
    return this.isMaxed(t) ? 0 : t - this.xpForLevel(this.currentLevel(t));
  }
  progressPercentage(t) {
    t = this.boundedValue(t);
    if (this.isMaxed(t)) return 0;
    let r = this.currentLevel(t);
    let a = this.xpForLevel(r);
    let s = this.xpForLevel(r + 1);
    let o = t - a;
    return a === s ? 100 : ((o / (s - a)) * 100) | 0;
  }
  xpRemaining(t) {
    t = this.boundedValue(t);
    return this.isMaxed(t) ? 0 : this.xpForLevel(this.currentLevel(t) + 1) - t;
  }
  isMaxed(t) {
    t = this.boundedValue(t);
    return this.currentLevel(t) >= this._maxLevel;
  }
};
