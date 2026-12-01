var ChronoFieldRangeFilter = class {
  constructor(e, t, r, a, s = 0) {
    this._name = e;
    this._useFilter = t;
    this._min = r;
    this._max = a;
    this._defaultValue = s;
  }
  static {
    __name(this, "ChronoFieldRangeFilter");
  }
  get defaultValue() {
    return this._defaultValue;
  }
  get name() {
    return this._name;
  }
  get useFilter() {
    return this._useFilter;
  }
  get min() {
    return this._min;
  }
  get max() {
    return this._max;
  }
};
