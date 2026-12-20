var SliderValueSecondsTwentieth = class {
  static {
    __name(this, "SliderValueSecondsTwentieth");
  }
  toIntParam(input) {
    return Math.round(Number(input) * 20) | 0;
  }
  toString(value) {
    let totalMilliseconds = ((value | 0) * 50) | 0;
    let wholeSeconds = (totalMilliseconds / 1e3) | 0;
    let remainderMilliseconds = totalMilliseconds % 1e3;
    if (remainderMilliseconds === 0) return String(wholeSeconds);
    let fraction =
      remainderMilliseconds % 100 === 0
        ? String(remainderMilliseconds / 100)
        : (remainderMilliseconds < 100 ? "0" : "") + String(remainderMilliseconds / 10);
    return `${wholeSeconds}.${fraction}`;
  }
  get precision() {
    return 2;
  }
  get endsWithFive() {
    return true;
  }
};
