var WiredValidationParameter = class {
  static {
    __name(this, "WiredValidationParameter");
  }
  _key;
  _value;
  constructor(wrapper) {
    this._key = wrapper.readString();
    this._value = wrapper.readString();
  }
  get key() {
    return this._key;
  }
  get value() {
    return this._value;
  }
};
