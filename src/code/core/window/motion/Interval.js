var Interval = class extends Motion {
  static {
    __name(this, "Interval");
  }
  _startTimeMs = 0;
  _duration;
  constructor(windowModel, duration) {
    super(windowModel);
    this._complete = false;
    this._duration = duration;
  }
  get duration() {
    return this._duration;
  }
  start() {
    super.start();
    this._complete = false;
    this._startTimeMs = getTimer();
  }
  tick(now) {
    let progress = (now - this._startTimeMs) / this._duration;
    if (progress < 1) {
      this.update(progress);
    } else {
      this.update(1);
      this._complete = true;
    }
  }
};
