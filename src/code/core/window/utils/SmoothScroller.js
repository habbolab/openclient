var SmoothScroller = class SmoothScroller {
  static {
    __name(this, "SmoothScroller");
  }
  static DEFAULT_SCROLL_STEP = 25;
  static DEFAULT_MAX_DURATION_MS = 200;
  static INVERSE_DELTA_RAMP_START_PX = 120;
  static INVERSE_DELTA_RAMP_END_PX = 480;
  static INVERSE_DELTA_MIN_DURATION_SCALE = 0.5;
  static VELOCITY_BOUND_FUDGE = 2.5;
  static EPSILON = 0.01;
  static CURVE_X1 = 0.42;
  static CURVE_X2 = 0.58;
  static CURVE_Y2 = 1;
  static MAX_SLOPE = 1e3;
  static NEWTON_ITERATIONS = 4;
  static BINARY_SEARCH_ITERATIONS = 8;
  _getPosition;
  _setPosition;
  _getMaxScroll;
  _onComplete;
  _scrollStep = SmoothScroller.DEFAULT_SCROLL_STEP;
  _maxDurationMs = SmoothScroller.DEFAULT_MAX_DURATION_MS;
  _inverseDeltaMinDurationMs = SmoothScroller.DEFAULT_MAX_DURATION_MS * SmoothScroller.INVERSE_DELTA_MIN_DURATION_SCALE;
  _usesNormalizedPosition = true;
  _clampEnabled = true;
  _updateTimer;
  _frameIntervalMs = 1e3 / 60;
  _initialValue = 0;
  _targetValue = 0;
  _scrollStartTime = 0;
  _scrollEndTime = 0;
  _curveControlY1 = 0;
  updateScrolling = __name((e) => {
    this.applyCurrentPosition(e);
  }, "updateScrolling");
  constructor(
    getPosition,
    setPosition,
    getMaxScroll,
    duration = SmoothScroller.DEFAULT_MAX_DURATION_MS,
    s = 60,
    usesNormalizedPosition = true,
    onComplete = null,
    scrollStep = Number.NaN,
    clampEnabled = true,
  ) {
    if (!Number.isNaN(scrollStep)) {
      this._scrollStep = scrollStep;
    }
    this.duration = duration;
    this._usesNormalizedPosition = usesNormalizedPosition;
    this._clampEnabled = clampEnabled;
    this._onComplete = onComplete;
    this._getPosition = getPosition;
    this._setPosition = setPosition;
    this._getMaxScroll = getMaxScroll;
    let l = 1e3 / s;
    this._frameIntervalMs = l;
    this._updateTimer = new Timer(l);
    this._updateTimer.addEventListener(TimerEvent.TIMER, this.updateScrolling);
  }
  dispose() {
    this.stop();
    if (this._updateTimer != null) {
      this._updateTimer.removeEventListener(TimerEvent.TIMER, this.updateScrolling);
      this._updateTimer = null;
    }
    this._getPosition = null;
    this._setPosition = null;
    this._getMaxScroll = null;
    this._onComplete = null;
  }
  get duration() {
    return this._maxDurationMs;
  }
  set duration(maxDurationMs) {
    if (!Number.isFinite(maxDurationMs) || maxDurationMs <= 0) {
      maxDurationMs = SmoothScroller.DEFAULT_MAX_DURATION_MS;
    }
    this._maxDurationMs = maxDurationMs;
    this._inverseDeltaMinDurationMs = maxDurationMs * SmoothScroller.INVERSE_DELTA_MIN_DURATION_SCALE;
  }
  get isScrolling() {
    return this._updateTimer != null && this._updateTimer.running;
  }
  adjustStartPosition(e) {
    if (!(!this.isScrolling || !Number.isFinite(e) || e === 0)) {
      this._initialValue = this.clampPosition(this._initialValue + e);
      this._targetValue = this.clampPosition(this._targetValue + e);
    }
  }
  scrollWithWheel(e) {
    return this.scrollBySteps(e);
  }
  scrollBySteps(e) {
    if (!Number.isFinite(e) || e === 0) return false;
    let maxScroll = this.getMaxScroll();
    if (this._usesNormalizedPosition && (!Number.isFinite(maxScroll) || maxScroll <= 0)) {
      this.stop();
      return false;
    }
    let r = this.wheelDeltaToScrollDelta(e, maxScroll);
    if (!Number.isFinite(r) || r === 0) return false;
    let timer = getTimer();
    let position = this.getPosition();
    let o = this.clampPosition((this.isScrolling ? this._targetValue : position) + r);
    return Math.abs(o - position) < SmoothScroller.EPSILON &&
      (!this.isScrolling || Math.abs(o - this._targetValue) < SmoothScroller.EPSILON)
      ? o !== position
        ? (this.setPosition(o), this.stop(), true)
        : (this.stop(), false)
      : (this.isScrolling ? this.updateTarget(timer, o) : this.startAnimation(timer, position, o),
        this._scrollEndTime <= this._scrollStartTime
          ? (this.complete(), false)
          : (this._updateTimer?.reset(),
            this._updateTimer?.start(),
            this.applyPositionAt(timer + this._frameIntervalMs),
            true));
  }
  stop() {
    this.stopInternal(false);
  }
  complete() {
    if (this._scrollEndTime > this._scrollStartTime) {
      this.setPosition(this.clampPosition(this._targetValue));
    }
    this.stopInternal(true);
  }
  stopInternal(e) {
    if (this._updateTimer == null) return;
    let running = this._updateTimer.running;
    this._updateTimer.reset();
    this._scrollStartTime = 0;
    this._scrollEndTime = 0;
    this._initialValue = 0;
    this._targetValue = 0;
    this._curveControlY1 = 0;
    if (e && running) {
      this._onComplete?.();
    }
  }
  startAnimation(scrollStartTime, t, r) {
    this._initialValue = this.clampPosition(t);
    this._targetValue = this.clampPosition(r);
    this._curveControlY1 = 0;
    this._scrollStartTime = scrollStartTime;
    this._scrollEndTime = scrollStartTime + this.getInverseDeltaDurationMs(this._targetValue - this._initialValue);
  }
  updateTarget(e, targetValue) {
    targetValue = this.clampPosition(targetValue);
    if (Math.abs(this._targetValue - targetValue) < SmoothScroller.EPSILON) {
      this._targetValue = targetValue;
      return;
    }
    let r = this.getValueAt(e);
    let a = targetValue - r;
    if (Math.abs(a) < SmoothScroller.EPSILON) {
      this._initialValue = r;
      this._targetValue = targetValue;
      this._scrollStartTime = e;
      this._scrollEndTime = e;
      return;
    }
    if (this._scrollEndTime - this._scrollStartTime <= SmoothScroller.EPSILON) {
      this.startAnimation(e, r, targetValue);
      return;
    }
    let s = this.calculateVelocity(e);
    let boundedDurationMs = this.getBoundedDurationMs(a, s);
    if (!Number.isFinite(boundedDurationMs) || boundedDurationMs < SmoothScroller.EPSILON) {
      this._initialValue = r;
      this._targetValue = targetValue;
      this._scrollStartTime = e;
      this._scrollEndTime = e;
      return;
    }
    let d = s * (boundedDurationMs / a);
    d = SmoothScroller.clamp(d, -SmoothScroller.MAX_SLOPE, SmoothScroller.MAX_SLOPE);
    this._curveControlY1 = d * SmoothScroller.CURVE_X1;
    this._initialValue = r;
    this._targetValue = targetValue;
    this._scrollStartTime = e;
    this._scrollEndTime = e + boundedDurationMs;
  }
  applyCurrentPosition(e) {
    this.applyPositionAt(getTimer());
  }
  applyPositionAt(e) {
    this.setPosition(this.getValueAt(e));
    if (e >= this._scrollEndTime || this._scrollEndTime - this._scrollStartTime <= SmoothScroller.EPSILON) {
      this.complete();
    }
  }
  wheelDeltaToScrollDelta(e, t) {
    return this._usesNormalizedPosition ? (-e * this._scrollStep) / t : -e * this._scrollStep;
  }
  getInverseDeltaDurationMs(e) {
    let t = Math.abs(e);
    let r = this._maxDurationMs;
    if (t > SmoothScroller.INVERSE_DELTA_RAMP_START_PX) {
      r +=
        ((t - SmoothScroller.INVERSE_DELTA_RAMP_START_PX) * (this._inverseDeltaMinDurationMs - this._maxDurationMs)) /
        (SmoothScroller.INVERSE_DELTA_RAMP_END_PX - SmoothScroller.INVERSE_DELTA_RAMP_START_PX);
    }
    return SmoothScroller.clamp(r, this._inverseDeltaMinDurationMs, this._maxDurationMs);
  }
  getBoundedDurationMs(e, t) {
    let inverseDeltaDurationMs = this.getInverseDeltaDurationMs(e);
    let velocityBasedDurationBoundMs = this.getVelocityBasedDurationBoundMs(e, t);
    return Math.min(inverseDeltaDurationMs, velocityBasedDurationBoundMs);
  }
  getVelocityBasedDurationBoundMs(e, t) {
    if (Math.abs(e) < SmoothScroller.EPSILON) return 0;
    if (Math.abs(t) < SmoothScroller.EPSILON) return Number.MAX_VALUE;
    let r = (e / t) * SmoothScroller.VELOCITY_BOUND_FUDGE;
    return r < 0 ? Number.MAX_VALUE : r;
  }
  getValueAt(e) {
    let t = this._scrollEndTime - this._scrollStartTime;
    if (t <= SmoothScroller.EPSILON || e >= this._scrollEndTime) return this._targetValue;
    if (e <= this._scrollStartTime) return this._initialValue;
    let r = (e - this._scrollStartTime) / t;
    let bezierValue = SmoothScroller.getBezierValue(
      r,
      SmoothScroller.CURVE_X1,
      this._curveControlY1,
      SmoothScroller.CURVE_X2,
      SmoothScroller.CURVE_Y2,
    );
    return this._initialValue + (this._targetValue - this._initialValue) * bezierValue;
  }
  calculateVelocity(e) {
    let t = this._scrollEndTime - this._scrollStartTime;
    if (t <= SmoothScroller.EPSILON) return 0;
    let r = SmoothScroller.clamp((e - this._scrollStartTime) / t, 0, 1);
    return (
      SmoothScroller.getBezierSlope(
        r,
        SmoothScroller.CURVE_X1,
        this._curveControlY1,
        SmoothScroller.CURVE_X2,
        SmoothScroller.CURVE_Y2,
      ) *
      ((this._targetValue - this._initialValue) / t)
    );
  }
  getPosition() {
    return this._getPosition?.() ?? 0;
  }
  setPosition(e) {
    this._setPosition?.(e);
  }
  getMaxScroll() {
    return this._getMaxScroll?.() ?? Number.NaN;
  }
  clampPosition(e) {
    if (!this._clampEnabled || !Number.isFinite(e)) return e;
    let maxPosition = this.getMaxPosition();
    return Number.isFinite(maxPosition) ? SmoothScroller.clamp(e, 0, maxPosition) : e;
  }
  getMaxPosition() {
    if (this._usesNormalizedPosition) return 1;
    let maxScroll = this.getMaxScroll();
    return !Number.isFinite(maxScroll) || maxScroll < 0 ? Number.NaN : maxScroll;
  }
  static getBezierValue(e, t, r, a, s) {
    e = SmoothScroller.clamp(e, 0, 1);
    let o = SmoothScroller.solveCurveTForX(e, t, a);
    return SmoothScroller.sampleCurve(o, r, s);
  }
  static getBezierSlope(e, t, r, a, s) {
    e = SmoothScroller.clamp(e, 0, 1);
    let o = SmoothScroller.solveCurveTForX(e, t, a);
    let d = SmoothScroller.sampleCurveDerivative(o, t, a);
    return Math.abs(d) < SmoothScroller.EPSILON ? 0 : SmoothScroller.sampleCurveDerivative(o, r, s) / d;
  }
  static solveCurveTForX(e, t, r) {
    let a = e;
    for (let i = 0; i < SmoothScroller.NEWTON_ITERATIONS; i++) {
      let c = SmoothScroller.sampleCurve(a, t, r) - e;
      if (Math.abs(c) < SmoothScroller.EPSILON) return a;
      let f = SmoothScroller.sampleCurveDerivative(a, t, r);
      if (Math.abs(f) < SmoothScroller.EPSILON) break;
      a -= c / f;
    }
    let s = 0;
    let o = 1;
    a = e;
    for (let i = 0; i < SmoothScroller.BINARY_SEARCH_ITERATIONS; i++) {
      let c = SmoothScroller.sampleCurve(a, t, r);
      if (Math.abs(c - e) < SmoothScroller.EPSILON) return a;
      if (c > e) {
        o = a;
      } else {
        s = a;
      }
      a = (o + s) * 0.5;
    }
    return a;
  }
  static sampleCurve(e, t, r) {
    return (
      ((SmoothScroller.getCurveA(t, r) * e + SmoothScroller.getCurveB(t, r)) * e + SmoothScroller.getCurveC(t)) * e
    );
  }
  static sampleCurveDerivative(e, t, r) {
    return (
      3 * SmoothScroller.getCurveA(t, r) * e * e + 2 * SmoothScroller.getCurveB(t, r) * e + SmoothScroller.getCurveC(t)
    );
  }
  static getCurveA(e, t) {
    return 1 - 3 * t + 3 * e;
  }
  static getCurveB(e, t) {
    return 3 * t - 6 * e;
  }
  static getCurveC(e) {
    return 3 * e;
  }
  static clamp(e, t, r) {
    return e < t ? t : e > r ? r : e;
  }
};
