var Long = class {
  static {
    __name(this, "Long");
  }
  _numberValue;
  constructor(numberValue) {
    this._numberValue = numberValue;
  }
  get value() {
    return this._numberValue;
  }
};
