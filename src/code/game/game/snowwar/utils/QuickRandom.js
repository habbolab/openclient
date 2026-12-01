var QuickRandom = class {
  static {
    __name(this, "QuickRandom");
  }
  static iterateSeed(e) {
    let t = e;
    if (t === 0) {
      t = -1;
    }
    let r = t << 13;
    t ^= r;
    r = t >> 17;
    t ^= r;
    r = t << 5;
    t ^= r;
    return t;
  }
  static getRandomNumber(e, t) {
    return t === 0 ? 0 : Math.abs(e) % t;
  }
  static bitPrint(e) {
    let t = "";
    for (let r = 31; r >= 0; r--) t += (e & (1 << r)) > 0 ? "1" : "0";
    return t;
  }
};
