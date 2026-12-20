var LevelProgressPathSample = class LevelProgressPathSample {
  constructor(level, progress, isMaxed, maxLevel) {
    this.isMaxed = isMaxed;
    this.level = LevelProgressPathSample.normalizeLevel(level);
    this.progress = LevelProgressPathSample.normalizeProgress(progress);
    this.maxLevel = LevelProgressPathSample.normalizeMaxLevel(maxLevel);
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
  static normalizeLevel(level) {
    return !Number.isFinite(level) || level < 0 ? 0 : level | 0;
  }
  static normalizeProgress(progress) {
    return Number.isFinite(progress) ? Math.max(0, Math.min(1, progress)) : 0;
  }
  static normalizeMaxLevel(maxLevel) {
    let numericMaxLevel = Number(maxLevel);
    return maxLevel == null || !Number.isFinite(numericMaxLevel) || numericMaxLevel < 0 ? null : numericMaxLevel | 0;
  }
};
