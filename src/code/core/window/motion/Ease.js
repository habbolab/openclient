var Ease = class extends Interval {
  static {
    __name(this, "Ease");
  }
  _easedInterval;
  constructor(e) {
    super(e.target, e.duration);
    this._easedInterval = e;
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
