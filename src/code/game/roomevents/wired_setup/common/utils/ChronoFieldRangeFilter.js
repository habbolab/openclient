var ChronoFieldRangeFilter = class {
  constructor(name, useFilter, min, max, defaultValue = 0) {
    this._name = name;
    this._useFilter = useFilter;
    this._min = min;
    this._max = max;
    this._defaultValue = defaultValue;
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
