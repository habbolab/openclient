var LevelDetailsNumberProgress = class LevelDetailsNumberProgress {
  static {
    __name(this, "LevelDetailsNumberProgress");
  }
  static ELLIPSIS = "...";
  static PATH_EPSILON = 1e-4;
  _initialized = false;
  _sourceMaxText = "0";
  _sourcePath = 0;
  _sourceValue = 0;
  _target = null;
  _targetMaxText = "0";
  _targetPath = 0;
  _targetValue = 0;
  snapTo(target) {
    this._target = this.normalizeTarget(target);
    this._targetPath = LevelProgressPathAnimator.resolveLevelProgressPath(this._target.pathSample);
    this._targetValue = this.normalizeNumber(this._target.value);
    this._targetMaxText = this.formatNumber(this._target.maxValue);
    this._sourcePath = this._targetPath;
    this._sourceValue = this._targetValue;
    this._sourceMaxText = this._targetMaxText;
    this._initialized = true;
  }
  setTarget(target, displayedPath) {
    if (!this._initialized) {
      this.snapTo(target);
      return;
    }
    let display = this.resolveDisplay(displayedPath);
    this._sourcePath = this.normalizePath(displayedPath);
    this._sourceValue = this.normalizeNumber(display.currentText);
    this._sourceMaxText = display.maxText;
    this._target = this.normalizeTarget(target);
    this._targetPath = LevelProgressPathAnimator.resolveLevelProgressPath(this._target.pathSample);
    this._targetValue = this.normalizeNumber(this._target.value);
    this._targetMaxText = this.formatNumber(this._target.maxValue);
  }
  resolveDisplay(path) {
    let normalizedPath = this.normalizePath(path);
    return {
      currentText: this.formatNumber(this.resolveCurrentValue(normalizedPath)),
      maxText: this.resolveMaxText(normalizedPath),
    };
  }
  isAtTarget(path) {
    return Math.abs(this.normalizePath(path) - this._targetPath) <= LevelDetailsNumberProgress.PATH_EPSILON;
  }
  resolveCurrentValue(path) {
    let pathDelta = this._targetPath - this._sourcePath;
    if (Math.abs(pathDelta) <= LevelDetailsNumberProgress.PATH_EPSILON) return this._targetValue;
    let ratio = Math.max(0, Math.min(1, (path - this._sourcePath) / pathDelta));
    let interpolatedValue = this._sourceValue + (this._targetValue - this._sourceValue) * ratio;
    return ratio >= 1 - LevelDetailsNumberProgress.PATH_EPSILON
      ? this._targetValue
      : ratio <= LevelDetailsNumberProgress.PATH_EPSILON
        ? this._sourceValue
        : interpolatedValue | 0;
  }
  resolveMaxText(path) {
    let pathDelta = this._targetPath - this._sourcePath;
    return Math.abs(pathDelta) <= LevelDetailsNumberProgress.PATH_EPSILON
      ? this._targetMaxText
      : pathDelta > 0
        ? this.resolveForwardMaxText(path)
        : this.resolveBackwardMaxText(path);
  }
  resolveForwardMaxText(path) {
    let nextLevelPath = Math.floor(this._sourcePath) + 1;
    return path < nextLevelPath - LevelDetailsNumberProgress.PATH_EPSILON
      ? this._sourceMaxText
      : path >= this.resolveTargetSegmentStart() - LevelDetailsNumberProgress.PATH_EPSILON
        ? this._targetMaxText
        : LevelDetailsNumberProgress.ELLIPSIS;
  }
  resolveBackwardMaxText(path) {
    let sourceLevelPath = Math.floor(this._sourcePath);
    let targetNextLevelPath = Math.floor(this._targetPath) + 1;
    return path >= sourceLevelPath + LevelDetailsNumberProgress.PATH_EPSILON
      ? this._sourceMaxText
      : path <= targetNextLevelPath + LevelDetailsNumberProgress.PATH_EPSILON
        ? this._targetMaxText
        : LevelDetailsNumberProgress.ELLIPSIS;
  }
  resolveTargetSegmentStart() {
    return this._target.pathSample.progress <= LevelDetailsNumberProgress.PATH_EPSILON && this._targetPath > 0
      ? this._targetPath - 1
      : Math.floor(this._targetPath);
  }
  normalizeTarget(target) {
    return {
      maxValue: this.normalizeNumber(target.maxValue),
      pathSample: target.pathSample,
      value: this.normalizeNumber(target.value),
    };
  }
  normalizePath(path) {
    return Number.isFinite(path) ? Math.max(0, path) : 0;
  }
  normalizeNumber(value) {
    let number = Number(value);
    return Number.isFinite(number) ? Math.max(0, number | 0) : 0;
  }
  formatNumber(value) {
    return String(this.normalizeNumber(value));
  }
};
