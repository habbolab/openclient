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
  updateScrolling = __name((event) => {
    this.applyCurrentPosition(event);
  }, "updateScrolling");
  constructor(
    getPosition,
    setPosition,
    getMaxScroll,
    duration = SmoothScroller.DEFAULT_MAX_DURATION_MS,
    framesPerSecond = 60,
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
    let frameIntervalMs = 1e3 / framesPerSecond;
    this._frameIntervalMs = frameIntervalMs;
    this._updateTimer = new Timer(frameIntervalMs);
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
  adjustStartPosition(delta) {
    if (!(!this.isScrolling || !Number.isFinite(delta) || delta === 0)) {
      this._initialValue = this.clampPosition(this._initialValue + delta);
      this._targetValue = this.clampPosition(this._targetValue + delta);
    }
  }
  scrollWithWheel(wheelDelta) {
    return this.scrollBySteps(wheelDelta);
  }
  scrollBySteps(wheelDelta) {
    if (!Number.isFinite(wheelDelta) || wheelDelta === 0) return false;
    let maxScroll = this.getMaxScroll();
    if (this._usesNormalizedPosition && (!Number.isFinite(maxScroll) || maxScroll <= 0)) {
      this.stop();
      return false;
    }
    let scrollDelta = this.wheelDeltaToScrollDelta(wheelDelta, maxScroll);
    if (!Number.isFinite(scrollDelta) || scrollDelta === 0) return false;
    let timer = getTimer();
    let position = this.getPosition();
    let targetPosition = this.clampPosition((this.isScrolling ? this._targetValue : position) + scrollDelta);
    return Math.abs(targetPosition - position) < SmoothScroller.EPSILON &&
      (!this.isScrolling || Math.abs(targetPosition - this._targetValue) < SmoothScroller.EPSILON)
      ? targetPosition !== position
        ? (this.setPosition(targetPosition), this.stop(), true)
        : (this.stop(), false)
      : (this.isScrolling
          ? this.updateTarget(timer, targetPosition)
          : this.startAnimation(timer, position, targetPosition),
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
  stopInternal(notifyComplete) {
    if (this._updateTimer == null) return;
    let running = this._updateTimer.running;
    this._updateTimer.reset();
    this._scrollStartTime = 0;
    this._scrollEndTime = 0;
    this._initialValue = 0;
    this._targetValue = 0;
    this._curveControlY1 = 0;
    if (notifyComplete && running) {
      this._onComplete?.();
    }
  }
  startAnimation(scrollStartTime, startPosition, targetPosition) {
    this._initialValue = this.clampPosition(startPosition);
    this._targetValue = this.clampPosition(targetPosition);
    this._curveControlY1 = 0;
    this._scrollStartTime = scrollStartTime;
    this._scrollEndTime = scrollStartTime + this.getInverseDeltaDurationMs(this._targetValue - this._initialValue);
  }
  updateTarget(now, targetValue) {
    targetValue = this.clampPosition(targetValue);
    if (Math.abs(this._targetValue - targetValue) < SmoothScroller.EPSILON) {
      this._targetValue = targetValue;
      return;
    }
    let currentValue = this.getValueAt(now);
    let remainingDelta = targetValue - currentValue;
    if (Math.abs(remainingDelta) < SmoothScroller.EPSILON) {
      this._initialValue = currentValue;
      this._targetValue = targetValue;
      this._scrollStartTime = now;
      this._scrollEndTime = now;
      return;
    }
    if (this._scrollEndTime - this._scrollStartTime <= SmoothScroller.EPSILON) {
      this.startAnimation(now, currentValue, targetValue);
      return;
    }
    let velocity = this.calculateVelocity(now);
    let boundedDurationMs = this.getBoundedDurationMs(remainingDelta, velocity);
    if (!Number.isFinite(boundedDurationMs) || boundedDurationMs < SmoothScroller.EPSILON) {
      this._initialValue = currentValue;
      this._targetValue = targetValue;
      this._scrollStartTime = now;
      this._scrollEndTime = now;
      return;
    }
    let slope = velocity * (boundedDurationMs / remainingDelta);
    slope = SmoothScroller.clamp(slope, -SmoothScroller.MAX_SLOPE, SmoothScroller.MAX_SLOPE);
    this._curveControlY1 = slope * SmoothScroller.CURVE_X1;
    this._initialValue = currentValue;
    this._targetValue = targetValue;
    this._scrollStartTime = now;
    this._scrollEndTime = now + boundedDurationMs;
  }
  applyCurrentPosition(event) {
    this.applyPositionAt(getTimer());
  }
  applyPositionAt(time) {
    this.setPosition(this.getValueAt(time));
    if (time >= this._scrollEndTime || this._scrollEndTime - this._scrollStartTime <= SmoothScroller.EPSILON) {
      this.complete();
    }
  }
  wheelDeltaToScrollDelta(wheelDelta, maxScroll) {
    return this._usesNormalizedPosition ? (-wheelDelta * this._scrollStep) / maxScroll : -wheelDelta * this._scrollStep;
  }
  getInverseDeltaDurationMs(delta) {
    let distance = Math.abs(delta);
    let durationMs = this._maxDurationMs;
    if (distance > SmoothScroller.INVERSE_DELTA_RAMP_START_PX) {
      durationMs +=
        ((distance - SmoothScroller.INVERSE_DELTA_RAMP_START_PX) *
          (this._inverseDeltaMinDurationMs - this._maxDurationMs)) /
        (SmoothScroller.INVERSE_DELTA_RAMP_END_PX - SmoothScroller.INVERSE_DELTA_RAMP_START_PX);
    }
    return SmoothScroller.clamp(durationMs, this._inverseDeltaMinDurationMs, this._maxDurationMs);
  }
  getBoundedDurationMs(delta, velocity) {
    let inverseDeltaDurationMs = this.getInverseDeltaDurationMs(delta);
    let velocityBasedDurationBoundMs = this.getVelocityBasedDurationBoundMs(delta, velocity);
    return Math.min(inverseDeltaDurationMs, velocityBasedDurationBoundMs);
  }
  getVelocityBasedDurationBoundMs(delta, velocity) {
    if (Math.abs(delta) < SmoothScroller.EPSILON) return 0;
    if (Math.abs(velocity) < SmoothScroller.EPSILON) return Number.MAX_VALUE;
    let durationMs = (delta / velocity) * SmoothScroller.VELOCITY_BOUND_FUDGE;
    return durationMs < 0 ? Number.MAX_VALUE : durationMs;
  }
  getValueAt(time) {
    let durationMs = this._scrollEndTime - this._scrollStartTime;
    if (durationMs <= SmoothScroller.EPSILON || time >= this._scrollEndTime) return this._targetValue;
    if (time <= this._scrollStartTime) return this._initialValue;
    let progress = (time - this._scrollStartTime) / durationMs;
    let bezierValue = SmoothScroller.getBezierValue(
      progress,
      SmoothScroller.CURVE_X1,
      this._curveControlY1,
      SmoothScroller.CURVE_X2,
      SmoothScroller.CURVE_Y2,
    );
    return this._initialValue + (this._targetValue - this._initialValue) * bezierValue;
  }
  calculateVelocity(time) {
    let durationMs = this._scrollEndTime - this._scrollStartTime;
    if (durationMs <= SmoothScroller.EPSILON) return 0;
    let progress = SmoothScroller.clamp((time - this._scrollStartTime) / durationMs, 0, 1);
    return (
      SmoothScroller.getBezierSlope(
        progress,
        SmoothScroller.CURVE_X1,
        this._curveControlY1,
        SmoothScroller.CURVE_X2,
        SmoothScroller.CURVE_Y2,
      ) *
      ((this._targetValue - this._initialValue) / durationMs)
    );
  }
  getPosition() {
    return this._getPosition?.() ?? 0;
  }
  setPosition(position) {
    this._setPosition?.(position);
  }
  getMaxScroll() {
    return this._getMaxScroll?.() ?? Number.NaN;
  }
  clampPosition(position) {
    if (!this._clampEnabled || !Number.isFinite(position)) return position;
    let maxPosition = this.getMaxPosition();
    return Number.isFinite(maxPosition) ? SmoothScroller.clamp(position, 0, maxPosition) : position;
  }
  getMaxPosition() {
    if (this._usesNormalizedPosition) return 1;
    let maxScroll = this.getMaxScroll();
    return !Number.isFinite(maxScroll) || maxScroll < 0 ? Number.NaN : maxScroll;
  }
  static getBezierValue(x, x1, y1, x2, y2) {
    x = SmoothScroller.clamp(x, 0, 1);
    let curveT = SmoothScroller.solveCurveTForX(x, x1, x2);
    return SmoothScroller.sampleCurve(curveT, y1, y2);
  }
  static getBezierSlope(x, x1, y1, x2, y2) {
    x = SmoothScroller.clamp(x, 0, 1);
    let curveT = SmoothScroller.solveCurveTForX(x, x1, x2);
    let xDerivative = SmoothScroller.sampleCurveDerivative(curveT, x1, x2);
    return Math.abs(xDerivative) < SmoothScroller.EPSILON
      ? 0
      : SmoothScroller.sampleCurveDerivative(curveT, y1, y2) / xDerivative;
  }
  static solveCurveTForX(x, x1, x2) {
    let curveT = x;
    for (let i = 0; i < SmoothScroller.NEWTON_ITERATIONS; i++) {
      let xError = SmoothScroller.sampleCurve(curveT, x1, x2) - x;
      if (Math.abs(xError) < SmoothScroller.EPSILON) return curveT;
      let derivative = SmoothScroller.sampleCurveDerivative(curveT, x1, x2);
      if (Math.abs(derivative) < SmoothScroller.EPSILON) break;
      curveT -= xError / derivative;
    }
    let lowerT = 0;
    let upperT = 1;
    curveT = x;
    for (let i = 0; i < SmoothScroller.BINARY_SEARCH_ITERATIONS; i++) {
      let sampledX = SmoothScroller.sampleCurve(curveT, x1, x2);
      if (Math.abs(sampledX - x) < SmoothScroller.EPSILON) return curveT;
      if (sampledX > x) {
        upperT = curveT;
      } else {
        lowerT = curveT;
      }
      curveT = (upperT + lowerT) * 0.5;
    }
    return curveT;
  }
  static sampleCurve(curveT, controlPoint1, controlPoint2) {
    return (
      ((SmoothScroller.getCurveA(controlPoint1, controlPoint2) * curveT +
        SmoothScroller.getCurveB(controlPoint1, controlPoint2)) *
        curveT +
        SmoothScroller.getCurveC(controlPoint1)) *
      curveT
    );
  }
  static sampleCurveDerivative(curveT, controlPoint1, controlPoint2) {
    return (
      3 * SmoothScroller.getCurveA(controlPoint1, controlPoint2) * curveT * curveT +
      2 * SmoothScroller.getCurveB(controlPoint1, controlPoint2) * curveT +
      SmoothScroller.getCurveC(controlPoint1)
    );
  }
  static getCurveA(controlPoint1, controlPoint2) {
    return 1 - 3 * controlPoint2 + 3 * controlPoint1;
  }
  static getCurveB(controlPoint1, controlPoint2) {
    return 3 * controlPoint2 - 6 * controlPoint1;
  }
  static getCurveC(controlPoint1) {
    return 3 * controlPoint1;
  }
  static clamp(value, min, max) {
    return value < min ? min : value > max ? max : value;
  }
};
