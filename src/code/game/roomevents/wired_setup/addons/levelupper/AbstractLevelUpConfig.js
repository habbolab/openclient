var AbstractLevelUpConfig = class {
  static {
    __name(this, "AbstractLevelUpConfig");
  }
  get maxLevel() {
    return this.abstractMethod("maxLevel");
  }
  get maxXp() {
    return this.abstractMethod("maxXp");
  }
  xpForLevel(e) {
    return this.abstractMethod("xpForLevel");
  }
  currentLevel(e) {
    return this.abstractMethod("currentLevel");
  }
  totalXpRequired(e) {
    return this.abstractMethod("totalXpRequired");
  }
  progress(e) {
    return this.abstractMethod("progress");
  }
  progressPercentage(e) {
    return this.abstractMethod("progressPercentage");
  }
  xpRemaining(e) {
    return this.abstractMethod("xpRemaining");
  }
  isMaxed(e) {
    return this.abstractMethod("isMaxed");
  }
  boundedValue(e) {
    return e < 0 ? 0 : Math.min(e, this.maxXp);
  }
  abstractMethod(e) {
    throw new Error(`AbstractLevelUpConfig.${e} must be implemented by a subclass.`);
  }
};
