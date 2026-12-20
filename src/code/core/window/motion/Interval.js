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
  tick(e) {
    let t = (e - this._startTimeMs) / this._duration;
    if (t < 1) {
      this.update(t);
    } else {
      this.update(1);
      this._complete = true;
    }
  }
};
