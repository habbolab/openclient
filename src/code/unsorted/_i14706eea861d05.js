var _i14706eea861d05 = class {
  static {
    __name(this, "_i14706eea861d05");
  }
  static _r52c3981d5b80c0 = 9;
  static _rc188d429e75a88 = 72;
  static _rd1eb538f3c5a0c = { 80: 737, 81: 746 };
  static get _r94a104fab15fd0() {
    let e = Object.keys(this._rd1eb538f3c5a0c)
      .map(Number)
      .sort((t, r) => t - r);
    for (let t = 1; t <= this._rc188d429e75a88; t++) e.push(t);
    return e;
  }
  static _re52ada429e40ae(e, t) {
    e |= 0;
    t |= 0;
    if (t < 1 || t > this._r52c3981d5b80c0) return 0;
    if (e >= 1 && e <= this._rc188d429e75a88) return (e - 1) * this._r52c3981d5b80c0 + t;
    let r = this._rd1eb538f3c5a0c[e];
    return r > 0 ? r + t - 1 : 0;
  }
  static _r0e11451aa00df4(e) {
    e |= 0;
    if (e >= 1 && e <= this._rc188d429e75a88 * this._r52c3981d5b80c0) return true;
    for (let t of Object.values(this._rd1eb538f3c5a0c)) if (e >= t && e < t + this._r52c3981d5b80c0) return true;
    return false;
  }
};
