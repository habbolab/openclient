var Ease = class extends Interval {
  static {
    __name(this, "Ease");
  }
  _easedInterval;
  constructor(easedInterval) {
    super(easedInterval.target, easedInterval.duration);
    this._easedInterval = easedInterval;
  }
  start() {
    super.start();
    this._easedInterval.start();
  }
  update(e) {
    super.update(e);
    this._easedInterval.update(e);
  }
  stop() {
    super.stop();
    this._easedInterval.stop();
  }
};
