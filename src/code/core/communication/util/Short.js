var Short = class {
  static {
    __name(this, "Short");
  }
  _shortValue;
  constructor(value) {
    this._shortValue = (value << 16) >> 16;
  }
  get value() {
    return this._shortValue;
  }
};
