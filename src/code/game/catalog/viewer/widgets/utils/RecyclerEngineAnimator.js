var RecyclerEngineAnimator = class RecyclerEngineAnimator {
  constructor(arrow, shakeTarget, onFinish) {
    this._arrow = arrow;
    this._shakeTarget = shakeTarget;
    this._onFinish = onFinish;
    this._shakeBaseX = this._shakeTarget?.x ?? 0;
    this._shakeBaseY = this._shakeTarget?.y ?? 0;
    this.setRotation(0);
  }
  static {
    __name(this, "RecyclerEngineAnimator");
  }
  static MIN_ANGLE = -88;
  static MAX_ANGLE = 88;
  static FINISH_ANGLE = 82;
  static FINAL_STEP_ANGLE = 68;
  static ANGLE_BUFFER = 5;
  static BIAS_PER_MS = 8e-5;
  static BASE_BIAS = 0.35;
  static FIRST_BIAS = 0.2;
  static TIMER_INTERVAL_MS = 16;
  static RESET_TIME = 250;
  static SHAKE_TIMEOUT = 50;
  static SHAKE_PIXELS = 3;
  static MIN_TIME_ACTIVE = 3e3;
  static SHAKE_PIXELS_E = 24;
  static STEP_SIZE_E = 70;
  static STEP_DURATION_E = 20;
  static TOTAL_DURATION_E = 5e3;
  static STEP_DURATION_MIN = 400;
  static STEP_DURATION_MAX = 200;
  static STEP_SIZE_MIN = 20;
  static STEP_SIZE_MAX = 55;
  _startTime = 0;
  _stepBeginTime = 0;
  _stepStartAngle = 0;
  _stepTargetAngle = 0;
  _animationTime = 0;
  _shakeLastTime = 0;
  _timer = null;
  _resetting = false;
  _shakeBaseX;
  _shakeBaseY;
  _easterEggMode = false;
  _disposed = false;
  get disposed() {
    return this._disposed;
  }
  start(easterEggMode = false) {
    this.stopTimer();
    this._resetting = false;
    this._easterEggMode = easterEggMode;
    this._startTime = Date.now();
    this.setRotation(0);
    this.setShake(0, 0);
    this.nextStep(false, true);
    this.startTimer();
  }
  stop() {
    this.stopTimer();
    this.setShake(0, 0);
    this._resetting = false;
  }
  reset() {
    this.stopTimer();
    this._resetting = true;
    this._stepStartAngle = this._arrow?.rotation ?? 0;
    this.setRotation(this._stepStartAngle % 360);
    this._stepTargetAngle = 0;
    this._stepBeginTime = Date.now();
    this._animationTime = RecyclerEngineAnimator.RESET_TIME;
    this.setShake(0, 0);
    this.startTimer();
  }
  isBusy() {
    return this._timer != null && !this._resetting;
  }
  dispose() {
    if (!this._disposed) {
      this.stopTimer();
      this._arrow = null;
      this._shakeTarget = null;
      this._onFinish = null;
      this._disposed = true;
    }
  }
  startTimer() {
    this._timer = new Timer(RecyclerEngineAnimator.TIMER_INTERVAL_MS);
    this._timer.addEventListener(TimerEvent.TIMER, this.onTimerTick);
    this._timer.start();
  }
  stopTimer() {
    if (this._timer != null) {
      this._timer.stop();
      this._timer.removeEventListener(TimerEvent.TIMER, this.onTimerTick);
      this._timer = null;
    }
  }
  setRotation(angle) {
    if (this._arrow != null) {
      this._arrow.rotation = angle;
      this._arrow.invalidate();
    }
  }
  setShake(offsetX, offsetY) {
    if (this._shakeTarget != null) {
      this._shakeTarget.x = this._shakeBaseX + offsetX;
      this._shakeTarget.y = this._shakeBaseY + offsetY;
    }
  }
  nextStep(finalStep = false, firstStep = false) {
    this._stepStartAngle = this._arrow?.rotation ?? 0;
    this._stepBeginTime = Date.now();
    if (finalStep) this._stepTargetAngle = RecyclerEngineAnimator.MAX_ANGLE;
    else if (this._easterEggMode) this._stepTargetAngle = this._stepStartAngle - RecyclerEngineAnimator.STEP_SIZE_E;
    else {
      let elapsed = Date.now() - this._startTime;
      let decrease;
      if (this._stepStartAngle <= RecyclerEngineAnimator.MIN_ANGLE + RecyclerEngineAnimator.ANGLE_BUFFER)
        decrease = false;
      else if (this._stepStartAngle >= RecyclerEngineAnimator.MAX_ANGLE - RecyclerEngineAnimator.ANGLE_BUFFER)
        decrease = true;
      else {
        let bias = firstStep
          ? RecyclerEngineAnimator.FIRST_BIAS
          : RecyclerEngineAnimator.BASE_BIAS + elapsed * RecyclerEngineAnimator.BIAS_PER_MS;
        decrease = Math.random() > bias;
      }
      let stepSize =
        (decrease ? -1 : 1) * this.rand(RecyclerEngineAnimator.STEP_SIZE_MIN, RecyclerEngineAnimator.STEP_SIZE_MAX);
      this._stepTargetAngle = Math.max(
        RecyclerEngineAnimator.MIN_ANGLE,
        Math.min(RecyclerEngineAnimator.MAX_ANGLE, this._stepStartAngle + stepSize),
      );
    }
    this._animationTime = this._easterEggMode
      ? RecyclerEngineAnimator.STEP_DURATION_E
      : this.rand(RecyclerEngineAnimator.STEP_DURATION_MIN, RecyclerEngineAnimator.STEP_DURATION_MAX);
  }
  onTimerTick = __name((event) => {
    let now = Date.now();
    let elapsed = now - this._stepBeginTime;
    let progress = Math.max(0, Math.min(1, elapsed / this._animationTime));
    let angle = (this._stepTargetAngle - this._stepStartAngle) * progress + this._stepStartAngle;
    this.setRotation(angle);
    if (this.isBusy() && now >= this._shakeLastTime + RecyclerEngineAnimator.SHAKE_TIMEOUT) {
      this._shakeLastTime = now;
      let shakePixels = this._easterEggMode
        ? RecyclerEngineAnimator.SHAKE_PIXELS_E
        : RecyclerEngineAnimator.SHAKE_PIXELS;
      this.setShake(this.rand(-shakePixels, shakePixels), this.rand(-shakePixels, shakePixels));
    }
    if (!(elapsed < this._animationTime)) {
      if (this._resetting) {
        this.stopTimer();
        this._resetting = false;
        return;
      }
      if (
        (angle >= RecyclerEngineAnimator.FINISH_ANGLE &&
          !this._easterEggMode &&
          now - this._startTime > RecyclerEngineAnimator.MIN_TIME_ACTIVE) ||
        (this._easterEggMode && now - this._startTime > RecyclerEngineAnimator.TOTAL_DURATION_E)
      ) {
        this.stopTimer();
        this.setShake(0, 0);
        this._onFinish?.();
        return;
      }
      this.nextStep(
        angle >= RecyclerEngineAnimator.FINAL_STEP_ANGLE &&
          now - this._startTime > RecyclerEngineAnimator.MIN_TIME_ACTIVE - 300 &&
          !this._easterEggMode,
      );
    }
  }, "onTimerTick");
  rand(min, max) {
    return Math.floor(min + Math.random() * (max - min));
  }
};
