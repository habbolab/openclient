var SliderValueCountOrUnlimited = class {
  constructor(unlimitedValue) {
    this._unlimitedValue = unlimitedValue;
  }
  static {
    __name(this, "SliderValueCountOrUnlimited");
  }
  toIntParam(e) {
    return Number(e) | 0;
  }
  toString(e) {
    return e === this._unlimitedValue ? "\u221E" : String(e);
  }
  get precision() {
    return 0;
  }
  get endsWithFive() {
    return false;
  }
};
