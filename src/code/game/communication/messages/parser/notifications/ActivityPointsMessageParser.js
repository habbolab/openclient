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
  parse(wrapper) {
    let count = wrapper.readInteger();
    for (let i = 0; i < count; i++) {
      let a = wrapper.readInteger();
      let s = wrapper.readInteger();
      this._points.set(a, s);
    }
    return true;
  }
};
