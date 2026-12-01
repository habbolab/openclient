var EaseRate = class extends Ease {
  static {
    __name(this, "EaseRate");
  }
  _easeRate;
  constructor(e, t) {
    super(e);
    this._easeRate = t;
  }
};
