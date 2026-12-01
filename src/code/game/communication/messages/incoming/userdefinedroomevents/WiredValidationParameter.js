var WiredValidationParameter = class {
  static {
    __name(this, "WiredValidationParameter");
  }
  _key;
  _value;
  constructor(e) {
    this._key = e.readString();
    this._value = e.readString();
  }
  get key() {
    return this._key;
  }
  get value() {
    return this._value;
  }
};
