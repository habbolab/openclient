var NavigatorNamedCountsParser = class {
  static {
    __name(this, "NavigatorNamedCountsParser");
  }
  _namedCounts = new Map();
  flush() {
    this._namedCounts = new Map();
    return true;
  }
  parse(e) {
    let t = e.readInteger();
    for (let r = 0; r < t; r++) {
      let a = e.readString();
      let s = e.readInteger();
      this._namedCounts.set(a, s);
    }
    return true;
  }
  get namedCounts() {
    return this._namedCounts;
  }
};
