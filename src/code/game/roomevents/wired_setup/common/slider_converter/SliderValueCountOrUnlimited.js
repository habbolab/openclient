var SliderValueCountOrUnlimited = class {
  constructor(e) {
    this._unlimitedValue = e;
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
