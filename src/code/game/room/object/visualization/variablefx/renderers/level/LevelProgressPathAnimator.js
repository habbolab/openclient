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
  snapTo(levelProgressPathSample, t) {
    this._target = LevelProgressPathSample.normalize(levelProgressPathSample);
    this._path.snapTo(LevelProgressPathAnimator.resolveLevelProgressPath(this._target), t);
  }
  setTarget(levelProgressPathSample, t) {
    this._target = LevelProgressPathSample.normalize(levelProgressPathSample);
    this._path.setTarget(LevelProgressPathAnimator.resolveLevelProgressPath(this._target), t);
  }
  needsUpdate(e, t) {
    return this._path.needsUpdate(e, t);
  }
  update(e) {
    return this._path.update(e);
  }
  get displayed() {
    return LevelProgressPathAnimator.resolveLevelProgressPathDisplay(this._path.value, this._target);
  }
  static resolveLevelProgressSampleProgress(e, t, r, a, s) {
    return s && Number.isFinite(t) && Number.isFinite(r) && Number.isFinite(a) && r === a && t >= a ? 1 : e;
  }
  static resolveLevelProgressPathDisplay(e, levelProgressPathSample) {
    let r = LevelProgressPathSample.normalize(levelProgressPathSample);
    let a = this.resolveLevelProgressPath(r);
    if (Math.abs(e - a) <= this.PROGRESS_EPSILON) return { level: r.level, progress: r.progress };
    let s = Number.isFinite(e) ? Math.max(0, e) : 0;
    let o = Math.floor(s) | 0;
    let d = s - o;
    return d <= this.PROGRESS_EPSILON
      ? { level: o, progress: 0 }
      : 1 - d <= this.PROGRESS_EPSILON
        ? { level: o + 1, progress: 0 }
        : { level: o, progress: d };
  }
  static resolveLevelProgressPath(levelProgressPathSample) {
    let t = LevelProgressPathSample.normalize(levelProgressPathSample);
    return t.isMaxed && t.progress >= 1 ? t.level : t.level + t.progress;
  }
};
