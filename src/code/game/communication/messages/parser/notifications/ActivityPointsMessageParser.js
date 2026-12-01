var ActivityPointsMessageParser = class {
  static {
    __name(this, "ActivityPointsMessageParser");
  }
  _points = new Map();
  get points() {
    return this._points;
  }
  flush() {
    this._points = new Map();
    return true;
  }
  parse(e) {
    let t = e.readInteger();
    for (let r = 0; r < t; r++) {
      let a = e.readInteger();
      let s = e.readInteger();
      this._points.set(a, s);
    }
    return true;
  }
};
