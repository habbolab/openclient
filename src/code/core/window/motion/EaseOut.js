var EaseOut = class extends EaseRate {
  static {
    __name(this, "EaseOut");
  }
  constructor(interval, t) {
    super(interval, t);
  }
  update(e) {
    this._easedInterval.update(Math.pow(e, 1 / this._easeRate));
  }
};
