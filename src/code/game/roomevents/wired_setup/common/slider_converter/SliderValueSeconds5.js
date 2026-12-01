var SliderValueSeconds5 = class {
  static {
    __name(this, "SliderValueSeconds5");
  }
  toIntParam(e) {
    return Math.round(Number(e) / 5);
  }
  toString(e) {
    return String(e * 5);
  }
  get precision() {
    return 0;
  }
  get endsWithFive() {
    return true;
  }
};
