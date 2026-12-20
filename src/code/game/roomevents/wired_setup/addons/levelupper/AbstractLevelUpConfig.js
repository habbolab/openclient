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
  xpForLevel(level) {
    return this.abstractMethod("xpForLevel");
  }
  currentLevel(xp) {
    return this.abstractMethod("currentLevel");
  }
  totalXpRequired(xp) {
    return this.abstractMethod("totalXpRequired");
  }
  progress(xp) {
    return this.abstractMethod("progress");
  }
  progressPercentage(xp) {
    return this.abstractMethod("progressPercentage");
  }
  xpRemaining(xp) {
    return this.abstractMethod("xpRemaining");
  }
  isMaxed(xp) {
    return this.abstractMethod("isMaxed");
  }
  boundedValue(xp) {
    return xp < 0 ? 0 : Math.min(xp, this.maxXp);
  }
  abstractMethod(methodName) {
    throw new Error(`AbstractLevelUpConfig.${methodName} must be implemented by a subclass.`);
  }
};
