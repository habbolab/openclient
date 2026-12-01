var Short = class {
  static {
    __name(this, "Short");
  }
  _shortValue;
  constructor(e) {
    this._shortValue = (e << 16) >> 16;
  }
  get value() {
    return this._shortValue;
  }
};
