var SliderValuePulses = class {
  static {
    __name(this, "SliderValuePulses");
  }
  toIntParam(e) {
    return Math.round(Number(e) * 2);
  }
  toString(e) {
    let t = Math.floor(e / 2);
    return e % 2 === 0 ? String(t) : `${t}.5`;
  }
  get precision() {
    return 1;
  }
  get endsWithFive() {
    return true;
  }
};
