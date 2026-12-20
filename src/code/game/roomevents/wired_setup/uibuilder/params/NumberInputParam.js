var NumberInputParam = class {
  constructor(
    initialValue,
    min,
    max,
    width = 45,
    precision = 0,
    endsWithFive = false,
    nonDecimalNotations = false,
    tooltip = null,
  ) {
    this._initialValue = initialValue;
    this._min = min;
    this._max = max;
    this._width = width;
    this._precision = precision;
    this._endsWithFive = endsWithFive;
    this._nonDecimalNotations = nonDecimalNotations;
    this._tooltip = tooltip;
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
