var LevelProgressPathSample = class LevelProgressPathSample {
  constructor(e, t, isMaxed, a) {
    this.isMaxed = isMaxed;
    this.level = LevelProgressPathSample.normalizeLevel(e);
    this.progress = LevelProgressPathSample.normalizeProgress(t);
    this.maxLevel = LevelProgressPathSample.normalizeMaxLevel(a);
  }
  static {
    __name(this, "LevelProgressPathSample");
  }
  level;
  progress;
  maxLevel;
  static normalize(levelProgressPathSample) {
    return new LevelProgressPathSample(
      levelProgressPathSample.level,
      levelProgressPathSample.progress,
      levelProgressPathSample.isMaxed,
      levelProgressPathSample.maxLevel,
    );
  }
  static normalizeLevel(e) {
    return !Number.isFinite(e) || e < 0 ? 0 : e | 0;
  }
  static normalizeProgress(e) {
    return Number.isFinite(e) ? Math.max(0, Math.min(1, e)) : 0;
  }
  static normalizeMaxLevel(e) {
    let t = Number(e);
    return e == null || !Number.isFinite(t) || t < 0 ? null : t | 0;
  }
};
