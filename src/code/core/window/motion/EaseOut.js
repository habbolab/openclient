var EaseOut = class extends EaseRate {
  static {
    __name(this, "EaseOut");
  }
  constructor(interval, easeRate) {
    super(interval, easeRate);
  }
  update(progress) {
    this._easedInterval.update(Math.pow(progress, 1 / this._easeRate));
  }
};
