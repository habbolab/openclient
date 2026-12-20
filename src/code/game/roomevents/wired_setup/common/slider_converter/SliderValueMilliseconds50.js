var SliderValueMilliseconds50 = class {
  static {
    __name(this, "SliderValueMilliseconds50");
  }
  toIntParam(input) {
    return Math.trunc(Number(input) / 50);
  }
  toString(value) {
    return String(value * 50);
  }
  get precision() {
    return -1;
  }
  get endsWithFive() {
    return true;
  }
};
