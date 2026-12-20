var Byte = class {
  static {
    __name(this, "Byte");
  }
  _intValue;
  constructor(value) {
    this._intValue = value | 0;
  }
  get value() {
    return this._intValue;
  }
};
