var SliderValuePulses = class {
  static {
    __name(this, "SliderValuePulses");
  }
  toIntParam(input) {
    return Math.round(Number(input) * 2);
  }
  toString(value) {
    let wholePulses = Math.floor(value / 2);
    return value % 2 === 0 ? String(wholePulses) : `${wholePulses}.5`;
  }
  get precision() {
    return 1;
  }
  get endsWithFive() {
    return true;
  }
};
