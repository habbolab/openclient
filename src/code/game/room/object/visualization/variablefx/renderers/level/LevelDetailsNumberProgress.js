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
  snapTo(e) {
    this._target = this.normalizeTarget(e);
    this._targetPath = LevelProgressPathAnimator.resolveLevelProgressPath(this._target.pathSample);
    this._targetValue = this.normalizeNumber(this._target.value);
    this._targetMaxText = this.formatNumber(this._target.maxValue);
    this._sourcePath = this._targetPath;
    this._sourceValue = this._targetValue;
    this._sourceMaxText = this._targetMaxText;
    this._initialized = true;
  }
  setTarget(e, t) {
    if (!this._initialized) {
      this.snapTo(e);
      return;
    }
    let r = this.resolveDisplay(t);
    this._sourcePath = this.normalizePath(t);
    this._sourceValue = this.normalizeNumber(r.currentText);
    this._sourceMaxText = r.maxText;
    this._target = this.normalizeTarget(e);
    this._targetPath = LevelProgressPathAnimator.resolveLevelProgressPath(this._target.pathSample);
    this._targetValue = this.normalizeNumber(this._target.value);
    this._targetMaxText = this.formatNumber(this._target.maxValue);
  }
  resolveDisplay(e) {
    let t = this.normalizePath(e);
    return { currentText: this.formatNumber(this.resolveCurrentValue(t)), maxText: this.resolveMaxText(t) };
  }
  isAtTarget(e) {
    return Math.abs(this.normalizePath(e) - this._targetPath) <= LevelDetailsNumberProgress.PATH_EPSILON;
  }
  resolveCurrentValue(e) {
    let t = this._targetPath - this._sourcePath;
    if (Math.abs(t) <= LevelDetailsNumberProgress.PATH_EPSILON) return this._targetValue;
    let r = Math.max(0, Math.min(1, (e - this._sourcePath) / t));
    let a = this._sourceValue + (this._targetValue - this._sourceValue) * r;
    return r >= 1 - LevelDetailsNumberProgress.PATH_EPSILON
      ? this._targetValue
      : r <= LevelDetailsNumberProgress.PATH_EPSILON
        ? this._sourceValue
        : a | 0;
  }
  resolveMaxText(e) {
    let t = this._targetPath - this._sourcePath;
    return Math.abs(t) <= LevelDetailsNumberProgress.PATH_EPSILON
      ? this._targetMaxText
      : t > 0
        ? this.resolveForwardMaxText(e)
        : this.resolveBackwardMaxText(e);
  }
  resolveForwardMaxText(e) {
    let t = Math.floor(this._sourcePath) + 1;
    return e < t - LevelDetailsNumberProgress.PATH_EPSILON
      ? this._sourceMaxText
      : e >= this.resolveTargetSegmentStart() - LevelDetailsNumberProgress.PATH_EPSILON
        ? this._targetMaxText
        : LevelDetailsNumberProgress.ELLIPSIS;
  }
  resolveBackwardMaxText(e) {
    let t = Math.floor(this._sourcePath);
    let r = Math.floor(this._targetPath) + 1;
    return e >= t + LevelDetailsNumberProgress.PATH_EPSILON
      ? this._sourceMaxText
      : e <= r + LevelDetailsNumberProgress.PATH_EPSILON
        ? this._targetMaxText
        : LevelDetailsNumberProgress.ELLIPSIS;
  }
  resolveTargetSegmentStart() {
    return this._target.pathSample.progress <= LevelDetailsNumberProgress.PATH_EPSILON && this._targetPath > 0
      ? this._targetPath - 1
      : Math.floor(this._targetPath);
  }
  normalizeTarget(e) {
    return {
      maxValue: this.normalizeNumber(e.maxValue),
      pathSample: e.pathSample,
      value: this.normalizeNumber(e.value),
    };
  }
  normalizePath(e) {
    return Number.isFinite(e) ? Math.max(0, e) : 0;
  }
  normalizeNumber(e) {
    let t = Number(e);
    return Number.isFinite(t) ? Math.max(0, t | 0) : 0;
  }
  formatNumber(e) {
    return String(this.normalizeNumber(e));
  }
};
