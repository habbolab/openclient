var SliderValueMilliseconds50 = class {
  static {
    __name(this, "SliderValueMilliseconds50");
  }
  toIntParam(e) {
    return Math.trunc(Number(e) / 50);
  }
  toString(e) {
    return String(e * 50);
  }
  get precision() {
    return -1;
  }
  get endsWithFive() {
    return true;
  }
};
