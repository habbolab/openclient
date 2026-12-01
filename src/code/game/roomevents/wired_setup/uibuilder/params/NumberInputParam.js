var NumberInputParam = class {
  constructor(e, t, r, a = 45, s = 0, o = false, d = false, c = null) {
    this._initialValue = e;
    this._min = t;
    this._max = r;
    this._width = a;
    this._precision = s;
    this._endsWithFive = o;
    this._nonDecimalNotations = d;
    this._tooltip = c;
  }
  static {
    __name(this, "NumberInputParam");
  }
  static DEFAULT = new TextInputParam();
  get initialValue() {
    return this._initialValue;
  }
  get min() {
    return this._min;
  }
  get max() {
    return this._max;
  }
  get precision() {
    return this._precision;
  }
  get endsWithFive() {
    return this._endsWithFive;
  }
  get width() {
    return this._width;
  }
  get nonDecimalNotations() {
    return this._nonDecimalNotations;
  }
  get tooltip() {
    return this._tooltip;
  }
};
