var EaseOut = class extends EaseRate {
  static {
    __name(this, "EaseOut");
  }
  constructor(e, t) {
    super(e, t);
  }
  update(e) {
    this._easedInterval.update(Math.pow(e, 1 / this._easeRate));
  }
};
