var SliderValueSecondsTwentieth = class {
  static {
    __name(this, "SliderValueSecondsTwentieth");
  }
  toIntParam(e) {
    return Math.round(Number(e) * 20) | 0;
  }
  toString(e) {
    let t = ((e | 0) * 50) | 0;
    let r = (t / 1e3) | 0;
    let a = t % 1e3;
    if (a === 0) return String(r);
    let s = a % 100 === 0 ? String(a / 100) : (a < 100 ? "0" : "") + String(a / 10);
    return `${r}.${s}`;
  }
  get precision() {
    return 2;
  }
  get endsWithFive() {
    return true;
  }
};
