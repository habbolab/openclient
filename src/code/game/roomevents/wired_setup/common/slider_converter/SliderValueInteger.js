var SliderValueInteger = class {
  static {
    __name(this, "SliderValueInteger");
  }
  toIntParam(input) {
    return Number.parseInt(input, 10) || 0;
  }
  toString(value) {
    return value.toString();
  }
  get precision() {
    return 0;
  }
  get endsWithFive() {
    return false;
  }
};
