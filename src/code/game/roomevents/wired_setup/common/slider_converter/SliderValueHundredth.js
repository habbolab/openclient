var SliderValueHundredth = class {
  static {
    __name(this, "SliderValueHundredth");
  }
  toIntParam(input) {
    return Math.round(Number(input) * 100);
  }
  toString(value) {
    return (value / 100).toFixed(2);
  }
  get precision() {
    return 2;
  }
  get endsWithFive() {
    return false;
  }
};
