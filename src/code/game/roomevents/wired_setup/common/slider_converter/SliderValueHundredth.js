var SliderValueHundredth = class {
  static {
    __name(this, "SliderValueHundredth");
  }
  toIntParam(e) {
    return Math.round(Number(e) * 100);
  }
  toString(e) {
    return (e / 100).toFixed(2);
  }
  get precision() {
    return 2;
  }
  get endsWithFive() {
    return false;
  }
};
