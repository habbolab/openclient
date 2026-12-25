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
    let visibleCount = 0;
    for (let i = 0; i < this._opacities.length; i++)
      if (this._opacities[i] > StackedHeartCountAnimator.VALUE_EPSILON) {
        visibleCount = Math.max(visibleCount, i + 1);
      }
    return visibleCount;
  }
  getOpacity(heartIndex) {
    return heartIndex >= 0 && heartIndex < this._opacities.length ? this._opacities[heartIndex] : 0;
  }
  snapTo(target, startTimeMs) {
    this._durationMs = this._heartFadeDurationMs = this._staggerDelayMs = 0;
    this._startTimeMs = startTimeMs;
    this._target = target;
    this._opacities = StackedHeartCountAnimator.filledArray(target, 1);
    this._startOpacities = this._opacities.concat();
    this._targetOpacities = this._opacities.concat();
    this._changedIndices = [];
  }
  setTarget(target, startTimeMs) {
    this.update(startTimeMs);
    let heartCount = Math.max(this._opacities.length, target);
    let isIncreasing = target >= this.calculateCurrentWeight(heartCount);
    let totalChange = 0;
    this._startTimeMs = startTimeMs;
    this._target = target;
    this._startOpacities = new Array(heartCount);
    this._targetOpacities = new Array(heartCount);
    this._changedIndices = [];
    for (let i = 0; i < heartCount; i++) {
      let startOpacity = i < this._opacities.length ? this._opacities[i] : 0;
      let targetOpacity = i < target ? 1 : 0;
      let opacityDelta = Math.abs(targetOpacity - startOpacity);
      this._startOpacities[i] = startOpacity;
      this._targetOpacities[i] = targetOpacity;
      totalChange += opacityDelta;
      if (opacityDelta > StackedHeartCountAnimator.VALUE_EPSILON) {
        this._changedIndices.push(i);
      }
    }
    this._changedIndices.sort(
      isIncreasing ? StackedHeartCountAnimator.ascendingNumeric : StackedHeartCountAnimator.descendingNumeric,
    );
    this._durationMs = this.resolveDuration(totalChange);
    if (this._durationMs <= 0 || this._changedIndices.length === 0) {
      this.settle();
      return;
    }
    this._heartFadeDurationMs = this.resolveFadeDuration(totalChange);
    this._staggerDelayMs =
      this._changedIndices.length > 1
        ? (this._durationMs - this._heartFadeDurationMs) / (this._changedIndices.length - 1)
        : 0;
  }
  needsUpdate(timeMs, unused) {
    return this._changedIndices.length > 0;
  }
  update(timeMs) {
    if (this._durationMs <= 0 || this._changedIndices.length === 0) return false;
    let elapsedMs = Math.max(0, timeMs - this._startTimeMs);
    if (elapsedMs >= this._durationMs) return this.settle();
    let changed = false;
    for (let i = 0; i < this._targetOpacities.length; i++) {
      let nextOpacity = this.resolveNextOpacity(i, elapsedMs);
      if (nextOpacity !== this._opacities[i]) {
        this._opacities[i] = nextOpacity;
        changed = true;
      }
    }
    this.trimTrailingInvisibleHearts();
    return changed;
  }
  settle() {
    let settledOpacities = StackedHeartCountAnimator.filledArray(this._target, 1);
    let changed = this._durationMs !== 0 || !this.opacitiesEqual(this._opacities, settledOpacities);
    this._opacities = settledOpacities;
    this._startOpacities = settledOpacities.concat();
    this._targetOpacities = settledOpacities.concat();
    this._changedIndices = [];
    this._durationMs = this._heartFadeDurationMs = this._staggerDelayMs = 0;
    return changed;
  }
  calculateCurrentWeight(heartCount) {
    let weight = 0;
    for (let i = 0; i < heartCount; i++) weight += i < this._opacities.length ? this._opacities[i] : 0;
    return weight;
  }
  resolveDuration(totalChange) {
    if (totalChange <= StackedHeartCountAnimator.VALUE_EPSILON) return 0;
    let decayRatio =
      (StackedHeartCountAnimator.MAX_ANIMATION_DURATION_MS - StackedHeartCountAnimator.SINGLE_HEART_ANIMATION_MS) /
      StackedHeartCountAnimator.MAX_ANIMATION_DURATION_MS;
    return StackedHeartCountAnimator.MAX_ANIMATION_DURATION_MS * (1 - Math.pow(decayRatio, totalChange));
  }
  resolveFadeDuration(totalChange) {
    return Math.min(
      this._durationMs,
      Math.max(
        StackedHeartCountAnimator.MIN_HEART_FADE_DURATION_MS,
        Math.round((this._durationMs / totalChange) * 1.5),
      ),
    );
  }
  resolveNextOpacity(heartIndex, elapsedMs) {
    let index = this._changedIndices.indexOf(heartIndex);
    if (index === -1) return heartIndex < this._targetOpacities.length ? this._targetOpacities[heartIndex] : 0;
    let progress = Math.max(0, Math.min(1, (elapsedMs - index * this._staggerDelayMs) / this._heartFadeDurationMs));
    let startOpacity = heartIndex < this._startOpacities.length ? this._startOpacities[heartIndex] : 0;
    let targetOpacity = heartIndex < this._targetOpacities.length ? this._targetOpacities[heartIndex] : 0;
    return startOpacity + (targetOpacity - startOpacity) * progress;
  }
  trimTrailingInvisibleHearts() {
    for (
      ;
      this._opacities.length > this._target &&
      this._opacities[this._opacities.length - 1] <= StackedHeartCountAnimator.VALUE_EPSILON;
    )
      this._opacities.pop();
  }
  opacitiesEqual(opacities, otherOpacities) {
    return (
      opacities.length === otherOpacities.length &&
      opacities.every(
        (opacity, index) => Math.abs(opacity - otherOpacities[index]) <= StackedHeartCountAnimator.VALUE_EPSILON,
      )
    );
  }
  static filledArray(length, value) {
    return new Array(Math.max(0, length)).fill(value);
  }
  static ascendingNumeric(left, right) {
    return left - right;
  }
  static descendingNumeric(left, right) {
    return right - left;
  }
};
