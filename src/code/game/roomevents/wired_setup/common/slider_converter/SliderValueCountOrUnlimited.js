var SliderValueCountOrUnlimited = class {
  constructor(unlimitedValue) {
    this._unlimitedValue = unlimitedValue;
  }
  static {
    __name(this, "SliderValueCountOrUnlimited");
  }
  toIntParam(input) {
    return Number(input) | 0;
  }
  toString(value) {
    return value === this._unlimitedValue ? "\u221E" : String(value);
  }
  get precision() {
    return 0;
  }
  get endsWithFive() {
    return false;
  }
};
