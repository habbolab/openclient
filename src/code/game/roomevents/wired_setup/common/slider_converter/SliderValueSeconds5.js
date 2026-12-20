var SliderValueSeconds5 = class {
  static {
    __name(this, "SliderValueSeconds5");
  }
  toIntParam(input) {
    return Math.round(Number(input) / 5);
  }
  toString(value) {
    return String(value * 5);
  }
  get precision() {
    return 0;
  }
  get endsWithFive() {
    return true;
  }
};
