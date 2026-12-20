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
  setRotation(e) {
    if (this._arrow != null) {
      this._arrow.rotation = e;
      this._arrow.invalidate();
    }
  }
  setShake(e, t) {
    if (this._shakeTarget != null) {
      this._shakeTarget.x = this._shakeBaseX + e;
      this._shakeTarget.y = this._shakeBaseY + t;
    }
  }
  nextStep(e = false, t = false) {
    this._stepStartAngle = this._arrow?.rotation ?? 0;
    this._stepBeginTime = Date.now();
    if (e) this._stepTargetAngle = RecyclerEngineAnimator.MAX_ANGLE;
    else if (this._easterEggMode) this._stepTargetAngle = this._stepStartAngle - RecyclerEngineAnimator.STEP_SIZE_E;
    else {
      let r = Date.now() - this._startTime;
      let a;
      if (this._stepStartAngle <= RecyclerEngineAnimator.MIN_ANGLE + RecyclerEngineAnimator.ANGLE_BUFFER) a = false;
      else if (this._stepStartAngle >= RecyclerEngineAnimator.MAX_ANGLE - RecyclerEngineAnimator.ANGLE_BUFFER) a = true;
      else {
        let o = t
          ? RecyclerEngineAnimator.FIRST_BIAS
          : RecyclerEngineAnimator.BASE_BIAS + r * RecyclerEngineAnimator.BIAS_PER_MS;
        a = Math.random() > o;
      }
      let s = (a ? -1 : 1) * this.rand(RecyclerEngineAnimator.STEP_SIZE_MIN, RecyclerEngineAnimator.STEP_SIZE_MAX);
      this._stepTargetAngle = Math.max(
        RecyclerEngineAnimator.MIN_ANGLE,
        Math.min(RecyclerEngineAnimator.MAX_ANGLE, this._stepStartAngle + s),
      );
    }
    this._animationTime = this._easterEggMode
      ? RecyclerEngineAnimator.STEP_DURATION_E
      : this.rand(RecyclerEngineAnimator.STEP_DURATION_MIN, RecyclerEngineAnimator.STEP_DURATION_MAX);
  }
  onTimerTick = __name((e) => {
    let t = Date.now();
    let r = t - this._stepBeginTime;
    let a = Math.max(0, Math.min(1, r / this._animationTime));
    let s = (this._stepTargetAngle - this._stepStartAngle) * a + this._stepStartAngle;
    this.setRotation(s);
    if (this.isBusy() && t >= this._shakeLastTime + RecyclerEngineAnimator.SHAKE_TIMEOUT) {
      this._shakeLastTime = t;
      let o = this._easterEggMode ? RecyclerEngineAnimator.SHAKE_PIXELS_E : RecyclerEngineAnimator.SHAKE_PIXELS;
      this.setShake(this.rand(-o, o), this.rand(-o, o));
    }
    if (!(r < this._animationTime)) {
      if (this._resetting) {
        this.stopTimer();
        this._resetting = false;
        return;
      }
      if (
        (s >= RecyclerEngineAnimator.FINISH_ANGLE &&
          !this._easterEggMode &&
          t - this._startTime > RecyclerEngineAnimator.MIN_TIME_ACTIVE) ||
        (this._easterEggMode && t - this._startTime > RecyclerEngineAnimator.TOTAL_DURATION_E)
      ) {
        this.stopTimer();
        this.setShake(0, 0);
        this._onFinish?.();
        return;
      }
      this.nextStep(
        s >= RecyclerEngineAnimator.FINAL_STEP_ANGLE &&
          t - this._startTime > RecyclerEngineAnimator.MIN_TIME_ACTIVE - 300 &&
          !this._easterEggMode,
      );
    }
  }, "onTimerTick");
  rand(e, t) {
    return Math.floor(e + Math.random() * (t - e));
  }
};
