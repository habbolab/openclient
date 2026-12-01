var PerformanceLogMessageComposer = class {
  static {
    __name(this, "PerformanceLogMessageComposer");
  }
  _array;
  constructor(e, t, r, a, s, o, d, c, f, l, b) {
    this._array = [e, t, r, a, s, o, d, c, f, l, b];
  }
  dispose() {
    this._array = null;
  }
  getMessageArray() {
    return this._array;
  }
};
