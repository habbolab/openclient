var SliderValueInteger = class {
  static {
    __name(this, "SliderValueInteger");
  }
  toIntParam(e) {
    return Number.parseInt(e, 10) || 0;
  }
  toString(e) {
    return e.toString();
  }
  get precision() {
    return 0;
  }
  get endsWithFive() {
    return false;
  }
};
