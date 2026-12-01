var SHA224 = class extends SHA256 {
  static {
    __name(this, "SHA224");
  }
  constructor() {
    super();
    this._initialState = [3238371032, 914150663, 812702999, 4144912697, 4290775857, 1750603025, 1694076839, 3204075428];
  }
  getHashSize() {
    return 28;
  }
  toString() {
    return "sha224";
  }
};
