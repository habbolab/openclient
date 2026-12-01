var Byte = class {
  static {
    __name(this, "Byte");
  }
  _intValue;
  constructor(e) {
    this._intValue = e | 0;
  }
  get value() {
    return this._intValue;
  }
};
