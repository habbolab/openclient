var StackedHeartCountAnimator = class StackedHeartCountAnimator {
  static {
    __name(this, "StackedHeartCountAnimator");
  }
  static VALUE_EPSILON = 1e-4;
  static SINGLE_HEART_ANIMATION_MS = 200;
  static MIN_HEART_FADE_DURATION_MS = 100;
  static MAX_ANIMATION_DURATION_MS = 1400;
  _changedIndices = [];
  _durationMs = 0;
  _heartFadeDurationMs = 0;
  _opacities = [];
  _staggerDelayMs = 0;
  _startOpacities = [];
  _startTimeMs = 0;
  _target = 0;
  _targetOpacities = [];
  get visibleHeartCount() {
    let e = 0;
    for (let t = 0; t < this._opacities.length; t++)
      if (this._opacities[t] > StackedHeartCountAnimator.VALUE_EPSILON) {
        e = Math.max(e, t + 1);
      }
    return e;
  }
  getOpacity(e) {
    return e >= 0 && e < this._opacities.length ? this._opacities[e] : 0;
  }
  snapTo(e, t) {
    this._durationMs = this._heartFadeDurationMs = this._staggerDelayMs = 0;
    this._startTimeMs = t;
    this._target = e;
    this._opacities = StackedHeartCountAnimator.filledArray(e, 1);
    this._startOpacities = this._opacities.concat();
    this._targetOpacities = this._opacities.concat();
    this._changedIndices = [];
  }
  setTarget(e, t) {
    this.update(t);
    let r = Math.max(this._opacities.length, e);
    let a = e >= this.calculateCurrentWeight(r);
    let s = 0;
    this._startTimeMs = t;
    this._target = e;
    this._startOpacities = new Array(r);
    this._targetOpacities = new Array(r);
    this._changedIndices = [];
    for (let o = 0; o < r; o++) {
      let d = o < this._opacities.length ? this._opacities[o] : 0;
      let c = o < e ? 1 : 0;
      let f = Math.abs(c - d);
      this._startOpacities[o] = d;
      this._targetOpacities[o] = c;
      s += f;
      if (f > StackedHeartCountAnimator.VALUE_EPSILON) {
        this._changedIndices.push(o);
      }
    }
    this._changedIndices.sort(
      a ? StackedHeartCountAnimator.ascendingNumeric : StackedHeartCountAnimator.descendingNumeric,
    );
    this._durationMs = this.resolveDuration(s);
    if (this._durationMs <= 0 || this._changedIndices.length === 0) {
      this.settle();
      return;
    }
    this._heartFadeDurationMs = this.resolveFadeDuration(s);
    this._staggerDelayMs =
      this._changedIndices.length > 1
        ? (this._durationMs - this._heartFadeDurationMs) / (this._changedIndices.length - 1)
        : 0;
  }
  needsUpdate(e, t) {
    return this._changedIndices.length > 0;
  }
  update(e) {
    if (this._durationMs <= 0 || this._changedIndices.length === 0) return false;
    let t = Math.max(0, e - this._startTimeMs);
    if (t >= this._durationMs) return this.settle();
    let r = false;
    for (let a = 0; a < this._targetOpacities.length; a++) {
      let s = this.resolveNextOpacity(a, t);
      if (s !== this._opacities[a]) {
        this._opacities[a] = s;
        r = true;
      }
    }
    this.trimTrailingInvisibleHearts();
    return r;
  }
  settle() {
    let e = StackedHeartCountAnimator.filledArray(this._target, 1);
    let t = this._durationMs !== 0 || !this.opacitiesEqual(this._opacities, e);
    this._opacities = e;
    this._startOpacities = e.concat();
    this._targetOpacities = e.concat();
    this._changedIndices = [];
    this._durationMs = this._heartFadeDurationMs = this._staggerDelayMs = 0;
    return t;
  }
  calculateCurrentWeight(e) {
    let t = 0;
    for (let r = 0; r < e; r++) t += r < this._opacities.length ? this._opacities[r] : 0;
    return t;
  }
  resolveDuration(e) {
    if (e <= StackedHeartCountAnimator.VALUE_EPSILON) return 0;
    let t =
      (StackedHeartCountAnimator.MAX_ANIMATION_DURATION_MS - StackedHeartCountAnimator.SINGLE_HEART_ANIMATION_MS) /
      StackedHeartCountAnimator.MAX_ANIMATION_DURATION_MS;
    return StackedHeartCountAnimator.MAX_ANIMATION_DURATION_MS * (1 - Math.pow(t, e));
  }
  resolveFadeDuration(e) {
    return Math.min(
      this._durationMs,
      Math.max(StackedHeartCountAnimator.MIN_HEART_FADE_DURATION_MS, Math.round((this._durationMs / e) * 1.5)),
    );
  }
  resolveNextOpacity(e, t) {
    let r = this._changedIndices.indexOf(e);
    if (r === -1) return e < this._targetOpacities.length ? this._targetOpacities[e] : 0;
    let a = Math.max(0, Math.min(1, (t - r * this._staggerDelayMs) / this._heartFadeDurationMs));
    let s = e < this._startOpacities.length ? this._startOpacities[e] : 0;
    let o = e < this._targetOpacities.length ? this._targetOpacities[e] : 0;
    return s + (o - s) * a;
  }
  trimTrailingInvisibleHearts() {
    for (
      ;
      this._opacities.length > this._target &&
      this._opacities[this._opacities.length - 1] <= StackedHeartCountAnimator.VALUE_EPSILON;
    )
      this._opacities.pop();
  }
  opacitiesEqual(e, t) {
    return e.length === t.length && e.every((r, a) => Math.abs(r - t[a]) <= StackedHeartCountAnimator.VALUE_EPSILON);
  }
  static filledArray(e, t) {
    return new Array(Math.max(0, e)).fill(t);
  }
  static ascendingNumeric(e, t) {
    return e - t;
  }
  static descendingNumeric(e, t) {
    return t - e;
  }
};
