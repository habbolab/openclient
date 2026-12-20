var NavigatorNamedCountsParser = class {
  static {
    __name(this, "NavigatorNamedCountsParser");
  }
  _namedCounts = new Map();
  flush() {
    this._namedCounts = new Map();
    return true;
  }
  parse(wrapper) {
    let count = wrapper.readInteger();
    for (let i = 0; i < count; i++) {
      let a = wrapper.readString();
      let s = wrapper.readInteger();
      this._namedCounts.set(a, s);
    }
    return true;
  }
  get namedCounts() {
    return this._namedCounts;
  }
};
