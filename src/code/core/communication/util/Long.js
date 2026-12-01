var Long = class {
  static {
    __name(this, "Long");
  }
  _numberValue;
  constructor(e) {
    this._numberValue = e;
  }
  get value() {
    return this._numberValue;
  }
};
