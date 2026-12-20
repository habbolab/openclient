var LevelProgressPathAnimator = class LevelProgressPathAnimator {
  static {
    __name(this, "LevelProgressPathAnimator");
  }
  static PROGRESS_EPSILON = 1e-6;
  _path = new VariableFxAnimatedScalar(8e-6, 0.02, 1e-4, 6e-6);
  _target = new LevelProgressPathSample(0, 0, false, null);
  get displayedLevel() {
    return this.displayed.level;
  }
  get displayedProgress() {
    return this.displayed.progress;
  }
  get displayedPath() {
    return this._path.value;
  }
  get target() {
    return this._target;
  }
  snapTo(levelProgressPathSample, timeMs) {
    this._target = LevelProgressPathSample.normalize(levelProgressPathSample);
    this._path.snapTo(LevelProgressPathAnimator.resolveLevelProgressPath(this._target), timeMs);
  }
  setTarget(levelProgressPathSample, timeMs) {
    this._target = LevelProgressPathSample.normalize(levelProgressPathSample);
    this._path.setTarget(LevelProgressPathAnimator.resolveLevelProgressPath(this._target), timeMs);
  }
  needsUpdate(timeMs, pixelScale) {
    return this._path.needsUpdate(timeMs, pixelScale);
  }
  update(timeMs) {
    return this._path.update(timeMs);
  }
  get displayed() {
    return LevelProgressPathAnimator.resolveLevelProgressPathDisplay(this._path.value, this._target);
  }
  static resolveLevelProgressSampleProgress(progress, value, minValue, maxValue, isMaxed) {
    return isMaxed &&
      Number.isFinite(value) &&
      Number.isFinite(minValue) &&
      Number.isFinite(maxValue) &&
      minValue === maxValue &&
      value >= maxValue
      ? 1
      : progress;
  }
  static resolveLevelProgressPathDisplay(path, levelProgressPathSample) {
    let normalizedSample = LevelProgressPathSample.normalize(levelProgressPathSample);
    let samplePath = this.resolveLevelProgressPath(normalizedSample);
    if (Math.abs(path - samplePath) <= this.PROGRESS_EPSILON)
      return { level: normalizedSample.level, progress: normalizedSample.progress };
    let clampedPath = Number.isFinite(path) ? Math.max(0, path) : 0;
    let level = Math.floor(clampedPath) | 0;
    let fraction = clampedPath - level;
    return fraction <= this.PROGRESS_EPSILON
      ? { level, progress: 0 }
      : 1 - fraction <= this.PROGRESS_EPSILON
        ? { level: level + 1, progress: 0 }
        : { level, progress: fraction };
  }
  static resolveLevelProgressPath(levelProgressPathSample) {
    let normalizedSample = LevelProgressPathSample.normalize(levelProgressPathSample);
    return normalizedSample.isMaxed && normalizedSample.progress >= 1
      ? normalizedSample.level
      : normalizedSample.level + normalizedSample.progress;
  }
};
