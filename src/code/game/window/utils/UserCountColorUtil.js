var UserCountColorUtil = class {
  static {
    __name(this, "UserCountColorUtil");
  }
  static getUserCountColor(e, t) {
    let r = 100 * (Number(e) / Number(t));
    return r >= 92 ? 4290917164 : r >= 80 || r >= 50 ? 4294947099 : e > 0 ? 4284723554 : 4291545793;
  }
};
