var EaseRate = class extends Ease {
  static {
    __name(this, "EaseRate");
  }
  _easeRate;
  constructor(interval, easeRate) {
    super(interval);
    this._easeRate = easeRate;
  }
};
